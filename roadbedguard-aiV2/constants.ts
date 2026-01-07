import { Indicator, Disease, ReinforcementMeasure, CaseStudy, HistoricalCase } from './types';

// Based on JTG 5150-2020 and PDF Content
export const INDICATORS: Indicator[] = [
  // --- Existing Indicators ---
  {
    name: '路基技术状况指数',
    symbol: 'SCI',
    description: '表征路基完好程度的综合指数，值域 0~100。',
    method: 'SCI = VSCI×ω_V + ESCI×ω_E + SSCI×ω_S + RSCI×ω_R + DSCI×ω_D。',
    standard: '优≥90, 良≥80, 中≥70, 次≥60, 差<60',
    category: 'Structure'
  },
  {
    name: '压实度',
    symbol: 'K',
    description: '土或其他筑路材料压实后的干密度与标准最大干密度之比。',
    method: '灌砂法、环刀法、核子密度仪法。',
    standard: '高速/一级: 上路床≥96%, 上路堤≥94%, 下路堤≥93%',
    category: 'Strength'
  },
  {
    name: '加州承载比',
    symbol: 'CBR',
    description: '反映路基土抵抗局部剪切破坏能力的指标。',
    method: 'CBR试验 (JTG E40)。',
    standard: '高速/一级: 路床(0-30cm)≥8, 路堤≥4 (填方)',
    category: 'Strength'
  },
  // --- New Indicators from PDF ---
  {
    name: '泡沫轻质土抗压强度',
    symbol: 'Rc',
    description: '泡沫轻质土固化后的无侧限抗压强度。',
    method: '无侧限抗压强度试验 (28d)。',
    standard: '路床区≥0.8MPa (高速/一级), 路堤区≥0.6MPa',
    category: 'Material'
  },
  {
    name: '湿重度 (轻质土)',
    symbol: 'γ',
    description: '泡沫轻质土浇筑时的单位体积重量。',
    method: '现场取样称重。',
    standard: '≥5.0 kN/m³ 且 ≤11.0 kN/m³',
    category: 'Material'
  },
  {
    name: '流动度 (轻质土)',
    symbol: 'F',
    description: '表征泡沫轻质土施工流动性能的指标。',
    method: '流动度筒测试。',
    standard: '一般170~190mm; 掺砂时150~170mm',
    category: 'Material'
  },
  {
    name: '路基沉降量',
    symbol: 'S',
    description: '路基表面或内部的垂直变形量。',
    method: '水准仪测量或沉降板监测。',
    standard: '工后沉降: 桥头≤10cm, 一般路段≤30cm',
    category: 'Performance'
  },
  {
    name: '路面国际平整度指数',
    symbol: 'IRI',
    description: '反映路面纵向剖面平整度的指标。',
    method: '激光平整度仪。',
    standard: '一级公路应急恢复: IRI≤2.0m/km',
    category: 'Performance'
  },
  {
    name: '边坡稳定性系数',
    symbol: 'Fs',
    description: '沿假定滑裂面的抗滑力与下滑力之比。',
    method: '极限平衡法 (Bishop/Janbu) 或 有限元法。',
    standard: '正常工况≥1.30; 暴雨工况≥1.15',
    category: 'Structure'
  }
];

export const DISEASES: Disease[] = [
  {
    name: '路堤不均匀沉降',
    category: '路堤与路床',
    indicators: ['ESCI下降', '路面纵向波浪', '路面裂缝'],
    description: '路基出现大于4cm的差异沉降，或大于5cm/m的局部沉陷。',
    characteristics: '路面呈现波浪状或碟状凹陷，严重时伴随纵向裂缝。'
  },
  {
    name: '路基开裂滑移',
    category: '路堤与路床',
    indicators: ['ESCI下降', '弧形裂缝', '侧向位移'],
    description: '沿路基纵向出现弧形开裂，路基产生侧向滑动趋势。',
    characteristics: '路肩或路面出现弧形裂缝，裂缝宽度随时间增加，路基边缘下错。'
  },
  {
    name: '冻胀翻浆',
    category: '路堤与路床',
    indicators: ['ESCI下降', '路面隆起', '冒浆'],
    description: '季节性冰冻引起的路面隆起、变形，春融期路面破裂冒浆。',
    characteristics: '冬季路面冻胀隆起，春季路面松软、弹簧，车轮碾压后冒出泥浆。'
  },
  {
    name: '路基水毁冲刷',
    category: '水毁',
    indicators: ['冲刷深度', '路基掏空'],
    description: '暴雨或水流冲刷导致路基边坡、坡脚淘空、坍塌。',
    characteristics: '路基边缘出现悬空，坡面出现深切冲沟。'
  }
];

