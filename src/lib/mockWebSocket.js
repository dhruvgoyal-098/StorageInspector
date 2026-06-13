export function mockWebSocketServer(onMessage) {
  const interval = setInterval(() => {
    const mockData = {
      event: 'ping',
      timestamp: Date.now(),
      data: { value: Math.random() * 100 }
    };
    onMessage(JSON.stringify(mockData));
  }, 3000);

  return {
    send: (msg) => {
      onMessage(`Echo: ${msg}`);
    },
    close: () => clearInterval(interval)
  };
}