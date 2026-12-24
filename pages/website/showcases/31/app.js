"use strict";

const letters = [
  {
    id: "effort",
    number: "01",
    theme: "给努力的你",
    memory: "那盏陪你到很晚的灯",
    excerpt: "那些准时赴约、耐心听完一句话的时刻",
    postscript: "今晚不必再盘点什么，给热茶留一点凉下来的时间。",
    recipient: "致一直认真生活的你",
    title: "你认真走过的，都算数。",
    blessing: "这一年，你把许多普通的日子认真过完，也在没人看见的时候，一次次把散落的心情收拾好。愿新的一年，你不必总用结果证明自己；那些准时赴约、耐心听完一句话、累了仍愿意善待自己的时刻，都值得被好好记在心里。",
    action: "今晚写下三件「今年我做得不错的小事」，不用很大。"
  },
  {
    id: "courage",
    number: "02",
    theme: "给想出发的你",
    memory: "那条一直没敢走的路",
    excerpt: "路会在迈步之后慢慢清楚",
    postscript: "第一步可以很小，小到只够自己看见，也算出发。",
    recipient: "致心里藏着一个念头的你",
    title: "去试试，答案会在路上。",
    blessing: "愿你在新的一年，给那个想了很久的念头留一点位置。不必等到万事俱备，也不必先成为更勇敢的人；可以只是查一次路线、写下第一行计划，或告诉朋友一件真正想做的事。路会在迈步之后慢慢清楚，而你本来就拥有重新选择方向的权利。",
    action: "选一个惦记已久的念头，为它留出半小时，只做第一步。"
  },
  {
    id: "rest",
    number: "03",
    theme: "给需要休息的你",
    memory: "那个终于慢下来的午后",
    excerpt: "哪怕只是慢慢生活，也在认真过日子",
    postscript: "愿你有个不设闹钟的清晨，和一段无人催促的路。",
    recipient: "致忙了很久、也该歇歇的你",
    title: "休息，也是生活正经的一部分。",
    blessing: "这一年辛苦了。愿你在新的一年，不必把疲惫解释成不够努力，也不必把休息排到所有事情之后。该停下的时候，就安心喝一杯热饮、早睡一晚、晒晒太阳。你不是因为高效才值得被照顾；哪怕只是慢慢生活，也同样是在认真过日子。",
    action: "找一个不用赶时间的午后，留给自己。"
  },
  {
    id: "curiosity",
    number: "04",
    theme: "给保持好奇的你",
    memory: "那扇让你停下过的窗",
    excerpt: "让世界始终留有一扇窗",
    postscript: "下次遇到陌生的小店，不妨推门看看窗边有什么。",
    recipient: "致愿意对世界多问一句的你",
    title: "给世界留一点新鲜。",
    blessing: "愿你一直保有被小事打动、被问题吸引的能力。新的一年，可以读一本陌生领域的书，换一条路回家，也可以坦然说出「这个我还不知道」。好奇不是一定要找到标准答案，而是让世界始终留有一扇窗，让新的想法、新的朋友和新的自己有机会进来。",
    action: "找一家没去过的街角小店，带着一个好奇的问题去坐坐。"
  },
  {
    id: "connection",
    number: "05",
    theme: "给珍惜相聚的你",
    memory: "那张总留着位置的小桌",
    excerpt: "总有一盏灯、一句话，让你们彼此惦记",
    postscript: "把想见面的人记进日历，不必等到一个隆重的理由。",
    recipient: "致把惦记放进日常的你",
    title: "常见面，也常被惦记。",
    blessing: "谢谢你曾在忙碌里回过一次消息，在相聚时认真看向彼此，也在平凡日子里记得分享一口好吃的。愿新的一年，你与珍惜的人不只在节日里问候，还能常见面、慢慢聊。即使相隔很远，也总有一盏灯、一句话，让你们知道彼此仍然惦记。",
    action: "给一位想念的人发条消息，只问：「最近有什么开心的小事？」"
  },
  {
    id: "tomorrow",
    number: "06",
    theme: "给期待明天的你",
    memory: "那页还没写完的日历",
    excerpt: "好消息也许正在路上，而你已经在走",
    postscript: "给日历上那个普通日子，起一个只有你懂的名字。",
    recipient: "致愿意相信下一页的你",
    title: "明天，会有新的光亮。",
    blessing: "明天不必一下子变得完美，它只需要比今天多一点你期待的东西。愿新的一年，有些计划如愿，也有些意外比计划更温柔；愿你在等待的时候仍能好好吃饭、认真睡觉，保留对生活的兴致。好消息也许正在路上，而你已经在往那里走。",
    action: "在日历上圈一个普通日子，安排一件只让自己期待的小事。"
  }
];

const memoryScenes = [
  { id: "lamp", asset: "assets/memory-lamp.svg", title: "那盏灯", caption: "总有一盏灯，记得你认真过的晚上。", tilt: "-1.4deg" },
  { id: "road", asset: "assets/memory-road.svg", title: "那条路", caption: "有些路，走过了才知道自己想往哪里去。", tilt: "1.2deg" },
  { id: "window", asset: "assets/memory-window.svg", title: "那扇窗", caption: "那些偶然看见的景色，替平凡日子留了光。", tilt: "-0.7deg" }
];

