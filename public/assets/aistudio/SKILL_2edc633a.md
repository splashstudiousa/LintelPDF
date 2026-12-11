---
name: "pdf-to-editable-html-form"
description: "Turn a PDF form or proforma into an editable HTML form that looks identical to the source, with fillable fields, checkboxes, font/ink options and PDF export."
---

# PDF form to editable HTML

Use when the user has a PDF form/proforma (admission form, application, registration) and wants it editable as HTML and it must look 100% like the original.

## Approach (overlay, not retyping)
Rebuilding the form as a new HTML table never matches the original. Instead:
1. Render each PDF page to a JPEG (`pdftoppm -jpeg -jpegopt quality=88 -r 150`) and embed it as the page background (base64, so the file is a single offline HTML).
2. Place real `<input type=text>`, `<textarea>`, checkboxes and radios on top, positioned in **percentages** of the page (PDF coordinates / page width and height, A4 portrait is about 827 x 1169.5 at 72dpi-ish preview scale). Use `container-type:inline-size` and `cqw` units so text scales with the page.
3. Make boxes invisible (no border, transparent background, `appearance:none`), draw the tick with a CSS `::after` so it matches the printed box.
4. Printing: `@page{size:A4;margin:0}`, each page 210mm x 297mm, hide the toolbar.

## Verify alignment
Generate a debug build that outlines fields red and checkboxes blue, screenshot it with headless Chrome, and compare each page to the PDF. Fix fields that overlap printed text (shrink height, use a smaller font class for tight spots such as declaration blanks).

## Writing options
Toolbar with CSS variables on body: `--ink`, `--font`, `--scale`. Font dropdown (Arial, Times New Roman, Courier New, Verdana) plus a Handwriting group (Caveat, Patrick Hand, Indie Flower, Dancing Script, Shadows Into Light, Kalam, Reenie Beanie) loaded from Google Fonts with `cursive` fallback. Colour swatches plus a colour picker, and A-/A+ size buttons. Note that handwriting fonts need internet the first time.

## Export (offline, no libraries)
- Download PDF: for each page draw the background image on a canvas at natural size, then draw field text (use each element's computed font-family, `cqw`-equivalent size = fraction of canvas width, wrap textarea text) and tick marks; export JPEG and assemble a minimal PDF by hand (catalog, pages, page, content, DCT image objects, xref).
- Save data / Load data: JSON array of field values in DOM order plus ink, font, scale; reject files whose length does not match.
- Always keep Print / Save as PDF as a fallback.

## Test
Use Playwright: fill fields, tick a box, click Download PDF and Save data, reload, load the JSON, assert values restored, check `pdfinfo` shows the right page count and size, and look at the rendered PDF page.

## Tell the user
Printed text is part of the background image so it cannot be edited; offer a live-text rebuild only if they accept it will not match exactly. Typed text is not stored in the file itself.