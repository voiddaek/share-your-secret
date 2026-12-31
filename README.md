# Share Your Secrets

Static web app served at https://secret.sebb.fr/ for browser-based public-key encrypted messages. A recipient generates a key pair and shares a public-key link; the sender encrypts a message in the browser and returns the ciphertext for local decryption.

## Usage

Open https://secret.sebb.fr/ to generate a key pair and shareable link (`index.html`), display a QR code (`qrcode.html`), encrypt a message for a recipient (`encrypt.html`), or decrypt a reply (`decrypt.html`). All cryptographic operations run client-side with OpenPGP.js.

## Configuration

Nginx serves static files from `/usr/share/nginx/html` on container port 80 using `nginx/nginx.conf`. The app is public at `https://secret.sebb.fr/`, stateless, and requires no runtime environment variables or persistent volumes. At build time, `CAPROVER_GIT_COMMIT_SHA` is written to `/version.txt` and SHA-256 checksums of served assets are written to `/hash.txt`.

## Build

Run from the repository root with Docker:

```sh
docker build -t secret:ci .
```

To preview locally:

```sh
docker run --rm -p 127.0.0.1:8080:80 secret:ci
```

## Deployment

[GitHub Actions](.github/workflows/secret.yml) builds relevant pull requests and pushes to `master`. After a successful build on `master`, the deploy job uploads the tracked build inputs and commit SHA to CapRover via curl. CapRover rebuilds and deploys the `secret` app. Manual runs via `workflow_dispatch` also deploy from `master`. Documentation-only changes skip CI and deployment.

Use the app-scoped GitHub Actions secret `CAPROVER_SECRET_TOKEN`. Keep CapRover's legacy Git webhook disabled to avoid duplicate deployments. The workflow is generated from [sebb-infrastructure](https://github.com/voiddaek/sebb-infrastructure/blob/main/ci/templates/caprover.yml). Dependabot checks Docker and GitHub Actions updates weekly via [.github/dependabot.yml](.github/dependabot.yml).

## Verification

Check the GitHub Actions run and CapRover deployment history, then compare `git rev-parse HEAD` with:

```sh
curl -fsS https://secret.sebb.fr/version.txt
```

Confirm https://secret.sebb.fr/ loads cleanly and test link generation, QR display, encryption, and decryption with disposable test data.

## Rollback

If a deployment times out, check CapRover before retrying. Revert the commit on `master` and push to redeploy the previous revision, or roll back to a previous image in CapRover and reconcile Git afterward. The service is stateless, so no data migration is required.
