# Changelog

All notable changes to pixelotter are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.0] - 2026-12-04

### Changed

- Joining a friend is one step now. Open the invite link, scan the QR code or type the six words and you are in. There are no words to read back to the host any more.
- Sending a copy of a file to a friend no longer asks you to type the six words shown on their screen. The file goes out as soon as they open the link or type your words, and it is still checked with SHA-256 on arrival.
- The handshake is still sealed with a key that comes from the six words, so only someone who has them can connect. The six safety words in the people list stay as an optional check, with nothing to type.
- The editor and the website ask for their scripts and stylesheets with a version in the address, so a browser that kept an old copy never mixes it with a new page.

### Fixed

- A friend's first message could be lost when it arrived a moment before their side of the link was ready. It now waits and is handled in order.

## [0.3.1] - 2026-12-04

### Changed

- Every select box in the editor is now the editor's own listbox instead of the browser's popup list: a combobox you can open with the arrow keys, Enter or Space, move through with the arrows, Home, End and the Page keys, search by typing, and close with Escape or Tab. It works over dialogs and follows the theme.
- Every color field, and the foreground and background swatches, now open the editor's own color picker (a saturation and brightness area you can also drive with the arrow keys, a hue slider and a hex field) instead of the system color dialog.
- Number fields no longer show the browser's spin buttons; the arrow keys still step them.
- The website fonts are self hosted in `docs/fonts/`, cut down to the characters the pages use, with their licenses, so the pages and their QA no longer load anything from a font service. The site QA now fails if a page asks a font service for anything. `npm run fonts:site` rebuilds them.

### Fixed

- `npm run build:art` no longer rewrites committed art it has not changed: every SVG file now numbers its gradient and clip ids from zero, so a file no longer depends on what was drawn before it. The committed SVG art is regenerated once with the new numbering (the drawings are the same), the 17 icons of the set that had no file of their own in `assets/icons/` now have one, and the new `npm run check:art` runs in CI to keep the art and its drawing code in step.

## [0.3.0] - 2026-12-04

### Added

- A new landing page drawn as a photo lab light table: a pixel loupe you can move over the print, a slide sheet of features, a layer stack with real blend modes and a fan switch, a before and after cutout slider, the three ways into a room with a working QR code, a format table and a questions accordion. Every control is a custom, keyboard friendly component, with a light and a dark theme.
- The landing page in English, Portuguese, Spanish and Japanese, with a language menu, hreflang links, a sitemap, robots.txt, structured data, a social preview image and a styled 404 page.
- `npm run build:site` and `npm run check:site` generate the landing pages from `site/`; the check fails when a translation misses a key or a page is out of date. `npm run build:og` renders the social preview image.
- The site QA script that `npm run test:qa` already pointed to: layout at eight widths in both themes, search basics and the keyboard behavior of every control. CI now runs it.
- The README in Spanish and Japanese, and the Portuguese README brought up to date with the English one.

### Fixed

- The offline cache list in `docs/app/sw.js` was out of date after the forced dark fix, so CI failed on main.
- The house rules check never caught brand names: `` inside a template literal was a backspace character. It now matches whole words and ignores file paths and media types.
- Values assigned and then always overwritten, flagged by the newer lint rules, are gone from the clipboard, segmenter, selection, interface and sticker code.

### Changed

- Development now needs Node 20.19 or newer, with vitest 4 and eslint 10, and the lockfile no longer has audit warnings.
- CI runs on Node 20, 22 and 24 with the current checkout and setup-node actions.
- The old landing art in `docs/assets/art/` and the landing sprite `docs/assets/icons.svg` are gone; the new art is drawn inline at build time.

## [0.2.0] - 2026-10-17

### Added

