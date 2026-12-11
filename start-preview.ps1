param([Parameter(Mandatory=$true)][ValidateSet('image','text')][string]$Service)
$ErrorActionPreference='Stop'
$env:HF_HUB_CACHE=Join-Path $PSScriptRoot 'hub'
$env:HF_HUB_OFFLINE='1'
$env:TEMP=Join-Path $PSScriptRoot 'temp'
$env:TMP=$env:TEMP
$env:TRANSFORMERS_VERBOSITY='error'
Set-Location -LiteralPath $PSScriptRoot
if ($Service -eq 'image') {
    python -B -m uvicorn preview_api:app --host 127.0.0.1 --port 5174
} else {
    $env:PYTHONPATH = "$(Join-Path $PSScriptRoot 'image-training/cuda');$(Join-Path $PSScriptRoot 'image-training/smaug/python')"
    python -B -m uvicorn text_api:app --host 127.0.0.1 --port 5175 --no-access-log
}
exit $LASTEXITCODE

