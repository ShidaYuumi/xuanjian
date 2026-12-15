import { defineDao, s } from './define.js';

export default [
  defineDao(
    '玄雷',
    'xuanlei',
    '乌云·银霆',
    [s('cloud', 'ink', 0, 0.55, 0.8), s('bolt', 'silver'), s('rays', 'moon', 0, -0.2, 0.55)],
    [
      [
        '靖平敕',
        '银霆·荡清',
        [
          s('avatar', 'ink', 0, -0.2, 0.65),
          s('bolt', 'silver', -0.5, 0.1, 0.65),
          s('bolt', 'silver', 0.5, 0.1, 0.65),
          s('cloud', 'ink', 0, 0.6, 0.8),
        ],
        '银白色的玄雷从浩荡的乌云落下身旁旋转',
      ],
      [
        '至阳嘘',
        '玄雷·风暴',
        [s('vortex', 'silver'), s('bolts', 'moon')],
        '玄雷风暴围绕身体荡漾开',
      ],
      [
        '神宫誓',
        '眉光·雷霆',
        [s('mask', 'ink'), s('bolt', 'moon', 0, 0.25, 0.8)],
        '银白色的光芒在眉心照出',
      ],
      [
        '律演威',
        '掌中·雷暴',
        [s('hand', 'gold'), s('bolts', 'silver', 0, 0.4, 0.6)],
        '在手中捏起雷暴',
      ],
      ['伐封坛', '伐封·雷坛', [s('altar', 'ink'), s('bolt', 'silver', 0, 0.35, 0.75)]],
      [
        '天鸣策',
        '天鸣·雷策',
        [s('drum','ink',0,0.1,0.65), s('bolt','silver',0,-0.15,0.8)],
      ],
    ]
  ),
  defineDao(
    '霄雷',
    'xiaolei',
    '紫银·雷池',
    [s('pool', 'violet'), s('bolt', 'silver', 0, 0.3, 0.75)],
    [
      [
        '冬雷声',
        '紫银·蓄雷池',
        [s('pool', 'violet'), s('bolts', 'silver', 0, 0.2, 0.75)],
        undefined,
        '本名暂无独立形貌，以雷池意象暂拟；玄雷泊另立条目。',
      ],
      ['春惊蛰', '春雷·萌动', [s('sprout', 'jade'), s('bolt', 'violet', 0.4, 0.25, 0.6)]],
      [
        '轻雷落',
        '轻雷·垂电',
        [s('cloud', 'moon', 0, 0.5, 0.75), s('bolt', 'violet', 0, -0.1, 0.75)],
      ],
      ['斡动紫', '紫电·斡环', [s('orbit', 'violet'), s('bolts', 'silver', 0, 0, 0.7)]],
      [
        '玄雷泊',
        '玄雷·霄泊',
        [s('pool','violet',0,-0.35,0.8), s('bolts','silver',0,0.15,0.75)],
      ],
    ]
  ),
  defineDao(
    '元雷',
    'yuanlei',
    '煞仪·元磁',
    [s('magnet', 'silver'), s('vortex', 'ink')],
    [
      [
        '主煞仪',
        '魔煞·化磁',
        [s('magnet', 'silver'), s('crystal', 'violet', 0, 0, 0.4), s('cloud', 'ink', 0, -0.5, 0.7)],
        '铸在魔煞中，化出元磁',
      ],
      [
        '脱煞胎',
        '脱煞·磁胎',
        [s('vortex','ink',0,0.15,0.8), s('crystal','violet',0,-0.2,0.5)],
      ],
    ]
  ),
];
