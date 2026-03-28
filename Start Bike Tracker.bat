@echo off
title Bike Tracker

echo Starting Bike Tracker...
echo.

:: Change to the project folder (same folder as this .bat file)
cd /d "%~dp0"

:: Start the servers in the background
start "Bike Tracker Servers" cmd /k "npm run dev"

:: Wait 4 seconds for the servers to boot up
timeout /t 4 /nobreak > nul

:: Open the app in the default browser
start http://localhost:5173

echo App opened at http://localhost:5173
echo Close the "Bike Tracker Servers" window to stop the app.
