export async function getAllDatabases() {
  if (!window.indexedDB.databases) return [];
  return await window.indexedDB.databases();
}

export async function exportDatabase(dbName) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const stores = Array.from(db.objectStoreNames);
  const data = {};
  for (const store of stores) {
    const tx = db.transaction(store, 'readonly');
    const items = await new Promise((resolve) => {
      const result = [];
      const req = tx.objectStore(store).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          result.push({ key: cursor.key, value: cursor.value });
          cursor.continue();
        } else {
          resolve(result);
        }
      };
    });
    data[store] = items;
  }
  db.close();
  return data;
}