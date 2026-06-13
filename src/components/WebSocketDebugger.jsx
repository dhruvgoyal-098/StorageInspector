import React, { useState, useRef } from 'react';
import { Wifi, Send, Trash2 } from 'lucide-react';
import { mockWebSocketServer } from '../lib/mockWebSocket';

function WebSocketDebugger() {
  const [wsUrl, setWsUrl] = useState('wss://echo.websocket.org');
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const wsRef = useRef(null);
  const mockServerRef = useRef(null);

  const connect = () => {
    if (wsUrl.includes('mock')) {
      mockServerRef.current = mockWebSocketServer((msg) => {
        setMessages(prev => [...prev, { type: 'received', data: msg, timestamp: Date.now() }]);
      });
      setConnected(true);
      return;
    }
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => setConnected(true);
    ws.onmessage = (e) => setMessages(prev => [...prev, { type: 'received', data: e.data, timestamp: Date.now() }]);
    ws.onclose = () => setConnected(false);
    wsRef.current = ws;
  };

  const disconnect = () => {
    if (mockServerRef.current) {
      mockServerRef.current.close();
      mockServerRef.current = null;
    } else if (wsRef.current) {
      wsRef.current.close();
    }
    setConnected(false);
  };

  const sendMessage = () => {
    if (!connected) return;
    if (mockServerRef.current) {
      mockServerRef.current.send(inputMessage);
    } else if (wsRef.current) {
      wsRef.current.send(inputMessage);
    }
    setMessages(prev => [...prev, { type: 'sent', data: inputMessage, timestamp: Date.now() }]);
    setInputMessage('');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">WebSocket Debugger</h2>
      <div className="flex gap-3">
        <input type="text" value={wsUrl} onChange={(e) => setWsUrl(e.target.value)} className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded" placeholder="ws:// or wss:// or 'mock' for demo" />
        {!connected ? <button onClick={connect} className="px-4 py-2 bg-green-600 rounded">Connect</button> : <button onClick={disconnect} className="px-4 py-2 bg-red-600 rounded">Disconnect</button>}
      </div>
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 h-96 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={`mb-2 ${msg.type === 'sent' ? 'text-right' : 'text-left'}`}>
            <span className={`inline-block px-3 py-1 rounded text-sm ${msg.type === 'sent' ? 'bg-blue-600' : 'bg-gray-700'}`}>
              {msg.type === 'sent' ? '→ ' : '← '}{msg.data}
            </span>
            <div className="text-xs text-gray-500 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</div>
          </div>
        ))}
      </div>
      {connected && (
        <div className="flex gap-2">
          <input type="text" value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} placeholder="Message" className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded" onKeyPress={(e) => e.key === 'Enter' && sendMessage()} />
          <button onClick={sendMessage} className="px-4 py-2 bg-blue-600 rounded flex items-center gap-2"><Send size={16} /> Send</button>
        </div>
      )}
    </div>
  );
}

export default WebSocketDebugger;