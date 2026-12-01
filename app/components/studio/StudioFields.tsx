import {useId} from "react";
import type {ReactNode} from "react";
import styles from "./studio.module.scss";

type Option<Id extends string> = {id: Id; name: string; className?: string};

type RadioGroupProps<Id extends string> = {
  legend: string;
  options: readonly Option<Id>[];
  value: Id;
  onChange: (value: Id) => void;
  // Anything else that belongs to the group, below the choices.
  children?: ReactNode;
};

export function RadioGroup<Id extends string>({
  legend,
  options,
  value,
  onChange,
  children,
}: RadioGroupProps<Id>) {
  const name = useId();

  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="radio"
            name={name}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          <span className={option.className}>{option.name}</span>
        </label>
      ))}
      {children}
    </fieldset>
  );
}

type RangeFieldProps = {
  legend: string;
  min: number;
  max: number;
  step: number;
  value: number;
  // Written after the number, such as "%" or "px".
  unit: string;
  onChange: (value: number) => void;
};

export function RangeField({
  legend,
  min,
  max,
  step,
  value,
  unit,
  onChange,
}: RangeFieldProps) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <label className={styles.slider}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={legend}
          aria-valuetext={`${value}${unit}`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <output>
          {value}
          {unit}
        </output>
      </label>
    </fieldset>
  );
}
