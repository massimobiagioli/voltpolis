const CURVE_STEPS = 24;
const WIRE_SAG = { max: 86, base: 26, perPixel: 0.05 };
const RING_RADIUS = { x: 0.33, y: 0.3 };
const GRID = { sideMargin: 190, topRow: 100, bottomRow: 110, singleRowMax: 3 };
const BOARD_EDGE = 10;
const RIGHT_ANGLE = 90;
const QUARTER_TURNS = 4;
const ANGLES = Array.from({ length: QUARTER_TURNS }, (_, quarter) => quarter * RIGHT_ANGLE);
const ENDPOINT_TOLERANCE = 14;
const EXHAUSTIVE_LIMIT = 7;
const SAMPLED_PERMUTATIONS = 3000;
const REFINED_CANDIDATES = 30;

const COST = {
  crossing: 100000,
  overlap: 60000,
  outside: 40000,
  throughBody: 8000,
  quarterTurn: 400,
  halfTurn: 900,
};

const FOOTPRINT = {
  terminalReach: 30,
  decorationReach: 46,
  bodyShrink: 6,
  gap: 14,
  boardInset: 8,
};

const EVAL_CURVE_STEPS = 12;
const LATTICE = { columns: 5, rows: 3, sideInset: 130, topInset: 80, bottomInset: 100 };
const SEARCH = { starts: 2, maxPasses: 5, minGain: 1 };

export function wireCurve(start, end, steps = CURVE_STEPS) {
  const midX = (start.x + end.x) / 2;
  const sag = Math.min(WIRE_SAG.max, WIRE_SAG.base + Math.abs(end.x - start.x) * WIRE_SAG.perPixel);
  const midY = (start.y + end.y) / 2 + sag;
  const points = [];
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    const oneMinus = 1 - t;
    points.push({
      x: oneMinus * oneMinus * start.x + 2 * oneMinus * t * midX + t * t * end.x,
      y: oneMinus * oneMinus * start.y + 2 * oneMinus * t * midY + t * t * end.y,
    });
  }
  return points;
}

function segmentIntersection(p1, p2, p3, p4) {
  const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
  if (Math.abs(d) < 1e-9) return null;
  const t = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
  const u = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
}

function nearAny(point, ends) {
  return ends.some((end) => Math.hypot(point.x - end.x, point.y - end.y) < ENDPOINT_TOLERANCE);
}

function crossingOf(a, b) {
  const ends = [a[0], a[a.length - 1], b[0], b[b.length - 1]];
  for (let i = 1; i < a.length; i += 1) {
    for (let j = 1; j < b.length; j += 1) {
      const hit = segmentIntersection(a[i - 1], a[i], b[j - 1], b[j]);
      if (hit && !nearAny(hit, ends)) return hit;
    }
  }
  return null;
}

export function findCrossings(paths) {
  const crossings = [];
  for (let i = 0; i < paths.length; i += 1) {
    for (let j = i + 1; j < paths.length; j += 1) {
      const hit = crossingOf(paths[i].points, paths[j].points);
      if (hit) crossings.push(hit);
    }
  }
  return crossings;
}

function measure(points) {
  const cumulative = [0];
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    cumulative.push(cumulative[index - 1] + Math.hypot(current.x - previous.x, current.y - previous.y));
  }
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
}

export function pointAlong(segment, t) {
  const { points, cumulative, length } = segment;
  const target = Math.max(0, Math.min(1, t)) * length;
  let index = 0;
  while (index < cumulative.length - 2 && cumulative[index + 1] < target) index += 1;
  const span = cumulative[index + 1] - cumulative[index] || 1;
  const local = (target - cumulative[index]) / span;
  const a = points[index];
  const b = points[index + 1] || a;
  return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local, index };
}

const NON_CONDUCTING = new Set(['battery', 'capacitor']);

