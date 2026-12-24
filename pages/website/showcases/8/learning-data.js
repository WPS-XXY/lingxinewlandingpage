window.QINGTENG_LEARNING = {
  metadata: {
    'gaokao-functions-derivatives': { grade: '高三', questionTypes: ['选择题', '填空题', '解答题'] },
    'gaokao-math-mock-2025': { grade: '高三', questionTypes: ['选择题', '填空题', '解答题'] },
    'gaokao-conic-sections-templates': { grade: '高三', questionTypes: ['解答题'] },
    'kaoyan-vocab-roots': { grade: '考研', questionTypes: ['词汇题'] },
    'kaoyan-confusing-words': { grade: '考研', questionTypes: ['词汇题'] },
    'zhongkao-narrative-writing': { grade: '初三', questionTypes: ['写作题'] },
    'zhongkao-opening-ending': { grade: '初三', questionTypes: ['写作题'] },
    'english-writing-patterns': { grade: '高三', questionTypes: ['写作题'] },
    'physics-buoyancy-courseware': { grade: '初二', questionTypes: ['实验探究', '概念理解'] },
    'math-sin-graph-courseware': { grade: '高一', questionTypes: ['概念理解'] },
    'biology-cell-life-courseware': { grade: '初二', questionTypes: ['实验探究', '概念理解'] },
    'wenyanwen-120-words': { grade: '初三', questionTypes: ['词汇题'] }
  },
  questions: [
    {
      id: 'function-01', resourceId: 'gaokao-functions-derivatives',
      question: '函数 f(x)=x³−3x 的递增区间是？',
      options: ['(−∞,−1) 和 (1,+∞)', '(−1,1)', '(0,+∞)', '(−∞,0)'], answer: 0,
      explanation: 'f′(x)=3x²−3。令 f′(x)>0，得到 x<−1 或 x>1。'
    },
    {
      id: 'function-02', resourceId: 'gaokao-functions-derivatives',
      question: '讨论函数 f(x)=xˣ 的单调性时，首先应确定什么？',
      options: ['值域为全体实数', '定义域为 x>0', '函数恒为偶函数', '导数恒大于零'], answer: 1,
      explanation: '先写 xˣ=eˣˡⁿˣ，因此定义域为 x>0，再用对数求导。'
    },
    {
      id: 'mock-01', resourceId: 'gaokao-math-mock-2025',
      question: '计算 2−4 的结果是？',
      options: ['2', '−2', '6', '−6'], answer: 1,
      explanation: '2−4=−2。'
    },
    {
      id: 'mock-02', resourceId: 'gaokao-math-mock-2025',
      question: '若 f(x)=x³−3x²，则 f′(2) 等于？',
      options: ['−3', '0', '3', '12'], answer: 1,
      explanation: 'f′(x)=3x²−6x，代入 x=2 得 12−12=0。'
    },
    {
      id: 'conic-01', resourceId: 'gaokao-conic-sections-templates',
      question: '椭圆 x²/25+y²/9=1 的半焦距 c 是？',
      options: ['2', '3', '4', '5'], answer: 2,
      explanation: 'c²=a²−b²=25−9=16，所以 c=4。'
    },
    {
      id: 'conic-02', resourceId: 'gaokao-conic-sections-templates',
      question: '上述椭圆上一点到两个焦点的距离之和为？',
      options: ['5', '8', '10', '12'], answer: 2,
      explanation: '椭圆定义给出距离之和为 2a；a=5，所以结果为 10。'
    },
    {
      id: 'vocab-01', resourceId: 'kaoyan-vocab-roots',
      question: 'abnormal 中前缀 ab- 表示什么含义？',
      options: ['共同', '偏离', '向下', '重复'], answer: 1,
      explanation: 'ab- 有“离开、偏离”之意，abnormal 即“偏离常态的”。'
    },
    {
      id: 'vocab-02', resourceId: 'kaoyan-vocab-roots',
      question: 'transform 在考研英语核心词义中通常表示？',
      options: ['改变、转换', '保持、维持', '推迟、延期', '拒绝、否认'], answer: 0,
      explanation: 'trans- 表示“跨越、转换”，transform 的核心义为“改变、转换”。'
    },
    {
      id: 'confusing-01', resourceId: 'kaoyan-confusing-words',
      question: '选择正确词语：The new policy will ___ the final result.',
      options: ['affect', 'effect', 'advice', 'advise'], answer: 0,
      explanation: '此处需要谓语动词；affect 是“影响”的动词，effect 通常作名词。'
    },
    {
      id: 'confusing-02', resourceId: 'kaoyan-confusing-words',
      question: 'advice 的词性与可数性是什么？',
      options: ['可数名词', '不可数名词', '及物动词', '形容词'], answer: 1,
      explanation: 'advice 是不可数名词，可说 a piece of advice；advise 才是动词。'
    },
    {
      id: 'narrative-01', resourceId: 'zhongkao-narrative-writing',
      question: '下列哪一项最符合记叙文“小而真”的选材原则？',
      options: ['外婆晾衣服时反复抚平衣角的小动作', '空泛罗列感人事迹', '堆砌从未经历的宏大场面', '只写抽象赞美而不叙事'], answer: 0,
      explanation: '真实细节能承载情感；一个反复出现的小动作比空泛赞美更具体可感。'
    },
    {
      id: 'narrative-02', resourceId: 'zhongkao-narrative-writing',
      question: '细节描写“三步法”的正确顺序是？',
      options: ['扣题→找点→放大', '找点→放大→扣题', '放大→扣题→找点', '找点→扣题→放大'], answer: 1,
      explanation: '先找可写的细节点，再调动感官放大，最后扣回文章题意。'
    },
    {
      id: 'opening-01', resourceId: 'zhongkao-opening-ending',
      question: '考场作文开头更合适的处理是？',
      options: ['约 30—80 字并尽快入题', '铺陈半页后再点题', '只摘抄材料而不表态', '使用越多套话越好'], answer: 0,
      explanation: '开头宜简洁入题，约 30—80 字完成情境与观点的建立。'
    },
    {
      id: 'opening-02', resourceId: 'zhongkao-opening-ending',
      question: '作文结尾最基本的作用是？',
      options: ['引入全新论点', '重复所有论据', '回扣主题并自然收束', '刻意留下逻辑矛盾'], answer: 2,
      explanation: '结尾应回应开头和中心，不另起炉灶，也不机械重复。'
    },
    {
      id: 'english-writing-01', resourceId: 'english-writing-patterns',
      question: '一封完整的英文邀请信通常必须包含哪组信息？',
      options: ['时间、地点、事件与期待', '只有称呼和署名', '只写个人成绩', '只写天气和家庭'], answer: 0,
      explanation: '邀请对象需要明确何时、何地、参加什么活动，以及邀请人的期待。'
    },
    {
      id: 'english-writing-02', resourceId: 'english-writing-patterns',
      question: '英文建议信更合适的表达方式是？',
      options: ['命令对方必须照做', '给出具体建议并保持真诚礼貌', '只罗列问题而不给建议', '使用夸张承诺代替行动'], answer: 1,
      explanation: '建议信要可执行，同时注意读者关系和礼貌语气。'
    },
    {
      id: 'buoyancy-01', resourceId: 'physics-buoyancy-courseware',
      question: '阿基米德原理的公式是？',
      options: ['F浮=ρ液gh', 'F浮=G物−V排', 'F浮=ρ液gV排', 'F浮=mv'], answer: 2,
      explanation: '浮力等于排开液体所受的重力，即 F浮=G排=ρ液gV排。'
    },
    {
      id: 'buoyancy-02', resourceId: 'physics-buoyancy-courseware',
      question: '物体在液面上静止漂浮时，浮力与重力的关系是？',
      options: ['F浮=G物', 'F浮>G物', 'F浮<G物', '无法比较'], answer: 0,
      explanation: '物体静止漂浮时受力平衡，竖直方向上的浮力与重力大小相等。'
    },
    {
      id: 'sin-01', resourceId: 'math-sin-graph-courseware',
      question: 'sin(π/6) 的值是？',
      options: ['0', '1/2', '√3/2', '1'], answer: 1,
      explanation: '由特殊角三角函数值可知 sin(π/6)=1/2。'
    },
    {
      id: 'sin-02', resourceId: 'math-sin-graph-courseware',
      question: '函数 y=sin x 取得最大值 1 时，x 的集合是？',
      options: ['x=2kπ', 'x=π/2+2kπ', 'x=π+2kπ', 'x=3π/2+2kπ'], answer: 1,
      explanation: '正弦函数在 x=π/2+2kπ（k∈Z）时取得最大值 1。'
    },
    {
      id: 'cell-01', resourceId: 'biology-cell-life-courseware',
      question: '细胞膜控制物质进出的特点称为？',
      options: ['完全封闭', '选择透过性', '自由扩散所有物质', '主动制造所有养分'], answer: 1,
      explanation: '细胞膜具有选择透过性，能有选择地控制物质进出细胞。'
    },
    {
      id: 'cell-02', resourceId: 'biology-cell-life-courseware',
      question: '在细胞生命活动中，线粒体的主要作用是？',
      options: ['储存遗传信息', '合成细胞壁', '参与能量转换', '决定细胞形状'], answer: 2,
      explanation: '线粒体参与呼吸作用和能量转换，为生命活动提供可利用的能量。'
    },
    {
      id: 'wenyan-01', resourceId: 'wenyanwen-120-words',
      question: '文言实词“走”在“弃甲曳兵而走”中的古义是？',
      options: ['行走', '跑、逃跑', '前往', '经过'], answer: 1,
      explanation: '“走”在古汉语中常指“跑”，此处结合语境为逃跑。'
    },
    {
      id: 'wenyan-02', resourceId: 'wenyanwen-120-words',
      question: '文言实词“汤”在“及其日中如探汤”中的意思是？',
      options: ['菜汤', '热水', '河流', '药草'], answer: 1,
      explanation: '古汉语中的“汤”常指热水，不能按现代“菜汤”理解。'
    }
  ]
};