- A tool cursor over the canvas: the brush outline at its real size and zoom, with a crosshair for small brushes and a precise crosshair with Caps Lock, for mouse, pen and touch.
- Text layers you can edit again: click or double click the text, type, use Enter, arrows and Backspace, change font, size, color, bold, italic and alignment from the options bar, and keep the text editable through `.pxo` and PSD files saved by pixelotter.
- Tooltips with a name, a line on what it does, a tip and the shortcut for tools, menus and controls, in English and Portuguese; a hint for the current tool in the status bar and the options bar.
- Live presence: a name and color asked before the first session, smooth friend cursors with their tool, brush size and what they are doing, their selections, a dot on the layer they work on, and a people list with tool, layer, microphone, camera, follow and go to cursor.
- The tour has Back, Escape and the arrow keys, follows window resizes and only points at what is on screen.
- A full keyboard set: Delete removes the selected pixels or the layer, paste in place, Ctrl+Y redo, F2 rename, Alt+[ and ] to walk the layers, Shift+[ and ] for hardness, 0 to 9 for opacity; every shortcut shows in the menus, the tooltips and Help, and can be changed from Settings.
- The system clipboard: copy writes a PNG other apps can paste and keeps an exact copy that pastes back at the same place; paste takes images, image files (PSD and TIFF ask how), images in copied web pages, text as a text layer and hex colors as the foreground; paste in place, paste into the selection, a new document from the clipboard, and drag and drop that works the same.
- Pictures pasted in a live session travel as PNG in chunks, below 4096 px, with progress in the status bar.
- The Activity panel: who did what and when, in plain words, shared in live sessions, with a filter by person, a click to select the layer and an export as text; history steps carry their author.

### Fixed

- Brush strokes had a dotted grey ring along their edge: the tip now falls off smoothly and every dab lands at its exact sub pixel position.
- Tool overlays (selection drags, crop frame, transform handles, gradient line) were never drawn.
- The tour card was misplaced after its first step and pointed at hidden parts.
- Brush, eraser, clone, healing, dodge and blur tools had no keyboard shortcut.
- Tab hid the panels even when a button had the focus, so the keyboard could not move between controls.
- The keyboard shortcuts dialog failed to open.
- Levels, curves, color balance, channel mixer and gradient map failed to preview or apply.
- Quick select never found the subject.
- Content aware fill with everything selected failed; it now explains that some pixels must stay outside the selection.
- The blend mode list looked empty and the angle label was cut off in Portuguese.
- Joining a room could fail on a busy machine when the connection opened before its session description was ready.
- Ctrl+Shift+E exported instead of merging the visible layers, and Ctrl+Y now redoes (proof colors moved to Ctrl+Alt+Y).

## [0.1.0] - 2026-10-16

### Added

- The editor workspace: menu bar, options bar, tool strip, docked panels (layers, channels, properties, adjustments, history, color, swatches, paths, actions, info), document tabs and a Quick mode.
- Layers with groups, blend modes, masks, clipping, adjustment and fill layers and layer styles.
- Selections: marquee, ellipse, lasso, polygon lasso, magic wand and quick select, with modify, refine and channels as selections.
- Tools: brushes, eraser, clone, heal, dodge, burn, sponge, smudge, gradient, bucket, text, shapes, pen, crop and free transform.
- A filter library with levels and curves, liquify, content aware fill and an on device cutout model.
- Unlimited undo with a history panel, autosave and recovery.
- Files: layered PSD and PSB, TIFF with CMYK, PNG and APNG, JPEG, WebP, AVIF where supported, GIF, BMP, ICO, TGA, PDF and the `.pxo` project; HDR, EXR, Netpbm and camera raw previews read only.
- An approximate CMYK soft proof, gamut warning and CMYK TIFF export.
- Live rooms for up to five friends: invites by six words, QR code or link, live cursors, layer locks, roles, chat, voice with noise suppression, cameras, screen sharing and device pickers.
- A context menu for the canvas, layers, chat and people, by right click, long press, the Menu key or Shift+F10.
- The darkroom landing page, Otto the otter, icons and illustrations.
