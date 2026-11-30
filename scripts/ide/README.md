# scripts/ide — WSL + Windows 版 WebStorm 启动脚本

**用途**：在 Windows 版 WebStorm 里打开 WSL 中的本项目时，让「运行配置」能用上 WSL 内的 node/npm。
**用法**：本目录是**唯一脚本源**（进 git）；`init.sh` 按本机环境把运行配置渲染到 `.idea/runConfigurations/`（同样进 git，见下文）。

## 为什么不能直接用 IDE 自带配置（已实测）

| 方案 | 失败原因 |
|---|---|
| npm 类型运行配置 | 调 Windows 的 `npm.cmd`，cmd 不支持 UNC 工作目录，退回 `C:\` 后报 `package.json` ENOENT |
| Shell Script「脚本内容」模式 | IDE 取默认 shell（实测 `/usr/bin/zsh`），在 Windows 本地启动失败 |
| cmd.exe 包装脚本 | IDE 会把项目内 UNC 的 `SCRIPT_PATH` 转成 Linux 路径再交给 cmd.exe，cmd 找不到 `/home/...` |
| `EXECUTE_IN_TERMINAL=true` | 终端 runner 起本地 shell（`/usr/bin/zsh -i` in `C:\`）失败 |

## 唯一可行方案：Shell Script「脚本文件」模式 + wsl.exe

关键选项（`init.sh` 生成的 `runConfigurations/*.xml` 已写好）：

| 选项 | 值 | 原因 |
|---|---|---|
| `EXECUTE_SCRIPT_FILE` | `true` | 走「脚本文件」而非「脚本内容」 |
| `EXECUTE_IN_TERMINAL` | `false` | 终端 runner 在 WSL 项目不可用 |
| `INTERPRETER_PATH` | `C:/Windows/System32/wsl.exe` | 用 Windows 侧 wsl.exe 起 Linux |
| `INTERPRETER_OPTIONS` | `-d <distro> -e bash` | distro 由 `init.sh` 从 `$WSL_DISTRO_NAME` 填入 |
| `SCRIPT_PATH` | `scripts/ide/<name>.sh` 的 **Windows UNC 路径** | IDE 自动转成 Linux 路径 |
| `SCRIPT_WORKING_DIRECTORY` | `C:/` | 必须是 Windows 侧真实存在的目录，不能是 UNC |

最终命令形如：

```
C:\Windows\System32\wsl.exe -d Ubuntu -e bash /home/you/proj/scripts/ide/dev_mp_weixin.sh
```

## `*.sh` 的两个非显然写法

1. **`BASH_SOURCE` 定位项目根**：`scripts/ide/../..`。模板会被克隆到任意目录，写死绝对路径换个克隆就失效。
2. **显式 source nvm**：wsl.exe 以**非交互 bash** 启动脚本，不加载 `.bashrc/.zshrc`，
   nvm 装的 node/npm 不在 PATH。`${NVM_DIR:-$HOME/.nvm}/nvm.sh` 不存在则跳过（系统 node / fnm / volta 仍可跑）。

## 渲染规则（`init.sh`）

- 仅当 `$WSL_DISTRO_NAME` 非空且存在 `wslpath` 时渲染，输出 `.idea/runConfigurations/*.xml`。
- `SCRIPT_PATH` 由 `wslpath -w $PWD` 转成 Windows 路径（`\\wsl.localhost\<distro>\...` 或 `/mnt/c` 下的 `C:\...`）。
- `.idea/runConfigurations/` 通过 `.gitignore` 白名单**随仓库分发**（其余 `.idea/*` 仍忽略）。
- 因为 `SCRIPT_PATH` 含机器相关绝对路径，`init.sh` 每次都会按当前环境**重新渲染**：
  内容一致则不动，不一致就覆盖（克隆到新目录 / 换发行版后跑一次即自愈）。
- 非 WSL 环境不渲染：直接用 `npm run dev:*`，或建普通 npm 运行配置。