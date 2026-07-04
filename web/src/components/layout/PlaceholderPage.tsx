import { ReactNode } from "react";

type PlaceholderPageProps = {
  title: string;
  description: string;
  icon?: ReactNode;
};

export function PlaceholderPage({
  title,
  description,
  icon,
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center shadow-sm">
        {icon && (
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            {icon}
          </div>
        )}

        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {description}
        </p>

        <div className="mt-6 rounded-xl bg-gray-50 px-4 py-3 text-xs font-medium text-gray-500">
          Pantalla pendiente por construir
        </div>
      </div>
    </div>
  );
}