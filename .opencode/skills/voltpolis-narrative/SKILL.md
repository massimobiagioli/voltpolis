---
name: voltpolis-narrative
description: Use when writing or reviewing Italian dialogue, character voice, hints, victory or error lines, level intros and recaps for VOLTPOLIS. Triggers on cast names Zak, Zio Frankie, Dr. Sparks, Lince, on src/data/levels dialogue, or on tone and humor checks.
---

# VOLTPOLIS narrative voice

## Canon cast

Only these characters are active. `docs/SCENEGGIATURA.md` is the authority; `docs/SCRIPT.md` supplies the macro-plot and NPC guides.

| Key | Name | Role | Voice |
|---|---|---|---|
| `zak` | Zak | Protagonista, bambino nerd | Entusiasta, veloce, curioso, mai saccente. Ammette le paure con ironia. |
| `frankie` | Zio Frankie | Mentore | Calmo, ironico, rassicurante. Spiega con immagini concrete e non fa prediche. |
| `sparks` | Dr. Sparks | Burattinaio teatrale | Drammatico, giocoso, treats ogni missione come una sfida. Non è cattivo. |
| `lince` | Lince | Gatto siamese antagonista comico | Sibilante, aristocratico, falsamente gentile. Non dà mai consigli: è solo fastidioso. |
| `direttore` | Direttore Semaforo | NPC Livello 2 | Ansioso, teatrale, sempre sull'orlo del collasso. |
| `orologiaio` | Orologiaio Cieco | NPC Livello 3 | Calmo, sensoriale, parla per immagini. |
| `sindaco` | Sindaco Binario | NPC Livello 4 | Formale, digitale, con piccole metafore da ufficio. |
| `regia` | REGIA | Nota di scena | Italiano descrittivo, non recitato. |

Do **not** reintroduce Pixel, Sparky, Nonna Resistenza or Dott. Cortocircuito. They belong to a discarded draft. If a plot beat needs a villain in levels 3–5, use Lince and Dr. Sparks until a coherent new antagonist is approved.

## Rules

1. **2 lines max** per dialogue beat on screen.
2. **4 beats max** before an action, a puzzle step or a speaker change.
3. **Errors are comic lessons**, never punishments. Someone jokes; Frankie reframes; Zak retries.
4. **Victory is shared joy**, not a score report. Zak celebrates; Frankie adds a dry correction; Sparks comments from offstage.
5. **Show, don't lecture.** One concrete metaphor per concept is enough.
6. **No emoji** in dialogue or UI labels.
7. **Italian, natural, spoken.** Avoid bureaucratic phrasing and English loanwords when an Italian term exists.
8. Lince never genuinely insults the child. He is jealous, lazy and mischievous, not cruel.
9. Dr. Sparks never threatens real harm. His "esplosioni" are theatrical exaggeration.
10. Frankie never says "hai sbagliato" as a verdict. He says what to try next.

## Character-specific patterns

### Zak
- Short sentences, questions, self-correction.
- Uses comparisons from everyday life: videogames, scuola, merenda, animali.
- Celebrates loudly, then doubts himself softly.

Examples:
- "Ok, ok. Se non funziona, provo un'altra strada. Mica esplode... no?"
- "Quindi il resistore è come una cannuccia stretta? Bellissimo."

### Zio Frankie
- Warm, dry, never condescending.
- Turns physics into household objects.
- Ends hints with a concrete next action.

Examples:
- "La corrente non ha fretta. Tu sì. Ecco il problema."
- "Prima il positivo, poi il resistore. Una cosa per volta."

### Dr. Sparks
- Theatrical pauses, mock disappointment, mock menace.
- Treats errors as "esperienze formative esplosive".
- Always returns to encouragement.

Examples:
- "Non hai fatto esplodere niente. Sono quasi deluso."
- "Un fallimento ben fatto è una lezione con il fumo incluso."

### Lince
- Starts with "Miao."
- Is only annoying: yawns, demands food, sits on the bench, interrupts, stares, knocks things off the table.
- Never gives advice, not even wrong advice. He never comments on how to build the circuit.
- Frames laziness or chaos as elegance. Never evil, never mean to the child.

Examples (from `src/data/banter.js`):
- "Miaaao. Sto per sedermi sul banco. Proprio lì, dove ti serve."
- "Miao. Che noia. Quando arriva la parte con il tonno?"
- "Prrr... Scusa, stavo russando. Quei fili sono noiosissimi."

## Dialogue formats

```js
{ speaker: 'frankie', text: 'Una battuta breve, concreta.' }
```

- `didactic`: 2–4 lines, Frankie explains, Zak reacts.
- `victory`: 2–4 lines, Zak first, then Frankie or Sparks, optional Lince.
- `error`: 2–3 lines, all shown in order as speech bubbles. The first line is a comic reaction valid for any failure (open circuit or burned part); the last line is Frankie's gentle reframe.
- `frankieHint`: one sentence with the next concrete step.
- Speech-bubble lines (`frankieHint`, `linceTease`, every `error` line) stay within 90 characters so they fit in 2 lines.
- `linceTease`: one or two annoying sentences (yawning, food, sitting on the bench, interrupting). Never advice, not even wrong advice. It is delivered by ambient banter; the player cannot invoke a "Lince" button.
- `tips`: three short factual strings, not dialogue.

## Level intro and recap

- Intro: Sparks sets the neighborhood and stakes in 2–4 beats; Zak enters; the NPC guide appears; objective is stated by the UI, not repeated in dialogue.
- Recap: Frankie asks what was learned; Zak lists the concepts in his own words; Lince undercuts; Sparks or Frankie closes with the next destination.
- Keep recaps to 4–6 beats so they do not become a lecture.

## Tone test

Before shipping a line, ask:

- Would an 8-year-old understand it without reading it twice?
- Is the joke about the situation, not about the child?
- Does the line give the player a next action or a feeling, not a scolding?
- Would Zak, Frankie, Sparks or Lince actually say it in that voice?
- Can it be shorter?
