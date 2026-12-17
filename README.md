# Wholesome Reddit new tab

A small Chrome extension that replaces the new tab page with one wholesome
picture from Reddit.

## What it does

Every time you open a new tab it:

1. picks one subreddit at random from the ones you have ticked,
2. asks Reddit for that subreddit's current posts
   (`https://www.reddit.com/r/<subreddit>/.json?limit=25`),
3. keeps the posts that link straight to an image (jpg, png, webp, gif, bmp)
   and are not marked NSFW,
4. shows one of them, picked at random, centred on a dark background.
   Clicking the picture opens the Reddit post.

If Reddit cannot be reached, or the batch has no direct image links, the page
shows a short message instead. Open another tab to try again.

The subreddits it can pull from:

- r/wholesomememes
- r/Eyebleach
- r/aww
- r/rarepuppers
- r/tuckedinkitties

## Choosing subreddits

Click the extension's icon in the toolbar. The popup is a checklist of the
subreddits above. Untick the ones you do not want. The choice is saved with
`chrome.storage.sync`, so the next new tab uses it. If nothing is ticked, all
of them are used.

## How it is put together

| File | What it is |
| --- | --- |
| `src/manifest.json` | Manifest V3. Overrides the new tab page, adds the popup, asks for the `storage` permission and access to `www.reddit.com`. |
| `src/pages/Newtab/` | The new tab page (React). Loads the saved list, fetches Reddit once, shows one image. |
| `src/pages/Popup/` | The toolbar popup (React). The checklist. |
| `src/lib/subreddits.js` | The shared logic: the subreddit list, random pick, image filtering, reading and saving the checklist. |
| `test/subreddits.test.mjs` | Tests for that shared logic. |

The new tab page and the popup are separate pages, so they do not share any
state in memory. The saved checklist in `chrome.storage.sync` is the only link
between them.

## Build and load it in Chrome

You need Node.js. It was last built and tested with Node 24.

```
npm install
npm run build
```

This writes the extension to `build/` and a zip of it to `zip/`.

Then in Chrome:

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the `build` folder.
4. Open a new tab.

Other commands:

- `npm start` runs the webpack dev server and keeps `build/` updated while you
  edit.
- `npm test` runs the tests for the shared logic (Node's built-in test runner,
  no extra packages).

## Libraries

- React 18 for the two pages, Webpack 5 and Babel for the build.
- Requests use the browser's built-in `fetch`. This replaced `axios` 0.19,
  which was old and had known security fixes it was missing.
- Styling is plain CSS. This replaced `styled-components`, which was only used
  for two small wrappers.
- `antd` was removed. Only its stylesheet was imported and no component was
  used.
- The TypeScript and Sass tooling was removed along with the unused template
  pages that needed it.

## Notes

- There is no hosted demo. The pages rely on Chrome's extension APIs and only
  work when loaded as an extension.
- There is no screenshot of the new tab page here yet.

## Credits

Built on
[lxieyang/chrome-extension-boilerplate-react](https://github.com/lxieyang/chrome-extension-boilerplate-react).
