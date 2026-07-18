import WidgetKit
import SwiftUI

@main
struct DeepnaWidgetBundle: WidgetBundle {
  var body: some Widget {
    DeepnaTodayWidget()
    DeepnaCounterWidget()
    DeepnaFocusWidget()
    DeepnaMantraWidget()
  }
}
