import { useState } from 'react';
import { produce } from 'immer';

export function useSnapshot() {
  const [snapshots, setSnapshots] = useState([]);

  const takeSnapshot = (data) => {
    const snapshot = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      data: produce(data, d => d),
    };
    setSnapshots(prev => [snapshot, ...prev]);
    return snapshot;
  };

  const restoreSnapshot = (snapshotId) => {
    const snapshot = snapshots.find(s => s.id === snapshotId);
    return snapshot ? snapshot.data : null;
  };

  return { snapshots, takeSnapshot, restoreSnapshot };
}