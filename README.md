# Recent Tabs and History
History extension for Webkit-based browsers.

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

[Chrome Store](https://chrome.google.com/webstore/detail/wrona-history-menu/fhibbdoaickjpmmhemkompghjjmpjdpj)

[Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/recent-tabs-and-history-/kdfnkenepefendhmaheecfpnckmffoko?hl=en-US)

~~[Opera Store](https://addons.opera.com/en-gb/extensions/details/wrona-history-menu/)~~ - Opera stopped reviewing extensions, please, install the Chrome version instead.

## Support

If you have any problems with this extension, please
[create an issue](https://github.com/LAJW/history-menu/issues/new) or e-mail me
at [lukasz.andrzej.wrona@outlook.com](mailto:lukasz.andrzej.wrona@outlook.com).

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

## License

GNU General Public License Version 3, see
[LICENSE](https://github.com/LAJW/history-menu/blob/master/LICENSE) for
details.

## Contributors

Łukasz A.J. Wrona - Code, maintenance, English, Polish and Japanese translations

sorborfor - Russian translation

yumibagge - Japanese translation

Sijera - Serbian translation

Siegfriedmk - Italian Translation

qingyu910 - Chinese (zh_CN) translation
