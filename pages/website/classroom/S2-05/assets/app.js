/* 听写小达人 — 核心逻辑：听写流程 / 语音播放 / 逐字判分 / 笔顺动画 / 错字本 */
(function () {
  "use strict";

  /* ================= 工具 ================= */
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function toast(msg, ms) {
    var t = $("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.hidden = true; }, ms || 2200);
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate();
  }

  /* ================= 视图切换 ================= */
  var VIEWS = ["home", "practice", "result", "notebook"];
  function showView(name) {
    VIEWS.forEach(function (v) {
      $("view-" + v).hidden = (v !== name);
    });
    $("navHome").classList.toggle("active", name === "home");
    $("navNotebook").classList.toggle("active", name === "notebook");
    window.scrollTo(0, 0);
  }

  /* ================= 语音合成 ================= */
  var zhVoice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    zhVoice = vs.filter(function (v) { return /^zh/i.test(v.lang); })
      .sort(function (a, b) { /* 优先普通话 zh-CN */
        var ac = /zh([-_]CN|[-_]Hans)?/i.test(a.lang) ? 0 : 1;
        var bc = /zh([-_]CN|[-_]Hans)?/i.test(b.lang) ? 0 : 1;
        return ac - bc;
      })[0] || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener("voiceschanged", pickVoice)
      : (speechSynthesis.onvoiceschanged = pickVoice);
  }
  function speak(text, btn) {
    if (!window.speechSynthesis) { toast("当前浏览器不支持语音播放，请换 Chrome / Edge / Safari"); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = 0.72;               // 慢速，适合听写
      u.pitch = 1;
      if (zhVoice) u.voice = zhVoice;
      if (btn) {
        btn.classList.add("playing");
        u.onend = u.onerror = function () { btn.classList.remove("playing"); };
      }
      speechSynthesis.speak(u);
    } catch (e) { toast("语音播放失败：" + e.message); }
  }

  /* ================= 拼音规范与判分 ================= */
  function normPyBase(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[ǖǘǚǜ]/g, "v")            // 带调的ü先归一，避免去声调时丢掉两点
      .replace(/ü/g, "v")                  // lv / lü / lǜ 判为相同
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")     // 去声调符号
      .replace(/[^a-z]/g, "");             // 只留字母（空格、隔音符号、声调数字都忽略）
  }
  function chars(s) { return Array.from((s || "").replace(/[\s，,。、·\.!！?？]/g, "")); }

  /*
   * 判分：题目（w + p）与判分同源。
   * 返回 { pyOk, pyUnknown, toneNote, charCells:[{correct,user,status}], extra, allOk }
   */
  function judge(item, ans) {
    var res = { pyOk: false, pyUnknown: !!item.pyUnknown, charCells: [], extra: [], allOk: false };
    // —— 拼音：去声调比较（声调不判对错，界面已注明）——
    if (!res.pyUnknown) {
      res.pyOk = normPyBase(ans.py) === normPyBase(item.p) && ans.py.trim() !== "";
    }
    // —— 汉字：逐字对齐比较 ——
    var wordC = chars(item.w), userC = chars(ans.hz);
    var n = Math.max(wordC.length, userC.length);
    for (var i = 0; i < n; i++) {
      var c = wordC[i], u = userC[i];
      if (c === undefined) { res.extra.push(u); continue; }          // 多写
      if (u === undefined) { res.charCells.push({ correct: c, user: "", status: "miss" }); continue; } // 漏写
      res.charCells.push({ correct: c, user: u, status: u === c ? "good" : "bad" });
    }
    // 生僻字无法判拼音时，拼音不参与整词判定（结果页如实说明）
    res.allOk = (res.pyOk || res.pyUnknown) && res.extra.length === 0 &&
      res.charCells.every(function (c) { return c.status === "good"; });
    return res;
  }

  /* ================= 汉字拼音（自定义词表用） ================= */
  function wordPinyin(w) {
    var cs = chars(w), parts = [], unknown = false;
    cs.forEach(function (c) {
      if (CHAR_PINYIN[c]) parts.push(CHAR_PINYIN[c]);
      else { parts.push(""); unknown = true; }
    });
    return { p: parts.join(" "), unknown: unknown };
  }

  /* ================= 错字本（localStorage） ================= */
  var NB_KEY = "tingxie_notebook_v1";
  function loadNB() {
    try { return JSON.parse(localStorage.getItem(NB_KEY) || "[]"); } catch (e) { return []; }
  }
  function saveNB(list) {
    try { localStorage.setItem(NB_KEY, JSON.stringify(list)); } catch (e) { toast("错字本保存失败（浏览器存储不可用）"); }
    updateNbBadge();
  }
  function addWrongChars(item, judgeRes) {
    var nb = loadNB(), changed = false;
    judgeRes.charCells.forEach(function (cell) {
      if (cell.status !== "bad" && cell.status !== "miss") return;
      var pin = charPinyinInWord(item, cell.correct);
      var found = null;
      nb.forEach(function (e) { if (e.char === cell.correct) found = e; });
      if (found) { found.count++; found.last = todayStr(); }
      else {
        nb.push({ char: cell.correct, pin: pin, word: item.w, wordPin: item.p, count: 1, last: todayStr() });
      }
      changed = true;
    });
    if (changed) saveNB(nb);
    return changed;
  }
  function charPinyinInWord(item, ch) {
    var cs = chars(item.w), ps = item.p.split(/\s+/);
    for (var i = 0; i < cs.length; i++) if (cs[i] === ch) return ps[i] || CHAR_PINYIN[ch] || "";
    return CHAR_PINYIN[ch] || "";
  }
  function updateNbBadge() {
    var n = loadNB().length, b = $("nbBadge");
    b.hidden = n === 0; b.textContent = n > 99 ? "99+" : n;
  }

  /* ================= 笔顺动画（Hanzi Writer） ================= */
  var DATA_CDN = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2/";
  function charDataLoader(ch, onComplete, onFail) {
    fetch(DATA_CDN + encodeURIComponent(ch) + ".json")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { onComplete(d); })
      .catch(function () { onFail(ch); });
  }
  function makeStrokeWidget(ch) {
    var wrap = el("div", "stroke-widget");
    var target = el("div", "stroke-target");
    var btn = el("button", "btn-stroke", "▶ 播放笔顺");
    var writer = null;
    function fallback() {
      if (!target.classList.contains("stroke-target")) return;
      target.innerHTML = "";
      target.classList.remove("stroke-target");
      target.classList.add("stroke-fallback");
      target.textContent = ch;
      btn.disabled = true;
      btn.textContent = "笔顺需联网";
    }
    btn.addEventListener("click", function () {
      if (!writer) {
        if (!window.HanziWriter) { fallback(); return; }
        try {
          writer = HanziWriter.create(target, ch, {
            width: 104, height: 104, padding: 6,
            strokeAnimationSpeed: 1.1, delayBetweenStrokes: 280,
            strokeColor: "#2b3a55", outlineColor: "#c9dceb",
            charDataLoader: charDataLoader,
            onLoadCharDataError: fallback,
          });
        } catch (e) { fallback(); return; }
      }
      if (writer.cancelAnimation) writer.cancelAnimation();
      writer.hideCharacter();
      var p = writer.animateCharacter();
      if (p && p.catch) p.catch(function () {});
    });
    wrap.appendChild(target); wrap.appendChild(btn);
    return wrap;
  }

  /* ================= 首页 ================= */
  var roundSize = 10;
  function renderHome() {
    // 词库卡片
    var grid = $("bankGrid"); grid.innerHTML = "";
    WORD_BANKS.forEach(function (b) {
      var card = el("button", "bank-card");
      card.type = "button";
      card.appendChild(el("span", "bk-name", b.name));
      card.appendChild(el("span", "bk-meta", b.words.length + " 个词 · 点击开始"));
      card.appendChild(el("span", "bk-sample", b.words.slice(0, 3).map(function (x) { return x.w; }).join(" ")));
      card.addEventListener("click", function () {
        startRound(b.name + "词库", b.words);
      });
      grid.appendChild(card);
    });
    // 词数 pills
    Array.prototype.forEach.call($("roundSizeGroup").children, function (p) {
      p.classList.toggle("on", Number(p.dataset.n) === roundSize);
      p.onclick = function () { roundSize = Number(p.dataset.n); renderHome(); };
    });
    // 错字本概要
    var nb = loadNB(), box = $("nbSummary");
    box.innerHTML = "";
    if (nb.length === 0) {
      box.appendChild(el("p", "empty-tip", "错字本还是空的。先去听写一轮，写错的字会自动收进来。"));
    } else {
      var chips = el("div", "char-row");
      nb.slice(-8).forEach(function (e) {
        var tg = el("span", "tg");
        tg.style.setProperty("--tg-size", "52px");
        tg.appendChild(el("span", "tg-char", e.char));
        chips.appendChild(tg);
      });
      var line = el("div");
      line.appendChild(el("p", "nb-word", "共收藏 " + nb.length + " 个错字，最近写错的："));
      line.appendChild(chips);
      var acts = el("div", "result-actions");
      var b1 = el("button", "btn btn-primary", "重练错词");
      b1.onclick = practiceFromNotebook;
      var b2 = el("button", "btn btn-secondary", "查看错字本");
      b2.onclick = function () { renderNotebook(); };
      acts.appendChild(b1); acts.appendChild(b2);
      line.appendChild(acts);
      box.appendChild(line);
    }
  }

  /* ================= 听写流程 ================= */
  var round = null;
  function startRound(title, words) {
    speechSynthesisCancelSafe();
    var list = shuffle(words);
    if (roundSize > 0 && list.length > roundSize) list = list.slice(0, roundSize);
    round = { title: title, list: list, idx: 0, answers: [] };
    $("practiceMeta").textContent = title;
    showView("practice");
    renderCurrentWord();
  }
  function speechSynthesisCancelSafe() { if (window.speechSynthesis) speechSynthesis.cancel(); }
  function renderCurrentWord() {
    var item = round.list[round.idx];
    $("practiceCount").textContent = (round.idx + 1) + " / " + round.list.length;
    $("progressFill").style.width = (round.idx / round.list.length * 100) + "%";
    $("inputPy").value = ""; $("inputHz").value = "";
    $("hintBox").hidden = true;
    $("btnSubmit").textContent = round.idx === round.list.length - 1 ? "交卷批改 ✓" : "写好了，下一个 ✓";
    // 自动朗读（进入练习的点击已满足浏览器语音激活要求）
    speak(item.w, $("btnPlay"));
    $("inputPy").focus();
  }
  function submitAnswer(skipped) {
    var item = round.list[round.idx];
    round.answers.push(skipped
      ? { py: "", hz: "", skipped: true }
      : { py: $("inputPy").value.trim(), hz: $("inputHz").value.trim() });
    round.idx++;
    if (round.idx >= round.list.length) showResult();
    else renderCurrentWord();
  }
  function showHint() {
    var item = round.list[round.idx];
    var cs = chars(item.w);
    var first = item.p.split(/\s+/)[0] || "";
    var box = $("hintBox");
    box.innerHTML = "";
    box.appendChild(document.createTextNode("这个词有 " + cs.length + " 个字："));
    var syl = el("span", "hint-syllable", cs.map(function (c, i) { return i === 0 ? first : "□"; }).join(" "));
    box.appendChild(syl);
    box.hidden = false;
  }

  /* ================= 批改结果 ================= */
  var lastRoundReview = null; // {list, results, wrongItems}
  function showResult() {
    speechSynthesisCancelSafe();
    var correctCount = 0, wrongItems = [];
    var review = round.list.map(function (item, i) {
      var r = judge(item, round.answers[i] || { py: "", hz: "" });
      if (r.allOk) correctCount++;
      else {
        wrongItems.push(item);
        addWrongChars(item, r);      // 错字自动进错字本
      }
      return { item: item, r: r, ans: round.answers[i] || { py: "", hz: "" } };
    });
    lastRoundReview = { review: review, wrongItems: wrongItems };
    renderResult(correctCount);
    showView("result");
  }

  function renderResult(correctCount) {
    var rev = lastRoundReview.review;
    var total = rev.length;
    var pct = total ? correctCount / total : 0;
    var stars = pct === 1 ? 3 : pct >= 0.8 ? 2 : pct >= 0.6 ? 1 : 0;
    var msgs = [
      "别灰心！点开错字的笔顺动画看几遍，再练一次一定更好。",
      "不错哦！把错字的笔顺多看几遍，很快就全对啦。",
      "很棒！只差一点点，再练一轮试试。",
      "太厉害了，全部写对！可以挑战更高级的词库啦。"
    ];
    var banner = $("scoreBanner");
    banner.innerHTML = "";
    banner.appendChild(el("div", "score-stars", "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars)));
    var num = el("div", "score-num");
    num.appendChild(document.createTextNode("批改结果 "));
    var b = el("b", null, correctCount + " / " + total);
    num.appendChild(b);
    num.appendChild(document.createTextNode(" 词"));
    banner.appendChild(num);
    banner.appendChild(el("div", "score-msg", msgs[stars]));

    var listEl = $("reviewList");
    listEl.innerHTML = "";
    rev.forEach(function (one, i) {
      var card = el("div", "review-card " + (one.r.allOk ? "all-good" : "has-wrong"));
      // 头部：重播 + 序号 + 结论
      var head = el("div", "review-head");
      var rep = el("button", "btn-replay");
      rep.type = "button";
      rep.setAttribute("aria-label", "播放「" + one.item.w + "」的读音");
      rep.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12z"/></svg>';
      var item = one.item;
      rep.onclick = function () { speak(item.w, null); };
      head.appendChild(rep);
      head.appendChild(el("span", "bk-name", "第 " + (i + 1) + " 题 · " + item.w));
      if (one.r.allOk) head.appendChild(el("span", "nb-added", "全对 ✓"));
      else {
        var badN = one.r.charCells.filter(function (c) { return c.status !== "good"; }).length +
          one.r.extra.length + ((one.r.pyOk || one.r.pyUnknown) ? 0 : 1);
        head.appendChild(el("span", "cc-mark", "有 " + badN + " 处要订正"));
      }
      card.appendChild(head);

      // 逐字格子
      var row = el("div", "char-row");
      row.style.marginTop = "12px";
      one.r.charCells.forEach(function (cell) {
        var cellEl = el("div", "char-cell " + (cell.status === "good" ? "good" : "wrong"));
        var tg = el("span", "tg " + (cell.status === "good" ? "good" : cell.status === "miss" ? "bad miss" : "bad"));
        tg.appendChild(el("span", "tg-char", cell.correct));
        cellEl.appendChild(tg);
        cellEl.appendChild(el("span", "cc-mark",
          cell.status === "good" ? "✓ 写对了" : cell.status === "miss" ? "漏写了" : "✗ 写错了"));
        if (cell.status === "bad" && cell.user) {
          cellEl.appendChild(el("span", "cc-user", "你写了：" + cell.user));
        }
        row.appendChild(cellEl);
      });
      one.r.extra.forEach(function (u) {
        var cellEl = el("div", "char-cell wrong");
        var tg = el("span", "tg bad");
        tg.appendChild(el("span", "tg-char", u));
        cellEl.appendChild(tg);
        cellEl.appendChild(el("span", "cc-mark", "多写了"));
        row.appendChild(cellEl);
      });
      card.appendChild(row);

      // 拼音行
      var py = el("div", "py-line");
      if (one.r.pyUnknown) {
        py.appendChild(el("span", null, "拼音：这个词里有字库没收录的生僻字，这次不判拼音。正确写法："));
        py.appendChild(el("span", "py-correct", item.p || "—"));
      } else if (one.r.pyOk) {
        py.appendChild(el("span", "py-ok", "拼音 ✓"));
        py.appendChild(el("span", "py-correct", item.p));
      } else {
        py.appendChild(el("span", "py-bad", "拼音 ✗"));
        py.appendChild(el("span", null, "你写的：" + (one.ans.py || "（没写）")));
        py.appendChild(el("span", null, "正确："));
        py.appendChild(el("span", "py-correct", item.p));
      }
      card.appendChild(py);

      // 错字笔顺区
      var wrongChars = [];
      one.r.charCells.forEach(function (c) { if (c.status !== "good" && wrongChars.indexOf(c.correct) < 0) wrongChars.push(c.correct); });
      if (wrongChars.length) {
        var strokeRow = el("div", "stroke-row");
        strokeRow.appendChild(el("div", "stroke-title", "错字笔顺：点「播放笔顺」，看红的字一笔一笔怎么写"));
        var widgets = el("div", "stroke-widgets");
        wrongChars.forEach(function (ch) {
          var w = makeStrokeWidget(ch);
          w.appendChild(el("span", "nb-added", "「" + ch + "」已收进错字本"));
          widgets.appendChild(w);
        });
        strokeRow.appendChild(widgets);
        card.appendChild(strokeRow);
      }
      listEl.appendChild(card);
    });

    // 底部按钮状态
    $("btnRetryWrong").disabled = wrongItemsCount() === 0;
  }
  function wrongItemsCount() { return lastRoundReview ? lastRoundReview.wrongItems.length : 0; }

  /* ================= 错字本页 ================= */
  function renderNotebook() {
    var nb = loadNB(), listEl = $("nbList"), acts = $("nbActions");
    listEl.innerHTML = "";
    if (nb.length === 0) {
      var tip = el("div", "empty-tip");
      tip.appendChild(el("div", "big", "📕"));
      tip.appendChild(el("p", null, "错字本是空的，先去听写一轮吧。"));
      var b = el("button", "btn btn-primary", "回首页选词库");
      b.onclick = goHome;
      tip.appendChild(b);
      listEl.appendChild(tip);
      acts.hidden = true;
    } else {
      var grid = el("div", "nb-grid");
      nb.slice().sort(function (a, b2) { return b2.count - a.count; }).forEach(function (e) {
        var item = el("div", "nb-item");
        var tg = el("span", "tg");
        tg.appendChild(el("span", "tg-char", e.char));
        item.appendChild(tg);
        var info = el("div", "nb-info");
        info.appendChild(el("div", "nb-char-pin", e.pin ? e.char + "  " + e.pin : e.char));
        info.appendChild(el("div", "nb-word", "出自词语：" + e.word + (e.wordPin ? "（" + e.wordPin + "）" : "")));
        var meta = el("div", "nb-meta");
        meta.appendChild(el("span", "nb-count", "错 " + e.count + " 次"));
        meta.appendChild(el("span", null, e.last));
        info.appendChild(meta);
        item.appendChild(info);
        item.appendChild(makeStrokeWidget(e.char));
        grid.appendChild(item);
      });
      listEl.appendChild(grid);
      acts.hidden = false;
    }
    showView("notebook");
  }
  function practiceFromNotebook() {
    var nb = loadNB();
    if (nb.length === 0) { toast("错字本还是空的"); return; }
    var seen = {}, words = [];
    nb.forEach(function (e) {
      if (!seen[e.word]) { seen[e.word] = true; words.push({ w: e.word, p: e.wordPin || wordPinyin(e.word).p }); }
    });
    startRound("错字本 · 错词重练", words);
  }
  function goHome() { speechSynthesisCancelSafe(); renderHome(); showView("home"); }

  /* ================= 自定义词表 ================= */
  function parseCustomWords(raw) {
    var tokens = raw.split(/[\n,，、;；\s]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var seen = {}, words = [], bad = [];
    tokens.forEach(function (t) {
      if (!/^[\u4e00-\u9fff]{2,8}$/.test(t)) { bad.push(t); return; }
      if (!seen[t]) { seen[t] = true; words.push(t); }
    });
    return { words: words, bad: bad };
  }
  function startCustom() {
    var raw = $("customWords").value, msg = $("customMsg");
    var parsed = parseCustomWords(raw);
    msg.classList.remove("ok");
    if (parsed.words.length === 0) {
      msg.textContent = "没有读到有效的词语：每词 2～8 个汉字，用空格、逗号或换行分开。";
      return;
    }
    var items = parsed.words.map(function (w) {
      var wp = wordPinyin(w);
      return { w: w, p: wp.p, pyUnknown: wp.unknown };
    });
    msg.classList.add("ok");
    msg.textContent = "已开始：共 " + items.length + " 个词" +
      (parsed.bad.length ? "（有 " + parsed.bad.length + " 个不符合格式的词被跳过）" : "");
    setTimeout(function () { msg.textContent = ""; msg.classList.remove("ok"); }, 1500);
    startRound("自定义词表", items);
  }

  /* ================= 弹层（清空确认） ================= */
  function openClearModal() {
    $("modalMask").hidden = false;
    $("modalOk").onclick = function () {
      saveNB([]);
      $("modalMask").hidden = true;
      toast("错字本已清空");
      renderNotebook();
    };
  }
  function closeClearModal() { $("modalMask").hidden = true; }

  /* ================= 事件绑定 ================= */
  $("btnPlay").addEventListener("click", function () {
    if (!round) return;
    speak(round.list[round.idx].w, $("btnPlay"));
  });
  $("btnSubmit").addEventListener("click", function () { submitAnswer(false); });
  $("btnSkip").addEventListener("click", function () { submitAnswer(true); });
  $("btnHint").addEventListener("click", showHint);
  $("btnQuit").addEventListener("click", function () {
    speechSynthesisCancelSafe();
    goHome();
    toast("已退出本轮听写（未批改）");
  });
  $("inputPy").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("inputHz").focus(); } });
  $("inputHz").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submitAnswer(false); } });
  $("btnRetryAll").addEventListener("click", function () {
    if (lastRoundReview) startRound(round ? round.title : "重练", lastRoundReview.review.map(function (r) { return r.item; }));
  });
  $("btnRetryWrong").addEventListener("click", function () {
    if (lastRoundReview && lastRoundReview.wrongItems.length) startRound("错词重练", lastRoundReview.wrongItems);
  });
  $("btnBackHome").addEventListener("click", goHome);
  $("btnCustomStart").addEventListener("click", startCustom);
  $("navHome").addEventListener("click", goHome);
  $("brandHome").addEventListener("click", function (e) { e.preventDefault(); goHome(); });
  $("navNotebook").addEventListener("click", renderNotebook);
  $("btnPracticeWrong").addEventListener("click", practiceFromNotebook);
  $("btnClearNb").addEventListener("click", openClearModal);
  $("modalCancel").addEventListener("click", closeClearModal);
  $("modalMask").addEventListener("click", function (e) { if (e.target === $("modalMask")) closeClearModal(); });

  /* ================= 启动 ================= */
  updateNbBadge();
  renderHome();
  showView("home");

  /* 诊断用只读句柄（不影响产品逻辑，便于排查问题） */
  window.__tingxie = {
    current: function () {
      if (!round || round.idx >= round.list.length) return null;
      return { title: round.title, idx: round.idx, total: round.list.length, word: round.list[round.idx].w, pin: round.list[round.idx].p };
    }
  };
})();
