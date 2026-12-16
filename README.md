# Observatorio de Salud Territorial — PWA

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nicolariveracorrea/observatorio-salud-pwa)

Panel de riesgo sanitario territorial con datos reales 2014–2025, instalable
como aplicación web (PWA). Incluye manifest, service worker (funciona sin
internet), íconos, pantalla de contraseña, simulador de escenarios, carga local de datos (CSV/XLSX), biblioteca de documentos de vigilancia y el diagrama **Arquitectura de datos y modelo** para presentaciones.

## Novedades v24

- **Papers → evidencia → modelo en la PWA:** en **Documentos**, con la Biblioteca del equipo conectada como admin o analista, aparece el panel **Papers → evidencia → modelo** con botón **Procesar papers** (llama a `POST /api/evidence/extract-all` en segundo plano), estado de documentos/registros pendientes, aprobados y rechazados, última ejecución y cuánto falta para los umbrales del modelo (20 registros aprobados en 10 territorios). Muestra errores claros si el backend responde 409 (ya hay extracción en curso), 503 (falta `OBS_NVIDIA_API_KEY`) o 403 (rol sin permiso).
- **Sin auto-aprobación:** la PWA nunca aprueba evidencia. Incluye un acceso directo a la página **Evidencia** del backend (`?page=evidencia`) para revisar y aprobar; la aprobación en bloque exige confirmación explícita en el panel administrativo.
- **Evidencia aprobada restaurada:** la capa de evidencia por territorio vuelve a mostrar hasta cuatro registros aprobados por personas (documento, año, exposición → desenlace, dirección y cita). Son registros revisados, no papers crudos, y no cambian el índice.
- **Modelo en vivo:** muestra el progreso de evidencia aprobada/territorios y, si la última corrida no usó evidencia, `evidence_used=false` con su motivo. La promoción automática con guardrails sigue intacta.
- **Service worker:** caché actualizada a `observatorio-salud-v24`. Los papers no son filas crudas del modelo; solo la evidencia aprobada puede aportar si el backend tiene `OBS_MODEL_EVIDENCE=1` y se alcanzan los umbrales. No cambian datos, índice ni umbrales.

## Demo en línea

- **GitHub Pages:** <https://nicolariveracorrea.github.io/observatorio-salud-pwa/>
- **Render:** <https://observatorio-salud.onrender.com>

Contraseña: `observatorio2026`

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
- Los documentos son evidencia documental: no entrenan automáticamente. El backend extrae registros en lote o por auto-run, pero solo la evidencia aprobada por una persona puede usarse si `OBS_MODEL_EVIDENCE=1` y se alcanzan ≥20 registros aprobados en ≥10 territorios; el paper crudo nunca es una fila del modelo. Si no se alcanzan los umbrales, la corrida declara `evidence_used=false` con motivo. En Render free el servicio duerme y el disco es efímero: documentos, evidencia y estado pueden perderse al reiniciar.
- **Procesar papers:** en Documentos, el panel de evidencia (solo admin/analista conectado) llama al batch del backend, muestra el avance y enlaza a la página Evidencia del backend para revisar, aprobar en bloque o exportar CSV. La PWA no aprueba evidencia.
- **Evidencia por territorio:** el panel muestra los 25 departamentos y Todos/Nacional con su conteo de documentos; al elegir uno, la PWA cambia el territorio del panel y del simulador y muestra hasta cuatro documentos relacionados. Los documentos globales se comparten con todos los territorios. Es contexto para revisión: no modifica el índice ni el cálculo del simulador.
- **Evidencia aprobada:** con la biblioteca del equipo conectada, el mismo panel muestra hasta cuatro registros aprobados (documento, año, exposición → desenlace, dirección y cita). Son registros revisados por personas, no papers crudos; no cambian el índice ni el simulador.
- **Modelo en vivo:** con la Biblioteca del equipo conectada, el panel Modelo muestra el estado real del backend, AUC de persistencia, mejor AUC ambiental, próxima/última corrida y el candidato, con un chip **Promovido automáticamente** o **Candidato para revisión**. Solo un administrador ve **Entrenar ahora**. La promoción automática con guardrails puede actualizar la ficha activa del backend/PWA sin degradar la persistencia, pero no regenera el dashboard estático ni el índice. La tarjeta se refresca cada 60 s sin recargar.
