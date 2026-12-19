# Observatorio de Salud Territorial — PWA

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nicolariveracorrea/observatorio-salud-pwa)

Panel de riesgo sanitario territorial con datos reales 2014–2025, instalable
como aplicación web (PWA). Incluye manifest, service worker (funciona sin
internet), íconos, pantalla de contraseña, simulador de escenarios, recomendaciones mecánicas para autoridades, carga local de datos (CSV/XLSX), biblioteca de documentos de vigilancia y el diagrama **Arquitectura de datos y modelo** para presentaciones.

## Novedades v29 — Recomendaciones para autoridades

- **Nuevo panel `#authorRecs` debajo del simulador:** muestra título “Recomendaciones para autoridades”, territorio, línea base (con la misma lógica del simulador: periodo seleccionado si tiene PM2.5; si no, último mes con PM2.5 e índice), índice actual, nivel y componente que más contribuye, además de una nota honesta: es un **cálculo mecánico del índice descriptivo**, no una predicción validada ni una recomendación causal de política; no incluye costos, factibilidad ni efectividad causal, y la evidencia documental es contexto (no es un peso ni coeficiente del cálculo).
- **Escenarios sugeridos con datos reales:** tarjetas para reducir PM2.5 20 %, pobreza 20 %, mortalidad 20 % y escenario combinado 20/10/10, con Actual → Escenario, cambio en puntos/porcentaje, alertas (conteo de territorios ≥60 para Nacional; 1/0 para departamento) y botón **Probar en simulador** que fija los deslizadores, ejecuta `renderScenario()` y desplaza la vista. Si un componente no tiene dato en la línea base, la tarjeta muestra “sin dato” explícito y no aplica reducción ni asume 0; si no hay índice, muestra el estado vacío “Sin índice para este territorio/periodo”.
- **Meta de reducción por búsqueda numérica:** para una meta de −3,4 puntos (o “salir de alerta alta”, índice &lt; 60, si el actual es ≥60) estima la reducción aproximada necesaria con PM2.5, pobreza, mortalidad por separado y una combinación con el mismo porcentaje en los componentes disponibles. Es una aproximación mecánica con el mismo cálculo del simulador (paso 1 %, rango 0–50 %), no una promesa; las reducciones porcentuales se aplican al componente percentil del índice asociado al indicador, y el agua por red pública se mantiene fija.
- **Refactor compartido:** `computeScenarioFor(u, reductions, year, base)` devuelve índice actual, nuevo índice, cambio, cambio relativo, alertas y datos usados; tanto el simulador como el panel nuevo lo usan para no divergir. El panel se actualiza con territorio/periodo en `renderAll()` y con el horizonte; no cambia el comportamiento del simulador ni los datos, el índice, el modelo, los umbrales 20/10, los guardrails ni el backend.
- **Versión y service worker:** versión visible `v29 · datos reales`; caché del service worker `observatorio-salud-v29`. La contraseña vigente se mantiene (`pwa.js` conserva el hash SHA-256 actual). ZIP `ObservatorioSalud_PWA_v29.zip`.

## Novedades v27

