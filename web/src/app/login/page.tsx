"use client";
import { saveSession } from "@/services/session";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { login } from "@/services/auth";

// Mock de usuarios según rol
const mockUsers = [
  { email: "psicologo@app-pap.org", password: "demo1234", role: "PSICOLOGO", nombre: "Lic. María Pérez" },
  { email: "supervisor@app-pap.org", password: "demo1234", role: "SUPERVISOR", nombre: "Dr. Carlos Gómez" },
  { email: "admin@app-pap.org", password: "demo1234", role: "ADMIN", nombre: "Coord. Ana Rodríguez" },
];

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const hasSession = document.cookie
      .split("; ")
      .some((cookie) => cookie.startsWith("app_pap_session="));

    if (hasSession) {
      router.replace("/dashboard");
    }
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    setError("");

    try {
      const data = await login({
        email,
        password,
      });

      saveSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      });

      router.replace("/dashboard");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <ShieldCheck className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">App PAP</h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Plataforma de primeros auxilios psicológicos y seguimiento clínico.
          </p>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Iniciar sesión</h2>
            <p className="mt-1 text-sm text-gray-500">
              Acceso para psicólogos, coordinadores y administradores.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Correo electrónico
              </label>
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                <Mail className="h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full border-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  placeholder="correo@appap.org"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Contraseña
              </label>
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                <Lock className="h-4 w-4 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full border-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              Backend de prueba conectado
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              Este login usa el backend temporal de pruebas. 
              La sesión se conserva para no romper las rutas internas.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
