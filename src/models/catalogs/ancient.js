import { defineDao, s } from './define.js';

export default [
  defineDao(
    '鸺葵',
    'xiukui',
    '枭影·幽风',
    [s('owl', 'ink'), s('vortex', 'violet')],
    [
      [
        '枭逐狸',
        '留影·遁匿',
        [
          s('avatar', 'violet', -0.35, 0, 0.7),
          s('avatar', 'ink', 0.35, 0.1, 0.7),
          s('feather', 'silver', 0, 0.5, 0.4),
        ],
        '留下能够运转法力的分身',
      ],
      [
        '飓鬼阴',
        '鬼尸·狂风',
        [s('mask', 'ink'), s('vortex', 'violet'), s('bones', 'silver', 0, -0.5, 0.6)],
        '喜狂风黑暗',
      ],
    ]
  ),
  defineDao(
    '上巫',
    'shangwu',
    '古傩·幽祀',
    [s('mask', 'sand'), s('horns', 'darkGold')],
    [
      [
        '槐荫鬼',
        '清明·鬼目',
        [s('mask', 'ink'), s('eye', 'jade', 0, 0.1, 0.65)],
        '眼中天地上下清明',
      ],
      ['应帝王', '巫王·玄座', [s('throne', 'darkGold'), s('mask', 'sand', 0, 0.2, 0.5)]],
      [
        '饮民血',
        '深红·巫光',
        [s('vessel', 'ink'), s('ribbon', 'fire'), s('dew', 'fire', 0, 0.55, 0.3)],
        '深红色的玄妙法光',
      ],
      ['勿查我', '绝算·隐形', [s('mask', 'ink'), s('veil', 'violet')], '隔绝术算，逃避推算'],
      ['地巫祝', '地祀·祝简', [s('altar', 'sand'), s('tablet', 'darkGold', 0, 0.4, 0.6)]],
      [
        '糜妨世',
        '糜妨·槐荫',
        [s('mask','sand',0,0.1,0.65), s('tree','jade',0,-0.35,0.65)],
      ],
    ]
  ),
  defineDao(
    '玉真',
    'yuzhen',
    '白玉·真幻',
    [s('mirror', 'jade'), s('ribbons', 'ivory')],
    [
      [
        '玉中人',
        '白羽·玉衣',
        [s('avatar', 'jade'), s('wings', 'ivory'), s('ribbons', 'moon', 0, -0.2, 0.75)],
        '线条优美的洁白羽衣',
      ],
      [
        '青玉崖',
        '玉崖·绝路',
        [s('gorge', 'jade'), s('bridge', 'ivory', 0, 0.3, 0.8), s('dew', 'moon', 0.5, 0.5, 0.25)],
        '如同狭窄的危崖',
      ],
      [
        '道合真',
        '白辉·合艺',
        [s('orb', 'moon', 0, 0, 0.3), s('tools', 'jade')],
        '对符箓丹器，剑刀器艺皆有裨益',
      ],
      [
        '间道锦',
        '白锦·遮天',
        [s('ribbons', 'ivory'), s('avatar', 'jade', 0, 0, 0.55)],
        '细细密密的白锦，飘散如絮',
      ],
      ['白玉盘', '皎皎·玉盘', [s('mirror', 'ivory'), s('halo', 'silver')], '皎皎发亮的夺目玉盘'],
      [
        '玉庭将',
        '玉庭·将身',
        [s('avatar','jade',0,0,0.8), s('sword','silver',0.3,0.2,0.55)],
      ],
      [
        '庭中卫',
        '庭中·宿卫',
        [s('gate','jade',0,0.15,0.7), s('armor','ivory',0,-0.3,0.6)],
      ],
    ]
  ),
  defineDao(
    '衡祝',
    'hengzhu',
    '赤殿·玄虎',
    [s('tiger', 'ink'), s('palace', 'fire', 0, -0.3, 0.65)],
    [
      [
        '殿阳虎',
        '血目·破笼',
        [s('tiger', 'ink'), s('rays', 'fire', 0, 0.25, 0.65)],
        '双目化为血红色',
      ],
      ['斛量灾', '斛量·祸灾', [s('vessel', 'darkGold'), s('balance', 'fire', 0, 0.4, 0.6)]],
      [
        '满垠㷐',
        '幽域·血火',
        [s('flame', 'fire'), s('canopy', 'ink'), s('pool', 'fire', 0, -0.4, 0.75)],
        '幽暗血火之域',
      ],
    ]
  ),
  defineDao(
    '全丹',
    'quandan',
    '铅汞·孕器',
    [s('vessel', 'silver'), s('tools', 'gold', 0, 0.35, 0.75)],
    [
      [
        '浥铅华',
        '望气·眉心赤团',
        [s('mask', 'silver'), s('orb', 'fire', 0, 0.35, 0.17)],
        '望气见眉心赤团',
      ],
      [
        '制餋宜',
        '银汞·拟器',
        [
          s('sword', 'gold', -0.35, 0, 0.75),
          s('sword', 'silver', 0.35, 0, 0.75),
          s('ribbon', 'silver'),
        ],
        '泛着银光的复制品',
        '沿用数据中的本名制餋宜；介绍写作制飬宜，保留异体字差异。两剑为拟造机制示意，不借秘白汞藏匿形貌。',
      ],
      [
        '候神殊',
        '铅汞·神尸',
        [
          s('avatar', 'silver'),
          s('bones', 'ivory', 0, -0.6, 0.65),
          s('vessel', 'gold', 0.6, -0.25, 0.4),
        ],
        '生出一铅汞之身，称为【神尸】',
      ],
      [
        '金书序',
        '金书·变资',
        [s('book', 'gold'), s('crystals', 'silver', 0, 0.1, 0.65)],
        '能变化资粮',
      ],
      [
        '秘白汞',
        '秘白·银汞',
        [s('orb','silver',0,0.15,0.5), s('veil','ivory',0,-0.2,0.75)],
      ],
    ]
  ),
  defineDao(
    '执悖',
    'zhibei',
    '交分·孛星',
    [s('comet', 'gold'), s('rift', 'ink')],
    [
      [
        '形渡阡',
        '幻身·独行',
        [
          s('avatar', 'ivory', -0.35, 0, 0.7),
          s('avatar', 'silver', 0.35, 0.1, 0.7),
          s('bridge', 'ink', 0, -0.6, 0.8),
        ],
        '有固定修为，灵识自如的幻身',
      ],
      [
        '相离绝',
        '阴阳·离分',
        [s('orb', 'moon', -0.4, 0.1, 0.35), s('orb', 'ink', 0.4, -0.1, 0.35), s('rift', 'gold')],
        '主阴阳交分',
      ],
      [
        '僭劻勷',
        '王威·断界',
        [s('crown', 'gold', 0, 0.45, 0.6), s('rift', 'ivory'), s('grid', 'ink', 0, -0.25, 0.75)],
        '条条带带的断裂景象',
      ],
      [
        '孛杀星',
        '孛杀·杀星',
        [s('comet','gold',0,0.15,0.85), s('stars','silver',0.25,-0.15,0.55)],
      ],
    ]
  ),
  defineDao(
    '司天',
    'sitian',
    '璇玑·天司雷邸',
    [s('astrolabe', 'silver'), s('palace', 'gold', 0, -0.4, 0.45)],
    [
      ['听醒辰', '百里·听星', [s('bell', 'silver'), s('stars', 'gold')], '能查言语听诸事'],
      [
        '神布序',
        '星序·雷邸',
        [
          s('astrolabe', 'silver'),
          s('palace', 'gold', 0, -0.25, 0.5),
          s('bolt', 'violet', 0, 0.25, 0.35),
        ],
        '天司雷邸',
      ],
      [
        '斗衡玄',
        '斗衡·阵旗',
        [
          s('balance', 'silver'),
          s('banner', 'gold', -0.6, -0.15, 0.5),
          s('banner', 'gold', 0.6, -0.15, 0.5),
        ],
        '算位布势，定移变灵',
      ],
      [
        '居南衡',
        '居南·衡位',
        [s('balance','silver',0,0.1,0.7), s('banner','gold',0.35,-0.2,0.5)],
      ],
      [
        '推曼衍',
        '推曼·衍算',
        [s('astrolabe','gold',0,0.15,0.75), s('grid','silver',0.2,-0.25,0.55)],
      ],
      [
        '监神律',
        '监神·律令',
        [s('tablet','gold',0,0.05,0.7), s('eye','silver',0.25,-0.15,0.4)],
      ],
    ]
  ),
  defineDao(
    '都卫',
    'duwei',
    '悬山·异水',
    [s('mountain', 'sand'), s('wings', 'ivory'), s('wave', 'violet', 0, -0.5, 0.7)],
    [
      [
        '降魂闻',
        '黑纱·魂啸',
        [s('avatar', 'ink'), s('veil', 'violet'), s('rings', 'silver', 0, 0.2, 0.55)],
        '黑光，如纱如雾',
      ],
      [
        '东羽山',
        '鸟翅·悬山',
        [s('mountain', 'sand'), s('wings', 'ivory'), s('cloud', 'moon', 0, -0.55, 0.7)],
        '插鸟翅托为悬空山',
      ],
      [
        '西天塬',
        '绝地·青雪风',
        [s('terraces', 'sand'), s('ribbon', 'jade'), s('rain', 'moon', 0, 0.15, 0.8)],
        '带着落雪的浅青色无穷大风',
      ],
      [
        '南惆水',
        '人首·紫鳞鱼',
        [
          s('fish', 'violet'),
          s('mask', 'ivory', 0.4, 0.15, 0.45),
          s('wave', 'violet', 0, -0.5, 0.7),
        ],
        '头戴白骨人首',
      ],
      ['北漠庭', '北漠·幽庭', [s('palace', 'ink'), s('terraces', 'sand', 0, -0.5, 0.8)]],
    ]
  ),
];
