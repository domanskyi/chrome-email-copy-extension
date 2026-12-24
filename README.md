# Copy Email for Google Accounts

![Copy button next to each email in the account menu](store/screenshot-1280x800.png)

A Chrome extension that adds a copy button next to each email in the Google account menu.

No tracking, no servers, no extension permissions. The whole logic is in [extension/content.js](extension/content.js).

## Install from source

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked and select the `extension` folder.
4. Reload any open Google tab.

## Site access

The content script runs only on `https://ogs.google.com/*`, the frame that Google uses for the account menu.

## Build the store package

```bash
cd extension && zip -r ../copy-email-for-google-accounts.zip . -x '*.DS_Store'
```

## Privacy

See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
