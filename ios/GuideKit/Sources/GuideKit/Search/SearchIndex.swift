import Foundation

/// One folded substring over the guide's game text.
///
/// Left out on purpose (`ios/DESIGN.md`, "Where iOS differs on purpose"): rank prompt
/// labels such as "Response 3", point values, and negotiation outcome codes. The query
/// is not split into words. A title match is a match in a record's name or title.
/// Title matches keep data order and come before body matches, which keep theirs.
public struct SearchIndex: Sendable {
   public static let minimumLength = 2

   private struct Field: Sendable {
      let text: String
      let folded: String
      let isTitle: Bool
   }

   private struct Record: Sendable {
      let id: String
      let title: String
      let fields: [Field]
      let destination: SearchDestination

      func hit(needle: String, category: SearchCategory) -> SearchHit? {
         var matchesTitle = false
         var body: String?
         var titleLine: String?
         for field in fields {
            guard field.folded.contains(needle) else { continue }
            if field.isTitle {
               matchesTitle = true
               if titleLine == nil { titleLine = field.text }
            } else if body == nil {
               body = field.text
            }
            if matchesTitle, body != nil { break }
         }
         guard let line = body ?? titleLine else { return nil }
         return SearchHit(
            id: id,
            category: category,
            title: title,
            line: line,
            matchesTitle: matchesTitle,
            destination: destination
         )
      }
   }

   private static func searchDateText(_ date: GameDate?) -> String? {
      guard let date else { return nil }
      return "\(date.month)/\(date.day)"
   }

   private static func searchAppend(_ text: String?, to fields: inout [Field], title: Bool = false) {
      guard let text, !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
      fields.append(Field(text: text, folded: TextFold.fold(text), isTitle: title))
   }

   private let records: [SearchCategory: [Record]]

   public init(guide: Guide) {
      let names = Dictionary(uniqueKeysWithValues: guide.confidants.map { ($0.id, $0.name) })
      var records: [SearchCategory: [Record]] = [:]

      for confidant in guide.confidants {
         var fields: [Field] = []
         Self.searchAppend(confidant.name, to: &fields, title: true)
         if confidant.shortName != confidant.name {
            Self.searchAppend(confidant.shortName, to: &fields, title: true)
         }
         Self.searchAppend(confidant.arcana.rawValue, to: &fields)
         records[.confidants, default: []].append(
            Record(
               id: "confidant:\(confidant.id.rawValue)",
               title: confidant.name,
               fields: fields,
               destination: .confidant(confidant.id, rank: nil)
            )
         )

         for rank in confidant.ranks {
            var rankFields: [Field] = []
            Self.searchAppend(rank.title, to: &rankFields, title: true)
            for prompt in rank.prompts {
               for choice in prompt.choices {
                  Self.searchAppend(choice.text, to: &rankFields)
                  Self.searchAppend(choice.tag, to: &rankFields)
               }
            }
            records[.confidants, default: []].append(
               Record(
                  id: "rank:\(confidant.id.rawValue):\(rank.title)",
                  title: "\(confidant.name) · \(rank.title)",
                  fields: rankFields,
                  destination: .confidant(confidant.id, rank: rank.title)
               )
            )
         }
      }

      for outing in guide.outings {
         var fields: [Field] = []
         Self.searchAppend(outing.title, to: &fields, title: true)
         Self.searchAppend(names[outing.confidant], to: &fields)
         Self.searchAppend(outing.location, to: &fields)
         Self.searchAppend(Self.searchDateText(outing.date), to: &fields)
         if outing.invitedOn != outing.date {
            Self.searchAppend(Self.searchDateText(outing.invitedOn), to: &fields)
         }
         Self.searchAppend(outing.gift, to: &fields)
         Self.searchAppend(outing.note, to: &fields)
         for guest in outing.guests ?? [] {
            Self.searchAppend(names[guest], to: &fields)
         }
         for reward in outing.rewards ?? [] {
            Self.searchAppend(reward, to: &fields)
         }
         for requirement in outing.requires ?? [] {
            Self.searchAppend(requirement, to: &fields)
         }
         for prompt in outing.prompts {
            Self.searchAppend(prompt.speaker, to: &fields)
            Self.searchAppend(prompt.title, to: &fields)
            for choice in prompt.choices {
               Self.searchAppend(choice.text, to: &fields)
               Self.searchAppend(choice.tag, to: &fields)
            }
         }
         records[.outings, default: []].append(
            Record(
               id: "outing:\(outing.id)",
               title: outing.title,
               fields: fields,
               destination: .outing(outing.id)
            )
         )
      }

      for negotiation in guide.negotiations {
         var fields: [Field] = []
         Self.searchAppend(negotiation.question, to: &fields, title: true)
         for shadow in negotiation.shadows {
            Self.searchAppend(shadow, to: &fields)
         }
         for answer in negotiation.answers {
            Self.searchAppend(answer.text, to: &fields)
         }
         records[.negotiations, default: []].append(
            Record(
               id: "negotiation:\(negotiation.id)",
               title: negotiation.question,
               fields: fields,
               destination: .negotiation(negotiation.id)
            )
         )
      }

      for persona in guide.personas {
         var fields: [Field] = []
         Self.searchAppend(persona.name, to: &fields, title: true)
         Self.searchAppend(persona.arcana.rawValue, to: &fields)
         records[.personas, default: []].append(
            Record(
               id: "persona:\(persona.name)",
               title: persona.name,
               fields: fields,
               destination: .persona(persona.name)
            )
         )
      }

      for crossword in guide.crosswords {
         var fields: [Field] = []
         Self.searchAppend(crossword.clue, to: &fields, title: true)
         Self.searchAppend(crossword.answer, to: &fields)
         records[.crosswords, default: []].append(
            Record(
               id: "crossword:\(crossword.number)",
               title: crossword.clue,
               fields: fields,
               destination: .crosswords
            )
         )
      }

      for (offset, darts) in guide.darts.enumerated() {
         var fields: [Field] = []
         Self.searchAppend(darts.character, to: &fields, title: true)
         Self.searchAppend(darts.encouragement, to: &fields)
         records[.darts, default: []].append(
            Record(
               id: "darts:\(offset)",
               title: darts.character,
               fields: fields,
               destination: .darts
            )
         )
      }

      for (offset, twin) in guide.twinOutings.enumerated() {
         var fields: [Field] = []
         Self.searchAppend(twin.location, to: &fields, title: true)
         Self.searchAppend(twin.availableDate, to: &fields)
         Self.searchAppend(twin.requirements, to: &fields)
         for reward in twin.rewards {
            Self.searchAppend(reward, to: &fields)
         }
         records[.twinOutings, default: []].append(
            Record(
               id: "twin:\(offset)",
               title: twin.location,
               fields: fields,
               destination: .twinOutings
            )
         )
      }

      for skill in guide.jazzClub.skills {
         var fields: [Field] = []
         Self.searchAppend(skill.skill, to: &fields, title: true)
         Self.searchAppend(Self.searchDateText(skill.date), to: &fields)
         let date = Self.searchDateText(skill.date) ?? ""
         records[.jazzClub, default: []].append(
            Record(
               id: "jazz:\(date)",
               title: skill.skill,
               fields: fields,
               destination: .jazzClub
            )
         )
      }

      self.records = records
   }