export function flowSegments({ views, wirePaths, source, sink, position }) {
  const edges = new Map();
  const link = (from, to, kind, points) => {
    if (!edges.has(from)) edges.set(from, []);
    edges.get(from).push({ to, kind, points });
  };
  wirePaths.forEach(({ wire, points }) => {
    link(wire.a, wire.b, 'wire', points);
    link(wire.b, wire.a, 'wire', points.slice().reverse());
  });
  views.forEach((view, id) => {
    const { type } = view.instance;
    if (NON_CONDUCTING.has(type)) return;
    if (type === 'button' && !view.model?.isButtonClosed?.(id)) return;
    const names = Array.from(view.terminals.keys());
    names.forEach((first) => {
      names.forEach((second) => {
        if (first !== second) link(`${id}.${first}`, `${id}.${second}`, 'internal', null);
      });
    });
  });

  const dist = new Map([[source, 0]]);
  const queue = [source];
  while (queue.length) {
    const current = queue.shift();
    if (current === sink) continue;
    (edges.get(current) || []).forEach(({ to }) => {
      if (dist.has(to)) return;
      dist.set(to, dist.get(current) + 1);
      queue.push(to);
    });
  }

  const segments = [];
  wirePaths.forEach(({ wire, points }) => {
    if (!dist.has(wire.a) || !dist.has(wire.b)) return;
    const forward = dist.get(wire.a) <= dist.get(wire.b);
    segments.push({
      ...measure(forward ? points : points.slice().reverse()),
      start: Math.min(dist.get(wire.a), dist.get(wire.b)),
    });
  });
  edges.forEach((list, from) => {
    list.forEach(({ to, kind }) => {
      if (kind !== 'internal' || !dist.has(from) || dist.get(to) !== dist.get(from) + 1) return;
      const a = position(from);
      const b = position(to);
      if (a && b) segments.push({ ...measure([a, b]), start: dist.get(from) });
    });
  });

  const components = [];
  views.forEach((view, id) => {
    const reached = Array.from(view.terminals.keys())
      .map((name) => dist.get(`${id}.${name}`))
      .filter((value) => value !== undefined);
    if (reached.length) components.push({ id, start: view.instance.type === 'battery' ? 0 : Math.min(...reached) });
  });

  const maxDist = Math.max(0, ...dist.values());
  return {
    segments,
    components,
    duration: dist.has(sink) ? dist.get(sink) : maxDist + 1,
    sinkPosition: position(sink),
  };
}

function terminalAt(view, name, place) {
  const offset = view.terminals.get(name).offset;
  const radians = Phaser.Math.DegToRad(place.angle);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const x = offset.x * view.sign;
  const y = offset.y;
  return {
    x: place.x + (x * cos - y * sin) * view.scale,
    y: place.y + (x * sin + y * cos) * view.scale,
  };
}

function splitTerminal(terminalId) {
  const [id, name] = String(terminalId).split('.');
  return { id, name };
}

function slotSets(ids, area, layout) {
  const n = ids.length;
  const cx = area.x + area.width / 2;
  const cy = area.y + area.height / 2;
  const ring = ids.map((_, index) => {
    const angle = Math.PI + (Math.PI * 2 * index) / n;
    return { x: cx + Math.cos(angle) * area.width * RING_RADIUS.x, y: cy + Math.sin(angle) * area.height * RING_RADIUS.y };
  });
  const rows = n <= GRID.singleRowMax ? 1 : 2;
  const columns = Math.ceil(n / rows);
  const left = area.x + GRID.sideMargin;
  const right = area.x + area.width - GRID.sideMargin;
  const grid = ids.map((_, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    const inRow = row === rows - 1 ? n - columns * (rows - 1) : columns;
    const x = inRow === 1 ? cx : left + ((right - left) * column) / (inRow - 1);
    const y = rows === 1 ? cy : row === 0 ? area.y + GRID.topRow : area.y + area.height - GRID.bottomRow;
    return { x, y };
  });
  return [
    { slots: ring, permute: true },
    { slots: grid, permute: true },
    { slots: ids.map((id) => layout(id)), permute: false },
  ];
}

