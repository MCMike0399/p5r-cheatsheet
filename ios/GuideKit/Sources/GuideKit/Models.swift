import Foundation

public struct Guide: Decodable, Sendable {
   public let schemaVersion: Int
   public let confidants: [Confidant]
   public let outings: [Outing]
   public let negotiations: [Negotiation]
   public let crosswords: [Crossword]
   public let darts: [DartsAnswer]
   public let twinOutings: [TwinOuting]
   public let jazzClub: JazzClub
   public let personas: [Persona]

   public init(
      schemaVersion: Int,
      confidants: [Confidant],
      outings: [Outing],
      negotiations: [Negotiation],
      crosswords: [Crossword],
      darts: [DartsAnswer],
      twinOutings: [TwinOuting],
      jazzClub: JazzClub,
      personas: [Persona]
   ) {
      self.schemaVersion = schemaVersion
      self.confidants = confidants
      self.outings = outings
      self.negotiations = negotiations
      self.crosswords = crosswords
      self.darts = darts
      self.twinOutings = twinOutings
      self.jazzClub = jazzClub
      self.personas = personas
   }
}

public struct Confidant: Decodable, Identifiable, Hashable, Sendable {
   /// JSON stores the slug itself (`ann-takamaki`), not a `{rawValue:}` object.
   public struct ID: RawRepresentable, Codable, Hashable, Sendable {
      public let rawValue: String
      public init(rawValue: String) { self.rawValue = rawValue }

      public init(from decoder: any Decoder) throws {
         let container = try decoder.singleValueContainer()
         rawValue = try container.decode(String.self)
      }

      public func encode(to encoder: any Encoder) throws {
         var container = encoder.singleValueContainer()
         try container.encode(rawValue)
      }
   }

   public let id: ID
   public let name: String
   public let shortName: String
   public let arcana: Arcana
   public let ranks: [Rank]

   public init(id: ID, name: String, shortName: String, arcana: Arcana, ranks: [Rank]) {
      self.id = id
      self.name = name
      self.shortName = shortName
      self.arcana = arcana
      self.ranks = ranks
   }
}

public struct Rank: Decodable, Identifiable, Hashable, Sendable {
   /// Unique within one confidant; the exporter checks this.
   public var id: String { title }
   public let title: String
   public let prompts: [Prompt]

   public init(title: String, prompts: [Prompt]) {
      self.title = title
      self.prompts = prompts
   }
}

/// One question and its answers. Rank conversations and outings share this type.
public struct Prompt: Decodable, Hashable, Sendable {
   public let speaker: String?
   public let title: String?
   public let choices: [Choice]

   public init(speaker: String? = nil, title: String? = nil, choices: [Choice]) {
      self.speaker = speaker
      self.title = title
      self.choices = choices
   }
}

public struct Choice: Decodable, Hashable, Sendable {
   /// Position in the in-game menu, where documented.
   public let number: Int?
   public let text: String
   /// Points with a matching-arcana Persona equipped. `nil` means unknown, not zero.
   public let withMatch: Int?
   /// Points without one. `nil` means unknown, not zero.
   public let withoutMatch: Int?
   /// Branch marker such as "ROMANCE" or "REPEATS QUESTION".
   public let tag: String?
   public let guests: [GuestPayout]?

   public init(
      number: Int? = nil,
      text: String,
      withMatch: Int?,
      withoutMatch: Int?,
      tag: String? = nil,
      guests: [GuestPayout]? = nil
   ) {
      self.number = number
      self.text = text
      self.withMatch = withMatch
      self.withoutMatch = withoutMatch
      self.tag = tag
      self.guests = guests
   }
}

/// What this answer also gives another confidant in the scene.
public struct GuestPayout: Decodable, Hashable, Sendable {
   public let confidant: Confidant.ID
   public let withMatch: Int
   public let withoutMatch: Int?

   public init(confidant: Confidant.ID, withMatch: Int, withoutMatch: Int?) {
      self.confidant = confidant
      self.withMatch = withMatch
      self.withoutMatch = withoutMatch
   }
}

