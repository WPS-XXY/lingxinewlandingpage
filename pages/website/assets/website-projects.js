// Recent projects share one identity across conversation, canvas and standalone site.
window.websiteProjects = new Map(Object.entries({
  'cnc-dash': {
    title: '机加生产异常仪表盘', published: true,
    prompt: '做一个机加工车间的生产异常仪表盘，能按设备查看运行状态、异常告警和变化趋势。',
    answer: '已生成车间异常仪表盘。选择一台机床，就能查看这台设备的负载、告警和异常趋势。'
  },
  'daily-log': {
    title: '每日工作日志复盘工具', published: false,
    prompt: '帮我做个工作日志，把今天的待办、专注计时和下班前的复盘放在一起。',
    answer: '工作日志已生成。完成任务后勾选待办，完成进度会同步更新。复盘内容会保存在当前浏览器。'
  },
  'gala-rsvp': {
    title: '年会活动报名与签到', published: true,
    prompt: '为公司年会做一个蓝金色的报名页，放上活动流程，现场能用报名编号签到。',
    answer: '年会网站已生成。填写姓名和部门即可领取报名编号，签到时在同一浏览器输入编号即可。'
  },
  'edu-quiz': {
    title: '高三错题与费曼测验', published: false,
    prompt: '把高三物理错题做成复习网页，先重做题目，再用自己的话解释解题思路。',
    answer: '已整理成错题练习页。先选答案，再对照解析，用费曼测验检查自己能否讲清楚。'
  },
  'finance-board': {
    title: 'Q4 经营与财报分析看板', published: true, path: 'showcases/13/index.html',
    prompt: '把经营数据做成按季度查看的财报看板。', answer: '看板已生成，可以对比各季度的营收与净利润。'
  }
}).map(([id, project]) => [id, {
  ...project, id,
  page: project.path || 'projects/' + id + '.html',
  session: 'fullstack-cloud.html?from=website&app=' + id + '&tab=preview'
}]));

// Publish changes belong to the current preview tab only.
for (const site of window.websiteProjects.values()) {
  const key = 'lingxi:website:published:' + site.id;
  const initial = site.published;
  Object.defineProperty(site, 'published', {
    get() {
      try { return (sessionStorage.getItem(key) ?? String(initial)) === 'true'; }
      catch { return initial; }
    },
    set(value) {
      try { sessionStorage.setItem(key, String(value)); } catch {}
    }
  });
}
