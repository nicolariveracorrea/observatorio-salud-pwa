#!/usr/bin/env bash
# Sirve la PWA en local para instalarla desde el navegador.
set -e
cd "$(dirname "$0")"
PORT="${1:-8080}"
echo "Observatorio de Salud Territorial (PWA)"
echo "Abre en el navegador: http://localhost:$PORT"
echo "Instalar: icono de instalar en la barra de direcciones (Chrome/Edge)."
echo "Detener: Ctrl+C"
python3 -m http.server "$PORT"
