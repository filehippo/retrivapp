# Retriv website

The website for [Retriv](https://apps.apple.com/us/app/retriv/id6785891588), the study app you answer out loud.

Live at <https://filehippo.github.io/retrivapp/>. GitHub Pages republishes it every time `main` is pushed.

Plain HTML, CSS and JavaScript. There is nothing to install or build.

| File | What it is |
|---|---|
| `index.html` | The English page |
| `es/index.html` | The Spanish page, written for Mexico |
| `accessibility.html`, `es/accesibilidad.html` | The accessibility statement, in each language |
| `styles.css` | Colors, type and layout |
| `script.js` | The spoken-answer card at the top and the sample quiz, in both languages |
| `assets/` | Logo, artwork from the app, and the link-preview image |

To see it on your computer, run this in the folder and open <http://localhost:8080>:

```bash
python3 -m http.server 8080
```

## When version 5 is on the App Store

The "Coming in version 5" section describes features that aren't released yet. When they are, search `index.html` and `es/index.html` for `Version 5` and follow the notes there. The Spanish page also has a notice by the download button, saying the app is in English for now, that should be deleted. Check the privacy section against the new version too.

## Two languages

The pages are separate files, so a change to the text of one needs the same change in the other. Spanish wording follows the app: Ronda de repaso, Dilo, Escríbelo, Opción múltiple, Parejas.

## Keeping it accessible

The goal is WCAG 2.2 level AA. When you change something, check that:

- you can reach and use it with only the Tab, Enter and Space keys, and see where you are
- text has a contrast of at least 4.5 to 1, and outlines of controls at least 3 to 1
- color is never the only way something is shown
- pictures that carry meaning have `alt` text, and decorative ones have `alt=""`
- the page still works at 320 pixels wide
- anything that moves on its own for more than five seconds can be stopped

Then update the review date in both accessibility statements.

## Privacy, terms and support

These pages live on indigotransistor.com, the same addresses the app links to, so there is only one copy to keep current.
