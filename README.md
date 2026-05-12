# Azure Container App Smoke Test

A small dependency-free Node.js app with a static UI, `/health` endpoint, and
runtime metadata endpoint for testing Azure Container Apps deployments.

## Run locally

```powershell
npm install
npm start
```

Open `http://localhost:3000`.

## Useful endpoints

- `GET /` - UI
- `GET /health` - health check for container probes
- `GET /api/info` - basic runtime metadata

## Container build

```powershell
docker build -t azure-container-app-smoke-test .
docker run --rm -p 3000:3000 azure-container-app-smoke-test
```

The app listens on `PORT`, defaulting to `3000`.

## Docker Desktop troubleshooting

If Docker returns an error like `open //./pipe/dockerDesktopLinuxEngine: The
system cannot find the file specified`, Docker Desktop is not running, is still
starting, or is not using the Linux container engine.

1. Start Docker Desktop from the Windows Start menu.
2. Wait until Docker says the engine is running.
3. Confirm it works:

```powershell
docker version
docker info
```

Then rerun the build and run commands above.
