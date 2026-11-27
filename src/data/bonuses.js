export const BONUSES = [
  {
    id: 'tidy',
    label: 'Fili in ordine',
    points: 20,
    text: 'Nessun filo incrociato, fatto con le tue mani.',
    rule: 'chiudi il circuito senza incrociare i fili. Con SBROGLIA non vale.',
  },
  {
    id: 'fast',
    label: 'Fulmine',
    points: 20,
    seconds: 60,
    text: 'Risolta in meno di un minuto.',
    rule: 'risolvi la missione prima che il tempo finisca.',
  },
  {
    id: 'first-try',
    label: 'Al primo colpo',
    points: 10,
    text: 'Nessuna verifica sbagliata.',
    rule: 'premi VERIFICA una volta sola.',
  },
  {
    id: 'cat-cuddles',
    label: 'Coccole a Lince',
    points: 5,
    hidden: true,
    taps: 3,
    text: 'Hai trovato un segreto: Lince fa le fusa.',
  },
];

export const LINCE_PURRS = [
  'Purr... Non smettere. Anzi, più a sinistra. No, a destra.',
  'Prrr. Va bene, per cinque minuti non ti disturbo. Forse.',
  'Miao! Ok, ti meriti un premio segreto. Non dirlo a Zio Frankie.',
];

export const READY_LINES = [
  'Mi sa che ci siamo! Premi VERIFICA e guardiamo la corrente correre.',
  'Tutto collegato? Allora VERIFICA: vediamo se si accende!',
  'Ho le dita incrociate. Tu premi VERIFICA.',
];

export const FLOW_WORDS = ['CIRCUITO CHIUSO!', 'SI ACCENDE!', 'CORRENTE OK!', 'FUNZIONA!'];

export const BONUS_TAB_TEXT = {
  timeUp: 'tempo scaduto',
  untangled: 'usato SBROGLIA',
  crossed: 'FILI INCROCIATI',
};

export function bonusHint(bonus) {
  return bonus?.rule ? `Bonus ${bonus.label} (+${bonus.points}): ${bonus.rule}` : '';
}

export function bonusById(id) {
  return BONUSES.find((bonus) => bonus.id === id) || null;
}
