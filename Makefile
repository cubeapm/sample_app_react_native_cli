# Common tasks. Run `make help` to list them.

PKG := com.cubeapm.cubeshop.reactnative.cli
# iOS simulator to use. List them with: xcrun simctl list devices available
DEVICE ?= iPhone 17

.PHONY: help backend backend-stop deps pods run-android run-ios scenario-android scenario-ios background-android background-ios

help: ## List the available targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-20s %s\n", $$1, $$2}'

backend: ## Start the sample backend on port 8000
	docker compose up -d --build

backend-stop: ## Stop the sample backend
	docker compose down

deps: ## Install JavaScript dependencies
	npm ci

pods: ## Install iOS dependencies (CocoaPods)
	cd ios && bundle install && bundle exec pod install

run-android: ## Build a release build, install and launch it on the emulator or device
	adb reverse tcp:8000 tcp:8000
	npx react-native run-android --mode release --active-arch-only --no-packager

run-ios: ## Build a release build, install and launch it on the simulator
	npx react-native run-ios --mode Release --simulator "$(DEVICE)" --no-packager

scenario-android: ## Run a scenario on Android, e.g. make scenario-android S=http-server-error
	@test -n "$(S)" || (echo "usage: make scenario-android S=<id>  (ids are listed in README)"; exit 1)
	adb shell am start -a android.intent.action.VIEW -d "cubeshop-reactnative-cli://scenario/$(S)" $(PKG)

scenario-ios: ## Run a scenario on the iOS simulator, e.g. make scenario-ios S=http-server-error
	@test -n "$(S)" || (echo "usage: make scenario-ios S=<id>  (ids are listed in README)"; exit 1)
	xcrun simctl spawn "$(DEVICE)" notifyutil -p "$(PKG).scenario.$(S)"

background-android: ## Send the app to the background on Android (sends buffered data)
	adb shell input keyevent KEYCODE_HOME

background-ios: ## Send the app to the background on iOS (sends buffered data)
	xcrun simctl launch "$(DEVICE)" com.apple.Preferences
