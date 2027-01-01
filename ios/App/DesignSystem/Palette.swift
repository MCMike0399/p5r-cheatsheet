import SwiftUI

/// Asset-catalog colours. `accentFill` is for shapes behind white text. Text and tints use `accentText`.
enum Palette {
   static let background = Color("background")
   static let panel = Color("panel")
   static let text = Color("text")
   static let textMuted = Color("textMuted")
   static let accentFill = Color("accentFill")
   static let accentText = Color("accentText")
   static let good = Color("good")
   static let ok = Color("ok")
   static let caution = Color("caution")
   static let guest = Color("guest")
   static let romance = Color("romance")
}

enum GuideFont {
   static func heading(_ style: Font.TextStyle) -> Font {
      Font.system(style).weight(.black).width(.condensed).italic()
   }
}
