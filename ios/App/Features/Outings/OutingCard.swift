import SwiftUI
import GuideKit

struct OutingCard: View {
   let outing: Outing
   var query: String? = nil
   var showsConfidant: Bool = false

   @Environment(\.guideLibrary) private var library
   @AppStorage(GuideSettings.arcanaMatchKey) private var arcanaMatch = true

   var body: some View {
      Panel {
         VStack(alignment: .leading, spacing: 10) {
            heading
            badges
            meta
            if hasGiftOrRewards { giftAndRewards }
            if let requires = outing.requires, !requires.isEmpty {
               HighlightedText("Requires: \(requires.joined(separator: " · "))", query: query)
                  .font(.footnote)
                  .foregroundStyle(Palette.text)
                  .fixedSize(horizontal: false, vertical: true)
            }
            if let note = outing.note, !note.isEmpty {
               HighlightedText(note, query: query)
                  .font(.footnote.italic())
                  .foregroundStyle(Palette.textMuted)
                  .fixedSize(horizontal: false, vertical: true)
            }
            if outing.prompts.isEmpty {
               Text("No dialogue choices documented for this scene.")
                  .font(.footnote)
                  .foregroundStyle(Palette.textMuted)
                  .fixedSize(horizontal: false, vertical: true)
            }
            ForEach(Array(outing.prompts.enumerated()), id: \.offset) { _, prompt in
               promptBlock(prompt)
            }
         }
      }
   }

   private var heading: some View {
      FlowLayout(spacing: 8) {
         if showsConfidant {
            Text(confidantName(outing.confidant, in: library))
               .font(GuideFont.heading(.headline))
               .textCase(.uppercase)
               .foregroundStyle(Palette.textMuted)
               .fixedSize(horizontal: false, vertical: true)
         }
         HighlightedText(outing.title, query: query)
            .font(GuideFont.heading(.headline))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .fixedSize(horizontal: false, vertical: true)
      }
      .accessibilityElement(children: .combine)
      .accessibilityAddTraits(.isHeader)
      // One element owns the card id. On the panel, XCTest copies it onto every child
      // and the calendar order check can no longer read a single frame.
      .accessibilityIdentifier("outing.card.\(outing.id)")
   }

   private var badges: some View {
      FlowLayout {
         OutingBadge(title: outing.kind.label, systemImage: "tag", tint: outing.kind.tint)
         if outing.partial == true {
            OutingBadge(
               title: "Best answers only",
               systemImage: "info.circle",
               tint: Palette.textMuted,
               hint: "Only the scoring answers are documented. Anything else is worth 0."
            )
         }
         if let date = outing.date {
            OutingBadge(
               title: date.label,
               systemImage: "calendar",
               tint: Palette.accentText,
               identifier: "outing.date.\(outing.id)",
               query: query
            )
         }
         if outing.unverified == true {
            OutingBadge(
               title: "Unverified",
               systemImage: "exclamationmark.triangle",
               tint: Palette.caution,
               hint: "No source corroborates this record.",
               identifier: "outing.unverified.\(outing.id)"
            )
         }
      }
   }

   @ViewBuilder
   private var meta: some View {
      if outing.location != nil || outing.time != nil || outing.invitedOn != nil || !(outing.guests ?? []).isEmpty {
         FlowLayout(spacing: 10) {
            if let location = outing.location {
               HStack(alignment: .firstTextBaseline, spacing: 4) {
                  Image(systemName: "mappin")
                     .foregroundStyle(Palette.accentText)
                     .accessibilityHidden(true)
                  HighlightedText(location, query: query)
                     .fixedSize(horizontal: false, vertical: true)
               }
            }
            if let time = outing.time {
               HighlightedText(time, query: query)
            }
            if let invited = outing.invitedOn {
               HighlightedText("Invite arrives \(invited.label)", query: query)
            }
            if let guests = outing.guests, !guests.isEmpty {
               HStack(alignment: .firstTextBaseline, spacing: 4) {
                  Image(systemName: "person.2")
                     .accessibilityHidden(true)
                  HighlightedText("with \(guestList(guests))", query: query)
                     .fixedSize(horizontal: false, vertical: true)
               }
               .foregroundStyle(Palette.guest)
            }
         }
         .font(.footnote)
         .foregroundStyle(Palette.textMuted)
      }
   }

   private var hasGiftOrRewards: Bool {
      outing.gift != nil || !(outing.rewards ?? []).isEmpty
   }

   private var giftAndRewards: some View {
      FlowLayout {
         if let gift = outing.gift {
            OutingBadge(title: gift, systemImage: "gift", tint: Palette.accentText, query: query)
         }
         ForEach(Array((outing.rewards ?? []).enumerated()), id: \.offset) { _, reward in
            OutingBadge(title: reward, tint: Palette.textMuted, query: query)
         }
      }
   }

   private func promptBlock(_ prompt: Prompt) -> some View {
      HStack(alignment: .top, spacing: 8) {
         Palette.accentFill
            .frame(width: 3)
            .accessibilityHidden(true)
         VStack(alignment: .leading, spacing: 8) {
            if prompt.speaker != nil || promptLine(prompt) != nil {
               promptHeader(prompt)
            }
            ChoiceList(prompt: prompt, arcanaMatch: arcanaMatch, query: query)
         }
      }
   }

   private func promptHeader(_ prompt: Prompt) -> some View {
      VStack(alignment: .leading, spacing: 2) {
         if let speaker = prompt.speaker {
            Text(speaker)
               .font(.subheadline.weight(.semibold))
               .foregroundStyle(Palette.text)
         }
         if let line = promptLine(prompt) {
            HighlightedText(line, query: query)
               .font(.subheadline)
               .foregroundStyle(Palette.text)
               .fixedSize(horizontal: false, vertical: true)
         }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(spokenPrompt(prompt))
   }

   private func promptLine(_ prompt: Prompt) -> String? {
      guard let title = prompt.title, !title.isEmpty else { return nil }
      return title
   }

   private func spokenPrompt(_ prompt: Prompt) -> String {
      switch (prompt.speaker, promptLine(prompt)) {
      case let (speaker?, line?):
         return "\(speaker) says \(line)"
      case let (speaker?, nil):
         return speaker
      case let (nil, line?):
         return line
      case (nil, nil):
         return ""
      }
   }

   private func guestList(_ ids: [Confidant.ID]) -> String {
      ids.map { confidantName($0, in: library) }.joined(separator: ", ")
   }
}
