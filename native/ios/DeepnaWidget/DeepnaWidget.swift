// Scaffold de référence — la source active est ios/App/DeepnaWidget/.
// Voir docs/widgets-native.md pour l’architecture token + snapshot.
import WidgetKit
import SwiftUI

// Les widgets production (Today / Counter / Focus / Mantra) vivent dans
// ios/App/DeepnaWidget/*.swift et lisent :
//   UserDefaults(suiteName: "group.com.deepna.app")
//     - widget_api_token
//     - widget_api_base_url
// puis GET {base}/api/widget/snapshot