public struct Outing: Decodable, Identifiable, Hashable, Sendable {
   public enum Kind: String, Decodable, CaseIterable, Sendable {
      case invitation, outing, study, movie, leblanc, trip
   }

   public let id: String
   public let confidant: Confidant.ID
   public let kind: Kind
   public let title: String
   public let location: String?
   public let date: GameDate?
   public let invitedOn: GameDate?
   public let time: String?
   public let guests: [Confidant.ID]?
   public let requires: [String]?
   public let rewards: [String]?
   public let gift: String?
   public let note: String?
   /// Only the scoring answers are documented. Must be visible in the UI.
   public let partial: Bool?
   /// No source corroborates this record. Must be visible in the UI.
   public let unverified: Bool?
   public let prompts: [Prompt]

   public init(
      id: String,
      confidant: Confidant.ID,
      kind: Kind,
      title: String,
      location: String? = nil,
      date: GameDate? = nil,
      invitedOn: GameDate? = nil,
      time: String? = nil,
      guests: [Confidant.ID]? = nil,
      requires: [String]? = nil,
      rewards: [String]? = nil,
      gift: String? = nil,
      note: String? = nil,
      partial: Bool? = nil,
      unverified: Bool? = nil,
      prompts: [Prompt]
   ) {
      self.id = id
      self.confidant = confidant
      self.kind = kind
      self.title = title
      self.location = location
      self.date = date
      self.invitedOn = invitedOn
      self.time = time
      self.guests = guests
      self.requires = requires
      self.rewards = rewards
      self.gift = gift
      self.note = note
      self.partial = partial
      self.unverified = unverified
      self.prompts = prompts
   }
}

/// A month and day in the game's April-to-March school year, so January sorts after December.
public struct GameDate: Decodable, Hashable, Comparable, Sendable {
   public let month: Int
   public let day: Int

   public init(from decoder: any Decoder) throws {
      let container = try decoder.singleValueContainer()
      let parts = try container.decode(String.self).split(separator: "/").compactMap { Int($0) }
      guard parts.count == 2, (1...12).contains(parts[0]), (1...31).contains(parts[1]) else {
         throw DecodingError.dataCorruptedError(in: container, debugDescription: "Expected M/D")
      }
      (month, day) = (parts[0], parts[1])
   }

   private var order: Int { (month >= 4 ? month - 4 : month + 8) * 100 + day }
   public static func < (a: Self, b: Self) -> Bool { a.order < b.order }
}

public enum Personality: String, Decodable, CaseIterable, Sendable { case gloomy, irritable, timid, upbeat }
public enum Outcome: String, Decodable, Sendable { case good, ok, bad, unknown }

public struct Negotiation: Decodable, Identifiable, Hashable, Sendable {
   public struct Answer: Decodable, Hashable, Sendable {
      public let text: String
      private let gloomy, irritable, timid, upbeat: Outcome
      private let unconfirmed: Set<Personality>?

      public init(
         text: String,
         gloomy: Outcome,
         irritable: Outcome,
         timid: Outcome,
         upbeat: Outcome,
         unconfirmed: Set<Personality>? = nil
      ) {
         self.text = text
         self.gloomy = gloomy
         self.irritable = irritable
         self.timid = timid
         self.upbeat = upbeat
         self.unconfirmed = unconfirmed
      }

      /// The only way to read an outcome, so a caller always receives its certainty with it.
      public subscript(personality: Personality) -> (outcome: Outcome, isUnconfirmed: Bool) {
         let outcome =
            switch personality {
            case .gloomy: gloomy
            case .irritable: irritable
            case .timid: timid
            case .upbeat: upbeat
            }
         return (outcome, unconfirmed?.contains(personality) ?? false)
      }
   }

   public let id: String
   public let question: String
   public let shadows: [String]
   public let answers: [Answer]
   /// Folded once in `init`, so a filter redraw does not fold the catalogue again.
   let foldedQuestion: String
   let foldedShadows: [String]
   let foldedAnswers: [String]

   public init(id: String, question: String, shadows: [String], answers: [Answer]) {
      self.id = id
      self.question = question
      self.shadows = shadows
      self.answers = answers
      foldedQuestion = TextFold.fold(question)
      foldedShadows = shadows.map(TextFold.fold)
      foldedAnswers = answers.map { TextFold.fold($0.text) }
   }

