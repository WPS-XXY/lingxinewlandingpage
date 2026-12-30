/* Unified navigation, retaining the homepagenew shell and each landing page's state. */
(function () {
  'use strict';
  const ui = window.HomepageUI;
  if (!ui) return;
  const main = document.querySelector('.main');
  const host = document.createElement('section');
  host.id = 'integrated-pages';
  host.hidden = true;
  host.setAttribute('aria-label', '创作专区');
  main.appendChild(host);
  const entry = new URLSearchParams(location.search);
  const siteParams = new URLSearchParams({ embedded: '1', v: 'bannerActions4' });
  for (const key of ['gallery', 'template', 'banner', 'menu']) {
    if (entry.has(key)) siteParams.set(key, entry.get(key));
  }
  const pages = {
    ppt: { title: 'PPT 创作专区', src: 'pages/ppt/index.html?embedded=1' },
    education: { title: '教育场景', src: 'pages/website/classroom/index.html' },
    site: { title: '网站开发专区', src: 'pages/website/index.html?' + siteParams + '#website' }
  };
  const frames = new Map();
  let activeMode = 'home';
  // The website workspace lives inside a frame, but its conversation belongs in History.
  const websiteHistory = new Map();
  let currentWebsite = null;
  let requestedWebsite = null;
  function renderWebsiteHistory() {
    const selected = activeMode === 'site' && !host.hidden && currentWebsite;
    const nav = document.querySelector('#menu [data-nav="site"]');
    if (nav && activeMode === 'site' && !host.hidden) {
      nav.classList.toggle('active', !selected);
      if (selected) nav.removeAttribute('aria-current');
      else nav.setAttribute('aria-current', 'page');
    }
    document.querySelectorAll('#menu [data-website-session]').forEach(el => el.remove());
    const first = document.querySelector('#menu [data-session-id]');
    if (!first) return;
    for (const site of [...websiteHistory.values()].reverse()) {
      const button = document.createElement('button');
      button.className = 'menu-item';
      button.dataset.websiteSession = site.id;
      const label = document.createElement('span');
      label.className = 'txt';
      label.textContent = site.title;
      button.appendChild(label);
      if (site === selected) {
        button.classList.add('active');
        button.setAttribute('aria-current', 'page');
      }
      button.onclick = () => {
        if (site === selected) return;
        requestedWebsite = site;
        navigate('site');
        requestedWebsite = null;
      };
      first.before(button);
    }
  }
  const afterMenuRender = ui.afterMenuRender;
  ui.afterMenuRender = function (...args) {
    afterMenuRender.apply(ui, args);
    renderWebsiteHistory();
  };
  function syncWebsite(frame) {
    const id = frame.contentDocument?.documentElement.dataset.websiteSession;
    currentWebsite = id && frame.contentWindow.websiteProjects.get(id);
    if (currentWebsite) {
      websiteHistory.delete(id);
      websiteHistory.set(id, currentWebsite);
    }
    renderWebsiteHistory();
  }
  function updateHash(mode) {
    const hash = mode === 'site' ? '#website' : '#' + mode;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  function show(mode, updateLocation = true) {
    activeMode = mode;
    const page = pages[mode];
    host.hidden = !page;
    main.classList.toggle('integrated-mode', !!page);
    for (const [id, frame] of frames) frame.hidden = id !== mode;
    if (page && !frames.has(mode)) {
      const frame = document.createElement('iframe');
      frame.title = page.title;
      frame.dataset.page = mode;
      if (mode === 'site') frame.addEventListener('load', () => syncWebsite(frame));
      frame.src = page.src;
      frame.setAttribute('allow', 'clipboard-write');
      host.appendChild(frame);
      frames.set(mode, frame);
    }
    if (updateLocation) updateHash(mode);
    document.title = page ? 'WPS 灵犀 · ' + (mode === 'ppt' ? 'PPT' : mode==='education'?'教育场景':'网站') : 'WPS 灵犀 · 首页';
  }
  const setMode = ui.setMode;
  ui.setMode = function (mode) {
    setMode.call(ui, mode);
    show(mode);
    if (mode === 'site' && (requestedWebsite || currentWebsite)) {
      const home = new URL(pages.site.src, location.href);
      frames.get('site').contentWindow.location.href = requestedWebsite
        ? new URL(requestedWebsite.session, home).href : home.href;
    }
  };
  const onView = ui.onView;
  ui.onView = function (view, session) {
    onView.call(ui, view, session);
    if (view !== 'home') {
      host.hidden = true;
      main.classList.remove('integrated-mode');
      updateHash(view === 'docspace' ? 'docs' : 'chat');
    } else show(ui.getMode());
    renderWebsiteHistory();
  };
  function navigate(mode) {
    const button = document.querySelector('[data-nav="' + mode + '"]');
    if (button) button.click();
  }
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-nav="points"]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    navigate('site');
    frames.get('site').src = 'pages/website/settings-points-detail.html?embedded=1';
  }, true);
  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || ![...frames.values()].some(frame => frame.contentWindow === event.source)) return;
    if (event.data?.type === 'lingxi:navigate' && ['home', 'ppt', 'site'].includes(event.data.mode)) navigate(event.data.mode);
  });
  window.addEventListener('hashchange', () => {
    const mode = ({ '#education': 'education', '#ppt': 'ppt', '#video': 'video', '#website': 'site', '#home': 'home' })[location.hash];
    if (mode && mode !== activeMode) navigate(mode);
  });
  const initialMode = ({ '#education': 'education', '#ppt': 'ppt', '#video': 'video', '#website': 'site' })[location.hash];
  if (initialMode) navigate(initialMode);
})();
