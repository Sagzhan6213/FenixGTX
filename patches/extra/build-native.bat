@echo off
setlocal EnableExtensions

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"

set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
set "DXC=d:\Games\GTAVI\Darner\native\dxc\dxc.exe"
set "RUSTFLAGS=-C target-cpu=x86-64-v3"
set "CFLAGS=/utf-8"
set "CXXFLAGS=/utf-8"
set "DARNER_D3D12_DIR=d:\Games\GTAVI\Darner\D3D12"
set "DARNER_NATIVE_USUAL=%ROOT%\usual.bin"
set "DARNER_BUILD=v1.5.0"
set "DARNER_BUILD_ID=v1.5.0"

echo [1/2] Building native workspace (darner_native.dll + darner-native.exe)...
cargo build --release --manifest-path "%ROOT%\native\Cargo.toml"
if errorlevel 1 exit /b %ERRORLEVEL%

set "DARNER_NATIVE_DIR=%ROOT%\native\target\release"
set "DARNER_NATIVE_LIST=%ROOT%\render.pipelines.carry"
echo [2/2] Building fenix.exe (bundling native + D3D12 + pipeline list + Phoenix icon + shader pack)...
cargo build --release -p darner --bin fenix
if errorlevel 1 exit /b %ERRORLEVEL%

if not exist "%ROOT%\dist" mkdir "%ROOT%\dist"
copy /Y "%ROOT%\target\release\fenix.exe" "%ROOT%\dist\fenix.exe" >nul
echo Deployed fenix.exe to %ROOT%\dist\fenix.exe
exit /b 0
