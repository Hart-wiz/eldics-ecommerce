"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { assets } from "@/public/assets/assets";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { saveAddressDB } from "@/utils/actions/address.actions";

const allRegions = [
  { region: "Nigeria", code: "+234", flag: "🇳🇬" },
  { region: "Ghana", code: "+233", flag: "🇬🇭" },
];

const NewAddress = () => {
  const router = useRouter();
  const [userAddressDetails, setUserAddressDetails] = useState({
    region: "",
    title: "",
    address: "",
    state: "",
    city: "",
    phone: "",
    flag: "",
    countryCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [openRegion, setOpenRegion] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<{
    region: string;
    code: string;
    flag: string;
  }>();
  const regionRef = useRef<HTMLDivElement>(null);

  const disabled =
    loading ||
    !userAddressDetails.region ||
    !userAddressDetails.title ||
    !userAddressDetails.address ||
    !userAddressDetails.state ||
    !userAddressDetails.city ||
    !userAddressDetails.phone;

  const handleAddress = async () => {
    if (disabled) return;
    try {
      setLoading(true);
      const saveResult = await saveAddressDB(userAddressDetails);

      if (!saveResult.success) {
        toast.error(
          saveResult.error || "Your address wasn't saved yet. Please try again.",
        );
        return;
      }

      toast.success("Address saved successfully");
      setUserAddressDetails({
        region: "",
        title: "",
        address: "",
        state: "",
        city: "",
        phone: "",
        flag: "",
        countryCode: "",
      });
      setSelectedRegion(undefined);
      router.refresh();
    } catch (error) {
      console.error("Error saving address:", error);
      toast.error("Failed to save address.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        regionRef.current &&
        !regionRef.current.contains(event.target as Node)
      ) {
        setOpenRegion(false);
      }
    };

    const handleScroll = () => {
      setOpenRegion(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <div className="px-6 md:px-16 lg:px-32 py-16 flex flex-col md:flex-row justify-between">
      <div className="w-full">
        <p className="text-2xl md:text-3xl text-gray-500">
          Add Shipping{" "}
          <span className="font-semibold text-[#1a9376]">Address</span>
        </p>
        <div className="space-y-3 max-w-sm mt-10">
          {/* Country / Region selector */}
          <div className="relative inline-flex w-[320px]" ref={regionRef}>
            <span className="inline-flex divide-x divide-gray-300 overflow-hidden rounded border border-gray-300 bg-white shadow-sm">
              <button
                onClick={() => setOpenRegion(!openRegion)}
                type="button"
                className="px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:relative"
              >
                {userAddressDetails.region || "Country/Region"}
              </button>

              <button
                onClick={() => setOpenRegion(!openRegion)}
                type="button"
                className="px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:relative"
                aria-label="Toggle region menu"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className={`size-4 transition-transform ${
                    openRegion ? "rotate-180" : ""
                  }`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19.5 8.25-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>
            </span>

            {openRegion && (
              <div
                role="menu"
                className="w-full absolute start-0 top-12 z-20 overflow-hidden rounded border border-gray-300 bg-black shadow-sm flex flex-col items-start"
              >
                {allRegions.map((eachRegion) => (
                  <button
                    type="button"
                    key={eachRegion.region}
                    onClick={() => {
                      setUserAddressDetails((prevState) => ({
                        ...prevState,
                        region: eachRegion.region,
                        countryCode: eachRegion.code,
                        flag: eachRegion.flag,
                      }));
                      setSelectedRegion(eachRegion);
                      setOpenRegion(false);
                    }}
                    className="px-3 py-2 text-left text-sm font-medium text-gray-200 transition-colors hover:bg-gray-800 w-full"
                    role="menuitem"
                  >
                    {eachRegion.flag} {eachRegion.region} ({eachRegion.code})
                  </button>
                ))}
              </div>
            )}
          </div>

          <input
            className="px-3 py-2.5 focus:border-[#1a9376] transition border border-gray-500/30 rounded outline-none w-full text-gray-700"
            type="text"
            placeholder="Title of the address e.g. Home, Office"
            name="title"
            onChange={(e) =>
              setUserAddressDetails({
                ...userAddressDetails,
                title: e.target.value,
              })
            }
            value={userAddressDetails.title}
          />
          <textarea
            className="px-3 py-2.5 focus:border-[#1a9376] transition border border-gray-500/30 rounded outline-none w-full text-gray-700 resize-none"
            rows={4}
            placeholder="Full street address e.g. 9 Solanke Ebube Street"
            name="address"
            onChange={(e) =>
              setUserAddressDetails({
                ...userAddressDetails,
                address: e.target.value,
              })
            }
            value={userAddressDetails.address}
          />
          <input
            className="px-3 py-2.5 focus:border-[#1a9376] transition border border-gray-500/30 rounded outline-none w-full text-gray-700"
            type="text"
            placeholder="State e.g. Lagos"
            name="state"
            onChange={(e) =>
              setUserAddressDetails({
                ...userAddressDetails,
                state: e.target.value,
              })
            }
            value={userAddressDetails.state}
          />
          <input
            className="px-3 py-2.5 focus:border-[#1a9376] transition border border-gray-500/30 rounded outline-none w-full text-gray-700"
            type="text"
            placeholder="City e.g. Ikeja"
            name="city"
            onChange={(e) =>
              setUserAddressDetails({
                ...userAddressDetails,
                city: e.target.value,
              })
            }
            value={userAddressDetails.city}
          />

          <div className="flex">
            <div className="inline-flex items-center px-3 py-2 border border-gray-600 bg-gray-800 rounded-l-md min-w-[96px] text-sm text-gray-200">
              {selectedRegion
                ? `${selectedRegion.flag} ${selectedRegion.code}`
                : "Region"}
            </div>
            <input
              onChange={(e) =>
                setUserAddressDetails({
                  ...userAddressDetails,
                  phone: e.target.value.trim(),
                })
              }
              value={userAddressDetails.phone}
              disabled={!userAddressDetails.region}
              className="w-full px-3 py-2 border border-gray-600 bg-gray-900 text-gray-100 rounded-r-md focus:outline-none sm:text-sm disabled:opacity-50"
              placeholder="Phone number"
              name="phone"
              id="phone"
              type="tel"
            />
          </div>

          {userAddressDetails.region && userAddressDetails.phone && (
            <p className="text-sm text-gray-700">
              Phone: {selectedRegion?.code} {userAddressDetails.phone}
            </p>
          )}

          {!userAddressDetails.region && (
            <p className="text-gray-600 text-xs">
              <span className="text-red-500">*</span> Select a country/region
              above to enable phone input.
            </p>
          )}
        </div>
        <button
          disabled={disabled}
          onClick={handleAddress}
          type="button"
          className={`max-w-sm w-full mt-6 rounded ${
            disabled
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#1a9376] hover:bg-black"
          } text-white py-3 uppercase transition`}
        >
          {loading ? "Saving Address..." : "Save Address"}
        </button>
      </div>
      <Image
        className="md:mr-16 mt-16 md:mt-0"
        src={assets.my_location_image}
        alt="Shipping location"
      />
    </div>
  );
};

export default NewAddress;
