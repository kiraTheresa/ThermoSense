# 杭州天气与保暖建议的依据

## 3.5°C 是什么水平

2026 年 12 月 15 日 18:00（北京时间），杭州城市参考点 30.27°N、120.16°E，[Open-Meteo 天气模型](https://open-meteo.com/en/docs)给出 2 米气温 3.5°C、相对湿度 89%、10 米风速 3.11 m/s。[当时的响应](hangzhou-forecast.json)保留在本地。以平均辐射温度等于气温为简化假设，UTCI 约 −3°C，采用标准行走与衣着假设。它不能代表宿舍读数、个人体温或被窝温度。

[ERA5-Land 数据入口](https://archive-api.open-meteo.com/v1/archive?latitude=30.27&longitude=120.16&start_date=1991-01-01&end_date=2020-12-31&models=era5_land&timezone=Asia%2FShanghai&hourly=temperature_2m) · [历史数据说明](https://open-meteo.com/en/docs/historical-weather-api)。将 1991–2020 每年 12 月 12 至 18 日的 18 时气温等权平均，[210 个样本](hangzhou-18.csv)得到 7.6976°C。其中 182 个比 3.5°C 高。故该时刻比往年同期低约 4.2°C。七天窗口内的气温有相关性，样本频率不能直接换算成重现期。天气模型与历史再分析也可能存在系统偏差。

杭州更新时按所在小时整点比较。其他九城用次日预报最低温与历年同期日最低温比较。跨年窗口循环，跳过历史闰日，查询 2 月 29 日使用 3 月 1 日窗口。均为城市参考点，个别街区、山地可能不同。数据由 [Open-Meteo](https://open-meteo.com/) 提供并按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 标注，经筛选、聚合、舍入和本地计算。此版本供本地非商业演示。

[杭州网当天报道](https://hznews.hangzhou.com.cn/chengshi/content/2026-12/15/content_9433533.htm)提及的罕见程度对应降水强度。[世界气象组织 12 月 3 日季节展望](https://wmo.int/resources/publication-series/global-seasonal-climate-updates/gscu-d2026-jf2027)确认厄尔尼诺背景。两者均不足以认定杭州这次气温为百年一遇，或将单次降温直接归因于厄尔尼诺。示意插画中的雪不能作为杭州当天天气记录。

## 宿舍保暖

[WHO 住房与健康指南，第 4 章](https://iris.who.int/bitstream/handle/10665/276001/9789241550376-eng.pdf?sequence=1#page=54)提出的 18°C 用于寒冷季节普通人群的住房保暖参考。个人舒适温度可能更高。页面将室温 ≤10°C 作为优先去暖处的产品提醒条件，≥30°C 提醒核对高温，不用这些值诊断个人健康状况。

参考 [CDC 低温防护](https://www.cdc.gov/winter-weather/prevention/index.html) 和 [NHS 失温识别与求助](https://www.nhs.uk/conditions/hypothermia/)。页面中的 120 面向中国大陆用户。建议由场景规则生成，没有持续监测、自动报警或医疗诊断能力。