const fortuneTiers = [
  {
    id: "stretch",
    number: "01",
    name: "舒展签",
    blessing: "愿新的一年，你有一些不必赶时间的空隙，能把肩膀放下来，慢慢把一杯水喝完。",
    welfare: "给自己留一个不用赶时间的午后。"
  },
  {
    id: "route",
    number: "02",
    name: "顺路签",
    blessing: "愿那些被搁下一段的念头，还能在一个普通的傍晚重新被你想起；不必奔跑，顺着自己的节奏走就好。",
    welfare: "下次回家换一条没走过的路。"
  },
  {
    id: "warmcup",
    number: "03",
    name: "热饮签",
    blessing: "愿忙乱的日子里，总有一点能握住的温度：刚泡好的茶、熟悉的声音，或一句不用解释的关心。",
    welfare: "给今天留一杯慢慢喝完的热饮。"
  },
  {
    id: "sleep",
    number: "04",
    name: "好眠签",
    blessing: "愿夜晚把白天的声响轻轻收起来，让你不必在熄灯后继续清点待办；睡饱之后，事情会更容易一点。",
    welfare: "今晚提前半小时关灯。"
  },
  {
    id: "hello",
    number: "05",
    name: "联络签",
    blessing: "愿你想念的人，也恰好有一点想起你的空闲；一句简短的问候，就够把久未更新的近况接上。",
    welfare: "给想念的人发一句「最近还好吗」。"
  },
  {
    id: "curious",
    number: "06",
    name: "好奇签",
    blessing: "愿世界继续留一些你不熟悉的角落：一页陌生的书、一个新问题、一次没有标准答案的闲聊。",
    welfare: "读一页陌生领域的书。"
  },
  {
    id: "together",
    number: "07",
    name: "小聚签",
    blessing: "愿你和珍惜的人，不必等到隆重的理由才见面；一张小桌、一顿家常饭，也能把日子坐得暖一点。",
    welfare: "约一个人吃顿不赶时间的饭。"
  },
  {
    id: "date",
    number: "08",
    name: "明日签",
    blessing: "愿日历上不只有截止日期，也有一个只让你期待的小记号；等待的过程，也可以过得有滋有味。",
    welfare: "在日历上圈一个只期待的小日子。"
  }
];

const FORTUNE_STORAGE_KEY = "new-year-fortune-v1";
const fortuneById = new Map(fortuneTiers.map(tier => [tier.id, tier]));
const allFortuneIds = fortuneTiers.map(tier => tier.id);

function emptyFortuneState() {
  return { pool: [...allFortuneIds], draws: [] };
}

function sanitizeFortuneState(value) {
  const result = emptyFortuneState();
  if (!value || typeof value !== "object" || Array.isArray(value)) return result;
  const seenDraws = new Set();
  const draws = Array.isArray(value.draws) ? value.draws.filter(record => {
    if (!record || !fortuneById.has(record.id) || typeof record.at !== "string") return false;
    if (seenDraws.has(record.id)) return false;
    seenDraws.add(record.id);
    return true;
  }).map(record => ({ id: record.id, at: record.at })) : [];
  const seenPool = new Set();
  const pool = Array.isArray(value.pool) ? value.pool.filter(id => {
    if (!fortuneById.has(id) || seenDraws.has(id) || seenPool.has(id)) return false;
    seenPool.add(id);
    return true;
  }) : [];
  const known = new Set([...seenDraws, ...pool]);
  allFortuneIds.forEach(id => { if (!known.has(id)) pool.push(id); });
  return { pool, draws };
}

function loadFortune() {
  try {
    return sanitizeFortuneState(JSON.parse(localStorage.getItem(FORTUNE_STORAGE_KEY) || "null"));
  } catch (error) {
    return emptyFortuneState();
  }
}

function persistFortune() {
  try {
    localStorage.setItem(FORTUNE_STORAGE_KEY, JSON.stringify(fortuneState));
    return true;
  } catch (error) {
    showToast("当前浏览器无法保存抽取记录，本次结果仅在当前页面有效。", 5000);
    return false;
  }
}

function uniformIndex(length) {
  if (length <= 1) return 0;
  if (window.crypto?.getRandomValues) {
    const max = 0x100000000;
    const limit = max - (max % length);
    const value = new Uint32Array(1);
    do { window.crypto.getRandomValues(value); } while (value[0] >= limit);
    return value[0] % length;
  }
  return Math.floor(Math.random() * length);
}

function formatDrawTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "本机记录";
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

