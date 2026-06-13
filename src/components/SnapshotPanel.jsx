import React, { useState } from 'react';
import { Camera, GitBranch, Plus } from 'lucide-react';
import { diffLines } from 'diff';

function SnapshotPanel() {
  const [snapshots, setSnapshots] = useState([]);
  const [selectedSnapA, setSelectedSnapA] = useState(null);
  const [selectedSnapB, setSelectedSnapB] = useState(null);
  const [diffResult, setDiffResult] = useState(null);

  const takeSnapshot = () => {
    const snapshot = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      localStorage: { ...localStorage },
      cookies: document.cookie,
    };
    setSnapshots([snapshot, ...snapshots]);
  };

  const compareSnapshots = () => {
    if (!selectedSnapA || !selectedSnapB) return;
    const aStr = JSON.stringify(selectedSnapA.localStorage, null, 2);
    const bStr = JSON.stringify(selectedSnapB.localStorage, null, 2);
    const diff = diffLines(aStr, bStr);
    setDiffResult(diff);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Snapshot Comparison</h2>
        <button onClick={takeSnapshot} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 rounded"><Camera size={16} /> Take Snapshot</button>
      </div>
      <div className="flex gap-4">
        <div className="flex-1 bg-gray-800 p-4 rounded border border-gray-700">
          <label className="block text-sm mb-2">Snapshot A</label>
          <select className="w-full bg-gray-700 p-2 rounded" value={selectedSnapA?.id || ''} onChange={(e) => setSelectedSnapA(snapshots.find(s => s.id == e.target.value))}>
            <option value="">Select</option>
            {snapshots.map(s => <option key={s.id} value={s.id}>{s.timestamp}</option>)}
          </select>
        </div>
        <div className="flex-1 bg-gray-800 p-4 rounded border border-gray-700">
          <label className="block text-sm mb-2">Snapshot B</label>
          <select className="w-full bg-gray-700 p-2 rounded" value={selectedSnapB?.id || ''} onChange={(e) => setSelectedSnapB(snapshots.find(s => s.id == e.target.value))}>
            <option value="">Select</option>
            {snapshots.map(s => <option key={s.id} value={s.id}>{s.timestamp}</option>)}
          </select>
        </div>
        <button onClick={compareSnapshots} className="px-4 py-2 bg-green-600 rounded h-fit"><GitBranch size={16} /> Compare</button>
      </div>
      {diffResult && (
        <div className="bg-gray-800 p-4 rounded border border-gray-700">
          <h3 className="font-semibold mb-2">Diff Output</h3>
          <pre className="text-xs font-mono overflow-x-auto">
            {diffResult.map((part, idx) => (
              <span key={idx} className={part.added ? 'text-green-400' : part.removed ? 'text-red-400' : 'text-gray-300'}>
                {part.value}
              </span>
            ))}
          </pre>
        </div>
      )}
    </div>
  );
}

export default SnapshotPanel;