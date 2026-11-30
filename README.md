# Recent Tabs and History

History extension for Chromium-based browsers.

This is a fork of [LAJW/history-menu](https://github.com/LAJW/history-menu),
maintained by [qingyu910](https://github.com/qingyu910) (contributor of the
original project's Chinese translation). The extension is licensed under
GPL-3.0, see [LICENSE](LICENSE).

## Features

- Recently closed tabs and windows, restorable individually or in full
- Recently visited pages, plus access to the full history
- Tabs and windows opened on other synced devices
- Search and filter by title, URL or glob patterns
- Right-click menu on any entry: open, open in background, switch to the
  existing tab, copy title/link, copy all links, restore, remove or
  blacklist the site
- Batch actions on the selected entries
- Clear history by range (last hour, day, week or everything)
- English, Chinese (zh_CN), Italian, Japanese, Polish, Russian and Serbian

## Install

Chrome Web Store listing: *(to be added after the first release)*

Until then, build the extension and load it unpacked (see below).

## Privacy

The extension does not collect, transmit or sell any data. Everything
(history, tabs, settings) is processed locally in your browser. See
[PRIVACY.md](PRIVACY.md) for details.

## Development

Run the following (requires Node.JS 18+/npm 9+):

```bash
npm install
npm run watch
```

In Chrome/Opera/Edge (or anything chromium-based), go to `chrome://extensions` and click "Load unpacked extension" after
enabling developer mode.

The extension will show up in the `build` directory.

## Building & Testing

```bash
# One-off build
npm run build
# Run the tests
npm test
```

## Publishing

A ready-to-upload package can be produced from the `build` directory:

```bash
cd build && zip -r ../recent-tabs-and-history-1.0.0.zip .
```

Store listing text (short/long description, permission justifications) is
kept in [STORE-LISTING.md](STORE-LISTING.md).

## License

GNU General Public License Version 3, see
[LICENSE](LICENSE) for details.

## Credits

Original project and maintenance: Łukasz A.J. Wrona
([LAJW/history-menu](https://github.com/LAJW/history-menu)).

Contributors to the original project:

- Łukasz A.J. Wrona - Code, maintenance, English, Polish and Japanese translations
- sorborfor - Russian translation
- yumibagge - Japanese translation
- Sijera - Serbian translation
- Siegfriedmk - Italian Translation
- qingyu910 - Chinese (zh_CN) translation and this fork
