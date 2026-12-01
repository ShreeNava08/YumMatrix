[CmdletBinding()]
param(
  [ValidateSet("vercel", "netlify")]
  [string]$Provider = "vercel",
  [switch]$Production,
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "Required command '$Name' was not found. Install it or use the provider's Git-connected deployment flow."
  }
}

if (-not $SkipBuild) {
  Write-Host "Installing locked dependencies..."
  npm.cmd ci
  if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }

  Write-Host "Building YumMatrix..."
  npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }
}

switch ($Provider) {
  "vercel" {
    Require-Command "vercel"
    $args = @("--yes")
    if ($Production) { $args += "--prod" }
    Write-Host "Deploying to Vercel..."
    & vercel @args
  }
  "netlify" {
    Require-Command "netlify"
    $args = @("deploy", "--dir", "dist", "--json")
    if ($Production) { $args += "--prod" }
    Write-Host "Deploying to Netlify..."
    & netlify @args
  }
}

if ($LASTEXITCODE -ne 0) { throw "Deployment command failed." }
Write-Host "Deployment completed."
