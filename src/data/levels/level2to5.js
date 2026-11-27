export const level2 = {
  id: 'l2',
  index: 2,
  title: 'La Fabbrica dei Semafori',
  neighborhood: 'Fabbrica',
  theme: 'Logica booleana: AND, OR, NOT',
  objective: 'Impara la logica booleana. Ripara i semafori. Riporta l’ordine a Voltpolis.',
  npc: 'direttore',
  playable: false,
  intro: [
    {
      speaker: 'sparks',
      text: 'Benvenuto alla Fabbrica dei Semafori, Zak. Qui si producevano i semafori di tutta Voltpolis. Ora sono tutti impazziti.',
    },
    { speaker: 'zak', text: 'Un’orgia di colori?' },
    { speaker: 'sparks', text: 'Non chiedere.' },
    {
      speaker: 'direttore',
      text: 'Finalmente! Un tecnico! Verde e rosso insieme! Giallo che lampeggia come un matto! Devi aiutarmi!',
    },
    { speaker: 'zak', text: 'Ehm. Sono solo un ragazzo.' },
    { speaker: 'direttore', text: 'Un ragazzo con gli occhiali. Va bene lo stesso.' },
  ],
  recap: [
    { speaker: 'zak', text: 'Quindi AND vuole tutti d’accordo, OR si accontenta di uno, NOT dice il contrario.' },
    { speaker: 'frankie', text: 'Perfetto. La logica non è magia: è solo un modo ordinato di dire sì e no.' },
    { speaker: 'lince', text: 'Miao. Io sono sempre d’accordo con me stesso. È già abbastanza logica.' },
  ],
  missions: [],
};

export const level3 = {
  id: 'l3',
  index: 3,
  title: 'Il Tunnel dei Sensori',
  neighborhood: 'Tunnel',
  theme: 'Sensori: LDR, NTC, PIR, FSR',
  objective: 'Fai parlare i componenti con l’ambiente: luce, calore, movimento.',
  npc: 'orologiaio',
  playable: false,
  intro: [
    {
      speaker: 'orologiaio',
      text: 'Non vedo niente, ma sento tutto. Questo tunnel risponde alla luce, al calore e al movimento. Se sai ascoltarli.',
    },
    { speaker: 'zak', text: 'I sensori sono come orecchie per il circuito?' },
    { speaker: 'orologiaio', text: 'Occhi, orecchie e pelle. Dipende dal sensore. E dal tuo coraggio.' },
  ],
  recap: [
    { speaker: 'zak', text: 'LDR per la luce, NTC per il calore, PIR per il movimento, FSR per la pressione.' },
    { speaker: 'frankie', text: 'I sensori trasformano il mondo in segnali. Il circuito ascolta.' },
  ],
  missions: [],
};

export const level4 = {
  id: 'l4',
  index: 4,
  title: 'La Cittadella Digitale',
  neighborhood: 'Cittadella',
  theme: 'Microcontrollori, I/O, PWM',
  objective: 'Riattiva i sistemi digitali della città imparando ingressi, uscite e PWM.',
  npc: 'sindaco',
  playable: false,
  intro: [
    {
      speaker: 'sindaco',
      text: 'Benvenuto alla Cittadella Digitale. Ogni lampione, ogni porta, ogni display dipende da un piccolo cervello elettronico.',
    },
    { speaker: 'zak', text: 'Un microcontrollore è un computer minuscolo?' },
    { speaker: 'sindaco', text: 'Esatto. Legge ingressi, decide, scrive uscite. E ogni tanto va in panico. Come tutti.' },
  ],
  recap: [
    { speaker: 'zak', text: 'Ingressi, uscite, e PWM per regolare la potenza. Il cervello digitale obbedisce ai miei comandi.' },
    { speaker: 'frankie', text: 'Hai dato ordini a un microchip. Speriamo che non se la prenda.' },
  ],
  missions: [],
};

export const level5 = {
  id: 'l5',
  index: 5,
  title: 'Il Cuore del Nucleo',
  neighborhood: 'Nucleo',
  theme: 'MicroPython e firmware',
  objective: 'Scrivi il firmware che stabilizza il Nucleo Volt e riaccendi Voltpolis.',
  npc: 'sparks',
  playable: false,
  intro: [
    {
      speaker: 'sparks',
      text: 'Eccoci al Cuore del Nucleo. Qui non bastano i fili: serve una mente che li faccia ragionare.',
    },
    { speaker: 'zak', text: 'MicroPython. Quindi devo parlare al circuito?' },
    { speaker: 'sparks', text: 'Scrivergli le istruzioni. Con calma e con metodo. Lince, per una volta, sta zitto.' },
    { speaker: 'lince', text: 'Miao. Stavo solo aspettando il momento giusto per rovinare tutto.' },
  ],
  recap: [
    { speaker: 'zak', text: 'Il Nucleo si è riacceso. Ho scritto un firmware. Io. Con le mie mani.' },
    { speaker: 'sparks', text: 'Voltpolis è tornata a brillare. E tu non sei più un apprendista.' },
    { speaker: 'lince', text: 'Miao. Non è una fine. È un nuovo circuito.' },
  ],
  missions: [],
};
