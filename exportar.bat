@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%~1"=="" (
  echo Arrastra la planilla .ods y soltala sobre este archivo.
  pause
  exit /b
)
where py >nul 2>nul
if %errorlevel%==0 (
  py tools\exportar_planilla.py "%~1"
) else (
  python tools\exportar_planilla.py "%~1"
  if errorlevel 9009 echo No encontre Python. Instalalo desde python.org y volve a probar.
)
echo.
echo Listo. Subi a GitHub la carpeta data\seasons.
pause
