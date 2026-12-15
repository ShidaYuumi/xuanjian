#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

npm run build
rsync -az --delete --delay-updates dist/ lovejing:/home/tycoon/xuanjian/

curl -fsS https://xuan.lovejing.vip/ | cmp - dist/index.html
echo "部署完成：https://xuan.lovejing.vip"
