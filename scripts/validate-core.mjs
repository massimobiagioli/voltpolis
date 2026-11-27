import { LEVELS } from '../src/data/levels/index.js';
import { COMPONENTS } from '../src/data/components.js';
import { CAST } from '../src/data/cast.js';
import { CircuitModel } from '../src/systems/CircuitModel.js';
import { verifyCircuit, findFaults } from '../src/systems/CircuitVerifier.js';
import { buildKit, kitParts } from '../src/systems/KitList.js';
import { KIT_EXTRAS } from '../src/data/kit.js';

const KINDS = ['circuit', 'repair'];
const POT_STEPS = 12;
const MIN_LINE_LENGTH = 8;
const MAX_BUBBLE_LINE = 90;

function buildModel(mission) {
  const model = new CircuitModel();
  (mission.components || []).forEach((component) => model.addComponent({ ...component }));
  return model;
}

function wireGroups(model, groups) {
  groups.forEach(([first, ...rest]) => rest.forEach((terminal) => model.addWire(first, terminal)));
}

function validateSolvable(mission, label, add) {
  const empty = buildModel(mission);
  add(!verifyCircuit(empty, mission).ok, `${label}: banco vuoto rifiutato`);

  const model = buildModel(mission);
  wireGroups(model, mission.groups || []);
  if (mission.requireButtonClosed) {
    model.instances()
      .filter((instance) => instance.type === 'button')
      .forEach((button) => model.setButton(button.id, true));
  }

  if (mission.potRange) {
    model.instances()
      .filter((instance) => instance.type === 'potentiometer')
      .forEach((pot) => {
        let reached = false;
        for (let step = 0; step <= POT_STEPS && !reached; step += 1) {
          const value = model.potValue(pot.id);
          reached = value >= mission.potRange.min && value <= mission.potRange.max;
          if (!reached) model.cyclePot(pot.id);
        }
        add(reached, `${label}: ${pot.id} raggiungibile nell'intervallo con REGOLA`);
      });
  }

  const faults = findFaults(model);
  add(faults.length === 0, `${label}: soluzione di riferimento senza esplosioni${faults.length ? ` (${faults.map((fault) => `${fault.id}:${fault.cause}`).join(', ')})` : ''}`);

  const result = verifyCircuit(model, mission);
  add(result.ok, `${label}: soluzione di riferimento accettata${result.ok ? '' : ` (${result.reasons.join(' ')})`}`);

  if (mission.requireButtonClosed) {
    const released = buildModel(mission);
    wireGroups(released, mission.groups || []);
    add(!verifyCircuit(released, mission).ok, `${label}: pulsante rilasciato rifiutato`);
  }
}

function validateDialogue(lines, label, add) {
  if (!Array.isArray(lines) || lines.length === 0) {
    add(false, `${label}: dialogo mancante`);
    return;
  }
  lines.forEach((line, index) => {
    add(Boolean(line && line.speaker), `${label}[${index}]: speaker presente`);
    add(Boolean(line && CAST[line.speaker]), `${label}[${index}]: speaker "${line?.speaker}" nel cast`);
    add(
      Boolean(line && typeof line.text === 'string' && line.text.trim().length > 4),
      `${label}[${index}]: testo non vuoto`,
    );
  });
}

const TUTORIAL_TEXT_MAX = 130;
const TUTORIAL_KINDS = ['place', 'links', 'press', 'tune', 'cable', 'verify'];