- **Nueva sección Fuentes · SENAMHI (conector autónomo en el backend):** con la Biblioteca del equipo conectada, la sección **Fuentes** muestra el estado real de SENAMHI (activo/última sincronización/próxima, estaciones, observaciones, cobertura departamental, errores/reintentos), las variables **temperatura, precipitación, PM2.5, PM10, SO2** (y NO2/O3/CO), las fuentes/consultas y una vista previa real de las últimas observaciones y de los agregados mensuales (estación/departamento/fecha/variable/valor/unidad/cobertura). Incluye enlace a **Datos abiertos** de la base y estado vacío honesto si no hay conexión, no hay datos o el conector está desactivado.
- **Botón Sincronizar SENAMHI solo admin/analista conectado:** llama a `POST /api/senamhi/sync` en el backend (no desde el navegador) y maneja `202`, `409` (ya hay sincronización en curso), `503` (conector desactivado o falta httpx), `403`/`401` (rol/sesión). Un lector ve el estado en modo lectura sin botón. El conector corre en el servidor con `OBS_SENAMHI_AUTORUN=1` cada 60 min y al arrancar/despertar Render; no depende de que la PWA esté abierta.
- **Datos reales, sin simular:** `app/senamhi.py` consulta solo endpoints públicos oficiales de `www.senamhi.gob.pe` (open data sin login, sin paywalls ni captchas; sin descargar imágenes de mapas): temperatura actual nacional (235 estaciones), mapa público de calidad del aire de Lima (10 estaciones; datos “no validados” según SENAMHI), medias diarias de PM2.5/PM10/SO2 y red meteorológica SEA Lima (temperatura y precipitación horaria). Normaliza unidades, descarta faltantes/centinelas (nunca los convierte en 0), deduplica y conserva crudo comprimido con SHA-256.
- **Cobertura real y límites:** primera corrida real aislada con 5 292 observaciones, 250 estaciones, 24/25 departamentos (falta Callao), 304 agregados por estación y 31 por departamento; 2.ª corrida con 0 nuevas y 5 292 duplicadas. La calidad del aire es solo Lima; la precipitación actual nacional no está disponible (`lluv_esta=null`; solo 5 estaciones SEA Lima en ventana de 10 días); los agregados de diciembre 2026 están marcados **incompletos** (mes en curso) y los faltantes no se rellenan. Reporte en `../17_SENAMHI/REPORTE_SENAMHI_v27.md`.
- **No cambia el modelo ni el dashboard:** es una capa separada; no toca umbrales 20/10, datasets base, índice, evidencia ni modelo. En Render free el servicio se duerme y el disco es efímero: los registros SENAMHI pueden perderse al reiniciar y el auto-run re-sincroniza al despertar.
- **Service worker:** en v27 la caché pasó a `observatorio-salud-v27` y se añadieron `pwa_fuentes.css` y `pwa_fuentes.js` a los assets (la caché vigente es `observatorio-salud-v29`, ver arriba). Los datos base, el índice y los umbrales 20/10 no cambiaron. Tras actualizar, cierra y vuelve a abrir la app (o recarga) para recibir la versión nueva.

### Novedades v26 (histórico)

- **Recuperar papers OA en Documentos:** el panel **Papers → evidencia → modelo** (con la Biblioteca del equipo conectada y rol administrador o analista) añade el botón **Recuperar papers OA**, que llama a `POST /api/papers/recover` en segundo plano. Muestra estado/progreso, última ejecución y conteos reales de papers completos, solo abstract, duplicados y errores, además de los conteos de evidencia existentes. Maneja `401` (sesión vencida → vuelve a biblioteca local), `409` (ya hay recuperación en curso, muestra avance), `503` (recuperación desactivada o sin dependencia/configuración en backend) y `403` (rol sin permiso).
- **Solo fuentes oficiales open access:** el backend usa Europe PMC REST (búsqueda, metadatos y `fullTextXML` de PMC OA) y XML BioC oficial de PMC OA como alternativa; Crossref/OpenAlex solo para metadatos/DOI de referencias existentes. No descarga paywalls ni URLs arbitrarias; un abstract sin texto completo OA queda `abstract_only` y no crea documento. Los textos completos validados se guardan con SHA-256, procedencia, URL, licencia (si existe), DOI/PMID/PMCID y quedan en cola para la extracción de evidencia existente.
- **Refresco al terminar:** al finalizar la recuperación (o el procesamiento de papers), la PWA refresca la biblioteca de Documentos, el estado de evidencia y el panel Modelo. Los papers crudos siguen sin entrenar el modelo ni cambiar el índice; la revisión humana sigue disponible en la página **Evidencia** del backend.
- **Service worker:** caché actualizada a `observatorio-salud-v26`. El HTML se regeneró desde `scripts/dashboard_template.html` + `scripts/07_dashboard_real.py`; los datos, el índice y los umbrales 20/10 no cambiaron. En Render free el servicio duerme y el disco es efímero: los papers/documentos recuperados pueden perderse al reiniciar.
- **Evidencia de la prueba real:** 3 papers completos OA reales de Perú/ambiente/salud (PMC13663721, PMC12765748, PMC13262802) documentados con consultas, fuentes, DOI/PMCID, licencias, bytes, SHA-256 y límites en `../15_Papers/REPORTE_RECUPERACION_FASE1A.md`.

