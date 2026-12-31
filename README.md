# Tracefold

Paste a stack trace, jump to the application frame and try a targeted fix. Everything runs in the browser.

![Tests](https://github.com/Vostik-12/tracefold/actions/workflows/test.yml/badge.svg) ![No runtime dependencies](https://img.shields.io/badge/runtime_dependencies-0-364357) ![Offline](https://img.shields.io/badge/offline-PWA-895bd1)

![Tracefold desktop interface](docs/preview.png)

## Try it in a minute

With Node.js 22 or later, run

```sh
git clone https://github.com/Vostik-12/tracefold.git
cd tracefold
npm start
```

Open [localhost](http://127.0.0.1:4174/). No package install, account or API key required.

1. Click **Python** to load a sample traceback. Select a frame to highlight its line.
2. Enter a project path fragment such as `app/` to filter the suggested starting point. Press Ctrl/⌘ + Enter in the editor.
3. Try a different sample, then reopen the first result from **History**.

## Inside the debugger

- Paste up to 120,000 characters or open a text log up to 120 KB.
- Eleven rules cover missing values, names, callability, JSON, Python modules, keys, indices, division by zero, ports, refused connections and paths.
- The last recognized message drives the example. The first matching JS frame or deepest Python frame suggests where to start. Only the first 60 frame buttons are shown.
- Examples need adaptation. Unknown errors keep their raw trace, and mixed logs can point at an unrelated frame. Analyze one exception at a time.
- The last ten inputs stay in browser session storage until cleared or the tab session ends. Use **History → Clear history** and clear the editor when done. Remove secrets before pasting.

<details><summary>See a diagnosis</summary>

![Example result](docs/analysis.png)

</details>

## Under the hood

`core.js` holds the pure parser and rule table. `app.js` manages rendering and sessionStorage. The service worker preloads ten static resources. Deploy those assets and `sw.js` over HTTPS or use the included loopback server. Bump the cache version when changing assets.

Run `npm test` for the Node test suite. GitHub Actions also checks browser script syntax on pushes and pull requests.

<details><summary>Mobile view</summary>

<img src="docs/mobile.png" width="320" alt="Tracefold on a narrow screen">

</details>

[Contributing](CONTRIBUTING.md) · [Lucide icon license](NOTICE)
