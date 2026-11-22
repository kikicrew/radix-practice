# Radix Practice

**English** | [한국어](README.ko.md)

A small web app for learning binary, octal, decimal and hexadecimal without mixing them up.
Instead of a separate rule for every pair of bases, everything is explained with one idea: place value.
It is plain HTML, CSS and JavaScript, so there is nothing to install, build or run on a server.
The UI is shown in Korean when your browser is set to Korean, and in English otherwise. The button in the top right switches it.

**Try it:** https://kikicrew.github.io/radix-practice/

## Features

- **Place value**: type a number in any base and see all four notations update together. Tap bits on and off, each one labelled with its place value, and see the binary split into groups of 4 (hex) and 3 (octal).
- **How it works**: step-by-step, animated solutions for every conversion
  - base N → decimal: each digit × its place value, then add
  - decimal → base N: the division ladder, reading remainders from bottom to top
  - binary ↔ octal / hex: group or expand 3 or 4 bits at a time
  - octal ↔ hex: go through binary
- **Flashcards**: hex ↔ binary for 0–15, powers of 2, and values you see a lot (`0xFF`, `0o777`, …), plus a 0–15 cheat sheet
- **Quiz**
  - Convert: random conversions at 4, 8 or 16 bits. A wrong answer opens the full solution.
  - Trap: digits like `10` that mean something different in every base. Read the prefix and pick the real value.
  - 60-second sprint
  - Answers like `0xff`, `FF` and `0FF` all count as correct.
- **Progress**: accuracy for each of the 13 question types. Types you miss more often come up more often.
- Material You style UI that follows your system light/dark setting

Base colors stay the same everywhere: binary is blue (`0b`), octal is green (`0o`), decimal is gray, and hex is orange (`0x`).

## Run

Download or clone this repository and open `index.html` in a browser. That's it.

```bash
git clone https://github.com/kikicrew/radix-practice.git
```

Quiz progress is saved only in your browser (`localStorage`). Nothing is sent anywhere.

## Tests

Requirements: Node.js 18+

```bash
npm install
npm test
```

- `tests/logic.test.js`: checks every pair of bases for all values 0–4096, and that each solution's steps arrive at the right answer
- `tests/ui.test.js`: clicks through every tab in a simulated browser (jsdom), in both Korean and English

## Files

| File | What it does |
|---|---|
| `index.html` | Page layout |
| `style.css` | Design |
| `i18n.js` | Korean and English text |
| `convert.js` | Conversions and the step-by-step solutions |
| `quiz.js` | Question generation, grading, and weighting toward weak types |
| `app.js` | Screen behavior |

Code comments are in Korean.

## License

[PolyForm Noncommercial 1.0.0](LICENSE): free for personal, study, research, and other noncommercial use.
Commercial use is not allowed.
