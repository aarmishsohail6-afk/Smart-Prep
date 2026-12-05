"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Trash2, MapPin, Star } from "lucide-react";


const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Valid phone is required"),
  country: z.string().default("Pakistan"),
  city: z.string().min(2, "City is required"),
  address: z.string().min(5, "Address is required"),
  postalCode: z.string().optional(),
  isDefault: z.boolean().default(false),
});

type AddressForm = z.infer<typeof addressSchema>;
type Address = AddressForm & { id: string };

const KARACHI_AREAS = [
  "Ancholi","Bahadurabad","Baldia Town","Bin Qasim","Buffer Zone","Cantt Station","City Station",
  "Clifton Block 1","Clifton Block 2","Clifton Block 3","Clifton Block 4","Clifton Block 5",
  "Clifton Block 6","Clifton Block 7","Clifton Block 8","Clifton Block 9",
  "Defence Phase 1","Defence Phase 2","Defence Phase 4","Defence Phase 5","Defence Phase 6",
  "Defence Phase 7","Defence Phase 8","Drigh Road","Empress Market",
  "Federal B Area Block 1","Federal B Area Block 2","Federal B Area Block 3","Federal B Area Block 4",
  "Federal B Area Block 5","Federal B Area Block 6","Federal B Area Block 7","Federal B Area Block 8",
  "Federal B Area Block 9","Federal B Area Block 10","Federal B Area Block 11","Federal B Area Block 12",
  "Federal B Area Block 13","Federal B Area Block 14","Federal B Area Block 15","Federal B Area Block 16",
  "Federal B Area Block 17","Federal B Area Block 18","Federal B Area Block 19","Federal B Area Block 20",
  "Garden","Gulberg","Gulistan-e-Jauhar Block 1","Gulistan-e-Jauhar Block 2","Gulistan-e-Jauhar Block 3",
  "Gulistan-e-Jauhar Block 4","Gulistan-e-Jauhar Block 5","Gulistan-e-Jauhar Block 6",
  "Gulistan-e-Jauhar Block 7","Gulistan-e-Jauhar Block 8","Gulistan-e-Jauhar Block 9",
  "Gulistan-e-Jauhar Block 10","Gulistan-e-Jauhar Block 11","Gulistan-e-Jauhar Block 12",
  "Gulistan-e-Jauhar Block 13","Gulistan-e-Jauhar Block 14","Gulistan-e-Jauhar Block 15",
  "Gulistan-e-Jauhar Block 16","Gulistan-e-Jauhar Block 17","Gulistan-e-Jauhar Block 18",
  "Gulistan-e-Jauhar Block 19","Gulistan-e-Jauhar Block 20",
  "Gulshan-e-Iqbal Block 1","Gulshan-e-Iqbal Block 2","Gulshan-e-Iqbal Block 3","Gulshan-e-Iqbal Block 4",
  "Gulshan-e-Iqbal Block 5","Gulshan-e-Iqbal Block 6","Gulshan-e-Iqbal Block 7","Gulshan-e-Iqbal Block 10",
  "Gulshan-e-Iqbal Block 11","Gulshan-e-Iqbal Block 13","Gulshan-e-Iqbal Block 14","Gulshan-e-Iqbal Block 15",
  "Gulshan-e-Iqbal Block 16","Gulshan-e-Iqbal Block 17","Gulshan-e-Iqbal Block 18","Gulshan-e-Iqbal Block 19",
  "Gulzar-e-Hijri","Hawksbay","I.I. Chundrigar Road","Jamshed Town","Karachi University","Keamari",
  "Kharadar","Korangi","Korangi Industrial Area","Landhi","Liaquatabad","Lyari","M.A. Jinnah Road",
  "Malir","Malir Cantt","Manghopir","Maripur","Model Colony","Nazimabad","Nazimabad Block 1",
  "Nazimabad Block 2","Nazimabad Block 3","Nazimabad Block 4","New Karachi",
  "North Karachi Sector 5A","North Karachi Sector 5B","North Karachi Sector 5C","North Karachi Sector 5D",
  "North Karachi Sector 7A","North Karachi Sector 7B","North Karachi Sector 7C","North Karachi Sector 7D",
  "North Karachi Sector 11A","North Karachi Sector 11B","North Karachi Sector 11C","North Karachi Sector 11D",
  "North Karachi Sector 11E","North Karachi Sector 11F","North Karachi Sector 11G","North Karachi Sector 11H",
  "North Karachi Sector 11I","North Karachi Sector 11J","North Karachi Sector 11K","North Karachi Sector 11L",
  "North Nazimabad Block A","North Nazimabad Block B","North Nazimabad Block C","North Nazimabad Block D",
  "North Nazimabad Block E","North Nazimabad Block F","North Nazimabad Block G","North Nazimabad Block H",
  "North Nazimabad Block I","North Nazimabad Block J","North Nazimabad Block K","North Nazimabad Block L",
  "North Nazimabad Block M","North Nazimabad Block N","Orangi Town","Pechs","PIB Colony","Preedy Street",
  "Saddar","Shah Faisal Colony","Shahrah-e-Faisal","SITE Area","Soldier Bazaar","Surjani Town","Tariq Road",
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");
  const [areaError, setAreaError] = useState("");

  const { register, handleSubmit, reset, setValue, formState: { errors } } =
    useForm<AddressForm>({ resolver: zodResolver(addressSchema) });

  useEffect(() => {
    fetchAddresses();
  }, []);

  async function fetchAddresses() {
    const res = await fetch("/api/account/addresses");
    const data = await res.json();
    if (data.success) setAddresses(data.data);
    setIsLoading(false);
  }

  async function onSubmit(data: AddressForm) {
    if (!selectedArea) {
      setAreaError("Please select a delivery area");
      return;
    }
    setAreaError("");
    setIsSaving(true);
    setError("");
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (res.ok) {
      await fetchAddresses();
      setIsAdding(false);
      reset();
      setAreaSearch("");
      setSelectedArea("");
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsSaving(false);
  }

  async function deleteAddress(id: string) {
    if (!confirm("Delete this address?")) return;
    await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    setAddresses(addresses.filter((a) => a.id !== id));
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center">
              <MapPin className="w-5 h-5 text-[#C8FF1F]" />
            </div>
            <h2 className="text-lg font-bold text-[#C9C6D6]">My Addresses</h2>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2 px-4 rounded-lg text-sm transition-colors min-h-[44px] w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>

        {/* Add Address Form */}
        {isAdding && (
          <div className="mb-6 p-4 bg-[#161A35] rounded-xl border border-[rgba(201,198,214,0.14)]">
            <h3 className="text-[#C9C6D6] font-medium mb-4">New Address</h3>
            {error && (
              <p className="text-red-400 text-sm mb-3">{error}</p>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <input
                    {...register("fullName")}
                    placeholder="Full Name *"
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                  />
                  {errors.fullName && (
                    <p className="text-red-400 text-xs mt-1">{errors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <input
                    {...register("phone")}
                    placeholder="Phone *"
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                  />
                  {errors.phone && (
                    <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={areaSearch}
                    onChange={(e) => {
                      setAreaSearch(e.target.value);
                      setShowAreaDropdown(true);
                      if (!e.target.value) setSelectedArea("");
                    }}
                    onFocus={() => setShowAreaDropdown(true)}
                    placeholder="Search area (e.g. Gulshan, Clifton...)"
                    autoComplete="off"
                    className={`w-full bg-[#1D2244] border rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none text-sm ${
                      areaError ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
                    }`}
                  />
                  {showAreaDropdown && areaSearch.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl shadow-2xl max-h-48 overflow-y-auto scrollbar-thin scrollbar-track-[rgba(255,255,255,0.02)] scrollbar-thumb-[#C8FF1F]/20 hover:scrollbar-thumb-[#C8FF1F]/40">
                      {KARACHI_AREAS.filter((a) =>
                        a.toLowerCase().includes(areaSearch.toLowerCase())
                      ).length > 0 ? (
                        KARACHI_AREAS.filter((a) =>
                          a.toLowerCase().includes(areaSearch.toLowerCase())
                        ).map((area) => (
                          <button
                            key={area}
                            type="button"
                            onClick={() => {
                              setSelectedArea(area);
                              setAreaSearch(area);
                              setValue("city", area);
                              setShowAreaDropdown(false);
                              setAreaError("");
                            }}
                            className="w-full text-left px-3 py-2 text-[#C9C6D6] text-sm hover:bg-[#1D2244] transition-colors"
                          >
                            {area}
                          </button>
                        ))
                      ) : (
                        <p className="text-[#C9C6D6] text-sm text-center py-3">No area found</p>
                      )}
                    </div>
                  )}
                  {showAreaDropdown && areaSearch.length > 0 && (
                    <div className="fixed inset-0 z-40" onClick={() => setShowAreaDropdown(false)} />
                  )}
                  {areaError && <p className="text-red-400 text-xs mt-1">{areaError}</p>}
                </div>
                <div>
                  <input
                    {...register("postalCode")}
                    placeholder="Postal Code"
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                  />
                </div>
              </div>
              <input
                {...register("address")}
                placeholder="Street Address *"
                className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
              />
              {errors.address && (
                <p className="text-red-400 text-xs mt-1">{errors.address.message}</p>
              )}
              <div className="flex items-center gap-2">
                <input
                  {...register("isDefault")}
                  type="checkbox"
                  id="isDefault"
                  className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
                />
                <label htmlFor="isDefault" className="text-sm text-[#C9C6D6]">
                  Set as default address
                </label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2 px-4 rounded-lg text-sm transition-colors min-h-[44px] flex-1"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => { setIsAdding(false); reset(); setAreaSearch(""); setSelectedArea(""); setAreaError(""); }}
                  className="py-2 px-4 rounded-lg text-sm text-[#C9C6D6] hover:text-[#C9C6D6] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Address List */}
        {addresses.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="w-12 h-12 text-[#9995AD] mx-auto mb-3" />
            <p className="text-[#C9C6D6]">No addresses saved yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 bg-[#161A35] rounded-xl border border-[rgba(201,198,214,0.14)] flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[#C9C6D6] font-medium">{addr.fullName}</p>
                    {addr.isDefault && (
                      <span className="flex items-center gap-1 text-xs text-[#C8FF1F] bg-[#C8FF1F]/10 px-2 py-0.5 rounded-full">
                        <Star className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                  <p className="text-[#C9C6D6] text-sm">{addr.phone}</p>
                  <p className="text-[#C9C6D6] text-sm">
                    {addr.address}, {addr.city}
                    {addr.postalCode ? `, ${addr.postalCode}` : ""},{" "}
                    {addr.country}
                  </p>
                </div>
                <button
                  onClick={() => deleteAddress(addr.id)}
                  className="text-red-400 hover:text-red-300 p-1 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}