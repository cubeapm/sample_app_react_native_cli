import Foundation
import UIKit

/// Lets scripts run scenarios on the simulator. Deep links make iOS ask "Open in
/// CubeShop?" every time, so scripts post a Darwin notification instead:
///
///     xcrun simctl spawn booted notifyutil -p com.cubeapm.cubeshop.reactnative.cli.scenario.<id>
///
/// (`make scenario-ios S=<id>` does this.) Each notification is handed to React
/// Native as the deep link cubeshop-reactnative-cli://scenario/<id>.
enum ScenarioNotifications {
  static let prefix = "com.cubeapm.cubeshop.reactnative.cli.scenario."

  /// The scenario ids in src/scenarios.ts.
  static let ids = [
    "http-success", "http-not-found", "http-server-error", "http-slow", "http-timeout",
    "http-unreachable", "checkout-success", "checkout-failure", "sign-in", "logs",
    "handled-exception", "crash",
  ]

  static func observe() {
    let center = CFNotificationCenterGetDarwinNotifyCenter()
    for id in ids {
      CFNotificationCenterAddObserver(
        center, nil,
        { _, _, name, _, _ in
          guard let name = name?.rawValue as String? else { return }
          let id = name.dropFirst(ScenarioNotifications.prefix.count)
          DispatchQueue.main.async {
            // An app opening its own URL scheme goes straight to
            // SceneDelegate's openURLContexts, without the prompt.
            if let url = URL(string: "cubeshop-reactnative-cli://scenario/\(id)") {
              UIApplication.shared.open(url)
            }
          }
        },
        (prefix + id) as CFString, nil, .deliverImmediately)
    }
  }
}
