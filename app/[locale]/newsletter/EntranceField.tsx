import {RadioGroup} from "@/app/components/studio/StudioFields";
import type {Entrance} from "./entrance";

type EntranceFieldProps = {
  legend: string;
  value: Entrance;
  onChange: (value: Entrance) => void;
};

export default function EntranceField({
  legend,
  value,
  onChange,
}: EntranceFieldProps) {
  return (
    <RadioGroup
      legend={legend}
      options={[
        {id: "pop", name: "Pop"},
        {id: "slide", name: "Slide"},
        {id: "none", name: "None"},
      ]}
      value={value}
      onChange={onChange}
    />
  );
}
