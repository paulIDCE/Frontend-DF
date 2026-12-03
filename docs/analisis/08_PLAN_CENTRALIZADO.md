# 08 · Plan centralizado por fases — AnalisisFinanciero + BackendDF

Fecha: 19/10/2026. Reemplaza, **para planificar y delegar**, a dos planes que hasta hoy iban por separado:

- [06_PLAN_INTEGRACION_POR_FASES.md](06_PLAN_INTEGRACION_POR_FASES.md): funcionalidades del front (fases 1–6, issues #2–#51 en `paulIDCE/Frontend-DF`).
- `BackendDF/docs/informe-sav-a-sql.md` §8.7 y §10: migración de los cuadros a SQL (fases 0–3 del backend y frentes A–D).

Suma lo de [07_INTEGRACION_EXCEL_HAF_CRDIAMIGO.md](07_INTEGRACION_EXCEL_HAF_CRDIAMIGO.md) y la solicitud que hoy se entrega a quien genera los JSON: `BackendDF/docs/solicitud-datos-origen.xlsx` (versión 2026‑10‑19), con su guía `BackendDF/docs/reunion-hallazgos-datos-origen.md`.

El 06 y el 07 quedan como referencia del **qué** y del **por qué** de cada ítem. Este documento manda en el **cuándo** y el **quién**.

- **Por qué un plan nuevo:** el 06 ordena por complejidad de datos; el backend, por cuadro migrado. Ninguno de los dos dice **qué se puede hacer ya y qué espera a la fuente de los datos**, que es lo que hace falta para repartir trabajo.
- **Criterio de orden:** las fases se ordenan por **de qué dependen**. Las fases 1 y 2 no esperan a nadie y arrancan hoy, en paralelo con la reunión. Las 3 y 4 arrancan cuando la fuente responda.

---

## 0. Cómo leerlo

**Roles** (los nombres se asignan en el tablero de §9)

| Rol | Quién es | Repositorio |
|---|---|---|
| **LÍD** | Líder técnico: coordina con la fuente de los datos y con negocio | — |
| **FE** | Frontend | `AnalisisFInanciero` |
| **BE** | Backend .NET / SQL (endpoints, SP de lectura, catálogo de cuadros) | `BackendDF` |
| **ETL** | DBA de `idce_bco_coop` y de `sp_etl_bce` | `BackendDF/db` |
| **AD** | Analista de datos: fórmulas, paridad contra los JSON | `BackendDF/db/fase3`, `tools/` |
| **NEG** | Negocio: valida metodología y firma fórmulas | — |

**Marcas:** 🟢 hecho · 🟡 parcial · 🔴 pendiente · ⏳ espera una respuesta de la fuente · 📘 fórmula estándar a validar con negocio.

---

## 1. Dónde estamos (verificado el 19/10/2026)

| Frente | Estado | Evidencia |
|---|---|---|
| Front, Fase 1 del 06 | 🟢 1.1–1.20 hechos (02/10), 1.22 fuente BD/JSON (14/10) y 1.23 hojas macro (15/10) | Rama `feature/fase-1-front-datos-existentes`; `src/modulos/Analisis/paginas/macro*.tsx` |
| Front, pendientes de Fase 1 | 🔴 #41 (suficiencia y FK), #42 (cobertura por segmento). #48 y #50 cerrados el 19/10/2026 | `gh issue list` |
| Front en `main` | 🔴 La rama de Fase 1 no está mergeada | `git branch -a` |
| Backend, migración a SQL | 🟡 **7 507 filas** de cuadros salen de la BD; **3 037 filas** (1 880 distintas) siguen en JSON | `BackendDF/db/fase3/`, rama `feature/fase3-catalogo-fuente-datos` |
| Backend, fuente por dato | 🟢 `fuenteDatos`, `sinHistoriaHasta`, `/api/meta` | `BackendDF/docs/contrato-fuente-datos.md` |
| Solicitud a la fuente | 🟡 Lista para entregar hoy: 32 bloques de cuadros, 4 bases faltantes, 18 consultas | `solicitud-datos-origen.xlsx` |

### 1.1 Correcciones al 07

| El 07 decía | Lo que hay | Consecuencia |
|---|---|---|
| "Ninguna cuenta a nivel de código SEPS" (frontera B/C) | La BD (`B11`) tiene el balance por cuenta: 544 cuentas, solo les falta el nombre (consulta E4) | #44 (3.9, cuentas por código en la API) **ya no depende de la fuente**: pasa a la Fase 2, trabajo de BE |
| Suficiencia patrimonial y FK como derivados nuevos del front (`DER_SUF_PATR`, `DER_FK`) | Ya existen como códigos del JSON: `SB025`, `SBP003` (FK), `SB018B` (FI) y `SBP005` (FK/FI). Su fórmula está pedida en la solicitud (EFI11) | #41 muestra esos códigos; el derivado queda solo como respaldo y se descarta cuando la fórmula llegue a la BD |
| ROA/ROE: la anualización es una decisión abierta | El backend ya reproduce `IF002`/`IF004` en las 229 entidades, regla de diciembre incluida (×12/mes sobre promedio desde diciembre) | #47 (4.10) queda en documentar la convención en `notas.ts`; el `×13/3` del Excel HAF no se adopta |

---

## 2. Mapa de fases

| Fase | Qué es | Depende de | Roles | Arranca | Criterio de salida |
|---|---|---|---|---|---|
| **0** | Reunión con la fuente y registro de respuestas | — | LÍD, AD | Hoy | Checklist de §3 cerrado, con fechas y responsables del otro lado |
| **1** | Cierre del front con lo que ya hay | — | FE | Hoy | #41, #42 cerrados; Fase 1 en `main` |
| **2** | Backend y ETL con los datos que ya tenemos | — | BE, ETL, AD, FE | Hoy | Endpoints 2.1–2.4, 2.7 y 3.9 en el contrato y consumidos |
| **3** | Incorporar las respuestas de la fuente (fórmulas, variables del `.sav`, decisiones) | Fase 0 ⏳ | AD, ETL, BE, FE | Al llegar cada respuesta | Las 3 037 filas en JSON pasan a BD o quedan explicadas |
| **4** | Las 4 bases nuevas (Indicadores financieros, Tasas, Macro, Georreferencial) | Entrega de la fuente ⏳ | ETL, BE, FE | Al recibir cada base | Cada base cargada, servida y en pantalla |
| **5** | Metodología con negocio | Fases 2–4 | NEG, AD, FE | Cuando haya grupo par y catálogo | Fórmulas firmadas |
| **6** | Compuestas y datos fuera de nuestras fuentes | Fases 1–5 / decisión de producto | FE, BE, NEG | Después | Informe a medida, resumen completo; decisiones de producto tomadas |

```
            ┌─ Fase 1 (FE) ─────────────────────────────┐
Hoy ────────┼─ Fase 2 (BE, ETL, AD) ────────────────────┼──► Fase 5 (NEG) ──► Fase 6
            └─ Fase 0 (reunión) ──► Fase 3 (respuestas) ┤
                              └──► Fase 4 (bases nuevas)┘
```

Las fases 1 y 2 son el colchón: mientras la fuente responde, el equipo no se queda parado.

---

## 3. Fase 0 — Reunión y solicitud (hoy → 23/10)

**Roles:** LÍD (conduce), AD (registra). Guía: `reunion-hallazgos-datos-origen.md`.

| # | Tarea | Rol | Issue | Salida |
|---|---|---|---|---|
| 0.1 | Entregar el Excel y explicar cómo se llena (hoja «Instrucciones»: fórmula **o** bloque de R por fila «Sí») | LÍD | #52 | Excel en manos de la fuente |
| 0.2 | **¿Comparte sus scripts de R?** Si sí: forma (repo, correo) y fecha. Resuelve casi todo A1–A7 y B1–B3 de una vez | LÍD | #53 | Fecha de entrega |
| 0.3 | Si no comparte scripts: quién llena la hoja «Detalle por código» y para cuándo; pedir la nota técnica SB/SEPS de CAMELS y PERLAS | LÍD | #54 | Responsable y fecha |
| 0.4 | Decisiones que cambian cifras: **E1** segmento de cooperativas (`segmento` mensual vs. `Tamaño`), **D1** historia reprocesada (¿vale el balance corregido?), **B1** fuente de la cartera por estado de bancos | LÍD | #55 | Decisión registrada, o fecha para tenerla |
| 0.5 | Las 4 bases faltantes: contacto, formato (el de la hoja «Bases faltantes»), periodicidad y fecha de la primera entrega | LÍD | #56 | Una fila por base en §3.1 |
| 0.6 | Geográficos F1–F6: quién corrige y para cuándo | LÍD | #57 | Responsable |
| 0.7 | Registrar las respuestas en la columna «Respuesta» del Excel y en la tabla §3.1; abrir los issues de Fase 3 y 4 que correspondan | AD | #58 | Tabla §3.1 al día |
| 0.8 | **Seguridad, sin esperar a nadie:** sacar las credenciales de `sa` de `sp_etl_bce`, rotar la contraseña y crear el usuario de solo lectura para la API (frente B1 del backend) | ETL | #59 | Credenciales rotadas |

### 3.1 Respuestas de la fuente (se llena en la reunión)

| Tema | Respuesta | Fecha comprometida | Desbloquea |
|---|---|---|---|
| Scripts de R | | | Fase 3 completa |
| Tabla de definiciones (si no hay scripts) | | | Fase 3 completa |
| E1 Segmento de cooperativas | | | 3.3, #6 |
| D1 Historia reprocesada | | | 3.4 |
| B1 Cartera por estado de bancos | | | 3.2 |
| Base Indicadores financieros | | | 3.1, 4.1 |
| Base Tasas de interés | | | 4.2, #20 |
| Base Macroeconómica | | | 4.3, #51 |
| Base Georreferencial (+ F1–F6) | | | 4.4, #16 |
| Depósitos por plazo y cartera por rango (C1, C3) | | | 4.5, #17, #46 |

---

## 4. Fase 1 — Cierre del front con lo que ya hay

**Rol:** FE. **Rama:** `feature/fase-1-front-datos-existentes` (sigue abierta). No depende de la fuente.

| # | Tarea | Issue | Criterio de aceptación |
|---|---|---|---|
| 1.A | Suficiencia patrimonial y FK con los códigos del reporte (`SB025`, `SBP003`, `SB018B`, `SBP005`), con nota metodológica. Derivados del 07 solo si el código no viene | #41 | Se ven para Pichincha y Crediamigo 2026‑07; la nota dice que la fórmula está pedida a la fuente |
| 1.B | Cobertura de provisiones de todos los segmentos (`SB028`–`SB034`) | #42 | Los 7 segmentos en la hoja de cartera, con el conmutador saldo / índice |
| 1.C | 🟢 Cerrados el 19/10/2026 con su evidencia: #48 (fuente BD/JSON) y #50 (macro en la Revista) | #48, #50 | Hecho |
| 1.D | PR de la rama de Fase 1 a `main` (incluye `feature/consumo-api`) | #43 | Mergeado; `pnpm typecheck` y `pnpm lint` limpios |
| 1.E | Opción de locale es‑EC en el kit (`Delta`, `CeldaMoneda`, `fmtMoneda`, `fmtPct`) y revisión de las piezas nuevas (`base100`, `nota`) | — | La revista deja de usar celdas propias para la coma decimal |

---

## 5. Fase 2 — Backend y ETL con los datos que ya tenemos

**Roles:** BE, ETL, AD; FE consume. **Ramas:** `BackendDF` sigue en `feature/fase3-catalogo-fuente-datos` hasta su PR; en el front, `feature/fase-2-backend-calculos`. No depende de la fuente.

| # | Tarea | Rol | Issue | Criterio de aceptación |
|---|---|---|---|---|
| 2.A | `GET /api/benchmarks` (P10–P90 y n por periodo y grupo par) | BE | #2 | En el contrato; el front pinta la banda P25–P75 |
| 2.B | `GET /api/sistema/indicador` (indicador × entidades × periodo) | BE | #3 | El Monitor deja de armar la serie a partir de `/rankings` |
| 2.C | `/rankings?modo=indicador` y derivados materializados en el índice | BE | #4 | Ranking por ratio ordenado en el backend |
| 2.D | Tope de `/entidades/series` a 10 | BE | #5 | Hoja 31 con hasta 10 entidades |
| 2.E | Series mensuales y TAM en el backend | BE | #8 | `?serie=mensual\|tam`; rankings y benchmarks usan la misma serie |
| 2.F | Auditoría del grupo par | BE | #7 | `GET /api/entidades/{id}/auditoria`; depende de 2.A |
| 2.G | Balance y PyG por código de cuenta desde `B11` | BE | #44 | Endpoint con las 544 cuentas por entidad y corte; los nombres llegan con E4 (Fase 3) |
| 2.H | Front: consumir 2.A–2.E y migrar el percentil del grupo par a `/benchmarks` | FE | #9 | Se elimina el cálculo provisional del front |
| 2.I | Validar las 17 cuentas anualizadas de EFI03/SFN03 contra `B11` (la solicitud las marca como tarea nuestra) | AD | #60 | Paridad o diferencia explicada; `@4204A` queda para la consulta D7 |
| 2.J | `IfiPeriodo`: provincia, estado e IFI por mes (frente B4) | ETL | #61 | Provincia del catálogo desde SQL |
| 2.K | Las 10 cuentas resumen 6 y 7 (frente B2) | ETL | #62 | EFI01/SFN01 completos; gráfica de castigados 7103 con dato |
| 2.L | Tablas `Carga` y `B11Agregado` (frente B6) | ETL | #63 | ETag y agregados rápidos |
| 2.M | REP01 y cuadros de saldos que faltan vía SQL (frente A2: EFI02, EFI05, EFI07/10 en sus filas de saldo) | BE | #64 | Paridad 100 % en las filas migradas |

> **Ojo con 2.A:** la solicitud pregunta (bloque «REP01 · Estadísticas entre entidades», A7) con qué universo calcula la fuente sus percentiles y desviaciones. Al llegar la respuesta, `/benchmarks` debe usar el mismo universo, o explicar en el contrato por qué no.

---

## 6. Fase 3 — Incorporar las respuestas de la fuente ⏳

**Roles:** AD (fórmulas), ETL (variables), BE (publicar), FE (pantallas y notas). Se trabaja **por respuesta**, a medida que llegan, no en bloque.

Cada tipo de respuesta ya tiene su camino definido:

| # | Si llega… | Qué se hace | Rol | Herramienta | Cuadros / códigos |
|---|---|---|---|---|---|
| 3.1 | **Fórmulas** (A1–A7) o el bloque de R | Se cargan en `dbo.CuadroFila` y entran solo si cuadran en todas las entidades | AD → BE | `BackendDF/docs/guia-agregar-formula.md`, `tools/paridad.py` | EFI11/CAR05 (37), EFI12 CAMELS e IVF (19), EFI13 PERLAS (34), EFI04/SFN04 fuentes y usos, EFI05/SFN05 excedente de PT, REP01 (indicadores, puntajes, estadísticas) |
| 3.2 | **Variables del `.sav`** (B1–B3): qué variable alimenta cada código y su unidad | Se amplía `IndicadorFin` con las derivadas (frente B5) y se publican | ETL → BE | `sp_etl_bce` | EFI07/CAR01 cartera de bancos, EFI08/CAR02 montos y número, TEA02/TEA01 si las tasas vienen del `.sav` |
| 3.3 | **E1 segmento** | Si vale `segmento`: el ETL lo guarda por mes (2 líneas en `sp_etl_bce` + `IfiPeriodo`). Si vale `Tamaño`: se documenta el cambio de cifras | ETL, FE | `anexo-segmentos-coop.csv` | Agregados Coop S1–S3; issue #6 (grupos par normalizados) |
| 3.4 | **D1, D2, D3, D6** (historia, ceros, ROA/ROE, Orden y Seguridad) | Decisión escrita en el contrato y explicada al usuario | BE, FE | `notas.ts`, `/api/meta` | Análisis horizontal, tasas a 12 meses |
| 3.5 | **E5 historia 2023** | Si es definitiva: se carga 2023 en `B11` como base de cálculo; `sinHistoriaHasta` se corre solo | ETL | Opción B del informe | Tasas a 12 meses y ROA/ROE de 2024 |
| 3.6 | **E2, E3** (las 229 entidades; provincia y rango de activos) | Criterio en el catálogo; nuevos sectores si aplica | BE, FE | `/catalogos` | #14 (banca pública, ONG, 2.º piso) |
| 3.7 | **E4 catálogo de cuentas** | Nombres en la BD | ETL | — | Completa 2.G; habilita #13 |
| 3.8 | **D5 meses futuros, D4, D7** | Confirmar el recorte y cerrar la consulta | BE | `/api/meta` | — |

**Lo que desbloquea en el front** (FE, rama `feature/fase-3-informacion-nueva`):

| # | Funcionalidad | Issue | Depende de |
|---|---|---|---|
| 3.F1 | Catálogo de indicadores `GET /api/catalogos/indicadores` (nombre, unidad, sentido, fórmula). Reemplaza `catalogoIndicadores.ts` | #10 | 3.1 |
| 3.F2 | Límites normativos SEPS / SB (los recopila AD de la normativa, no de la fuente) | #11 | — (AD + NEG) |
| 3.F3 | Glosario de indicadores | #12 | 3.F1 |
| 3.F4 | Desplegable ratio → cuentas | #13 | 3.F1, 2.G, 3.7 |
| 3.F5 | Convención de anualización de ROA/ROE e intermediación, documentada (ver §1.1) | #47 | 3.1 (`Cart_Depo`) |

---

## 7. Fase 4 — Las 4 bases nuevas ⏳

**Roles:** ETL (carga), BE (SP y endpoint), FE (pantalla). Se trabaja **por base**, en el orden en que se reciban. El formato a pedir ya está en la hoja «Bases faltantes» del Excel: archivo largo entidad × mes × variable, con diccionario, desde 2023‑01.

| # | Base | Cuadros que libera | Funcionalidad del front | Issue |
|---|---|---|---|---|
| 4.1 | **Indicadores financieros** (provisiones requeridas, capital regulatorio, castigos, morosidad por antigüedad, metas y pesos CAMELS/PERLAS) | EFI11–13, CAR05, REP01 (lo que la Fase 3 no haya resuelto con fórmulas) | Indicadores desde BD | — |
| 4.2 | **Tasas de interés** (activas, máximas, referenciales, componentes CF/GO/RC/CK/TAEB/TEN, pasivas por plazo) | TEA01/02, TPE01/02, REP01 (tasas) | Simulador de tasa de equilibrio | #20 |
| 4.3 | **Macroeconómica** (147 cuadros IEA/IEM/IET) | Macro | Fuentes macro faltantes (EMBI, inflación regional, remesas, ID, BCE semanal) | #51 |
| 4.4 | **Georreferencial** (+ correcciones F1–F6 y GEE02) | GEO, PDA, GEE, PDE | Cobertura geográfica por provincia y cantón | #16 |
| 4.5 | **Depósitos por plazo y cartera por rango de días** (C1, C3; pueden venir en 3.2 si son del `.sav`) | EFI10/CAR04, EFI09/CAR03 | Liquidez de 1 a 90 días; maduración por bandas | #17, #46 |

Cada base sigue los mismos pasos: tabla de carga → SP de lectura en el esquema `api` → endpoint con `fuenteDatos = "bd"` → paridad contra los JSON donde existan → pantalla.

---

## 8. Fases 5 y 6

### 8.1 Fase 5 — Metodología con negocio

**Roles:** NEG (firma), AD (calibra), FE (implementa). Rama `feature/fase-4-metodologia`. Cada ítem necesita la firma de negocio antes de publicarse. Detalle en el 06 §5.

| Ítem | Issue | Depende de |
|---|---|---|
| DuPont bancario + cascada del ROE | #18 | 3.1 |
| Z-score bancario | #19 | 2.A |
| Simuladores (crecimiento con PT, morosidad, apalancamiento, autofinanciación) | #21 | 3.1, #45 |
| Reemplazar `@xA` por el TAM | #22 | 2.E |
| Umbrales del diagnóstico y la auditoría por segmento | #23 | 2.A, 3.3 |
| Semáforo combinado (percentil + norma) | #24 | 2.A, #11 |
| Sostenibilidad financiera | #25 | 4.1 |
| Índice de capitalización (RADAR vs. PERLAS E9) | #26 | 3.1 (`SBP005`, E9) |
| Patrimonio técnico + APR con ponderaciones (pedir la tabla de ponderaciones a NEG / normativa) | #45 | 2.G, 3.1 (EFI05) |

### 8.2 Fase 6 — Compuestas y fuera de nuestras fuentes

| Ítem | Issue | Roles |
|---|---|---|
| Resumen ejecutivo completo | #27 | FE |
| Constructor de informes (PDF / Excel) | #28 | FE |
| Proyecciones a 12–36 meses | #29 | FE, NEG |
| Redacción asistida con LLM | #30 | FE |
| Diagnóstico en el backend | #31 | BE |
| Alcance y desempeño social (decisión de producto) | #32 | NEG |
| Morosidad por zona geográfica | #33 | BE, FE (después de #16) |
| Consolidación de grupos financieros | #34 | NEG |
| 25 y 100 mayores depositantes (dato que la SEPS no publica en el reporte) | #15 | NEG, LÍD |

---

## 9. Tablero por rol

Qué puede empezar cada rol **hoy** y qué queda en espera. Los nombres se completan al repartir.

| Rol | Persona | Empieza ya | Espera | Espera a… |
|---|---|---|---|---|
| **LÍD** | | Fase 0 completa (0.1–0.6) | Firma de NEG para la Fase 5 | La reunión |
| **FE** | | 1.A–1.E; luego 2.H | 3.F1–3.F5; pantallas de la Fase 4 | Endpoints de BE; respuestas de la fuente |
| **BE** | | 2.A–2.G, 2.M | Publicar 3.1, 3.2, 3.6; endpoints de la Fase 4 | AD y ETL |
| **ETL** | | 0.8 (seguridad), 2.J–2.L | 3.2, 3.3, 3.5, 3.7; cargas de la Fase 4 | Respuestas E1, E4, E5, B1–B3; entrega de bases |
| **AD** | | 0.7, 2.I; recopilar límites normativos (#11) | 3.1 (fórmulas) | Scripts o tabla de definiciones |
| **NEG** | | Sentido favorable y umbrales provisionales (06 §9.2) | Fase 5 | Fases 2–4 |

**Reglas para delegar**
- Una tarea = un issue con su criterio de aceptación de este documento. Las tareas 0.1–0.8 son #52–#59 y las 2.I–2.M, #60–#64; las demás sin issue (1.E, las de Fase 3 y 4) se abren al asignarlas.
- Cada fase en su rama, un commit por funcionalidad (como en el 06).
- Las respuestas de la fuente se registran en §3.1 y en el issue que desbloquean, con la skill `actualizar-issues`.

---

## 10. Trazabilidad

### 10.1 Issues de `paulIDCE/Frontend-DF` → fase de este plan

Actualizado el 19/10/2026: 59 issues abiertos más los 2 cerrados hoy, cada uno en una sola fase.

| Fase | Issues |
|---|---|
| 0 | #52, #53, #54, #55, #56, #57, #58, #59 |
| 1 | #41, #42, #43 (épica) · cerrados: #48, #50 |
| 2 | #2, #3, #4, #5, #7, #8, #9, #44, #60, #61, #62, #63, #64, #35 (épica) |
| 3 | #6, #10, #11, #12, #13, #14, #47, #36 (épica) |
| 4 | #16, #17, #20, #46, #51 |
| 5 | #18, #19, #21, #22, #23, #24, #25, #26, #45, #37 (épica) |
| 6 | #15, #27, #28, #29, #30, #31, #32, #33, #34, #38 (épica), #39 (épica) |

Movidos de fase el 19/10/2026, con comentario en cada issue: #44 (3 → 2, la BD ya tiene las cuentas), #6 (2 → 3, espera E1), #20 (de metodología a bases nuevas: espera la base de tasas), #45 (3 → 5, necesita la tabla de ponderaciones), #15 (3 → 6, dato que no publica la SEPS), #47 (4 → 3, la convención ya está reproducida).

**Milestones y etiquetas.** En GitHub se conservan los nombres del plan 06. Equivalencia:

| Fase del 08 | Milestone | Etiqueta |
|---|---|---|
| 0 | Fase 0 — Reunión y solicitud a la fuente de los datos (nuevo) | `fase-0` |
| 1 | Fase 1 — Front con datos existentes | `fase-1` |
| 2 | Fase 2 — Cálculo o segmentación en el backend | `fase-2` |
| 3 y 4 | Fase 3 — Información nueva consumida directamente | `fase-3` |
| 5 | Fase 4 — Metodología y cálculos a validar | `fase-4` |
| 6 | Fase 5 — Funcionalidades compuestas · Fase 6 — Fuera de nuestras fuentes | `fase-5`, `fase-6` |

### 10.2 Hoja «Resumen por cuadro» del Excel → fase

| Bloque | Fase · tarea |
|---|---|
| EFI11, CAR05 | 3.1 |
| EFI12 | 3.1 (y 4.1 si los pesos no están en el balance) |
| EFI13 | 3.1 (y 4.1) |
| EFI07, CAR01 | 3.2 (B1) |
| EFI04, SFN04 | 3.1 |
| EFI05, SFN05 | 3.1 |
| EFI03, SFN03 | 2.I (y 3.8 para `@4204A`) |
| EFI08, CAR02 | 3.2 si es del `.sav`; si no, 4.1 |
| EFI10, CAR04 | 4.5 (o 3.2 si es del `.sav`) |
| EFI09, CAR03 | 4.5 |
| TEA02, TEA01 | 4.2 (o 3.2 si es del `.sav`) |
| TPE02, TPE01 | 4.2 |
| REP01 · Indicadores | 3.1 |
| REP01 · Estadísticas entre entidades | 3.1 (y nota de 2.A) |
| REP01 · Tasas activas y pasivas | 4.2 |
| REP01 · Cartera por estado | 3.2 |
| REP01 · Montos y número de operaciones | 3.2 / 4.1 |
| REP01 · Cuentas anualizadas | 2.I |
| REP01 · Depósitos por plazo | 4.5 |
| IEA*, IEM* (macro) | 4.3 |
| GEO*, PDA*, GEE*, PDE* | 4.4 |

### 10.3 Hoja «Consultas» del Excel → fase

| Consulta | Fase · tarea |
|---|---|
| D1 historia reprocesada | 0.4 → 3.4 |
| D2 ceros, D3 ROA vs. ROE, D6 Orden y Seguridad | 3.4 |
| D4 primeros 12 meses, D5 meses futuros, D7 `@4204A` | 3.8 |
| E1 segmento de cooperativas | 0.4 → 3.3 |
| E2 catálogo de entidades, E3 provincia y rango | 3.6 |
| E4 nombres de cuentas | 3.7 |
| E5 historia 2023 | 3.5 |
| F1–F6 geográficos | 0.6 → 4.4 |

---

## 11. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| La fuente no comparte scripts ni llena la tabla | Fases 3 y 4 paradas; 3 037 filas siguen en JSON | Las fases 1 y 2 no dependen de ella; pedir la nota técnica SB/SEPS (CAMELS, PERLAS) y reconstruir con paridad |
| E1 se resuelve a favor de `segmento` | Cambian las cifras de Coop S1–S3 (87 % del activo cooperativo) | Aviso en `/api/meta`; comunicar antes de publicar |
| D1: la historia corregida no es la que publicó la fuente | Tasas visibles distintas de las publicadas | Decisión escrita (3.4) y nota al usuario |
| Credenciales `sa` en el SP | Acceso total a la base | Tarea 0.8, hoy |
| Ramas largas sin merge (front de Fase 1, backend de fase 3) | Conflictos y regresiones | 1.D y PR de `feature/fase3-catalogo-fuente-datos` antes de abrir ramas nuevas |
| Fórmulas PERLAS/CAMELS con matices | Indicadores que difieren levemente | Solo entran con paridad 100 %; el resto sigue en JSON con `fuenteDatos = "json"` |
