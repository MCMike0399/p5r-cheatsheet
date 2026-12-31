import SwiftUI
import GuideKit

struct PersonaDetail: View {
   let id: Persona.ID

   @Environment(\.guideLibrary) private var library

   var body: some View {
      Group {
         if let library, let persona = library.persona(named: id) {
            detail(persona, library: library)
         } else {
            Text("That persona isn't in this guide.")
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
               .padding(16)
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle(id)
      .toolbarTitleDisplayMode(.inline)
   }

   private func detail(_ persona: Persona, library: GuideLibrary) -> some View {
      let recipes = library.recipes(forPersonaNamed: persona.name)
      let line = persona.obtainLine(recipeCount: recipes.count)

      return ScrollView {
         LazyVStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 8) {
               Text(persona.name)
                  .font(GuideFont.heading(.largeTitle))
                  .textCase(.uppercase)
                  .foregroundStyle(Palette.text)
                  .accessibilityIdentifier("persona.name.\(persona.name)")
                  .accessibilityLabel(persona.name)
                  .accessibilityAddTraits(.isHeader)
               Text("\(persona.arcana.rawValue) · Lv \(persona.level)")
                  .font(.title3)
                  .monospacedDigit()
                  .foregroundStyle(Palette.textMuted)
               Text(line.text)
                  .font(.body)
                  .foregroundStyle(Palette.text)
                  .fixedSize(horizontal: false, vertical: true)
            }

            if line.listsRecipes {
               SectionHeading(title: "Recipes", count: recipes.count)
               ForEach(recipes.indices, id: \.self) { index in
                  RecipeRow(ingredients: personas(recipes[index], library: library))
               }
            }
         }
         .padding(16)
      }
   }

   private func personas(_ recipe: [Int], library: GuideLibrary) -> [Persona] {
      recipe.compactMap { index in
         library.guide.personas.indices.contains(index) ? library.guide.personas[index] : nil
      }
   }
}

/// The exported list is already easiest first. This row does not sort it again.
private struct RecipeRow: View {
   let ingredients: [Persona]

   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      let stacked = dynamicTypeSize.isAccessibilitySize || ingredients.count > 2
      Group {
         if stacked {
            VStack(alignment: .leading, spacing: 8) { parts }
         } else {
            HStack(alignment: .center, spacing: 8) { parts }
         }
      }
      .padding(12)
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(Palette.panel, in: CutCorner())
   }

   @ViewBuilder private var parts: some View {
      ForEach(ingredients.indices, id: \.self) { index in
         if index > 0 {
            Text("+")
               .font(.title3)
               .fontWeight(.bold)
               .foregroundStyle(Palette.accentText)
               .padding(.horizontal, 4)
               .fixedSize()
               .layoutPriority(1)
               .accessibilityLabel("plus")
         }
         IngredientLink(persona: ingredients[index])
      }
   }
}

private struct IngredientLink: View {
   let persona: Persona

   var body: some View {
      // The words stay out of the link label. NavigationLink copies label text into
      // the accessibility tree, and those copies fail contrast even when hidden.
      // The link is an overlay so its hit target is the whole card. A clear label
      // without contentShape accepts the accessibility tap and then drops it.
      VStack(alignment: .leading, spacing: 2) {
         Text(persona.name)
            .font(.body)
            .fontWeight(.semibold)
            .foregroundStyle(Palette.text)
            .multilineTextAlignment(.leading)
            .fixedSize(horizontal: false, vertical: true)
         Text("\(persona.arcana.rawValue) · Lv \(persona.level)")
            .font(.footnote)
            .monospacedDigit()
            .foregroundStyle(Palette.textMuted)
            .fixedSize(horizontal: false, vertical: true)
      }
      .padding(12)
      .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      .background(Palette.background, in: CutCorner(cut: 8))
      .accessibilityHidden(true)
      .overlay {
         NavigationLink(value: Route.persona(persona.id)) {
            Color.clear
               .contentShape(Rectangle())
         }
         .buttonStyle(.plain)
         .accessibilityLabel("\(persona.name), \(persona.arcana.rawValue), level \(persona.level)")
         .accessibilityAddTraits(.isButton)
      }
   }
}
