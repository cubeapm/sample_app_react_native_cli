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
