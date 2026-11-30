#!/usr/bin/env bash
# WSL + Windows 版 WebStorm 的运行脚本（由 init.sh 复制到 .idea/run/）
# 说明见同目录 dev_h5.sh 头注释。本文件只换最后一行 npm script。
set -e
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
cd "$ROOT_DIR"
if ! command -v npm >/dev/null 2>&1; then
  echo "❌ 找不到 npm：请确认 nvm 已安装 node，或把 node 装进系统 PATH" >&2
  exit 1
fi
exec npm run dev:prod:mp-weixin
