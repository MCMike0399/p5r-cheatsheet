import GuideKit
import SwiftUI

/// One prompt's answers: star, points, tag, and guest payouts.
struct ChoiceList: View {
   let prompt: Prompt
   let arcanaMatch: Bool
   var query: String? = nil

   @Environment(\.guideLibrary) private var library
   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      let best = prompt.choices.bestIndices(arcanaMatch: arcanaMatch)
      VStack(alignment: .leading, spacing: 14) {
         ForEach(Array(prompt.choices.enumerated()), id: \.offset) { index, choice in
            row(choice, index: index, isBest: best.contains(index))
         }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
   }

   private func row(_ choice: Choice, index: Int, isBest: Bool) -> some View {
      let stacked = dynamicTypeSize.isAccessibilitySize
      return VStack(alignment: .leading, spacing: 4) {
         if stacked {
            VStack(alignment: .leading, spacing: 4) {
               answerLine(choice, isBest: isBest)
               pointsLine(choice)
            }
         } else {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
               answerLine(choice, isBest: isBest)
               Spacer(minLength: 8)
               pointsLine(choice)
            }
         }
         if let tag = choice.tag {
            Chip(text: tag, tint: tag.localizedCaseInsensitiveContains("romance") ? Palette.romance : Palette.accentText)
         }
         ForEach(Array((choice.guests ?? []).enumerated()), id: \.offset) { _, guest in
            Text(guestLine(guest))
               .font(.footnote)
               .foregroundStyle(Palette.guest)
         }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(spoken(choice, isBest: isBest))
   }

   private func answerLine(_ choice: Choice, isBest: Bool) -> some View {
      HStack(alignment: .firstTextBaseline, spacing: 6) {
         if isBest {
            Image(systemName: "star.fill")
               .foregroundStyle(Palette.good)
               .accessibilityHidden(true)
         }
         if let number = choice.number {
            Text("\(number).")
               .font(.body.monospacedDigit())
               .foregroundStyle(Palette.textMuted)
               .accessibilityHidden(true)
         }
         HighlightedText(choice.text, query: query)
            .font(.body)
            .foregroundStyle(Palette.text)
            .multilineTextAlignment(.leading)
      }
   }

   @ViewBuilder
   private func pointsLine(_ choice: Choice) -> some View {
      switch choice.reading(arcanaMatch: arcanaMatch) {
      case .exact(let points):
         VStack(alignment: .trailing, spacing: 2) {
            Text(signed(points))
               .font(.body.monospacedDigit().weight(.semibold))
               .foregroundStyle(pointColor(points))
            if let other = alternate(choice) {
               Text("\(arcanaMatch ? "without match" : "with match") \(signed(other))")
                  .font(.footnote.monospacedDigit())
                  .foregroundStyle(Palette.textMuted)
            }
         }
      case .otherColumnOnly(let points):
         VStack(alignment: .trailing, spacing: 2) {
            Text(signed(points))
               .font(.body.monospacedDigit().weight(.semibold))
               .foregroundStyle(pointColor(points))
            Text(arcanaMatch ? "without match only" : "with match only")
               .font(.footnote)
               .foregroundStyle(Palette.caution)
         }
      case .unknown:
         Text("Unknown")
            .font(.footnote.weight(.semibold))
            .foregroundStyle(Palette.caution)
      }
   }

   private func alternate(_ choice: Choice) -> Int? {
      let shown = arcanaMatch ? choice.withMatch : choice.withoutMatch
      let other = arcanaMatch ? choice.withoutMatch : choice.withMatch
      guard let shown, let other, other != shown else { return nil }
      return other
   }

   private func guestLine(_ guest: GuestPayout) -> String {
      let name = guestName(guest.confidant)
      if let points = guest.shownPoints(arcanaMatch: arcanaMatch) {
         return "Also gives \(name) \(signed(points))"
      }
      return "Also gives \(name) ?"
   }

   private func spoken(_ choice: Choice, isBest: Bool) -> String {
      var parts: [String] = []
      if isBest { parts.append("Best answer.") }
      if let number = choice.number { parts.append("Choice \(number).") }
      parts.append(choice.text)
      switch choice.reading(arcanaMatch: arcanaMatch) {
      case .exact(let points):
         if let other = alternate(choice) {
            let column = arcanaMatch ? "without" : "with"
            parts.append("\(points) points, \(other) \(column) a matching Persona.")
         } else {
            parts.append("\(points) points.")
         }
      case .otherColumnOnly(let points):
         let column = arcanaMatch ? "without a matching Persona only" : "with a matching Persona only"
         parts.append("\(points) points, \(column).")
      case .unknown:
         parts.append("Points unknown.")
      }
      if let tag = choice.tag { parts.append(tag + ".") }
      for guest in choice.guests ?? [] {
         let name = guestName(guest.confidant)
         if let points = guest.shownPoints(arcanaMatch: arcanaMatch) {
            parts.append("Also gives \(name) \(points) points.")
         } else {
            parts.append("Also gives \(name) ? Points unknown.")
         }
      }
      return parts.joined(separator: " ")
   }

   private func guestName(_ id: Confidant.ID) -> String {
      if let confidant = library?.confidant(id) { return confidant.shortName }
      return id.rawValue.split(separator: "-").map { part in
         part.prefix(1).uppercased() + part.dropFirst()
      }.joined(separator: " ")
   }

   private func signed(_ points: Int) -> String {
      if points > 0 { return "+\(points)" }
      if points == 0 { return "+0" }
      return "\(points)"
   }

   private func pointColor(_ points: Int) -> Color {
      if points >= 3 { return Palette.good }
      if points >= 1 { return Palette.ok }
      return Palette.textMuted
   }
}

#Preview("Answers") {
   ChoiceListSamples()
}

#Preview("Dark") {
   ChoiceListSamples().preferredColorScheme(.dark)
}

#Preview("Largest text") {
   ChoiceListSamples().dynamicTypeSize(.accessibility5)
}

private struct ChoiceListSamples: View {
   @AppStorage(GuideSettings.arcanaMatchKey) private var arcanaMatch = true

   var body: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 20) {
            ArcanaToggle()
            SectionHeading(title: "Varies", count: 2)
            Panel {
               ChoiceList(prompt: varyingPrompt, arcanaMatch: arcanaMatch, query: nil)
            }
            SectionHeading(title: "Guest and unknown")
            Panel {
               ChoiceList(prompt: guestPrompt, arcanaMatch: arcanaMatch, query: "amazing")
            }
         }
         .padding()
      }
      .background(Palette.background)
   }

   private var varyingPrompt: Prompt {
      Prompt(
         title: "Response 1",
         choices: [
            Choice(text: "I think so.", withMatch: 3, withoutMatch: 0),
            Choice(text: "Maybe later.", withMatch: 1, withoutMatch: 2),
         ])
   }

   private var guestPrompt: Prompt {
      Prompt(
         title: "Response 2",
         choices: [
            Choice(
               text: "You're amazing, doc.",
               withMatch: 2,
               withoutMatch: nil,
               guests: [GuestPayout(confidant: Confidant.ID(rawValue: "tae-takemi"), withMatch: 2, withoutMatch: nil)]
            ),
            Choice(text: "No thanks.", withMatch: nil, withoutMatch: nil),
         ])
   }
}
