# Observatorio de Salud Territorial — PWA instalable

Esta carpeta convierte el dashboard en una **aplicación web instalable (PWA)**:
se abre como una app (sin barra del navegador), funciona sin internet y se puede
instalar en Windows, Linux, Android, iPhone/iPad y Mac.

**Contraseña inicial:** `ObservatorioSalud2026!`

> El acceso es una pantalla de contraseña del lado del navegador: sirve para la
> demostración y el uso institucional básico, pero **no cifra** el archivo. Los
> datos están embebidos en `index.html` y cualquier persona con el archivo puede
> leerlos. Para seguridad real se necesita un servidor con autenticación.

---

## Novedades v29 — Recomendaciones para autoridades

- **Debajo del simulador (`#c-scenario` → `#authorRecs`):** nuevo panel **Recomendaciones para autoridades** con territorio, línea base (misma lógica del simulador), índice actual, nivel y componente que más contribuye.
- **Escenarios mecánicos con datos reales:** tarjetas de reducción de PM2.5 20 %, pobreza 20 %, mortalidad 20 % y combinado 20/10/10; cada una muestra Actual → Escenario, cambio en puntos y porcentaje, alertas (conteo de territorios ≥ 60 en Nacional; 1/0 en departamento) y botón **Probar en simulador** que fija los deslizadores y ejecuta el simulador. Si falta un componente se muestra “sin dato” y no se aplica reducción ni se asume 0; sin índice se muestra “Sin índice para este territorio/periodo”.
- **Meta de reducción:** para −3,4 puntos (o salir de alerta alta si el índice actual es ≥ 60) calcula por búsqueda numérica la reducción aproximada con PM2.5, pobreza, mortalidad por separado y combinación, usando el mismo cálculo del simulador (paso 1 %, rango 0–50 %).
- **Honestidad:** es un cálculo mecánico del índice descriptivo, no una predicción validada ni una recomendación causal de política; no incluye costos, factibilidad ni efectividad causal. La evidencia documental es contexto de lectura y no se usa como peso ni coeficiente; las reducciones porcentuales actúan sobre el componente percentil del índice asociado al indicador (el agua por red pública se mantiene fija).
- **Sin cambios de datos ni backend:** no se modifican datos base, `DATA`, índice, modelo, umbrales 20/10, guardrails ni backend. El simulador y el panel comparten `computeScenarioFor()` para coincidir exactamente.
- **Versión y service worker:** versión visible `v29 · datos reales` y caché `observatorio-salud-v29`. La contraseña vigente no cambió. ZIP `ObservatorioSalud_PWA_v29.zip`.

---

## Novedades v27 — Fuentes SENAMHI

- **Sección Fuentes:** en la barra lateral aparece **Fuentes**. Con la Biblioteca del equipo conectada (Documentos → Conectar) muestra el estado real del conector SENAMHI en el backend: activo/última sincronización/próxima, estaciones, observaciones, cobertura departamental, variables **temperatura, precipitación, PM2.5, PM10, SO2** (y NO2/O3/CO), errores/reintentos, fuentes consultadas y vista previa real de últimas observaciones y agregados mensuales (estación/departamento/fecha/variable/valor/unidad/cobertura) con enlace a **Datos abiertos**.
- **Botón Sincronizar SENAMHI:** solo visible para **admin o analista conectado**. Llama a `POST /api/senamhi/sync` en el servidor y maneja 202/409/503/401/403; un lector ve el estado real en modo lectura. El auto-run del servidor (`OBS_SENAMHI_AUTORUN=1`, cada 60 min y al arrancar/despertar Render) funciona sin abrir la PWA.
- **Sin conexión / sin datos:** estado vacío honesto que invita a conectar la biblioteca del equipo; no se simulan lecturas.
- **Open data público sin login ni bypass:** solo URLs oficiales de `www.senamhi.gob.pe`, User-Agent identificable, límite de tasa, timeouts y reintentos; sin paywalls, captchas ni descarga de imágenes de mapas. Los datos de calidad del aire del mapa público son “no validados” según SENAMHI; los faltantes/sentinelas (p. ej. -999) se descartan y nunca se rellenan con 0.
- **Cobertura real y límites:** calidad del aire solo Lima (10 estaciones), precipitación actual nacional no disponible (`lluv_esta=null`; solo 5 estaciones SEA Lima en ventana de 10 días), 24/25 departamentos (falta Callao) y agregados del mes en curso marcados incompletos. La sección no modifica umbrales 20/10, datos base, índice, evidencia ni modelo.
- **Render free:** el servicio se duerme y el disco es efímero; los registros SENAMHI pueden perderse al reiniciar (el auto-run re-sincroniza al despertar). Reporte real: `../17_SENAMHI/REPORTE_SENAMHI_v27.md`.
- **Service worker:** en v27 la caché pasó a `observatorio-salud-v27` y se añadieron `pwa_fuentes.css` y `pwa_fuentes.js` a los assets (la caché vigente es `observatorio-salud-v29`, ver arriba). Si actualizas, cierra y vuelve a abrir la app (o recarga) para tomar la versión nueva.

