import { HINT_PENALTY } from '../systems/ScoringSystem.js';

export const CONTROL_TEXT = {
  verify: { label: 'VERIFICA', hint: 'Controlla se il circuito funziona. Se sbagli, qualcosa fa BOOM (per finta).' },
  hint: { label: 'AIUTO', hint: `Zio Frankie ti dà un indizio. Costa ${HINT_PENALTY} VOLT.` },
  tips: { label: 'CONSIGLI', hint: 'Curiosità e regole utili per questa missione. Gratis.' },
  eraser: {
    label: 'GOMMA',
    activeLabel: 'GOMMA ATTIVA',
    hint: 'Accendi la gomma, poi tocca un filo per staccarlo. Tocca di nuovo per spegnerla.',
  },
  tutorial: { label: 'TUTORIAL', hint: `Ti mostro passo passo cosa fare. Costa ${HINT_PENALTY} VOLT, una volta sola.` },
  reset: {
    label: 'RESET',
    circuitHint: 'Rimetti tutto nel cassetto e ricomincia.',
    repairHint: 'Ricomincia la riparazione.',
  },
};

export const NAV_TEXT = {
  back: { label: 'INDIETRO', hint: 'Torna alla schermata precedente.' },
  backToMissions: 'Torna alla lista delle missioni.',
};

export const MISSION_TEXT = {
  tipsTitle: 'Consigli utili',
  hintUsed: (count) => `Suggerimento usato: -${HINT_PENALTY} VOLT su questa missione (${count} totali).`,
  tutorialNote: `Il tutorial conta come un aiuto: -${HINT_PENALTY} VOLT su questa missione, una volta sola.`,
  secretFound: (bonus) => `Segreto trovato: ${bonus.label}, +${bonus.points} VOLT alla fine.`,
};

export const REWARD_TEXT = {
  titleAwarded: 'MISSIONE COMPLETATA',
  titleReplay: 'RIPASSO COMPLETATO',
  base: (points) => `Missione: +${points} VOLT`,
  bonus: (bonus) => `BONUS ${bonus.label}: +${bonus.points}`,
  noBonus: 'Nessun bonus stavolta: prova a essere più veloce o a non incrociare i fili!',
  total: (points) => `Totale missione: +${points} VOLT`,
  alreadyDone: 'Nessun nuovo punto: questa missione era già completata.',
  allPoints: (points) => `VOLT totali: ${points}`,
  badge: (name) => `Badge sbloccato: ${name}`,
  hints: (count) => `Suggerimenti usati: ${count}`,
  next: { label: 'PROSSIMA MISSIONE', hint: 'Vai subito alla missione successiva.' },
  recap: { label: 'RECAP LIVELLO', hint: 'Hai finito il livello: guarda il riepilogo.' },
  missions: { label: 'TORNA ALLE MISSIONI', hint: 'Torna alla lista delle missioni di questo livello.' },
};

export const PUZZLE_TEXT = {
  untangleEmpty: 'Prima metti i pezzi e collega qualche filo',
  untangleWorking: 'SBROGLIO...',
  untangleBetter: 'MEGLIO COSÌ!',
  untangleDone: 'SBROGLIATO!',
};
