"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, User } from "lucide-react";

// Mock de usuarios según rol
const mockUsers = [
  { email: "psicologo@app-pap.org", password: "demo1234", role: "PSICOLOGO", nombre: "Lic. María Pérez" },
  { email: "supervisor@app-pap.org", password: "demo1234", role: "SUPERVISOR", nombre: "Dr. Carlos Gómez" },
  { email: "admin@app-pap.org", password: "demo1234", role: "ADMIN", nombre: "Coord. Ana Rodríguez" },
];

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("admin@app-pap.org");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  useEffect(() => {
    const hasSession = document.cookie
      .split("; ")
      .some((cookie) => cookie.startsWith("app_pap_mock_session="));

    if (hasSession) {
      router.replace("/dashboard");
    }
  }, [router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    // Mock temporal hasta conectar POST /auth/login
    setTimeout(() => {
      const user = mockUsers.find(u => u.email === email && u.password === password);
      
      if (user) {
        // Guardar sesión mock con rol
        document.cookie = `app_pap_mock_session=true; path=/; max-age=86400; SameSite=Lax`;
        document.cookie = `app_pap_mock_role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
        document.cookie = `app_pap_mock_user=${encodeURIComponent(user.nombre)}; path=/; max-age=86400; SameSite=Lax`;

        // Redirigir según rol
        if (user.role === "PSICOLOGO") {
          router.replace("/pacientes");
        } else {
          router.replace("/dashboard");
        }
      } else {
        setError("Credenciales incorrectas");
      }
      
      setIsLoading(false);
    }, 700);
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
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  placeholder="correo@app-pap.org"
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
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">Credenciales de prueba:</p>
            <div className="mt-2 space-y-1 text-xs text-blue-800">
              <p><strong>Psicólogo:</strong> psicologo@app-pap.org / demo1234</p>
              <p><strong>Supervisor:</strong> supervisor@app-pap.org / demo1234</p>
              <p><strong>Admin:</strong> admin@app-pap.org / demo1234</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}