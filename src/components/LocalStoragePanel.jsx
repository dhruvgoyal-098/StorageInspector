import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Edit2, Trash2, Save, X, Download, Upload } from 'lucide-react';

function LocalStoragePanel() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const deletingRef = useRef(false); // Prevents multiple delete confirmations

  const safeParse = (str) => {
    try {
      return JSON.parse(str);
    } catch {
      return str;
    }
  };

  const loadItems = () => {
    const allItems = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      allItems.push({ key, value: safeParse(value), rawValue: value });
    }
    setItems(allItems);
  };

  useEffect(() => {
    loadItems();
    const handleStorageChange = () => loadItems();
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleSaveEdit = (key) => {
    localStorage.setItem(key, editValue);
    setEditingKey(null);
    loadItems();
  };

  const handleDelete = (key) => {
    // Prevent multiple simultaneous delete confirmations
    if (deletingRef.current) return;
    deletingRef.current = true;
    
    if (confirm(`Delete "${key}"?`)) {
      localStorage.removeItem(key);
      loadItems();
    }
    
    // Reset after a short delay to allow future deletes
    setTimeout(() => {
      deletingRef.current = false;
    }, 300);
  };

  const handleAdd = () => {
    if (newKey && newValue) {
      localStorage.setItem(newKey, newValue);
      setNewKey('');
      setNewValue('');
      setShowAdd(false);
      loadItems();
    }
  };

  const handleExport = () => {
    const data = {};
    items.forEach(item => { data[item.key] = item.value; });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'localstorage-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        Object.entries(data).forEach(([key, value]) => {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        });
        loadItems();
        alert('Import successful');
      } catch (err) {
        alert('Invalid JSON');
      }
    };
    reader.readAsText(file);
  };

  const filteredItems = items.filter(item =>
    item.key.toLowerCase().includes(search.toLowerCase()) ||
    JSON.stringify(item.value).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">localStorage Explorer</h2>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded hover:bg-gray-600">
            <Download size={16} /> Export
          </button>
          <label className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded hover:bg-gray-600 cursor-pointer">
            <Upload size={16} /> Import
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 rounded hover:bg-blue-500">
            <Plus size={16} /> Add Item
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search keys or values..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded focus:outline-none focus:border-blue-500"
        />
      </div>

      {showAdd && (
        <div className="bg-gray-800 p-4 rounded border border-gray-700">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Key"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded"
            />
            <input
              type="text"
              placeholder="Value"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded"
            />
            <button onClick={handleAdd} className="px-4 py-2 bg-green-600 rounded hover:bg-green-500">Add</button>
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 border-b border-gray-700">
            <tr>
              <th className="text-left p-3 font-semibold">Key</th>
              <th className="text-left p-3 font-semibold">Value</th>
              <th className="text-left p-3 font-semibold w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.key} className="border-b border-gray-700 hover:bg-gray-750">
                <td className="p-3 font-mono text-sm">{item.key}</td>
                <td className="p-3">
                  {editingKey === item.key ? (
                    <textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded font-mono text-sm"
                      rows={2}
                    />
                  ) : (
                    <pre className="font-mono text-xs overflow-x-auto max-w-md whitespace-pre-wrap">
                      {JSON.stringify(item.value, null, 2)}
                    </pre>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    {editingKey === item.key ? (
                      <>
                        <button onClick={() => handleSaveEdit(item.key)} className="text-green-400 hover:text-green-300">
                          <Save size={16} />
                        </button>
                        <button onClick={() => setEditingKey(null)} className="text-gray-400 hover:text-gray-300">
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => { setEditingKey(item.key); setEditValue(item.rawValue); }} className="text-blue-400 hover:text-blue-300">
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent any accidental bubbling
                            handleDelete(item.key);
                          }} 
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-sm text-gray-400">
        Total items: {items.length} | Size: ~{Math.round(JSON.stringify(items).length / 1024)} KB
      </div>
    </div>
  );
}

export default LocalStoragePanel;