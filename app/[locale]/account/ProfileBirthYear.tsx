"use client";

import {Suspense, use, type Ref} from "react";
import BirthYearField from "@/app/components/birth-year-field/BirthYearField";
import TextField from "@/app/components/text-field/TextField";

type ProfileBirthYearProps = {
  birthYear: Promise<string>;
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

function LoadedBirthYearField({birthYear, label, error, ref}: ProfileBirthYearProps) {
  const value = use(birthYear);

  // Keyed by the value so the field shows what Shopify holds after a save.
  return <BirthYearField key={value} ref={ref} label={label} defaultValue={value} error={error} />;
}

// The year comes from a slower, optional request, so only this field waits for it. Until it
// arrives the field is disabled, which keeps it out of the submitted data.
export default function ProfileBirthYear(props: ProfileBirthYearProps) {
  return (
    <Suspense fallback={<TextField label={props.label} type="number" disabled />}>
      <LoadedBirthYearField {...props} />
    </Suspense>
  );
}
