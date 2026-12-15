import { defineDao, s } from './define.js';

export default [
  defineDao(
    '清炁',
    'qingqi',
    '清风·白炁',
    [s('cloud', 'ivory'), s('ribbon', 'moon')],
    [
      ['清元风', '清元·风环', [s('vortex', 'moon'), s('cloud', 'ivory', 0, -0.35, 0.6)]],
      ['益清气', '诸法·归清', [s('orb', 'moon', 0, 0, 0.35), s('tablets', 'silver')]],
      [
        '浮云身',
        '云聚·风散',
        [s('avatar', 'ivory'), s('cloud', 'moon', 0, -0.3, 0.8), s('shards', 'ivory')],
        '身形化为满天风云消散',
      ],
      [
        '炁临宇',
        '四方·白练',
        [s('ribbons', 'ivory'), s('book', 'silver', 0, -0.25, 0.6)],
        '条条坠下，如同白练',
      ],
      ['空应散', '空应·法简', [s('book', 'ivory'), s('shards', 'moon')]],
      [
        '炁引池',
        '炁引·清池',
        [s('pool','moon',0,-0.35,0.75), s('ribbons','ivory',0,0.2,0.7)],
      ],
    ]
  ),
  defineDao(
    '邃炁',
    'suiqi',
    '邃咒·玄黄',
    [s('mask', 'darkGold'), s('rings', 'violet')],
    [
      [
        '代行妨',
        '感道·克法',
        [s('mirror', 'darkGold'), s('tablets', 'violet')],
        '变化克制对方道统的攻击',
      ],
      [
        '闇天殃',
        '古咒·连环',
        [s('rings', 'gold'), s('mask', 'violet', 0, -0.2, 0.6)],
        '仿佛有一串金环连着一片',
      ],
      [
        '劫烬谈',
        '劫烬·谈劫',
        [s('cloud','ink',0,0.2,0.85), s('rings','gold',0,-0.15,0.65)],
      ],
      [
        '秩梁成',
        '秩梁·帝法',
        [s('crown','gold',0,0.25,0.6), s('shield','darkGold',0,-0.25,0.65)],
      ],
      [
        '阏鸿沟',
        '阏鸿·天堑',
        [s('rift','ink',0,0.1,0.85), s('waterfall','silver',0.15,-0.25,0.65)],
      ],
    ]
  ),
  defineDao(
    '紫炁',
    'ziqi',
    '紫都·经声',
    [s('palace', 'violet'), s('book', 'gold', 0, -0.4, 0.45)],
    [
      ['绕东山', '紫炁·绕山', [s('mountain', 'violet'), s('ribbon', 'gold')]],
      [
        '列紫篇',
        '清凉·紫阁',
        [s('palace', 'violet'), s('cloud', 'silver', 0, -0.4, 0.75)],
        '紫色的阁楼高高跃起',
      ],
      [
        '道始兆',
        '木简·四炁神',
        [s('book', 'darkGold', 0, -0.45, 0.6), s('avatars', 'violet', 0, 0.15, 0.85, { count: 4 })],
        '化为四尊威风凛凛的尊像',
      ],
      [
        '坤辰修',
        '紫掌·经声',
        [
          s('avatar', 'violet'),
          s('hand', 'gold', -0.55, 0.2, 0.5),
          s('hand', 'gold', 0.55, 0.2, 0.5),
          s('book', 'ivory', 0, -0.5, 0.4),
        ],
        '两道紫气凝成的双手在身后浮现',
      ],
      [
        '养生主',
        '紫域·护神',
        [s('canopy', 'violet'), s('avatar', 'ivory', 0, -0.15, 0.65)],
        '混一紫色的明亮光罩顷刻浮现',
      ],
      [
        '不知求',
        '不知求·避世',
        [s('cloud','violet',0,0.2,0.8), s('mask','ivory',0,-0.2,0.55)],
      ],
      [
        '避东陵',
        '避东陵·幽丘',
        [s('mountain','violet',0,-0.1,0.8), s('veil','silver',0.25,0.2,0.55)],
      ],
      [
        '蕴宝瓶',
        '蕴宝·藏瓶',
        [s('vessel','violet',0,0,0.75), s('well','jade',0.3,-0.3,0.45)],
      ],
    ]
  ),
  defineDao(
    '真炁',
    'zhenqi',
    '抱石·长生',
    [
      s('mountain', 'silver', 0, -0.4, 0.7),
      s('avatar', 'ivory', 0, 0.15, 0.7),
      s('sprout', 'jade', 0.5, 0, 0.45),
    ],
    [
      [
        '抱石眠',
        '石眠·还真',
        [
          s('mountain', 'silver', 0, -0.2, 0.9),
          s('avatar', 'ivory', 0, 0.25, 0.65, { rotation: [0, 0, 0.8] }),
        ],
        '生机绵长，肌骨还真',
      ],
      ['霞羽客', '霞羽·云客', [s('avatar', 'ivory'), s('wings', 'gold')]],
      ['鹤挂衣', '白鹤·挂衣', [s('bird', 'ivory'), s('ribbons', 'silver', 0, -0.35, 0.7)]],
      ['授长生', '长生·授枝', [s('hand', 'ivory'), s('sprout', 'jade', 0, 0.5, 0.55)]],
      [
        '危得属',
        '危得·属命',
        [s('throne','ivory',0,-0.1,0.7), s('comet','gold',0.3,0.3,0.45)],
      ],
    ]
  ),
  defineDao(
    '寒炁',
    'hanqi',
    '松雪·朔风',
    [s('tree', 'silver'), s('cloud', 'moon', 0, -0.55, 0.7)],
    [
      [
        '入清听',
        '松香·清听',
        [s('tree', 'jade', -0.25, 0, 0.85), s('bell', 'silver', 0.5, 0.15, 0.55)],
        '他人一但起恶念，立刻清听警醒',
      ],
      [
        '松上雪',
        '松雪·驭寒',
        [s('tree', 'silver'), s('cloud', 'moon', 0, -0.5, 0.8), s('sword', 'jade', 0.5, 0, 0.5)],
        '能踏雪驭寒、吹动朔风',
      ],
      ['祢水寒', '寒水·凝晶', [s('pool', 'water'), s('crystal', 'silver', 0, 0.1, 0.65)]],
      ['沆砀满', '霜满·云晶', [s('cloud', 'moon'), s('crystals', 'silver')]],
      [
        '青霄女',
        '青霄·寒女',
        [s('avatar','moon',0,0,0.8), s('cloud','silver',0,-0.35,0.75)],
      ],
    ]
  ),
  defineDao(
    '晞炁',
    'xiqi',
    '晞光·渡夜',
    [s('sun', 'sun', 0, 0.2, 0.6), s('ribbon', 'water'), s('cloud', 'ink', 0, -0.5, 0.7)],
    [
      [
        '未阕华',
        '初升·晞光',
        [s('sun', 'sun'), s('cloud', 'sand', 0, -0.5, 0.8)],
        '隐约有太阳初升之辉',
      ],
      [
        '乞代夜',
        '收光·代夜',
        [s('avatar', 'ink'), s('ribbon', 'water'), s('flame', 'sun', -0.5, 0.3, 0.4)],
        '收束受到的光，火类攻击，转化为青蓝之色',
      ],
      ['郁燠苦', '内省·晞灯', [s('lantern', 'gold'), s('cloud', 'sand', 0, -0.4, 0.6)]],
      [
        '庆垂轩',
        '垂轩·诰卷',
        [s('roof', 'gold', 0, 0.4, 0.8), s('scroll', 'ivory', 0, -0.1, 0.75)],
      ],
      [
        '议八辟',
        '臣阙·避刑',
        [s('palaces', 'gold'), s('avatar', 'water', 0, 0, 0.7)],
        '全力催动还有宫阙万千',
      ],
      [
        '焜煌复',
        '焜煌·复曜',
        [s('sun','gold',0,0.2,0.55), s('crown','sun',0,-0.2,0.6)],
      ],
      [
        '掩尘雾',
        '掩尘·昏雾',
        [s('cloud','ink',0,0.2,0.85), s('veil','silver',0,-0.15,0.65)],
      ],
    ]
  ),
  defineDao(
    '瑞炁',
    'ruiqi',
    '祸福·祥箓',
    [s('scroll', 'gold'), s('cloud', 'ivory', 0, -0.5, 0.75)],
    [
      [
        '好功箓',
        '善恶·祸福箓',
        [s('scroll', 'gold'), s('balance', 'silver', 0, 0.1, 0.65)],
        '神通断善恶，知好歹，明祸福',
      ],
      ['瑞气云', '瑞云·祥光', [s('cloud', 'gold'), s('rays', 'sun', 0, 0.2, 0.6)]],
    ]
  ),
  defineDao(
    '煞炁',
    'shaqi',
    '煞峰·黑海',
    [s('mountains', 'ink'), s('wave', 'violet', 0, -0.35, 0.8)],
    [
      [
        '不空劫',
        '奇峰·煞风',
        [s('mountains', 'ink'), s('vortex', 'violet')],
        '化为百余道煞气奇峰照显',
      ],
      [
        '罗剎海',
        '煞海·养身',
        [s('wave', 'ink'), s('avatars', 'violet', 0, 0.3, 0.65)],
        '召唤遍布天际的煞海',
      ],
      [
        '箝恨口',
        '煞身·暗口',
        [s('mask', 'ink'), s('vortex', 'violet')],
        '箝恨口：千百身对于箝恨口是去干去枝，沦为自保小道',
        '本名仅有与千百身的关系记载，暗口与煞流为暂拟意象，不直接沿用下位法身能力。',
      ],
      [
        '千百身',
        '千百·煞身',
        [s('avatars','violet',0,0.1,0.8), s('vortex','ink',0,-0.35,0.75)],
      ],
    ]
  ),
  defineDao(
    '谪炁',
    'zheqi',
    '幽壑·渡舟',
    [s('boat', 'ink'), s('gorge', 'violet', 0, -0.25, 0.8)],
    [
      ['藏壑舟', '藏壑·幽舟', [s('boat', 'ink'), s('wave', 'silver', 0, -0.45, 0.7)]],
      ['薄虞渊', '薄虞·冥渊', [s('well', 'ink'), s('gorge', 'violet', 0, 0.25, 0.8)]],
      [
        '忘川歌',
        '忘川·渡歌',
        [s('boat','ink',0,-0.15,0.75), s('river','violet',0,0.2,0.8)],
      ],
    ]
  ),
  defineDao(
    '华炁',
    'huaqi',
    '韶光·钟鼓朝列',
    [s('chimes', 'gold'), s('drum', 'sand', 0, -0.4, 0.5)],
    [
      ['冠灵旒', '冠旒·星序', [s('crown', 'gold'), s('stars', 'silver')]],
      ['明心筵', '明心·华筵', [s('table', 'gold'), s('heart', 'sun', 0, 0.45, 0.4)]],
      [
        '致缉熙',
        '钟鼓·列侯',
        [
          s('chimes', 'gold'),
          s('drum', 'sand', -0.6, -0.4, 0.4),
          s('banner', 'ivory', 0.6, -0.1, 0.45),
        ],
        '万千钟声乐起，鼓声通天',
      ],
      [
        '射狩王',
        '淡金·换位',
        [
          s('avatar', 'gold', -0.45, 0, 0.65),
          s('avatar', 'ivory', 0.45, 0, 0.65),
          s('knot', 'sun', 0, 0, 0.8),
        ],
        '与他人交换位置',
      ],
      [
        '十方界',
        '十方·华界',
        [s('stars','gold',0,0.25,0.8), s('altar','ivory',0,-0.3,0.55)],
      ],
    ]
  ),
];
