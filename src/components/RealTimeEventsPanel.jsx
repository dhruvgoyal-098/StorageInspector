import React, { useState, useEffect } from 'react';
import { Activity, Eye, MousePointer, Keyboard } from 'lucide-react';
import { setupEventCollector, getEvents } from '../utils/eventCollector';

function RealTimeEventsPanel() {
  const [events, setEvents] = useState([]);
  const [collecting, setCollecting] = useState(false);

  useEffect(() => {
    if (collecting) {
      const interval = setInterval(() => {
        setEvents([...getEvents()]);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [collecting]);

  const startCollecting = () => {
    setupEventCollector();
    setCollecting(true);
  };

  const stopCollecting = () => {
    setCollecting(false);
  };

  const getIcon = (type) => {
    if (type === 'click') return <MousePointer size={14} />;
    if (type === 'keydown') return <Keyboard size={14} />;
    return <Eye size={14} />;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Real-Time Event Inspector</h2>
        {!collecting ? (
          <button onClick={startCollecting} className="px-4 py-2 bg-green-600 rounded">Start Collecting</button>
        ) : (
          <button onClick={stopCollecting} className="px-4 py-2 bg-red-600 rounded">Stop</button>
        )}
      </div>
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 h-96 overflow-y-auto">
        {events.length === 0 && <div className="text-gray-500 text-center">No events captured. Start collecting and interact with the page.</div>}
        {events.map((ev, idx) => (
          <div key={idx} className="border-b border-gray-700 py-2 text-sm flex items-start gap-2">
            <div className="text-gray-400">{getIcon(ev.type)}</div>
            <div className="flex-1">
              <span className="text-blue-400">{ev.type}</span>
              <span className="text-gray-500 ml-2">{new Date(ev.timestamp).toLocaleTimeString()}</span>
              <div className="text-xs text-gray-400 break-all">{ev.target}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RealTimeEventsPanel;