import UIKit
import Capacitor

/// Enregistre les plugins locaux (Capacitor 6+ ne les auto-enregistre plus).
class DeepnaBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(WidgetTokenPlugin())
    }
}
