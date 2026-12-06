$ErrorActionPreference = "Stop"

if ($env:OS -ne "Windows_NT") {
  throw "The transferable installer bundle can only be built on Windows."
}

$root = $PSScriptRoot
$package = Get-Content -LiteralPath (Join-Path $root "package.json") -Raw | ConvertFrom-Json
$version = $package.version
if ($version -notmatch '^\d+\.\d+\.\d+$') {
  throw "The application version must be a stable semantic version."
}

Push-Location $root
try {
  & npm.cmd run make
  if ($LASTEXITCODE -ne 0) {
    throw "The Windows installer build failed with exit code $LASTEXITCODE."
  }

  $installerName = "Music Trainer Pro Setup $version.exe"
  $installerPath = Join-Path $root (Join-Path "dist" $installerName)
  $instructionsPath = Join-Path $root "packaging\windows-install.txt"
  if (-not (Test-Path -LiteralPath $installerPath -PathType Leaf)) {
    throw "The Windows installer was not created: $installerPath"
  }
  if (-not (Test-Path -LiteralPath $instructionsPath -PathType Leaf)) {
    throw "The Windows bundle installation guide is missing: $instructionsPath"
  }

  $bundlePath = Join-Path $root (Join-Path "dist" "Music Trainer Pro $version Windows x64 Bundle.zip")
  $stagingPath = Join-Path ([System.IO.Path]::GetTempPath()) (
    "music-trainer-bundle-" + [guid]::NewGuid().ToString("N")
  )
  New-Item -ItemType Directory -Path $stagingPath | Out-Null
  try {
    Copy-Item -LiteralPath $installerPath -Destination $stagingPath
    Copy-Item -LiteralPath $instructionsPath -Destination (Join-Path $stagingPath "INSTALL.txt")
    $installerHash = (Get-FileHash -LiteralPath $installerPath -Algorithm SHA256).Hash.ToLowerInvariant()
    Set-Content -LiteralPath (Join-Path $stagingPath "SHA256SUMS.txt") `
      -Value "$installerHash  $installerName" -Encoding ASCII

    if (Test-Path -LiteralPath $bundlePath -PathType Leaf) {
      Remove-Item -LiteralPath $bundlePath -Force
    }
    Compress-Archive -Path (Join-Path $stagingPath "*") `
      -DestinationPath $bundlePath -CompressionLevel Optimal
  } finally {
    Remove-Item -LiteralPath $stagingPath -Recurse -Force
  }
} finally {
  Pop-Location
}

Write-Output "Windows bundle created: $bundlePath"