function permutations(n) {
  const base = Array.from({ length: n }, (_, index) => index);
  if (n > EXHAUSTIVE_LIMIT) {
    return Array.from({ length: SAMPLED_PERMUTATIONS }, () => Phaser.Utils.Array.Shuffle(base.slice()));
  }
  const result = [];
  const walk = (prefix, rest) => {
    if (!rest.length) {
      result.push(prefix);
      return;
    }
    rest.forEach((value, index) => walk([...prefix, value], [...rest.slice(0, index), ...rest.slice(index + 1)]));
  };
  walk([], base);
  return result;
}

function footprint(view, place, withReach) {
  const { width, height } = view.definition;
  let halfWidth = width / 2;
  let halfHeight = height / 2;
  if (withReach) {
    halfHeight = Math.max(halfHeight, height / 2 + FOOTPRINT.decorationReach);
    view.terminals.forEach(({ offset }) => {
      halfWidth = Math.max(halfWidth, Math.abs(offset.x) + FOOTPRINT.terminalReach);
      halfHeight = Math.max(halfHeight, Math.abs(offset.y) + FOOTPRINT.terminalReach);
    });
  } else {
    halfWidth -= FOOTPRINT.bodyShrink;
    halfHeight -= FOOTPRINT.bodyShrink;
  }
  const sideways = Math.round(place.angle / RIGHT_ANGLE) % 2 === 1;
  const w = (sideways ? halfHeight : halfWidth) * view.scale;
  const h = (sideways ? halfWidth : halfHeight) * view.scale;
  return { left: place.x - w, right: place.x + w, top: place.y - h, bottom: place.y + h };
}

function boxesOverlap(a, b, gap) {
  return a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap;
}

function insideBox(point, box) {
  return point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom;
}

function rotationCost(angle) {
  const quarter = Math.round(angle / RIGHT_ANGLE) % QUARTER_TURNS;
  if (quarter === 0) return 0;
  return quarter === 2 ? COST.halfTurn : COST.quarterTurn;
}

function latticePoints(area) {
  const points = [];
  const left = area.x + LATTICE.sideInset;
  const right = area.x + area.width - LATTICE.sideInset;
  const top = area.y + LATTICE.topInset;
  const bottom = area.y + area.height - LATTICE.bottomInset;
  for (let row = 0; row < LATTICE.rows; row += 1) {
    for (let column = 0; column < LATTICE.columns; column += 1) {
      points.push({
        x: left + ((right - left) * column) / (LATTICE.columns - 1),
        y: top + ((bottom - top) * row) / (LATTICE.rows - 1),
      });
    }
  }
  return points;
}

function clonePlacement(placement) {
  return new Map(Array.from(placement.entries(), ([id, place]) => [id, { ...place }]));
}

