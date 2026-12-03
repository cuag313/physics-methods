# 高中物理解题方法与技巧

交互式高中物理解题方法网站：例题含题图、书面解析（解…答…）、GeoGebra 解题演示与语音讲解。

## 本地预览

```powershell
cd site
python -m http.server 8765
```

浏览器打开 `http://127.0.0.1:8765/`。

## 结构

- `site/` — 站点根目录（HTML / CSS / JS / 图片 / 音频）
- `site/ch01` … `site/ch13` — 各章例题与练习
- `site/js/ggb-common.js` — GeoGebra 交互卡公共逻辑
- `site/js/ex*.js` — 各例题的 GeoGebra 构造与讲解
