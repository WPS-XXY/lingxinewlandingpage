(() => {
  "use strict";

  const data = window.COURSE_DATA;
  if (!data) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="noscript">课程内容未能载入，请确认 course-data.js 与本页位于同一目录。</div>');
    return;
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  const cnNumbers = ["一", "二", "三", "四", "五"];
  const readingTabNames = { original: "原文", translation: "译文", analysis: "赏析", keywords: "重点字词" };

  const icons = {
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
    cross: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'
  };

  const STORAGE_KEY = "chibifu-learning-v2";
  const paragraphIds = data.paragraphs.map(paragraph => paragraph.id);

  function normalizeAnswers(value) {
    const source = Array.isArray(value) ? value : [];
    return data.quizQuestions.map((question, index) => {
      const answer = source[index];
      return Number.isInteger(answer) && answer >= 0 && answer < question.options.length ? answer : null;
    });
  }

  function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateOffsetKey(offset) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    return dateKey(date);
  }

  function defaultLearningState() {
    const demo = data.demoLearning || {};
    return {
      lectureSeen: Boolean(demo.lectureSeen),
      readParagraphIds: Array.isArray(demo.readParagraphIds) ? demo.readParagraphIds.filter(id => paragraphIds.includes(id)) : [],
      latestAnswers: normalizeAnswers(demo.latestAnswers),
      studyDates: Array.isArray(demo.studyDayOffsets) ? demo.studyDayOffsets.filter(offset => Number.isInteger(offset) && offset >= 0 && offset <= 365).map(dateOffsetKey) : []
    };
  }

  function loadLearningState() {
    const fallback = defaultLearningState();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || saved.version !== 1) return fallback;
      return {
        lectureSeen: Boolean(saved.lectureSeen),
        readParagraphIds: Array.isArray(saved.readParagraphIds) ? saved.readParagraphIds.filter(id => paragraphIds.includes(id)) : [],
        latestAnswers: normalizeAnswers(saved.latestAnswers),
        studyDates: Array.isArray(saved.studyDates) ? saved.studyDates.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)) : []
      };
    } catch {
      return fallback;
    }
  }

  let learningState = loadLearningState();
  let readParagraphs = new Set(learningState.readParagraphIds);
  let currentParagraph = 0;
  let readingTab = "original";
  let activeVocab = "tongjia";
  let lectureSeen = learningState.lectureSeen;
  let lectureTab = "map";

  function calculateStreak() {
    const days = new Set(learningState.studyDates);
    let offset = days.has(dateOffsetKey(0)) ? 0 : 1;
    let streak = 0;
    while (days.has(dateOffsetKey(offset))) {
      streak += 1;
      offset += 1;
    }
    return streak;
  }

  function learningMetrics() {
    const latest = normalizeAnswers(learningState.latestAnswers);
    const answered = latest.filter(answer => answer !== null).length;
    const correct = latest.reduce((sum, answer, index) => sum + (answer !== null && answer === data.quizQuestions[index].answer ? 1 : 0), 0);
    const mastered = (lectureSeen ? 1 : 0) + readParagraphs.size + correct;
    return { latest, answered, correct, mastered, totalTasks: paragraphIds.length + data.quizQuestions.length + 1 };
  }

  function saveLearningState() {
    learningState.lectureSeen = lectureSeen;
    learningState.readParagraphIds = [...readParagraphs];
    learningState.studyDates = [...new Set([dateKey(), ...learningState.studyDates])].sort();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...learningState }));
    } catch {
      /* 无存储权限时保留当前页面内存状态，不影响学习流程。 */
    }
  }

  function renderLectureState() {
    $("#lecture-state").textContent = lectureSeen ? "已预习 · 点击再次展开" : "点击展开讲义";
    $("#lecture-progress-bar").style.transform = lectureSeen ? "scaleX(1)" : "scaleX(0)";
  }

  function renderLearningStats() {
    const metrics = learningMetrics();
    const accuracy = metrics.answered ? Math.round(metrics.correct / metrics.answered * 100) : null;
    const mastery = Math.round(metrics.mastered / metrics.totalTasks * 100);
    const streak = calculateStreak();
    const wrong = metrics.answered - metrics.correct;
    const pending = data.quizQuestions.length - metrics.answered;

    $("#stat-accuracy").textContent = accuracy === null ? "—" : `${accuracy}%`;
    $("#stat-accuracy-note").textContent = metrics.answered ? `${metrics.correct} / ${metrics.answered} 题答对` : "尚未作答";
    $("#stat-mastery").textContent = `${mastery}%`;
    $("#stat-mastery-note").textContent = `${metrics.mastered} / ${metrics.totalTasks} 项掌握`;
    $("#stat-streak").innerHTML = `${streak}<em>天</em>`;
    $("#stat-streak-note").textContent = streak ? "连续学习记录" : "今日可开始学习";
    $("#mastery-caption").textContent = `${metrics.mastered} / ${metrics.totalTasks} 项`;
    $("#mastery-progress-bar").style.transform = `scaleX(${metrics.mastered / metrics.totalTasks})`;
    $("#mastery-progress").setAttribute("aria-valuenow", String(metrics.mastered));
    $("#mastery-progress").setAttribute("aria-valuetext", `共 ${metrics.totalTasks} 项，已掌握 ${metrics.mastered} 项，掌握度 ${mastery}%`);
    $("#feedback-summary").textContent = `${metrics.answered} / ${data.quizQuestions.length} 题已答`;
    $("#feedback-correct").textContent = String(metrics.correct);
    $("#feedback-wrong").textContent = String(wrong);
    $("#feedback-pending").textContent = String(pending);

    const chartLabel = `共 ${data.quizQuestions.length} 题，答对 ${metrics.correct} 题，答错 ${wrong} 题，未答 ${pending} 题`;
    $("#feedback-bars").setAttribute("aria-label", chartLabel);
    $("#feedback-bars").innerHTML = metrics.latest.map((answer, index) => {
      const state = answer === null ? "pending" : answer === data.quizQuestions[index].answer ? "correct" : "wrong";
      const label = `第 ${index + 1} 题${state === "correct" ? "答对" : state === "wrong" ? "答错" : "未答"}`;
      return `<span class="feedback-segment is-${state}" title="${label}"></span>`;
    }).join("");
  }

  const paragraphList = $("#paragraph-list");
  const readingArticle = $("#reading-article");
  const vocabTabs = $("#vocab-tabs");
  const vocabPanel = $("#vocab-panel");
  const lectureDialog = $("#lecture-dialog");
  const quizDialog = $("#quiz-dialog");
  const quizBody = $("#quiz-body");
  const quizFooter = $("#quiz-footer");
  const quizProgress = $("#quiz-progress");

  function renderParagraphList() {
    paragraphList.innerHTML = data.paragraphs.map((paragraph, index) => {
      const active = index === currentParagraph;
      const read = readParagraphs.has(paragraph.id);
      return `<button class="paragraph-tab${active ? " is-active" : ""}" type="button" role="tab" id="paragraph-tab-${index}" aria-selected="${active}" aria-controls="reading-article" tabindex="${active ? 0 : -1}" data-paragraph="${index}">
        <span class="paragraph-number">${cnNumbers[index]}</span>
        <span class="paragraph-meta"><small>第${cnNumbers[index]}段${read ? " · 已读" : ""}</small><strong>${esc(paragraph.label)}</strong></span>
        <span class="paragraph-mood">${esc(paragraph.mood)}</span>
        <span class="paragraph-arrow" aria-hidden="true">→</span>
      </button>`;
    }).join("");
  }

  function sourceNote(kind, source) {
    return `<div class="content-source"><span>${kind}</span><cite>${source}</cite></div>`;
  }

  function readingContent(paragraph) {
    if (readingTab === "translation") return `${sourceNote("译文", "课程辅助解读")}<div class="content-prose">${esc(paragraph.translation)}</div>`;
    if (readingTab === "analysis") return `${sourceNote("赏析", "课程自拟解析")}<div class="content-prose">${esc(paragraph.analysis)}</div>`;
    if (readingTab === "keywords") {
      return `${sourceNote("重点字词", "课程整理 · 依据课文语境")}<ul class="keyword-list">${paragraph.keyWords.map(item => `<li><b>${esc(item.term)}</b><span>${esc(item.note)}</span></li>`).join("")}</ul>`;
    }
    return `${sourceNote("原文", "宋 · 苏轼《赤壁赋》")}<div class="original-passage">${esc(paragraph.text)}</div>`;
  }

  function renderReadingArticle() {
    const paragraph = data.paragraphs[currentParagraph];
    readingArticle.setAttribute("role", "tabpanel");
    readingArticle.setAttribute("aria-labelledby", `paragraph-tab-${currentParagraph}`);
    readingArticle.innerHTML = `
      <div class="article-topline"><span>第${cnNumbers[currentParagraph]}段 · ${esc(paragraph.label)}</span><span class="article-mood">${esc(paragraph.mood)}</span></div>
      <h3 class="article-title">${esc(paragraph.title)}</h3>
      <div class="reading-tabs" role="tablist" aria-label="本段学习内容">
        ${Object.entries(readingTabNames).map(([key, label]) => `<button class="reading-tab${readingTab === key ? " is-active" : ""}" type="button" role="tab" aria-selected="${readingTab === key}" tabindex="${readingTab === key ? 0 : -1}" data-reading-tab="${key}">${label}</button>`).join("")}
      </div>
      <div class="reading-content" role="tabpanel">${readingContent(paragraph)}</div>
      <div class="related-row"><span>本段关联</span>${paragraph.related.map(id => {
        const card = data.vocabCards.find(item => item.id === id);
        return `<button class="related-link" type="button" data-vocab-link="${esc(id)}">${esc(card.title)}</button>`;
      }).join("")}</div>
      <div class="article-actions">
        <button class="primary-action" type="button" data-open-quiz><span>开始随堂小测</span><b aria-hidden="true">→</b></button>
        <a class="text-action" href="#quotes">看名句赏析 <span aria-hidden="true">→</span></a>
      </div>`;
  }

  function selectParagraph(index, focus = false) {
    currentParagraph = Math.max(0, Math.min(data.paragraphs.length - 1, index));
    readParagraphs.add(data.paragraphs[currentParagraph].id);
    saveLearningState();
    renderLearningStats();
    readingTab = "original";
    renderParagraphList();
    renderReadingArticle();
    renderVocabTabs();
    if (focus) $(`[data-paragraph="${currentParagraph}"]`, paragraphList)?.focus();
  }

  function renderVocabTabs() {
    const related = data.paragraphs[currentParagraph].related;
    vocabTabs.innerHTML = data.vocabCards.map(card => {
      const active = card.id === activeVocab;
      const isRelated = related.includes(card.id);
      return `<button class="vocab-tab${active ? " is-active" : ""}" type="button" role="tab" id="vocab-tab-${esc(card.id)}" aria-selected="${active}" aria-controls="vocab-panel" tabindex="${active ? 0 : -1}" data-vocab="${esc(card.id)}">
        <span>${esc(card.title)}</span>${isRelated ? '<span class="related-dot">本段</span>' : ""}<small>${esc(card.subtitle.split(" · ")[0])}</small>
      </button>`;
    }).join("");
  }

  function renderVocabPanel() {
    const card = data.vocabCards.find(item => item.id === activeVocab) || data.vocabCards[0];
    vocabPanel.setAttribute("role", "tabpanel");
    vocabPanel.setAttribute("aria-labelledby", `vocab-tab-${card.id}`);
    vocabPanel.innerHTML = `<header class="vocab-panel-header"><h3>${esc(card.title)}</h3><p>${esc(card.subtitle)}</p></header>
      <div class="vocab-items">${card.items.map(item => `<article class="vocab-item"><b>${esc(item.term)}</b><p>${esc(item.note)}</p></article>`).join("")}</div>`;
  }

  function selectVocab(id, focus = false) {
    if (!data.vocabCards.some(card => card.id === id)) return;
    activeVocab = id;
    renderVocabTabs();
    renderVocabPanel();
    if (focus) $(`[data-vocab="${id}"]`, vocabTabs)?.focus();
  }

  function renderStaticCourseContent() {
    $("#gujin-rows").innerHTML = data.gujinTable.map(row => `<tr><td>${esc(row.word)}</td><td>${esc(row.example)}</td><td>${esc(row.old)}</td><td>${esc(row.now)}</td></tr>`).join("");
    $("#vocab-tip").textContent = data.vocabTip;

    $("#quotes-grid").innerHTML = data.famousLines.map(line => `<figure class="quote-item"><blockquote>“${esc(line.quote)}”</blockquote><figcaption class="quote-source">${esc(line.source)}</figcaption><p class="quote-note">${esc(line.note)}</p></figure>`).join("");

    $("#objectives-list").innerHTML = data.objectives.map((item, index) => `<li><span class="list-index">${cnNumbers[index]}</span><div><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></div></li>`).join("");
    $("#discussion-list").innerHTML = data.discussionQuestions.map((question, index) => `<li><span class="list-index">${cnNumbers[index]}</span><span>${esc(question)}</span></li>`).join("");
    $("#homework-list").innerHTML = data.homework.map(item => `<li>${esc(item)}</li>`).join("");

    $("#author-facts").innerHTML = data.authorFacts.map(item => `<article class="author-fact"><h4>${esc(item.term)}</h4><p>${esc(item.note)}</p></article>`).join("");
    $("#mindmap-branches").innerHTML = data.mindMap.map(branch => `<article class="mind-branch"><h4>${esc(branch.title)}</h4><ul>${branch.items.map(item => `<li>${esc(item)}</li>`).join("")}</ul></article>`).join("");
    $("#lecture-lines").innerHTML = data.famousLines.map(line => `<article class="lecture-line"><blockquote>“${esc(line.quote)}”</blockquote><span>${esc(line.source)}</span><p>${esc(line.note)}</p></article>`).join("");
  }

  function openDialog(dialog) {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  }

  function setLectureTab(tab, focus = false) {
    lectureTab = tab === "lines" ? "lines" : "map";
    $$('[data-lecture-tab]').forEach(button => {
      const active = button.dataset.lectureTab === lectureTab;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus();
    });
    $("#lecture-map-panel").hidden = lectureTab !== "map";
    $("#lecture-lines-panel").hidden = lectureTab !== "lines";
  }

  function openLecture(tab = "map") {
    if (quizDialog.open) closeDialog(quizDialog);
    lectureSeen = true;
    renderLectureState();
    saveLearningState();
    renderLearningStats();
    setLectureTab(tab);
    openDialog(lectureDialog);
  }

  paragraphList.addEventListener("click", event => {
    const button = event.target.closest("[data-paragraph]");
    if (button) selectParagraph(Number(button.dataset.paragraph));
  });

  paragraphList.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = currentParagraph;
    if (["ArrowRight", "ArrowDown"].includes(event.key)) next = (currentParagraph + 1) % data.paragraphs.length;
    if (["ArrowLeft", "ArrowUp"].includes(event.key)) next = (currentParagraph - 1 + data.paragraphs.length) % data.paragraphs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = data.paragraphs.length - 1;
    selectParagraph(next, true);
  });

  readingArticle.addEventListener("click", event => {
    const tabButton = event.target.closest("[data-reading-tab]");
    if (tabButton) {
      readingTab = tabButton.dataset.readingTab;
      renderReadingArticle();
      $(`[data-reading-tab="${readingTab}"]`, readingArticle)?.focus();
      return;
    }
    const vocabLink = event.target.closest("[data-vocab-link]");
    if (vocabLink) {
      selectVocab(vocabLink.dataset.vocabLink);
      $("#vocab").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  readingArticle.addEventListener("keydown", event => {
    const current = event.target.closest("[data-reading-tab]");
    if (!current || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const keys = Object.keys(readingTabNames);
    let index = keys.indexOf(readingTab);
    if (event.key === "ArrowRight") index = (index + 1) % keys.length;
    if (event.key === "ArrowLeft") index = (index - 1 + keys.length) % keys.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = keys.length - 1;
    readingTab = keys[index];
    renderReadingArticle();
    $(`[data-reading-tab="${readingTab}"]`, readingArticle)?.focus();
  });

  vocabTabs.addEventListener("click", event => {
    const button = event.target.closest("[data-vocab]");
    if (button) selectVocab(button.dataset.vocab);
  });

  vocabTabs.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let index = data.vocabCards.findIndex(card => card.id === activeVocab);
    if (["ArrowRight", "ArrowDown"].includes(event.key)) index = (index + 1) % data.vocabCards.length;
    if (["ArrowLeft", "ArrowUp"].includes(event.key)) index = (index - 1 + data.vocabCards.length) % data.vocabCards.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = data.vocabCards.length - 1;
    selectVocab(data.vocabCards[index].id, true);
  });

  $("#open-lecture").addEventListener("click", () => openLecture("map"));
  $("#mobile-open-lecture").addEventListener("click", () => openLecture("map"));
  $("#open-quotes-lecture").addEventListener("click", () => openLecture("lines"));
  $$('[data-lecture-tab]').forEach(button => button.addEventListener("click", () => setLectureTab(button.dataset.lectureTab)));
  $(".lecture-tabs").addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    setLectureTab(lectureTab === "map" ? "lines" : "map", true);
  });

  $$('[data-close-dialog]').forEach(button => button.addEventListener("click", () => closeDialog(button.closest("dialog"))));
  [lectureDialog, quizDialog].forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  $("#lecture-to-reading").addEventListener("click", () => {
    closeDialog(lectureDialog);
    $("#reading").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* 小测：选项、答案和解析均读取同一份 quizQuestions 数据。 */
  let answers = data.quizQuestions.map(() => null);
  let quizIndex = 0;
  let quizDone = false;

  function resetQuiz() {
    answers = data.quizQuestions.map(() => null);
    quizIndex = 0;
    quizDone = false;
  }

  function openQuiz() {
    if (lectureDialog.open) closeDialog(lectureDialog);
    resetQuiz();
    renderQuiz();
    openDialog(quizDialog);
  }

  function renderQuizProgress() {
    quizProgress.innerHTML = data.quizQuestions.map((question, index) => {
      const answer = answers[index];
      let className = "progress-step";
      let content = String(index + 1);
      if (answer !== null) {
        const correct = answer === question.answer;
        className += correct ? " is-correct" : " is-wrong";
        content = correct ? icons.check : icons.cross;
      } else if (index === quizIndex && !quizDone) {
        className += " is-now";
      }
      return `<span class="${className}" aria-label="第 ${index + 1} 题${answer === null ? "未作答" : answer === question.answer ? "正确" : "错误"}">${content}</span>`;
    }).join("") + `<span class="progress-label">${quizDone ? "已完成" : `第 ${quizIndex + 1} / ${data.quizQuestions.length} 题`}</span>`;
  }

  function renderQuestion() {
    const question = data.quizQuestions[quizIndex];
    const chosen = answers[quizIndex];
    const answered = chosen !== null;
    const correct = answered && chosen === question.answer;
    const last = quizIndex === data.quizQuestions.length - 1;

    quizBody.innerHTML = `<p class="question-kicker">第 ${quizIndex + 1} 题 · 文言基础与文意理解</p>
      <h3 class="question-stem">${esc(question.stem)}</h3>
      <div class="quiz-options" role="group" aria-label="第 ${quizIndex + 1} 题选项">
        ${question.options.map((option, index) => {
          let state = "";
          if (answered && index === question.answer) state = "correct";
          else if (answered && index === chosen) state = "wrong";
          const dim = answered && !state;
          return `<button class="quiz-option" type="button" data-option="${index}" ${state ? `data-state="${state}"` : ""} ${dim ? 'data-dim="true"' : ""} ${answered ? 'data-locked="true" aria-disabled="true"' : ""} aria-pressed="${chosen === index}">
            <span class="option-letter">${data.OPTION_LETTERS[index]}</span><span class="option-copy">${esc(option)}</span>
            ${state ? `<span class="option-status">${state === "correct" ? icons.check : icons.cross}</span>` : ""}
          </button>`;
        }).join("")}
      </div>
      ${answered ? `<div class="quiz-feedback ${correct ? "is-correct" : "is-wrong"}"><strong>${correct ? "回答正确" : `回答错误，正确答案是 ${data.OPTION_LETTERS[question.answer]}`}</strong><p><b>解析：</b>${esc(question.explanation)}</p></div>` : '<p class="quiz-hint" style="color:var(--ink-soft);margin-top:18px">选择一个选项后，将立即显示批改与解析</p>'}`;

    quizFooter.innerHTML = `<button class="primary-action quiz-next" type="button" data-quiz-next ${answered ? "" : "disabled"}><span>${answered ? (last ? "查看成绩" : "下一题") : "请选择一个选项"}</span>${answered ? '<b aria-hidden="true">→</b>' : ""}</button>`;
  }

  function quizResult() {
    const total = data.quizQuestions.length;
    const correct = data.quizQuestions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0);
    if (correct === total) return { correct, total, title: "全部答对，古文功底扎实！", body: "对文意与文言知识的把握都很到位，课上可以试着给同学讲讲“主客问答”的妙处。" };
    if (correct === total - 1) return { correct, total, title: "答对 2 题，表现不错！", body: "再回看一遍错题解析，结合第三、四段原文加深理解，下一轮就能满分。" };
    return { correct, total, title: `答对 ${correct} 题，再温习一下讲义吧`, body: "建议先打开“核心讲义”回顾知识点导图，再回来挑战一次，一定会更好。" };
  }

  function renderResult() {
    const result = quizResult();
    quizBody.innerHTML = `<div class="result-panel"><div class="result-score"><strong>${result.correct}</strong><span> / ${result.total}</span></div><h3>${esc(result.title)}</h3><p>${esc(result.body)}</p>
      <ul class="result-review">${data.quizQuestions.map((question, index) => {
        const answer = answers[index];
        const correct = answer === question.answer;
        return `<li><span class="review-mark${correct ? "" : " is-wrong"}">${correct ? icons.check : icons.cross}</span><span>第 ${index + 1} 题：你的答案 <b>${answer === null ? "未作答" : data.OPTION_LETTERS[answer]}</b> · 正确答案 ${data.OPTION_LETTERS[question.answer]}</span></li>`;
      }).join("")}</ul></div>`;
    quizFooter.innerHTML = `<div class="result-actions"><button class="secondary-action" type="button" data-quiz-retry>再测一次</button><button class="primary-action" type="button" data-quiz-lecture><span>回到核心讲义</span><b aria-hidden="true">→</b></button></div>`;
  }

  function renderQuiz() {
    renderQuizProgress();
    if (quizDone) renderResult();
    else renderQuestion();
  }

  quizBody.addEventListener("click", event => {
    const option = event.target.closest("[data-option]");
    if (!option || answers[quizIndex] !== null || quizDone) return;
    answers[quizIndex] = Number(option.dataset.option);
    learningState.latestAnswers = [...answers];
    saveLearningState();
    renderLearningStats();
    renderQuiz();
    const feedback = $(".quiz-feedback", quizBody);
    if (feedback) feedback.scrollIntoView({ block: "nearest", behavior: "auto" });
  });

  quizFooter.addEventListener("click", event => {
    if (event.target.closest("[data-quiz-next]")) {
      if (answers[quizIndex] === null) return;
      if (quizIndex === data.quizQuestions.length - 1) quizDone = true;
      else quizIndex += 1;
      renderQuiz();
      quizBody.scrollTop = 0;
      return;
    }
    if (event.target.closest("[data-quiz-retry]")) {
      resetQuiz();
      renderQuiz();
      return;
    }
    if (event.target.closest("[data-quiz-lecture]")) openLecture("map");
  });

  document.addEventListener("click", event => {
    if (event.target.closest("[data-open-quiz]")) openQuiz();
  });
  $("#open-quiz").addEventListener("click", openQuiz);
  $("#mobile-open-quiz").addEventListener("click", openQuiz);
  $("#open-quiz-bottom").addEventListener("click", openQuiz);
  $("#lecture-to-quiz").addEventListener("click", openQuiz);

  renderLectureState();
  renderLearningStats();
  renderParagraphList();
  renderReadingArticle();
  renderVocabTabs();
  renderVocabPanel();
  renderStaticCourseContent();
  setLectureTab("map");
})();
