# PageForge

`../builder.html` is the whole generator: open it in a browser, no server needed.

Fonts and icons are embedded as base64/SVG in its `<script id="assets">` block.
To change the font list or icon set, edit `embed-assets.mjs`, then:

```sh
npm install && npm run build
```

Licences for the embedded assets: `THIRD-PARTY-NOTICES.txt`.
