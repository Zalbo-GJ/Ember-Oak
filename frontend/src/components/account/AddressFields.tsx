import Field from "@/components/Field";
import type { Address } from "@/lib/api";

/** Shared shipping-address inputs (account address book + checkout). */
export default function AddressFields({ value, fallbackName = "" }: { value?: Partial<Address> | null; fallbackName?: string }) {
  // `key` forces the uncontrolled inputs to pick up a newly chosen address.
  return (
    <div key={value?.id ?? "new"} className="space-y-4">
      <Field label="Full name" name="full_name" required defaultValue={value?.full_name ?? fallbackName} autoComplete="name" />
      <Field label="Street address" name="address" required defaultValue={value?.address} autoComplete="street-address" />
      <div className="grid grid-cols-2 gap-4">
        <Field label="City" name="city" required defaultValue={value?.city} autoComplete="address-level2" />
        <Field label="Postal code" name="postal_code" required defaultValue={value?.postal_code} autoComplete="postal-code" />
      </div>
      <Field label="Country" name="country" required defaultValue={value?.country ?? "United States"} autoComplete="country-name" />
    </div>
  );
}
