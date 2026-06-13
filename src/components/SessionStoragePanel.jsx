import React, { useState, useEffect } from 'react';
import { Search, Edit2, Trash2, Save, X, Plus } from 'lucide-react';

function SessionStoragePanel() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const loadItems = () => {
    const allItems = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      const value = sessionStorage.getItem(key);
      allItems.push({ key, value: safeParse(value), rawValue: value });
    }
    setItems(allItems);
  };

  const safeParse = (str) => {
    try { return JSON.parse(str); } catch { return str; }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleSaveEdit = (key) => {
    sessionStorage.setItem(key, editValue);
    setEditingKey(null);
    loadItems();
  };

  const handleDelete = (key) => {
    if (confirm(`Delete "${key}"?`)) {
      sessionStorage.removeItem(key);
      loadItems();
    }
  };

  const handleAdd = () => {
    if (newKey && newValue) {
      sessionStorage.setItem(newKey, newValue);
      setNewKey('');
      setNewValue('');
      setShowAdd(false);
      loadItems();
    }
  };

  const filteredItems = items.filter(item =>
    item.key.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">sessionStorage Explorer</h2>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 rounded hover:bg-blue-500">
          <Plus size={16} /> Add Item
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search keys..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded"
        />
      </div>

      {showAdd && (
        <div className="bg-gray-800 p-4 rounded border border-gray-700">
          <div className="flex gap-3">
            <input type="text" placeholder="Key" value={newKey} onChange={(e) => setNewKey(e.target.value)} className="flex-1 px-3 py-2 bg-gray-700 rounded" />
            <input type="text" placeholder="Value" value={newValue} onChange={(e) => setNewValue(e.target.value)} className="flex-1 px-3 py-2 bg-gray-700 rounded" />
            <button onClick={handleAdd} className="px-4 py-2 bg-green-600 rounded">Add</button>
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-gray-600 rounded">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 border-b border-gray-700">
            <tr><th className="p-3 text-left">Key</th><th className="p-3 text-left">Value</th><th className="p-3 w-24">Actions</th></tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.key} className="border-b border-gray-700">
                <td className="p-3 font-mono">{item.key}</td>
                <td className="p-3">
                  {editingKey === item.key ? (
                    <textarea value={editValue} onChange={(e) => setEditValue(e.target.value)} className="w-full px-2 py-1 bg-gray-700 rounded" rows={2} />
                  ) : (
                    <pre className="font-mono text-xs">{JSON.stringify(item.value, null, 2)}</pre>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    {editingKey === item.key ? (
                      <><button onClick={() => handleSaveEdit(item.key)} className="text-green-400"><Save size={16} /></button><button onClick={() => setEditingKey(null)} className="text-gray-400"><X size={16} /></button></>
                    ) : (
                      <><button onClick={() => { setEditingKey(item.key); setEditValue(item.rawValue); }} className="text-blue-400"><Edit2 size={16} /></button><button onClick={() => handleDelete(item.key)} className="text-red-400"><Trash2 size={16} /></button></>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SessionStoragePanel;