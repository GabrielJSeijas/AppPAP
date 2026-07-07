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