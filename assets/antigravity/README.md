# 首页底图素材 · Google Antigravity "Ambient light"

来源：https://antigravity.google/ （2026-12-27 取自官网线上样式与素材）

官网首页底图由三层组成，本目录保存了对应的原始素材，`assets/site.css` 里的
`body` / `body::before` 按官网同样的参数还原：

| 文件 | 用途 | 官网原始地址 |
| --- | --- | --- |
| `ambient-1-light-16x9-2560.avif` | 桌面端底图（首选，AVIF） | `/assets/brand/gradients/ambient-1-light-16x9-2560.avif` |
| `ambient-1-light-16x9-2560.webp` | 桌面端底图（回退，WebP） | `/assets/brand/gradients/ambient-1-light-16x9-2560.webp` |
| `ambient-1-light-4x5-1080.avif` | 竖屏手机底图（首选，AVIF） | `/assets/brand/gradients/ambient-1-light-4x5-1080.avif` |
| `ambient-1-light-4x5-1080.webp` | 竖屏手机底图（回退，WebP） | `/assets/brand/gradients/ambient-1-light-4x5-1080.webp` |
| `grain.svg` | 160×160 细颗粒噪点平铺图（官网内联在 CSS 里的同一段 SVG） | 官网 `body::before` 的 `background-image` 第一层 |

官网参数（与本项目 `site.css` 保持一致）：

- 画布底色：`#ebf6ff`（官网 `--agy-canvas-base` = 30% `#bbe2ff` + 70% `#fff`）
- 底图层：`position: fixed; inset: 0; height: 100lvh; z-index: -1; opacity: .6`
- 背景：噪点 `160px 160px` 平铺 + 底图 `cover`、`top` 定位、不平铺
- 竖屏且宽度 ≤ 768px 时：底图换成 `4x5-1080` 竖版
