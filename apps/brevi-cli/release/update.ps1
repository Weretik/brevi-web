# Updates this folder to the latest Brevi CLI release: brevi.exe, openapi.json, the skill and the Codex rules.
# The sign-in token is kept elsewhere (%USERPROFILE%\.brevi), so it survives the update.
$ErrorActionPreference = 'Stop'
$zip = Join-Path $env:TEMP 'brevi-windows.zip'
Invoke-WebRequest -Uri 'https://github.com/Weretik/brevi-web/releases/latest/download/brevi-windows.zip' -OutFile $zip
Expand-Archive -Path $zip -DestinationPath $PSScriptRoot -Force
Remove-Item $zip
& (Join-Path $PSScriptRoot 'brevi.exe') --version
