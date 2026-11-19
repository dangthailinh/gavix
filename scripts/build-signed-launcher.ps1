param([Parameter(Mandatory)][uri]$ManifestUrl,[Parameter(Mandatory)][string]$PublicKeyFile)
$ErrorActionPreference = 'Stop'
if ($ManifestUrl.Scheme -ne 'https' -or $ManifestUrl.UserInfo -or $ManifestUrl.Fragment) { throw 'Provide an HTTPS release manifest URL.' }
if (!$env:TAURI_SIGNING_PRIVATE_KEY) { throw 'Set TAURI_SIGNING_PRIVATE_KEY in the release environment.' }
$key=[IO.File]::ReadAllText((Resolve-Path -LiteralPath $PublicKeyFile).Path).Trim()
if (!$key) { throw 'Missing updater public key.' }
$config=@{bundle=@{createUpdaterArtifacts=$true};plugins=@{updater=@{pubkey=$key;endpoints=@($ManifestUrl.AbsoluteUri)}}}
$override=Join-Path ([IO.Path]::GetTempPath()) ('gavix-updater-'+[guid]::NewGuid().ToString('N')+'.json')
try {
  [IO.File]::WriteAllText($override,($config|ConvertTo-Json -Depth 5))
  Push-Location (Join-Path $PSScriptRoot '../apps/desktop')
  try {
    pnpm exec tauri build --features "signed-updater,desktop-studio" --bundles nsis --config $override
    if ($LASTEXITCODE) { throw 'Signed build failed.' }
    $version=(Get-Content -Raw -LiteralPath src-tauri/tauri.conf.json | ConvertFrom-Json).version
    $setup=Get-Item -LiteralPath "src-tauri/target/release/bundle/nsis/GAVIX Launcher_${version}_x64-setup.exe"
    $sig=Get-Item -LiteralPath ($setup.FullName+'.sig')
    if ($sig.Length -lt 1) {throw 'Updater signature is empty.'}
    Write-Output $setup.FullName
    Write-Output $sig.FullName
  } finally {Pop-Location}
} finally {
  if (Test-Path -LiteralPath $override) {Remove-Item -LiteralPath $override}
}
