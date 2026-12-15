# 玄鉴仙族

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

以可交互的实时三维场景展示《玄鉴仙族》的道统与神通，让访客目睹神通改变天地的异象。

## Capabilities and Constraints

- 首版首页直接进入水德坎水，提供溪上翁、入坎窞、浩瀚海、长云暗、恨江去、位从险六道神通。
- 六道神通共享山水环境，各有独立演出，支持暂停、重播、返回和触屏操作。
- 现有百科通过「查阅典籍」按需打开，保留其资料与查阅功能。
- 使用现有 React、Vite、Three.js。Sculta 为实体资产建模，GLB 为模型传输格式。
- 月影象征欲念属于艺术演绎，需要与收录记载区分。溪上翁钓起山河属于与位从险的联动。

## Evidence on Hand

`data/道统-神通.json` 收录道统、神通、功法和具体介绍。现有百科位于 `src/AtlasArchive.jsx`。

## Product Principles

- 全屏山水和神通演出主导首页，文字资料由访客主动展开。
- 先完成坎水六法，再考虑其他道统。
- 尊重减少动态效果设置，并提供无法开启三维时的说明与资料入口。
