# 道统与神通模型资产

## 范围与性质

已覆盖当前数据的 **55 道统、248 神通，共 303 个设计条目、606 个高低细节版本**（按 `src/data.js` 排除并古空青宣重复项）。公共查询入口为 `src/models/modelCatalog.js`，各体系定义独立维护。未来新增但未配置的条目返回 `null`，仍可使用旧版回退。

本原型采用原创程序化 Three.js 模型：共享基础几何体与材质工具，但每项采用独立的主体、轮廓、层次和组合，不只是同一形体换色。它们是意象设计原型；目前没有外部美术师手工建模资产。目录中的 `materials`、`motion` 是材质观感与运动设计描述，不是贴图文件或动画片段。

高细节版本增加曲面分段、装饰、符纹与陪衬。低细节版本保留独有构图，并把静态网格按相同材质合并，测试限制每个缩略模型最多 16 个 mesh。外围节点保持静态，中央与展阅模型保留程序动画。静态 GLB 导出保存独立高细节模型的默认姿态、几何与材质，**不烘焙运行时动画**。

入口：默认阴阳星图 → 点道统或神通 → 左下角「展阅法相」，也可从右侧秘卷进入。展阅支持鼠标拖动／触屏旋转、滚轮／双指缩放、方向键转动、复位、暂停与静态 GLB 导出。系统减少动态效果时默认暂停；建筑等静态构图不强加自转。

`src/models/createModel.js` 提供 `createModel(design, { detail: 'high' | 'low' })`、`updateModel(model, seconds)`、`disposeModel(model)`。模型不依赖 DOM 或星图，默认包围盒最长边为 2，资源只在实例内共享。独立展阅复用同一工厂，关闭时释放几何与材质。

## 依据与演绎

- 道统依据：`src/data.js` 的 `daoMetaConfig` 项目概述。神通依据：`data/道统-神通.json` 的本名段落。后者来自项目收录的 Excel，摘录不冒充已核对小说章节的引文。
- 每项提供 `id`、`kind`、`modelKey`、`title`、`motifs`、`materials`、`evidence`、`interpretation`、`motion`。`evidence` 指明出处并保留精确摘录；`interpretation` 标明构图、材质、机制可视化与别称借象。名称和合并词条不能单独证明具体形貌。
- **再圆阙**以盈亏明月、群星、亮白宫阙为本名意象。**昭澈心**本名讲采阴补阳与灵活变化；六向结构借自“天下明”的六合之光，不把后者的帝权控心认定为本名特征。
- 仪对影采用月璃分仪身而非授玄珠丹珠；湖月秋采用青白月湖而非不胜寒桂树灵莲；不紫衣的衣形是演绎，不混同掩弊服紫衣白袍；不二舆采用雪林残楼而非参疑室日晷宫室。君蹈危保留白躯金纹，技术键 `goldenAvatar` 不代表全金外观。
- 新增目录对空介绍与极简介绍标记 `status: 'tentative'`，展阅显示「暂拟意象」。冬雷声、乙木全本名暂无独立形貌，分别以雷池、春芽意象暂拟；玄雷泊、定元春另立条目。制餋宜保留数据本名并注明介绍中的制飬宜异体字。精确摘录在目录初始化时校验，错误不会悄悄变成回退模型。

## 代码切分与扩展

```text
src/models/
  modelCatalog.js          # 聚合与稳定查询接口，不含建模细节
  createModel.js           # 构建、归一化、更新与销毁
  catalogs/
    yinYang.js             # 首批独立设计与依据
    metal.js / wood.js / water.js / fire.js / earth.js
    qi.js / thunder.js / ancient.js / independent.js
    define.js              # 目录校验、来源绑定、稳定 ID 与配方辅助
  builders/yinYang.js      # 首批定制造型；保留原模型键
  components/
    nature.js              # 山、水、云、草木、晶体
    artifacts.js           # 宫阙、器物、冠旒、钟鼓
    beings.js              # 法身、鸟兽、手、骨、鱼
    phenomena.js           # 雷磁、光、剑阵、领域
  core/
    materials.js           # 惰性创建、实例内共享的材质
    workshop.js            # 几何工具与高低细节参数
    workshopParts.js       # 可复用的书、门、法身等复合部件
    recipe.js              # 部件注册与组合配方解释器
    compact.js             # 缩略模型按材质合批
```

### 新增或修改一个模型

