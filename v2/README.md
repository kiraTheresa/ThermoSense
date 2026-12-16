# 知温 · 杭州 / 第二版

[体验网页](知温·杭州.html) · [观看短片](知温·杭州.mp4) · [模型与数据来源](docs/Sources.md) · [脚本](film/script.json) · [分镜](film/Storyboard.md) · [成片抽帧](film/final.jpg)

## 体验路径

- 主屏直接选「准备睡觉 → 背下发凉 → 还是冷」。第一次建议在床单下铺干毯，第二次检查床垫、与冷墙的距离。多次仍冷会建议找人陪同到暖处。
- 点「补充室温」，用读数 21°C 分别体验「我觉得还好」和「脚一直凉」。在睡觉和桌前共享室温，选择的感受分别保留到页面关闭。没有温度计也能用。没有接入室内传感器。
- 点「出门在外」看杭州天气和往年参照。默认展示带日期的离线示例。点「更新天气」才会请求 Open-Meteo，仅用预设城市坐标，不读取定位、不传室温或主观感受。点击城市名切换 10 个城市。失败时保留原时间和数据，查阅当地最新预报。
- 「体感计算器」保留原版功能。小程序在本机微信开发者工具选择 ThermoSense 重新编译。压缩包解压后导入 mini，选择内置测试号和不使用云服务。未上线。

## 验收

- [14 项测试](docs/tests.txt)含原有 320 组参考数据对照、新版分支、切换、过期响应和实际 WXML 编译产物事件测试。
- [WebKit](docs/web.log)覆盖 320、390、820、1280 像素及内嵌计算器。[联网测试记录](docs/live.log)来自单文件页面点击更新，不是微信真机。
- 微信模拟器中已看到新版首页，点「背下发凉」出现「给身下多铺一层」，当时控制台 0 错误。之后自动化会话中断。未确认微信联网更新和最终滚动修正的真机表现。微信请求可能受合法域名限制，保留现有安全设置，离线体验不依赖网络。
- [影片检查](docs/media.log)包含音视频参数和响度。全片解码、11 段分镜抽查与部分旁白抽听已完成。影片采用实际网页操作截图，室内 3°C 是假设条件。
- 未做用户研究。核心待验证问题是仅凭个人感受给出的第一步建议是否真的有帮助。

## 素材和复现

assets/night.png、desk.png、walk.png 为本次用 OpenAI 图像生成工具制作的冬日情境插画。mini/art 中同名 JPEG 为程序资源。assets 其余 PNG 为 macOS WebKit 实际渲染的产品界面。film/render.py 负责排版、图表、触点与转场，字体为本机苹方及 Helvetica Neue。film/voice.py 用 macOS Tingting 合成普通话，film/mix.py 合成原创配乐并混入旁白。film/sound 为分轨，mix.wav 为母带，知温.srt 为字幕。字体不随包分发。

从项目根目录执行。已附生成好的数据、截图、音频，无需重抓天气。重建需要 Node、macOS Swift、Python 3.12、Pillow、NumPy 和 FFmpeg。可通过 CN_FONT 指定 PingFang.ttc。

```sh
npm test
node v2/tools/build.js
swift v2/tools/Preview.swift
swift v2/tools/Weather.swift
python3 v2/film/voice.py
python3 v2/film/mix.py
python3 v2/film/render.py proof
python3 v2/film/render.py
python3 v2/tools/package.py
```

页面使用 mini/guide.js 和 mini/pages/guide 的微信模板，构建工具转换当前模板支持的标签子集并内联旧版知温.html。历史数据重建可用 v2/tools/hourly.py 加来源页所列 JSON 文件，v2/tools/climate.py 加一个缓存目录。重抓将改变示例日期及预报，原影片和固定日期测试应使用随附快照。