### Novedades v25 (histórico)

- **Auto-aprobación por reglas en papers → evidencia → modelo:** el backend puede activar `OBS_EVIDENCE_AUTO_APPROVE=1` y aprobar automáticamente solo los registros extraídos que cumplen **todas** las reglas deterministas: confianza ≥ `OBS_EVIDENCE_AUTO_APPROVE_MIN_CONFIDENCE` (80 por defecto), territorio departamento peruano, año 2014–2025, `exposure`/`outcome`/`study_type`/`key_finding`/`quote` no vacíos y dirección `aumenta`/`disminuye`/`sin_efecto`. El resto queda pendiente con el motivo registrado y es revisable/rechazable/editable después. No es aprobación a ciegas: deja flag `auto_approved`, `auto_rule`, auditoría `evidence.auto_approve` con `user_id=NULL` y la revisión humana posterior sigue permitida.
- **Panel Papers → evidencia → modelo actualizado:** muestra el estado de auto-aprobación y su umbral, cuántos aprobados son automáticos vs manuales, registros pendientes/aprobados/rechazados, última ejecución y progreso hacia 20 registros aprobados en 10 territorios. Sigue lanzando `POST /api/evidence/extract-all` en segundo plano y mostrando errores claros 409/503/403.
- **La PWA no aprueba manualmente:** los auto-aprobados aparecen como evidencia aprobada con insignia **Auto-aprobado** y nota honesta de que fueron aprobados por regla automática y pueden revisarse o rechazarse. El enlace abre la página **Evidencia** del backend (`?page=evidencia`) para revisión, edición, rechazo, aprobación en bloque con confirmación explícita y exportación CSV.
- **Evidencia aprobada por territorio:** muestra hasta cuatro registros aprobados (manuales o auto-aprobados; documento, año, exposición → desenlace, dirección y cita), con insignia y nota cuando son automáticos. No son papers crudos y no cambian el índice.
- **Modelo en vivo:** muestra el progreso de evidencia aprobada/territorios, el desglose auto/manual y el estado de auto-aprobación; si la última corrida no usó evidencia, `evidence_used=false` con su motivo. La promoción automática con guardrails sigue intacta.
- **Service worker:** caché actualizada a `observatorio-salud-v25`. Los papers no son filas crudas del modelo; solo la evidencia aprobada (manual o auto-aprobada por la regla determinista) puede aportar si el backend tiene `OBS_MODEL_EVIDENCE=1` y se alcanzan los umbrales (≥20 registros y ≥10 territorios, que no se rebajan). No cambian datos, índice ni umbrales.

### Novedades v24 (histórico)

- Panel **Papers → evidencia → modelo** con **Procesar papers** en Documentos y capa de evidencia aprobada por territorio en la PWA.

## Demo en línea

- **GitHub Pages:** <https://nicolariveracorrea.github.io/observatorio-salud-pwa/>
- **Render:** <https://observatorio-salud.onrender.com>

Contraseña: `ObservatorioSalud2026!`

## Desplegar en Render

Haz clic en el botón **Deploy to Render** de arriba. Render leerá `render.yaml`
y creará el sitio estático automáticamente.

## Datos y documentos

La sección **Datos** permite cargar un CSV/XLSX con años nuevos o corregir celdas; la sección **Documentos de vigilancia** guarda papers e informes en una biblioteca local. Ambos usan el almacenamiento del navegador (localStorage/IndexedDB), no se envían a ningún servidor y no entrenan el modelo.

## Desarrollo local

```bash
./servir.sh          # Linux / macOS
```

En Windows: doble clic a `servir.bat`. Luego abre <http://localhost:8080>.

## Documentación

- Instalación en Windows, Android, iPhone y hosting: `LEEME_PWA.md`.
- El dashboard también existe como programa de escritorio con contraseña
  (ver el proyecto principal, carpeta `05_Programa`).

> La contraseña es un control de acceso básico del lado del navegador; no cifra
> el archivo. Los datos están embebidos en `index.html`.

## Biblioteca central de documentos

La sección **Documentos** permite conectar la PWA con el backend FastAPI para compartir la biblioteca entre varias personas. El modo local sigue disponible como respaldo.

