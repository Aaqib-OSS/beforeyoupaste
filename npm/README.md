# beforeyoupaste

Detect and reversibly mask personal data and secrets in text before it reaches an AI chat, a log file, or a support ticket. Zero dependencies, runs locally, works in Node and the browser.

This is the detector library behind the [BeforeYouPaste Chrome extension](https://github.com/aamirtechs/beforeyoupaste), packaged for direct use in apps, agents, and pipelines. In the GitHub repo it lives in the `npm/` folder; its `detectors.js` is the same file as the extension's `src/detectors.js`, kept in sync with it.

## Why

People paste first and think later. Prompts, tickets, and logs collect emails, card numbers, API keys, and ID numbers, and once sent, that data is out of your hands. Plain redaction is not much better: the model loses the context it needs, and you cannot turn its answer back into something usable.

This library masks reversibly. The same value always becomes the same placeholder, so a model can still reason about relationships in the text, and one `restore()` call swaps the real values back into the reply.

## Install

```bash
npm install beforeyoupaste
```

## Quick start

```js
const { detect, mask, restore } = require('beforeyoupaste');

const text = 'Email jane.doe@example.com, card 4242 4242 4242 4242, key sk-live-9f2...';

detect(text);
// [
//   { type: 'EMAIL', value: 'jane.doe@example.com', start: 6, end: 26 },
//   { type: 'CARD', value: '4242 4242 4242 4242', start: 33, end: 52 },
//   ...
// ]

const { text: safe, map } = mask(text);
// safe: 'Email <EMAIL_1>, card <CARD_1>, key <API_KEY_1>'
// map:  { '<EMAIL_1>': 'jane.doe@example.com', '<CARD_1>': '4242 ...', ... }

// Send `safe` to the model. When the reply comes back with placeholders:
restore(reply, map); // real values swapped back in, locally
```

ES modules work too:

```js
import { detect, mask, restore } from 'beforeyoupaste';
```

In the browser, load `detectors.js` with a script tag and use `window.BeforeYouPasteDetectors`.

## API

### detect(text, options?)

Returns an array of findings: `{ type, value, start, end }`, sorted by position, overlaps resolved. `options.packs` limits which detector packs run (default: all).

### mask(text, existingMap?, options?)

Replaces every finding with a placeholder such as `<EMAIL_1>`. Numbering is consistent per value and continues across calls when you pass the previous map back as `existingMap`. Returns `{ text, map }`.

### restore(text, map)

Swaps placeholders in text back to real values using a map from `mask()`.

### validators

Checksum validators used by the detectors, exported for reuse: `luhnValid`, `ibanValid`, `ssnValid`, `dobValid`, `vinValid`, `verhoeffValid`, `aadhaarValid`. Card, IBAN, and Aadhaar findings are only reported when the checksum passes, which keeps false positives low.

## Detector packs

| Pack | What it catches |
| --- | --- |
| `core` | Email, US phone, SSN, labelled dates of birth, credit cards (Luhn checked), IBAN (mod-97 checked), IPv4, street addresses, internal URLs |
| `developer` | API keys, AWS access keys, GitHub tokens, Slack tokens, JWTs, .env style secrets |
| `india` | Aadhaar numbers (Verhoeff checked) |
| `logistics` | USDOT and MC numbers, VINs (check digit), BOL and PRO numbers, container numbers |

## For agent and app builders

Typical integration: mask user text at your input boundary, keep the map in memory or your own storage, send only the masked text to the model, and restore placeholders in the model's output before showing it. The library itself stores nothing, makes no network requests, and has no dependencies, so it is safe to run in a request handler, a browser, or an edge function.

## Privacy

Detection and masking happen entirely in your process. No telemetry, no servers, no network calls.

## License

MIT, Copyright 2026 Amir Hussain. The detector engine is shared with the BeforeYouPaste Chrome extension and kept in sync with it.
