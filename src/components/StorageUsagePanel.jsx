import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function StorageUsagePanel() {
  const [usage, setUsage] = useState({ used: 0, quota: 0, percentage: 0 });
  const [breakdown, setBreakdown] = useState([]);

  const calculateUsage = async () => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const quota = estimate.quota || 0;
      setUsage({ used, quota, percentage: (used / quota) * 100 });

      // Mock breakdown (real breakdown requires extra work)
      let lsSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const val = localStorage.getItem(key);
        lsSize += (key.length + val.length) * 2;
      }
      setBreakdown([
        { name: 'localStorage', value: lsSize, color: '#3b82f6' },
        { name: 'IndexedDB (approx)', value: used * 0.3, color: '#10b981' },
        { name: 'Cache API (approx)', value: used * 0.5, color: '#f59e0b' },
        { name: 'Other', value: used * 0.1, color: '#ef4444' },
      ]);
    } else {
      setUsage({ used: 0, quota: 0, percentage: 0 });
    }
  };

  useEffect(() => {
    calculateUsage();
  }, []);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Storage Usage Analytics</h2>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">Total Usage</h3>
          <div className="text-3xl font-bold text-blue-400">{formatBytes(usage.used)}</div>
          <div className="text-sm text-gray-400">of {formatBytes(usage.quota)}</div>
          <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${usage.percentage}%` }}></div>
          </div>
          <div className="mt-2 text-right text-xs text-gray-400">{usage.percentage.toFixed(1)}% used</div>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">Storage Breakdown (Estimate)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={breakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {breakdown.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(value) => formatBytes(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default StorageUsagePanel;