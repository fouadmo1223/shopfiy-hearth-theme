@echo off
cd /d "%~dp0"
echo Pick a design: 1=Minimal 2=Luxury 3=Editorial 4=Organic 5=Bold
set /p n=Number: 
call npm run design -- d%n%
echo.
echo Open the editor link below, then Theme settings - Design, choose the same one.
shopify theme dev --store theme2-lgiyfw3r