---

## Opción A — Instalarla en esta computadora (rápido)

1. Ejecuta el servidor local:

   ```bash
   cd 06_PWA
   ./servir.sh          # Linux / macOS
   ```

   En Windows: doble clic a `servir.bat`.

2. Abre en Chrome o Edge: <http://localhost:8080>
3. Ingresa la contraseña.
4. En la barra de direcciones aparece el icono **Instalar** (o menú ⋮ →
   “Instalar Observatorio de Salud Territorial”). Acepta.
5. Se abre como aplicación y queda en el menú/escritorio. Funciona sin internet.

> Importante: abrir `index.html` con doble clic (`file://`) **no** permite
> instalar ni funcionar sin internet. Usa `servir.sh` o un hosting HTTPS.

---

## Opción B — Usarla en cualquier dispositivo (publicar gratis)

Sube **todo el contenido de la carpeta `06_PWA`** a un hosting estático con
HTTPS. Opciones gratuitas:

| Servicio | Cómo |
|---|---|
| **Netlify Drop** | <https://app.netlify.com/drop> → arrastra la carpeta `06_PWA` y obtienes una URL `https://...netlify.app`. |
| **Vercel** | <https://vercel.com> → New Project → sube la carpeta o conecta un repositorio. |
| **GitHub Pages** | Crea un repositorio, sube el contenido de `06_PWA`, ve a *Settings → Pages* y publica la rama principal. La URL será `https://usuario.github.io/repositorio/`. |

Luego, en cada dispositivo:

- **Windows / Linux / Mac (Chrome o Edge):** abre la URL y pulsa el icono
  **Instalar** de la barra de direcciones.
- **Android (Chrome):** menú ⋮ → **Instalar aplicación** o **Añadir a pantalla
  de inicio**.
- **iPhone / iPad (Safari):** botón **Compartir** → **Añadir a pantalla de
  inicio**.

La app queda como un icono más, se abre a pantalla completa y funciona offline
después de la primera carga.

---

## Actualizar el panel

El `index.html` de esta carpeta se genera automáticamente desde el dashboard:

```bash
cd /home/nicolas/Documents/Doctorado_Salud_Publica
python3 scripts/07_dashboard_real.py
```

Si publicaste en un hosting, vuelve a subir la carpeta (o solo `index.html`).
La app busca la versión nueva cuando hay internet y usa la copia guardada
cuando no la hay.

---

## Cargar datos y documentos

