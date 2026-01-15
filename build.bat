@echo off
setlocal

echo Installing dependencies...
cd client
call npm ci
if errorlevel 1 (
    echo Error installing dependencies
    exit /b 1
)

echo Building application...
call npm run build
if errorlevel 1 (
    echo Error building application
    exit /b 1
)

echo Build complete! Output in client/dist
cd ..
