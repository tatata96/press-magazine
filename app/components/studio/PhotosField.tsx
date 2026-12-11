import {RadioGroup} from "./StudioFields";

type PhotosFieldProps = {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

export default function PhotosField({isOn, onChange}: PhotosFieldProps) {
  return (
    <RadioGroup
      legend="Photos"
      options={[
        {id: "on", name: "On"},
        {id: "off", name: "Off"},
      ]}
      value={isOn ? "on" : "off"}
      onChange={(value) => onChange(value === "on")}
    />
  );
}
