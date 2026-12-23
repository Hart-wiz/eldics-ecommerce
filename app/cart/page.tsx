import CartPage from "@/components/CartPage";
import { AddressParams } from "@/shared.types";
import { createClient } from "@/utils/supabase/server";

export default async function Cart() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let addresses: AddressParams[] = [];

  if (user) {
    const { data, error } = await supabase
      .from("address")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      addresses = data as AddressParams[];
    }
  }

  return <CartPage addresses={addresses} isAuthenticated={Boolean(user)} />;
}
