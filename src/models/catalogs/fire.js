import { defineDao, s } from './define.js';

export default [
  defineDao(
    '离火',
    'lihuo',
    '南明·心府',
    [s('palace', 'ivory', 0, 0, 0.8), s('flame', 'fire', 0, 0.3, 0.7)],
    [
      ['顺平征', '征伐·金旌', [s('banner', 'gold'), s('rays', 'sun', 0, 0, 0.8)], '有帝王讨伐之意'],
      ['位从罗', '正离·火罗', [s('flame', 'fire'), s('knot', 'gold')]],
      [
        '大离书',
        '南明·白砖红瓦',
        [s('palace', 'ivory'), s('flame', 'fire', 0, 0.3, 0.6)],
        '前后错落，白砖红瓦',
      ],
      [
        '九重擭',
        '金海·缉宝',
        [s('bladeCage', 'sun'), s('wave', 'gold', 0, -0.4, 0.8), s('orb', 'moon', 0, 0, 0.25)],
        '凝成如光似电的金色海洋，镇压缉拿灵宝',
      ],
      ['折焚尽', '折枝·焚尽', [s('tree', 'ink', 0, -0.1, 0.7), s('flame', 'fire')]],
      [
        '望日述',
        '望日·离光',
        [s('sun','sun',0,0.25,0.55), s('book','ivory',0,-0.25,0.65)],
      ],
    ]
  ),
  defineDao(
    '真火',
    'zhenhuo',
    '雉离·真火鸟',
    [s('bird', 'gold'), s('flame', 'fire', 0, -0.1, 0.8)],
    [
      [
        '雉离行',
        '金红·雉离影',
        [s('bird', 'fire'), s('halo', 'gold'), s('bird', 'gold', 0.6, 0.25, 0.35)],
        '金红色的真火环绕身躯喷涌',
      ],
      [
        '天兜火',
        '火雀·束物',
        [s('bird', 'fire'), s('knot', 'gold', 0, -0.4, 0.6)],
        '火焰化为鸟雀之姿，束缚他物',
      ],
      [
        '治命神',
        '火路·剥法',
        [s('stairs', 'fire'), s('avatar', 'gold', 0, 0.4, 0.5), s('shards', 'silver')],
        '无穷之火如天路铺开',
      ],
    ]
  ),
  defineDao(
    '并火',
    'binghuo',
    '黑红·业乌',
    [s('bird', 'ink'), s('flame', 'fire', 0, -0.3, 0.8)],
    [
      ['乌从欲', '欲念·乌影', [s('bird', 'ink'), s('heart', 'fire', 0, -0.4, 0.45)]],
      ['心期焚', '焚心·滞火', [s('heart', 'ink'), s('flame', 'fire', 0, 0.15, 0.75)]],
      ['兼险夺', '双火·险夺', [s('claw', 'ink', -0.35, 0, 0.7), s('claw', 'fire', 0.35, 0.1, 0.7)]],
      ['至命除', '杀伐·赤黑锋', [s('sword', 'ink'), s('flame', 'fire', 0, -0.15, 0.6)]],
      [
        '焰中乌',
        '黑红·焰鸟',
        [s('flame', 'fire'), s('bird', 'ink', 0, 0.2, 0.65)],
        '能在身侧幻化种种鸟雀之形',
      ],
    ]
  ),
  defineDao(
    '牡火',
    'muhuo',
    '煞火·兵潮',
    [s('swordFan', 'gold'), s('flame', 'fire', 0, -0.1, 0.8)],
    [
      [
        '牡煞火',
        '附兵·游焰',
        [s('sword', 'silver'), s('flame', 'fire', 0.2, 0, 0.7), s('orbit', 'gold')],
        '在武器上附着煞火',
      ],
      ['韬无灾', '藏焰·去灾', [s('casket', 'darkGold'), s('flame', 'fire', 0, 0.4, 0.5)]],
      [
        '高陵父',
        '五指·烈兵',
        [s('hand', 'gold'), s('swordFan', 'fire', 0, 0.3, 0.8, { count: 5 })],
        '火焰从五指喷涌，化为武器',
      ],
      ['受灴龠', '受藏·火龠', [s('pipes', 'gold'), s('flame', 'fire', 0, 0.2, 0.6)]],
    ]
  ),
  defineDao(
    '灴火',
    'honghuo',
    '旧殿·沸反',
    [s('ruins', 'ink'), s('flame', 'fire')],
    [
      [
        '燔旧室',
        '毁宫·万首焰',
        [s('ruins', 'darkGold'), s('heads', 'fire'), s('flame', 'fire', 0, -0.2, 0.65)],
        '化为成千上万个自身模样的头颅',
      ],
      ['白樆心', '伏火·去寒', [s('heart', 'ivory'), s('flame', 'fire', 0, 0, 0.65)]],
      [
        '布燥使',
        '火躯·灴变',
        [s('avatar', 'fire'), s('ribbon', 'sun'), s('shards', 'gold', 0.25, 0, 0.7)],
        '使法躯不断变化',
      ],
      [
        '秉灴夏',
        '燥气·火海',
        [s('wave', 'fire'), s('flame', 'sun', -0.4, 0.15, 0.6), s('flame', 'fire', 0.4, 0.1, 0.65)],
        '火海中种种火焰攀附升腾',
      ],
      [
        '天下熯',
        '天下熯·炎乱',
        [s('flame','fire',0,0,0.9), s('ruins','ink',0,-0.35,0.65)],
      ],
    ]
  ),
];
