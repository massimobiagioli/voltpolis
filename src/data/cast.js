export const CAST = {
  zak: {
    name: 'Zak',
    color: 0x4fc3f7,
    role: 'Protagonista',
  },
  frankie: {
    name: 'Zio Frankie',
    color: 0xffb74d,
    role: 'Mentore',
  },
  sparks: {
    name: 'Dr. Sparks',
    color: 0xba68c8,
    role: 'Burattinaio',
  },
  lince: {
    name: 'Lince',
    color: 0x90a4ae,
    role: 'Antagonista comico',
  },
  direttore: {
    name: 'Direttore Semaforo',
    color: 0x81c784,
    role: 'NPC Livello 2',
  },
  orologiaio: {
    name: 'Orologiaio Cieco',
    color: 0x9575cd,
    role: 'NPC Livello 3',
  },
  sindaco: {
    name: 'Sindaco Binario',
    color: 0x4dd0e1,
    role: 'NPC Livello 4',
  },
  regia: {
    name: 'REGIA',
    color: 0x607d8b,
    role: 'Annotazione',
  },
};

export function speakerByName(key) {
  return CAST[key] || { name: key || '???', color: 0x9fb0d0, role: 'Sconosciuto' };
}
