#!/bin/zsh
set -u
cd "$(dirname "$0")" || exit 1
zsh Tools/quit.command || exit 1
umask 077
log="$(mktemp "$PWD/F98-check.XXXXXX")" || exit 1
bin="./F98 Studio Mac.app/Contents/MacOS/F98Studio"
{
 echo "F98 Studio 1.6.1 | USB 只读检测"
 echo "macOS $(sw_vers -productVersion) / $(uname -m)"
 if [[ -x "$bin" ]]; then
   "$bin" --self-test
   result=$?
   case "$result" in
     0) echo 'USB 只读检测通过。未验证灯光、校时、改键或屏幕写入。' ;;
     25) echo '未找到唯一的有线设备。请检查数据线、有线模式和连接数量。' ;;
     26) echo 'USB 接口不完整或报告长度不匹配。' ;;
     27) echo '接口访问失败或读取长度异常，请查看上方的状态码。' ;;
     *) echo '程序自检未通过。请保留检查报告。' ;;
   esac
 else
   result=1
   echo '未找到 F98 Studio Mac.app，请先运行 Build.command。'
 fi
 echo "退出码 $result"
} > "$log" 2>&1
cat "$log"
echo "报告已保存在 $log"
exit "$result"
