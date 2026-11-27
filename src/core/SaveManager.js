export class SaveManager {
  constructor(namespace, version) {
    this.key = `${namespace}.save.v${version}`;
    this.version = version;
  }

  read() {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== this.version) return null;
      return data;
    } catch {
      return null;
    }
  }

  write(state) {
    try {
      window.localStorage.setItem(this.key, JSON.stringify(state));
    } catch {
      return false;
    }
    return true;
  }

  clear() {
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      return false;
    }
    return true;
  }
}
