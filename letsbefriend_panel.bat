@echo off
setlocal EnableExtensions DisableDelayedExpansion
if /i "%~1"=="--worker" goto worker
set "PANEL_TMP=%TEMP%\letsbefriend_panel_%RANDOM%_%RANDOM%.bat"
copy /y "%~f0" "%PANEL_TMP%" >nul || exit /b 1
call "%PANEL_TMP%" --worker "%~dp0."
del /q "%PANEL_TMP%" >nul 2>nul
exit /b

:worker
set "REPO=https://github.com/deerMurat/letsbefriend.git"
for %%I in ("%~2") do set "BASE=%%~fI"
set "ROOT=%BASE%\letsbefriend"
if exist "%BASE%\.git" set "ROOT=%BASE%"
if exist "%BASE%\package.json" if not exist "%BASE%\.git" echo ZIP klasoru korunacak. Git kopyasi ayri olusturulacak.
where git >nul 2>nul || goto missing_git
if not exist "%ROOT%\.git" (
    echo Ilk kurulum: GitHub deposu indiriliyor...
    git clone --branch main "%REPO%" "%ROOT%"
    if errorlevel 1 goto failed_setup
)
pushd "%ROOT%" || goto failed_setup
set "ORIGIN="
for /f "delims=" %%I in ('git remote get-url origin 2^>nul') do set "ORIGIN=%%I"
if /i "%ORIGIN%"=="%REPO%" goto menu
if /i "%ORIGIN%"=="https://github.com/deerMurat/letsbefriend" goto menu
if /i "%ORIGIN%"=="git@github.com:deerMurat/letsbefriend.git" goto menu
echo HATA: Bu klasor Let's Be Friend deposu degil.
goto quit_error

:menu
cls
echo ==========================================
echo              LET'S BE FRIEND
echo ==========================================
echo  1. Oyunu baslat
echo  2. Oyunu guncelle
echo  3. Oyunu guncelle ve baslat
echo  4. Mevcut surumu goster
echo  5. Oyun testlerini calistir
echo  0. Cikis
echo ==========================================
choice /c 123450 /n /m "Seciminiz: "
if errorlevel 6 goto quit
if errorlevel 5 goto tests
if errorlevel 4 goto version
if errorlevel 3 goto update_play
if errorlevel 2 goto update_only
if errorlevel 1 goto play
goto menu

:update_only
call :update
pause
goto menu

:update_play
call :update
if errorlevel 1 (pause & goto menu)
goto play

:play
call :deps
if errorlevel 1 (pause & goto menu)
echo Oyun aciliyor. Durdurmak icin Ctrl+C kullanin.
set "OPEN_BROWSER=1"
call npm start
set "OPEN_BROWSER="
pause
goto menu

:tests
call :deps
if errorlevel 1 (pause & goto menu)
call npm test
if errorlevel 1 echo Testler basarisiz oldu.
pause
goto menu

:version
echo.
git log -1 --format="Commit: %%h - %%s"
where node >nul 2>nul && node -p "'Surum: '+require('./package.json').version"
git status --short
pause
goto menu

:update
set "BRANCH="
for /f "delims=" %%I in ('git branch --show-current') do set "BRANCH=%%I"
if /i not "%BRANCH%"=="main" (
    echo HATA: Guncelleme icin main dalinda olmalisiniz.
    exit /b 1
)
for /f "delims=" %%I in ('git status --porcelain --untracked-files^=no') do (
    echo HATA: Yerel dosya degisiklikleri var. Once kaydedin veya commit edin.
    exit /b 1
)
git pull --ff-only origin main
if errorlevel 1 (
    echo Guncelleme basarisiz. Mevcut dosyalar zorla silinmedi.
    exit /b 1
)
call :deps
if errorlevel 1 exit /b 1
echo Guncelleme tamamlandi.
exit /b 0

:deps
where node >nul 2>nul || (echo HATA: Node.js 20 veya uzeri kurun. & exit /b 1)
where npm >nul 2>nul || (echo HATA: npm bulunamadi. & exit /b 1)
node -e "if(Number(process.versions.node.split('.')[0])<20)process.exit(1)"
if errorlevel 1 (echo HATA: Node.js 20 veya uzeri gerekli. & exit /b 1)
call npm ls --depth=0 >nul 2>nul
if not errorlevel 1 exit /b 0
echo Gerekli paketler yukleniyor...
call npm install --no-audit --no-fund
if errorlevel 1 (echo Paket kurulumu basarisiz. & exit /b 1)
exit /b 0

:missing_git
echo Git bulunamadi. https://git-scm.com/download/win adresinden kurun.
pause
exit /b 1
:failed_setup
echo Kurulum basarisiz. Interneti ve hedef klasoru kontrol edin.
pause
exit /b 1
:quit_error
pause
popd
exit /b 1
:quit
popd
exit /b 0
