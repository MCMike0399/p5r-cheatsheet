import GuideKit
import SwiftUI

struct JazzClubScreen: View {
   @Environment(\.guideLibrary) private var library
   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      ScrollView {
         JazzClubDetails(jazz: library?.guide.jazzClub, columns: skillColumns)
            .padding()
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Jazz Club")
      .navigationBarTitleDisplayMode(.inline)
   }

   private var skillColumns: [GridItem] {
      if dynamicTypeSize.isAccessibilitySize {
         [GridItem(.flexible(), alignment: .leading)]
      } else {
         [GridItem(.adaptive(minimum: 180), spacing: 8, alignment: .leading)]
      }
   }
}

struct JazzClubDetails: View {
   let jazz: JazzClub?
   var columns: [GridItem] = [GridItem(.adaptive(minimum: 180), spacing: 8, alignment: .leading)]

   var body: some View {
      VStack(alignment: .leading, spacing: 16) {
         SectionHeading(title: "Jazz Club")
         Text(
            "Kichijoji, night, from Justice (Akechi) Rank 4. Whoever you bring keeps the bonus permanently and carries it into New Game+. Skills learned here can be relearned at the Kanda church confessional."
         )
         .font(.subheadline)
         .foregroundStyle(Palette.textMuted)
         .fixedSize(horizontal: false, vertical: true)

         if let jazz {
            Panel {
               VStack(alignment: .leading, spacing: 10) {
                  SectionHeading(title: "Drink of the day", count: jazz.drinks.count)
                  ForEach(Array(jazz.drinks.enumerated()), id: \.offset) { _, drink in
                     drinkRow(drink)
                  }
               }
            }

            Panel {
               VStack(alignment: .leading, spacing: 10) {
                  SectionHeading(title: "Sunday skills", count: jazz.skillsInSchoolYear.count)
                  LazyVGrid(columns: columns, alignment: .leading, spacing: 8) {
                     ForEach(Array(jazz.skillsInSchoolYear.enumerated()), id: \.offset) { _, skill in
                        skillRow(skill)
                     }
                  }
                  Text("Futaba never learns these — she gets Navigator boosts instead.")
                     .font(.footnote)
                     .foregroundStyle(Palette.textMuted)
                     .fixedSize(horizontal: false, vertical: true)
                     .padding(.top, 4)
                  ForEach(Array(jazz.futaba.enumerated()), id: \.offset) { _, line in
                     HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Text("•")
                           .foregroundStyle(Palette.accentText)
                           .accessibilityHidden(true)
                        Text(line)
                           .fixedSize(horizontal: false, vertical: true)
                     }
                     .font(.subheadline)
                     .foregroundStyle(Palette.text)
                  }
               }
            }
         }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
   }

   private func drinkRow(_ drink: JazzClub.Drink) -> some View {
      VStack(alignment: .leading, spacing: 2) {
         Text(drink.day)
            .font(.body.weight(.semibold))
            .foregroundStyle(Palette.accentText)
         Text(drink.effect)
            .font(.body)
            .foregroundStyle(Palette.text)
            .fixedSize(horizontal: false, vertical: true)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .accessibilityElement(children: .combine)
   }

   private func skillRow(_ skill: JazzClub.Skill) -> some View {
      VStack(alignment: .leading, spacing: 2) {
         Text(skill.date.label)
            .font(.body.monospacedDigit().weight(.semibold))
            .foregroundStyle(Palette.accentText)
         Text(skill.skill)
            .font(.body)
            .foregroundStyle(Palette.text)
            .fixedSize(horizontal: false, vertical: true)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(8)
      .background(Palette.background, in: CutCorner(cut: 8))
      .accessibilityElement(children: .combine)
   }
}
