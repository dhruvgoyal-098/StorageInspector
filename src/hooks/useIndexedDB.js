import { useState } from 'react';
import { openDB } from 'idb';

export function useIndexedDB(dbName, version, stores) {
  const [db, setDb] = useState(null);

  const initDB = async () => {
    const database = await openDB(dbName, version, {
      upgrade(db) {
        stores.forEach(store => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id', autoIncrement: true });
          }
        });
      },
    });
    setDb(database);
    return database;
  };

  const addItem = async (storeName, item) => {
    const database = db || await initDB();
    const tx = database.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await store.add(item);
    await tx.done;
  };

  const getAll = async (storeName) => {
    const database = db || await initDB();
    return await database.getAll(storeName);
  };

  return { initDB, addItem, getAll, db };
}