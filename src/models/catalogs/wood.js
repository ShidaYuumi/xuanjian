import { defineDao, s } from './define.js';

export default [
  defineDao(
    '正木',
    'zhengmu',
    '栋梁·风雷木',
    [s('tree', 'jade'), s('bolt', 'silver', 0.5, 0.2, 0.6)],
    [
      ['木成方', '方木·不移', [s('pillar', 'jade'), s('grid', 'darkGold', 0, -0.3, 0.7)]],
      ['位从专', '正木·专一', [s('tree', 'jade'), s('tablet', 'gold', 0, -0.4, 0.3)]],
      ['见查语', '叶脉·察机', [s('leaf', 'jade'), s('eye', 'moon', 0, 0, 0.45)], '神通能感知攻击'],
      [
        '背南行',
        '风雷·避火',
        [
          s('vortex', 'jade'),
          s('bolt', 'silver', -0.3, 0.15, 0.65),
          s('flame', 'fire', 0.5, -0.45, 0.35),
        ],
        '号令风雷得以避火之妙',
      ],
    ]
  ),
  defineDao(
    '保木',
    'baomu',
    '青荫·庇护',
    [s('tree', 'jade'), s('canopy', 'jade')],
    [
      [
        '神在隰',
        '青光·覆地',
        [
          s('canopy', 'jade'),
          s('avatar', 'ivory', 0, -0.3, 0.55),
          s('reeds', 'jade', 0, -0.65, 0.6),
        ],
        '庇护他人抵挡伤害',
      ],
    ]
  ),
  defineDao(
    '集木',
    'jimu',
    '群木·太虚密林',
    [s('forest', 'jade'), s('knot', 'gold', 0, -0.25, 0.5)],
    [
      [
        '妄诞林',
        '幻林·护命',
        [s('forest', 'jade'), s('shield', 'gold', 0, 0.05, 0.55)],
        '召唤一片摇晃的虚幻密林阻挡攻击',
      ],
      [
        '祸延生',
        '蝗群·不绝',
        [s('swarm', 'jade'), s('reeds', 'darkGold', 0, -0.5, 0.75)],
        '蝗为集木之恶征，除之不绝，杀之不尽',
      ],
      [
        '隼就栖',
        '近影·掌涛',
        [
          s('avatar', 'jade'),
          s('wave', 'gold', 0.4, 0.1, 0.5),
          s('cloud', 'ink', -0.35, -0.4, 0.55),
        ],
        '掌间色彩起伏，如同波涛',
      ],
      [
        '诸蓼会',
        '碧林·封域',
        [s('reeds', 'jade'), s('bladeCage', 'jade'), s('pool', 'sand', 0, -0.25, 0.8)],
        '万千草木覆盖而上，带着强烈的囚禁封闭之意',
      ],
      [
        '凌云木',
        '灵植·地脉',
        [s('tree', 'jade', 0, 0.1, 1.1), s('roots', 'gold', 0, -0.5, 0.7)],
        '养灵植培地脉，化身草木',
      ],
      [
        '朱丹参',
        '朱丹·听草',
        [s('leaf','fire',0,0.1,0.8), s('bell','gold',0.35,-0.2,0.45)],
      ],
    ]
  ),
  defineDao(
    '角木',
    'jiaomu',
    '春风·生发',
    [s('sprout', 'jade'), s('ribbon', 'silver')],
    [
      ['余养性', '嫩叶·养性', [s('sprout', 'jade'), s('dew', 'moon', 0, 0.45, 0.3)]],
      [
        '潇重林',
        '重林·破隐',
        [s('forest', 'jade'), s('eye', 'sun', 0, 0.2, 0.4)],
        '以此看到被隐匿的事物',
      ],
      [
        '黎运春',
        '春运·风起',
        [s('ribbon', 'jade'), s('leaf', 'jade', 0.35, 0.2, 0.5), s('cloud', 'moon', 0, -0.5, 0.65)],
        '无穷之春运之风，自南向北',
      ],
      [
        '乙木全',
        '生机·春芽',
        [s('sprout', 'jade'), s('heart', 'moon', 0, -0.35, 0.4)],
        undefined,
        '本名未载独立形貌，暂借同脉定元春的生机意象；春芽为艺术推演。',
      ],
      [
        '木凭春',
        '木凭·生发',
        [s('sprout','jade',-0.1,0,0.85), s('dew','moon',0.3,0.35,0.3)],
      ],
      [
        '定元春',
        '定元·焕生',
        [s('tree','jade',0,0,0.75), s('heart','moon',0.3,-0.15,0.35)],
      ],
    ]
  ),
  defineDao(
    '更木',
    'gengmu',
    '四时·枯荣',
    [s('tree', 'darkGold', -0.35, 0, 0.7), s('sprout', 'jade', 0.4, 0, 0.8), s('orbit', 'gold')],
    [
      [
        '病前春',
        '天下易·枯荣相接',
        [
          s('leaf', 'darkGold', -0.35, 0.1, 0.65),
          s('leaf', 'jade', 0.35, -0.1, 0.65),
          s('knot', 'silver', 0, 0, 0.5),
        ],
      ],
      [
        '天下易',
        '天下易·时迁',
        [s('orbit','gold',0,0,0.8), s('sprout','jade',0.2,-0.25,0.5)],
      ],
    ]
  ),
];
