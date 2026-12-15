import { s } from './define.js';

// 道统依据来自 src/data.js 的 daoMetaConfig；神通依据来自原始 JSON 的本名段落。
// “具体介绍”可能合并下位、古称、别称、替参，借用其形貌必须在 interpretation 中说明。
export const daoDesigns = {
  太阴: {
    id: 'dao-taiyin',
    kind: 'dao',
    modelKey: 'lunarArchive',
    title: '月轮玄藏',
    motifs: ['月轮', '玄书', '道藏'],
    materials: ['银白月轮', '深蓝书封', '玉白书页'],
    evidence:
      'src/data.js · 太阴：“诸阴所宗，月与道藏之象；奔月求金，避劫消灾，化分仪之身行走红尘。”',
    interpretation:
      '以月轮围护玄书，将道藏具象为展开的书卷；构图与材质为艺术演绎，不借用授玄珠的丹珠形貌。',
    motion: '银色轨环带着月珠缓慢运行，玄书与月轮保持静置。',
  },
  少阴: {
    id: 'dao-shaoyin',
    kind: 'dao',
    modelKey: 'coldFlame',
    title: '寒燥双生焰',
    motifs: ['寒焰', '弱水', '水火相和'],
    materials: ['冰蓝焰体', '暗蓝水面', '赤色焰芯'],
    evidence:
      'src/data.js · 少阴：“三阴之一，主寒却有火，主阴却燥；存性保命，驱策水火，孕养弱水。”',
    interpretation: '以冷色焰壳包裹暖芯、水带托举火体表达寒燥相和；焰体造型及配色为演绎。',
    motion: '内外焰带错相轻摆，银轨缓转，水面细纹低幅舒展。',
  },
  厥阴: {
    id: 'dao-jueyin',
    kind: 'dao',
    modelKey: 'hiddenSanctuary',
    title: '无漏玄阴境',
    motifs: ['闭合界壁', '世外仙林', '隔世留白'],
    materials: ['银色界环', '霜白林木', '幽蓝石台'],
    evidence:
      'src/data.js · 厥阴：“三阴之一，避世无漏，平错劣成全阴；展开与世隔绝领域，消解明阳帝权。”',
    interpretation:
      '用闭合界环、庭门和幽静内景表达隔绝；庭门为演绎，仙林取本道不二舆本名段落，不采用参疑室的庭堂日晷。',
    motion: '内景静置，底部水纹低幅舒展，保持隔世之境的安静。',
  },
  太阳: {
    id: 'dao-taiyang',
    kind: 'dao',
    modelKey: 'solarWheel',
    title: '正午天阳轮',
    motifs: ['太阳', '放射日芒', '诸阳景从'],
    materials: ['炽白日核', '赤金轮缘', '淡金光带'],
    evidence: 'src/data.js · 太阳：“日间第一显，诸阳景从。日月交替之际，诸阳道统皆有所应。”',
    interpretation:
      '用居中的日核及朝向日核的光芒表达第一显；轮缘结构为演绎，不增设原文未载的神兽。',
    motion: '日轮与放射日芒缓慢同转，日核保持稳定明亮。',
  },
  少阳: {
    id: 'dao-shaoyang',
    kind: 'dao',
    modelKey: 'twilightFlow',
    title: '渡阴曦流',
    motifs: ['流动曦光', '阴阳交界', '水状遁迹'],
    materials: ['淡金流带', '银灰流带', '暖金光核'],
    evidence: 'src/data.js · 少阳：“阳中生阴，阴消阳长；三阳之一，脱身如水，有变化少阳成阴之妙。”',
    interpretation:
      '将脱身如水与少阳成阴转为金灰相接的流带；曲线与明暗分布为演绎，不指称实体水器。',
    motion: '明暗双带缓慢转向，以角度变化表现阴阳交界。',
  },
  明阳: {
    id: 'dao-mingyang',
    kind: 'dao',
    modelKey: 'imperialCourt',
    title: '明帝朝阙',
    motifs: ['帝庭', '朝列', '中轴天光'],
    materials: ['玄黑殿基', '鎏金柱纹', '亮白天光'],
    evidence:
      'src/data.js · 明阳：“日间第二显，兼具光明、生发与帝威之象；主六合，以君驭臣，制衡厥阴。”',
    interpretation:
      '以对称朝列和高位中轴表现君臣秩序，殿庭借鉴本道帝观元本名玄苑；比例与材质为演绎。',
    motion: '帝座与朝阙静置，以稳定中轴表现秩序，可手动转动察看层次。',
  },
};