1. 在所属 `catalogs/*.js` 的 `defineDao` 中添加神通元组：`[本名, 模型标题, 部件数组, 精确摘录, 推演说明]`。摘录、说明可省略，但有别称借象必须填写说明。模型和原始介绍按本道统与本名绑定，不能靠分类或关键词自动猜造型。
2. 每个部件用 `s(type, material, x, y, scale, options)` 定义；`options.position` 支持完整三维位置，`options.rotation` 用弧度，`options.count` 用于显式数量。同一部件可以复用，但每项应有独立的形态组合和机制表达。
3. 需要新形体时，在对应 `components` 文件实现 `(workshop, parent, material, options)`，通过工具创建并挂到 `parent`；不要读取应用状态、创建渲染器或操作 DOM。新的体系目录只在 `modelCatalog.js` 注册一次，页面调用方无需修改。
4. 材质在 `core/materials.js` 集中配置；不要共享跨实例 GPU 资源。动画写入 workshop 的 `actions`，仅操作自身节点；低细节合批会移除动画。
5. 运行 `npm test`、`npm run build`。测试覆盖完整数据、摘录、部件注册、ID 唯一、几何有限值、归一化、细节差异、缩略绘制预算与资源释放。新数据加入后应同步调整明确数量断言，并检查桌面／移动端和 GLB 回读。

新增条目的 ASCII ID 采用道统稳定 slug 与本名 Unicode 码点编码，避免数组顺序改变、同名神通或拼音重名导致引用漂移。原阴阳 ID 不变。

## 原阴阳模型键参考

| 道统 | 条目 | 模型标题 | modelKey |
| --- | --- | --- | --- |
| 太阴 | 道统 | 月轮玄藏 | `lunarArchive` |
| 太阴 | 结璘章 | 结璘符文玄书 | `lunarBook` |
| 太阴 | 仪对影 | 六轮月璃分仪身 | `moonAvatar` |
| 太阴 | 湖月秋 | 青白丙子月湖 | `autumnLake` |
| 太阴 | 再圆阙 | 盈亏·月阙 | `moonPalace` |
| 少阴 | 道统 | 寒燥双生焰 | `coldFlame` |
| 少阴 | 太冲观 | 香灰退身泥像 | `ashAvatar` |
| 少阴 | 香俱沉 | 寒燥水火盏 | `waterFireVessel` |
| 少阴 | 调杼柚 | 水火记伤神符 | `adaptiveTalisman` |
| 厥阴 | 道统 | 无漏玄阴境 | `hiddenSanctuary` |
| 厥阴 | 不紫衣 | 全阴无漏法衣 | `hiddenRobe` |
| 厥阴 | 不二舆 | 隔世雪林玄境 | `sealedSanctuary` |
| 太阳 | 道统 | 正午天阳轮 | `solarWheel` |
| 太阳 | 分阳钗 | 双阳分光钗 | `splitSunPin` |
| 少阳 | 道统 | 渡阴曦流 | `twilightFlow` |
| 少阳 | 奉东君 | 三阳交织垂光 | `threeSunFlow` |
| 少阳 | 目骋怀 | 双瞳映远神目 | `divineEye` |
| 少阳 | 邪绝求 | 少阳渡阴遁径 | `shadowPassage` |
| 明阳 | 道统 | 明帝朝阙 | `imperialCourt` |
| 明阳 | 昭澈心 | 昭明阴阳光心 | `sixfoldHeart` |
| 明阳 | 谒天门 | 亮白幢幡天门 | `celestialGate` |
| 明阳 | 帝观元 | 玄座重门帝庭 | `imperialThrone` |
| 明阳 | 君蹈危 | 雪白金纹危身 | `goldenAvatar` |
| 明阳 | 赤断镞 | 残兵赤漠落阳 | `desertSunset` |

`getModelDesign(dao, spell = null)` 支持名称字符串或带 `.name` 的对象；省略神通时返回道统设计，未知道统、未知神通或错配归属返回 `null`，供调用方进入旧版回退。检索按本名进行，别称不自动映射。ASCII `id` 全局唯一且区分道统、神通，`modelKey` 用于选择模型构造器。

## 后续正式 GLB 资产路线

1. 按目录的证据与借象标记确认概念稿，再在建模工具中制作精细网格、纹理与高低细节版本；需补考的本名先补资料。
2. 统一尺寸、坐标、原点、材质和节点命名；需要动画时单独制作骨骼或节点动画，并显式导出动画片段，不能把静态导出当作动画交付。
3. 建议未来以 `public/models/<id>/high.glb`、`low.glb` 放置资产，通过独立清单将稳定 `id` 映射到文件、版本和来源。这是后续约定，当前不表示这些文件已存在。
4. 加载正式资产前校验两档轮廓、材质、动画及大小；加载失败保留程序化模型或旧版回退，并记录作者、许可与制作来源。
