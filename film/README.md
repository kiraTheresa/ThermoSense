# 影片工程与素材清单

[脚本](script.json)每行依次为起止秒数、旁白和屏幕字幕。[分镜](Storyboard.md)按两小节一个段落组织。[字幕](知温.srt)也已烧录到影片。时间轴、转场、触点、曲线与镜头运动见 render.py。

| 文件 | 来源与用途 |
|---|---|
| mini/art/*.jpg | tools/art.py 原创生成的冷、中性、暖三组山景 |
| assets/mobile、layers、clothing、outdoor、coldroom.png | 本地 WebKit 在知温网页上进行交互后生成，采用 390 像素视口。画面为同逻辑网页的实际截图，不是微信真机录屏 |
| assets/rh0.png 至 rh40.png | 每次调整湿度后从页面重新取图，共 41 个状态。触点为后期绘制 |
| samples.json | mini/model.js 在 5°C、3 m/s、辐射温差 0°C、整数湿度 0 到 100 下的 101 个 UTCI 输出 |
| sound/00.wav 至 10.wav | macOS Tingting 合成中文旁白。voice.py 读取脚本并调用 say |
| mix.wav | mix.py 从音符合成的原创 96 BPM 乐曲、触点声、环境声与旁白混音 |
| 字体 | 本机苹方简体与 Helvetica Neue，不分发字体文件 |
| contact.jpg、verification.jpg | 渲染前分镜检查和从 MP4 解码的抽帧检查 |

项目根目录执行。已有图片和音频时可直接执行最后两条。依赖 macOS、Python 3.12、Pillow、NumPy 和包含 libx264 的 FFmpeg。界面重新采集还需 Node、Swift 与 WebKit。苹方路径不同可用 CN_FONT 指定 PingFang.ttc。

```sh
python3 tools/art.py
npm run build
npm run browser
swift tools/Preview.swift --film
node -e "const m=require('./mini/model');require('fs').writeFileSync('film/samples.json',JSON.stringify(Array.from({length:101},(_,h)=>m({out:true,t:5,d:0,h,v:3}).value)))"
python3 film/voice.py
python3 film/mix.py
python3 film/render.py proof
python3 film/render.py
```

重新渲染将覆盖项目根目录下的知温.mp4。没有使用在线生成服务或外部音乐。
