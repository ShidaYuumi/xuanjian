import { defineDao, s } from './define.js';

export default [
  defineDao(
    '坎水',
    'kanshui',
    '重险·峡瀑',
    [s('gorge', 'ink'), s('waterfall', 'water'), s('hook', 'silver', 0.6, 0.3, 0.5)],
    [
      [
        '溪上翁',
        '无形钓·欲念丝',
        [
          s('hook', 'silver'),
          s('wave', 'water', 0, -0.5, 0.8),
          s('heart', 'gold', 0.45, -0.2, 0.25),
        ],
        '手前握，举无形钓竿，将物品勾走',
      ],
      [
        '入坎窞',
        '山渊·两险',
        [s('gorge', 'ink'), s('well', 'water', 0, -0.4, 0.65)],
        '高山耸起，叹渊陷地，两险相叠',
      ],
      [
        '浩瀚海',
        '江河·浩瀚',
        [s('wave', 'water'), s('pool', 'water', 0, -0.25, 1.2), s('ribbon', 'silver', 0, 0.2, 0.6)],
        '以天地气化江海',
      ],
      [
        '长云暗',
        '阴云·风雪',
        [
          s('cloud', 'ink', 0, 0.4, 1.1),
          s('rain', 'ivory', 0, 0, 0.85),
          s('avatar', 'ink', 0, -0.4, 0.45),
        ],
        '浓厚的阴云笼罩天地',
      ],
      [
        '恨江去',
        '曲江·千山倒影',
        [
          s('river', 'water'),
          s('mountain', 'silver', -0.35, -0.2, 0.55),
          s('mountain', 'ink', 0.4, 0.2, 0.45),
        ],
        '江水灿灿，映出千山万水之倒影',
      ],
      [
        '位从险',
        '双陵·飞瀑灰索',
        [s('gorge', 'ink'), s('waterfall', 'silver'), s('knot', 'water', 0, -0.2, 0.5)],
        '道道飞瀑倾泻而下，如同灵活的灰索束缚敌人',
      ],
      [
        '据岭中',
        '据岭·险渊',
        [s('gorge','ink',0,0,0.85), s('well','water',0.2,-0.25,0.55)],
      ],
      [
        '泾龙王',
        '泾龙·江蛟',
        [s('serpent','silver',0,0.05,0.8), s('wave','water',0,-0.4,0.85)],
      ],
    ]
  ),
  defineDao(
    '府水',
    'fushui',
    '寒泽·深湖',
    [s('pool', 'water'), s('crystal', 'silver', 0, 0.1, 0.5), s('reeds', 'ink', 0.45, -0.1, 0.5)],
    [
      [
        '朝寒雨',
        '朝雪·凛雨',
        [s('cloud', 'ivory', 0, 0.5, 0.8), s('rain', 'water'), s('orb', 'sun', -0.5, 0.5, 0.22)],
        '落雪遇朝光，化作凛然雨',
      ],
      ['合黎渊', '寒渊·迟流', [s('well', 'water'), s('knot', 'silver', 0, 0.3, 0.55)]],
      [
        '宿穷冬',
        '寒域·凝波',
        [s('wave', 'silver'), s('crystal', 'water', 0, -0.1, 0.65)],
        '裹挟凛凛之寒气',
      ],
      [
        '广浚湖',
        '养命·湖蛟',
        [s('pool', 'water'), s('serpent', 'silver', 0, 0.1, 0.8)],
        '广浚湖与养命蛟一体两面',
        '取一体两面的湖与蛟意象；蛟的形体为艺术推演，不借后来的泾龙王形貌。',
      ],
      [
        '养命蛟',
        '养命·湖蛟',
        [s('serpent','jade',0,0.05,0.75), s('pool','water',0,-0.45,0.85)],
      ],
    ]
  ),
  defineDao(
    '合水',
    'heshui',
    '百川·天海',
    [s('wave', 'water'), s('river', 'silver', 0, -0.2, 0.8)],
    [
      [
        '归流处',
        '九方·天海合',
        [
          s('pool', 'water', 0, 0.4, 1, { rotation: [Math.PI, 0, 0] }),
          s('waterfall', 'water'),
          s('orbit', 'silver'),
        ],
        '使天海从九个方向围来',
      ],
      [
        '谶在兹',
        '雨身·洞泉',
        [s('avatar', 'water'), s('rain', 'jade'), s('well', 'silver', 0, -0.6, 0.5)],
        '身影化为洞泉，化为清雨',
      ],
      [
        '广准圣',
        '水平·破域',
        [s('balance', 'silver'), s('pool', 'water', 0, -0.25, 0.9)],
        '天下莫平于水',
      ],
      [
        '诸合还',
        '裂天·合水',
        [s('rift', 'ink'), s('waterfall', 'water'), s('avatar', 'silver', 0, -0.25, 0.5)],
        '一道又一道的大小裂口浮现在封闭的天际',
      ],
      [
        '妖渎河',
        '玄河·鳞甲众',
        [
          s('river', 'water'),
          s('fish', 'silver', -0.45, 0.2, 0.45),
          s('shell', 'jade', 0.35, -0.2, 0.55),
        ],
        '河水中浮现出一道道身影，或是满身鳞片，或是龟壳蟹甲',
      ],
      [
        '雾回阴',
        '雾回·阴风',
        [s('cloud','ink',0,0.3,0.85), s('vortex','violet',0.2,-0.2,0.65)],
      ],
    ]
  ),
  defineDao(
    '牝水',
    'pinshui',
    '玄谷·不死泉',
    [s('well', 'ink'), s('dew', 'water', 0, 0.5, 0.45), s('gorge', 'silver', 0, 0, 0.7)],
    [
      [
        '佞无晨',
        '昏灰·潜伏',
        [s('vortex', 'ink'), s('avatar', 'silver', 0, 0, 0.65)],
        '能表现出被化解实则潜伏',
      ],
      [
        '往生泉',
        '不死·涌泉',
        [s('well', 'water'), s('sprout', 'jade', 0, 0.2, 0.55), s('dew', 'moon', 0, 0.6, 0.25)],
        '生机无边，有再生之能',
      ],
      ['谿谷会', '深谷·灰瀑', [s('gorge', 'ink'), s('well', 'water', 0, -0.4, 0.45), s('waterfall', 'silver', 0, 0.04, 0.65)], '滚滚灰光不顾一切的喷涌而出，如雨如瀑'],
      [
        '参玄臟',
        '藏炁·万丈光',
        [s('vessel', 'ink'), s('rays', 'sun'), s('orb', 'moon', 0, 0.1, 0.25)],
        '呼应被藏匿的法力，绽放出万丈光华',
      ],
      [
        '照夭胎',
        '元胎·水光复聚',
        [
          s('avatar', 'silver', 0, 0, 0.72),
          s('waterCocoon', 'moonLight'),
          s('ribbon', 'water', 0, 0, 0.91),
          s('pool', 'water', 0, -0.14, 0.87),
        ],
        '使自身沉浸在元胎之中，与世隔绝',
        '银色法身悬在月白水膜中，碧水绕过身侧汇入下方的泉池。水膜的形状为观想演绎。',
      ],
    ]
  ),
  defineDao(
    '渌水',
    'lushui',
    '洞泉·夕雨',
    [s('cloud', 'ink', 0, 0.55, 0.8), s('rain', 'jade'), s('well', 'water', 0, -0.5, 0.6)],
    [
      [
        '如重浊',
        '墨云·浊光',
        [s('cloud', 'ink'), s('vortex', 'ink'), s('pool', 'jade', 0, -0.45, 0.8)],
        '浊如墨水，笼罩自身以护体',
      ],
      [
        '洞泉声',
        '双身·泉鸣',
        [
          s('avatar', 'water', -0.3, 0, 0.7),
          s('avatar', 'jade', 0.35, 0.1, 0.65),
          s('wave', 'silver', 0, -0.3, 0.75),
        ],
        '显化一额外法身，与自身法躯相配合',
      ],
      [
        '清夕雨',
        '碧雨·暮云',
        [s('cloud', 'ink', 0, 0.5, 0.9), s('rain', 'jade'), s('pool', 'water', 0, -0.4, 0.75)],
        '降下碧绿色的雨水',
      ],
      [
        '丑癸藏',
        '千水·藏形',
        [
          s('waterfall', 'jade'),
          s('avatar', 'ink', 0, -0.1, 0.55),
          s('mirror', 'silver', 0.5, -0.2, 0.35),
        ],
        '千重万叠，藏得诸法于身',
      ],
      [
        '洗劫露',
        '宝露·渡三劫',
        [
          s('dew', 'jade', 0, 0.2, 0.75),
          s('flame', 'fire', -0.6, -0.4, 0.25),
          s('wave', 'water', 0.6, -0.4, 0.3),
          s('ribbon', 'silver', 0, -0.35, 0.4),
        ],
        '能渡天地人三劫，洗水风火三邪',
      ],
      [
        '天下覆',
        '怒涛·倾舟',
        [
          s('breakingWave', 'water'),
          s('barge', 'gold', 0, 0, 0.68, { position: [-0.17, 0.02, 0.35], rotation: [0.23, -0.22, 2.56] }),
        ],
        '民为水，君为舟，水顺则兴，水怒则覆',
        '碧水卷起银白浪尖，金舟的檐角没入浪中。取水由载舟转为覆舟的一瞬。',
      ],
    ]
  ),
];
