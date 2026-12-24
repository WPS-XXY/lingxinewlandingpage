(() => {
  'use strict';

  const resources = Array.isArray(window.QINGTENG_RESOURCES) ? window.QINGTENG_RESOURCES : [];
  const learningData = window.QINGTENG_LEARNING || { metadata: {}, questions: [] };
  const questions = learningData.questions;
  const categoryNames = { math: '数学', english: '英语', courseware: '课件', writing: '作文' };
  const categoryTags = { math: '数学教研', english: '英语教研', courseware: '精品课件', writing: '语文与作文' };
  const knownTerms = ['圆锥曲线', '函数', '课件', '考研', '英语', '作文', '素材', '数学', '语文', '物理', '生物', '导数', '词汇', '文言文', '浮力', '细胞', '开头', '结尾'];
  const validCategories = ['all', ...Object.keys(categoryNames)];
  const validTypes = ['all', 'exam', 'lecture', 'handout', 'material'];
  const validViews = ['all', 'favorites', 'recent'];
  const validGrades = ['all', '初二', '初三', '高一', '高三', '考研'];
  const validSubjects = ['all', '数学', '英语', '语文', '物理', '生物'];
  const validQuestionTypes = ['all', '选择题', '填空题', '解答题', '词汇题', '写作题', '实验探究', '概念理解'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const totalPages = resources.reduce((sum, resource) => sum + resource.pages.length, 0);
  const storageKey = 'qingteng-academy-learning-v2';
  const byId = (id) => document.getElementById(id);

  const searchForm = byId('search-form');
  const searchInput = byId('search-input');
  const searchClear = byId('search-clear');
  const searchFeedback = byId('search-feedback');
  const resourceGrid = byId('resource-grid');
  const resultCount = byId('result-count');
  const resultNote = byId('result-note');
  const emptyState = byId('empty-state');
  const emptyTitle = byId('empty-title');
  const emptyDescription = byId('empty-description');
  const resetFilters = byId('reset-filters');
  const gradeFilter = byId('grade-filter');
  const subjectFilter = byId('subject-filter');
  const questionFilter = byId('question-filter');
  const dialog = byId('resource-dialog');
  const dialogTitle = byId('dialog-title');
  const dialogSummary = byId('dialog-summary');
  const dialogSubject = byId('dialog-subject');
  const dialogMeta = byId('dialog-meta');
  const dialogToc = byId('dialog-toc');
  const tocCount = byId('toc-count');
  const previewPosition = byId('preview-position');
  const previewPage = byId('preview-page');
  const prevPage = byId('prev-page');
  const nextPage = byId('next-page');
  const markRead = byId('mark-read');
  const downloadLink = byId('download-link');
  const downloadNote = byId('download-note');
  const practiceQuestions = byId('practice-questions');
  let currentResource = null;
  let currentPage = 0;
  let currentDialogMode = 'preview';
  let lastOpenedId = null;
  let toastTimer = null;

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  const normalize = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const numberFormatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });
  const formatDate = (isoDate) => dateFormatter.formatToParts(new Date(`${isoDate}T00:00:00`)).map((part) => part.type === 'literal' ? '.' : part.value).join('');
  const formatSize = (bytes) => bytes >= 1024 * 1024 ? `${numberFormatter.format(bytes / 1024 / 1024)}\u00A0MB` : `${numberFormatter.format(Math.ceil(bytes / 1024))}\u00A0KB`;
  const sortedResources = [...resources].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const metadataFor = (resource) => learningData.metadata[resource.id] || { grade: '通用', questionTypes: [] };
  const getResource = (id) => resources.find((resource) => resource.id === id);

  function showToast(message) {
    const toast = byId('toast');
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function loadLearningStore() {
    const fallback = { favorites: [], recent: [], readPages: {}, answers: {}, activityDates: [] };
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!parsed || typeof parsed !== 'object') return fallback;
      return {
        favorites: Array.isArray(parsed.favorites) ? [...new Set(parsed.favorites.filter(getResource))] : [],
        recent: Array.isArray(parsed.recent) ? parsed.recent.filter((entry) => getResource(entry.id)).slice(0, 12) : [],
        readPages: parsed.readPages && typeof parsed.readPages === 'object' ? parsed.readPages : {},
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        activityDates: Array.isArray(parsed.activityDates) ? [...new Set(parsed.activityDates)] : []
      };
    } catch {
      return fallback;
    }
  }

  const learningStore = loadLearningStore();

  function saveLearningStore() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(learningStore));
    } catch {
      showToast('当前浏览器无法保存学习记录');
    }
  }

  function dayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function touchActivity() {
    const today = dayKey();
    if (!learningStore.activityDates.includes(today)) {
      learningStore.activityDates.push(today);
      saveLearningStore();
    }
  }

  function readPagesFor(resourceId) {
    const resource = getResource(resourceId);
    const pages = Array.isArray(learningStore.readPages[resourceId]) ? learningStore.readPages[resourceId] : [];
    return [...new Set(pages.filter((page) => Number.isInteger(page) && resource && page >= 0 && page < resource.pages.length))];
  }

  function recentFor(resourceId) {
    return learningStore.recent.find((entry) => entry.id === resourceId);
  }

  const params = new URLSearchParams(window.location.search);
  const paramValue = (key, fallback, validValues) => validValues.includes(params.get(key)) ? params.get(key) : fallback;
  const state = {
    query: params.get('q') || '',
    category: paramValue('collection', 'all', validCategories),
    type: paramValue('type', 'all', validTypes),
    grade: paramValue('grade', 'all', validGrades),
    subject: paramValue('subject', 'all', validSubjects),
    questionType: paramValue('question', 'all', validQuestionTypes),
    view: paramValue('view', 'all', validViews)
  };
  searchInput.value = state.query;
  gradeFilter.value = state.grade;
  subjectFilter.value = state.subject;
  questionFilter.value = state.questionType;

  function syncURL() {
    try {
      const url = new URL(window.location.href);
      const values = {
        q: state.query,
        collection: state.category === 'all' ? '' : state.category,
        type: state.type === 'all' ? '' : state.type,
        grade: state.grade === 'all' ? '' : state.grade,
        subject: state.subject === 'all' ? '' : state.subject,
        question: state.questionType === 'all' ? '' : state.questionType,
        view: state.view === 'all' ? '' : state.view
      };
      Object.entries(values).forEach(([key, value]) => value ? url.searchParams.set(key, value) : url.searchParams.delete(key));
      window.history.replaceState(null, '', url);
    } catch {
      // file:// 预览环境不支持地址同步时，页面功能保持可用。
    }
  }

  function searchText(resource) {
    const metadata = metadataFor(resource);
    return normalize([
      resource.title, resource.summary, resource.subject, resource.typeLabel,
      categoryNames[resource.category], categoryTags[resource.category], metadata.grade,
      ...metadata.questionTypes,
      ...resource.pages.flatMap((page) => [page.title, page.body])
    ].join(' '));
  }

  const indexedResources = sortedResources.map((resource) => ({ resource, index: searchText(resource) }));

  function matchesQuery(index, query) {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return true;
    if (index.includes(normalizedQuery)) return true;
    const spacedTerms = normalizedQuery.split(' ').filter(Boolean);
    if (spacedTerms.length > 1 && spacedTerms.every((term) => index.includes(term))) return true;
    const chineseTerms = knownTerms.filter((term) => normalizedQuery.includes(term.toLowerCase()));
    return chineseTerms.length > 1 && chineseTerms.every((term) => index.includes(term.toLowerCase()));
  }

  function getFilteredResources() {
    const recentResources = learningStore.recent.map((entry) => getResource(entry.id)).filter(Boolean);
    const base = state.view === 'recent' ? recentResources : sortedResources;
    return base.filter((resource) => {
      const metadata = metadataFor(resource);
      const indexed = indexedResources.find((entry) => entry.resource.id === resource.id);
      const categoryMatch = state.category === 'all' || resource.category === state.category;
      const typeMatch = state.type === 'all' || resource.docType === state.type;
      const gradeMatch = state.grade === 'all' || metadata.grade === state.grade;
      const subjectMatch = state.subject === 'all' || resource.subject === state.subject;
      const questionMatch = state.questionType === 'all' || metadata.questionTypes.includes(state.questionType);
      const favoriteMatch = state.view !== 'favorites' || learningStore.favorites.includes(resource.id);
      return categoryMatch && typeMatch && gradeMatch && subjectMatch && questionMatch && favoriteMatch && matchesQuery(indexed.index, state.query);
    });
  }

  function activeFilterCount() {
    return [state.query, state.category !== 'all', state.type !== 'all', state.grade !== 'all', state.subject !== 'all', state.questionType !== 'all']
      .filter((value) => Boolean(value)).length;
  }

  function activeDescription() {
    const parts = [];
    if (state.query) parts.push(`“${state.query}”`);
    if (state.category !== 'all') parts.push(`「${categoryNames[state.category]}合集」`);
    if (state.grade !== 'all') parts.push(`「${state.grade}」`);
    if (state.subject !== 'all') parts.push(`「${state.subject}」`);
    if (state.questionType !== 'all') parts.push(`「${state.questionType}」`);
    if (state.type !== 'all') {
      const activeType = document.querySelector(`.type-filters [data-type="${state.type}"]`);
      if (activeType) parts.push(`「${activeType.textContent.trim()}」`);
    }
    return parts.join('、');
  }

  function favoriteIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 4.5h11v16L12 17l-5.5 3.5v-16Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  }

  function resourceCard(resource) {
    const title = escapeHTML(resource.title);
    const metadata = metadataFor(resource);
    const favorite = learningStore.favorites.includes(resource.id);
    const readCount = readPagesFor(resource.id).length;
    const recent = recentFor(resource.id);
    const progress = readCount > 0
      ? `已读 ${readCount} / ${resource.pages.length} 页`
      : recent ? `读至内容第 ${recent.lastPage + 1} 页` : '含 2 道随堂练习';
    return `
      <article class="resource-card">
        <button class="resource-open" type="button" data-resource-id="${escapeHTML(resource.id)}" aria-label="预览${title}">
          <span class="resource-top">
            <span class="subject-tag tag-${escapeHTML(resource.category)}">${escapeHTML(resource.subject)} · ${escapeHTML(resource.typeLabel)}</span>
            <span class="format-label" translate="no">${escapeHTML(resource.format)}</span>
          </span>
          <span class="resource-title">${title}</span>
          <span class="resource-summary">${escapeHTML(resource.summary)}</span>
          <span class="resource-footer">
            <span class="resource-meta"><span>${escapeHTML(metadata.grade)}</span><span>${resource.pageCount} 页</span><span>更新于 ${formatDate(resource.updatedAt)}</span></span>
            <span class="resource-progress">${progress}</span>
          </span>
        </button>
        <button class="favorite-button" type="button" data-favorite-id="${escapeHTML(resource.id)}" aria-label="${favorite ? '取消收藏' : '收藏'}${title}" aria-pressed="${favorite}">${favoriteIcon()}</button>
      </article>`;
  }

  function updateViewCounts() {
    byId('all-count').textContent = resources.length;
    byId('favorite-count').textContent = learningStore.favorites.length;
    byId('recent-count').textContent = learningStore.recent.length;
  }

  function renderResources() {
    const filtered = getFilteredResources();
    resourceGrid.innerHTML = filtered.map(resourceCard).join('');
    resourceGrid.hidden = filtered.length === 0;
    emptyState.hidden = filtered.length !== 0;
    const description = activeDescription();
    const viewName = { all: '资料', favorites: '收藏', recent: '最近阅读' }[state.view];
    resultCount.textContent = description ? `找到 ${filtered.length} 份符合 ${description} 的${viewName}` : `共 ${filtered.length} 份${viewName}`;
    resultNote.textContent = state.view === 'recent' ? '按最近阅读排序' : '按最近更新排序';
    searchClear.hidden = !state.query;
    resetFilters.hidden = activeFilterCount() === 0;
    byId('active-filter-count').textContent = `${activeFilterCount()} 项`;
    byId('mobile-filter-count').textContent = `${activeFilterCount()} 项`;
    searchFeedback.textContent = state.query ? `“${state.query}”匹配 ${filtered.length} 份资料，回车查看结果` : `输入关键词，实时查找 ${resources.length} 份资料`;

    if (state.view === 'favorites' && learningStore.favorites.length === 0) {
      emptyTitle.textContent = '还没有收藏资料';
      emptyDescription.textContent = '点击资料右上角的收藏按钮，就能在这里集中查看。';
    } else if (state.view === 'recent' && learningStore.recent.length === 0) {
      emptyTitle.textContent = '还没有阅读记录';
      emptyDescription.textContent = '打开任意资料预览后，可从最近阅读继续上次的位置。';
    } else {
      emptyTitle.textContent = '暂时没有匹配资料';
      emptyDescription.textContent = description ? `没有找到符合 ${description} 的资料，试试调整或清空筛选。` : '试试「导数」「考研」「作文」，或清空当前筛选。';
    }

    document.querySelectorAll('.subject-card').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.category === state.category)));
    document.querySelectorAll('.type-filters button').forEach((button) => {
      const active = button.dataset.type === state.type;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('.view-tabs button').forEach((button) => {
      const active = button.dataset.view === state.view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    gradeFilter.value = state.grade;
    subjectFilter.value = state.subject;
    questionFilter.value = state.questionType;
    updateViewCounts();
    syncURL();
  }

  function calculateStreak() {
    const activeDates = new Set(learningStore.activityDates);
    if (!activeDates.size) return 0;
    const cursor = new Date();
    if (!activeDates.has(dayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
      if (!activeDates.has(dayKey(cursor))) return 0;
    }
    let streak = 0;
    while (activeDates.has(dayKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderLearning() {
    const answered = questions.filter((question) => learningStore.answers[question.id]);
    const correct = answered.filter((question) => learningStore.answers[question.id].correct);
    const accuracy = answered.length ? Math.round(correct.length / answered.length * 100) : null;
    const mastery = Math.round(correct.length / questions.length * 100);
    const readCount = resources.reduce((sum, resource) => sum + readPagesFor(resource.id).length, 0);
    byId('accuracy-value').textContent = accuracy === null ? '—' : `${accuracy}%`;
    byId('accuracy-note').textContent = `${answered.length} / ${questions.length} 题已答`;
    byId('mastery-value').textContent = `${mastery}%`;
    byId('mastery-bar').style.transform = `scaleX(${mastery / 100})`;
    byId('mastery-progress').setAttribute('aria-valuenow', String(mastery));
    byId('streak-value').textContent = `${calculateStreak()} 天`;
    byId('read-count').textContent = `${readCount} / ${totalPages} 页`;

    const groups = [
      { name: '数学', subjects: ['数学'] },
      { name: '英语', subjects: ['英语'] },
      { name: '语文', subjects: ['语文'] },
      { name: '综合', subjects: ['物理', '生物'] }
    ];
    byId('feedback-chart').innerHTML = groups.map((group) => {
      const groupQuestions = questions.filter((question) => group.subjects.includes(getResource(question.resourceId).subject));
      const groupAnswered = groupQuestions.filter((question) => learningStore.answers[question.id]);
      const groupCorrect = groupAnswered.filter((question) => learningStore.answers[question.id].correct);
      const percent = groupAnswered.length ? Math.round(groupCorrect.length / groupAnswered.length * 100) : 0;
      return `<div class="feedback-row" aria-label="${group.name}：首次作答 ${groupAnswered.length} 题，答对 ${groupCorrect.length} 题"><span>${group.name}</span><div class="feedback-track" aria-hidden="true"><i style="width:${percent}%"></i></div><span>${groupCorrect.length} / ${groupAnswered.length} 题</span></div>`;
    }).join('');
    updateViewCounts();
  }

  function scrollToLibrary() {
    byId('library').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function clearFilters() {
    state.query = '';
    state.category = 'all';
    state.type = 'all';
    state.grade = 'all';
    state.subject = 'all';
    state.questionType = 'all';
    searchInput.value = '';
    renderResources();
  }

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state.query = searchInput.value.trim();
    renderResources();
    scrollToLibrary();
  });

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value.trim();
    renderResources();
  });

  searchClear.addEventListener('click', () => {
    state.query = '';
    searchInput.value = '';
    renderResources();
    searchInput.focus();
  });

  document.querySelectorAll('[data-query]').forEach((button) => {
    button.addEventListener('click', () => {
      clearFilters();
      state.query = button.dataset.query;
      state.view = 'all';
      searchInput.value = state.query;
      renderResources();
      scrollToLibrary();
    });
  });

  document.querySelectorAll('.subject-card').forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.category;
      state.category = state.category === selected ? 'all' : selected;
      state.type = 'all';
      state.view = 'all';
      renderResources();
      scrollToLibrary();
    });
  });

  document.querySelectorAll('.type-filters button').forEach((button) => {
    button.addEventListener('click', () => {
      state.type = button.dataset.type;
      renderResources();
    });
  });

  document.querySelectorAll('.view-tabs button').forEach((button) => {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      renderResources();
    });
  });

  gradeFilter.addEventListener('change', () => { state.grade = gradeFilter.value; renderResources(); });
  subjectFilter.addEventListener('change', () => { state.subject = subjectFilter.value; renderResources(); });
  questionFilter.addEventListener('change', () => { state.questionType = questionFilter.value; renderResources(); });
  resetFilters.addEventListener('click', () => clearFilters());
  byId('empty-reset').addEventListener('click', () => {
    clearFilters();
    state.view = 'all';
    renderResources();
  });

  byId('filter-toggle').addEventListener('click', () => {
    const expanded = byId('filter-toggle').getAttribute('aria-expanded') === 'true';
    byId('filter-toggle').setAttribute('aria-expanded', String(!expanded));
    byId('filter-fields').classList.toggle('open', !expanded);
  });

  function toggleFavorite(resourceId, source = 'card') {
    const resource = getResource(resourceId);
    if (!resource) return;
    const index = learningStore.favorites.indexOf(resourceId);
    const favorite = index === -1;
    if (favorite) learningStore.favorites.push(resourceId);
    else learningStore.favorites.splice(index, 1);
    saveLearningStore();
    renderResources();
    renderLearning();
    updateDialogFavorite();
    showToast(favorite ? '已加入我的收藏' : '已取消收藏');
    if (source === 'card') {
      const replacement = document.querySelector(`[data-favorite-id="${resourceId}"]`);
      if (replacement) replacement.focus({ preventScroll: true });
      else document.querySelector('[data-view="favorites"]').focus({ preventScroll: true });
    }
  }

  resourceGrid.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('[data-favorite-id]');
    if (favoriteButton) {
      toggleFavorite(favoriteButton.dataset.favoriteId);
      return;
    }
    const trigger = event.target.closest('[data-resource-id]');
    if (trigger) openResource(trigger.dataset.resourceId);
  });

  byId('dialog-favorite').addEventListener('click', () => {
    if (currentResource) toggleFavorite(currentResource.id, 'dialog');
  });

  function recordRecent(resource, pageIndex) {
    learningStore.recent = [{ id: resource.id, lastPage: pageIndex, readAt: Date.now() }, ...learningStore.recent.filter((entry) => entry.id !== resource.id)].slice(0, 12);
    touchActivity();
    saveLearningStore();
    updateViewCounts();
  }

  function renderDocumentBody(body) {
    const lines = String(body ?? '').split('\n');
    const output = [];
    let index = 0;
    const cellSplit = (line) => line.replace(/^\|/, '').split('|').map((cell) => cell.trim());

    while (index < lines.length) {
      const line = lines[index].trim();
      if (!line) { index += 1; continue; }
      if (line.startsWith('|')) {
        const rows = [];
        while (index < lines.length && lines[index].trim().startsWith('|')) {
          rows.push(cellSplit(lines[index].trim()));
          index += 1;
        }
        const [header, ...bodyRows] = rows;
        output.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="数据表格，可横向滚动"><span class="table-scroll-hint">宽表可左右滑动查看完整内容</span><table><thead><tr>${header.map((cell) => `<th>${escapeHTML(cell)}</th>`).join('')}</tr></thead><tbody>${bodyRows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHTML(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (line.startsWith(': ')) {
        const facts = [];
        while (index < lines.length && lines[index].trim().startsWith(': ')) {
          const [label, ...value] = lines[index].trim().slice(2).split('|');
          facts.push(`<div><dt>${escapeHTML(label.trim())}</dt><dd>${escapeHTML(value.join('|').trim())}</dd></div>`);
          index += 1;
        }
        output.push(`<dl class="doc-facts">${facts.join('')}</dl>`);
        continue;
      }
      if (line.startsWith('- ')) {
        const items = [];
        while (index < lines.length && lines[index].trim().startsWith('- ')) {
          items.push(`<li>${escapeHTML(lines[index].trim().slice(2))}</li>`);
          index += 1;
        }
        output.push(`<ul>${items.join('')}</ul>`);
        continue;
      }
      if (line.startsWith('> ')) {
        const quotes = [];
        while (index < lines.length && lines[index].trim().startsWith('> ')) {
          quotes.push(escapeHTML(lines[index].trim().slice(2)));
          index += 1;
        }
        output.push(`<blockquote>${quotes.join('<br>')}</blockquote>`);
        continue;
      }
      if (line.startsWith('## ')) output.push(`<h4>${escapeHTML(line.slice(3))}</h4>`);
      else output.push(`<p>${escapeHTML(line)}</p>`);
      index += 1;
    }
    return output.join('');
  }

  function renderPreviewPage() {
    if (!currentResource) return;
    const page = currentResource.pages[currentPage];
    const isRead = readPagesFor(currentResource.id).includes(currentPage);
    previewPosition.textContent = `内容第 ${currentPage + 1} / ${currentResource.pages.length} 页 · 全文含封面共 ${currentResource.pageCount} 页`;
    previewPage.innerHTML = `<h3>${escapeHTML(page.title)}</h3>${renderDocumentBody(page.body)}`;
    prevPage.disabled = currentPage === 0;
    nextPage.disabled = currentPage === currentResource.pages.length - 1;
    markRead.setAttribute('aria-pressed', String(isRead));
    markRead.textContent = isRead ? '本页已读' : '标记本页已读';
    dialogMeta.innerHTML = `<span>${escapeHTML(metadataFor(currentResource).grade)}</span><span>${currentResource.pageCount} 页</span><span>更新于 ${formatDate(currentResource.updatedAt)}</span><span>已读 ${readPagesFor(currentResource.id).length} / ${currentResource.pages.length} 页</span>`;
    dialogToc.querySelectorAll('.toc-item').forEach((button, index) => {
      const active = index === currentPage;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function changePage(pageIndex) {
    if (!currentResource || pageIndex < 0 || pageIndex >= currentResource.pages.length) return;
    currentPage = pageIndex;
    renderPreviewPage();
    recordRecent(currentResource, currentPage);
    renderLearning();
    if (window.innerWidth > 720) document.querySelector('.preview-panel').scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  function updateDialogFavorite() {
    if (!currentResource) return;
    const favorite = learningStore.favorites.includes(currentResource.id);
    byId('dialog-favorite').setAttribute('aria-pressed', String(favorite));
    byId('dialog-favorite').setAttribute('aria-label', `${favorite ? '取消收藏' : '收藏'}${currentResource.title}`);
    byId('dialog-favorite').querySelector('span').textContent = favorite ? '已收藏' : '收藏';
  }

  function setDialogMode(mode) {
    currentDialogMode = mode;
    const preview = mode === 'preview';
    byId('preview-view').hidden = !preview;
    byId('practice-view').hidden = preview;
    document.querySelectorAll('[data-dialog-mode]').forEach((button) => {
      const active = button.dataset.dialogMode === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (!preview) renderPractice();
  }

  document.querySelectorAll('[data-dialog-mode]').forEach((button) => button.addEventListener('click', () => setDialogMode(button.dataset.dialogMode)));

  function renderPractice() {
    if (!currentResource) return;
    const resourceQuestions = questions.filter((question) => question.resourceId === currentResource.id);
    practiceQuestions.innerHTML = resourceQuestions.map((question, index) => {
      const answerRecord = learningStore.answers[question.id];
      const selected = answerRecord ? answerRecord.selected : null;
      const options = question.options.map((option, optionIndex) => {
        const classes = ['option-label'];
        if (answerRecord && optionIndex === question.answer) classes.push('correct');
        if (answerRecord && optionIndex === selected && selected !== question.answer) classes.push('wrong');
        return `<label class="${classes.join(' ')}"><input type="radio" name="${question.id}" value="${optionIndex}" ${optionIndex === selected ? 'checked' : ''} ${answerRecord ? 'disabled' : ''}><span>${escapeHTML(option)}</span></label>`;
      }).join('');
      const feedback = answerRecord ? `<div class="answer-feedback ${answerRecord.correct ? '' : 'wrong'}" role="status" tabindex="-1"><strong>${answerRecord.correct ? '回答正确，已计入掌握度' : '回答不正确'}</strong>${answerRecord.correct ? '' : `正确答案：${escapeHTML(question.options[question.answer])}<br>`}解析：${escapeHTML(question.explanation)}</div>` : '';
      return `<fieldset class="question-block" data-question-id="${question.id}"><legend><span class="question-number">第 ${index + 1} 题</span>${escapeHTML(question.question)}</legend><div class="question-options">${options}</div>${answerRecord ? '' : '<button class="answer-submit" type="button" data-answer-submit disabled>提交答案</button>'}${feedback}</fieldset>`;
    }).join('');
  }

  practiceQuestions.addEventListener('change', (event) => {
    const fieldset = event.target.closest('.question-block');
    if (fieldset && event.target.matches('input[type="radio"]')) fieldset.querySelector('[data-answer-submit]').disabled = false;
  });

  practiceQuestions.addEventListener('click', (event) => {
    const submit = event.target.closest('[data-answer-submit]');
    if (!submit || !currentResource) return;
    const fieldset = submit.closest('[data-question-id]');
    const question = questions.find((item) => item.id === fieldset.dataset.questionId);
    const selectedInput = fieldset.querySelector('input:checked');
    if (!question || !selectedInput || learningStore.answers[question.id]) return;
    const selected = Number(selectedInput.value);
    learningStore.answers[question.id] = { selected, correct: selected === question.answer, answeredAt: Date.now() };
    touchActivity();
    saveLearningStore();
    renderPractice();
    renderLearning();
    showToast(selected === question.answer ? '回答正确，学习记录已更新' : '答案与解析已显示，首次作答已记录');
    const feedback = document.querySelector(`[data-question-id="${question.id}"] .answer-feedback`);
    if (feedback) feedback.focus({ preventScroll: true });
  });

  window.book33=openResource;function openResource(resourceId) { localStorage.lastRead33=resourceId;window.dispatchEvent(new Event('read33'));
    const resource = getResource(resourceId);
    if (!resource) return;
    currentResource = resource;
    lastOpenedId = resourceId;
    const recent = recentFor(resourceId);
    currentPage = recent ? Math.min(recent.lastPage, resource.pages.length - 1) : 0;
    dialogTitle.textContent = resource.title;
    dialogSummary.textContent = resource.summary;
    dialogSubject.className = `subject-tag tag-${resource.category}`;
    dialogSubject.textContent = `${resource.subject} · ${resource.typeLabel}`;
    tocCount.textContent = `共 ${resource.pages.length} 节`;
    dialogToc.innerHTML = resource.pages.map((page, index) => `<button type="button" class="toc-item" data-page="${index}"><span class="toc-number">${String(index + 1).padStart(2, '0')}</span><span>${escapeHTML(page.title)}</span></button>`).join('');
    downloadLink.href = resource.file;
    downloadLink.setAttribute('download', resource.fileName);
    downloadLink.setAttribute('aria-label', `下载${resource.title}原文件`);
    downloadNote.textContent = `${resource.format} · ${formatSize(resource.fileSize)} · ${resource.fileName}`;
    updateDialogFavorite();
    setDialogMode('preview');
    renderPreviewPage();
    dialog.showModal();
    document.body.classList.add('modal-open');
    byId('dialog-close').focus({ preventScroll: true });
    recordRecent(resource, currentPage);
    renderLearning();
  }

  dialogToc.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (button) changePage(Number(button.dataset.page));
  });
  prevPage.addEventListener('click', () => changePage(currentPage - 1));
  nextPage.addEventListener('click', () => changePage(currentPage + 1));

  markRead.addEventListener('click', () => {
    if (!currentResource) return;
    const pages = readPagesFor(currentResource.id);
    const pageIndex = pages.indexOf(currentPage);
    const markingRead = pageIndex === -1;
    if (markingRead) pages.push(currentPage);
    else pages.splice(pageIndex, 1);
    learningStore.readPages[currentResource.id] = pages;
    if (markingRead) touchActivity();
    saveLearningStore();
    renderPreviewPage();
    recordRecent(currentResource, currentPage);
    renderLearning();
    showToast(markingRead ? '本页已加入阅读清单' : '已取消本页已读标记');
  });

  byId('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    renderResources();
    const trigger = document.querySelector(`[data-resource-id="${lastOpenedId}"]`);
    if (trigger) trigger.focus({ preventScroll: true });
    else document.querySelector('[data-view="all"]').focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', (event) => {
    if (!currentResource || currentDialogMode !== 'preview' || event.target.matches('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); changePage(currentPage - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); changePage(currentPage + 1); }
  });

  document.querySelectorAll('[data-resource-count]').forEach((element) => { element.textContent = resources.length; });
  Object.keys(categoryNames).forEach((category) => {
    const count = resources.filter((resource) => resource.category === category).length;
    document.querySelectorAll(`[data-category-count="${category}"]`).forEach((element) => { element.textContent = count; });
  });

  renderLearning();
  renderResources();
})();
