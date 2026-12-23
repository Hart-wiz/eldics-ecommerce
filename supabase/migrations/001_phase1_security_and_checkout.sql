-- ============================================================================
-- Phase 1 Migration: Security Hardening, Checkout Sessions & Atomic Fulfillment
-- Run this script in the Supabase SQL Editor. It is safe to re-run (idempotent).
-- ============================================================================

-- 1. Link orders and reviews to products (nullable so existing rows remain valid)
alter table public.orders
  add column if not exists product_id uuid references public.products(id) on delete set null;

alter table public.reviews
  add column if not exists product_id uuid references public.products(id) on delete set null;

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_reference_paystack on public.orders(reference_paystack);
create index if not exists idx_orders_product_id on public.orders(product_id);
create index if not exists idx_reviews_product_id on public.reviews(product_id);

-- 2. Server-validated checkout sessions (replaces fragile localStorage checkout state)
create table if not exists public.checkout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null,
  paystack_reference text not null unique,
  source text not null check (source in ('buy-now', 'cart')),
  items jsonb not null,
  address_snapshot jsonb not null,
  subtotal numeric(10, 2) not null,
  shipping_fee numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null,
  total_amount_kobo bigint not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_checkout_sessions_user_id on public.checkout_sessions(user_id);
create index if not exists idx_checkout_sessions_reference on public.checkout_sessions(paystack_reference);

alter table public.checkout_sessions enable row level security;

drop policy if exists "Users can view their own checkout sessions." on public.checkout_sessions;
create policy "Users can view their own checkout sessions." on public.checkout_sessions
  for select
  using ((select auth.uid()) = user_id);

-- 3. Atomic & idempotent order fulfillment function (callable only by service_role)
create or replace function public.fulfill_checkout_session(
  p_reference text,
  p_amount_kobo bigint
)
returns uuid[]
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.checkout_sessions%rowtype;
  v_item jsonb;
  v_order_id uuid;
  v_order_ids uuid[] := array[]::uuid[];
  v_product_id uuid;
  v_qty integer;
begin
  select *
  into v_session
  from public.checkout_sessions
  where paystack_reference = p_reference
  for update;

  if not found then
    raise exception 'Checkout session not found for reference %', p_reference;
  end if;

  -- Idempotency: if already fulfilled (e.g. by webhook or prior redirect), return existing order IDs
  if v_session.status = 'paid' then
    select coalesce(array_agg(id order by created_at asc), array[]::uuid[])
    into v_order_ids
    from public.orders
    where reference_paystack = p_reference;
    return v_order_ids;
  end if;

  if v_session.total_amount_kobo <> p_amount_kobo then
    raise exception 'Paid amount mismatch: expected %, got %', v_session.total_amount_kobo, p_amount_kobo;
  end if;

  for v_item in select * from jsonb_array_elements(v_session.items)
  loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := greatest(coalesce((v_item->>'quantity')::integer, 1), 1);

    -- Lock and decrement inventory safely without going negative
    update public.products
    set quantity = greatest(quantity - v_qty, 0),
        updated_at = now()
    where id = v_product_id;

    insert into public.orders (
      user_id,
      user_email,
      product_id,
      product_name,
      product_category,
      amount_paid,
      reference_paystack,
      quantity_bought,
      image_url,
      status,
      size,
      color,
      region,
      state,
      city,
      address,
      phone,
      country_code
    )
    values (
      v_session.user_id,
      v_session.user_email,
      v_product_id,
      coalesce(v_item->>'product_name', 'Product'),
      v_item->>'product_category',
      coalesce((v_item->>'line_total')::numeric, 0),
      v_session.paystack_reference,
      v_qty,
      coalesce(v_item->>'image_url', ''),
      'processing',
      nullif(v_item->>'size', ''),
      nullif(v_item->>'color', ''),
      v_session.address_snapshot->>'region',
      v_session.address_snapshot->>'state',
      v_session.address_snapshot->>'city',
      coalesce(v_session.address_snapshot->>'address', ''),
      coalesce(v_session.address_snapshot->>'phone', ''),
      v_session.address_snapshot->>'country_code'
    )
    returning id into v_order_id;

    v_order_ids := array_append(v_order_ids, v_order_id);
  end loop;

  update public.checkout_sessions
  set status = 'paid',
      paid_at = now()
  where id = v_session.id;

  return v_order_ids;
end;
$$;

revoke all on function public.fulfill_checkout_session(text, bigint) from public;
revoke all on function public.fulfill_checkout_session(text, bigint) from anon;
revoke all on function public.fulfill_checkout_session(text, bigint) from authenticated;
grant execute on function public.fulfill_checkout_session(text, bigint) to service_role;

-- 4. Automatically mark an order as 'reviewed' when a customer submits a review
create or replace function public.mark_order_reviewed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.orders
  set status = 'reviewed',
      updated_at = now()
  where id = new.order_id;
  return new;
end;
$$;

drop trigger if exists on_review_created on public.reviews;
create trigger on_review_created
  after insert on public.reviews
  for each row
  execute function public.mark_order_reviewed();

-- 5. Tighten Row Level Security (RLS) Policies

-- Orders: customers can only SELECT their own orders (inserts/status updates happen server-side / admin)
drop policy if exists "Readable by User." on public.orders;
drop policy if exists "Users can insert their own data." on public.orders;
drop policy if exists "Users can update own data." on public.orders;
drop policy if exists "Users can delete own data." on public.orders;

create policy "Readable by User." on public.orders
  for select
  using ((select auth.uid()) = user_id);

-- Reviews: publicly readable for storefront product pages; insert restricted to own completed orders
drop policy if exists "Readable by User." on public.reviews;
drop policy if exists "Reviews are publicly readable." on public.reviews;
drop policy if exists "Users can insert their own data." on public.reviews;
drop policy if exists "Users can insert review for own completed order." on public.reviews;

create policy "Reviews are publicly readable." on public.reviews
  for select
  using (true);

create policy "Users can insert review for own completed order." on public.reviews
  for insert
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.orders o
      where o.id = order_id
        and o.user_id = (select auth.uid())
        and o.status = 'completed'
    )
  );

-- Address: allow users to delete their own saved addresses
drop policy if exists "Users can delete own address." on public.address;
create policy "Users can delete own address." on public.address
  for delete
  using ((select auth.uid()) = user_id);

-- Storage: require authentication to upload review images or avatars
drop policy if exists "Anyone can upload a review image." on storage.objects;
drop policy if exists "Authenticated users can upload review images." on storage.objects;
create policy "Authenticated users can upload review images." on storage.objects
  for insert
  with check (
    bucket_id = 'review_bucket'
    and (select auth.role()) = 'authenticated'
  );

drop policy if exists "Anyone can upload an avatar." on storage.objects;
drop policy if exists "Authenticated users can upload avatars." on storage.objects;
create policy "Authenticated users can upload avatars." on storage.objects
  for insert
  with check (
    bucket_id = 'avatars'
    and (select auth.role()) = 'authenticated'
  );
