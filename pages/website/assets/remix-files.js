// Pass selected files across the local navigation, then remove the temporary copy.
function transferRemixFiles(id, files) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('lingxi-remix-transfer', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', 'readwrite');
      const store = tx.objectStore('files');
      const op = files ? store.put(files, id) : store.get(id);
      if (!files) store.delete(id);
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}
