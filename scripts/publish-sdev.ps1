# SPDX-License-Identifier: Apache-2.0
$ErrorActionPreference = 'Stop'
$repo = 'sdev-ch/zapnoria'
$source = Split-Path -Parent $PSScriptRoot
function Invoke-Checked([string]$exe, [string[]]$arguments) {
  & $exe @arguments
  if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" }
}
foreach ($tool in @('git','gh')) {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
    throw "Install $tool first. Git: https://git-scm.com/download/win ; GitHub CLI: https://cli.github.com/"
  }
}
& gh auth status --hostname github.com
if ($LASTEXITCODE -ne 0) { Invoke-Checked 'gh' @('auth','login','--hostname','github.com','--git-protocol','https','--web') }
Invoke-Checked 'gh' @('auth','setup-git','--hostname','github.com')
$login = & gh api user --jq .login
if ($LASTEXITCODE -ne 0 -or $login -ne 'sdev-ch') { throw 'Authenticate as sdev-ch before importing.' }
$dest = Join-Path $env:TEMP ('zapnoria-import-' + [Guid]::NewGuid().ToString('N'))
Invoke-Checked 'gh' @('repo','clone',$repo,$dest,'--','--branch','main')
Push-Location $dest
try {
  # This importer is only for the initial README-only repository; preserve other work.
  $existing = @(git ls-files)
  if ($LASTEXITCODE -ne 0 -or @($existing | Where-Object {$_ -ne 'README.md'}).Count -gt 0) { throw 'Repository already contains project files. Use a reviewed branch/PR instead.' }
  $paths = @('.github','.gitignore','android','desktop','docs','scripts','tests','web','package.json','README.md','CHANGELOG.md','CONTRIBUTING.md','SECURITY.md','LICENSE','Start-Preview.cmd','Zapnoria-Preview.html','Downloads-Preview.html','Publish-to-GitHub.cmd')
  foreach ($p in $paths) { Copy-Item -LiteralPath (Join-Path $source $p) -Destination $dest -Recurse -Force }
  Invoke-Checked 'git' @('add','--all')
  Invoke-Checked 'git' @('diff','--cached','--stat')
  $staged = @(git diff --cached --name-only)
  if (@($staged | Where-Object {$_ -match '(?i)(^|/)(\.env(\.|$)|node_modules/)|\.(jks|keystore|pfx|p12|m3u|m3u8|apk|aab)$'}).Count) { throw 'Sensitive or generated file detected in staging.' }
  if ((Read-Host 'Review the file list above. Type PUBLISH to push the public source candidate') -cne 'PUBLISH') { throw 'Import canceled; no remote changes.' }
  Invoke-Checked 'git' @('-c','user.name=AIO','-c','user.email=49436239+sdev-ch@users.noreply.github.com','commit','-m','Import Zapnoria 0.1.0 universal release candidate')
  Invoke-Checked 'git' @('push','origin','main')
  Start-Process 'https://github.com/sdev-ch/zapnoria/actions'
} finally { Pop-Location; Write-Host "Local import checkout: $dest" }
