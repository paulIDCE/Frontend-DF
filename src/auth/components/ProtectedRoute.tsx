import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoadingScreen } from "@idce/kit";
import { useAuth } from "@/auth/AuthContext";

/**
 * Guard de AUTENTICACION.
 *
 * ⚠️ Difiere del kit: esta app NO es satelite del SSO, tiene login propio
 * (hoy Supabase, ver docs/ARQUITECTURA_APP.md). Sin sesion se va a `/login`
 * recordando la ruta pedida. **Falla cerrado**.
 */
/**
 * Bypass TEMPORAL para trabajar sin backend/Supabase (servidor caido).
 * Solo actua en desarrollo (`vite dev`) Y con `VITE_AUTH_BYPASS=true` en
 * `.env.local` (ignorado por git). En el build de produccion `import.meta.env.DEV`
 * es `false`, asi que el guard sigue fallando cerrado.
 */
const AUTH_BYPASS =
  import.meta.env.DEV && import.meta.env.VITE_AUTH_BYPASS === "true";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { session, cargando } = useAuth();
  const location = useLocation();

  if (AUTH_BYPASS) return <>{children}</>;

  if (cargando) return <LoadingScreen tip="Validando sesion..." />;

  if (!session) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
