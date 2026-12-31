import SwiftUI

/// One cut corner. Decoration only: it does not change the layout size of the view it fills.
struct CutCorner: Shape {
   var cut: CGFloat = 14

   func path(in rect: CGRect) -> Path {
      let cut = min(self.cut, min(rect.width, rect.height) / 2)
      var path = Path()
      path.move(to: CGPoint(x: rect.minX + cut, y: rect.minY))
      path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
      path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
      path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
      path.addLine(to: CGPoint(x: rect.minX, y: rect.minY + cut))
      path.closeSubpath()
      return path
   }
}

/// Leading mark for a section title. The bar leans; the title beside it does not.
struct SlantedBar: Shape {
   func path(in rect: CGRect) -> Path {
      let lean = min(rect.width * 0.45, rect.height * 0.18)
      var path = Path()
      path.move(to: CGPoint(x: rect.minX + lean, y: rect.minY))
      path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
      path.addLine(to: CGPoint(x: rect.maxX - lean, y: rect.maxY))
      path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
      path.closeSubpath()
      return path
   }
}
