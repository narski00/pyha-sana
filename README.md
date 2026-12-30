# Pyhä Sana

A Bible reader for Android: many languages, the original languages, several translations side by side, commentaries at the verse.
Interface in Finnish, English and Swedish. It reads SWORD modules, which each user downloads in the app from CrossWire.

**Install:** take the APK from the [latest release](https://github.com/narski00/pyha-sana/releases/latest). Later versions are offered inside the app.
**Faults and wishes:** the link "Report a problem" at the bottom of the app's settings.

This is a beta version.

## The code

| Folder | What |
|---|---|
| `mockup/` | the screen: all of the interface, as plain scripts and one page (the name is from the time it was a design mock-up) |
| `app/` | the Android app (Capacitor): loads the modules, downloads, cards; `android/` holds the Java part |
| `reader/` | reads SWORD modules and aligns verses between their numberings |

## Build

Needs Node, a JDK and the Android SDK. The bundled texts are not in git: unpack `data-17.tgz` from the release `app-data` into `app/data`.

```
node app/build_web.mjs
cd app
npm ci
npx cap sync android
cd android
./gradlew assembleDebug
```

Tests, with the data unpacked: `node --test mockup/test_names.js mockup/test_groups.js mockup/test_layout.js mockup/test_refs.js mockup/test_marks.js mockup/test_plan.js mockup/test_card.js mockup/test_holy.js mockup/test_update.js` and `node --test reader/test`.

The changes of each version: [CHANGELOG.md](CHANGELOG.md). Licences: [NOTICE.md](NOTICE.md).
