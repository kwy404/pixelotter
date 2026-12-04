# pixelotter site: the light table

The site is a photo lab light table. Every section is a slide or a
transparency laid on a glowing light box, the way a picture editor sorts a
shoot before anything is printed. Layers are what a light table always did
best: stacked transparencies, so the layer demo fans them apart. Otto the
otter is the lab technician, with a loupe on a cord and a grease pencil
behind his ear.

## Type

- Display: **Familjen Grotesk** (a tight, slightly quirky grotesk for
  headings and the slide mount labels).
- Text: **Atkinson Hyperlegible Next** (clear body text, open shapes).
- Mono: **Sometype Mono** (frame numbers, file names, the invite link).
- Hand: **Permanent Marker** for grease pencil notes (Yomogi on the Japanese
  page). Notes are decoration: every note is also real text in the page.

## Palette

| Token | Light (daylight studio) | Dark (blacked out lab) |
| --- | --- | --- |
| room | sorting desk #e9e7e0 | blackout #0d0e10 |
| box | light box white #fbfaf4 | box glow #fff6dd |
| card | slide mount #ffffff | mount #17181b |
| ink | graphite #17191c | lamp lit #ecebe6 |
| pencil | grease pencil crimson #d42f4f | #ff6d86 |
| loupe | loupe cyan #0a8fb0 | #56cde8 |
| base | film base orange #e07b29 | #f59a4f |

Colors are `color-mix()` pairs driven by Monsoon's `--mode`, so the toggle,
`data-theme` and `prefers-color-scheme` all move every custom color at once.

## Grid and layout

A 12 column grid on a 78rem frame. Sections sit on the desk; the special
ones are light boxes (a lit panel with a soft inner glow and registration
marks in the corners). Film rebate strips (sprocket holes and frame numbers
in mono) separate sections and act as eyebrows. No aurora, no bento, no
tilted code window, no step cards.

## Hero

A big light box with three transparencies on it: the hero print in a slide
mount, a seascape and a portrait. A pixel loupe floats over the print and
shows the real pixels under it, magnified with the pixel grid. Otto stands
at the edge of the box holding the loupe cord. A grease pencil circle and a
note mark the frame he picked.

## Sections

1. The slide sheet: nine features as 35 mm slides in an archival pocket page.
2. Stack the transparencies: three layers you can fan apart, with a blend
   mode control (custom radio group) and a layer visibility switch.
3. The clean cut: before and after compare (custom slider).
4. The lab envelope: the three ways in (six words, QR, link) printed on one
   order envelope with grease pencil callouts, and a copy button.
5. The viewing room: chat, voice, camera, screen sharing and safety words
   around an illustration of three otters at one light box.
6. Film canisters: the file formats as a table (open, save, layers).
7. Lab notebook: how to remove a background in the browser, as prose.
8. Questions: an accordion of real questions.
9. Fine print: honest limits, written on the back of a slide mount.
10. Closing: the light box switched on, with Open the editor.

## Motion

- The loupe follows the pointer over the hero print and drifts on its own
  when idle; arrow keys do nothing to it because it is decoration.
- Transparencies fan apart in 3D when the layer switch is on.
- Slides lift off the sheet and their backlight brightens on hover.
- The light box flickers on once when the page opens.
- Everything stops under `prefers-reduced-motion`.

## Signature interactions

1. The pixel loupe over the hero print.
2. Fanning the layer stack with live blend modes.
3. The grease pencil compare line on the cutout.

## Controls

No native controls: the language picker is a listbox button, the theme is a
switch, blend modes are a radio group, the layer fan is a switch, the
compare is a slider, the FAQ is an accordion of buttons. All are Voodoo.js
islands with the WAI-ARIA keyboard patterns.

## Stack

Monsoon 0.2.1 for the base, tokens and dark mode, Voodoo.js 1.1.1 for the
islands and glyphfox 1.3.1 icons inlined at build time.