   public init(from decoder: any Decoder) throws {
      let container = try decoder.container(keyedBy: CodingKeys.self)
      try self.init(
         id: container.decode(String.self, forKey: .id),
         question: container.decode(String.self, forKey: .question),
         shadows: container.decode([String].self, forKey: .shadows),
         answers: container.decode([Answer].self, forKey: .answers)
      )
   }

   private enum CodingKeys: String, CodingKey {
      case id, question, shadows, answers
   }
}

public struct Crossword: Decodable, Hashable, Sendable {
   /// Position in the fixed in-game order.
   public let number: Int
   public let clue, answer: String

   public init(number: Int, clue: String, answer: String) {
      self.number = number
      self.clue = clue
      self.answer = answer
   }
}

public struct DartsAnswer: Decodable, Hashable, Sendable {
   public let character, encouragement: String

   public init(character: String, encouragement: String) {
      self.character = character
      self.encouragement = encouragement
   }
}

public struct TwinOuting: Decodable, Hashable, Sendable {
   public let location, availableDate, requirements: String
   public let rewards: [String]

   public init(location: String, availableDate: String, requirements: String, rewards: [String]) {
      self.location = location
      self.availableDate = availableDate
      self.requirements = requirements
      self.rewards = rewards
   }
}

public struct JazzClub: Decodable, Hashable, Sendable {
   public struct Drink: Decodable, Hashable, Sendable {
      public let day, effect: String

      public init(day: String, effect: String) {
         self.day = day
         self.effect = effect
      }
   }

   public struct Skill: Decodable, Hashable, Sendable {
      public let date: GameDate
      public let skill: String

      public init(date: GameDate, skill: String) {
         self.date = date
         self.skill = skill
      }
   }

   public let drinks: [Drink]
   public let skills: [Skill]
   public let futaba: [String]

   public init(drinks: [Drink], skills: [Skill], futaba: [String]) {
      self.drinks = drinks
      self.skills = skills
      self.futaba = futaba
   }
}

public enum Arcana: String, Decodable, CaseIterable, Sendable {
   case fool = "Fool", magician = "Magician", priestess = "Priestess", empress = "Empress", emperor = "Emperor"
   case hierophant = "Hierophant", lovers = "Lovers", chariot = "Chariot", justice = "Justice", hermit = "Hermit"
   case fortune = "Fortune", strength = "Strength", hangedMan = "Hanged Man", death = "Death"
   case temperance = "Temperance", devil = "Devil", tower = "Tower", star = "Star", moon = "Moon", sun = "Sun"
   case judgement = "Judgement", councillor = "Councillor", faith = "Faith", world = "World"
}

public struct Persona: Decodable, Identifiable, Hashable, Sendable {
   public enum Obtain: String, Decodable, Sendable { case fuse, special, treasure, dlc }
   public var id: String { name }
   public let name: String
   public let arcana: Arcana
   public let level: Int
   public let obtain: Obtain
   /// Folded once in `init`, so a filter redraw does not fold the compendium again.
   let foldedName: String
   let foldedArcana: String

   public init(name: String, arcana: Arcana, level: Int, obtain: Obtain) {
      self.name = name
      self.arcana = arcana
      self.level = level
      self.obtain = obtain
      foldedName = TextFold.fold(name)
      foldedArcana = TextFold.fold(arcana.rawValue)
   }

   public init(from decoder: any Decoder) throws {
      let container = try decoder.container(keyedBy: CodingKeys.self)
      try self.init(
         name: container.decode(String.self, forKey: .name),
         arcana: container.decode(Arcana.self, forKey: .arcana),
         level: container.decode(Int.self, forKey: .level),
         obtain: container.decode(Obtain.self, forKey: .obtain)
      )
   }

   private enum CodingKeys: String, CodingKey {
      case name, arcana, level, obtain
   }
}

/// `recipes[i]` lists the ways to make `guide.personas[i]`, easiest first. Each number is an index into `guide.personas`.
struct FusionTable: Decodable, Sendable {
   let schemaVersion: Int
   let recipes: [[[Int]]]
}
