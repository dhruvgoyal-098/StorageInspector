import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Database, Table, RefreshCw, Plus } from 'lucide-react';

function IndexedDBPanel() {
  const [databases, setDatabases] = useState([]);
  const [expandedDB, setExpandedDB] = useState(null);
  const [expandedStore, setExpandedStore] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper to open a database
  const openDB = (dbName) => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };

  // Get all database names (with fallback)
  const listDatabases = async () => {
    setError(null);
    try {
      let dbList = [];
      if (window.indexedDB.databases) {
        dbList = await window.indexedDB.databases();
      }
      if (dbList.length === 0) {
        // Create a demo database so the user sees something
        await createDemoDatabase();
        dbList = await window.indexedDB.databases();
      }
      setDatabases(dbList);
    } catch (err) {
      console.error("Failed to list databases", err);
      setError("Could not list databases. Using demo database.");
      // Fallback: create demo DB anyway
      await createDemoDatabase();
      const demoList = await window.indexedDB.databases();
      setDatabases(demoList);
    }
  };

  // Create a demo IndexedDB with sample data
  const createDemoDatabase = () => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("DemoDB", 1);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("users")) {
          const store = db.createObjectStore("users", { keyPath: "id", autoIncrement: true });
          store.createIndex("name", "name", { unique: false });
        }
        if (!db.objectStoreNames.contains("products")) {
          db.createObjectStore("products", { keyPath: "id", autoIncrement: true });
        }
      };
      request.onsuccess = (event) => {
        const db = event.target.result;
        // Add sample data only if empty
        const tx = db.transaction("users", "readwrite");
        const store = tx.objectStore("users");
        store.count().onsuccess = (e) => {
          if (e.target.result === 0) {
            store.add({ name: "Alice", email: "alice@example.com" });
            store.add({ name: "Bob", email: "bob@example.com" });
          }
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
      request.onerror = () => reject(request.error);
    });
  };

  // Get store names for a database
  const getStoreNames = async (dbName) => {
    const db = await openDB(dbName);
    const names = Array.from(db.objectStoreNames);
    db.close();
    return names;
  };

  // Get all records from a specific store
  const getRecords = async (dbName, storeName) => {
    setLoading(true);
    setError(null);
    try {
      const db = await openDB(dbName);
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const items = await new Promise((resolve, reject) => {
        const result = [];
        const request = store.openCursor();
        request.onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            result.push({ key: cursor.key, value: cursor.value });
            cursor.continue();
          } else {
            resolve(result);
          }
        };
        request.onerror = () => reject(request.error);
      });
      db.close();
      setRecords(items);
    } catch (err) {
      console.error("Error reading records", err);
      setError(`Failed to read from ${storeName}: ${err.message}`);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle database expansion
  const toggleDB = async (dbName) => {
    if (expandedDB === dbName) {
      setExpandedDB(null);
      setExpandedStore(null);
      setRecords([]);
    } else {
      setExpandedDB(dbName);
      const stores = await getStoreNames(dbName);
      // Update the database entry with its stores
      setDatabases(prev => prev.map(db => db.name === dbName ? { ...db, stores } : db));
    }
  };

  // Toggle store expansion
  const toggleStore = async (dbName, storeName) => {
    if (expandedStore === storeName) {
      setExpandedStore(null);
      setRecords([]);
    } else {
      setExpandedStore(storeName);
      await getRecords(dbName, storeName);
    }
  };

  // Manually add a demo record (useful for testing)
  const addDemoRecord = async () => {
    const dbName = "DemoDB";
    const storeName = "users";
    const db = await openDB(dbName);
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.add({ name: `User_${Date.now()}`, email: "new@example.com" });
    tx.oncomplete = () => {
      db.close();
      if (expandedDB === dbName && expandedStore === storeName) {
        getRecords(dbName, storeName);
      } else {
        // Refresh store list
        toggleDB(dbName);
      }
    };
  };

  useEffect(() => {
    listDatabases();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">IndexedDB Explorer</h2>
        <div className="flex gap-2">
          <button
            onClick={() => addDemoRecord()}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-600 rounded hover:bg-green-500"
          >
            <Plus size={16} /> Add Demo User
          </button>
          <button
            onClick={listDatabases}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded hover:bg-gray-600"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        {databases.length === 0 ? (
          <div className="text-gray-400">No IndexedDB databases found.</div>
        ) : (
          databases.map((db) => (
            <div key={db.name} className="mb-2">
              <div
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-700 p-2 rounded"
                onClick={() => toggleDB(db.name)}
              >
                {expandedDB === db.name ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                <Database size={18} className="text-blue-400" />
                <span className="font-mono">{db.name}</span>
                <span className="text-xs text-gray-400">v{db.version || 1}</span>
              </div>

              {expandedDB === db.name && db.stores && (
                <div className="ml-6 pl-4 border-l border-gray-700">
                  {db.stores.map((store) => (
                    <div key={store}>
                      <div
                        className="flex items-center gap-2 cursor-pointer hover:bg-gray-700 p-2 rounded mt-1"
                        onClick={() => toggleStore(db.name, store)}
                      >
                        {expandedStore === store ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        <Table size={16} className="text-green-400" />
                        <span>{store}</span>
                      </div>

                      {expandedStore === store && (
                        <div className="ml-6 mt-2">
                          {loading ? (
                            <div className="text-gray-400 animate-pulse">Loading records...</div>
                          ) : records.length === 0 ? (
                            <div className="text-gray-500 bg-gray-900 p-3 rounded text-sm">
                              No records in this store. Click "Add Demo User" to insert test data.
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-96 overflow-auto">
                              {records.map((rec) => (
                                <div key={rec.key} className="bg-gray-900 p-3 rounded border border-gray-700">
                                  <div className="text-blue-300 text-xs font-mono mb-1">
                                    Key: {JSON.stringify(rec.key)}
                                  </div>
                                  <pre className="text-gray-300 text-xs whitespace-pre-wrap break-all">
                                    {JSON.stringify(rec.value, null, 2)}
                                  </pre>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default IndexedDBPanel;