const STORAGE_KEY = "new-year-letters-v1";
const letterById = new Map(letters.map(letter => [letter.id, letter]));
const desk = document.getElementById("letterDesk");
const readingDialog = document.getElementById("readingDialog");
const archiveDialog = document.getElementById("archiveDialog");
const howDialog = document.getElementById("howDialog");
const directoryDialog = document.getElementById("directoryDialog");
const directoryList = document.getElementById("directoryList");
const resetDialog = document.getElementById("resetDialog");
const fallbackDialog = document.getElementById("fallbackDialog");
const fallbackImage = document.getElementById("fallbackImage");
const saveButton = document.getElementById("saveLetter");
const saveStatus = document.getElementById("saveStatus");
const openArchiveButton = document.getElementById("openArchive");
const openDirectoryButton = document.getElementById("openDirectory");
const toggleFortuneButton = document.getElementById("toggleFortune");
const heroView = document.querySelector(".hero");
const fortuneView = document.getElementById("fortuneView");
const openBoxButton = document.getElementById("openBox");
const fortuneStatus = document.getElementById("fortuneStatus");
const fortuneResultDialog = document.getElementById("fortuneResultDialog");
const fortuneRecordsDialog = document.getElementById("fortuneRecordsDialog");
const fortuneResetDialog = document.getElementById("fortuneResetDialog");
let opened = loadOpened();
let fortuneState = loadFortune();
let currentLetter = null;
let currentTrigger = null;
let opening = false;
let saving = false;
let archiveSaving = false;
let drawing = false;
let fortuneResetFromRecords = false;
let activeView = "letters";
let saveOperation = 0;
let toastTimer = 0;

function loadOpened() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, date]) => letterById.has(id) && typeof date === "string"));
  } catch (error) {
    return {};
  }
}

function persistOpened() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
    return true;
  } catch (error) {
    showToast("当前浏览器无法保存本机记录，本次仍可正常阅读。", 5000);
    return false;
  }
}

function stampSVG(id) {
  const art = {
    effort: '<path d="M11 55 26 32l9 12 8-10 17 21Z"/><path d="m21 39 5 3 4-4M39 40l4 3 4-5"/><path class="stamp-accent" d="M48 23a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"/>',
    courage: '<path d="M12 52h48M16 52a20 20 0 0 1 40 0"/><path class="stamp-accent" d="M46 43a10 10 0 0 1-20 0Z"/><path d="M36 18v7M20 25l5 5M52 25l-5 5M13 37h7M52 37h7M20 59h32"/>',
    rest: '<path d="M36 58V28M36 39c-13 0-17-7-17-14 10-1 17 4 17 14ZM36 47c13 0 18-7 18-15-11-1-18 5-18 15Z"/><path d="M27 58h18M30 62h12"/><path class="stamp-accent" d="M35 22c-6-5-3-11 1-13 5 5 4 10-1 13Z"/>',
    curiosity: '<rect x="15" y="18" width="42" height="40" rx="1"/><path d="M36 18v40M15 39h42"/><path class="stamp-accent" d="M29 30a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"/><path d="m41 52 6-8 7 8M19 62h34"/>',
    connection: '<path d="M20 29h30v20a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12Z"/><path d="M50 33h5a8 8 0 0 1 0 16h-6M17 64h39"/><path d="M28 24c-4-5 4-6 0-12M39 24c-4-5 4-6 0-12"/><path class="stamp-accent" d="M27 39h16v3H27z"/>',
    tomorrow: '<path d="M13 60c10-9 13-20 20-32M59 60c-9-10-11-20-23-32M25 60c5-11 7-19 11-26M47 60c-4-10-6-18-11-26"/><path class="stamp-accent" d="M48 22a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"/><path d="M13 43h8M51 43h9M15 62h44"/>'
  };
  return `<svg class="stamp" viewBox="0 0 72 88" aria-hidden="true"><rect class="stamp-border" x="2" y="2" width="68" height="84" rx="1"/><rect class="stamp-inner" x="7" y="7" width="58" height="65" rx="1"/><g class="stamp-art">${art[id]}</g><text x="36" y="82">新年</text></svg>`;
}

function envelopeSVG() {
  return '<svg class="envelope-base" viewBox="0 0 262 158" preserveAspectRatio="none" aria-hidden="true"><rect class="paper-fill" x="1" y="1" width="260" height="156" rx="2"/><path class="paper-lines" d="m1 156 88-68q42-33 84 0l88 68M1 2l88 77q42 36 84 0L261 2"/><rect class="paper-edge" x="1" y="1" width="260" height="156" rx="2"/></svg>';
}

function renderMemoryScenes() {
  const container = document.getElementById("memoryScenes");
  container.innerHTML = "";
  memoryScenes.forEach(scene => {
    const figure = document.createElement("figure");
    figure.className = "memory-frame";
    figure.style.setProperty("--tilt", scene.tilt);
    figure.innerHTML = `<div class="memory-photo"><img src="${scene.asset}" alt="${scene.title}：${scene.caption}" width="1200" height="800" loading="lazy" decoding="async"></div><figcaption><strong>${scene.title}</strong><span>${scene.caption}</span></figcaption>`;
    container.appendChild(figure);
  });
}

function setDeskMemory(letter) {
  document.getElementById("deskMemoryText").textContent = letter.memory;
}

function resetDeskMemory() {
  document.getElementById("deskMemoryText").textContent = "回忆，不一定是大事。";
}

function setupMemoryReveal() {
  const section = document.getElementById("memorySection");
  if (!section || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
  section.classList.add("memory-reveal-ready");
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    section.classList.add("is-visible");
    observer.disconnect();
  }, { threshold: 0.16 });
  observer.observe(section);
}

