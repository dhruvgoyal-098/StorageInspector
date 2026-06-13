import React from 'react';
import { 
  Database, 
  Cookie, 
  HardDrive, 
  Camera, 
  Activity, 
  Wifi,
  Layers,
  Server,
  Boxes
} from 'lucide-react';

const menuItems = [
  { id: 'localStorage', label: 'localStorage', icon: Database },
  { id: 'sessionStorage', label: 'sessionStorage', icon: Server },
  { id: 'cookies', label: 'Cookies', icon: Cookie },
  { id: 'indexedDB', label: 'IndexedDB', icon: Layers },
  { id: 'cacheStorage', label: 'Cache API', icon: Boxes },
  { id: 'storageUsage', label: 'Storage Usage', icon: HardDrive },
  { id: 'snapshots', label: 'Snapshots', icon: Camera },
  { id: 'realTimeEvents', label: 'Live Events', icon: Activity },
  { id: 'webSocket', label: 'WebSocket', icon: Wifi },
];

function Sidebar({ activeTab, onTabChange }) {
  return (
    <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Storage Inspector
        </h1>
        <p className="text-xs text-gray-400 mt-1">DevTools++</p>
      </div>
      <nav className="flex-1 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                activeTab === item.id
                  ? 'bg-gray-700 text-blue-400 border-r-2 border-blue-400'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-700 text-xs text-gray-500">
        <p>Real-time debugging toolkit</p>
        <p className="mt-1">v1.0.0</p>
      </div>
    </aside>
  );
}

export default Sidebar;