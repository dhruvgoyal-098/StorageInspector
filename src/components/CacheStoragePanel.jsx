import React, { useState, useEffect } from 'react';
import { FolderOpen, Trash2, RefreshCw } from 'lucide-react';

function CacheStoragePanel() {
  const [caches, setCaches] = useState([]);
  const [selectedCache, setSelectedCache] = useState(null);
  const [cacheEntries, setCacheEntries] = useState([]);

  const loadCaches = async () => {
    if (!('caches' in window)) {
      setCaches([]);
      return;
    }
    const keys = await caches.keys();
    setCaches(keys);
  };

  const viewCache = async (cacheName) => {
    setSelectedCache(cacheName);
    const cache = await caches.open(cacheName);
    const requests = await cache.keys();
    const entries = await Promise.all(requests.map(async (req) => {
      const res = await cache.match(req);
      return { url: req.url, status: res.status, contentType: res.headers.get('content-type') };
    }));
    setCacheEntries(entries);
  };

  const deleteCache = async (cacheName) => {
    await caches.delete(cacheName);
    if (selectedCache === cacheName) {
      setSelectedCache(null);
      setCacheEntries([]);
    }
    loadCaches();
  };

  useEffect(() => {
    loadCaches();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Cache Storage API</h2>
        <button onClick={loadCaches} className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded"><RefreshCw size={16} /> Refresh</button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="font-semibold mb-2">Caches</h3>
          {caches.map(c => (
            <div key={c} className="flex justify-between items-center p-2 hover:bg-gray-700 rounded">
              <button onClick={() => viewCache(c)} className="flex items-center gap-2 flex-1"><FolderOpen size={16} /> {c}</button>
              <button onClick={() => deleteCache(c)} className="text-red-400"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <div className="col-span-2 bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="font-semibold mb-2">{selectedCache ? `Entries in ${selectedCache}` : 'Select a cache'}</h3>
          {cacheEntries.map(entry => (
            <div key={entry.url} className="border-b border-gray-700 py-2 text-xs">
              <div className="font-mono break-all">{entry.url}</div>
              <div className="text-gray-400">Status: {entry.status} | Type: {entry.contentType}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CacheStoragePanel;