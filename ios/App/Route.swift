import GuideKit

enum Route: Hashable {
   /// `rank` opens that rank and scrolls to it; `query` highlights matches.
   case confidant(Confidant.ID, rank: Rank.ID?, query: String?)
   case outing(Outing.ID, query: String?)
   case negotiation(Negotiation.ID, query: String?)
   case persona(Persona.ID)
   case crosswords(query: String?)
   case darts, twinOutings, jazzClub, about
}
