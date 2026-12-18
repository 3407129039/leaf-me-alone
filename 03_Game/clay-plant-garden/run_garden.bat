@echo off
rem Serves this folder on localhost so the camera works, then opens the Clay Plant Garden in the browser.
rem Keep this window open while you use the page; close it to stop.
cd /d "%~dp0"
set PORT=8768
set URL=http://localhost:%PORT%/clay_plant_garden.html
where py >nul 2>nul && (set PY=py) || (set PY=python)
rem open the page two seconds from now, once the server below is listening
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" %URL%"
echo Clay Plant Garden is running at %URL%
echo Close this window to stop it.
%PY% -m http.server %PORT%
pause
