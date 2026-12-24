const websiteScenes = [
  { badge:'经营汇报', title:'从表格到交互式数据看板', desc:'导入 Excel 表格，按季度筛选数据，直观对比营收与利润变化', cta:'创建看板', example:'看经营看板', id:'13', feedback:'已切换到第四季度' },
  { badge:'备课与讲评', title:'将教学资料转为互动课件', desc:'上传试卷和答案，支持圈画批注、逐步揭晓解题思路与解析', cta:'创建课件', example:'体验课堂讲评', id:'teacher-quiz', feedback:'已揭晓第 10 题答案' },
  { badge:'发布与分享', title:'发布你的网站，与更多人分享', desc:'生成专属访问链接，支持微信分享，在手机和电脑上随时浏览', cta:'发布网站', example:'看手机效果', id:'21', feedback:'链接已复制，可分享给朋友' }
];

function createBannerDemo(stage) {
  const frame = document.createElement('div');
  frame.className = 'dual-demo';
  const feedback = document.createElement('div');
  feedback.className = 'demo-feedback';
  feedback.innerHTML = '<img src="assets/banner/success.svg" alt=""><span></span>';
  stage.replaceChildren(frame, feedback);
  new ResizeObserver(([entry]) => {
    stage.style.setProperty('--scale', Math.max(0, Math.min(entry.contentRect.width / 554, (entry.contentRect.height - 74) / 150)));
  }).observe(stage);

  function panel(icon, title, action, body) {
    return `<section><header><img src="${icon}" alt="">${title}<em>${action}</em></header>${body}</section>`;
  }
  // Quarterly totals from 经营罗盘, in 万元.
  const quarters = [[268.5,58.6],[305.2,72.9],[331.8,82.1],[379.1,98.8]];
  function sheet(step) {
    const rows = [['','A','B','C'],['1','季度','营收(万)','净利润(万)'],...quarters.map((q,i)=>[i+2,'Q'+(i+1),...q])];
    const grid = rows.flat().map(cell => `<span>${cell}</span>`).join('');
    const left = panel('assets/banner/excel_doc_cloud.svg','季度财报.xlsx','',`<div class="cells">${grid}</div>`);
    const last = step === 5;
    const totals = last ? quarters[3] : [0,1].map(j=>quarters.reduce((n,q)=>n+q[j],0).toLocaleString('en-US',{maximumFractionDigits:1}));
    const bars = quarters.map(([rev,profit],i)=>`<div><i style="height:${rev/10}px"></i><i style="height:${profit/10}px"></i><span>Q${i+1}</span></div>`).join('');
    return [left,panel('assets/banner/chart_line.svg','季度经营分析',last?'第四季度 ▾':'全年 ▾',
      `<div class="numbers"><div>营收（万元）<strong>${totals[0]}</strong></div><div>净利润（万元）<strong>${totals[1]}</strong></div></div><div class="wb-bars">${bars}</div>`+
      (step===4?'<aside>全年<br>第四季度</aside>':''))];
  }
  function lesson(step) {
    const paper = panel('../../assets/icons/fmt_docx_40.svg','语文周测.docx','七年级',
      '<div class="wb-paper"><b>阅读与鉴赏</b><div>10. 结合语境，品析第①段中加点词语的表达效果。</div><p>翻老鹰岩，越盘蛇溪</p></div>');
    const answer = step===5 ? '写出行军的艰难，突出红军勇往直前的气势。' : step>=3 ? '想一想，翻山、越溪要克服哪些困难？' : '「翻」和「越」好在哪里？';
    const lesson = panel('assets/banner/attachment-monitor.svg','语文讲评室','10 / 21',
      `<div class="wb-lesson"><b><i>翻</i>老鹰岩，<i>越</i>盘蛇溪</b><div>${answer}</div><span>思路</span><span>答案</span></div>`);
    return [paper,lesson];
  }
  function publish(step) {
    const left = panel('assets/banner/attachment-monitor.svg','网页预览',step===0?'发布':step===1?'发布中…':'✓ 已发布',
      `<div class="wb-dali">大理慢行记<small>四天三晚 · 每日路线</small></div><footer>${step<2?'古城　喜洲　洱海':step===2?'复制链接':'✓ 链接已复制'}</footer>`);
    const days = ['古城落日','喜洲稻田','洱海日出','古城慢早'];
    return [left,panel('assets/banner/attachment-monitor.svg','手机看攻略','4 天 3 晚',
      `<div class="wb-route"><div class="wb-dali">大理慢行记<small>${days[step===5?1:0]}</small></div><div>${days.map((d,i)=>`<div>0${i+1}　${d}</div>`).join('')}</div></div>`)];
  }
  const paths = [
    [[40,88],[53,85],[204,148],[511,32],[496,84],[496,85]],
    [[40,85],[165,117],[373,142],[386,138],[453,141],[455,142]],
    [[193,32],[201,32],[125,151],[131,151],[479,94],[480,94]]
  ];
  let lastKey;
  return (index,elapsed) => {
    const step = [850,1650,2450,3350,4450].filter(t=>elapsed>=t).length;
    const start = index===2 ? 2450 : 4450;
    feedback.classList.toggle('visible', elapsed >= start && elapsed < start+1800);
    const key = index+'-'+step;
    if (lastKey===key) return;
    if (frame.dataset.scene !== String(index)) {
      frame.innerHTML = '<div></div><b class="transfer">→</b><div></div><span class="pointer"></span>';
    }
    feedback.lastElementChild.textContent = websiteScenes[index].feedback;
    lastKey = key;
    frame.dataset.scene = index;
    frame.dataset.step = step;
    [sheet,lesson,publish][index](step).forEach((html,i)=>{
      const slot = frame.children[i*2];
      if (slot.lastMarkup === html) return;
      slot.innerHTML = html;
      slot.lastMarkup = html;
    });
    const [x,y] = paths[index][step];
    frame.lastElementChild.style.transform = `translate(${x}px,${y}px)`;
  };
}
