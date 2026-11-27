import { componentDefinition } from '../data/components.js';
import { KIT_DETAILS, KIT_EXTRAS } from '../data/kit.js';

const SPARE_CABLES = 1;

function wiresNeeded(mission) {
  const parent = new Map();
  const find = (node) => {
    while (parent.get(node) !== node) {
      parent.set(node, parent.get(parent.get(node)));
      node = parent.get(node);
    }
    return node;
  };
  (mission.groups || []).forEach((group) => {
    group.forEach((terminal) => {
      if (!parent.has(terminal)) parent.set(terminal, terminal);
    });
    group.slice(1).forEach((terminal) => parent.set(find(terminal), find(group[0])));
  });
  const nodes = new Set(Array.from(parent.keys(), find));
  return parent.size - nodes.size;
}

export function kitParts(mission) {
  return mission.kind === 'repair' ? mission.repair?.parts || [] : mission.components || [];
}

export function buildKit(mission) {
  const rows = new Map();
  const add = (key, name, details, quantity = 1) => {
    if (quantity <= 0) return;
    const row = rows.get(key) || { name, details, quantity: 0 };
    row.quantity += quantity;
    rows.set(key, row);
  };

  kitParts(mission).forEach((instance) => {
    const name = componentDefinition(instance.type)?.label ?? instance.type;
    const details = KIT_DETAILS[instance.type]?.(instance) ?? '';
    add(`${instance.type}|${details}`, name, details);
  });

  if (mission.kind === 'repair' && mission.repair) {
    add('wire', KIT_EXTRAS.wire.name, KIT_EXTRAS.wire.details, mission.repair.cables - SPARE_CABLES);
    add('spare', KIT_EXTRAS.spareCable.name, KIT_EXTRAS.spareCable.details, SPARE_CABLES);
  } else {
    add('wire', KIT_EXTRAS.wire.name, KIT_EXTRAS.wire.details, wiresNeeded(mission));
  }

  return Array.from(rows.values());
}
