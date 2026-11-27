export const MESSAGE_SOURCE = 'voltpolis';

function embeddedTarget() {
  try {
    if (typeof window === 'undefined' || window.parent === window) return null;
    const origin = new URLSearchParams(window.location.search).get('parentOrigin');
    return { window: window.parent, origin: origin || '*' };
  } catch {
    return null;
  }
}

export class Analytics {
  constructor(hook, { target = embeddedTarget() } = {}) {
    this.hook = typeof hook === 'function' ? hook : null;
    this.target = target;
    this.events = [];
  }

  track(event, payload = {}) {
    const entry = { event, payload, at: Date.now() };
    this.events.push(entry);
    if (this.events.length > 200) this.events.shift();
    try {
      this.hook?.(event, payload);
    } catch {
      this.hookFailures = (this.hookFailures || 0) + 1;
    }
    try {
      this.target?.window.postMessage({ source: MESSAGE_SOURCE, ...entry }, this.target.origin);
    } catch {
      this.target = null;
    }
  }
}
