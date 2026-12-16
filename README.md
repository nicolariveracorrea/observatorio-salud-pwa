# Observatorio de Salud Territorial — PWA

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nicolariveracorrea/observatorio-salud-pwa)

Panel de riesgo sanitario territorial con datos reales 2014–2025, instalable
como aplicación web (PWA). Incluye manifest, service worker (funciona sin
internet), íconos, pantalla de contraseña, simulador de escenarios, carga local de datos (CSV/XLSX), biblioteca de documentos de vigilancia y el diagrama **Arquitectura de datos y modelo** para presentaciones.

## Novedades v23

- **Resumen ejecutivo:** franja `#execSummary` sobre los KPIs con 3 hallazgos dinámicos del periodo/territorio seleccionado (alerta alta del índice descriptivo ≥ 60, AUC real de persistencia 0,915 y base real de 3 600 celdas / 25 departamentos / 7 indicadores), chips de contexto y nota de honestidad. Se actualiza con los filtros.
- **Pulido visual:** iconos SVG propios en la navegación lateral, mejor jerarquía del header, hover sutil en tarjetas, badges `.pill` unificados, foco visible y soporte `prefers-reduced-motion`. Sin librerías externas.
- **Modo presentación:** botón **Presentar** en el header (`#presentBtn`, `aria-pressed`). Oculta lateral, expande el contenido, agranda KPIs/tarjetas y solicita pantalla completa si el navegador lo permite. Se sale con **Salir** (`#presentExit`), `Escape` o al salir de pantalla completa; el layout se restaura igual. Funciona en 1440, 892 y 390 px.
- **Service worker:** caché actualizada a `observatorio-salud-v23`. No cambian backend, datos, índice, modelo ni umbrales.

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
- Los documentos son evidencia documental: no entrenan automáticamente. El backend puede extraer registros, pero solo la evidencia aprobada por una persona puede usarse si la configuración lo habilita; el paper crudo nunca es una fila del modelo.
- **Evidencia por territorio:** el panel muestra los 25 departamentos y Todos/Nacional con su conteo de documentos; al elegir uno, la PWA cambia el territorio del panel y del simulador y muestra hasta cuatro documentos relacionados. Los documentos globales se comparten con todos los territorios. Es contexto para revisión: no modifica el índice ni el cálculo del simulador.
- **Evidencia aprobada:** con la biblioteca del equipo conectada, el mismo panel muestra hasta cuatro registros aprobados (documento, año, exposición → desenlace, dirección y cita). Son registros revisados por personas, no papers crudos; no cambian el índice ni el simulador.
- **Modelo en vivo:** con la Biblioteca del equipo conectada, el panel Modelo muestra el estado real del backend, AUC de persistencia, mejor AUC ambiental, próxima/última corrida y el candidato, con un chip **Promovido automáticamente** o **Candidato para revisión**. Solo un administrador ve **Entrenar ahora**. La promoción automática con guardrails puede actualizar la ficha activa del backend/PWA sin degradar la persistencia, pero no regenera el dashboard estático ni el índice. La tarjeta se refresca cada 60 s sin recargar.
