#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# WSL + Windows 版 WebStorm 的运行脚本（由 init.sh 复制到 .idea/run/）
#
# 为什么不用 IDE 自带的 npm / Shell Script「脚本内容」配置：
#   · npm 配置会调 Windows 的 npm.cmd，cmd 不支持 UNC 工作目录，退回 C:\ 后报
#     package.json ENOENT；
#   · 「脚本内容」+ EXECUTE_IN_TERMINAL 都会用 Windows 本地 shell 启动，WSL 路径不可达。
#   唯一实测可行的是「脚本文件」模式 + wsl.exe：Windows 侧只负责把 UNC 路径
#   转成 Linux 路径，再交给 wsl.exe 里的 bash 执行本文件。
#
# 本文件必须自给自足：它由 wsl.exe 以**非交互 bash** 启动，
# 不会加载 .bashrc/.zshrc —— nvm 的 PATH、镜像源等环境变量都不存在。
# ---------------------------------------------------------------------------
set -e
# 用 BASH_SOURCE 定位项目根（.idea/run/../..），不写死绝对路径：
# 模板可以被任意目录克隆，硬编码路径换个克隆就失效。
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# 非交互 bash 不加载 shell rc，nvm 的 node/npm 不在 PATH 里，必须显式 source；
# 文件不存在则跳过（机器用系统 node / fnm / volta 时同样能跑）。
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
cd "$ROOT_DIR"
if ! command -v npm >/dev/null 2>&1; then
  echo "❌ 找不到 npm：请确认 nvm 已安装 node，或把 node 装进系统 PATH" >&2
  exit 1
fi
exec npm run dev:h5
