import GuideKit
import SwiftUI

struct RouteView: View {
   let route: Route

   var body: some View {
      switch route {
      case .confidant(let id, let rank, let query):
         ConfidantDetail(id: id, rank: rank, query: query)
      case .outing(let id, let query):
         OutingDetail(id: id, query: query)
      case .negotiation(let id, let query):
         NegotiationDetail(id: id, query: query)
      case .persona(let id):
         PersonaDetail(id: id)
      case .crosswords(let query):
         CrosswordsScreen(query: query)
      case .darts:
         DartsScreen()
      case .twinOutings:
         TwinOutingsScreen()
      case .jazzClub:
         JazzClubScreen()
      case .about:
         AboutScreen()
      }
   }
}
