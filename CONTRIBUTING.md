# Contributing to DoomBuddy

Start with an [issue](https://github.com/codepool1437/DoomBuddy/issues) describing the problem and what you expect. For an Instagram layout bug, include your browser version, interface language, comment panel state and selected hold time. Never include session cookies, camera footage or identifiable screenshots of other people.

## Before submitting code

Read [the license](LICENSE), especially section 4. You keep ownership of your changes and allow Jaydip Chavan to include them in official DoomBuddy releases and distribute those releases through browser and app stores. Submit only work you have permission to contribute. Identify any third-party material and preserve its notices.

1. Fork the repository and create a branch from the current `main`.
2. Load the folder containing `manifest.json` via **Load unpacked** in desktop Chrome. Disable duplicate copies first.
3. Keep each change focused. For gesture changes, include a regression case in [tests/hold.mjs](tests/hold.mjs).
4. Run `node tests/hold.mjs`. After edits, reload the extension and refresh Instagram.
5. Open a pull request against `codepool1437/DoomBuddy:main`. Describe what you tested and what remains unverified.

## Manual checks for behavior changes

- Switch directly between two, three and four fingers. Confirm scrolling stops when the pose changes.
- Check next and previous with comments open and closed.
- Test the thumb toggle in a mock page or on a reel you are comfortable liking. A continuous hold should act once. A comment heart should never be targeted.
- Test all four overlay combinations. Hiding the overlay should leave gestures enabled.
- Check camera denial, tab switching, leaving Reels and disabling controls.

Keep camera processing local. Explain any proposed permission change in the issue before implementing it.
