let events = [];
let originalAddEventListener = null;

export function setupEventCollector() {
  if (originalAddEventListener) return;
  originalAddEventListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    const wrappedListener = function(event) {
      events.push({
        type,
        timestamp: Date.now(),
        target: event.target?.tagName || event.target?.id || 'unknown',
        details: { id: event.target?.id, class: event.target?.className }
      });
      if (events.length > 1000) events.shift();
      return listener.apply(this, arguments);
    };
    return originalAddEventListener.call(this, type, wrappedListener, options);
  };
}

export function getEvents() {
  return [...events];
}

export function clearEvents() {
  events = [];
}

export function restoreEventListeners() {
  if (originalAddEventListener) {
    EventTarget.prototype.addEventListener = originalAddEventListener;
    originalAddEventListener = null;
  }
}