- **Datos → Cargar datos (Excel/CSV):** agrega años nuevos o corrige celdas. Acepta CSV/XLSX, valida las filas y guarda los cambios en el navegador; el índice se recalcula en los periodos afectados.
- **Documentos de vigilancia:** guarda papers, informes y notas (PDF, DOCX, TXT, MD, CSV o imágenes) en una biblioteca local, con búsqueda y filtros por territorio.
- Ambos usan el almacenamiento local del navegador y funcionan sin conexión. No se suben a ningún servidor.
- **Los documentos no entrenan automáticamente el modelo ni cambian el índice.** Son evidencia de lectura. El backend puede extraer registros con IA (en lote o por auto-run) y, si tiene `OBS_EVIDENCE_AUTO_APPROVE=1`, aplicar una regla determinista y auditable (confianza ≥ mínimo configurable, 80 por defecto; departamento peruano; año 2014–2025; exposición/desenlace/tipo/hallazgo/cita no vacíos; dirección aumenta/disminuye/sin_efecto). Solo los registros que cumplen **todo** pasan a aprobados como **Auto-aprobado**; el resto queda pendiente con el motivo registrado y la revisión/rechazo/edición humana posterior sigue disponible. La evidencia aprobada (manual o auto-aprobada) solo puede usarse si `OBS_MODEL_EVIDENCE=1` y se alcanzan al menos 20 registros aprobados en 10 territorios (umbrales no se rebajan); si no, la corrida declara `evidence_used=false` con motivo. Un paper crudo nunca es una fila del modelo.
- **Evidencia por territorio:** en Documentos, los chips de los 25 departamentos y “Todos/Nacional” muestran cuántos documentos hay. Al elegir un territorio, se actualiza el mapa, el simulador y la lista de evidencia; los documentos globales se muestran en todos. Es contexto para revisión, no una variable directa del modelo.
- **Evidencia aprobada:** con la biblioteca del equipo conectada, el panel muestra hasta cuatro registros aprobados (manuales o auto-aprobados; documento, año, exposición → desenlace, dirección y cita). Los auto-aprobados llevan insignia **Auto-aprobado** y una nota honesta de que fueron aprobados por regla automática y pueden revisarse o rechazarse. No son papers crudos y no cambian el índice ni el simulador.
- **Recuperar papers OA (v26):** en Documentos, con la Biblioteca del equipo conectada y rol administrador o analista, el panel **Papers → evidencia → modelo** muestra el botón **Recuperar papers OA**, que llama a `POST /api/papers/recover` en segundo plano y muestra estado/progreso, última ejecución y conteos reales de papers completos, solo abstract, duplicados y errores. Solo usa fuentes oficiales open access (Europe PMC REST, XML de PMC OA/BioC; Crossref/OpenAlex solo metadatos), sin paywalls ni scraping; los textos completos validados se guardan con SHA-256, procedencia y licencia y quedan en cola para la extracción de evidencia. Maneja 401 (sesión vencida), 409 (ya hay recuperación en curso) y 503 (recuperación desactivada o sin dependencia/configuración) y refresca la biblioteca/estado al terminar. En Render free el servicio duerme y el disco es efímero.
- **Procesar papers (v25, sigue disponible):** en Documentos, el panel **Papers → evidencia → modelo** muestra el botón **Procesar papers**, el estado de la extracción (procesados, pendientes, errores), el estado y umbral de auto-aprobación, cuántos registros pendientes/aprobados hay y el desglose de aprobados automáticos vs manuales, y cuánto falta para 20 registros y 10 territorios. Llama a `POST /api/evidence/extract-all`; si ya hay una extracción en curso (409) o falta `OBS_NVIDIA_API_KEY` (503), lo indica claramente. La PWA no aprueba manualmente: abre la página **Evidencia** del backend para revisar, editar, rechazar, aprobar en bloque con confirmación explícita y exportar. En Render free el servicio duerme y el disco es efímero.
- **Modelo en vivo:** al conectar la Biblioteca del equipo, el panel Modelo carga el estado real, muestra el modelo activo, el candidato y el progreso de evidencia aprobada/territorios con desglose auto/manual y estado de auto-aprobación, y permite **Entrenar ahora** solo a un administrador. La promoción automática con guardrails puede actualizar la ficha activa del backend/PWA sin degradar la persistencia; no regenera el dashboard estático ni el índice. La tarjeta se refresca cada 60 s sin recargar.
- Si actualizas la PWA, cierra y vuelve a abrir la app (o recarga) para que el service worker tome la versión nueva.

## Papers → evidencia → modelo (v26)