export const REINFORCEMENT_MEASURES: ReinforcementMeasure[] = [
  // --- Traditional Measures ---
  {
    id: 'm1',
    name: '换填改良 (Replacement)',
    suitability: ['软土路基', '翻浆', '浅层病害'],
    bestFor: ['冻胀翻浆', '路基水毁', '轻微沉降'],
    unitCostCNY: 120,
    costIndex: 4,
    timeIndex: 6,
    difficultyIndex: 4,
    description: '挖除病害土体，换填透水性好的砂砾或改良土，彻底解决浅层土质问题。',
    technicalReliability: 8,
    durability: 8,
    ecoFriendliness: 5
  },
  {
    id: 'm3',
    name: '抗滑桩 (Anti-slide Piles)',
    suitability: ['深层滑坡', '边坡失稳'],
    bestFor: ['边坡滑塌/垮塌'],
    unitCostCNY: 800,
    costIndex: 9,
    timeIndex: 9,
    difficultyIndex: 9,
    description: '设置于滑坡前缘，利用桩身抗剪强度阻挡土体滑移，是处理深层滑坡最可靠手段。',
    technicalReliability: 9.5,
    durability: 10,
    ecoFriendliness: 4
  },
  {
    id: 'm5',
    name: '土钉/锚杆支护 (Soil Nailing)',
    suitability: ['边坡加固', '危岩体'],
    bestFor: ['路基滑移', '陡坡加固'],
    unitCostCNY: 350,
    costIndex: 5,
    timeIndex: 5,
    difficultyIndex: 6,
    description: '钻孔置入钢筋锚杆并注浆，结合喷射混凝土面板，从内部加固土体。',
    isNewTech: false,
    technicalReliability: 7.5,
    durability: 8,
    ecoFriendliness: 6
  },
  // --- New / Optimized Measures from PDF ---
  {
    id: 'nm1',
    name: '高聚物注浆技术 (Polymer Grouting)',
    suitability: ['路基空洞', '脱空', '快速加固'],
    bestFor: ['不均匀沉降', '基础脱空', '裂缝修复'],
    unitCostCNY: 450,
    costIndex: 6,
    timeIndex: 2,
    difficultyIndex: 5,
    description: '采用非水反应高聚物材料，膨胀倍率大，固化极快(15-30min)，适合应急抢修。',
    isNewTech: true,
    technicalReliability: 8.5,
    durability: 7,
    ecoFriendliness: 7
  },
  {
    id: 'nm2',
    name: '气泡轻质土换填 (Foam Light Soil)',
    suitability: ['高填方', '软基', '桥头跳车'],
    bestFor: ['路基垮塌', '大面积沉降', '快速重建'],
    unitCostCNY: 550,
    costIndex: 7,
    timeIndex: 3,
    difficultyIndex: 4,
    description: '轻质、直立性好、无需压实。可大幅减轻荷载，适合快速填充塌方区。',
    isNewTech: true,
    technicalReliability: 9,
    durability: 9,
    ecoFriendliness: 8
  },
  {
    id: 'nm3',
    name: '凹形竖曲线通过法 (Concave Curve Method)',
    suitability: ['大面积塌方', '临时保通'],
    bestFor: ['严重垮塌', '路面断裂'],
    unitCostCNY: 150,
    costIndex: 3,
    timeIndex: 2,
    difficultyIndex: 3,
    description: '在塌方段利用推土机快速推平形成凹形便道，铺设钢板或临时路面，优先恢复通行。',
    isNewTech: true,
    technicalReliability: 6, // Temporary
    durability: 3,
    ecoFriendliness: 5
  },
  {
    id: 'nm4',
    name: '冷拌冷铺沥青 (Cold Mix Paving)',
    suitability: ['路面修补', '应急抢修'],
    bestFor: ['路面坑槽', '便道铺装'],
    unitCostCNY: 300,
    costIndex: 5,
    timeIndex: 1,
    difficultyIndex: 2,
    description: '无需加热，直接摊铺压实，受雨天影响小，适合快速恢复路面平整度。',
    isNewTech: true,
    technicalReliability: 7,
    durability: 5,
    ecoFriendliness: 9
  },
  {
    id: 'nm5',
    name: '微型桩群 (Micro-piles)',
    suitability: ['受限空间', '边坡加固'],
    bestFor: ['路基滑移', '应急抗滑'],
    unitCostCNY: 400,
    costIndex: 6,
    timeIndex: 4,
    difficultyIndex: 6,
    description: '小直径钻孔灌注桩，设备轻便，成桩速度快，形成复合地基或抗滑结构。',
    isNewTech: true,
    technicalReliability: 8,
    durability: 8.5,
    ecoFriendliness: 7
  },
  {
    id: 'nm6',
    name: '装配式路基模块 (Prefabricated Modules)',
    suitability: ['全断面对接', '快速重建'],
    bestFor: ['路基损毁', '断路修复'],
    unitCostCNY: 1200,
    costIndex: 10,
    timeIndex: 2,
    difficultyIndex: 8,
    description: '工厂预制的混凝土或钢结构路基模块，现场吊装拼接，受天气影响极小。',
    isNewTech: true,
    technicalReliability: 9.5,
    durability: 9.5,
    ecoFriendliness: 8
  }
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-001',
    title: '梅大高速公路路基塌方灾害',
    date: '2024年5月1日',
    location: '梅大高速 K11+900m',
    description: '受长时间持续性降水影响，地下水持续累积，导致路堤底部及基底软化，抗剪强度降低，路堤中下部及护脚墙突然滑动变形，引发路堤上部填土塌方。',
    cause: '长时间降雨、地下水丰富且排泄不畅、土体软化、顺坡向基岩面（滑移面）。',
    mechanism: '类似深基坑塌方的近乎垂直剪切破坏，而非典型的圆弧滑动。',
    damageStats: {
      length: 17.9,
      width: 11.0,
      area: 184.3,
      depth: 9.0
    },
    environment: {
      rainfall: 36.4, // Avg mm
      geology: '花岗岩残积土，下伏风化基岩'
    },
    measuresUsed: [
      '新筑台阶形边坡',
      '新建排水口',
      '加固/翻新相邻区域护坡',
      '注浆加固'
    ],
    lessonsLearned: [
      '需重视路基内部排水系统的有效性，特别是地下水丰富路段。',
      '对于高填方路基，应加强对基底软化和深层滑移的监测。',
      '花岗岩残积土遇水软化特性明显，需加强防水措施。'
    ],
    imageUrl: 'https://via.placeholder.com/600x400?text=Case+Image' // Placeholder
  },
  {
    id: 'case-002',
    title: '某山区高速公路高边坡垮塌',
    date: '2023年7月',
    location: '西南山区某高速 K230+100',
    description: '强降雨诱发顺层岩质边坡滑塌，阻断交通。',
    cause: '岩体破碎，降雨入渗降低裂隙面强度。',
    mechanism: '顺层平面滑动。',
    damageStats: {
      length: 45,
      width: 15,
      area: 675,
      depth: 12
    },
    environment: {
      rainfall: 120,
      geology: '砂泥岩互层'
    },
    measuresUsed: [
      '清理塌方体',
      '抗滑桩加固',
      '锚索框格梁'
    ],
    lessonsLearned: [
      '顺层边坡需重点关注锚固深度。',
      '快速清理需配合大型机械，并注意二次塌方风险。'
    ]
  }
];

