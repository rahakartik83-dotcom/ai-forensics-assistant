param(
    [string]$SpaceName = "ai-forensics-api",
    [string]$ModelsRepoName = "ai-forensics-custom-models",
    [string]$FrontendOrigin = "https://frontend-nu-three-17.vercel.app",
    [string]$HfReadToken = ""
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

$whoami = (hf auth whoami 2>&1 | Select-Object -First 1).ToString().Trim()
if ($LASTEXITCODE -ne 0 -or -not $whoami -or $whoami -match "Not logged in") {
    throw "Please run 'hf auth login' first."
}
$hfUser = ($whoami -split '\s+')[0]
$modelsRepo = "$hfUser/$ModelsRepoName"
$spaceRepo = "$hfUser/$SpaceName"

Write-Host "Authenticated as $hfUser"

# 1. Create private model repo and upload the 7 custom .joblib models
hf repo create $modelsRepo --repo-type model --private --exist-ok
$manifest = Get-Content (Join-Path $root "custom_models_manifest.json") -Raw | ConvertFrom-Json
foreach ($entry in $manifest.models) {
    $rel = $entry.path
    $localFile = Join-Path (Join-Path $root "backend") ($rel -replace '/', '\')
    if (-not (Test-Path $localFile)) {
        throw "Missing local custom model: $localFile"
    }
    Write-Host "Uploading private custom model: $rel"
    hf upload $modelsRepo $localFile $rel --repo-type model | Out-Null
}

# 2. Create Space and stage clean Docker build context
hf repo create $spaceRepo --repo-type space --space-sdk docker --exist-ok

$staging = Join-Path $env:TEMP "hf-space-staging-$([guid]::NewGuid().ToString('N').Substring(0,8))"
New-Item -ItemType Directory -Path $staging | Out-Null
try {
    Copy-Item (Join-Path $root "HF_SPACE_README.md") (Join-Path $staging "README.md")
    Copy-Item (Join-Path $root "Dockerfile") (Join-Path $staging "Dockerfile")
    Copy-Item (Join-Path $root "requirements.txt") (Join-Path $staging "requirements.txt")
    Copy-Item (Join-Path $root "download_models.py") (Join-Path $staging "download_models.py")
    Copy-Item (Join-Path $root "restore_custom_models.py") (Join-Path $staging "restore_custom_models.py")
    Copy-Item (Join-Path $root "custom_models_manifest.json") (Join-Path $staging "custom_models_manifest.json")
    Copy-Item (Join-Path $root ".dockerignore") (Join-Path $staging ".dockerignore")

    $backendDst = Join-Path $staging "backend"
    Copy-Item (Join-Path $root "backend") $backendDst -Recurse
    Get-ChildItem -Path $backendDst -Recurse -Include *.joblib, *.ckpt, *.safetensors, *.pyc | Remove-Item -Force
    Get-ChildItem -Path $backendDst -Recurse -Directory -Filter __pycache__ | Remove-Item -Recurse -Force

    Write-Host "Uploading Space files to $spaceRepo..."
    hf upload $spaceRepo $staging . --repo-type space
}
finally {
    Remove-Item -Path $staging -Recurse -Force -ErrorAction SilentlyContinue
}

# 3. Configure Space variables & secrets
hf spaces add-variable $spaceRepo FRONTEND_ORIGINS $FrontendOrigin 2>&1 | Out-Null
hf spaces add-secret $spaceRepo HF_CUSTOM_MODELS_REPO $modelsRepo 2>&1 | Out-Null
if ($HfReadToken) {
    hf spaces add-secret $spaceRepo HF_TOKEN $HfReadToken 2>&1 | Out-Null
}

$spaceUrl = "https://$($hfUser.ToLower())-$($SpaceName.ToLower()).hf.space"
Write-Host "Done! Space URL: $spaceUrl"
