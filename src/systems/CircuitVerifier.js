import { componentDefinition } from '../data/components.js';

const TERMINAL_LABELS = {
  plus: '+',
  minus: '−',
  anode: 'anodo (+)',
  cathode: 'catodo (−)',
  a: 'a',
  b: 'b',
  wiper: 'cursore W',
};

export function describeTerminal(terminalId) {
  if (!terminalId || !terminalId.includes('.')) return terminalId || '?';
  const [componentId, terminal] = terminalId.split('.');
  return `${componentId} (${TERMINAL_LABELS[terminal] || terminal})`;
}

function describeRequirement(requirement) {
  const parts = [requirement.type];
  if (requirement.value !== undefined) parts.push(`${requirement.value}Ω`);
  if (requirement.color !== undefined) parts.push(requirement.color);
  return parts.join(' ');
}

const POLARIZED = {
  led: { plus: 'anode', minus: 'cathode' },
  capacitor: { plus: 'plus', minus: 'minus' },
};

const FAULT_MESSAGES = {
  short: (id) => `${id} è in corto: i suoi due piedini sono collegati tra loro.`,
  reversed: (id) => `${id} era montato al contrario: il + va verso il + della batteria.`,
  unprotected: (id) => `${id} era attaccato alla batteria senza resistore: troppa corrente!`,
};

export function describeFault(fault) {
  return FAULT_MESSAGES[fault.cause]?.(fault.id) || `${fault.id} non ha gradito.`;
}

export function findFaults(model) {
  const instances = model.instances();
  const batteries = instances.filter((instance) => instance.type === 'battery');
  if (!batteries.length) return [];
  const wires = model.wireConnectivity();
  const union = model.connectivity();
  const faults = [];

  instances.forEach((instance) => {
    const pins = POLARIZED[instance.type];
    if (!pins) return;
    const plus = `${instance.id}.${pins.plus}`;
    const minus = `${instance.id}.${pins.minus}`;
    if (wires.connected(plus, minus)) {
      faults.push({ id: instance.id, type: instance.type, cause: 'short' });
      return;
    }
    const reversed = batteries.some(
      (battery) => union.connected(plus, `${battery.id}.minus`) || union.connected(minus, `${battery.id}.plus`),
    );
    if (reversed) {
      faults.push({ id: instance.id, type: instance.type, cause: 'reversed' });
      return;
    }
    if (instance.type !== 'led') return;
    const unprotected = batteries.some(
      (battery) => union.connected(plus, `${battery.id}.plus`) && union.connected(minus, `${battery.id}.minus`),
    );
    if (unprotected) faults.push({ id: instance.id, type: instance.type, cause: 'unprotected' });
  });

  return faults;
}

export function verifyCircuit(model, mission, { hintsUsed = 0 } = {}) {
  const reasons = [];
  const instances = model.instances();

  (mission.required || []).forEach((requirement) => {
    const found = instances.some((instance) => {
      if (instance.type !== requirement.type) return false;
      if (requirement.value !== undefined && Number(instance.value) !== Number(requirement.value)) return false;
      if (requirement.color !== undefined && instance.color !== requirement.color) return false;
      return true;
    });
    if (!found) reasons.push(`Manca un componente richiesto: ${describeRequirement(requirement)}.`);
  });

  const wireUnion = model.wireConnectivity();
  instances.forEach((instance) => {
    const definition = componentDefinition(instance.type);
    if (!definition) return;
    const terminals = Object.keys(definition.terminals);
    for (let i = 0; i < terminals.length; i += 1) {
      for (let j = i + 1; j < terminals.length; j += 1) {
        const first = `${instance.id}.${terminals[i]}`;
        const second = `${instance.id}.${terminals[j]}`;
        if (wireUnion.connected(first, second)) {
          reasons.push(`Corto circuito su ${instance.id}: i terminali ${terminals[i]} e ${terminals[j]} sono collegati direttamente.`);
        }
      }
    }
  });

  const union = model.connectivity();

  (mission.groups || []).forEach((group) => {
    if (!group || group.length < 2) return;
    const [first, ...rest] = group;
    rest.forEach((terminal) => {
      if (!union.connected(first, terminal)) {
        reasons.push(`Manca un collegamento tra ${describeTerminal(first)} e ${describeTerminal(terminal)}.`);
      }
    });
  });

  (mission.forbidden || []).forEach(([a, b]) => {
    if (union.connected(a, b)) {
      reasons.push(`Collegamento vietato tra ${describeTerminal(a)} e ${describeTerminal(b)}.`);
    }
  });

  if (mission.requireButtonClosed) {
    const buttons = instances.filter((instance) => instance.type === 'button');
    buttons.forEach((button) => {
      if (!model.isButtonClosed(button.id)) {
        reasons.push(`Premi il pulsante ${button.id} per chiudere il circuito.`);
      }
    });
  }

  if (mission.potRange) {
    const pots = instances.filter((instance) => instance.type === 'potentiometer');
    pots.forEach((pot) => {
      const value = model.potValue(pot.id);
      if (value < mission.potRange.min || value > mission.potRange.max) {
        reasons.push(
          `Regola ${pot.id} tra ${mission.potRange.min}Ω e ${mission.potRange.max}Ω. Ora è a ${value}Ω.`,
        );
      }
    });
  }

  if (!model.wires.length && (mission.groups || []).length) {
    reasons.push('Non c’è ancora nessun filo collegato.');
  }

  return {
    ok: reasons.length === 0,
    reasons,
    hintsUsed,
  };
}
