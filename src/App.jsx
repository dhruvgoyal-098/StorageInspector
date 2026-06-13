import React, { useState } from 'react';
import Layout from './components/Layout';
import Sidebar from './components/Sidebar';
import LocalStoragePanel from './components/LocalStoragePanel';
import SessionStoragePanel from './components/SessionStoragePanel';
import CookiesPanel from './components/CookiesPanel';
import IndexedDBPanel from './components/IndexedDBPanel';
import CacheStoragePanel from './components/CacheStoragePanel';
import StorageUsagePanel from './components/StorageUsagePanel';
import SnapshotPanel from './components/SnapshotPanel';
import RealTimeEventsPanel from './components/RealTimeEventsPanel';
import WebSocketDebugger from './components/WebSocketDebugger';

function App() {
  const [activeTab, setActiveTab] = useState('localStorage');

  const renderPanel = () => {
    switch (activeTab) {
      case 'localStorage':
        return <LocalStoragePanel />;
      case 'sessionStorage':
        return <SessionStoragePanel />;
      case 'cookies':
        return <CookiesPanel />;
      case 'indexedDB':
        return <IndexedDBPanel />;
      case 'cacheStorage':
        return <CacheStoragePanel />;
      case 'storageUsage':
        return <StorageUsagePanel />;
      case 'snapshots':
        return <SnapshotPanel />;
      case 'realTimeEvents':
        return <RealTimeEventsPanel />;
      case 'webSocket':
        return <WebSocketDebugger />;
      default:
        return <LocalStoragePanel />;
    }
  };

  return (
    <Layout>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto bg-gray-900 p-6">
        {renderPanel()}
      </main>
    </Layout>
  );
}

export default App;