- En **Documentos**, con la Biblioteca del equipo conectada como admin o analista, aparece el panel **Papers → evidencia → modelo** con los botones **Recuperar papers OA**, **Procesar papers** y **Actualizar**. **Recuperar papers OA** llama a `POST /api/papers/recover` en segundo plano: solo descarga textos completos open access oficiales (Europe PMC REST, XML de PMC OA/BioC; Crossref/OpenAlex solo metadatos), valida formato/tamaño/título/DOI/integridad, guarda SHA-256/procedencia/licencia, deduplica y deja cada documento completo en cola para la extracción de evidencia existente. Muestra estado/progreso y conteos reales: papers completos, solo abstract, duplicados y errores; maneja 401/409/503 y refresca la biblioteca y el estado al terminar. No hay paywalls ni descargas de URLs arbitrarias; los papers crudos no entrenan el modelo.
- La **prueba real Fase 1A** recuperó 3 papers completos OA de Perú/ambiente/salud (PMC13663721, PMC12765748, PMC13262802) con archivos y reporte en `../15_Papers/REPORTE_RECUPERACION_FASE1A.md` y `../15_Papers/recuperados/`. El service worker usa la caché `observatorio-salud-v26`; los datos, el índice y los umbrales 20/10 no cambiaron.
- **Procesar papers** llama a la extracción en lote del backend en segundo plano, muestra documentos procesados/pendientes/con errores, registros pendientes/aprobados/rechazados, estado/umbral de auto-aprobación, aprobados automáticos vs manuales, última ejecución y el progreso hacia 20 registros aprobados en 10 territorios.
- **Auto-aprobación determinista del backend:** con `OBS_EVIDENCE_AUTO_APPROVE=1`, al terminar la extracción solo los registros que cumplen confianza mínima (80 por defecto; `OBS_EVIDENCE_AUTO_APPROVE_MIN_CONFIDENCE`), territorio departamento peruano, año 2014–2025, campos no vacíos y dirección válida pasan a `aprobado` con `auto_approved=1` y auditoría `evidence.auto_approve` (sin usuario). Los demás quedan `pendiente` con el motivo en `auto_rule`/`review_notes`. No es aprobación a ciegas: la revisión humana posterior puede aprobar, editar o rechazar, y al hacerlo se retira el flag de auto-aprobación.
- La PWA **no aprueba manualmente**: muestra los auto-aprobados como aprobados con insignia y nota honesta, y el enlace **Revisar y aprobar en la página Evidencia del backend** abre el panel administrativo para revisar, editar, rechazar o aprobar en bloque con confirmación explícita (todo queda en auditoría).
- La capa de evidencia por territorio muestra los registros **aprobados** (máximo cuatro, con insignia Auto-aprobado cuando corresponde) y el panel Modelo muestra el progreso de evidencia con desglose auto/manual; si la última corrida no alcanzó los umbrales o está deshabilitada, indica `evidence_used=false` con el motivo.
- **Service worker:** en v26 la caché de la PWA pasa a `observatorio-salud-v26` (la sección v25 queda como histórico). Tras actualizar, cierra y vuelve a abrir la app (o recarga) para recibir la versión nueva. En Render free el servicio duerme y el disco es efímero.

## Resumen ejecutivo, pulido visual y modo presentación (v23)

- **Resumen ejecutivo:** justo debajo del header/banner y antes de los KPIs aparece una franja con 3 hallazgos reales del periodo y territorio elegidos: territorios en alerta alta del índice descriptivo (≥ 60), AUC real de persistencia (0,915; “sin dato” si faltara) y base real (3 600 celdas, 25 departamentos, 7 indicadores), con chips `25 departamentos`, `2014–2025` y `sin imputación`. Se actualiza al cambiar filtros y aclara que la alerta alta es del índice descriptivo, el AUC es de persistencia y no es una predicción del ambiente.
- **Pulido visual:** la barra lateral usa iconos SVG propios alineados (también en la navegación móvil), el header tiene eyebrow y jerarquía más clara, las tarjetas elevan suavemente al pasar el cursor sin mover el layout, los badges `.pill` (niveles, observado, cargado, sin dato) son consistentes, hay foco visible accesible, se respeta `prefers-reduced-motion` y el resumen muestra placeholders ligeros mientras carga.
- **Modo presentación:** pulsa **Presentar** en el header. Se oculta la barra lateral, el contenido se expande, los KPIs y tarjetas se agrandan ligeramente y se intenta entrar en pantalla completa (si el navegador no lo permite, sigue funcionando). Aparece la barra flotante **Modo presentación · Esc para salir** con botón **Salir**; también se sale con `Escape` o saliendo de pantalla completa. El layout se restaura exactamente. Probado en 1440, 892 y 390 px.

## Arquitectura de datos y modelo

La sección **Arquitectura** muestra la ruta real del estudio: datos estructurados → preparación → Random Forest / Gradient Boosting evaluados → índice descriptivo y revisión humana. La vía documental usa el LLM para resumir o extraer evidencia; un paper crudo no entrena el modelo. Con `OBS_EVIDENCE_AUTO_APPROVE=1`, una regla determinista y auditable puede marcar como Auto-aprobado solo los registros que cumplen confianza mínima, departamento peruano, año 2014–2025, campos completos y dirección válida; el resto queda pendiente con motivo y todo puede revisarse o rechazarse después. Solo la evidencia aprobada (manual o auto-aprobada) puede aportar el feature opcional si el backend lo habilita y cumple los umbrales (≥20 registros y ≥10 territorios). La misma tarjeta está exportada como imagen y PDF en `04_Dashboard/arquitectura_modelo.png` y `.pdf` para presentaciones.

