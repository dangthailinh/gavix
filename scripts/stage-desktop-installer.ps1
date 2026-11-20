$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$config = Get-Content -LiteralPath (Join-Path $repo 'apps/desktop/src-tauri/tauri.conf.json') -Raw | ConvertFrom-Json
$source = Join-Path $repo "apps/desktop/src-tauri/target/release/bundle/nsis/GAVIX Launcher_$($config.version)_x64-setup.exe"
$folder = New-Item -ItemType Directory -Force -Path (Join-Path $repo 'apps/web/public/downloads')
$destination = Join-Path $folder.FullName 'GAVIX-Launcher-x64-setup.exe'
Copy-Item -LiteralPath $source -Destination $destination
if ((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $destination).Hash) {
    throw 'Installer copy failed verification.'
}
Get-Item -LiteralPath $destination
