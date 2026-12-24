// Per-tab demo state shared by the website picker and workspace.
const siteCloud = (() => {
  const key = 'lingxi:website:cloud-sites';
  const enabled = new Set(JSON.parse(sessionStorage.getItem(key) || '["gala-rsvp","daily-log"]'));
  return {
    has: id => enabled.has(id),
    get count() { return enabled.size; },
    enable(id) {
      enabled.add(id);
      sessionStorage.setItem(key, JSON.stringify([...enabled]));
    }
  };
})();
