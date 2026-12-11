# Azure backend with Vercel

The GitHub Actions workflow targets an existing Azure Container App. It creates no Azure resources. It remains disabled until the GitHub variable AZURE_DEPLOY_ENABLED is set to true.

Before enabling it, check for an active Azure for Students subscription, remaining credit, and an enabled spending limit. Use a Consumption environment with one replica maximum and zero minimum. The CPU Consumption profile tops out at 8 GiB. Verify memory use and cold-start behavior against the actual detectors before sending public traffic.

## Deployment connection

- Use a private GitHub repository. Keep the backend GHCR container package private and grant the Container App pull access to it.
- Configure an Azure federated identity for the repository's azure-production environment, scoped to the deployment target. Set the GitHub variables AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_SUBSCRIPTION_ID, AZURE_RESOURCE_GROUP, and AZURE_CONTAINER_APP.
- Use HTTPS ingress on target port 8080. Set FRONTEND_ORIGINS on Azure to the exact Vercel origin.
- In Vercel, choose `cloud-deploy/frontend` as the root directory, Vite as the framework, and set `VITE_API_BASE_URL` to the Azure HTTPS origin.
- Enable the workflow only after reviewing the subscription's spending limit and the cloud settings. Run the first deployment manually, then verify all four analysis flows. Subsequent `cloud-deploy/backend/**` changes to `main` trigger the workflow automatically. Vercel deploys frontend changes from the same repository.

## Custom model storage

Large weights and custom `.joblib` models are excluded from GitHub. Public models (HuggingFace + WaveRep) are downloaded automatically during `docker build` via `download_models.py`.

To store and restore the 7 custom `.joblib` models listed in `custom_models_manifest.json`:

1. Create a private Azure Storage container (default name: `forensics-models`) and upload the local models:
   ```powershell
   .\cloud-deploy\upload_custom_models.ps1 -StorageAccount <your-storage-account>
   ```
2. Grant the Azure federated identity `Storage Blob Data Reader` on that storage account and set the GitHub variable `AZURE_MODELS_STORAGE_ACCOUNT` (and optionally `AZURE_MODELS_CONTAINER`, defaults to `forensics-models`).
   - Alternatively, set the GitHub secrets `CUSTOM_MODELS_BASE_URL` (and `CUSTOM_MODELS_SAS_TOKEN` if using SAS) so `restore_custom_models.py` downloads and verifies them before `docker build`.

