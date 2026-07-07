"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

type ScaleOption = {
  value: number;
  label: string;
};

type ScaleQuestionProps<TFieldValues extends FieldValues> = {
  label: string;
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  options: ScaleOption[];
  columns?: "3" | "4";
  showValue?: boolean;
};

export function ScaleQuestion<TFieldValues extends FieldValues>({
  label,
  name,
  control,
  options,
  columns = "4",
  showValue = true,
}: ScaleQuestionProps<TFieldValues>) {
  const gridClass =
    columns === "3" ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div>
      <p className="text-sm font-semibold text-gray-800">{label}</p>

      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className={["mt-3 grid gap-2", gridClass].join(" ")}>
            {options.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option.value}
                  checked={Number(field.value) === option.value}
                  onChange={() => field.onChange(option.value)}
                  className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                />

                <span>
                  {showValue && (
                    <>
                      <span className="font-semibold">{option.value}</span>{" "}
                    </>
                  )}
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        )}
      />
    </div>
  );
}