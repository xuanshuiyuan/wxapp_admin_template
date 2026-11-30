#!/usr/bin/env bash
# 作用：Windows 版 WebStorm 通过 wsl.exe 调用本脚本，以 production 环境变量启动小程序 watch 编译。
# 用途：在本机验证生产域名 / 签名配置，仍是 watch 模式（不是 build 产物）。
# 为什么不用 IDE 的 npm 配置：Windows 本地 npm 是 npm.cmd，不支持 UNC 工作目录，会退回 C:\ 后 ENOENT。
# 项目根由脚本自身位置反推（scripts/ide/ 上两级），不依赖 IDE 传入的工作目录。
set -e

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# 非交互 bash 不会加载 .bashrc/.zshrc，nvm 管理的 node/npm 不在 PATH；存在 nvm 就显式加载。
nvm_dir="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$nvm_dir/nvm.sh" ]; then
  # shellcheck disable=SC1090
  . "$nvm_dir/nvm.sh"
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "未找到 npm：请先在 WSL 安装 Node >= 18，或配置 nvm 的 default 版本" >&2
  exit 1
fi

cd "$project_root"
exec npm run dev:prod:mp-weixin