function renderDesk() {
  desk.innerHTML = "";
  for (let index = 0; index < letters.length; index += 2) {
    const pair = document.createElement("div");
    pair.className = "letter-pair";
    letters.slice(index, index + 2).forEach(letter => {
      const isRead = Boolean(opened[letter.id]);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `envelope${isRead ? " is-read" : ""}`;
      button.dataset.id = letter.id;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", `${letter.theme}，${isRead ? "已拆，重读这封来信" : "未拆，打开这封来信"}`);
      button.innerHTML = `<span class="letter-peek" aria-hidden="true"></span>${envelopeSVG()}<span class="envelope-flap" aria-hidden="true"></span>${stampSVG(letter.id)}<span class="envelope-theme">${letter.theme}</span><span class="envelope-index" aria-hidden="true">新年来信 · 亲启</span><span class="seal" aria-hidden="true">信</span><span class="read-postmark" aria-hidden="true">已拆</span>`;
      button.addEventListener("click", () => openLetter(letter.id, button));
      button.addEventListener("mouseenter", () => setDeskMemory(letter));
      button.addEventListener("focus", () => setDeskMemory(letter));
      button.addEventListener("mouseleave", resetDeskMemory);
      button.addEventListener("blur", resetDeskMemory);
      pair.appendChild(button);
    });
    desk.appendChild(pair);
  }
  updateCounts();
}

function updateCounts() {
  const count = Object.keys(opened).filter(id => letterById.has(id)).length;
  document.getElementById("archiveCount").textContent = String(count);
  document.getElementById("archiveCount").setAttribute("aria-label", `已拆 ${count} 封`);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resetSaveState() {
  saveOperation += 1;
  saving = false;
  saveButton.disabled = false;
  saveButton.querySelector("span").textContent = "保存这封来信";
  saveStatus.textContent = "";
  saveStatus.classList.remove("is-error");
}

function openLetter(id, trigger) {
  if (opening || readingDialog.open) return;
  const letter = letterById.get(id);
  if (!letter) return;
  const selectedEnvelope = desk.querySelector(`.envelope[data-id="${id}"]`);
  setDeskMemory(letter);
  currentLetter = letter;
  currentTrigger = trigger;
  resetSaveState();
  if (directoryDialog.open) directoryDialog.close();

  if (opened[id] || prefersReducedMotion()) {
    if (!opened[id]) markRead(id, selectedEnvelope);
    showReading(letter);
    return;
  }

  opening = true;
  desk.setAttribute("aria-busy", "true");
  document.getElementById("deskNoteText").textContent = "封口正在展开，新年的一角露出来了…";
  const buttons = [...desk.querySelectorAll(".envelope")];
  buttons.forEach(button => {
    button.disabled = true;
    button.classList.add(button === selectedEnvelope ? "is-selected" : "is-muted");
  });
  selectedEnvelope.classList.add("is-opening");
  selectedEnvelope.setAttribute("aria-label", `${letter.theme}，正在展开来信`);

  window.setTimeout(() => {
    markRead(id, selectedEnvelope);
    opening = false;
    desk.removeAttribute("aria-busy");
    buttons.forEach(button => { button.disabled = false; });
    showReading(letter);
  }, 800);
}

function markRead(id, button) {
  if (!opened[id]) {
    opened[id] = new Date().toISOString();
    persistOpened();
  }
  if (button) {
    button.classList.add("is-read");
    button.setAttribute("aria-label", `${letterById.get(id).theme}，已拆，重读这封来信`);
  }
  updateCounts();
}

function showReading(letter) {
  document.getElementById("letterIssue").textContent = `第 ${letter.number} 封 / 新年有信`;
  document.getElementById("letterTheme").textContent = letter.theme;
  document.getElementById("recipient").textContent = letter.recipient;
  document.getElementById("readingTitle").textContent = letter.title;
  document.getElementById("blessing").textContent = letter.blessing;
  document.getElementById("smallAction").textContent = letter.action;
  document.getElementById("postscript").textContent = letter.postscript;
  document.getElementById("readingStamp").innerHTML = stampSVG(letter.id);
  resetSaveState();
  if (!readingDialog.open) readingDialog.showModal();
  readingDialog.scrollTop = 0;
  document.getElementById("closeReading").focus({ preventScroll: true });
}

function clearOpeningState() {
  opening = false;
  desk.removeAttribute("aria-busy");
  document.getElementById("deskNoteText").textContent = "点一封信，看看新年想对你说什么";
  resetDeskMemory();
  desk.querySelectorAll(".envelope").forEach(button => {
    button.disabled = false;
    button.classList.remove("is-selected", "is-muted", "is-opening");
  });
}

function showToast(message, duration = 3200) {
  const toast = document.getElementById("toast");
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), duration);
}

function renderDirectory() {
  directoryList.innerHTML = "";
  letters.forEach(letter => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "directory-item";
    button.dataset.id = letter.id;
    button.setAttribute("aria-label", `从目录打开第 ${letter.number} 封，${letter.theme}`);
    button.innerHTML = `<span class="directory-number">${letter.number}</span><span class="directory-main"><strong>${letter.theme}</strong><em>${letter.excerpt}</em></span><span class="directory-open">拆这封</span>`;
    button.addEventListener("click", () => {
      directoryDialog.close();
      openLetter(letter.id, openDirectoryButton);
    });
    directoryList.appendChild(button);
  });
}

