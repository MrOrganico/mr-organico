# Deploy Mr Organico (Cloudflare) — tokens via env only, never hardcoded
# Usage:
#   $env:CLOUDFLARE_API_TOKEN = '...'
#   $env:CLOUDFLARE_ACCOUNT_ID = '...'
#   .\scripts\deploy.ps1
$ErrorActionPreference = 'Stop'
$env:PATH = 'F:\Tools\node\node-v22.23.3-win-x64;' + $env:PATH
Set-Location 'F:\Mr Organico\organico-cloudflare'
npx -y wrangler@4 d1 migrations apply mr-organico-db --remote
npx -y wrangler@4 deploy
