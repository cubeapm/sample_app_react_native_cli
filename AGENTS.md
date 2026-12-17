# Notes for coding agents

This file is for automated agents driving the sample app. See README.md for the full description.

## Run the app

```shell
make backend      # backend on localhost:8000; check with: curl localhost:8000/health
make deps         # npm ci
make run-android  # needs ANDROID_HOME, JDK 17+, a booted emulator or USB device (adb devices)
make pods && make run-ios   # macOS with Xcode; DEVICE="<simulator name>", default iPhone 17
```

Both run targets build release builds with the JavaScript bundle inside, so no Metro server is needed. If `xcodebuild` says it requires Xcode but the active developer directory is the Command Line Tools, prefix the commands with `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`. If `make pods` fails on `bundle install`, run `cd ios && pod install` instead.

## Run scenarios without the UI

```shell
make scenario-android S=<id>
make scenario-ios S=<id>
```

Ids are listed in README.md (section Scenarios). On iOS, do not use `xcrun simctl openurl` from scripts: iOS asks "Open in CubeShop?" before every deep link.

The backend logs every request it receives (`docker compose logs backend`). On Android, the app's console output is also in `adb logcat -s ReactNativeJS`. iOS release builds do not write it to the system log.

`crash` ends the process. Launch the app again: `adb shell am start -n com.cubeapm.cubeshop.reactnative.cli/.MainActivity` or `xcrun simctl launch "iPhone 17" com.cubeapm.cubeshop.reactnative.cli`.

## Checks

```shell
npm run lint && npm run typecheck && npm test
```

## UI automation

Controls have test ids (Android resource ids, iOS accessibility identifiers): `tab-products`, `tab-cart`, `tab-account`, `tab-scenarios`, `product-<id>`, `back`, `add-to-cart`, `checkout`, `checkout-status`, `username`, `sign-in`, `sign-out`, `scenario-<id>`, `deep-link-result`.
