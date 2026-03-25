import { type ChangeEvent, type HTMLAttributes, type ReactNode } from "react";

interface SelectFieldProps<T extends string>
  extends HTMLAttributes<HTMLSelectElement> {
  value: string | number;
  disabled: boolean;
  label: string;
  name: T;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  errors: Map<string, string[]>;
  children: ReactNode;
}

export function Select<T extends string>(
  props: Partial<SelectFieldProps<T>> & { children: ReactNode },
) {
  const {
    name = "",
    className,
    label = name,
    onChange,
    value,
    disabled = false,
    errors = new Map(),
    children,
    ...rest
  } = props;

  return (
    <div className="input--wrapper">
      <label htmlFor={name}>
        {label}
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={className}
          {...rest}
        >
          {children}
        </select>
      </label>
      {errors.get(name) && (
        <div className="input--errors--container">
          <span>Please address the following errors</span>
          <ul>
            {errors.get(name).map((e: string, i: number) => (
              <li key={`err_${i}`}>{e}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