// Mock data for the history library
export const HISTORICAL_CASES: HistoricalCase[] = [
    {
        id: 'h001',
        roadLevel: 'highway',
        subgradeType: 'fill',
        rockType: 'granite',
        compaction: 92,
        avgRainfall7Day: 120,
        avgGroundwater7Day: 1.2,
        actualDisasterType: '路基损毁/塌方 (Destroyed)',
        actualMeasures: ['nm2', 'm3'], // Foam soil + Anti-slide
        successRate: 0.95
    },
    {
        id: 'h002',
        roadLevel: 'first',
        subgradeType: 'cut',
        rockType: 'clay',
        compaction: 94,
        avgRainfall7Day: 80,
        avgGroundwater7Day: 3.0,
        actualDisasterType: '中度沉降/开裂 (Medium)',
        actualMeasures: ['nm1'], // Polymer
        successRate: 0.98
    },
    {
        id: 'h003',
        roadLevel: 'second',
        subgradeType: 'half',
        rockType: 'soft_rock',
        compaction: 90,
        avgRainfall7Day: 150,
        avgGroundwater7Day: 0.8,
        actualDisasterType: '严重破坏/滑移 (Severe)',
        actualMeasures: ['nm5', 'm5'], // Micro-piles + Anchors
        successRate: 0.92
    }
];