export const spellDesigns = {
  太阴: {
    结璘章: {
      id: 'spell-taiyin-jielinzhang',
      kind: 'spell',
      modelKey: 'lunarBook',
      title: '结璘符文玄书',
      motifs: ['玄书', '细密符文', '敛光书页'],
      materials: ['玄蓝书封', '银白符光', '玉质书页'],
      evidence:
        '原始 JSON · 太阴／结璘章：“神通为玄妙无限，细细密密的符文，敛在光彩之间，仿佛蕴含着大道真玑；符文遍布的玄书”',
      interpretation:
        '直接取本名玄书为主体；展开书页、玉质及符纹布局为演绎，抽象符纹不冒充可考经文。',
      motion: '玄书保持展开，两侧符页错相轻浮，静态细纹可近观。',
    },
    仪对影: {
      id: 'spell-taiyin-yiduiying',
      kind: 'spell',
      modelKey: 'moonAvatar',
      title: '六轮月璃分仪身',
      motifs: ['月璃之身', '太阴六轮', '分仪身'],
      materials: ['月璃色法身', '银白轮光', '玉白衣廓'],
      evidence:
        '原始 JSON · 太阴／仪对影：“立刻可以凭【太阴六轮】化出一从头开始修炼的月璃之身-【分仪身】，行走世间，历练红尘”',
      interpretation:
        '以抽象人形和六轮表现本名分仪身，轮的位置为演绎；不将授玄珠的拇指明月、白玉丹珠作为本体。',
      motion: '六枚月轮围绕静置的分仪身缓转。',
    },
    湖月秋: {
      id: 'spell-taiyin-huyueqiu',
      kind: 'spell',
      modelKey: 'autumnLake',
      title: '青白丙子月湖',
      motifs: ['湖月色', '丙子之水', '青白澄波'],
      materials: ['青蓝水面', '银白月光', '藏青湖底'],
      evidence:
        '原始 JSON · 太阴／湖月秋：“太阴玄华，落着丙子之水，为湖月色；其气青白，真元澄澈，善变化”',
      interpretation:
        '以澄澈湖面承接月色，湖盆与波纹为演绎；不采用不胜寒段落中的桂树、藏蓝洁白灵莲。',
      motion: '湖面银色细纹低幅舒展，月轮与倒影相对静置。',
    },
    再圆阙: {
      id: 'spell-taiyin-zaiyuanque',
      kind: 'spell',
      modelKey: 'moonPalace',
      title: '盈亏·月阙',
      motifs: ['盈亏明月', '点点群星', '亮白宫阙'],
      materials: ['亮白宫墙', '银色月光', '淡蓝透明辉光'],
      evidence:
        '原始 JSON · 太阴／再圆阙：“神通为圆缺不定，迷蒙变化的皎洁明月，满天闪烁的群星，照下灼灼辉光；一片片亮白色宫阙”',
      interpretation:
        '取本名盈亏明月、群星与亮白宫阙构成月阙意象；宫阙形制与月轨为艺术推演。',
      motion: '以静置明月、群星与层叠宫阙呈现意象，可转动察看建筑纵深。',
    },
    授玄珠: {
      id: 'spell-taiyin-shouxuanzhu',
      kind: 'spell',
      modelKey: 'moonOrb',
      title: '太阴明月珠',
      motifs: ['拇指明月', '太阴清光', '灵器沉默'],
      materials: ['月白珠体', '冷银辉光', '素白玉光'],
      evidence: '原始 JSON · 太阴／授玄珠：“为拇指大小的，白练练的如同丹药一样的明月，光彩夺目；明亮如月的白玉”',
      interpretation: '以悬空明月与坠落的清光表达本名；珠体与光带比例为演绎。',
      motion: '明月静置，四周清光缓缓流转。',
      recipe: [s('orb', 'moon', 0, 0.15, 0.45), s('halo', 'silver', 0, 0.15, 0.9), s('rays', 'ivory', 0, -0.2, 0.5)],
    },
    不胜寒: {
      id: 'spell-taiyin-bushenghan',
      kind: 'spell',
      modelKey: 'laurelClearing',
      title: '桂影·清光',
      motifs: ['凌厉清光', '桂树幻彩', '灵莲'],
      materials: ['月白银辉', '青玉桂叶', '藏蓝莲瓣'],
      evidence: '原始 JSON · 太阴／不胜寒：“为一片幻彩，隐约可见一株株桂树……藏蓝洁白的灵莲”',
      interpretation: '以桂树与清光灵莲组合本名意象；具体构图与比例为艺术推演。',
      motion: '清光横向铺散，桂叶与莲瓣轻缓摇曳。',
      recipe: [s('tree', 'jade', -0.35, 0, 0.85), s('orb', 'moon', 0.35, 0.35, 0.25), s('ribbons', 'ivory', 0, -0.25, 0.75)],
    },
    惊鹊乡: {
      id: 'spell-taiyin-jingquexiang',
      kind: 'spell',
      modelKey: 'magpieVillage',
      title: '玄乡·惊鹊',
      motifs: ['明月玄乡', '飞鹊羽', '飘散细雪'],
      materials: ['雪白鹊羽', '月白玄乡', '淡蓝细雪'],
      evidence: '原始 JSON · 太阴／惊鹊乡：“雪白的飞鹊，赤足乌目，羽如残月”',
      interpretation: '以一轮玄乡、飞鹊与散雪构成本名意象；鹊形与月乡为演绎。',
      motion: '细雪与鹊羽缓慢飘落，明月静悬。',
      recipe: [s('bird', 'ivory', 0.3, 0.25, 0.7), s('feather', 'moon', -0.3, 0.1, 0.5), s('orb', 'moon', 0, 0.45, 0.3), s('rain', 'moon', 0, -0.35, 0.7)],
    },
  },
  少阴: {
    太冲观: {
      id: 'spell-shaoyin-taichongguan',
      kind: 'spell',
      modelKey: 'ashAvatar',
      title: '香灰退身泥像',
      motifs: ['垮塌雕像', '香灰', '泥胎残躯'],
      materials: ['灰白泥胎', '灰白碎块', '暗金灰粒'],
      evidence:
        '原始 JSON · 少阴／太冲观：“使受攻击的身体部分变得如同一片垮塌的雕像，砸成满天香灰，剩下的残躯则如土石泥胎残留在原地”',
      interpretation:
        '以泥像和外围散灰表现本名保命退身；首版采用残影与碎块并置的定格，灰块尺寸与布局为演绎。',
      motion: '灰块错相上下漂浮，泥像保持在退身定格中。',
    },
    香俱沉: {
      id: 'spell-shaoyin-xiangjuchen',
      kind: 'spell',
      modelKey: 'waterFireVessel',
      title: '寒燥水火盏',
      motifs: ['寒燥相和', '水火', '弱水'],
      materials: ['青银盏体', '冰蓝焰带', '赤色火芯'],
      evidence: '原始 JSON · 少阴／香俱沉：“主寒却有火，主阴却燥。寒燥之和，以火焰成术，驱策水火”',
      interpretation:
        '水火来自本名；承托水火的盏是便于展示的艺术容器，原文未载实体器皿，不凭名称添加香炉设定。',
      motion: '内外焰带轻摆，银色轨环绕盏缓转。',
    },
    调杼柚: {
      id: 'spell-shaoyin-tiaozhuyou',
      kind: 'spell',
      modelKey: 'adaptiveTalisman',
      title: '水火记伤神符',
      motifs: ['神符', '水火记印', '适应屏障'],
      materials: ['素白符面', '青蓝水纹', '赤金火纹'],
      evidence:
        '原始 JSON · 少阴／调杼柚：“被其伤害能以神符记下，过一阵再攻击，不能打破神通则能立刻削干净挡下”',
      interpretation:
        '以神符为本名主体，双侧水火刻痕表示记伤；符的形制、刻痕与屏障均为机制可视化。',
      motion: '神符与水珠静置，侧方火带缓摆，呈现水火记伤的定格。',
    },
  },
  厥阴: {
    不紫衣: {
      id: 'spell-jueyin-buziyi',
      kind: 'spell',
      modelKey: 'hiddenRobe',
      title: '全阴无漏法衣',
      motifs: ['全阴身', '闭合衣廓', '无漏圆满'],
      materials: ['幽蓝衣廓', '暗色内层', '银白边缘'],
      evidence:
        '原始 JSON · 厥阴／不紫衣：“神通掩疏失、平错劣、成无漏、全阴身，与神通圆满意象相合；需最后一道修，修行需避世”',
      interpretation:
        '借本名衣字，将无漏全阴身抽象为闭合法衣；衣形与颜色为演绎，不将掩弊服的紫衣藏白袍认作本名形貌。',
      motion: '法衣低幅转向，银白边界保持闭合与内敛。',
    },
    不二舆: {
      id: 'spell-jueyin-bueryu',
      kind: 'spell',
      modelKey: 'sealedSanctuary',
      title: '隔世雪林玄境',
      motifs: ['玄阴界壁', '倒塌金楼', '白雪仙林'],
      materials: ['霜白林木', '黯金残楼', '银色界环'],
      evidence: '原始 JSON · 厥阴／不二舆：“其中有金楼倒塌之相，万乘不聚之景，清风白雪，世外仙林”',
      interpretation:
        '以残楼、雪林置于闭合领域内，忠于本名隔世之境；不使用参疑室专属的两序堂廉、庭中日晷。',
      motion: '倾斜界环缓转，底部水纹轻动，内景残楼保持静止。',
    },
    掩弊服: {
      id: 'spell-jueyin-yanbifu',
      kind: 'spell',
      modelKey: 'hiddenVioletRobe',
      title: '白袍藏紫衣',
      motifs: ['紫衣白袍', '入世藏色', '朝宗太阴'],
      materials: ['素白袍色', '幽紫内衬', '月白襟线'],
      evidence: '原始 JSON · 厥阴／掩弊服：“紫衣藏于白袍下，入世则修不成不紫衣，道行不够则修成掩弊服；朝宗太阴”',
      interpretation: '以白袍覆紫衣表现藏色入世；衣形与叠层为艺术推演。',
      motion: '衣廓轻缓转动，紫白两层保持内外相叠。',
      recipe: [s('avatar', 'ivory', 0, 0, 0.85), s('veil', 'violet', 0, -0.05, 0.7), s('ribbon', 'moon', 0, 0.3, 0.6)],
    },
    利异臣: {
      id: 'spell-jueyin-liyichen',
      kind: 'spell',
      modelKey: 'fallenCourtier',
      title: '堕魔异臣',
      motifs: ['替参', '魔道', '阴紫残冠'],
      materials: ['幽紫冠冕', '玄黑暗影', '冷银碎光'],
      evidence: '原始 JSON · 厥阴／利异臣：“完全堕入魔道，勉强是不紫衣替参”',
      interpretation: '以残冠黑影表现入魔替参；构图与形体为暂拟推演。',
      motion: '暗影低幅起伏，残冠静置。',
      recipe: [s('crown', 'violet', 0, 0.35, 0.7), s('veil', 'ink', 0, -0.15, 0.75), s('shards', 'silver', 0.35, -0.25, 0.5)],
    },
    参疑室: {
      id: 'spell-jueyin-canyishi',
      kind: 'spell',
      modelKey: 'suspicionHall',
      title: '日晷参疑宫室',
      motifs: ['玄妙宫室', '庭中日晷', '黑暗回廊'],
      materials: ['玄黑宫墙', '冷银日晷', '幽紫暗光'],
      evidence: '原始 JSON · 厥阴／参疑室：“两序堂廉，厢夹皆具，东西楹室，户牖之间立着席位，堂前有庭，正中奉着一尊日晷”',
      interpretation: '以宫室与庭中日晷为本名主体；比例和暗光为演绎。',
      motion: '日晷缓慢转动，宫室暗影明灭。',
      recipe: [s('palace', 'ink', 0, 0.1, 0.85), s('astrolabe', 'silver', 0, -0.2, 0.55), s('veil', 'violet', 0, 0, 0.8)],
    },
  },
  太阳: {
    分阳钗: {
      id: 'spell-taiyang-fenyangchai',
      kind: 'spell',
      modelKey: 'splitSunPin',
      title: '双阳分光钗',
      motifs: ['分化两阳', '双股钗', '锁形光线'],
      materials: ['赤金钗体', '炽白双日', '淡蓝水光'],
      evidence:
        '原始 JSON · 太阳／分阳钗：“太阳天精，勾兑壬辰之水，为分阳钗；可以分化两阳，即为盈昃分蒯；束缚分化，大破神通，锁住形体”',
      interpretation:
        '依本名钗字和分化两阳构成双股日钗，非原文尺寸形制复原；淡蓝水光演绎壬辰之水。',
      motion: '以双阳分立、光线锁形的定格呈现机制，可转动察看钗体。',
    },
    视天统: {
      id: 'spell-taiyang-shitiantong',
      kind: 'spell',
      modelKey: 'sunPinEcho',
      title: '视天·双阳锁形',
      motifs: ['分化两阳', '锁形光线', '太阳天精'],
      materials: ['赤金钗体', '炽白双日', '淡蓝水光'],
      evidence:
        '原始 JSON · 太阳／视天统：“分阳钗/视天统：太阳天精，勾兑壬辰之水，为分阳钗；可以分化两阳，即为盈昃分蒯；束缚分化，大破神通，锁住形体，使遁不成遁，匿不成匿”',
      interpretation:
        '与分阳钗共载同一段描述；以双阳与锁形光线另构独立陈设，不将二者认作不同机制的异名。',
      motion: '双阳缓慢分合，光线维持锁形。',
      recipe: [s('sun', 'sun', -0.35, 0.25, 0.45), s('sun', 'gold', 0.35, 0.25, 0.4), s('rings', 'ivory', 0, -0.2, 0.8)],
    },
  },
  少阳: {
    奉东君: {
      id: 'spell-shaoyang-fengdongjun',
      kind: 'spell',
      modelKey: 'threeSunFlow',
      title: '三阳交织垂光',
      motifs: ['三阳之气', '交织光流', '倾泻浩光'],
      materials: ['金色流光', '暖白光带', '淡赤透明辉光'],
      evidence:
        '原始 JSON · 少阳／奉东君：“神通使手中光彩绽放，三阳之气交织，浩然之光倾泻而下，压制神妙并裹挟带离”',
      interpretation:
        '以三股光带交织并向下汇流表现本名；三色用于辨识气流，不声称原文指定三颗实体太阳。',
      motion: '三股交织光带缓慢同转，向下汇于光核。',
    },
    目骋怀: {
      id: 'spell-shaoyang-muchenghuai',
      kind: 'spell',
      modelKey: 'divineEye',
      title: '双瞳映远神目',
      motifs: ['双目', '瞳中倒影', '远观'],
      materials: ['暖金眼廓', '深青瞳面', '澄白反光'],
      evidence:
        '原始 JSON · 少阳／目骋怀：“神通使双目神光灿灿，瞳孔中倒映所见所闻，能观看极远处的景象，分析灵器经历”',
      interpretation:
        '使用成对抽象眼形与纵深镜环，镜环用于象征瞳中倒影而非重现具体远景；避免将本名双目改称额上第三眼。',
      motion: '双瞳同步缓慢移向左右，纵深镜环保持静置。',
    },
    邪绝求: {
      id: 'spell-shaoyang-xiejueqiu',
      kind: 'spell',
      modelKey: 'shadowPassage',
      title: '少阳渡阴遁径',
      motifs: ['渡阴', '穿梭', '阳光转阴'],
      materials: ['淡金光带', '烟灰透明影层', '青黑路径'],
      evidence:
        '原始 JSON · 少阳／邪绝求：“少阳渡阴行走之法，脱身能力不在牝水之下；有变化少阳成阴的大神妙”',
      interpretation:
        '将行走穿梭具象成明暗相接的通径；路径边界为艺术表达，不声称原文召唤实体门楼。',
      motion: '明暗两道人形前后错相移动，以重影表现渡阴穿梭。',
    },
  },
  明阳: {
    昭澈心: {
      id: 'spell-mingyang-zhaochexin',
      kind: 'spell',
      modelKey: 'sixfoldHeart',
      title: '昭明阴阳光心',
      motifs: ['采阴补阳', '变化光心', '借象六合'],
      materials: ['暖金光核', '银色轨环', '玉白六向符片'],
      evidence:
        '原始 JSON · 明阳／昭澈心本名段：“采阴补阳，昭明仙道，灵活自如，多有变化，不像明阳神妙，难有霸道斩杀之意”',
      interpretation:
        '以银轨环绕暖核表达阴阳相济；光心为心字的抽象化，六向结构明确借用天下明条目的六合之光，不将其帝权控心、金甲召唤移作本名依据。',
      motion: '银轨绕暖核缓转，六向符片保持静置。',
    },
    谒天门: {
      id: 'spell-mingyang-yetianmen',
      kind: 'spell',
      modelKey: 'celestialGate',
      title: '亮白幢幡天门',
      motifs: ['亮白天门', '宝节幢幡', '紫焰天光'],
      materials: ['亮白玉质门体', '金色饰纹', '紫色幢幡'],
      evidence:
        '原始 JSON · 明阳／谒天门：“召唤花纹繁复的亮白色天门，威风凛凛的龙旗鸾辂，色彩斑斓，宝节幢幡飘摇飞动”',
      interpretation:
        '主体取本名亮白天门与幢幡，配两尊缩比仪卫；玉质、幡色和比例为演绎，不混入煌元关的白砖关隘及左右扉题字。',
      motion: '两侧幢幡轻摆，门体与仪卫静置，门内保留柔和天光。',
    },
    帝观元: {
      id: 'spell-mingyang-diguanyuan',
      kind: 'spell',
      modelKey: 'imperialThrone',
      title: '玄座重门帝庭',
      motifs: ['巨大玄座', '漆黑金纹殿门', '重重宫闱'],
      materials: ['玄黑座体', '鎏金门纹', '亮白顶光'],
      evidence:
        '原始 JSON · 明阳／帝观元：“威严狰狞的巨大玄座一寸寸浮现而出”；“一道又一道漆黑金纹的殿门一次又一次打开”',
      interpretation:
        '以本名玄座为视觉中心，柱廊与层阶构成领域切片；缩比和装饰为演绎，不采用长明阶的秩阶铨选或落笔光火作为主体。',
      motion: '玄座、柱廊与殿顶静置，可手动转动察看内外层次。',
    },
    君蹈危: {
      id: 'spell-mingyang-jundaowei',
      kind: 'spell',
      modelKey: 'goldenAvatar',
      title: '雪白金纹危身',
      motifs: ['纯白法身', '金色花纹', '合围破阵'],
      materials: ['雪白法躯', '金色发光纹路', '淡金轨迹'],
      evidence:
        '原始 JSON · 明阳／君蹈危：“神通纯白如雪”；“若受他人围攻，法躯金色花纹明亮，合围的强敌越多，神通加持就越恐怖”',
      interpretation:
        '以白躯金纹忠于本名，外围合围标记为机制示意；goldenAvatar 仅为技术键，不意味着全金躯体或原文未载的金甲。',
      motion: '白躯、金纹与外围锋刃以破围定格呈现，可转动察看法身。',
    },
    赤断镞: {
      id: 'spell-mingyang-chiduanzu',
      kind: 'spell',
      modelKey: 'desertSunset',
      title: '残兵赤漠落阳',
      motifs: ['赤红大漠', '残兵断甲', '黑天残阳'],
      materials: ['赤赭砂面', '黯黑断甲', '血赤残阳'],
      evidence:
        '原始 JSON · 明阳／赤断镞：“唤出旋风滚滚的赤红大漠，大地苍茫，沙声四起，无数残兵断甲伏在大漠上”；“漆黑的天空只有一道巨大的残阳”',
      interpretation:
        '直接取本名赤漠、残兵、黑天残阳构成领域切片，不以箭镞替代全貌。',
      motion: '以残阳、断兵和赤色杀伤光痕的静置切片呈现领域，可转动近观。',
    },
    天下明: {
      id: 'spell-mingyang-tianxiaming',
      kind: 'spell',
      modelKey: 'sixfoldLight',
      title: '六合之光天下明',
      motifs: ['六合之光', '帝座玄光', '金甲仙将'],
      materials: ['鎏金天光', '玄黑暗影', '冷银甲片'],
      evidence: '原始 JSON · 明阳／天下明：“催动则【天下明】加持，凭空孕出一与明阳道行极相关的【六合之光】”',
      interpretation: '取六合之光与玄光冠顶为本名主体；金甲与帝座比例形制为艺术推演。',
      motion: '六道金光缓慢旋转，光冠保持悬顶。',
      recipe: [s('sun', 'sun', 0, 0.35, 0.55), s('crown', 'gold', 0, -0.05, 0.7), s('rays', 'gold', 0, 0.1, 0.85)],
    },
    煌元关: {
      id: 'spell-mingyang-huangyuanguan',
      kind: 'spell',
      modelKey: 'brightPass',
      title: '白砖明煌关隘',
      motifs: ['白色石砖关隘', '昭昭为煌', '明光'],
      materials: ['素白石砖', '鎏金门额', '明白天光'],
      evidence: '原始 JSON · 明阳／煌元关：“城门高耸，门脚刻画诸多纹路……右扉写‘昭昭为煌’，左扉写‘明明成曜’”',
      interpretation: '取白砖关隘和门扉题字构成主体；比例与装饰为演绎。',
      motion: '关隘静置，门内明光缓缓涌出。',
      recipe: [s('gate', 'ivory', 0, 0, 0.8), s('pillars', 'gold', 0, -0.35, 0.7), s('orb', 'sun', 0, 0.15, 0.22)],
    },
    长明阶: {
      id: 'spell-mingyang-changmingjie',
      kind: 'spell',
      modelKey: 'longLightStairs',
      title: '天光长阶',
      motifs: ['天光火焰', '秩阶铨选', '谒见帝王'],
      materials: ['鎏金石阶', '亮白天光', '赤金焰带'],
      evidence: '原始 JSON · 明阳／长明阶：“唤出柔和如絮，如同瀑布的天光；神通闪烁，蔓延出道道天光火焰”',
      interpretation: '以天光长阶与火焰流带表现长明阶意象；阶数与造型为推演。',
      motion: '天光沿阶缓缓流泻，焰带轻摆。',
      recipe: [s('stairs', 'gold', 0, -0.1, 0.85), s('ribbons', 'ivory', 0, 0.25, 0.75), s('flame', 'sun', 0.4, -0.2, 0.4)],
    },
    誓崤身: {
      id: 'spell-mingyang-shixiaoshen',
      kind: 'spell',
      modelKey: 'oathBody',
      title: '煌明誓身',
      motifs: ['明光法身', '行动无踪', '誓身替躯'],
      materials: ['炽白法身', '鎏金誓纹', '灰白誓身'],
      evidence: '原始 JSON · 明阳／誓崤身：“法身有光明磊落之意……失去法躯的部分立刻就有誓身凝聚，代行那部分法躯之能”',
      interpretation: '以明光法身与旁侧誓身表达本名；形象与誓纹为演绎。',
      motion: '誓身微光浮动，主体保持静立。',
      recipe: [s('avatar', 'ivory', 0, 0, 0.85), s('halo', 'gold', 0, 0.3, 0.8), s('avatar', 'silver', 0.55, -0.2, 0.45)],
    },
    顾署舆: {
      id: 'spell-mingyang-gushuyu',
      kind: 'spell',
      modelKey: 'brightEnvoy',
      title: '奉命承阴',
      motifs: ['奉命讨贼', '承阴渡业', '行进如风'],
      materials: ['鎏金印符', '亮白风带', '暗金车舆'],
      evidence: '原始 JSON · 明阳／顾署舆：“只取承阴渡业，行动如风的特性，只得其形，未得其神”',
      interpretation: '以车舆与行风符节表现奉命下位意象；造型为演绎。',
      motion: '风带环绕车舆缓行，符节静悬。',
      recipe: [s('vessel', 'gold', 0, -0.1, 0.7), s('banner', 'ivory', 0.4, 0.25, 0.55), s('ribbon', 'ivory', -0.25, 0, 0.7)],
    },
  },
};