function renderArchive() {
  const list = document.getElementById("archiveList");
  const readLetters = letters.filter(letter => opened[letter.id]);
  if (!readLetters.length) {
    list.innerHTML = '<div class="archive-empty"><svg viewBox="0 0 64 52" aria-hidden="true"><rect x="4" y="5" width="56" height="40"/><path d="m4 5 28 24L60 5M4 45l20-19M60 45 40 26"/></svg><p>信纸还空着，回到桌面选一个心情</p></div>';
    return;
  }
  list.innerHTML = "";
  readLetters.forEach(letter => {
    const date = new Date(opened[letter.id]);
    const dateText = Number.isNaN(date.getTime()) ? "已在本机拆开" : `${date.getMonth() + 1} 月 ${date.getDate()} 日拆开`;
    const row = document.createElement("div");
    row.className = "archive-row";
    const readButton = document.createElement("button");
    readButton.type = "button";
    readButton.className = "archive-item";
    readButton.setAttribute("aria-label", `重读第 ${letter.number} 封，${letter.theme}，${dateText}`);
    readButton.innerHTML = `${stampSVG(letter.id)}<span><strong>${letter.number} ${letter.theme}</strong><span class="archive-excerpt">${letter.excerpt}</span><small class="archive-date">${dateText}</small></span><span class="read-again">再读</span>`;
    readButton.addEventListener("click", () => {
      currentLetter = letter;
      currentTrigger = openArchiveButton;
      archiveDialog.close();
      showReading(letter);
    });
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "archive-save";
    saveButton.setAttribute("aria-label", `保存第 ${letter.number} 封，${letter.theme}`);
    saveButton.textContent = "保存";
    saveButton.addEventListener("click", () => saveFromArchive(letter, saveButton));
    row.append(readButton, saveButton);
    list.appendChild(row);
  });
}

function setSavingState(active) {
  saving = active;
  saveButton.disabled = active;
  saveButton.setAttribute("aria-busy", String(active));
  saveButton.querySelector("span").textContent = active ? "正在生成图片…" : "保存这封来信";
  if (active) {
    saveStatus.classList.remove("is-error");
    saveStatus.textContent = "正在排好信纸与邮票，请稍候。";
  }
}

async function produceLetterImage(letter) {
  const canvas = drawLetterCanvas(letter);
  return canvasToBlob(canvas);
}

function deliverLetterImage(letter, blob) {
  const url = URL.createObjectURL(blob);
  if ("download" in HTMLAnchorElement.prototype) {
    const link = document.createElement("a");
    link.href = url;
    link.download = `新年有信-${letter.theme}.png`;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    return "download";
  }
  fallbackImage.src = url;
  fallbackImage.alt = `${letter.theme}的完整新年来信`;
  fallbackDialog.showModal();
  return "fallback";
}

function finishReadingSave() {
  saving = false;
  saveButton.disabled = false;
  saveButton.removeAttribute("aria-busy");
}

async function saveCurrentLetter() {
  if (!currentLetter || saving) return;
  const letter = currentLetter;
  const operation = ++saveOperation;
  setSavingState(true);
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  try {
    const blob = await produceLetterImage(letter);
    if (operation !== saveOperation || currentLetter?.id !== letter.id) return;
    const mode = deliverLetterImage(letter, blob);
    finishReadingSave();
    saveButton.querySelector("span").textContent = "保存这封来信";
    if (mode === "download") {
      saveStatus.textContent = "已发起 PNG 下载，请在浏览器的下载记录中查看。";
      showToast("来信图片已发起下载");
    } else {
      saveStatus.textContent = "已转为适合长按或截图保存的视图。";
    }
  } catch (error) {
    if (operation !== saveOperation) return;
    finishReadingSave();
    saveButton.querySelector("span").textContent = "保存失败，点此重试";
    saveStatus.textContent = "图片未能生成。请重试；若仍失败，可直接截图保存当前信纸。";
    saveStatus.classList.add("is-error");
  }
}

async function saveFromArchive(letter, button) {
  if (archiveSaving) return;
  archiveSaving = true;
  button.disabled = true;
  button.textContent = "生成中…";
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  try {
    const blob = await produceLetterImage(letter);
    const mode = deliverLetterImage(letter, blob);
    button.textContent = "保存";
    showToast(mode === "download" ? "来信图片已发起下载" : "已打开截图保存视图");
  } catch (error) {
    button.textContent = "重试保存";
    showToast("图片未能生成，可点按钮重试。", 5000);
  } finally {
    archiveSaving = false;
    button.disabled = false;
  }
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (canvas.toBlob) {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("图片编码失败")), "image/png");
    } else {
      try {
        const data = canvas.toDataURL("image/png");
        const binary = atob(data.split(",")[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        resolve(new Blob([bytes], { type: "image/png" }));
      } catch (error) {
        reject(error);
      }
    }
  });
}

