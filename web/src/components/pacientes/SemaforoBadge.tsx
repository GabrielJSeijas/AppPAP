import type { Semaforo } from "@/types/pacientes";

type SemaforoBadgeProps = {
  semaforo?: Semaforo;
};

export function SemaforoBadge({ semaforo }: SemaforoBadgeProps) {
  if (!semaforo) {
    return (
      <span className="inline-flex rounded-full bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-600 ring-1 ring-gray-200">
        Sin triaje
      </span>
    );
  }

  const styles: Record<Semaforo, string> = {
    VERDE: "bg-green-50 text-green-700 ring-green-200",
    AMARILLO: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    ROJO: "bg-red-50 text-red-700 ring-red-200",
  };

  return (
    <span
      className={[
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        styles[semaforo],
      ].join(" ")}
    >
      {semaforo}
    </span>
  );
}