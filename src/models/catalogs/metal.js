import { defineDao, s } from './define.js';

export default [
  defineDao(
    '兑金',
    'duijin',
    '秋白·不穷之锋',
    [s('swordFan', 'silver'), s('dew', 'moon', 0, 0.7, 0.3)],
    [
      [
        '金窍心',
        '金窍·明觉',
        [s('heart', 'gold'), s('eye', 'silver', 0, 0.15, 0.45)],
        '筑基感知明锐',
      ],
      [
        '位从孚',
        '顺命·释疑',
        [s('knot', 'silver'), s('tablet', 'ivory', 0, 0, 0.45)],
        '性命加身，释开自身疑惑',
      ],
      [
        '君兑隅',
        '秋白·缺隅刃幕',
        [s('bladeCage', 'silver'), s('cloud', 'ivory', 0, -0.4, 0.65)],
        '锋利如刃，锁住他人，不得逃出',
      ],
      [
        '杀收宫',
        '菱纹·十六锋',
        [s('swordFan', 'silver', 0, 0, 1, { count: 16 }), s('diamond', 'gold', 0, 0, 0.7)],
        '浮现十六道大小不一的金白之刃',
      ],
      [
        '不穷锋',
        '黑金·万色归剑',
        [s('sword', 'gold'), s('vortex', 'ink', 0, 0, 0.85)],
        '所有色彩凝结一剑',
      ],
      ['请两忘', '忘言·两忘', [s('tablet', 'silver', 0, 0, 0.45), s('cloud', 'ivory', -0.35, -0.25, 0.55)], undefined, '本名别称条目，描述与位从孚合载；暂借忘言符简意象。'],
    ]
  ),
  defineDao(
    '逍金',
    'xiaojin',
    '藏金·逍遥匮',
    [s('casket', 'gold'), s('cloud', 'ivory', 0, -0.6, 0.8)],
    [
      [
        '望商锋',
        '望商·藏锋',
        [s('sword', 'silver', 0, 0.15, 0.8), s('casket', 'darkGold', 0, -0.45, 0.5)],
      ],
      ['逍遥游', '藏金·云外游', [s('bird', 'silver'), s('cloud', 'moon', 0, -0.45, 0.8)]],
    ]
  ),
  defineDao(
    '齐金',
    'qijin',
    '众金·圆满丹珠',
    [s('vessel', 'gold'), s('orb', 'sun', 0, 0.5, 0.36), s('orbit', 'silver')],
    [
      [
        '天齐满',
        '金雾·精华归圆',
        [s('orb', 'sun', 0, 0, 0.46), s('cloud', 'gold', 0, -0.5, 0.75), s('orbit', 'silver')],
        '有汇聚精华之意，契合丹道',
      ],
    ]
  ),
  defineDao(
    '库金',
    'kujin',
    '藏锋·兵器金库',
    [s('casket', 'silver'), s('swordFan', 'darkGold', 0, 0.35, 0.7)],
    [
      [
        '帑梁银',
        '银匣·窥阵藏',
        [s('casket', 'silver'), s('grid', 'gold', 0, 0.25, 0.75), s('eye', 'moon', 0, 0.35, 0.35)],
        '能启阵法藏秘，养金精资粮',
      ],
      [
        '金销洞',
        '腹藏·炼器洞',
        [s('vessel', 'ink'), s('swordFan', 'silver', 0, 0.3, 0.65)],
        '能在腹中存法器',
      ],
    ]
  ),
  defineDao(
    '庚金',
    'gengjin',
    '从革·断锋飞沙',
    [s('brokenBlade', 'silver'), s('shards', 'gold'), s('vortex', 'ivory', 0, 0, 0.75)],
    [
      [
        '今去故',
        '去故·飞沙白雾',
        [
          s('avatar', 'silver'),
          s('shards', 'ivory', 0.35, 0, 0.8),
          s('cloud', 'moon', -0.4, -0.4, 0.55),
        ],
        '身如飞沙，化为飞散的白雾',
      ],
      [
        '再折毁',
        '森白·折毁',
        [s('brokenBlade', 'ink'), s('rays', 'ivory')],
        '扫空神通，化解术法，打断神妙',
      ],
      [
        '镂金石',
        '金石·煞身',
        [
          s('avatar', 'darkGold'),
          s('mountain', 'gold', 0, -0.6, 0.5),
          s('rain', 'silver', 0, 0.2, 0.9),
        ],
        '通体如金石坚不可摧',
      ],
      ['天金冑', '白甲·暗金冑', [s('armor', 'ivory'), s('halo', 'gold')], '凝聚白色甲衣，光彩四溢'],
      ['墓门棘', '墓门·棘锋', [s('gate', 'ink', 0, 0, 0.75), s('thorns', 'silver')]],
      [
        '天下革',
        '天下革·从革',
        [s('brokenBlade','silver',0,0,0.9), s('cloud','ivory',0,-0.35,0.7)],
      ],
      [
        '金兽羽',
        '金兽·羽兽',
        [s('bird','ivory',0,0,0.85), s('feather','gold',0.35,0.2,0.55)],
      ],
    ]
  ),
];
