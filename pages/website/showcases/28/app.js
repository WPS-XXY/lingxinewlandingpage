(() => {
  "use strict";

  const STORAGE_KEY = "gongxue-events-v1";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const EVENTS = [
    {
      id: "badminton",
      title: "羽毛球社团",
      kind: "社团活动",
      date: "2026-12-23",
      dateLabel: "12 月 23 日 · 周三",
      time: "18:30–20:00",
      instructor: "周恺",
      role: "社团主理人",
      location: "B1 · 活力球馆",
      capacity: 16,
      baseBooked: 16,
      image: "assets/badminton.jpg",
      alt: "四位同事在室内球馆进行羽毛球双打",
      summary: "自由组队、轻松开打，现场提供球拍与羽毛球，适合所有基础。"
    },
    {
      id: "ai",
      title: "AI 提效实战营",
      kind: "内训课程",
      date: "2026-12-24",
      dateLabel: "12 月 24 日 · 周四",
      time: "14:00–16:00",
      instructor: "林岚",
      role: "AI 产品教练",
      location: "3F · 共创教室",
      capacity: 24,
      baseBooked: 18,
      image: "assets/cover26.png",
      alt: "讲师与同事们围绕笔记本电脑开展 AI 工作坊",
      summary: "从真实工作任务出发，练习信息整理、内容起草与结果校验，带走一套可复用的方法。",
      featured: true
    },
    {
      id: "presentation",
      title: "演示文稿审美课",
      kind: "内训课程",
      date: "2026-12-25",
      dateLabel: "12 月 25 日 · 周五",
      time: "10:30–12:00",
      instructor: "许知微",
      role: "视觉设计专家",
      location: "4F · 多功能厅",
      capacity: 30,
      baseBooked: 12,
      image: "assets/layout-art.svg",
      alt: "几何图形与幻灯片排版插画",
      summary: "用真实页面讲清层级、留白、配色与图表选择，现场完成一次版式诊断。"
    },
    {
      id: "coffee",
      title: "咖啡品鉴",
      kind: "兴趣沙龙",
      date: "2026-12-26",
      dateLabel: "12 月 26 日 · 周六",
      time: "15:00–16:30",
      instructor: "陈序",
      role: "咖啡品鉴师",
      location: "1F · 共享茶水间",
      capacity: 12,
      baseBooked: 5,
      image: "assets/coffee-art.svg",
      alt: "咖啡品鉴课插画",
      summary: "从香气、酸质到余韵，对比三款不同产区的咖啡豆，找到自己喜欢的风味。"
    }
  ];

  const INITIAL_FEED = [
    { id: "seed-1", eventId: "badminton", action: "报名", time: "周三 17:42" },
    { id: "seed-2", eventId: "ai", action: "报名", time: "周三 16:18" },
    { id: "seed-3", eventId: "coffee", action: "报名", time: "周三 14:06" },
    { id: "seed-4", eventId: "presentation", action: "报名", time: "周三 11:35" },
    { id: "seed-5", eventId: "ai", action: "报名", time: "周二 18:20" }
  ];

  const ICONS = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>',
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.4-4 2.8-6 6.5-6s6.1 2 6.5 6"/></svg>',
    location: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const eventById = (id) => EVENTS.find((event) => event.id === id);
  const escapeHTML = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));

  function freshState() {
    return {
      version: 1,
      bookings: [],
      favorites: [],
      drafts: {},
      feed: INITIAL_FEED.map((item) => ({ ...item }))
    };
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!parsed || parsed.version !== 1) return freshState();
      const validBookings = Array.isArray(parsed.bookings) ? parsed.bookings.filter((item) => item && eventById(item.eventId) && item.id && item.code) : [];
      const validFavorites = Array.isArray(parsed.favorites) ? parsed.favorites.filter((id) => eventById(id)) : [];
      const validFeed = Array.isArray(parsed.feed) ? parsed.feed.filter((item) => item && eventById(item.eventId)).slice(0, 20) : [];
      return {
        version: 1,
        bookings: validBookings,
        favorites: [...new Set(validFavorites)],
        drafts: parsed.drafts && typeof parsed.drafts === "object" && !Array.isArray(parsed.drafts) ? parsed.drafts : {},
        feed: validFeed.length ? validFeed : INITIAL_FEED.map((item) => ({ ...item }))
      };
    } catch (error) {
      console.warn("无法读取本机记录，已使用初始数据。", error);
      return freshState();
    }
  }

  let state = loadState();
  let selectedEventId = "ai";
  let selectedDate = "all";
  let favoritesOnly = false;
  let editingBookingId = null;
  let currentEventId = null;
  let submitting = false;
  let cancellingId = null;
  let pendingCancelId = null;
  let draftTimer = null;
  let lastFocused = null;
  let randomPending = false;

  const scheduleList = $("#schedule-list");
  const scheduleEmpty = $("#schedule-empty");
  const bookingDialog = $("#booking-dialog");
  const drawerContent = $("#drawer-content");
  const resetDialog = $("#reset-dialog");

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function userBookingFor(eventId) {
    return state.bookings.find((booking) => booking.eventId === eventId);
  }

  function bookedCount(eventId) {
    const event = eventById(eventId);
    return event.baseBooked + state.bookings.filter((booking) => booking.eventId === eventId).length;
  }

  function remainingCount(eventId) {
    return Math.max(0, eventById(eventId).capacity - bookedCount(eventId));
  }

  function showToast(message, type = "default") {
    const region = $("#toast-region");
    region.replaceChildren();
    const toast = document.createElement("div");
    toast.className = `toast${type === "success" ? " is-success" : type === "warning" ? " is-warning" : ""}`;
    toast.innerHTML = `${type === "success" ? ICONS.check : ICONS.info}<span>${escapeHTML(message)}</span>`;
    region.appendChild(toast);
    window.setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 4200);
  }

  function renderHeaderAndStats() {
    const totalBooked = EVENTS.reduce((sum, event) => sum + bookedCount(event.id), 0);
    const totalRemaining = EVENTS.reduce((sum, event) => sum + remainingCount(event.id), 0);
    $$('[data-stat-events], [data-total-events]').forEach((node) => { node.textContent = EVENTS.length; });
    $$('[data-stat-booked]').forEach((node) => { node.textContent = totalBooked; });
    $$('[data-stat-remaining], [data-total-remaining]').forEach((node) => { node.textContent = totalRemaining; });
    $$('[data-ai-remaining]').forEach((node) => { node.textContent = remainingCount("ai"); });
    $$('[data-booking-count]').forEach((node) => {
      node.textContent = state.bookings.length;
      node.hidden = state.bookings.length === 0;
    });

    $("#heat-bars").innerHTML = EVENTS.map((event) => {
      const booked = bookedCount(event.id);
      const percent = Math.round((booked / event.capacity) * 100);
      return `<div class="heat-row${remainingCount(event.id) === 0 ? " is-full" : ""}">
        <div class="heat-label"><span>${event.title}</span><span>${booked}/${event.capacity} 人 · ${percent}%</span></div>
        <div class="heat-track" role="progressbar" aria-label="${event.title}报名率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><div class="heat-fill" style="width:${percent}%"></div></div>
      </div>`;
    }).join("");
  }

  function renderFeed() {
    $("#activity-feed").innerHTML = state.feed.slice(0, 5).map((item) => {
      const event = eventById(item.eventId);
      const verb = item.action === "取消" ? "取消了" : "报名了";
      return `<li class="feed-item${item.id.startsWith("local-") ? " is-new" : ""}">
        <span class="feed-dot" aria-hidden="true"></span>
        <div class="feed-copy"><span>一位同事${verb} <strong>${event.title}</strong></span><time>${escapeHTML(item.time)}</time></div>
      </li>`;
    }).join("");
  }

  function renderDateButtons() {
    $$('.date-button').forEach((button) => {
      const active = button.dataset.date === selectedDate;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function eventMarkup(event) {
    const remaining = remainingCount(event.id);
    const full = remaining === 0;
    const booked = userBookingFor(event.id);
    const selected = selectedEventId === event.id;
    const favorite = state.favorites.includes(event.id);
    return `<article class="event-row${selected ? " is-selected" : ""}${full ? " is-full" : ""}" data-event-id="${event.id}" aria-label="${event.title}，${event.dateLabel} ${event.time}">
      <div class="event-thumb"><img src="${event.image}" width="2016" height="1344" alt="${event.alt}" loading="lazy"></div>
      <div class="event-info">
        <div class="event-labels"><span>${event.kind}</span>${event.featured ? '<span class="featured-label">本周精选</span>' : ""}<span>${event.dateLabel}</span></div>
        <h3><button class="event-title-button" type="button" data-action="select" data-id="${event.id}" aria-pressed="${selected}">${event.title}</button></h3>
        ${selected ? `<p class="event-summary">${event.summary}</p>` : ""}
        <ul class="event-meta">
          <li>${ICONS.clock}<time>${event.time}</time></li>
          <li>${ICONS.person}<span>${event.instructor} · ${event.role}</span></li>
          <li>${ICONS.location}<span>${event.location}</span></li>
        </ul>
      </div>
      <div class="event-side">
        <div class="capacity"><strong class="${full ? "full" : "remaining"}">${full ? "已满员" : `剩余 ${remaining} 席`}</strong><span>${bookedCount(event.id)}/${event.capacity} 人已报</span></div>
        <div class="event-buttons">
          <button class="favorite-button" type="button" data-action="favorite" data-id="${event.id}" aria-pressed="${favorite}" aria-label="${favorite ? "取消收藏" : "收藏"}${event.title}">${ICONS.star}</button>
          <button class="button ${booked ? "button-secondary book-button is-booked" : "button-primary book-button"}" type="button" data-action="book" data-id="${event.id}" ${full ? "disabled" : ""} aria-label="${full ? `${event.title}已满员` : booked ? `查看${event.title}的已有报名` : `报名${event.title}`}">${full ? "已满员" : booked ? "已报名" : "报名"}</button>
        </div>
      </div>
    </article>`;
  }

  function renderSchedule() {
    const filtered = EVENTS.filter((event) => (selectedDate === "all" || event.date === selectedDate) && (!favoritesOnly || state.favorites.includes(event.id)));
    scheduleList.innerHTML = filtered.map(eventMarkup).join("");
    scheduleList.hidden = filtered.length === 0;
    scheduleEmpty.hidden = filtered.length !== 0;
    const dateText = selectedDate === "all" ? "本周" : `${Number(selectedDate.slice(5, 7))} 月 ${Number(selectedDate.slice(8, 10))} 日`;
    $("#schedule-summary").textContent = `${dateText} ${filtered.length} 场活动${favoritesOnly ? " · 仅看收藏" : " · 按时间排列"}`;
    const filterButton = $("#favorites-filter");
    filterButton.setAttribute("aria-pressed", String(favoritesOnly));
    renderDateButtons();
  }

  function renderAll() {
    renderSchedule();
    renderHeaderAndStats();
    renderFeed();
  }

  function selectEvent(eventId, shouldFocus = false) {
    if (!eventById(eventId)) return;
    selectedEventId = eventId;
    renderSchedule();
    if (shouldFocus) {
      const title = $(`.event-title-button[data-id="${eventId}"]`);
      if (title) title.focus({ preventScroll: true });
    }
  }

  function openDrawer(viewTitle, trigger = null) {
    $("#drawer-title").textContent = viewTitle;
    if (!bookingDialog.open) {
      lastFocused = trigger || document.activeElement;
      bookingDialog.showModal();
    }
  }

  function saveCurrentDraft() {
    const form = $("#booking-form");
    if (!form || submitting) return;
    const data = formData(form);
    const hasContent = data.name || data.department || data.email || data.phone || data.notes || data.agreement;
    if (hasContent) {
      state.drafts[currentEventId] = { ...data, savedAt: Date.now() };
      try { saveState(); } catch (error) { console.warn("草稿保存失败", error); }
    }
  }

  function closeDrawer() {
    if (submitting || cancellingId) return;
    saveCurrentDraft();
    if (bookingDialog.open) bookingDialog.close();
  }

  function formData(form) {
    const data = new FormData(form);
    return {
      name: String(data.get("name") || "").trim(),
      department: String(data.get("department") || ""),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      notes: String(data.get("notes") || "").trim(),
      agreement: data.get("agreement") === "on"
    };
  }

  function fieldValue(value) {
    return escapeHTML(value || "");
  }

  function renderBookingForm(eventId, options = {}) {
    const event = eventById(eventId);
    if (!event) return;
    currentEventId = eventId;
    editingBookingId = options.editingId || null;
    const editing = editingBookingId ? state.bookings.find((booking) => booking.id === editingBookingId) : null;
    const draft = !editing && !options.ignoreDraft && state.drafts[eventId] ? state.drafts[eventId] : null;
    const values = editing || draft || { name: "", department: "", email: "", phone: "", notes: "", agreement: false };
    $("#drawer-title").textContent = editing ? "修改报名信息" : "报名本场";
    drawerContent.innerHTML = `
      <section class="drawer-event" aria-label="已选活动">
        <span class="event-kind">${event.kind}</span>
        <h3>${event.title}</h3>
        <p>${event.dateLabel} · <span class="number">${event.time}</span></p>
        <p>${event.instructor} · ${event.role}　${event.location}</p>
        <p class="drawer-seats">${editing ? "修改信息不会改变已占名额" : `当前剩余 ${remainingCount(event.id)} 席`}</p>
      </section>
      ${draft ? '<div class="draft-notice" id="draft-notice"><span>已恢复上次未提交的内容</span><button type="button" data-action="clear-draft">清除草稿</button></div>' : ""}
      <p class="form-intro">带 <span class="required">*</span> 为必填项。个人信息仅用于本次活动组织。</p>
      <div class="form-error-summary" id="form-error-summary" role="alert" hidden></div>
      <form id="booking-form" novalidate>
        <div class="field">
          <label for="name">姓名<span class="required">*</span></label>
          <input id="name" name="name" type="text" value="${fieldValue(values.name)}" autocomplete="name" maxlength="30" placeholder="请输入姓名…" aria-describedby="name-error" required>
          <p class="field-error" id="name-error"></p>
        </div>
        <div class="field">
          <label for="department">所属部门<span class="required">*</span></label>
          <select id="department" name="department" autocomplete="off" aria-describedby="department-error" required>
            <option value="">请选择所属部门</option>
            ${["产品部", "设计部", "研发部", "市场部", "人力资源部", "财务部", "其他部门"].map((department) => `<option value="${department}"${values.department === department ? " selected" : ""}>${department}</option>`).join("")}
          </select>
          <p class="field-error" id="department-error"></p>
        </div>
        <div class="field">
          <label for="email">工作邮箱<span class="required">*</span></label>
          <input id="email" name="email" type="email" inputmode="email" value="${fieldValue(values.email)}" autocomplete="email" spellcheck="false" maxlength="80" placeholder="name@company.com…" aria-describedby="email-help email-error" required>
          <span class="field-help" id="email-help">用于接收本页面展示的报名凭证</span>
          <p class="field-error" id="email-error"></p>
        </div>
        <div class="field">
          <label for="phone">手机号码 <span class="field-help">（选填）</span></label>
          <input id="phone" name="phone" type="tel" inputmode="tel" value="${fieldValue(values.phone)}" autocomplete="tel" maxlength="11" placeholder="用于临时变更联络…" aria-describedby="phone-error">
          <p class="field-error" id="phone-error"></p>
        </div>
        <div class="field">
          <label for="notes">给组织者的留言 <span class="field-help">（选填）</span></label>
          <textarea id="notes" name="notes" maxlength="200" placeholder="如饮食偏好、设备需求等…">${fieldValue(values.notes)}</textarea>
          <span class="field-help">最多 200 字</span>
        </div>
        <div class="checkbox-field">
          <label class="checkbox-label" for="agreement"><input id="agreement" name="agreement" type="checkbox"${values.agreement ? " checked" : ""} aria-describedby="agreement-error" required><span>我已确认时间与地点，并同意将以上信息用于本次活动组织。<span class="required">*</span></span></label>
          <p class="field-error" id="agreement-error"></p>
        </div>
        <p>登记仅保存在此浏览器，不会通知组织者或占用实际名额。</p><div class="form-submit-row">
          <button class="button button-primary" id="submit-booking" type="submit">${editing ? "保存修改" : "保存登记"}</button>
          <span class="draft-status" id="draft-status" aria-live="polite">${editing ? "报名编号保持不变" : "填写内容自动保留"}</span>
        </div>
      </form>`;

    const form = $("#booking-form");
    form.addEventListener("submit", submitBooking);
    const handleInput = (event) => {
      const target = event.target;
      if (target.name) clearFieldError(target.name);
      $("#form-error-summary").hidden = true;
      scheduleDraftSave();
    };
    form.addEventListener("input", handleInput);
    form.addEventListener("change", handleInput);
    drawerContent.scrollTop = 0;
  }

  function scheduleDraftSave() {
    if (submitting) return;
    const status = $("#draft-status");
    if (status && !editingBookingId) status.textContent = "正在保留草稿…";
    window.clearTimeout(draftTimer);
    draftTimer = window.setTimeout(() => {
      const form = $("#booking-form");
      if (!form || submitting) return;
      state.drafts[currentEventId] = { ...formData(form), savedAt: Date.now() };
      try {
        saveState();
        if (status && !editingBookingId) status.textContent = "草稿已保留";
      } catch (error) {
        if (status) status.textContent = "草稿暂时无法保存";
      }
    }, 350);
  }

  function clearFieldError(name) {
    const field = $(`[name="${name}"]`, $("#booking-form"));
    const error = $(`#${name}-error`);
    if (field) field.removeAttribute("aria-invalid");
    if (error) error.textContent = "";
  }

  function validateForm(data) {
    const errors = {};
    if (!data.name) errors.name = "请填写姓名";
    if (!data.department) errors.department = "请选择所属部门";
    if (!data.email) errors.email = "请填写工作邮箱";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "请输入有效的邮箱地址，例如 name@company.com";
    if (data.phone && !/^1[3-9]\d{9}$/.test(data.phone)) errors.phone = "请输入 11 位有效的手机号码";
    if (!data.agreement) errors.agreement = "请确认活动时间、地点与信息使用说明";
    return errors;
  }

  function setFormPending(pending) {
    submitting = pending;
    const form = $("#booking-form");
    if (form) {
      $$('input, select, textarea, button', form).forEach((control) => { control.disabled = pending; });
      form.setAttribute("aria-busy", String(pending));
    }
    $("#close-drawer").disabled = pending;
  }

  function generateCode(event) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    if (window.crypto && window.crypto.getRandomValues) {
      const values = new Uint8Array(4);
      window.crypto.getRandomValues(values);
      values.forEach((value) => { suffix += alphabet[value % alphabet.length]; });
    } else {
      for (let i = 0; i < 4; i += 1) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return `GX-${event.date.slice(5, 7)}${event.date.slice(8, 10)}-${suffix}`;
  }

  function localTimeLabel() {
    return `今天 ${new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
  }

  async function submitBooking(event) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const data = formData(form);
    const errors = validateForm(data);
    $$('.field-error', form).forEach((node) => { node.textContent = ""; });
    $$('[aria-invalid="true"]', form).forEach((node) => node.removeAttribute("aria-invalid"));
    const summary = $("#form-error-summary");

    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([name, message]) => {
        const field = $(`[name="${name}"]`, form);
        if (field) field.setAttribute("aria-invalid", "true");
        $(`#${name}-error`).textContent = message;
      });
      summary.textContent = `请检查 ${Object.keys(errors).length} 项填写内容`;
      summary.hidden = false;
      const first = $(`[name="${Object.keys(errors)[0]}"]`, form);
      if (first) first.focus();
      return;
    }

    const selected = eventById(currentEventId);
    const duplicate = !editingBookingId && userBookingFor(currentEventId);
    if (duplicate) {
      summary.textContent = `你已报名「${selected.title}」，可在“我的报名”中查看或修改。`;
      summary.hidden = false;
      return;
    }
    if (!editingBookingId && remainingCount(currentEventId) === 0) {
      summary.textContent = `「${selected.title}」刚刚已满员，请选择其他场次。`;
      summary.hidden = false;
      renderAll();
      return;
    }

    const submitButton = $("#submit-booking");
    submitButton.innerHTML = `<span class="spinner" aria-hidden="true"></span>${editingBookingId ? "正在保存…" : "正在提交…"}`;
    setFormPending(true);
    summary.hidden = true;

    try {
      await delay(700);
      let booking;
      let isEdit = false;
      const previousBookings = [...state.bookings];
      const previousFeed = [...state.feed];
      const previousDraft = state.drafts[currentEventId];

      if (editingBookingId) {
        const index = state.bookings.findIndex((item) => item.id === editingBookingId);
        if (index < 0) throw new Error("BOOKING_NOT_FOUND");
        booking = { ...state.bookings[index], ...data, updatedAt: Date.now() };
        state.bookings[index] = booking;
        isEdit = true;
      } else {
        if (userBookingFor(currentEventId)) throw new Error("DUPLICATE_BOOKING");
        if (remainingCount(currentEventId) === 0) throw new Error("EVENT_FULL");
        booking = {
          id: `booking-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          eventId: currentEventId,
          code: generateCode(selected),
          ...data,
          createdAt: Date.now()
        };
        state.bookings.push(booking);
        state.feed.unshift({ id: `local-${Date.now()}`, eventId: currentEventId, action: "报名", time: localTimeLabel() });
      }
      delete state.drafts[currentEventId];

      try {
        saveState();
      } catch (storageError) {
        state.bookings = previousBookings;
        state.feed = previousFeed;
        if (previousDraft) state.drafts[currentEventId] = previousDraft;
        throw storageError;
      }

      setFormPending(false);
      renderAll();
      renderSuccess(booking, isEdit);
      showToast(isEdit ? "报名信息已更新" : `已在本机登记「${selected.title}」`, "success");
    } catch (error) {
      setFormPending(false);
      const retryButton = $("#submit-booking");
      if (retryButton) retryButton.textContent = editingBookingId ? "重试保存修改" : "重试报名";
      const messages = {
        DUPLICATE_BOOKING: `你已报名「${selected.title}」，无需重复提交。`,
        EVENT_FULL: `「${selected.title}」已满员，请选择其他场次。`,
        BOOKING_NOT_FOUND: "这条报名记录已不存在，请返回后重新查看。"
      };
      summary.textContent = messages[error.message] || "暂时无法保存，请检查浏览器存储权限后重试。已填写的内容仍然保留。";
      summary.hidden = false;
      renderAll();
    }
  }

  function renderSuccess(booking, isEdit = false) {
    const event = eventById(booking.eventId);
    $("#drawer-title").textContent = isEdit ? "信息已更新" : "登记已保存";
    drawerContent.innerHTML = `<section class="success-view">
      <div class="success-symbol">${ICONS.check}</div>
      <h3>${isEdit ? "修改已保存" : "这场的名额，留给你了"}</h3>
      <p>${isEdit ? "报名编号与到场信息保持不变。" : "到场时出示以下报名凭证即可。"}</p>
      <div class="ticket">
        <div class="ticket-head"><small>共学社 · 报名凭证</small><h4>${event.title}</h4></div>
        <dl>
          <div><dt>时间</dt><dd>${event.dateLabel}<br><span class="number">${event.time}</span></dd></div>
          <div><dt>地点</dt><dd>${event.location}</dd></div>
          <div><dt>报名人</dt><dd>${escapeHTML(booking.name)} · ${escapeHTML(booking.department)}</dd></div>
        </dl>
        <div class="ticket-code"><small>报名编号</small><strong>${booking.code}</strong></div>
      </div>
      <p class="success-stats">本场当前已报 ${bookedCount(event.id)} 人，剩余 <strong>${remainingCount(event.id)}</strong> 席</p>
      <div class="success-actions">
        <button class="button button-primary" type="button" data-action="open-bookings">查看我的报名</button>
        <button class="button button-secondary" type="button" data-action="close-drawer">返回活动列表</button>
      </div>
    </section>`;
    drawerContent.scrollTop = 0;
  }

  function renderBookings() {
    saveCurrentDraft();
    currentEventId = null;
    editingBookingId = null;
    $("#drawer-title").textContent = "我的报名";
    if (!state.bookings.length) {
      drawerContent.innerHTML = `<div class="empty-bookings">
        <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 8h24v32l-12-8-12 8z"/></svg>
        <h3>还没有报名记录</h3><p>从本周四场活动中，选一场感兴趣的吧。</p>
        <button class="button button-primary" type="button" data-action="browse-events">浏览本周活动</button>
      </div>`;
      return;
    }

    const sorted = [...state.bookings].sort((a, b) => eventById(a.eventId).date.localeCompare(eventById(b.eventId).date));
    drawerContent.innerHTML = `<p class="booking-list-intro">共 ${state.bookings.length} 条记录。修改信息不会改变名额，取消后名额立即恢复。</p>
      <div class="booking-records">${sorted.map((booking) => {
        const event = eventById(booking.eventId);
        const asking = pendingCancelId === booking.id;
        const cancelling = cancellingId === booking.id;
        return `<article class="booking-record" data-booking-id="${booking.id}">
          <div class="record-top"><h3>${event.title}</h3><span class="record-status">已报名</span></div>
          <div class="record-details">
            <p>${event.dateLabel} · <span class="number">${event.time}</span></p>
            <p>${event.location}</p>
            <p>${escapeHTML(booking.name)} · ${escapeHTML(booking.department)}</p>
          </div>
          <div class="record-code">${booking.code}</div>
          ${asking ? `<div class="cancel-confirm"><p>确认取消「${event.title}」？本场将释放 1 个名额。</p><div class="record-actions"><button class="button button-danger" type="button" data-action="confirm-cancel" data-id="${booking.id}" ${cancelling ? "disabled" : ""}>${cancelling ? "正在取消…" : "确认取消"}</button><button class="button button-secondary" type="button" data-action="keep-booking" ${cancelling ? "disabled" : ""}>保留报名</button></div></div>` : `<div class="record-actions"><button class="button button-secondary" type="button" data-action="edit-booking" data-id="${booking.id}">修改信息</button><button class="button button-quiet" type="button" data-action="ask-cancel" data-id="${booking.id}">取消报名</button></div>`}
        </article>`;
      }).join("")}</div>`;
  }

  window.events33=()=>EVENTS.map(x=>({...x,left:remainingCount(x.id),mine:!!userBookingFor(x.id)}));window.join33=(id,trigger)=>{selectEvent(id);openBooking(id,trigger)};function openBooking(eventId, trigger = null) {
    const event = eventById(eventId);
    if (!event) return;
    if (remainingCount(eventId) === 0) {
      showToast(`「${event.title}」已满员，暂时无法报名。`, "warning");
      return;
    }
    if (userBookingFor(eventId)) {
      showToast(`你已报名「${event.title}」，无需重复提交。`, "warning");
      pendingCancelId = null;
      openDrawer("我的报名", trigger);
      renderBookings();
      return;
    }
    pendingCancelId = null;
    openDrawer("报名本场", trigger);
    renderBookingForm(eventId);
  }

  async function cancelBooking(bookingId) {
    if (cancellingId) return;
    const booking = state.bookings.find((item) => item.id === bookingId);
    if (!booking) return;
    const event = eventById(booking.eventId);
    cancellingId = bookingId;
    renderBookings();
    const previousBookings = [...state.bookings];
    const previousFeed = [...state.feed];
    try {
      await delay(500);
      state.bookings = state.bookings.filter((item) => item.id !== bookingId);
      state.feed.unshift({ id: `local-${Date.now()}`, eventId: event.id, action: "取消", time: localTimeLabel() });
      saveState();
      pendingCancelId = null;
      cancellingId = null;
      renderAll();
      renderBookings();
      showToast(`已取消「${event.title}」，1 个名额已恢复。`, "success");
    } catch (error) {
      state.bookings = previousBookings;
      state.feed = previousFeed;
      cancellingId = null;
      renderBookings();
      showToast("暂时无法取消，请重试。原报名记录仍然保留。", "warning");
    }
  }

  $("#date-options").addEventListener("click", (event) => {
    const button = event.target.closest("[data-date]");
    if (!button) return;
    selectedDate = button.dataset.date;
    const first = EVENTS.find((item) => selectedDate === "all" || item.date === selectedDate);
    if (first) selectedEventId = first.id;
    renderSchedule();
  });

  scheduleList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const eventId = button.dataset.id;
    if (button.dataset.action === "select") selectEvent(eventId);
    if (button.dataset.action === "book") openBooking(eventId, button);
    if (button.dataset.action === "favorite") {
      const wasFavorite = state.favorites.includes(eventId);
      if (wasFavorite) state.favorites = state.favorites.filter((id) => id !== eventId);
      else state.favorites.push(eventId);
      try {
        saveState();
        renderSchedule();
        showToast(wasFavorite ? `已取消收藏「${eventById(eventId).title}」` : `已收藏「${eventById(eventId).title}」`, "success");
      } catch (error) {
        if (wasFavorite) state.favorites.push(eventId);
        else state.favorites = state.favorites.filter((id) => id !== eventId);
        showToast("收藏暂时无法保存，请重试。", "warning");
      }
    }
  });

  $("#favorites-filter").addEventListener("click", () => {
    favoritesOnly = !favoritesOnly;
    renderSchedule();
  });

  $("#clear-filters").addEventListener("click", () => {
    selectedDate = "all";
    favoritesOnly = false;
    renderSchedule();
  });

  $("#random-event").addEventListener("click", async () => {
    if (randomPending) return;
    const button = $("#random-event");
    const original = button.innerHTML;
    randomPending = true;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>正在选择…</span>';
    try {
      await delay(550);
      const available = EVENTS.filter((event) => remainingCount(event.id) > 0 && !userBookingFor(event.id));
      if (!available.length) throw new Error("NO_AVAILABLE_EVENTS");
      const chosen = available[Math.floor(Math.random() * available.length)];
      selectedDate = "all";
      favoritesOnly = false;
      selectedEventId = chosen.id;
      renderSchedule();
      showToast(`已为你选中「${chosen.title}」，还剩 ${remainingCount(chosen.id)} 席。`, "success");
      const row = $(`.event-row[data-event-id="${chosen.id}"]`);
      if (row) row.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
      selectEvent(chosen.id, true);
    } catch (error) {
      showToast(error.message === "NO_AVAILABLE_EVENTS" ? "可选场次都已完成报名，请查看我的报名。" : "暂时无法选择，请重试。", "warning");
    } finally {
      randomPending = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.innerHTML = original;
    }
  });

  $("#choose-event").addEventListener("click", () => {
    $("#schedule").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    selectEvent(selectedEventId, true);
  });

  $$('[data-action="open-bookings"]').forEach((button) => {
    button.addEventListener("click", () => {
      pendingCancelId = null;
      openDrawer("我的报名", button);
      renderBookings();
    });
  });

  drawerContent.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "close-drawer") closeDrawer();
    if (action === "browse-events") {
      closeDrawer();
      $("#schedule").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
    if (action === "open-bookings") {
      pendingCancelId = null;
      renderBookings();
    }
    if (action === "clear-draft") {
      delete state.drafts[currentEventId];
      try { saveState(); } catch (error) { /* 表单仍可继续填写 */ }
      const form = $("#booking-form");
      if (form) form.reset();
      const notice = $("#draft-notice");
      if (notice) notice.remove();
      showToast("未提交的草稿已清除");
    }
    if (action === "edit-booking") {
      const booking = state.bookings.find((item) => item.id === button.dataset.id);
      if (booking) renderBookingForm(booking.eventId, { editingId: booking.id });
    }
    if (action === "ask-cancel") {
      pendingCancelId = button.dataset.id;
      renderBookings();
      const confirm = $('[data-action="confirm-cancel"]');
      if (confirm) confirm.focus();
    }
    if (action === "keep-booking") {
      pendingCancelId = null;
      renderBookings();
    }
    if (action === "confirm-cancel") cancelBooking(button.dataset.id);
  });

  $("#close-drawer").addEventListener("click", closeDrawer);
  bookingDialog.addEventListener("cancel", (event) => {
    if (submitting || cancellingId) event.preventDefault();
    else saveCurrentDraft();
  });
  bookingDialog.addEventListener("click", (event) => {
    if (event.target === bookingDialog) closeDrawer();
  });
  bookingDialog.addEventListener("close", () => {
    window.clearTimeout(draftTimer);
    if (lastFocused && lastFocused.isConnected) lastFocused.focus({ preventScroll: true });
  });

  $("#reset-data").addEventListener("click", () => resetDialog.showModal());
  $("#confirm-reset").addEventListener("click", async () => {
    const button = $("#confirm-reset");
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = "正在重置…";
    const previous = state;
    try {
      await delay(350);
      state = freshState();
      saveState();
      selectedDate = "all";
      favoritesOnly = false;
      selectedEventId = "ai";
      renderAll();
      resetDialog.close();
      showToast("本机记录已重置，课程名额已恢复。", "success");
    } catch (error) {
      state = previous;
      showToast("暂时无法重置，请检查浏览器存储权限后重试。", "warning");
    } finally {
      button.disabled = false;
      button.textContent = "确认重置";
    }
  });

  renderAll();
})();
