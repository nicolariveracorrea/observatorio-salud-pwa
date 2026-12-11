@echo off
cd /d "%~dp0"
echo Observatorio de Salud Territorial (PWA)
echo Abre en el navegador: http://localhost:8080
echo Instalar: icono de instalar en la barra de direcciones (Chrome/Edge).
echo Detener: Ctrl+C
python -m http.server 8080
if errorlevel 1 py -3 -m http.server 8080
pause