function validateTutorial(mission, label, add, ids, terminals) {
  const steps = mission.tutorial;
  if (steps === undefined) return;
  add(Array.isArray(steps) && steps.length > 0, `${label}: tutorial con passi`);
  if (!Array.isArray(steps)) return;

  steps.forEach((step, position) => {
    const stepLabel = `${label} tutorial[${position}]`;
    add(typeof step.text === 'string' && step.text.length > 8, `${stepLabel}: testo`);
    add((step.text || '').length <= TUTORIAL_TEXT_MAX, `${stepLabel}: testo entro ${TUTORIAL_TEXT_MAX} caratteri`);
    add(TUTORIAL_KINDS.filter((kind) => step[kind] !== undefined).length <= 1, `${stepLabel}: una sola azione`);
    if (step.speaker) add(Boolean(CAST[step.speaker]), `${stepLabel}: speaker nel cast`);
    (step.place || []).forEach((id) => add(ids.has(id), `${stepLabel}: componente ${id}`));
    (step.links || []).forEach((pair) => {
      add(Array.isArray(pair) && pair.length === 2, `${stepLabel}: coppia valida`);
      (pair || []).forEach((terminal) => add(terminals.has(terminal), `${stepLabel}: terminale ${terminal}`));
    });
    if (step.press) add(ids.has(step.press), `${stepLabel}: pulsante ${step.press}`);
    if (step.tune) add(ids.has(step.tune) && Boolean(mission.potRange), `${stepLabel}: potenziometro ${step.tune}`);
  });

  if (mission.kind === 'repair') {
    add(steps.some((step) => step.cable), `${label}: tutorial indica il cavo`);
    return;
  }

  const placed = new Set(steps.flatMap((step) => step.place || []));
  add([...ids].every((id) => placed.has(id)), `${label}: tutorial porta tutti i componenti sul banco`);
  add(Boolean(steps[steps.length - 1]?.verify), `${label}: tutorial termina con VERIFICA`);

  const model = new CircuitModel();
  (mission.components || []).forEach((component) => {
    if (placed.has(component.id)) model.addComponent({ ...component });
  });
  steps.forEach((step) => {
    (step.links || []).forEach(([a, b]) => model.addWire(a, b));
    if (step.press) model.setButton(step.press, true);
    if (step.tune && mission.potRange) {
      for (let attempt = 0; attempt <= POT_STEPS; attempt += 1) {
        const value = model.potValue(step.tune);
        if (value >= mission.potRange.min && value <= mission.potRange.max) break;
        model.cyclePot(step.tune);
      }
    }
  });
  const result = verifyCircuit(model, mission);
  add(result.ok, `${label}: seguire il tutorial risolve la missione${result.ok ? '' : ` (${result.reasons.join(' ')})`}`);
}

function validateMission(level, mission, index, add) {
  const label = `${level.id} missione ${index + 1}`;
  add(mission && typeof mission === 'object', `${label}: definita`);
  if (!mission) return;

  add(mission.index === index, `${label}: index coerente`);
  add(typeof mission.title === 'string' && mission.title.length > 2, `${label}: titolo`);
  add(typeof mission.objective === 'string' && mission.objective.length > 8, `${label}: obiettivo`);
  add(KINDS.includes(mission.kind), `${label}: kind valido (${mission.kind})`);
  add(Number.isFinite(mission.points) && mission.points > 0, `${label}: punti`);
  validateDialogue(mission.didactic, `${label} didactic`, add);
  validateDialogue(mission.victory, `${label} victory`, add);
  validateDialogue(mission.error, `${label} error`, add);
  add(Array.isArray(mission.tips) && mission.tips.length > 0, `${label}: tips`);
  add(typeof mission.frankieHint === 'string' && mission.frankieHint.length > MIN_LINE_LENGTH, `${label}: hint Frankie`);
  const bubbleLines = [mission.frankieHint, mission.linceTease, ...(mission.error || []).map((line) => line.text)].filter(Boolean);
  add(bubbleLines.every((line) => line.length <= MAX_BUBBLE_LINE), `${label}: battute nei fumetti entro ${MAX_BUBBLE_LINE} caratteri`);
  add(typeof mission.linceTease === 'string' && mission.linceTease.length > MIN_LINE_LENGTH, `${label}: battuta fastidiosa di Lince`);
  const kit = buildKit(mission);
  add(kit.length > 0 && kit.every((row) => row.name && row.quantity > 0), `${label}: kit con componenti e quantità`);
  const kitComponents = kit.filter((row) => !Object.values(KIT_EXTRAS).some((extra) => extra.name === row.name)).reduce((sum, row) => sum + row.quantity, 0);
  add(kitComponents === kitParts(mission).length, `${label}: il kit elenca tutti i componenti`);
  add(kitParts(mission).every((part) => COMPONENTS[part.type]), `${label}: pezzi del kit validi`);

  if (mission.kind === 'repair') {
    add(Number.isInteger(mission.repair?.cables) && mission.repair.cables > 0, `${label}: numero cavi`);
    add(
      Number.isInteger(mission.repair?.broken) &&
        mission.repair.broken >= 0 &&
        mission.repair.broken < mission.repair.cables,
      `${label}: cavo rotto valido`,
    );
    validateTutorial(mission, label, add, new Set(), new Set());
    return;
  }

  const components = mission.components || [];
  add(components.length > 0, `${label}: componenti`);
  const ids = new Set();
  const terminals = new Set();
  components.forEach((component) => {
    add(Boolean(COMPONENTS[component.type]), `${label}: tipo componente ${component.type}`);
    add(!ids.has(component.id), `${label}: id componente unico (${component.id})`);
    ids.add(component.id);
    const definition = COMPONENTS[component.type];
    if (definition) {
      Object.keys(definition.terminals).forEach((terminal) => terminals.add(`${component.id}.${terminal}`));
    }
  });

  const groups = mission.groups || [];
  add(groups.length > 0, `${label}: gruppi di collegamento`);
  groups.forEach((group) => {
    add(Array.isArray(group) && group.length >= 2, `${label}: gruppo con almeno 2 terminali`);
    (group || []).forEach((terminal) => add(terminals.has(terminal), `${label}: terminale ${terminal}`));
  });

  (mission.forbidden || []).forEach((pair) => {
    add(Array.isArray(pair) && pair.length === 2, `${label}: coppia vietata valida`);
    (pair || []).forEach((terminal) => add(terminals.has(terminal), `${label}: terminale vietato ${terminal}`));
  });

  (mission.required || []).forEach((requirement) => {
    const found = components.some((component) => {
      if (component.type !== requirement.type) return false;
      if (requirement.value !== undefined && Number(component.value) !== Number(requirement.value)) return false;
      if (requirement.color !== undefined && component.color !== requirement.color) return false;
      return true;
    });
    add(found, `${label}: componente richiesto ${requirement.type}`);
  });

  if (mission.requireButtonClosed) {
    add(components.some((component) => component.type === 'button'), `${label}: pulsante richiesto presente`);
  }

  if (mission.potRange) {
    add(
      Number.isFinite(mission.potRange.min) && Number.isFinite(mission.potRange.max),
      `${label}: intervallo potenziometro`,
    );
    add(
      mission.potRange.min < mission.potRange.max,
      `${label}: intervallo potenziometro crescente`,
    );
  }

  validateSolvable(mission, label, add);
  validateTutorial(mission, label, add, ids, terminals);
}

