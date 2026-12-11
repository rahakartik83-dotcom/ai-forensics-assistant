param(
    [Parameter(Mandatory = $true)]
    [string]$StorageAccount,

    [string]$Container = "forensics-models"
)

$ErrorActionPreference = "Stop"
$manifestPath = Join-Path $PSScriptRoot "custom_models_manifest.json"
$backendDir = Join-Path $PSScriptRoot "backend"
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json

az storage container create --account-name $StorageAccount --name $Container --auth-mode login --output none

foreach ($entry in $manifest.models) {
    $relPath = $entry.path
    $localFile = Join-Path $backendDir ($relPath -replace '/', '\')
    if (-not (Test-Path $localFile)) {
        throw "Missing local custom model: $localFile"
    }
    Write-Host "Uploading $relPath to $StorageAccount/$Container..."
    az storage blob upload `
        --account-name $StorageAccount `
        --container-name $Container `
        --name $relPath `
        --file $localFile `
        --auth-mode login `
        --overwrite `
        --output none
}

Write-Host "All custom models uploaded to Azure Blob Storage ($StorageAccount/$Container)."
