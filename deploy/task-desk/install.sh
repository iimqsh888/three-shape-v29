#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -ne 1 ]; then
  echo '用法：sudo bash install.sh /实际的3shape.cc网站根目录' >&2
  exit 2
fi
python3 "$(cd -- "$(dirname -- "$0")" && pwd)/install.py" "$1"
