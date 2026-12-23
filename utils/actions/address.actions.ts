"use server";

import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import { revalidatePath } from "next/cache";

interface AddressDBParams {
  region: string;
  title: string;
  address: string;
  state: string;
  city: string;
  phone: string;
  countryCode: string;
  flag: string;
}

export async function fetchAddresses() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { data: addresses, error } = await supabase
    .from("address")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching addresses:", error);
    return [];
  }

  return addresses ?? [];
}

export async function saveAddressDB(formData: AddressDBParams) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("address")
    .insert([
      {
        user_id: userId,
        region: formData.region.trim(),
        title: formData.title.trim(),
        address: formData.address.trim(),
        state: formData.state.trim(),
        city: formData.city.trim(),
        country_code: formData.countryCode.trim(),
        flag: formData.flag.trim(),
        phone: formData.phone.trim(),
      },
    ])
    .select();

  if (error) {
    console.error("Error saving address:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/address");
  revalidatePath("/cart");
  return { success: true };
}

export async function updateAddressDB(
  addressId: string,
  formData: {
    title: string;
    address: string;
    state: string;
    city: string;
    phone: string;
  },
) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("address")
    .update({
      title: formData.title.trim(),
      address: formData.address.trim(),
      state: formData.state.trim(),
      city: formData.city.trim(),
      phone: formData.phone.trim(),
    })
    .eq("id", addressId)
    .eq("user_id", userId);

  if (error) {
    console.error("Error updating address:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/address");
  revalidatePath("/cart");
  return { success: true };
}

export async function deleteAddressDB(addressId: string) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("address")
    .delete()
    .eq("id", addressId)
    .eq("user_id", userId);

  if (error) {
    console.error("Error deleting address:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/address");
  revalidatePath("/cart");
  return { success: true };
}

export async function makeDefaultAddress(addressId: string) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("address")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", userId)
    .select();

  if (error) {
    console.error("Error setting default address:", error);
    return false;
  }

  revalidatePath("/address");
  revalidatePath("/cart");
  return true;
}
