# F98 Studio Mac

为 **狼蛛 AULA F98Pro V3** 制作的非官方 macOS 配置工具。在交互式键盘上修改按键、绘制 RGB 灯效，或为 240 × 135 的 TFT 小屏制作动画。

An unofficial macOS configurator for the AULA F98Pro V3. Built with AppKit, WebKit and IOKit. Supports Apple silicon Macs running macOS 14 or later.

> **使用前请注意**　部分功能会写入键盘存储。程序无法完整读回原有键位、宏或小屏动画。请先保留备份，避免与其他驱动同时写入。如果只想看界面，可以先使用离线编辑器。

<p align="center">
  <img src="GIF/08-bot.gif" alt="表情机器人" width="28%">
  <img src="GIF/05-cat.gif" alt="敲键盘的橘猫" width="28%">
  <img src="GIF/01-road.gif" alt="落日飞车" width="28%">
</p>

## 快速开始

安装 Xcode Command Line Tools 后，在终端执行以下命令。

```sh
git clone https://github.com/Lu0122/F98-Studio-Mac.git
cd F98-Studio-Mac
zsh Build.command
```

脚本会生成并打开 `F98 Studio Mac.app`，采用本机临时签名。构建过程不需要管理员权限。重新构建前请保存未导出的内容，脚本会请求该项目目录内正在运行的旧版本退出。

如果只想离线编辑，运行以下命令。浏览器版不访问键盘。

```sh
python3 Source/bundle.py
open Offline.html
```

连接时请使用 USB 数据线，将键盘切到有线模式。在「连接与设置」中点击「检查连接」可以进行只读检测。

## 可以做什么

| 页面 | 用法 |
| --- | --- |
| 按键映射与宏 | 编辑普通层和 Fn 层，编排键鼠动作、间隔和循环次数。可选用 macOS 单键映射或导出 Karabiner 规则。 |
| 内置灯效 | 选择背光模式、亮度、颜色和方向。默认自动写入，需要先预览时取消「自动写入」。 |
| 固定图案 | 选择爱心、小猫等 12 种图案，支持分组上色、手绘、平移、叠加和撤销。各配置自动保存草稿，可单独恢复上次手动保存的图案。 |
| 实时灯效 | 实时灯效和屏光联动的参数自动保存到当前 Mac 配置。直接点击效果与配色按钮，或让按键跟随动态效果、音量或屏幕颜色。系统声音支持 18 段 FFT，勾选「后台律动」可关闭窗口，通过菜单栏 F98 ♫ 停止。开启后台后切换页面可继续运行，切换到其他灯效时停止。进入音乐页会自动启动系统音频分析和键盘同步。 |
| 键盘小屏 | 内置 19 款 GIF，支持导入 GIF、PNG 或 JPG，逐帧调整、绘图、加文字、导出 GIF。USB 上传会替换键盘原动画，传输完成前不要拔线或退出。 |
| 实时仪表 | 在 Mac 上查看 CPU、内存和时间，可以制作小屏静态快照。不会循环写入小屏存储。 |

## 功能边界

- 在 F98Pro V3 有线设备上验证过连接检测、临时逐键灯效、常亮背光、保存自定义配色和动图传输。没有验证全部硬件版本。
- **实验功能**包括板载改键、宏、响应时间、锁键和休眠参数。相关写入使用模拟设备测试。写入键位会替换两层键表，配置含宏时也会替换宏表。
- 2.4G 接收器支持仍在测试，蓝牙仅用于日常输入。请勿仅凭 USB 编号将其他型号视为兼容设备。
- 小屏最多 141 帧。上传前确认是匹配机型，勿用动画上传接口模拟实时刷新。本项目不提供固件刷写。
- 「保存到 Mac」只保存本地草稿。USB 连接时选择图案、编辑键帽或进入实时灯效页即可临时试灯。浏览其他菜单时继续显示，点「停止试灯」、切换配置、启用其他灯效或退出应用会结束试灯。最小化或关闭窗口可继续显示，从菜单栏「F98 灯光」可停止。屏光联动点「开始联动」即可取色并同步。「保存到键盘」会覆盖板载配色。
- 电脑端高级动作可配合 [Karabiner-Elements](https://karabiner-elements.pqrs.org/) 使用。启用前先检查规则中的应用路径、网址、文字和系统操作。不要导入或运行来源不明的规则。

## 隐私与权限

设备检测不需要录制按键。宏录制限于应用内录制按钮聚焦期间。音乐律动使用仅系统录音权限（macOS 14.2+），屏光联动单独使用录屏权限，由用户手动开启，不使用麦克风。配置文件可能包含个人文字、路径和宏内容，请勿将其提交到仓库或粘贴到公开 Issue。

## 开发与测试

`Source/` 包含原生程序、设备通信代码和离线界面。`Source/bundle.py` 负责打包。GIF 编解码库已随源码提供，普通构建无需 Node.js。

```sh
# 只构建，不打开应用
zsh Build.command --no-open

# 原生界面及 USB 只读检测，未连接设备时会报告检测未通过
zsh Check.command

# 在安装了 Python Playwright 和 WebKit 的环境中跑界面和模拟测试
python3 -m venv .venv
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install webkit
PYTHON="$PWD/.venv/bin/python" zsh Tests/verify.command
```

完整测试的最后一步是有线设备只读检测。没有设备时可以先完成构建，再单独运行 `Tests/` 里的 Python 测试。提交反馈时请注明键盘完整型号、连接方式、macOS 版本、复现步骤和期望结果，先移除用户名和设备序列号。

## 参考与致谢

感谢 [F98 Pro 协议研究](https://github.com/zjncn/aula-keyboard-tool)、[F108 Pro 工具](https://github.com/parsiya/f108-pro)、[实时灯效参考](https://github.com/Punkster81/AULA-F108-Driver)、[无线通信参考](https://github.com/thibaultmiclo/aula-driver) 和 [AULA GIF Uploader for Mac](https://github.com/stimong/aula-gif-uploader-for-mac)。不同型号的协议可能存在差异。

本项目采用 [MIT License](LICENSE)。

第三方组件 [gifuct-js](Licenses/gifuct-js.txt)、[js-binary-schema-parser](Licenses/js-binary-schema-parser.txt) 和 [gifenc](Licenses/gifenc.txt) 保留各自许可。AULA 及狼蛛商标归其各自权利人所有。本项目独立开发，未获厂商背书，不包含官方驱动安装包、图标或固件。
