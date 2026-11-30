import Image from "next/image";
import {useId} from "react";
import studio from "@/app/components/studio/studio.module.scss";
import {PHOTOS} from "./options";

type PhotoPickerProps = {
  legend: string;
  value: string;
  onChange: (src: string) => void;
};

export default function PhotoPicker({
  legend,
  value,
  onChange,
}: PhotoPickerProps) {
  const name = useId();

  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className={studio.photos}>
        {PHOTOS.map((src, index) => (
          <label key={src}>
            <input
              type="radio"
              name={name}
              aria-label={`Photo ${index + 1}`}
              checked={value === src}
              onChange={() => onChange(src)}
            />
            <Image src={src} alt="" width={48} height={64} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
