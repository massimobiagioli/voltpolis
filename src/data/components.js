export const COMPONENTS = {
  battery: {
    label: 'Batteria',
    hint: 'Dà energia al circuito. Ha un + e un −.',
    width: 180,
    height: 96,
    color: 0x3b4c7a,
    terminals: {
      plus: { offset: { x: 112, y: 0 }, label: '+', name: 'polo +' },
      minus: { offset: { x: -112, y: 0 }, label: '−', name: 'polo −' },
    },
  },
  resistor: {
    label: 'Resistore',
    hint: 'Frena la corrente. Non ha un verso: va bene girato come vuoi.',
    width: 170,
    height: 64,
    color: 0xc7a96a,
    terminals: {
      a: { offset: { x: -108, y: 0 }, label: 'a' },
      b: { offset: { x: 108, y: 0 }, label: 'b' },
    },
  },
  led: {
    label: 'LED',
    hint: 'Si accende se la corrente entra dall’anodo + ed esce dal catodo −.',
    width: 190,
    height: 130,
    color: 0x26314a,
    terminals: {
      anode: { offset: { x: -120, y: 95 }, label: '+', name: 'anodo +' },
      cathode: { offset: { x: 120, y: 95 }, label: '−', name: 'catodo −' },
    },
  },
  button: {
    label: 'Pulsante',
    hint: 'Un cancello per la corrente: premilo per chiudere il circuito.',
    width: 170,
    height: 96,
    color: 0x40527e,
    terminals: {
      a: { offset: { x: -110, y: 0 }, label: 'a' },
      b: { offset: { x: 110, y: 0 }, label: 'b' },
    },
  },
  capacitor: {
    label: 'Condensatore',
    hint: 'Un piccolo serbatoio di energia. Rispetta + e −.',
    width: 170,
    height: 96,
    color: 0x35586b,
    terminals: {
      plus: { offset: { x: -110, y: 0 }, label: '+', name: 'piedino +' },
      minus: { offset: { x: 110, y: 0 }, label: '−', name: 'piedino −' },
    },
  },
  potentiometer: {
    label: 'Potenziometro',
    hint: 'Un resistore regolabile: il cursore W sceglie quanta corrente passa.',
    width: 200,
    height: 110,
    color: 0x574a7a,
    terminals: {
      a: { offset: { x: -124, y: 0 }, label: 'A' },
      wiper: { offset: { x: 0, y: -84 }, label: 'W', name: 'cursore W' },
      b: { offset: { x: 124, y: 0 }, label: 'B' },
    },
  },
};

export const DEFAULT_CAPACITOR_UF = 100;

export const LED_COLORS = {
  red: { label: 'rosso', color: 0xef5350 },
  green: { label: 'verde', color: 0x66bb6a },
  blue: { label: 'blu', color: 0x42a5f5 },
  yellow: { label: 'giallo', color: 0xffd54f },
};

export function componentDefinition(type) {
  return COMPONENTS[type] || null;
}
