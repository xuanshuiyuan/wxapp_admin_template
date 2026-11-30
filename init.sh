#!/bin/bash
# ---------------------------------------------------------------------------
# 模板初始化脚本：项目名全局替换 + 小程序 appid / 接口域名占位值填写。
# 用法：bash init.sh（在项目根目录执行一次；重复执行前请先确认 git 状态可回滚）
#
# 设计口径（与后端 go_project_template 的 init.sh 同一套思路）：
#   · 只替换**版本库跟踪的文本文件**（已 git init 时走 git ls-files），
#     避免把 node_modules / dist 里的二进制或产物也 sed 一遍；
#   · 排除 init.sh 自身：否则脚本里写死的旧项目名会被一起改掉，重跑即失效；
#   · 所有占位值都可以「直接回车跳过」，跳过时保留 REPLACE_* 字面量，便于事后 grep。
# ---------------------------------------------------------------------------

set -e

old_project_name="wxapp_admin_template"

read -p "请输入项目名称（小写字母/数字/下划线/连字符，将全局替换 $old_project_name）: " project_name
if [ -z "$project_name" ]; then
  echo "错误: 项目名称不能为空" >&2
  exit 1
fi
if ! echo "$project_name" | grep -qE '^[a-z0-9_-]+$'; then
  echo "错误: 项目名称只允许小写字母、数字、下划线、连字符（会用于 package.json / manifest / 存储前缀）" >&2
  exit 1
fi

read -p "请输入微信小程序 appid（可留空，之后手工改 src/manifest.json 的 REPLACE_WX_APPID）: " wx_appid
if [ -n "$wx_appid" ] && ! echo "$wx_appid" | grep -qE '^wx[0-9a-zA-Z]{16}$'; then
  echo "错误: appid 形如 wx + 16 位字母数字，当前值不合法" >&2
  exit 1
fi

read -p "请输入接口域名（如 https://api.example.com/，可留空）: " api_base
if [ -n "$api_base" ] && ! echo "$api_base" | grep -qE '^https?://'; then
  echo "错误: 接口域名必须以 http:// 或 https:// 开头" >&2
  exit 1
fi

read -p "请输入 OSS/CDN 域名（如 https://static.example.com/，可留空）: " oss_host
if [ -n "$oss_host" ] && ! echo "$oss_host" | grep -qE '^https?://'; then
  echo "错误: OSS 域名必须以 http:// 或 https:// 开头" >&2
  exit 1
fi

# sed -i 兼容 Linux 和 macOS
sedi() {
  if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' "$@"
  else
    sed -i "$@"
  fi
}

# 1. 项目名全局替换
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  file_list=$(git ls-files | grep -v '^init\.sh$')
else
  file_list=$(find . -type f \
    -not -path "./.git/*" \
    -not -path "./node_modules/*" \
    -not -path "./dist/*" \
    -not -path "./unpackage/*" \
    -not -name "init.sh")
fi

echo "$file_list" | while read -r file; do
  [ -f "$file" ] || continue
  # -I：二进制文件（如 src/static/*.png）一律跳过，避免 sed 破坏图片
  if grep -Iq "$old_project_name" "$file" 2>/dev/null; then
    sedi "s|$old_project_name|$project_name|g" "$file"
  fi
done

# 2. appid / 域名占位（只在用户填写时替换；留空则保留 REPLACE_* 便于事后补）
if [ -n "$wx_appid" ]; then
  sedi "s|REPLACE_WX_APPID|$wx_appid|g" src/manifest.json
  echo "已写入 appid: $wx_appid"
fi

if [ -n "$api_base" ]; then
  # 统一补尾斜杠：request.js 在其后拼版本前缀，缺斜杠会拼出 //v2
  case "$api_base" in
    */) ;;
    *) api_base="$api_base/" ;;
  esac
  sedi "s|REPLACE_API_BASE_URL|$api_base|g" .env.production
  echo "已写入接口域名: $api_base"
fi

if [ -n "$oss_host" ]; then
  case "$oss_host" in
    */) ;;
    *) oss_host="$oss_host/" ;;
  esac
  sedi "s|REPLACE_OSS_HOST|$oss_host|g" .env.production
  echo "已写入 OSS 域名: $oss_host"
fi

