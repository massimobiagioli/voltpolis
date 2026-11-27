export const LINCE_BANTER = [
  'Miao. Ho fame. Non che mi interessi il tuo circuito, eh.',
  'Miaaao. Sto per sedermi sul banco. Proprio lì, dove ti serve.',
  'Prrr... Scusa, stavo russando. Quei fili sono noiosissimi.',
  'Miao. Ho appena fatto cadere una vite dal tavolo. Così, per sport.',
  'Miao. Che noia. Quando arriva la parte con il tonno?',
  'Miao. Ti guardo. Fisso. Senza battere ciglio. Ti dà fastidio?',
  'Miao. Mi lecco una zampa. È più interessante di quello che fai.',
  'Miaaao! Niente, volevo solo dire miao. Forte.',
  'Miao. Questo banco è tiepido. Lo dichiaro mio.',
  'Miao. Se ti distrai, non è colpa mia. È colpa tua che ti distrai.',
];

export const BLAST_WORDS = ['POP!', 'BOOM!', 'FZZT!', 'PAF!', 'BZZAP!', 'KA-POW!'];

export function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}
