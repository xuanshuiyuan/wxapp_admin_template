<component name="ProjectRunConfigurationManager">
  <configuration default="false" name="dev:prod:mp-weixin" type="ShConfigurationType" factoryName="Shell Script">
    <option name="SCRIPT_TEXT" value="" />
    <option name="INDEPENDENT_SCRIPT_PATH" value="true" />
    <option name="SCRIPT_PATH" value="__SCRIPT_DIR__\dev_prod_mp_weixin.sh" />
    <option name="SCRIPT_OPTIONS" value="" />
    <option name="INDEPENDENT_SCRIPT_WORKING_DIRECTORY" value="true" />
    <!-- 必须是 Windows 侧真实存在的目录：UNC 路径不能当工作目录 -->
    <option name="SCRIPT_WORKING_DIRECTORY" value="C:/" />
    <option name="INDEPENDENT_INTERPRETER_PATH" value="true" />
    <option name="INTERPRETER_PATH" value="C:/Windows/System32/wsl.exe" />
    <option name="INTERPRETER_OPTIONS" value="-d __DISTRO__ -e bash" />
    <!-- 终端 runner 会用本地 shell 启动 → 在 WSL 项目里必失败，故走「脚本文件」模式 -->
    <option name="EXECUTE_IN_TERMINAL" value="false" />
    <option name="EXECUTE_SCRIPT_FILE" value="true" />
    <envs />
    <method v="2" />
  </configuration>
</component>
