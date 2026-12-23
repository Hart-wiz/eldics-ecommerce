import AddressCard from "@/components/AddressCard";
import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import NewAddress from "@/components/NewAddress";
import { AddressParams } from "@/shared.types";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function Address() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/address");
  }

  const { data } = await supabase
    .from("address")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <Navbar />
      <NewAddress />

      {data && data.length > 0 && (
        <section className="pb-16">
          <div className="flex flex-col items-center mb-6 mt-8">
            <h2 className="text-3xl font-medium">
              My <span className="font-medium text-[#043033]">Addresses</span>
            </h2>
            <div className="w-28 h-0.5 bg-[#043033] mt-2" />
          </div>

          <div className="bg-[#043033] py-6 px-4 flex flex-wrap items-stretch justify-center">
            {data.map((address: AddressParams) => (
              <AddressCard address={address} key={address.id} />
            ))}
          </div>
        </section>
      )}
      <Footer />
    </>
  );
}