function drawLetterCanvas(letter) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("当前浏览器不支持画布");
  const ink = "#244C43";
  const soft = "#52675F";
  const terra = "#B85C38";
  ctx.fillStyle = "#FCF9F1";
  ctx.fillRect(0, 0, 1200, 1500);

  let seed = 2027;
  for (let i = 0; i < 1300; i += 1) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 1200;
    seed = (seed * 16807) % 2147483647;
    const y = seed % 1500;
    ctx.fillStyle = i % 3 ? "rgba(36,76,67,.022)" : "rgba(184,92,56,.025)";
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  ctx.strokeStyle = "rgba(36,76,67,.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(35, 35, 1130, 1280);
  ctx.strokeStyle = "rgba(184,92,56,.35)";
  ctx.beginPath(); ctx.moveTo(78, 182); ctx.lineTo(78, 1175); ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = '700 40px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillText("新年有信", 86, 105);
  ctx.fillStyle = soft;
  ctx.font = '22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`第 ${letter.number} 封 · ${letter.theme}`, 88, 145);
  ctx.strokeStyle = terra;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1040, 104, 55, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(1040, 104, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = '700 23px "Songti SC", "STSong", "SimSun", serif';
  ctx.textAlign = "center";
  ctx.fillText("新 年 亲 启", 1040, 112);
  ctx.textAlign = "left";
  ctx.strokeStyle = "rgba(36,76,67,.25)";
  ctx.beginPath(); ctx.moveTo(86, 184); ctx.lineTo(1114, 184); ctx.stroke();

  drawCanvasStamp(ctx, letter.id, 930, 235, 2.05);

  ctx.fillStyle = soft;
  ctx.font = '26px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(letter.recipient, 112, 278);
  ctx.fillStyle = ink;
  ctx.font = '700 54px "Songti SC", "STSong", "SimSun", serif';
  const afterTitle = wrapCanvasText(ctx, letter.title, 110, 358, 740, 78);

  ctx.fillStyle = ink;
  ctx.font = '32px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  const bodyStart = Math.max(afterTitle + 45, 470);
  const afterBody = wrapCanvasText(ctx, letter.blessing, 110, bodyStart, 990, 59);

  const actionTop = afterBody + 52;
  ctx.fillStyle = terra;
  ctx.fillRect(110, actionTop - 29, 6, 112);
  ctx.fillStyle = soft;
  ctx.font = '23px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("留给新年的一件小事", 142, actionTop);
  ctx.fillStyle = ink;
  ctx.font = '700 35px "Songti SC", "STSong", "SimSun", serif';
  const afterAction = wrapCanvasText(ctx, letter.action, 142, actionTop + 57, 900, 53);

  const postscriptTitleY = afterAction + 92;
  ctx.fillStyle = soft;
  ctx.font = '22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("信末附言", 110, postscriptTitleY);
  ctx.fillStyle = ink;
  ctx.font = '600 28px "Songti SC", "STSong", "SimSun", serif';
  wrapCanvasText(ctx, letter.postscript, 110, postscriptTitleY + 48, 940, 43);

  ctx.strokeStyle = "rgba(36,76,67,.25)";
  ctx.beginPath(); ctx.moveTo(110, 1175); ctx.lineTo(1090, 1175); ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = '600 25px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("新年有信 · 团队惊喜邮局", 110, 1230);
  ctx.fillStyle = soft;
  ctx.font = '22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("愿日常有光，来路有信", 110, 1275);
  ctx.textAlign = "right";
  ctx.fillText(letter.theme, 1090, 1275);
  ctx.textAlign = "left";
  return canvas;
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = "";
  let currentY = y;
  for (const character of text) {
    const test = line + character;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = character;
      currentY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY - lineHeight;
}

function drawCanvasStamp(ctx, id, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#FCF9F1";
  ctx.strokeStyle = "#B85C38";
  ctx.lineWidth = .7;
  ctx.setLineDash([2, 2]);
  ctx.fillRect(2, 2, 68, 84);
  ctx.strokeRect(2, 2, 68, 84);
  ctx.setLineDash([]);
  ctx.strokeStyle = "#244C43";
  ctx.lineWidth = .45;
  ctx.strokeRect(7, 7, 58, 65);
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const path = (commands, fill = false) => {
    const p = new Path2D(commands);
    if (fill) { ctx.fillStyle = "#B85C38"; ctx.fill(p); }
    else { ctx.strokeStyle = "#244C43"; ctx.stroke(p); }
  };
  if (id === "effort") {
    path("M11 55 L26 32 L35 44 L43 34 L60 55 Z");
    path("M21 39 L26 42 L30 38 M39 40 L43 43 L47 38");
    path("M48 23 A5 5 0 1 1 38 23 A5 5 0 1 1 48 23", true);
  } else if (id === "courage") {
    path("M12 52 H60 M16 52 A20 20 0 0 1 56 52 M36 18 V25 M20 25 L25 30 M52 25 L47 30 M13 37 H20 M52 37 H59 M20 59 H52");
    path("M46 43 A10 10 0 0 1 26 43 Z", true);
  } else if (id === "rest") {
    path("M36 58 V28 M36 39 C23 39 19 32 19 25 C29 24 36 29 36 39 Z M36 47 C49 47 54 40 54 32 C43 31 36 37 36 47 Z M27 58 H45 M30 62 H42");
    path("M35 22 C29 17 32 11 36 9 C41 14 40 19 35 22 Z", true);
  } else if (id === "curiosity") {
    path("M15 18 H57 V58 H15 Z M36 18 V58 M15 39 H57 M41 52 L47 44 L54 52 M19 62 H53");
    path("M29 30 A5 5 0 1 1 19 30 A5 5 0 1 1 29 30", true);
  } else if (id === "connection") {
    path("M20 29 H50 V49 A12 12 0 0 1 38 61 H32 A12 12 0 0 1 20 49 Z M50 33 H55 A8 8 0 0 1 55 49 H50 M17 64 H56 M28 24 C24 19 32 18 28 12 M39 24 C35 19 43 18 39 12");
    path("M27 39 H43 V42 H27 Z", true);
  } else {
    path("M13 60 C23 51 26 40 33 28 M59 60 C50 50 48 40 36 28 M25 60 C30 49 32 41 36 34 M47 60 C43 50 41 42 36 34 M13 43 H21 M51 43 H60 M15 62 H60");
    path("M48 22 A5 5 0 1 1 38 22 A5 5 0 1 1 48 22", true);
  }
  ctx.fillStyle = "#244C43";
  ctx.font = '700 9px "Songti SC", "STSong", "SimSun", serif';
  ctx.textAlign = "center";
  ctx.fillText("新年", 36, 82);
  ctx.restore();
}

function setFortuneStatus(text, isError = false) {
  fortuneStatus.textContent = text;
  fortuneStatus.classList.toggle("is-error", isError);
}

function renderRecentDraws() {
  const list = document.getElementById("recentDraws");
  list.innerHTML = "";
  if (!fortuneState.draws.length) {
    const empty = document.createElement("li");
    empty.className = "recent-empty";
    empty.textContent = "还没有抽取记录，点开盒子收下第一张。";
    list.appendChild(empty);
    return;
  }
  fortuneState.draws.slice(0, 3).forEach(record => {
    const tier = fortuneById.get(record.id);
    const item = document.createElement("li");
    item.innerHTML = `<span class="recent-number">${tier.number}</span><span><strong>${tier.name}</strong><em>${tier.welfare}</em></span><time>${formatDrawTime(record.at)}</time>`;
    list.appendChild(item);
  });
}

function renderFortune() {
  const drawn = fortuneState.draws.length;
  const remaining = fortuneState.pool.length;
  const depleted = remaining === 0;
  document.getElementById("drawCount").textContent = `${drawn} 次`;
  document.getElementById("remainingCount").textContent = `${remaining} 张`;
  document.getElementById("revealedCount").textContent = `${drawn}/8`;
  document.getElementById("oddsText").textContent = depleted
    ? "八档签已全部揭晓；重置后重新放回 8 张，每次仍从剩余签中等概率抽取。"
    : `每次从剩余 ${remaining} 张中等概率抽取，当前每张概率 1/${remaining}；抽出后不再放回。`;
  document.getElementById("boxLabel").textContent = depleted ? "八档好运签已抽完" : drawing ? "正在蓄光…" : "点开好运盒";
  document.getElementById("boxHint").textContent = depleted ? "重置后可重新开始" : "短暂蓄光后揭晓";
  document.getElementById("depletedReset").hidden = !depleted;
  openBoxButton.disabled = drawing || depleted;
  openBoxButton.setAttribute("aria-busy", String(drawing));
  renderRecentDraws();
}

function showFortuneResult(tier) {
  document.getElementById("fortuneResultIssue").textContent = `第 ${tier.number} 档 / 共 8 档`;
  document.getElementById("fortuneResultTitle").textContent = tier.name;
  document.getElementById("fortuneResultBlessing").textContent = tier.blessing;
  document.getElementById("fortuneResultWelfare").textContent = tier.welfare;
  document.getElementById("fortuneSealNumber").textContent = tier.number;
  fortuneResultDialog.showModal();
  document.getElementById("closeFortuneResult").focus({ preventScroll: true });
}

function renderFortuneRecords() {
  const list = document.getElementById("fortuneRecordList");
  list.innerHTML = "";
  if (!fortuneState.draws.length) {
    list.innerHTML = '<div class="fortune-empty">还没有抽取记录。点开好运盒，第一张签会留在这里。</div>';
    return;
  }
  fortuneState.draws.forEach(record => {
    const tier = fortuneById.get(record.id);
    const item = document.createElement("div");
    item.className = "fortune-record";
    item.innerHTML = `<span class="fortune-record-number">${tier.number}</span><span><strong>${tier.name}</strong><em>${tier.welfare}</em></span><time>${formatDrawTime(record.at)}</time>`;
    list.appendChild(item);
  });
}

function openFortuneReset() {
  if (drawing) return;
  fortuneResetFromRecords = fortuneRecordsDialog.open;
  if (fortuneRecordsDialog.open) fortuneRecordsDialog.close();
  fortuneResetDialog.showModal();
}

async function drawFortune() {
  if (drawing || !fortuneState.pool.length) return;
  drawing = true;
  openBoxButton.classList.add("is-charging");
  renderFortune();
  setFortuneStatus("好运盒正在蓄光…");
  await new Promise(resolve => setTimeout(resolve, prefersReducedMotion() ? 0 : 820));

  const index = uniformIndex(fortuneState.pool.length);
  const [id] = fortuneState.pool.splice(index, 1);
  fortuneState.draws.unshift({ id, at: new Date().toISOString() });
  const persisted = persistFortune();
  const tier = fortuneById.get(id);
  drawing = false;
  openBoxButton.classList.remove("is-charging");
  renderFortune();
  if (!fortuneState.pool.length) setFortuneStatus(persisted ? "八档好运签已抽完，重置后可重新开始。" : "八档好运签已抽完，但本机记录未能保存。", !persisted);
  else setFortuneStatus(persisted ? `抽到了「${tier.name}」，已收进本机记录。` : `抽到了「${tier.name}」，但本机记录未能保存。`, !persisted);
  showFortuneResult(tier);
}

function switchView(view, syncUrl = true) {
  if (drawing) return;
  activeView = view === "fortune" ? "fortune" : "letters";
  const isFortune = activeView === "fortune";
  heroView.hidden = isFortune;
  fortuneView.hidden = !isFortune;
  toggleFortuneButton.textContent = isFortune ? "返回来信" : "好运签";
  toggleFortuneButton.setAttribute("aria-label", isFortune ? "返回六封来信" : "打开好运签");
  if (syncUrl) {
    try {
      const url = new URL(window.location.href);
      if (isFortune) url.searchParams.set("view", "fortune");
      else url.searchParams.delete("view");
      window.history.replaceState(null, "", url.href);
    } catch (error) {
      // file:// preview may reject history updates; the visible view still works.
    }
  }
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

renderDesk();
renderDirectory();
renderMemoryScenes();
setupMemoryReveal();
renderFortune();
setFortuneStatus(fortuneState.pool.length ? `盒中还有 ${fortuneState.pool.length} 张签，随时可以点开。` : "八档好运签已抽完，重置后可重新开始。");
switchView(new URLSearchParams(window.location.search).get("view") === "fortune" ? "fortune" : "letters", false);

toggleFortuneButton.addEventListener("click", () => switchView(activeView === "fortune" ? "letters" : "fortune"));
openBoxButton.addEventListener("click", drawFortune);
document.getElementById("closeFortuneResult").addEventListener("click", () => fortuneResultDialog.close());
document.getElementById("openFortuneRecords").addEventListener("click", () => {
  if (drawing) return;
  renderFortuneRecords();
  fortuneRecordsDialog.showModal();
});
document.getElementById("askFortuneReset").addEventListener("click", openFortuneReset);
document.getElementById("depletedReset").addEventListener("click", openFortuneReset);
document.getElementById("cancelFortuneReset").addEventListener("click", () => {
  fortuneResetDialog.close();
  if (fortuneResetFromRecords) {
    renderFortuneRecords();
    fortuneRecordsDialog.showModal();
  }
  fortuneResetFromRecords = false;
});
document.getElementById("confirmFortuneReset").addEventListener("click", () => {
  try {
    localStorage.removeItem(FORTUNE_STORAGE_KEY);
    fortuneState = emptyFortuneState();
    renderFortune();
    setFortuneStatus("盒中还有 8 张签，随时可以点开。");
    fortuneResetDialog.close();
    fortuneResetFromRecords = false;
    showToast("好运签已重置，八档签全部回到盒中。", 3600);
  } catch (error) {
    fortuneResetDialog.close();
    showToast("抽取记录未能重置，请检查浏览器存储权限后重试。", 5000);
  }
});
fortuneResultDialog.addEventListener("close", () => {
  if (activeView !== "fortune") return;
  const target = openBoxButton.disabled ? document.getElementById("depletedReset") : openBoxButton;
  target.focus({ preventScroll: true });
});

openArchiveButton.addEventListener("click", () => {
  renderArchive();
  archiveDialog.showModal();
});
document.getElementById("openHow").addEventListener("click", () => howDialog.showModal());
openDirectoryButton.addEventListener("click", () => {
  renderDirectory();
  directoryDialog.showModal();
});
document.getElementById("howDone").addEventListener("click", () => {
  howDialog.close();
  const first = desk.querySelector(".envelope");
  first?.focus({ preventScroll: true });
  first?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
});
document.getElementById("closeReading").addEventListener("click", () => readingDialog.close());
saveButton.addEventListener("click", saveCurrentLetter);

readingDialog.addEventListener("close", () => {
  saveOperation += 1;
  saving = false;
  clearOpeningState();
  currentLetter = null;
  if (currentTrigger?.isConnected) currentTrigger.focus({ preventScroll: true });
});

for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close());
}

document.getElementById("askReset").addEventListener("click", () => {
  archiveDialog.close();
  resetDialog.showModal();
});
document.getElementById("cancelReset").addEventListener("click", () => {
  resetDialog.close();
  renderArchive();
  archiveDialog.showModal();
});
document.getElementById("confirmReset").addEventListener("click", () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    opened = {};
    renderDesk();
    resetDialog.close();
    showToast("本机记录已重置，六封信都恢复未读。", 3600);
  } catch (error) {
    resetDialog.close();
    renderArchive();
    archiveDialog.showModal();
    showToast("记录未能重置，请检查浏览器存储权限后重试。", 5000);
  }
});

fallbackDialog.addEventListener("close", () => {
  if (fallbackImage.src.startsWith("blob:")) URL.revokeObjectURL(fallbackImage.src);
  fallbackImage.removeAttribute("src");
});

for (const dialog of [archiveDialog, howDialog, directoryDialog, resetDialog, fallbackDialog, fortuneResultDialog, fortuneRecordsDialog, fortuneResetDialog]) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });
}
