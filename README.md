# Retriv website

The website for [Retriv](https://apps.apple.com/us/app/retriv/id6785891588), the study app you answer out loud.

Live at <https://filehippo.github.io/retrivapp/>. GitHub Pages republishes it every time `main` is pushed.

Plain HTML, CSS and JavaScript. There is nothing to install or build.

| File | What it is |
|---|---|
| `index.html` | All the page content |
| `styles.css` | Colors, type and layout |
| `script.js` | The spoken-answer card at the top and the sample quiz |
| `assets/` | Logo, artwork from the app, and the link-preview image |

To see it on your computer, run this in the folder and open <http://localhost:8080>:

```bash
python3 -m http.server 8080
```

## When version 5 is on the App Store

The "Coming in version 5" section describes features that aren't released yet. When they are, search `index.html` for `Version 5` and follow the note there.

## Privacy, terms and support

These pages live on indigotransistor.com, the same addresses the app links to, so there is only one copy to keep current.
