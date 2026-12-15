import { defineDao, s } from './define.js';

export default [
  defineDao(
    '虹霞',
    'hongxia',
    '虹霓·山川灵机',
    [s('rainbow', 'gold'), s('cloud', 'ivory', 0, -0.45, 0.8), s('mountain', 'jade', 0, -0.4, 0.5)],
    [
      [
        '长霞雾',
        '长霞·虹雾',
        [
          s('rainbow', 'gold'),
          s('ribbons', 'fire', 0, -0.2, 0.8),
          s('cloud', 'ivory', 0, -0.45, 0.7),
        ],
        '能汇聚虹雾，迷乱敌手',
      ],
      [
        '晚据川',
        '晚据·虹川',
        [s('rainbow','gold',0,0.2,0.85), s('mountains','jade',0,-0.3,0.7)],
      ],
    ]
  ),
  defineDao(
    '长庚',
    'changgeng',
    '剑意·自成一家',
    [s('sword', 'silver'), s('swordFan', 'gold', 0, 0, 0.9, { count: 16 })],
    [
      [
        '养青冥',
        '青冥·十六剑意',
        [s('swordFan', 'silver', 0, 0, 1, { count: 16 }), s('sword', 'jade', 0, 0, 0.8)],
        '一百二十八道剑气，一十六道剑意',
        '以十六柄小剑示意剑意、细轨示意剑气；首版未逐条绘制一百二十八剑气。',
      ],
      [
        '意堪身',
        '身后·剑化神通',
        [
          s('avatar', 'ivory', 0, -0.1, 0.65),
          s('sword', 'silver', 0, 0.25, 1.1),
          s('halo', 'gold'),
        ],
        '容纳剑意为神通使用',
      ],
    ]
  ),
];
