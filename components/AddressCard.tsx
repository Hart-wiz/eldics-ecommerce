"use client";

import { AddressParams } from "@/shared.types";
import {
  deleteAddressDB,
  makeDefaultAddress,
  updateAddressDB,
} from "@/utils/actions/address.actions";
import { useState } from "react";
import toast from "react-hot-toast";

const AddressCard = ({ address }: { address: AddressParams }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    title: address.title ?? "",
    address: address.address ?? "",
    state: address.state ?? "",
    city: address.city ?? "",
    phone: address.phone ?? "",
  });

  const handleMakeDefaultAddress = async () => {
    const defaultSuccess = await makeDefaultAddress(address.id);
    if (defaultSuccess) {
      toast.success("Address set as default");
    } else {
      toast.error("Failed to set address as default.");
    }
  };

  const handleSaveEdit = async () => {
    if (!form.address.trim() || !form.state.trim() || !form.city.trim() || !form.phone.trim()) {
      toast.error("All address fields are required.");
      return;
    }
    try {
      setSaving(true);
      const res = await updateAddressDB(address.id, form);
      if (res.success) {
        toast.success("Address updated");
        setEditing(false);
      } else {
        toast.error(res.error || "Failed to update address.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await deleteAddressDB(address.id);
      if (res.success) {
        toast.success("Address deleted");
      } else {
        toast.error(res.error || "Failed to delete address.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full max-w-sm overflow-hidden bg-black rounded-lg shadow-md m-4 border border-gray-800">
      <div className="px-6 py-4 text-gray-300 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-[#fce3c7]">
            {address.title || address.region}
          </h3>
          {address.is_default && (
            <span className="text-xs px-2 py-0.5 rounded bg-[#043033] text-[#fce3c7]">
              Default
            </span>
          )}
        </div>

        {editing ? (
          <div className="space-y-2 pt-2 text-sm">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
              className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-700 text-white"
            />
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street address"
              className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-700 text-white resize-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-700 text-white"
              />
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-700 text-white"
              />
            </div>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone"
              className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-700 text-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-1.5 text-xs rounded border border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveEdit}
                className="px-3 py-1.5 text-xs rounded bg-[#1a9376] text-white hover:bg-[#147a61] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm space-y-1.5 pt-1">
            <p className="text-gray-400">
              {address.flag} {address.region}
            </p>
            <p>{address.address}</p>
            <p>
              {address.city}, {address.state}
            </p>
            <p>
              {address.country_code} {address.phone}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-gray-800 mt-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="text-xs font-medium text-[#fce3c7] hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>

              {!address.is_default && (
                <button
                  type="button"
                  onClick={handleMakeDefaultAddress}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-[#043033] hover:bg-[#064a4f] rounded-lg transition"
                >
                  Make Default
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressCard;
