import SwiftUI

/// In-content search field. The navigation-bar search bar is UIKit chrome: its
/// placeholder fails the contrast audit, and it stays on screen after a push.
/// UITextField clips its own placeholder, so the prompt is a separate line and
/// the field stays empty until the user types. The prompt is in the stack, not
/// a background: a background is proposed the field's current size, and the
/// audit then reports that the line may clip at a larger Dynamic Type size.
/// Accessibility is set on the field only. A label on the padding wrapper
/// makes a second search field.
struct GuideSearchField: View {
   let prompt: String
   @Binding var text: String
   var label: String?
   var hint: String?
   var identifier: String?
   var focused: FocusState<Bool>.Binding?

   var body: some View {
      ZStack(alignment: .leading) {
         if text.isEmpty {
            Text(prompt)
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .fixedSize(horizontal: false, vertical: true)
               .allowsHitTesting(false)
               .accessibilityHidden(true)
         }
         field
      }
      .padding(.horizontal, 16)
      .padding(.vertical, 14)
      .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      .background(Palette.panel, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
      .overlay {
         RoundedRectangle(cornerRadius: 10, style: .continuous)
            .strokeBorder(Palette.textMuted.opacity(0.55), lineWidth: 1)
            .allowsHitTesting(false)
      }
   }

   private var field: some View {
      textField
         .font(.body)
         .textInputAutocapitalization(.never)
         .autocorrectionDisabled()
         .submitLabel(.search)
         .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
         .accessibilityLabel(label ?? prompt)
         .modifier(OptionalAccessibilityHint(hint: hint))
         .modifier(OptionalAccessibilityIdentifier(identifier: identifier))
         .accessibilityAddTraits(.isSearchField)
   }

   @ViewBuilder private var textField: some View {
      if let focused {
         TextField("", text: $text)
            .focused(focused)
      } else {
         TextField("", text: $text)
      }
   }
}

private struct OptionalAccessibilityHint: ViewModifier {
   let hint: String?

   @ViewBuilder func body(content: Content) -> some View {
      if let hint {
         content.accessibilityHint(hint)
      } else {
         content
      }
   }
}

private struct OptionalAccessibilityIdentifier: ViewModifier {
   let identifier: String?

   @ViewBuilder func body(content: Content) -> some View {
      if let identifier {
         content.accessibilityIdentifier(identifier)
      } else {
         content
      }
   }
}
