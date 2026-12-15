import { defineDao, s } from './define.js';

export default [
  defineDao(
    '艮土',
    'gentu',
    '群山·地脉',
    [s('mountains', 'sand'), s('roots', 'gold', 0, -0.5, 0.8)],
    [
      [
        '愚赶山',
        '搬山·移岭',
        [s('mountain', 'sand', 0, 0.3, 0.9), s('hand', 'gold', 0, -0.4, 0.6)],
        '神通能搬山，勘测地脉',
      ],
      [
        '正源谷',
        '灵根·叠山',
        [s('gorge', 'sand'), s('roots', 'gold', 0, -0.4, 0.7), s('sprout', 'jade', 0, -0.3, 0.4)],
        '知晓灵根位置',
      ],
    ]
  ),
  defineDao(
    '戊土',
    'wutu',
    '中央·无漏庇护',
    [s('shield', 'gold'), s('mountain', 'sand', 0, -0.5, 0.6)],
    [
      [
        '受抚顶',
        '彩光·坠地',
        [
          s('hand', 'gold', 0, 0.45, 0.65, { rotation: [0, 0, Math.PI] }),
          s('avatar', 'ivory', 0, -0.3, 0.55),
          s('rays', 'sun', 0, 0.4, 0.5),
        ],
        '受击坠地，附带剧痛',
      ],
      [
        '仙无漏',
        '白辉·庇众',
        [
          s('canopy', 'gold'),
          s('orb', 'moon', 0, 0.5, 0.3),
          s('avatar', 'ivory', -0.3, -0.35, 0.4),
          s('avatar', 'jade', 0.3, -0.35, 0.4),
        ],
        '庇护众生，增强威能',
      ],
      ['戊心岩', '戊心·岩核', [s('mountain', 'sand'), s('heart', 'gold', 0, 0.15, 0.4)]],
    ]
  ),
  defineDao(
    '归土',
    'guitu',
    '原野·金环',
    [s('terraces', 'sand'), s('halo', 'gold', 0, 0.25, 0.8)],
    [
      [
        '狡落原',
        '灰黄·遥原',
        [
          s('terraces', 'sand'),
          s('avatar', 'gold', -0.65, 0.1, 0.4),
          s('avatar', 'ink', 0.65, -0.2, 0.3),
        ],
        '仿佛隔着遥遥原野',
      ],
      [
        '庥命簋',
        '天环·降符',
        [s('rings', 'gold'), s('tablet', 'ivory', 0, -0.2, 0.55)],
        '从天底浮现出一片金环，一一落下',
      ],
      [
        '有常主',
        '灰影·掌彩',
        [
          s('hand', 'sand'),
          s('tablet', 'ivory', -0.5, 0.2, 0.4),
          s('ribbon', 'gold', 0.25, 0, 0.65),
        ],
        '五彩之光汇聚掌心，有镇压之能',
      ],
      ['养役母', '万光·养命', [s('heart', 'sand'), s('rays', 'sun')], '迸发出万丈光芒'],
    ]
  ),
  defineDao(
    '宝土',
    'baotu',
    '田脉·藏生宫',
    [s('palace', 'sand', 0, 0.15, 0.75), s('terraces', 'jade', 0, -0.55, 0.8)],
    [
      [
        '高垒燕',
        '春冬·趋利',
        [
          s('bird', 'sand'),
          s('sprout', 'jade', -0.5, -0.4, 0.4),
          s('crystal', 'silver', 0.5, -0.4, 0.4),
        ],
        '知春晓冬，避害趋利',
      ],
      [
        '藏纳宫',
        '藏宫·续躯',
        [
          s('palace', 'sand', 0, 0.2, 0.8),
          s('bones', 'ivory', 0, -0.45, 0.7),
          s('roots', 'gold', 0, -0.55, 0.8),
        ],
        '能以尸骨补全自身肢体',
      ],
      [
        '膏泽治',
        '重泥·沉色',
        [s('terraces', 'sand'), s('wave', 'darkGold', 0, 0.15, 0.75)],
        '深沉如泥，重重叠叠',
      ],
      ['梭摩岭', '异府·暗岭', [s('gorge', 'ink'), s('gate', 'violet', 0, 0.1, 0.5)]],
    ]
  ),
  defineDao(
    '宣土',
    'xuantu',
    '金甲·山岳身',
    [s('armor', 'gold'), s('mountains', 'sand', 0, -0.5, 0.65)],
    [
      [
        '朝社参',
        '己心·天下心',
        [s('heart', 'gold'), s('roots', 'sand', 0, -0.4, 0.8)],
        '以己心代天下心',
      ],
      [
        '神用命',
        '金线·披甲法身',
        [s('armor', 'gold'), s('cloud', 'ink', 0, -0.5, 0.8), s('ribbon', 'sun')],
        '凝聚出一道金灿灿的披甲着袍的法身',
      ],
      [
        '训浚明',
        '白气·锁百会',
        [
          s('avatar', 'sand'),
          s('thread', 'gold', 0, 0.45, 0.9),
          s('cloud', 'ivory', 0, -0.3, 0.75),
        ],
        '锁住其百会穴',
      ],
      [
        '天下心',
        '天下心·帝心',
        [s('heart','gold',0,0.1,0.65), s('throne','darkGold',0,-0.35,0.7)],
      ],
    ]
  ),
  defineDao(
    '青宣',
    'qingxuan',
    '青金·玄羊',
    [s('goat', 'jade'), s('mountain', 'gold', 0, -0.6, 0.45)],
    [
      [
        '伏青山',
        '青金·伏魔',
        [s('mountain', 'jade'), s('sword', 'gold', 0, 0.15, 0.65)],
        '青金色的光彩流转',
      ],
      [
        '青宣岳',
        '岳祷·明神',
        [s('mountain', 'jade'), s('tablet', 'gold', 0, 0.2, 0.5)],
        '明神守性，祝祷消灾',
      ],
      [
        '玄羊子',
        '玄羊·抬基',
        [s('goat', 'jade'), s('pillars', 'gold', 0, -0.25, 0.75)],
        '交感天地，抬举其他四道仙基成神通',
        '玄羊造型由名称演绎，四柱象征四道仙基，并非记载中的实体。',
      ],
      [
        '上岩神',
        '岩祷·辅丹',
        [s('mountain', 'jade'), s('vessel', 'gold', 0, 0.45, 0.45)],
        '辅助炼丹，减轻炼丹难度',
      ],
      ['观地冥', '地冥·幽脉', [s('roots', 'jade'), s('eye', 'gold', 0, 0.35, 0.5)]],
      [
        '下阳元',
        '下阳元·替参',
        [s('pillar','jade',0,0,0.85), s('orb','sun',0.3,0.25,0.3)],
      ],
    ]
  ),
];
