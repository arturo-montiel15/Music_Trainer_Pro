param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("Detect", "Clean")]
  [string]$Mode,
  [Parameter(Mandatory = $true)]
  [string]$UserDataDirectory,
  [Parameter(Mandatory = $true)]
  [string]$LocalRuntimeDirectory,
  [string]$DefaultLibraryDirectory
)

$ErrorActionPreference = "Stop"
$expectedStemIds = @("vocals", "drums", "bass", "guitar", "piano", "other")

function Get-LibraryRoots {
  $roots = New-Object System.Collections.Generic.List[string]
  if (-not [string]::IsNullOrWhiteSpace($DefaultLibraryDirectory)) {
    $roots.Add($DefaultLibraryDirectory)
  } else {
    $musicDirectory = [System.Environment]::GetFolderPath(
      [System.Environment+SpecialFolder]::MyMusic
    )
    if (-not [string]::IsNullOrWhiteSpace($musicDirectory)) {
      $roots.Add((Join-Path $musicDirectory "Music Trainer Pro"))
    }
  }

  $settingsPath = Join-Path $UserDataDirectory "settings.json"
  if (Test-Path -LiteralPath $settingsPath -PathType Leaf) {
    $settings = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
    if ($settings.libraryDirectories -is [array]) {
      foreach ($directory in $settings.libraryDirectories) {
        if ($directory -is [string] -and -not [string]::IsNullOrWhiteSpace($directory)) {
          $roots.Add($directory)
        }
      }
    }
    if (
      ($settings.libraryDirectory -is [string]) -and
      (-not [string]::IsNullOrWhiteSpace($settings.libraryDirectory))
    ) {
      $roots.Add($settings.libraryDirectory)
    }
  }

  return @($roots | Sort-Object -Unique)
}

function Get-ManagedTrackDirectories {
  param([Parameter(Mandatory = $true)][string]$LibraryDirectory)

  if (-not (Test-Path -LiteralPath $LibraryDirectory -PathType Container)) {
    return @()
  }

  $root = Get-Item -LiteralPath $LibraryDirectory -Force
  if (($root.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
    return @()
  }

  $tracks = New-Object System.Collections.Generic.List[string]
  foreach ($directory in Get-ChildItem -LiteralPath $root.FullName -Directory -Force) {
    if (($directory.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
      continue
    }

    $trackId = [guid]::Empty
    if (-not [guid]::TryParse($directory.Name, [ref]$trackId)) {
      continue
    }

    $manifestPath = Join-Path $directory.FullName "track.json"
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
      continue
    }

    $manifestItem = Get-Item -LiteralPath $manifestPath -Force
    if (($manifestItem.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
      continue
    }

    try {
      $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    } catch {
      continue
    }

    if (
      ($manifest.id -ne $directory.Name) -or
      ($manifest.sourceHash -notmatch "^[0-9a-fA-F]{64}$") -or
      [string]::IsNullOrWhiteSpace([string]$manifest.sourceFile) -or
      (@($manifest.stems).Count -ne $expectedStemIds.Count)
    ) {
      continue
    }

    $stemIds = @($manifest.stems | ForEach-Object { [string]$_.id } | Sort-Object -Unique)
    if ((Compare-Object -ReferenceObject $expectedStemIds -DifferenceObject $stemIds).Count -ne 0) {
      continue
    }

    $tracks.Add($directory.FullName)
  }

  return @($tracks.ToArray())
}

try {
  if ($Mode -eq "Detect") {
    if (
      (Test-Path -LiteralPath $UserDataDirectory) -or
      (Test-Path -LiteralPath $LocalRuntimeDirectory)
    ) {
      exit 10
    }

    foreach ($libraryRoot in Get-LibraryRoots) {
      if (@(Get-ManagedTrackDirectories -LibraryDirectory $libraryRoot).Count -gt 0) {
        exit 10
      }
    }
    exit 0
  }

  foreach ($libraryRoot in Get-LibraryRoots) {
    foreach ($trackDirectory in Get-ManagedTrackDirectories -LibraryDirectory $libraryRoot) {
      Remove-Item -LiteralPath $trackDirectory -Recurse -Force
    }
  }

  $temporaryRoot = [System.IO.Path]::GetTempPath()
  foreach ($directory in Get-ChildItem -LiteralPath $temporaryRoot -Directory -Filter "music-trainer-pro-*" -Force) {
    if (
      $directory.Name -match "^music-trainer-pro-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$" -and
      ($directory.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -eq 0
    ) {
      Remove-Item -LiteralPath $directory.FullName -Recurse -Force
    }
  }

  foreach ($directory in @($UserDataDirectory, $LocalRuntimeDirectory)) {
    if (Test-Path -LiteralPath $directory) {
      $item = Get-Item -LiteralPath $directory -Force
      if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
        throw "Refusing to remove a reparse point: $directory"
      }
      Remove-Item -LiteralPath $directory -Recurse -Force
    }
  }
} catch {
  Write-Error $_
  exit 2
}
