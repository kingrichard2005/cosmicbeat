# cosmicbeat

This repository contains a preserved snapshot of the original Cosmic Beat Android project (CSUCI student project), and a modern browser-friendly TypeScript port used as a runnable demo and test harness.

Contents
- `trunk/` — original Android project files (Java source, resources, and build files). This is kept for archival purposes.
- `web/` — Vite + TypeScript port of the game that runs in the browser using PixiJS (rendering) and Howler (audio). This is the recommended path for running and testing the demo without a JDK.

Why the TypeScript port?
- The original project targets very old Android toolchains and requires a Java toolchain and Gradle/ANT migration to build reliably. To avoid imposing a JDK requirement and to make the game easy to run in modern CI and on developer machines, the game logic was translated to TypeScript and wired into a small PixiJS-based demo.

Attribution & licenses
- Original project: preserved under this repository as an archival snapshot. See `trunk/` for original source and assets.
- Port dependencies: PixiJS and Howler are used under their respective open-source licenses (MIT/BSD-like). See `web/package.json` for exact dependency versions.

Running the demo
- See `web/README.md` for quick start, build, and testing instructions (Vitest + Playwright). The web demo is the supported, tested runner in this repository.

If you need a native Android build, that remains possible but is not the primary focus here — the `trunk/` folder contains the original Android source to serve as reference.

Archive
- `archive/android-gradle/` contains a copy of the project's Gradle build files (moved from the repo root and `app/`) for archival/reference. The original Android sources remain in `trunk/`.
- `cosmicbeat.zip` is preserved as an archival snapshot and is not modified by these cleanup steps.
