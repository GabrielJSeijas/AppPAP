import type { UseFormRegisterReturn } from "react-hook-form";

type BooleanQuestionProps = {
  label: string;
  register: UseFormRegisterReturn;
  danger?: boolean;
};

export function BooleanQuestion({
  label,
  register,
  danger = false,
}: BooleanQuestionProps) {
  return (
    <label
      className={[
        "flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition hover:bg-gray-50",
        danger ? "border-red-200" : "border-gray-200",
      ].join(" ")}
    >
      <input
        {...register}
        type="checkbox"
        className={[
          "mt-1 h-4 w-4 rounded focus:ring-2",
          danger
            ? "border-red-300 text-red-600 focus:ring-red-500"
            : "border-gray-300 text-blue-600 focus:ring-blue-500",
        ].join(" ")}
      />

      <span
        className={
          danger
            ? "text-sm font-medium text-red-900"
            : "text-sm font-medium text-gray-800"
        }
      >
        {label}
      </span>
    </label>
  );
}