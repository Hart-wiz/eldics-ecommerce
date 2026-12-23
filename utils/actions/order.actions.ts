"use server";

import { OrderParams } from "@/shared.types";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";

export async function fetchOrderById(
  orderId: string,
): Promise<OrderParams | null> {
  const supabase = await createClient();

  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) {
    redirect(`/login?next=${encodeURIComponent(`/order/${orderId}`)}`);
  }

  const { data: orderData, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Error fetching order:", error);
    return null;
  }

  return orderData as OrderParams;
}

export async function fetchUserOrders(): Promise<OrderParams[]> {
  const supabase = await createClient();

  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) {
    redirect("/login?next=/orders");
  }

  const { data: allUserOrders, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user orders:", error);
    return [];
  }

  return (allUserOrders ?? []) as OrderParams[];
}
