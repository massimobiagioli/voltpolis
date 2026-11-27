import { LED_COLORS, DEFAULT_CAPACITOR_UF } from './components.js';

export const KIT_TEXT = {
  button: 'KIT',
  hint: 'La lista della spesa: tutti i pezzi veri che servono per costruire questo circuito.',
  title: 'Kit della missione',
  intro: 'Ecco cosa ti serve per costruire davvero questo circuito.',
  headers: { name: 'Componente', details: 'Caratteristiche', quantity: 'Quantità' },
  note: 'Con i componenti veri fatti sempre aiutare da un adulto.',
  close: 'CHIUDI',
};

export const KIT_EXTRAS = {
  wire: { name: 'Cavetto', details: 'con morsetti a coccodrillo' },
  spareCable: { name: 'Cavo di ricambio', details: 'per sostituire quello rotto' },
};

export const KIT_DETAILS = {
  battery: () => '9 V, con clip a scatto e fili',
  resistor: (instance) => `${instance.value} Ω, 1/4 W`,
  led: (instance) => `5 mm, colore ${LED_COLORS[instance.color]?.label ?? ''}`.trim(),
  button: () => 'normalmente aperto, a 2 piedini',
  capacitor: (instance) => `${instance.value ?? DEFAULT_CAPACITOR_UF} µF, elettrolitico, almeno 16 V`,
  potentiometer: () => 'da 1000 Ω (1 kΩ), lineare',
};