export function validateLevels() {
  const results = [];
  const add = (ok, message) => results.push({ ok: Boolean(ok), message });
  const levelIds = new Set();
  const badgeIds = new Set();

  add(Array.isArray(LEVELS) && LEVELS.length === 5, 'Cinque livelli definiti');

  LEVELS.forEach((level, position) => {
    add(Boolean(level && level.id), `Livello ${position + 1}: id`);
    add(!levelIds.has(level.id), `Livello ${level.id}: id unico`);
    levelIds.add(level.id);
    add(level.index === position + 1, `Livello ${level.id}: index progressivo`);
    add(typeof level.title === 'string' && level.title.length > 2, `Livello ${level.id}: titolo`);
    add(typeof level.objective === 'string' && level.objective.length > 8, `Livello ${level.id}: obiettivo`);
    add(typeof level.playable === 'boolean', `Livello ${level.id}: flag playable`);
    add(Array.isArray(level.missions), `Livello ${level.id}: array missioni`);
    validateDialogue(level.intro, `Livello ${level.id} intro`, add);
    validateDialogue(level.recap, `Livello ${level.id} recap`, add);

    if (!level.playable) {
      add(level.missions.length === 0, `Livello ${level.id}: non giocabile senza missioni`);
      return;
    }

    add(level.missions.length === 10, `Livello ${level.id}: dieci missioni`);
    level.missions.forEach((mission, index) => {
      validateMission(level, mission, index, add);
      if (mission?.badge) {
        add(Boolean(mission.badge.id && mission.badge.name), `Livello ${level.id} missione ${index + 1}: badge valido`);
        add(!badgeIds.has(mission.badge.id), `Livello ${level.id} missione ${index + 1}: badge id unico`);
        badgeIds.add(mission.badge.id);
      }
    });
  });

  const failures = results.filter((result) => !result.ok);
  return {
    ok: failures.length === 0,
    results,
    total: results.length,
    failures: failures.length,
  };
}
