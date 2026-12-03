import { createContext, useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import type { OrigenDatos } from "@/config/app";

/**
 * Origen de los datos de la pantalla actual, para `AvisoOrigenDatos`.
 *
 * Por defecto vale el `origen` de la pantalla en `PANTALLAS`; las pantallas cuyo origen depende de
 * lo que se muestra (los exploradores de cuadros) lo reportan con `useReportarOrigen`.
 *
 * La fuente real la informa la API en cada respuesta (`fuenteDatos`, contrato de BackendDF del
 * 14/10/2026). "Mixto" = parte de las filas sale de la BD (saldos @NNNN o formulas del catalogo
 * `dbo.CuadroFila`) y el resto del JSON.
 */

export interface Reportado {
  ruta: string;
  origen: OrigenDatos;
}

type Ctx = [Reportado | null, (r: Reportado | null) => void];

/** Lo provee `OrigenDatosProvider` (en `AppShell`). */
export const OrigenDatosContext = createContext<Ctx>([null, () => {}]);

/** Origen reportado para la ruta actual (o `undefined` si la pantalla no reporto nada). */
export const useOrigenReportado = (): OrigenDatos | undefined => {
  const [reportado] = useContext(OrigenDatosContext);
  const { pathname } = useLocation();
  return reportado?.ruta === pathname ? reportado.origen : undefined;
};

/** La pantalla informa el origen de lo que esta mostrando. */
export const useReportarOrigen = (origen: OrigenDatos) => {
  const [, reportar] = useContext(OrigenDatosContext);
  const { pathname } = useLocation();
  useEffect(() => {
    reportar({ ruta: pathname, origen });
    return () => reportar(null);
  }, [reportar, pathname, origen]);
};

/**
 * Catalogo de la BD (`dbo.CuadroFila`) al 17/11/2026; coincide con `cuadrosPorFuente` de `/api/meta`
 * (`{ bd: 6, json: 216, mixto: 13 }`). Detalle por cuadro en `docs/backend/CONTRATO_API.md` §10.
 */
/** Todas las filas con formula o saldo en la BD (EFI06 / SFN06 en sus tres analisis). */
const CUADROS_BD = new Set(["EFI01", "SFN01", "EFI02", "SFN02", "EFI06", "SFN06"]);
/** Parte de sus filas en la BD y el resto en el JSON. */
const CUADROS_MIXTOS = new Set([
  "EFI03", "SFN03", "EFI04", "SFN04", "EFI05", "EFI07", "CAR01", "EFI10", "EFI11", "CAR05", "EFI12", "EFI13", "REP01",
]);

/**
 * Origen esperado de `GET /api/cuadros/{id}` con la BD disponible. Se usa mientras la respuesta no
 * llega o si no informa `fuenteDatos`; si SQL cae, la API devuelve todo como `json` y manda su valor.
 * El resto (macro BCE, CAR02-04, EFI08/09, SFN05, tasas TEA/TPE) es JSON.
 */
export const origenCuadro = (id: string): OrigenDatos =>
  CUADROS_BD.has(id) ? "bd" : CUADROS_MIXTOS.has(id) ? "mixto" : "json";
