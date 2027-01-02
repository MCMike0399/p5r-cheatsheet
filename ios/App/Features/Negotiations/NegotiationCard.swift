import GuideKit
import SwiftUI

struct NegotiationCard: View {
   let negotiation: Negotiation
   /// `nil` shows every personality. A value shows only that column and does not remove the question.
   let personality: Personality?
   var query: String? = nil

   var body: some View {
      VStack(alignment: .leading, spacing: 12) {
         QuestionHeading(title: negotiation.question, query: query)
         if !negotiation.shadows.isEmpty {
            HighlightedText(negotiation.shadows.joined(separator: " · "), query: query)
               .font(.footnote)
               .foregroundStyle(Palette.textMuted)
         }
         ForEach(negotiation.answers.indices, id: \.self) { index in
            AnswerBlock(answer: negotiation.answers[index], personality: personality, query: query)
         }
      }
      .padding(12)
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(Palette.panel, in: CutCorner())
   }
}

private struct QuestionHeading: View {
   let title: String
   let query: String?

   var body: some View {
      HStack(alignment: .top, spacing: 8) {
         SlantedBar()
            .fill(Palette.accentFill)
            .frame(width: 8)
            .accessibilityHidden(true)
         HighlightedText(title, query: query)
            .font(GuideFont.heading(.title3))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .frame(maxWidth: .infinity, alignment: .leading)
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(title)
      .accessibilityAddTraits(.isHeader)
   }
}

private struct AnswerBlock: View {
   let answer: Negotiation.Answer
   let personality: Personality?
   let query: String?

   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      VStack(alignment: .leading, spacing: 8) {
         HighlightedText(answer.text, query: query)
            .font(.body)
            .foregroundStyle(Palette.text)
            .frame(maxWidth: .infinity, alignment: .leading)
         outcomes
      }
   }

   @ViewBuilder private var outcomes: some View {
      if let personality {
         OutcomeCell(answer: answer, personality: personality, prominent: true)
      } else if dynamicTypeSize.isAccessibilitySize {
         VStack(alignment: .leading, spacing: 8) {
            allCells
         }
      } else {
         // Two columns of outcomes, including on iPad. A row of four clips
         // "Irritable" once the question list itself is two columns wide.
         LazyVGrid(
            columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)],
            alignment: .leading,
            spacing: 8
         ) {
            allCells
         }
      }
   }

   private var allCells: some View {
      ForEach(Personality.allCases, id: \.self) { personality in
         OutcomeCell(answer: answer, personality: personality, prominent: false)
      }
   }
}

private struct OutcomeCell: View {
   let answer: Negotiation.Answer
   let personality: Personality
   let prominent: Bool

   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      let reading = answer[personality]
      VStack(alignment: .leading, spacing: 4) {
         Text(personalityMenuTitle(personality))
            .font(.caption)
            .foregroundStyle(Palette.textMuted)
            .textCase(.uppercase)
            .fixedSize(horizontal: false, vertical: true)
         marks(reading.outcome, unconfirmed: reading.isUnconfirmed)
         if reading.isUnconfirmed {
            Text("Unverified for Royal")
               .font(.footnote)
               .foregroundStyle(Palette.caution)
               .fixedSize(horizontal: false, vertical: true)
         }
      }
      .padding(8)
      .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      .background(Palette.background, in: CutCorner(cut: 8))
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(spoken(reading.outcome, unconfirmed: reading.isUnconfirmed))
   }

   @ViewBuilder
   private func marks(_ outcome: Outcome, unconfirmed: Bool) -> some View {
      if dynamicTypeSize.isAccessibilitySize {
         VStack(alignment: .leading, spacing: 2) {
            Text(symbol(outcome))
            Text(word(outcome))
               .textCase(.uppercase)
            if unconfirmed {
               Text("?")
                  .foregroundStyle(Palette.caution)
            }
         }
         .font(.title2)
         .fontWeight(.bold)
         .foregroundStyle(color(outcome))
      } else {
         HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(symbol(outcome))
            Text(word(outcome))
               .textCase(.uppercase)
               .fixedSize(horizontal: false, vertical: true)
            if unconfirmed {
               Text("?")
                  .foregroundStyle(Palette.caution)
            }
         }
         .font(prominent ? .title2 : .subheadline)
         .fontWeight(prominent ? .bold : .semibold)
         .foregroundStyle(color(outcome))
      }
   }

   private func spoken(_ outcome: Outcome, unconfirmed: Bool) -> String {
      let base = "\(personalityMenuTitle(personality)). \(word(outcome))."
      guard unconfirmed else { return base }
      return "\(base) ? Unverified for Royal."
   }

   private func word(_ outcome: Outcome) -> String {
      switch outcome {
      case .good: "Good"
      case .ok: "OK"
      case .bad: "Bad"
      case .unknown: "Unknown"
      }
   }

   private func symbol(_ outcome: Outcome) -> String {
      switch outcome {
      case .good: "✓"
      case .ok: "~"
      case .bad: "✕"
      case .unknown: "–"
      }
   }

   private func color(_ outcome: Outcome) -> Color {
      switch outcome {
      case .good: Palette.good
      case .ok: Palette.ok
      case .bad: Palette.accentText
      case .unknown: Palette.textMuted
      }
   }
}

func personalityMenuTitle(_ personality: Personality) -> String {
   switch personality {
   case .gloomy: "Gloomy"
   case .irritable: "Irritable"
   case .timid: "Timid"
   case .upbeat: "Upbeat"
   }
}
