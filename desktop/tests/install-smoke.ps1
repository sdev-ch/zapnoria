# SPDX-License-Identifier: Apache-2.0
$ErrorActionPreference = 'Stop'
$version = (Get-Content "$PSScriptRoot/../package.json" | ConvertFrom-Json).version
$dist = (Resolve-Path "$PSScriptRoot/../dist").Path
$installer = Join-Path $dist "Zapnoria-$version-Windows-x64-Setup.exe"
$portable = Join-Path $dist "Zapnoria-$version-Windows-x64-Portable.exe"
$installDir = Join-Path $env:LOCALAPPDATA 'Zapnoria-CI-Test'
function Run-Checked($file, $arguments) {
    if (!(Test-Path $file)) { throw "Missing executable: $file" }
    $p = Start-Process -FilePath $file -ArgumentList $arguments -PassThru
    if (!$p.WaitForExit(120000)) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; throw 'Process timeout' }
    if ($p.ExitCode -ne 0) { if ($env:ZAP_SMOKE_RESULT -and (Test-Path $env:ZAP_SMOKE_RESULT)) { Write-Host (Get-Content $env:ZAP_SMOKE_RESULT -Raw) }; throw "Process failed with code $($p.ExitCode): $file" }
}
if (Test-Path $installDir) { throw 'Test installation directory already exists; use an isolated machine.' }
$env:ZAP_SMOKE_RESULT = Join-Path $env:TEMP ('zapnoria-smoke-result-' + [guid]::NewGuid() + '.json')
function Check-Receipt {
    if (!(Test-Path $env:ZAP_SMOKE_RESULT)) { throw 'Application did not write smoke receipt' }
    $receipt = Get-Content $env:ZAP_SMOKE_RESULT -Raw | ConvertFrom-Json
    if (!$receipt.passed -or $receipt.version -ne $version) { throw 'Smoke receipt failed' }
    Remove-Item $env:ZAP_SMOKE_RESULT -Force
}
try {
    # NSIS /D must be the final argument; use an explicit isolated installation path.
    Run-Checked $installer "/S /D=$installDir"
    Run-Checked (Join-Path $installDir 'Zapnoria.exe') '--smoke-test'
    Check-Receipt
    $uninstaller = Get-ChildItem $installDir -Filter 'Uninstall*.exe' | Select-Object -First 1
    if (!$uninstaller) { throw 'Uninstaller missing' }
    # NSIS self-copies before uninstalling; give the spawned process time to finish.
    Run-Checked $uninstaller.FullName '/S'
    $deadline = (Get-Date).AddSeconds(30)
    while ((Test-Path (Join-Path $installDir 'Zapnoria.exe')) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 500 }
    if (Test-Path (Join-Path $installDir 'Zapnoria.exe')) { throw 'Installed executable still exists after uninstall' }
    Run-Checked $portable '--smoke-test'
    Check-Receipt
    Write-Host 'PASS: installer, installed app startup, bilingual UI, HLS bundle, uninstaller and portable startup.'
} finally {
    Remove-Item $env:ZAP_SMOKE_RESULT -Force -ErrorAction SilentlyContinue
    Remove-Item Env:ZAP_SMOKE_RESULT -ErrorAction SilentlyContinue
    Get-ChildItem $env:TEMP -Directory -Filter 'zapnoria-smoke-*' -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
}