---

## Cambiar la contraseña

1. Calcula el hash SHA-256 de la nueva contraseña:

   ```bash
   python3 -c "import hashlib; print(hashlib.sha256('NUEVA_CONTRASENA'.encode()).hexdigest())"
   ```

2. Reemplaza el valor de `PASSWORD_HASH` al inicio de `pwa.js`.
3. Vuelve a subir la carpeta al hosting (o reinicia el servidor local).

La contraseña del **programa de escritorio** se cambia aparte, en el menú
**Cuenta → Cambiar contraseña**; no está vinculada a esta PWA.

---

## Archivos

```
06_PWA/
├── index.html             # dashboard + enlaces PWA (se regenera)
├── manifest.webmanifest   # nombre, colores, iconos, accesos directos
├── sw.js                  # service worker: funcionamiento sin internet
├── pwa.js                 # pantalla de contraseña e instalación
├── pwa.css                # estilos de la pantalla de acceso
├── icons/                 # iconos 192, 512, maskable, Apple y favicon
├── servir.sh / servir.bat # servidor local para instalar
└── LEEME_PWA.md
```

## Conectar la biblioteca del equipo

La sección **Documentos** puede trabajar de dos formas:

- **Solo local:** los archivos se guardan en este navegador (IndexedDB). Sirve para uso individual, pero no se comparten con otras personas.
- **Biblioteca del equipo:** la PWA se conecta al backend central. Todos los usuarios ven los mismos documentos, con vista previa y aviso de duplicados.

Para conectarla:

1. Abre **Documentos** y busca el bloque **Biblioteca del equipo**.
2. Escribe la URL del backend. En local es `http://127.0.0.1:8010`; en producción debe ser una URL HTTPS, por ejemplo `https://observatorio-salud-api.onrender.com`.
3. Ingresa el correo y la contraseña del backend. En la **demo local** el correo es `admin@observatorio.local` y la contraseña es la que definiste en `OBS_ADMIN_PASSWORD`; no uses la contraseña de demo en producción. En la nube, el administrador te crea tu propio usuario.
4. Pulsa **Conectar**. También puedes usar el formulario **Conectar** que aparece dentro de **Radar del bot**, un poco más abajo; comparte la misma sesión.
5. Si quieres que la sesión siga abierta al cerrar y volver a abrir el navegador, marca **Recordar sesión en este dispositivo**. En computadoras compartidas déjala desmarcada.

La contraseña no se guarda. Se conserva la URL y el token de sesión: en `sessionStorage` (solo esta pestaña) por defecto, o en `localStorage` (todo el navegador) si marcas “Recordar sesión”. Si el token vence, la PWA vuelve a la biblioteca local y pide reconectar.

**Importante:** `localhost` solo funciona en la computadora donde corre el backend. Para que Gonzalo vea los documentos desde otra computadora, el backend debe estar desplegado en Render (o en un servidor con URL HTTPS).

## Radar del bot

Con la biblioteca del equipo conectada, dentro de **Documentos** aparece el panel **Radar del bot**. Es una búsqueda autónoma, no un chat: no hay que escribirle instrucciones.

- Corre cada hora y también se puede lanzar con **Buscar ahora**. Es un intervalo prudente; si se baja a 5 minutos puede agotar cuotas de PubMed/Google News/NVIDIA.
- Busca papers en PubMed y noticias en Google News sobre aire/PM2.5, clima, agua y saneamiento, pobreza, vigilancia y aprendizaje automático.
- Resume cada resultado con NVIDIA y muestra fuente, fecha, relevancia, resumen, hallazgo clave y cautela.
- Guarda **automáticamente** cada hallazgo como documento Markdown en **Documentos**, sin pulsar Guardar. Aparece como **“Guardado en Documentos”** con un enlace **Ver en Documentos**. El botón **Guardar** queda solo como respaldo para un hallazgo pendiente; **Descartar** lo retira del radar.
- No duplica documentos: usa el SHA-256 del contenido. Si no puede guardar, el hallazgo queda pendiente para el siguiente run o el siguiente arranque.
- Los resúmenes son automáticos y pueden contener errores. **No entrenan el modelo ni cambian el índice.**

Si el panel dice **“No disponible”**, el backend conectado no tiene el módulo del bot, le falta `OBS_NVIDIA_API_KEY` o está caído. La PWA pública solo podrá usar el radar cuando el backend esté desplegado con la clave configurada.