# 3. WSL + Windows 版 WebStorm 运行配置（仅在 WSL 内初始化时渲染）
#    SCRIPT_PATH 含机器相关绝对路径（\\wsl.localhost\<distro>\... 或 C:\...），因此 .idea/runConfigurations/
#    虽随仓库分发（gitignore 白名单），仍需按当前环境重新渲染：内容一致则不动，避免无意义 git 脏状态。
#    启动脚本是版本库跟踪的 scripts/ide/*.sh（唯一脚本源），换机器/换目录不用改。
render_idea_run_configs() {
  # 非 WSL 环境没有 $WSL_DISTRO_NAME：不渲染，直接用 npm run dev:*
  [ -n "${WSL_DISTRO_NAME:-}" ] || return 0
  command -v wslpath >/dev/null 2>&1 || return 0

  local root unc_root distro config_dir pair name script tmp changed=0
  root="$(pwd -P)"
  # wslpath -w：/home/... → \\wsl.localhost\<distro>\home\...；/mnt/c/... → C:\...
  unc_root="$(wslpath -w "$root" | sed 's|/$||')"
  distro="$WSL_DISTRO_NAME"
  config_dir=".idea/runConfigurations"
  mkdir -p "$config_dir"

  # 配置名 | scripts/ide/ 下的脚本名
  local pairs=(
    "dev:mp-weixin|dev_mp_weixin.sh"
    "dev:h5|dev_h5.sh"
    "dev:prod:mp-weixin|dev_prod_mp_weixin.sh"
    "dev:prod:h5|dev_prod_h5.sh"
  )
  for pair in "${pairs[@]}"; do
    name="${pair%%|*}"
    script="${pair##*|}"
    tmp="$(mktemp)"
    cat > "$tmp" <<EOF
<component name="ProjectRunConfigurationManager">
  <configuration default="false" name="$name" type="ShConfigurationType" factoryName="Shell Script">
    <option name="SCRIPT_TEXT" value="" />
    <option name="INDEPENDENT_SCRIPT_PATH" value="true" />
    <option name="SCRIPT_PATH" value="$unc_root\\scripts\\ide\\$script" />
    <option name="SCRIPT_OPTIONS" value="" />
    <option name="INDEPENDENT_SCRIPT_WORKING_DIRECTORY" value="true" />
    <!-- 必须是 Windows 侧真实存在的目录：UNC 路径不能当工作目录 -->
    <option name="SCRIPT_WORKING_DIRECTORY" value="C:/" />
    <option name="INDEPENDENT_INTERPRETER_PATH" value="true" />
    <option name="INTERPRETER_PATH" value="C:/Windows/System32/wsl.exe" />
    <option name="INTERPRETER_OPTIONS" value="-d $distro -e bash" />
    <!-- 终端 runner 会用本地 shell 启动 → 在 WSL 项目里必失败，故走「脚本文件」模式 -->
    <option name="EXECUTE_IN_TERMINAL" value="false" />
    <option name="EXECUTE_SCRIPT_FILE" value="true" />
    <envs />
    <method v="2" />
  </configuration>
</component>
EOF
    if cmp -s "$tmp" "$config_dir/${script%.sh}.xml"; then
      rm -f "$tmp"
    else
      mv "$tmp" "$config_dir/${script%.sh}.xml"
      chmod 644 "$config_dir/${script%.sh}.xml"
      changed=$((changed + 1))
    fi
  done

  if [ "$changed" -gt 0 ]; then
    # 用 printf 而非 echo：路径含反斜杠，zsh 的 echo 会吞掉 \U、\x 等转义
    printf '%s\n' "已更新 WebStorm 运行配置（WSL: $distro，$changed 个文件）：$config_dir/*.xml"
  else
    printf '%s\n' "WebStorm 运行配置已是当前环境（WSL: $distro），未改动"
  fi
}
render_idea_run_configs

# 4. 不做自动构建：
#    构建会留下 dist/build 产物（development 配置），容易被误当发布包上传 ——
#    正是「开发域名发生产」的源头。需要验证请显式运行：
#      npm install && npm run verify:mp-weixin
echo "（未自动构建。验证用：npm install && npm run verify:mp-weixin）"

echo ""
echo "============================================================"
echo "初始化完成：$project_name"
echo ""
echo "⚠️ 接下来必须做的几件事（详见 README）："
echo "  1. npm install"
echo "  2. 填 .env.*.local 的 VITE_API_KEY（向后端线下领取，按 source 区分）"
echo "  3. grep -rn 'REPLACE_' .  --exclude-dir=node_modules"
echo "  4. src/config/app.js：APP_NAME / APP_VERSION / edition（后端 EditionList 已登记的值）"
echo "  5. src/config/demo.js + config/access.js：删掉演示权限点，换成你的真实权限码"
echo "  6. .env.production 的 VITE_DEMO_MODE 必须为 false；发布前跑 npm run check:release"
echo "  7. （仅 WSL）WebStorm 运行配置已渲染到 .idea/runConfigurations；非 WSL 直接用 npm run dev:*"
echo "============================================================"