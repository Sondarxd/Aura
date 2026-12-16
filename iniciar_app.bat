@echo off
title Aura HR - Clima Organizacional
echo =======================================================
echo           AURA HR - CLIMA ORGANIZACIONAL
echo =======================================================
echo Iniciando servidor local en http://localhost:3000 ...
echo.

set PATH=C:\Program Files\nodejs;%PATH%

start http://localhost:3000
npm run dev

pause
