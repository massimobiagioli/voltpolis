import { componentDefinition } from '../data/components.js';

class UnionFind {
  constructor(items = []) {
    this.parent = new Map();
    this.rank = new Map();
    items.forEach((item) => this.add(item));
  }

  add(item) {
    if (!this.parent.has(item)) {
      this.parent.set(item, item);
      this.rank.set(item, 0);
    }
  }

  find(item) {
    this.add(item);
    let root = item;
    while (this.parent.get(root) !== root) root = this.parent.get(root);
    let current = item;
    while (this.parent.get(current) !== root) {
      const next = this.parent.get(current);
      this.parent.set(current, root);
      current = next;
    }
    return root;
  }

  union(a, b) {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;
    const rankA = this.rank.get(rootA) ?? 0;
    const rankB = this.rank.get(rootB) ?? 0;
    if (rankA < rankB) this.parent.set(rootA, rootB);
    else if (rankA > rankB) this.parent.set(rootB, rootA);
    else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
    }
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

export class CircuitModel {
  constructor() {
    this.components = new Map();
    this.wires = [];
    this.buttonStates = new Map();
    this.potValues = new Map();
  }

  addComponent(instance) {
    this.components.set(instance.id, instance);
    if (instance.type === 'button') this.buttonStates.set(instance.id, false);
    if (instance.type === 'potentiometer') this.potValues.set(instance.id, instance.value ?? 470);
  }

  removeComponent(id) {
    if (!this.components.delete(id)) return false;
    const prefix = `${id}.`;
    this.wires = this.wires.filter((wire) => !wire.a.startsWith(prefix) && !wire.b.startsWith(prefix));
    this.buttonStates.delete(id);
    this.potValues.delete(id);
    return true;
  }

  hasComponent(id) {
    return this.components.has(id);
  }

  instances() {
    return Array.from(this.components.values());
  }

  instance(id) {
    return this.components.get(id) || null;
  }

  terminalIds() {
    const ids = [];
    this.instances().forEach((instance) => {
      const definition = componentDefinition(instance.type);
      if (!definition) return;
      Object.keys(definition.terminals).forEach((terminal) => {
        ids.push(`${instance.id}.${terminal}`);
      });
    });
    return ids;
  }

  hasWire(a, b) {
    return this.wires.some((wire) => (wire.a === a && wire.b === b) || (wire.a === b && wire.b === a));
  }

  addWire(a, b) {
    if (!a || !b || a === b || this.hasWire(a, b)) return false;
    this.wires.push({ a, b });
    return true;
  }

  removeWire(a, b) {
    const index = this.wires.findIndex(
      (wire) => (wire.a === a && wire.b === b) || (wire.a === b && wire.b === a),
    );
    if (index < 0) return false;
    this.wires.splice(index, 1);
    return true;
  }

  resetWires() {
    this.wires = [];
  }

  setButton(id, closed) {
    this.buttonStates.set(id, Boolean(closed));
  }

  toggleButton(id) {
    this.buttonStates.set(id, !this.buttonStates.get(id));
    return this.buttonStates.get(id);
  }

  isButtonClosed(id) {
    return Boolean(this.buttonStates.get(id));
  }

  setPot(id, value) {
    this.potValues.set(id, value);
  }

  cyclePot(id, step = 100, max = 1000) {
    const current = this.potValues.get(id) ?? 0;
    const next = current + step > max ? step : current + step;
    this.potValues.set(id, next);
    return next;
  }

  potValue(id) {
    return this.potValues.get(id) ?? 0;
  }

  wireConnectivity() {
    const unionFind = new UnionFind(this.terminalIds());
    this.wires.forEach((wire) => unionFind.union(wire.a, wire.b));
    return unionFind;
  }

  connectivity() {
    const unionFind = this.wireConnectivity();
    this.buttonStates.forEach((closed, id) => {
      if (!closed) return;
      unionFind.union(`${id}.a`, `${id}.b`);
    });
    return unionFind;
  }
}
