(function () {
  'use strict';
  if (parent === window) return;
  document.documentElement.classList.add('embedded-demo');
  const website = location.pathname.includes('/website/');
  if (website) {
    document.documentElement.dataset.embeddedPage = location.pathname.split('/').pop().replace('.html', '');
    // This frame navigates between documents, so DOM retention alone cannot keep
    // the landing-page draft when returning from a workspace or management page.
    const draft = document.querySelector('#webInput');
    if (draft) {
      const key = 'lingxi:website:landing-draft';
      try { draft.value = sessionStorage.getItem(key) ?? draft.value; } catch {}
      const saveDraft = () => {
        try { sessionStorage.setItem(key, draft.value); } catch {}
      };
      draft.addEventListener('input', saveDraft);
      window.addEventListener('pagehide', saveDraft);
    }
    window.demoScopeToast = (text) => window.showToast?.(text);
    const localPages = new Set(['index.html', 'fullstack-cloud.html', 'cloud-apps-manage.html', 'cloud-upgrade.html', 'cloud-plans-benefits.html', 'cloud-console.html', 'settings-points-detail.html']);
    const websiteRoot = new URL('./', location.href);
    // Only route sibling workspace pages here. Showcase index.html files are standalone apps.
    const isWorkspacePage = target => target.origin === websiteRoot.origin
      && new URL('./',target).pathname === websiteRoot.pathname
      && localPages.has(target.pathname.split('/').pop());
    const nativeOpen = window.open.bind(window);
    // Native target=_blank links do not call window.open. Keep local cloud
    // pages in the embedded workspace just like scripted navigation.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link || link.target !== '_blank') return;
      const target = new URL(link.href, location.href);
      if (isWorkspacePage(target)) {
        event.preventDefault();
        location.href = target.href;
      }
    }, true);
    window.open = function (url, ...args) {
      const target = new URL(url, location.href);
      if (isWorkspacePage(target)) {
        location.href = target.href;
        return window;
      }
      return nativeOpen(url, ...args);
    };
    if (!['index', 'fullstack-cloud'].includes(document.documentElement.dataset.embeddedPage)) {
      const toolbar = document.createElement('nav');
      toolbar.className = 'embedded-module-toolbar';
      toolbar.setAttribute('aria-label', '网站专区导航');
      const back = document.createElement('a');
      back.href = 'index.html?embedded=1#website';
      back.textContent = '‹ 返回网站专区';
      toolbar.appendChild(back);
      document.body.appendChild(toolbar);
    }
  }
  function navigate(mode) {
    parent.postMessage({ type: 'lingxi:navigate', mode }, location.origin);
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="home"], [data-nav="网站"], #navHome, #navWebsite');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation();
    navigate(button.matches('[data-nav="网站"], #navWebsite') ? 'site' : 'home');
  }, true);
  if (website) document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const target = new URL(link.href, location.href);
    if (target.origin === location.origin && target.pathname === new URL('index.html', location.href).pathname) {
      event.preventDefault();
      // Return to the website landing page inside this frame.
      location.href = 'index.html?embedded=1#website';
    }
  });
  document.documentElement.dataset.embeddedReady = 'true';
})();
