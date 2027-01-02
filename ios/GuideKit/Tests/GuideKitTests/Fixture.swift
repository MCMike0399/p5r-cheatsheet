import Foundation

@testable import GuideKit

struct ExpectedPrompt: Decodable, Sendable {
   let id: String
   let withMatch: [Int]
   let withoutMatch: [Int]
   let varies: Bool
}

struct ExpectedFile: Decodable, Sendable {
   let schemaVersion: Int
   let datedOutings: [String]
   let prompts: [ExpectedPrompt]
}

enum Fixture {
   static let library = GuideLibrary.load()
   static let expected: ExpectedFile = {
      let url =
         Bundle.module.url(forResource: "expected", withExtension: "json", subdirectory: "Fixtures")
         ?? Bundle.module.url(forResource: "expected", withExtension: "json")
      guard let url else {
         fatalError("Missing expected.json in the test bundle")
      }
      do {
         return try JSONDecoder().decode(ExpectedFile.self, from: Data(contentsOf: url))
      } catch {
         fatalError("expected.json failed to decode: \(error)")
      }
   }()
}
