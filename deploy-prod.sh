#!/bin/bash
# ============================================
# DEPLOY TO PRODUCTION (gradstudio.org)
# ⚠️  WARNING: This updates the live site!
# ============================================
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
WORKER_DIR="$SCRIPT_DIR/worker"
STATIC_DIR="$SCRIPT_DIR/static"
R2_BUCKET="learning-simulations"

echo "=========================================="
echo "  ⚠️  DEPLOYING TO PRODUCTION"
echo "  Target: gradstudio.org + workers.dev"
echo "=========================================="
echo ""
read -p "Are you sure you want to deploy to PRODUCTION? (y/N) " confirm
if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
  echo "Aborted."
  exit 0
fi

# Step 1: Upload static files to R2 (under static/ prefix)
echo ""
echo "[1/2] Uploading static files to R2..."
for file in "$STATIC_DIR"/*; do
  filename=$(basename "$file")
  r2key="static/$filename"
  echo "  Uploading $filename -> r2://$R2_BUCKET/$r2key"
  cd "$WORKER_DIR" && npx wrangler r2 object put "$R2_BUCKET/$r2key" --file "$file" --content-type "$(file --mime-type -b "$file")"
done

echo ""
echo "[2/2] Deploying worker to PRODUCTION..."
cd "$WORKER_DIR" && npx wrangler deploy

echo ""
echo "=========================================="
echo "  PRODUCTION DEPLOY COMPLETE"
echo "  URLs: https://gradstudio.org"
echo "        https://learning-platform-api.sabareeshrao.workers.dev"
echo "=========================================="
