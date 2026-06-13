import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { Search, Trash2, RefreshCw } from 'lucide-react';

function CookiesPanel() {
  const [cookies, setCookies] = useState([]);
  const [search, setSearch] = useState('');

  const loadCookies = () => {
    const all = Cookies.get();
    const cookieArray = Object.entries(all).map(([name, value]) => ({ name, value }));
    setCookies(cookieArray);
  };

  useEffect(() => {
    loadCookies();
  }, []);

  const handleDelete = (name) => {
    Cookies.remove(name);
    loadCookies();
  };

  const filtered = cookies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Cookies Inspector</h2>
        <button onClick={loadCookies} className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded hover:bg-gray-600">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input type="text" placeholder="Search cookies..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded" />
      </div>
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 border-b border-gray-700">
            <tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Value</th><th className="p-3 w-24">Action</th></tr>
          </thead>
          <tbody>
            {filtered.map(cookie => (
              <tr key={cookie.name} className="border-b border-gray-700">
                <td className="p-3 font-mono">{cookie.name}</td>
                <td className="p-3 font-mono text-xs break-all">{cookie.value}</td>
                <td className="p-3"><button onClick={() => handleDelete(cookie.name)} className="text-red-400 hover:text-red-300"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CookiesPanel;