- URL local: `http://127.0.0.1:8010`
- URL de producción: la que entregue Render al desplegar `14_Backend` (HTTPS)
- La contraseña no se almacena; solo se guarda el token de sesión. Por defecto va en `sessionStorage`; si se marca **Recordar sesión** (en la biblioteca o en el radar), va en `localStorage`.
- El radar incluye su propio formulario **Conectar**, con la misma sesión de la biblioteca, para no tener que subir a buscar el formulario principal.
- Vista previa: PDF, imágenes y texto; DOCX se descarga.
- Duplicados: se avisa por nombre y tamaño antes de subir.
- **Radar del bot:** búsqueda autónoma cada hora en PubMed y Google News, resumen con NVIDIA y autoguardado en Documentos. Se puede lanzar con “Buscar ahora”; cada hallazgo se puede abrir en Documentos o descartar. No entrena automáticamente ni cambia el índice. **1 hora es un intervalo prudente:** si se baja a 5 minutos puede agotar cuotas de PubMed/Google News/NVIDIA.
- Los documentos son evidencia documental: no entrenan automáticamente. El backend extrae registros en lote o por auto-run y, si `OBS_EVIDENCE_AUTO_APPROVE=1`, aplica una regla determinista y auditable (confianza mínima, departamento peruano, año 2014–2025, campos completos y dirección válida); solo los registros que cumplen todo pasan a auto-aprobados y el resto queda pendiente con motivo. La evidencia aprobada (manual o auto-aprobada por regla, siempre revisable) solo puede usarse si `OBS_MODEL_EVIDENCE=1` y se alcanzan ≥20 registros aprobados en ≥10 territorios (umbrales intactos); el paper crudo nunca es una fila del modelo. Si no se alcanzan los umbrales, la corrida declara `evidence_used=false` con motivo. En Render free el servicio duerme y el disco es efímero: documentos, evidencia y estado pueden perderse al reiniciar.
- **Recuperar papers OA (v26):** en Documentos, el panel Papers → evidencia → modelo (solo admin/analista conectado) llama a `POST /api/papers/recover` en segundo plano, muestra progreso y conteos reales de papers completos/solo abstract/duplicados/errores, y maneja 401/409/503. Al terminar refresca la biblioteca/estado. Solo descarga textos completos open access oficiales validados; sin paywalls. Los documentos recuperados quedan en cola para la extracción de evidencia existente.
- **Procesar papers:** en Documentos, el panel de evidencia (solo admin/analista conectado) llama al batch del backend, muestra el avance, estado/umbral de auto-aprobación y conteos auto vs manual, y enlaza a la página Evidencia del backend para revisar, editar, rechazar, aprobar en bloque o exportar CSV. La PWA no aprueba manualmente.
- **Evidencia por territorio:** el panel muestra los 25 departamentos y Todos/Nacional con su conteo de documentos; al elegir uno, la PWA cambia el territorio del panel y del simulador y muestra hasta cuatro documentos relacionados. Los documentos globales se comparten con todos los territorios. Es contexto para revisión: no modifica el índice ni el cálculo del simulador.
- **Evidencia aprobada:** con la biblioteca del equipo conectada, el mismo panel muestra hasta cuatro registros aprobados (documento, año, exposición → desenlace, dirección y cita). Los auto-aprobados llevan insignia **Auto-aprobado** y una nota honesta de que fueron aprobados por regla automática y pueden revisarse o rechazarse; los manuales se muestran igual como aprobados. No son papers crudos; no cambian el índice ni el simulador.
- **Modelo en vivo:** con la Biblioteca del equipo conectada, el panel Modelo muestra el estado real del backend, AUC de persistencia, mejor AUC ambiental, próxima/última corrida y el candidato, con un chip **Promovido automáticamente** o **Candidato para revisión**, además del progreso de evidencia aprobada con desglose auto/manual y estado de auto-aprobación. Solo un administrador ve **Entrenar ahora**. La promoción automática con guardrails puede actualizar la ficha activa del backend/PWA sin degradar la persistencia, pero no regenera el dashboard estático ni el índice. La tarjeta se refresca cada 60 s sin recargar.
