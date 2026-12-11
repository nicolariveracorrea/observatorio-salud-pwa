# Observatorio de Salud Territorial — PWA

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nicolariveracorrea/observatorio-salud-pwa)

Panel de riesgo sanitario territorial con datos reales 2014–2025, instalable
como aplicación web (PWA). Incluye manifest, service worker (funciona sin
internet), íconos, pantalla de contraseña y simulador de escenarios.

## Demo en línea

**https://nicolariveracorrea.github.io/observatorio-salud-pwa/**

Contraseña: `observatorio2026`

## Desplegar en Render

Haz clic en el botón **Deploy to Render** de arriba. Render leerá `render.yaml`
y creará el sitio estático automáticamente.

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
