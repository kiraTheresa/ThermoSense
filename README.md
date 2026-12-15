# 知温 · ThermoSense

用身边的温度和几个生活条件，判断要不要加衣、避风或换到暖处。全部计算在本地完成，默认数据是可调的示例。没有定位、账号系统、网络请求或后台服务。

## 从这里开始

- **微信**　在这台 Mac 的微信开发者工具项目列表选择 ThermoSense，点击编译。另一台电脑可解压小程序包，导入含 project.config.json 的 mini 目录，选择工具内置「测试号」和「不使用云服务」。首次打开时可先检查源码。无需构建 npm。
- **网页**　双击 [知温.html](知温.html)，手机或电脑浏览器均可使用。移动端下滑后，轻点顶部结果可回到首页。
- **影片**　[55 秒宣传片](知温.mp4) · [画面预览](film/contact.jpg) · [分镜](film/Storyboard.md) · [脚本](film/script.json) · [素材和复现](film/README.md)。

## 三个值得试的场景

| 想知道什么 | 操作 | 示例结果 |
|---|---|---|
| 为什么坐在屋里觉得冷？ | 室内 18°C 示例，点「固定对比」，展开详细参数，把毛衣长裤切到厚冬装 | PMV 从 −1.05 到 −0.42，群体预计不满意率从 28% 到 9% |
| 湿度越高越冷吗？ | 切室外，保留 5°C、10 米风速 3 m/s、辐射温差 0°C。湿度调到 0%，固定对比，再调至 100% | UTCI 从 −3.4°C 到 −0.5°C。本次变化不能推广到其他条件或湿衣情形 |
| 屋里只有 3°C 怎么办？ | 切回室内，恢复示例，再将气温下调到 3°C | 暂停估算，先提示到暖处 |

两种场景分别保留参数。可以拖动滑块粗调，用两侧按钮微调。「回到原值」恢复固定时的数据，「结束对比」保留当前改动，「恢复示例」重置当前场景。重新打开时回到初始示例。

## 原理和验证

[需求与验收标准](docs/PRD.md) · [验证记录及模型限制](docs/验收.md) · [自动测试](docs/test-results.txt)

- 室内采用 [Fanger PMV / PPD 参考实现](https://pythermalcomfort.readthedocs.io/en/stable/_modules/pythermalcomfort/models/pmv_ppd_iso.html)。PMV 没有摄氏度单位。应用假定稳定环境和零外功。衣着与活动是简化选项，相对风速按含身体运动的输入处理。
- 室外采用 [UTCI 六阶近似](https://pythermalcomfort.readthedocs.io/en/stable/_modules/pythermalcomfort/models/utci.html)。使用 10 米风速，按标准活动与衣着假设计算等效温度。两种模式都把平均辐射温度设为气温加所选温差，初始温差为零。水汽分压和模型边界自动检查。数值先判定后舍入。
- 场景名称、建议及衣着选项属于产品设计。它们不能预测某个人的局部手脚感觉或可安全停留的时间。严重不适时及时求助。[低温防护资料](https://www.cdc.gov/winter-weather/prevention/index.html)。
- 数值部分改编自 pythermalcomfort 4.8.1，保留 [MIT 许可](mini/LICENSE.txt)。

## 工程

mini/model.js 和 polynomial.js 负责计算，state.js 负责参数、对比、解释与建议。微信页面位于 mini/pages/home。web 复用模型和样式，tools/build.js 内联所有资源。用 Node 22+ 运行以下命令即可重建。格式化工具为可选开发依赖。

```sh
npm run build
npm test
npm run browser
```

最后一条使用 macOS Swift、AppKit 与临时 WKWebView。微信编译测试默认寻找本机安装的 wcc-exec，其他路径可指定 WX_COMPILER。没有该工具时该条测试会显式跳过。Python 3.12 和 pythermalcomfort==4.8.1 可用 tools/fixtures.py 重算参考向量。运行 python3 tools/package.py 会生成去掉本机 AppID 和私有设置的两个压缩包。