export function planUntangle({ views, wires, area, layout, clamp }) {
  const ids = Array.from(views.keys());
  const links = wires
    .map((wire) => ({ a: splitTerminal(wire.a), b: splitTerminal(wire.b) }))
    .filter(({ a, b }) => views.has(a.id) && views.has(b.id));
  const endpoints = (placement, link) => [
    terminalAt(views.get(link.a.id), link.a.name, placement.get(link.a.id)),
    terminalAt(views.get(link.b.id), link.b.name, placement.get(link.b.id)),
  ];
  const board = {
    left: area.x + FOOTPRINT.boardInset,
    right: area.x + area.width - FOOTPRINT.boardInset,
    top: area.y + FOOTPRINT.boardInset,
    bottom: area.y + area.height - FOOTPRINT.boardInset,
  };
  const outside = (point) =>
    point.x < area.x + BOARD_EDGE ||
    point.x > area.x + area.width - BOARD_EDGE ||
    point.y < area.y + BOARD_EDGE ||
    point.y > area.y + area.height - BOARD_EDGE;

  const chordScore = (placement) => {
    const chords = links.map((link) => endpoints(placement, link));
    let score = 0;
    placement.forEach((place) => {
      score += rotationCost(place.angle);
    });
    chords.forEach(([a, b], index) => {
      score += Math.hypot(a.x - b.x, a.y - b.y);
      if (outside(a)) score += COST.outside;
      if (outside(b)) score += COST.outside;
      for (let other = index + 1; other < chords.length; other += 1) {
        if (crossingOf([a, b], chords[other])) score += COST.crossing;
      }
    });
    return score;
  };

  const fullCost = (placement) => {
    let cost = 0;
    const reach = ids.map((id) => footprint(views.get(id), placement.get(id), true));
    const bodies = ids.map((id) => footprint(views.get(id), placement.get(id), false));
    ids.forEach((id, index) => {
      cost += rotationCost(placement.get(id).angle);
      const box = reach[index];
      if (box.left < board.left || box.right > board.right || box.top < board.top || box.bottom > board.bottom) {
        cost += COST.outside;
      }
      for (let other = index + 1; other < ids.length; other += 1) {
        if (boxesOverlap(box, reach[other], FOOTPRINT.gap)) cost += COST.overlap;
      }
    });
    const curves = links.map((link) => {
      const [a, b] = endpoints(placement, link);
      cost += Math.hypot(a.x - b.x, a.y - b.y);
      return wireCurve(a, b, EVAL_CURVE_STEPS);
    });
    curves.forEach((points, index) => {
      const ends = [points[0], points[points.length - 1]];
      bodies.forEach((body) => {
        const hit = points.some((point) => !nearAny(point, ends) && insideBox(point, body));
        if (hit) cost += COST.throughBody;
      });
      for (let other = index + 1; other < curves.length; other += 1) {
        if (crossingOf(points, curves[other])) cost += COST.crossing;
      }
    });
    return cost;
  };

  const candidates = [];
  slotSets(ids, area, layout).forEach(({ slots, permute }) => {
    const orders = permute ? permutations(ids.length) : [ids.map((_, index) => index)];
    orders.forEach((order) => {
      const placement = new Map();
      ids.forEach((id, index) => {
        const slot = clamp(slots[order[index]].x, slots[order[index]].y);
        placement.set(id, { x: slot.x, y: slot.y, angle: 0 });
      });
      candidates.push({ placement, score: chordScore(placement) });
    });
  });
  candidates.sort((a, b) => a.score - b.score);

  const starts = candidates
    .slice(0, REFINED_CANDIDATES)
    .map((candidate) => ({ placement: candidate.placement, cost: fullCost(candidate.placement) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, SEARCH.starts);

  const lattice = latticePoints(area);
  let best = null;
  starts.forEach((start) => {
    const placement = clonePlacement(start.placement);
    let current = start.cost;
    for (let pass = 0; pass < SEARCH.maxPasses; pass += 1) {
      let improved = false;
      ids.forEach((id) => {
        const place = placement.get(id);
        const original = { ...place };
        let choice = original;
        [original, ...lattice].forEach((point) => {
          ANGLES.forEach((angle) => {
            place.x = point.x;
            place.y = point.y;
            place.angle = angle;
            const cost = fullCost(placement);
            if (cost < current - SEARCH.minGain) {
              current = cost;
              choice = { x: point.x, y: point.y, angle };
              improved = true;
            }
          });
        });
        Object.assign(place, choice);
      });
      if (!improved) break;
    }
    if (!best || current < best.cost) best = { placement, cost: current };
  });

  const finalPaths = links.map((link) => ({ points: wireCurve(...endpoints(best.placement, link)) }));
  return { placements: best.placement, crossings: findCrossings(finalPaths).length };
}
