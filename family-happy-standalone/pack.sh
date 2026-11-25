#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
OUT_DIR="${ROOT}/dist"
STAMP="$(date +%Y%m%d-%H%M)"
NAME="快乐的一家-FamilyMakesMeHappy-增强版-${STAMP}"
STAGE="${OUT_DIR}/${NAME}"

rm -rf "${STAGE}"
mkdir -p "${STAGE}/assets"
cp "${ROOT}/index.html" "${ROOT}/styles.css" "${ROOT}/app.js" "${ROOT}/README.md" "${STAGE}/"
cp "${ROOT}/assets/family_illustration.png" "${ROOT}/assets/FamilyMakesaHappyLittle.m4a" "${ROOT}/assets/qrcode.min.js" "${STAGE}/assets/"

(
  cd "${OUT_DIR}"
  zip -r "${NAME}.zip" "${NAME}" >/dev/null
)

echo "已打包：${OUT_DIR}/${NAME}.zip"
echo "解压后用浏览器打开 index.html；或 python3 -m http.server 8787 后访问。"
