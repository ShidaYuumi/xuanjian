---
name: 玄鉴仙族 · 坎水六法
description: 月色山水铺满首页，六道神通以竖排题字落在水面。
colors:
  water-ink: "#081923"
  water-paper: "#e9e8d8"
  water-gold: "#d7c28f"
  spell-highlight: "#ffdfaa"
  reading: "#0b2029"
typography:
  display:
    fontFamily: "Kanshui Brush, Ma Shan Zheng, serif"
    fontSize: "clamp(3.7rem, 5.4vw, 5.5rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0.22em"
  headline:
    fontFamily: "Kanshui Brush, serif"
    fontSize: "clamp(2.4rem, 4vw, 4.4rem)"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.17em"
  title:
    fontFamily: "Kanshui Brush, Ma Shan Zheng, serif"
    fontSize: "clamp(1.55rem, min(2.3vw, 3.45vh), 2.4rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.18em"
  body:
    fontFamily: "Noto Serif SC, Songti SC, serif"
    fontSize: "0.84rem"
    lineHeight: 2
  label:
    fontFamily: "Noto Serif SC, Songti SC, serif"
    fontSize: "0.73rem"
rounded:
  round: "50%"
spacing:
  reading: "30px"
  reading-compact: "22px"
components:
  archive-button:
    textColor: "{colors.water-paper}"
    padding: "0 3px"
  spell:
    typography: "{typography.title}"
    textColor: "#e1e9df"
  spell-hover:
    textColor: "{colors.spell-highlight}"
  spell-switch:
    textColor: "#c0d0d0"
  spell-switch-current:
    textColor: "#f1dba5"
  playback-button:
    typography: "{typography.label}"
    textColor: "#ccdbd3"
    padding: "0 2px"
  reading-dialog:
    backgroundColor: "{colors.reading}"
    textColor: "#e1e2d3"
    padding: "{spacing.reading}"
---

# Design System: 玄鉴仙族 · 坎水六法

## Overview

**Creative North Star: "月色山水"**

坎水首页是一幅会随神通变化的峡江夜景。两岸石壁夹出一线远山，月光沿江心落到水面，孤舟的一点灯火标出远近。

题字靠岸，六法落在近处的倒影上。选中一法后，名字移到左侧，江心留给异象。读者打开「神通记载」才看到长文。

**Key Characteristics:**
- 墨青山水，月白题字，古金点光。
- 书法竖排，六法并列，水纹标出落点。
- 演出控件沿画面边缘排布。

## Colors

### Primary

古金点亮「查阅典籍」的书卷图标。六法悬停或获得键盘焦点时，法名转为暖金，图符与涟漪一起变亮。

### Neutral

墨青铺底，纸白用于题字和主文字，青灰用于次要说明。记载窗用稍亮的深青衬托长文。

**The 金色点光 Rule.** 用金色小圆点标出当前神通，让它与舟灯、金丝相呼应。

## Typography

本地字体 Kanshui Brush 使用马善政书法，「窞」字由霞鹜文楷补齐。「坎水」、演出法名、六法入口依次缩小，均自上而下书写。六法按收录顺序自左向右排列。记载窗标题改为横排（2rem）。短句、操作和正文用 Noto Serif SC，回退到 Songti SC 与通用衬线体。

## Layout

- **常规屏**　场景占满视口（100dvh，最小高度 560px）。顶部两端放品牌和典籍入口。题字从左侧 9%、顶部 26% 起排。六法距两侧各 12%、距底部 15%，水纹对齐。
- **窄屏**　宽度不超过 768px 时，隐藏顶部道统位置和题字旁的印章。六法在两侧各留 5%，等分一行。演出切换栏从右侧移到底部。
- **短屏**　高度不超过 700px 时缩小题字与间距。横屏高度不超过 560px 时，最小高度降至 310px，收起图符、类别与操作提示，演出切换栏回到右侧。

## Elevation & Depth

山雾拉开远近，画面上下的渐暗层衬出文字。按钮直接叠在场景上，深色文字阴影压住水面反光。打开记载时，背景压暗并模糊（6px），窗体投下柔影（`0 20px 80px #0007`）。

## Shapes

「玄」字印、类别签和记载窗都用直角细框（1px）。水面涟漪呈扁椭圆，当前神通用圆点（4px）。操作图标用圆头细线勾勒。

## Components

- **六法入口**　图符、竖排法名、类别签和三圈涟漪自上而下排列。入口依次显现，间隔 65ms。键盘焦点另有外移 5px 的浅金细框。
- **演出**　左侧保留返回入口和法名，左下显示阶段、诗句与进度线。起势后第 2 秒显化，第 6 秒进入余韵，第 8 秒进度走满。底部可查记载、重播或暂停。开启减少动态效果时默认暂停，选法直接显示余韵。
- **神通记载**　居中显示，最宽 560px，最高 80svh，长文在窗内滚动。「收录记载」与「本次观想」分节，有功法时在两者之间列出。底部通往现有典籍，关闭后焦点回到原控件。
- **三维不可用**　墨青底上显示说明和「重新入境」，顶部保留「查阅典籍」。

## Do's and Don'ts

### Do:
- **Do** 让六个法名在手机上同时可见。
- **Do** 用「本次观想」标明月影与金色欲念的艺术演绎。

### Don't:
- **Don't** 给每道神通加一块遮住倒影的底板。
- **Don't** 让长篇记载常驻江心。
