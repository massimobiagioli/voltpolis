# White label

The game name stays VOLTPOLIS; each partner brands it with its own logo, colors and tagline.

## Partner logo (mandatory)

1. Prepare the partner logo as a **PNG**, ideally with a transparent background.
2. Save it as **`assets/logo.png`**, replacing the placeholder (`IL TUO LOGO`).
3. Reload the game: the logo appears top-left in the main menu, inside a white 230 × 96 px box.

File guidelines: horizontal, about 2:1 to 3:1; at least 600 px wide; under 300 KB. `npm run validate` fails if the file is missing or is not a PNG. Never ship a real company logo as a demo.

## Colors and texts

- Preset: add `?brand=default`, `?brand=scuola` or `?brand=arcade` to the URL (presets in `src/config/theme.js`).
- Custom: define `window.VOLTPOLIS_THEME` in `index.html` before `src/main.js`:

```html
<script>
  window.VOLTPOLIS_THEME = {
    preset: 'scuola',
    tagline: 'Il laboratorio di elettronica della tua classe',
    colors: { primary: '#ff5fd0', accent: '#7bffb0' },
  };
</script>
```

## Embedding

- `?embed=1`: transparent background inside an `<iframe>`.
- Game events: define `window.VOLTPOLIS_TRACK = (event, payload) => { ... }`, or listen to `postMessage` messages with `source: 'voltpolis'` from the iframe. `?parentOrigin=https://partner.example` restricts the recipient (default `*`; payloads contain game progress only, no personal data).
- Event list: see `ARCHITECTURE.md`.
- The save key `voltpolis.save.v1` is shared by brands on the same domain; to isolate partners, change `STORAGE_NAMESPACE` in `src/config/gameConfig.js`.
