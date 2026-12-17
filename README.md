# New Relic Instrumentation

This branch contains code for New Relic instrumentation: the [New Relic React Native agent](https://docs.newrelic.com/docs/mobile-monitoring/new-relic-mobile-react-native/monitor-your-react-native-application/) in the app, and the [New Relic Node.js agent](https://docs.newrelic.com/docs/apm/agents/nodejs-agent/getting-started/introduction-new-relic-nodejs/) in the backend, both sending data to CubeAPM. The React Native agent wraps the New Relic Android and iOS agents, so the app reports both JavaScript and native data.

CubeAPM works with New Relic agents as described in [using CubeAPM with New Relic agents](https://docs.cubeapm.com/instrumentation#using-cubeapm-with-new-relic-agents).

## Configuration

1. In CubeAPM, open **Mobile > Settings > Apps** and click **Add App** twice: once for the Android build and once for the iOS build, as New Relic recommends. For each, enter a name (the service name the app's data is stored under, e.g. `CubeShop Android` and `CubeShop iOS`) and an environment, and paste a new CubeAPM license key. Each app needs a license key of its own.
2. Copy [.env.example](.env.example) to `.env` and set:
   - `NEW_RELIC_ANDROID_APP_TOKEN` and `NEW_RELIC_IOS_APP_TOKEN`: the license keys from step 1.
   - `NEW_RELIC_COLLECTOR_ADDRESS`: the domain name of your CubeAPM server, e.g. `cubeapm.example.com`. The agent sends data to `https://<address>:443`.
3. In [docker-compose.yml](docker-compose.yml), set `NEW_RELIC_HOST` to the same domain name, then run `make backend` again.
4. Install the new dependencies with `make deps`, and for iOS `make pods`.
5. Run `make run-android` or `make run-ios`.

[index.js](index.js) starts the agent with the token for the platform it runs on. `.env` is read when the JavaScript bundle is built (by [react-native-dotenv](https://github.com/goatandsheep/react-native-dotenv)), so after changing it, rebuild the app, or restart Metro with `npm start -- --reset-cache` when developing.

For testing, **ngrok** can be used to obtain `NEW_RELIC_COLLECTOR_ADDRESS` with HTTPS support. Run `ngrok http 3130` to create a tunnel and use the domain name provided by ngrok for both `NEW_RELIC_COLLECTOR_ADDRESS` and `NEW_RELIC_HOST`.

## What gets sent

| Data               | How                                                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Network requests   | Automatic: the agent instruments `fetch`. Failed requests (`http-timeout`, `http-unreachable`) are sent too.                                                                                         |
| Distributed traces | Automatic: the agent adds `traceparent` and `newrelic` headers to requests, so a checkout shows the app's request, the backend's `/checkout` and its call to `/payments/authorize` in one trace.        |
| JavaScript errors  | `NewRelic.recordError()` in [shop.ts](src/shop.ts) (failed checkout) and [scenarios.ts](src/scenarios.ts), with attributes of their own. Uncaught errors are sent automatically.                     |
| Crashes            | Automatic. The report is sent when the app is launched again.                                                                                                                                        |
| Logs               | Automatic: the agent sends `console.*` output as logs. `NewRelic.logAttributes()` sends a log with attributes of its own (`logs` scenario).                                                          |
| User id            | `NewRelic.setUserId()` on sign-in and sign-out. Changing the user starts a new session.                                                                                                              |
| Custom events      | `NewRelic.recordCustomEvent('Purchase', ...)` after a successful checkout.                                                                                                                           |
| Breadcrumbs        | `NewRelic.recordBreadcrumb('addToCart', ...)`.                                                                                                                                                       |
| Sessions           | Automatic. A session ends when the app goes to the background.                                                                                                                                       |

Release builds have no source maps to upload: the agent reports JavaScript stack traces as they are.

## Things to know

- The agent sends data once a minute, and when the app goes to the background. Send the app to the background (`make background-android` or `make background-ios`) and wait about a minute before closing it; closing it earlier loses the requests not sent yet.
- The agent's methods take attributes as a `Map` for breadcrumbs and custom events, and as a plain object for `recordError()` and `logAttributes()`.
- JavaScript numbers are sent as floating-point numbers on Android, so an attribute such as `status: 409` can show up as `409.0`.
- The license keys are built into the app, as New Relic's application tokens are. Use license keys for this app only.

## Troubleshooting

If the app does not show up in CubeAPM, check the agent's logs:

```shell
# Android
adb logcat -s newrelic
# iOS simulator
xcrun simctl spawn booted log stream --predicate 'eventMessage BEGINSWITH "NewRelic"'
```

For more detail, pass `logLevel: NewRelic.LogLevel.DEBUG` to `NewRelic.startAgent()` in [index.js](index.js).

For the backend, uncomment `NEW_RELIC_LOG=stdout` in [docker-compose.yml](docker-compose.yml) and run `docker compose logs backend`.

---

# React Native CLI Instrumentation

This is a sample app to demonstrate how to instrument a React Native app, created with the React Native CLI, with **New Relic**, sending the data to [CubeAPM](https://cubeapm.com). The same code runs on Android and iOS. It is a small shop, CubeShop, that talks to a bundled backend, plus a Scenarios screen that triggers each case mobile monitoring should show: slow and failed requests, handled errors, crashes, logs, and more.

The code is organized into multiple branches. The main branch has the app without any instrumentation. Other branches then build upon the main branch to add specific instrumentations as below:

| Branch                                                                              | Instrumentation | Code changes for instrumentation                                                                       |
| ----------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| [main](https://github.com/cubeapm/sample_app_react_native_cli/tree/main)            | None            | -                                                                                                      |
| [newrelic](https://github.com/cubeapm/sample_app_react_native_cli/tree/newrelic)    | New Relic       | [main...newrelic](https://github.com/cubeapm/sample_app_react_native_cli/compare/main...newrelic)      |

# Setup

You need:

- A React Native development environment for Android, iOS, or both: see [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment). In short, Node.js 22.13 or later, JDK 17 or later and the Android SDK for Android, and a Mac with Xcode and CocoaPods for iOS.
- [Docker](https://docs.docker.com/get-docker/) to run the backend.

Clone this repository and go to the project directory. Then run the following commands:

```shell
# Start the backend on port 8000
make backend

# Install JavaScript dependencies
make deps

# Android: start an emulator (or connect a device), then
make run-android

# iOS: install CocoaPods dependencies once, then
make pods
make run-ios
```

`make run-android` and `make run-ios` build release builds, which include the JavaScript bundle, so they run without the Metro dev server. `make run-android` also runs `adb reverse tcp:8000 tcp:8000`, which lets the app reach the backend at `http://localhost:8000` on both emulators and USB devices.

To develop with fast refresh instead, run `npm start` in one terminal and `npm run android` or `npm run ios` in another.

To use another iOS simulator, add `DEVICE="iPhone 16"` (any name from `xcrun simctl list devices available`) to the `make` commands.

Run `make help` to list all the commands.

## Running on an iOS device

The iOS simulator reaches the backend at `http://localhost:8000`. On a device, set `BACKEND_URL` in [src/config.ts](src/config.ts) to your Mac's address on the local network, and set up code signing for your team in Xcode.

# What is in the app

| Screen    | What it does                                                                     |
| --------- | -------------------------------------------------------------------------------- |
| Shop      | Lists products (`GET /products`). Tap one to open it (`GET /products/{id}`).     |
| Cart      | Checks out (`POST /checkout`). The backend then calls its own payments endpoint. |
| Account   | Signs in with any username.                                                      |
| Scenarios | Runs each scenario below.                                                        |

## Scenarios

Every scenario can be run from the Scenarios screen, with a deep link `cubeshop-reactnative-cli://scenario/<id>`, or from the command line:

```shell
make scenario-android S=http-server-error
# which runs
adb shell am start -a android.intent.action.VIEW -d "cubeshop-reactnative-cli://scenario/http-server-error" com.cubeapm.cubeshop.reactnative.cli

make scenario-ios S=http-server-error
# which runs (simulator only)
xcrun simctl spawn booted notifyutil -p com.cubeapm.cubeshop.reactnative.cli.scenario.http-server-error
```

On iOS, `make scenario-ios` posts a notification that the app turns into the deep link. Opening the deep link itself (`xcrun simctl openurl booted cubeshop-reactnative-cli://scenario/<id>`) also works, but iOS first asks "Open in CubeShop?" every time.

| Id                  | What happens                                                                           |
| ------------------- | -------------------------------------------------------------------------------------- |
| `http-success`      | `GET /products` returns 200.                                                           |
| `http-not-found`    | `GET /products/999` returns 404.                                                       |
| `http-server-error` | `GET /status/500` returns 500.                                                         |
| `http-slow`         | `GET /delay/3000` returns 200 after 3 seconds.                                         |
| `http-timeout`      | `GET /delay/15000`; the app gives up after 5 seconds.                                  |
| `http-unreachable`  | `GET https://unreachable.invalid/` fails to resolve the host.                          |
| `checkout-success`  | Buys Espresso Beans. The backend calls its payments endpoint, then returns 200.        |
| `checkout-failure`  | Buys the sold-out Limited Edition Mug. The backend returns 409 and the app handles it. |
| `sign-in`           | Signs in as `demo-user`.                                                               |
| `logs`              | Writes one log at each level with `console.debug`, `info`, `warn` and `error`.         |
| `handled-exception` | Catches a `SyntaxError` from `JSON.parse`.                                             |
| `crash`             | Throws an uncaught error. In a release build, this crashes the app.                    |

# Backend

The [backend](backend/server.js) is a small Express app, started by `make backend` (`docker compose up`). Besides the shop API it has endpoints that return a chosen outcome, which the scenarios use:

| Endpoint             | Response                              |
| -------------------- | ------------------------------------- |
| `GET /status/{code}` | Responds with that status code.       |
| `GET /delay/{ms}`    | Responds with 200 after that many ms. |

To run it without Docker: `cd backend && npm install && npm start`.

# Project layout

```
App.tsx                         Tabs and deep link handling
src/
  config.ts                     BACKEND_URL
  api.ts                        HTTP client for the backend (fetch)
  shop.ts                       Signed-in user, cart, checkout
  scenarios.ts                  The scenarios and what each one does
  screens/                      Screens
android/                        Android project
ios/                            iOS project
  CubeShop/ScenarioNotifications.swift   Runs scenarios from scripts
backend/                        Express backend
```

# Contributing

Please feel free to raise PR for any enhancements - additional scenarios, library version updates, documentation updates, etc.
