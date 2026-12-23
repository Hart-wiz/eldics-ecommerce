import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

function serviceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "[supabase] SUPABASE_SERVICE_ROLE_KEY is not set.\n" +
        "  Add your Supabase Service Role key to .env.local (server-only, never prefix with NEXT_PUBLIC_).",
    );
  }
  return key;
}

/**
 * Server-only Supabase client with elevated privileges for trusted operations
 * such as checkout session creation, Paystack webhook fulfillment, and stock updates.
 * Never import this module from a Client Component.
 */
export function createAdminClient() {
  return createClient(supabaseUrl(), serviceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