   /// Folded query of at least `minimumLength` characters, or nil.
   public static func foldedQuery(_ query: String) -> String? {
      let folded = TextFold.fold(query.trimmingCharacters(in: .whitespacesAndNewlines))
      return folded.count >= minimumLength ? folded : nil
   }

   public static func contains(_ text: String, query: String) -> Bool {
      guard let needle = foldedQuery(query) else { return false }
      return TextFold.fold(text).contains(needle)
   }

   public func search(_ query: String) -> [SearchGroup] {
      guard let needle = Self.foldedQuery(query) else { return [] }
      var groups: [SearchGroup] = []
      for category in SearchCategory.allCases {
         var titleHits: [SearchHit] = []
         var bodyHits: [SearchHit] = []
         for record in records[category] ?? [] {
            guard let hit = record.hit(needle: needle, category: category) else { continue }
            if hit.matchesTitle {
               titleHits.append(hit)
            } else {
               bodyHits.append(hit)
            }
         }
         let hits = titleHits + bodyHits
         if !hits.isEmpty {
            groups.append(SearchGroup(category: category, hits: hits))
         }
      }
      return groups
   }
}

public enum SearchCategory: String, CaseIterable, Hashable, Sendable {
   case confidants, outings, negotiations, personas, crosswords, darts, twinOutings, jazzClub

   public var heading: String {
      switch self {
      case .confidants: "Confidants"
      case .outings: "Outings"
      case .negotiations: "Negotiations"
      case .personas: "Personas"
      case .crosswords: "Crosswords"
      case .darts: "Darts"
      case .twinOutings: "Justine & Caroline"
      case .jazzClub: "Jazz Club"
      }
   }
}

public enum SearchDestination: Hashable, Sendable {
   case confidant(Confidant.ID, rank: String?)
   case outing(String)
   case negotiation(String)
   case persona(String)
   case crosswords
   case darts
   case twinOutings
   case jazzClub
}

public struct SearchHit: Identifiable, Hashable, Sendable {
   public let id: String
   public let category: SearchCategory
   public let title: String
   /// First matching body line, or the title when only the title matches.
   public let line: String
   public let matchesTitle: Bool
   public let destination: SearchDestination
}

public struct SearchGroup: Identifiable, Hashable, Sendable {
   public var id: SearchCategory { category }
   public let category: SearchCategory
   public let hits: [SearchHit]
}


