import { BookOpen, CalendarHeart, Combine, Home, MessageSquare, Users, type LucideIcon } from "lucide-react";

export interface TabDef {
   id: string;
   label: string;
   /** Longer label used where there is room (sidebar, home hub). */
   longLabel: string;
   Icon: LucideIcon;
}

/** Single source of truth for navigation — shared by the bottom bar and the sidebar. */
export const TABS: TabDef[] = [
   { id: "home", label: "Home", longLabel: "Home", Icon: Home },
   { id: "confidants", label: "Confidants", longLabel: "Confidants", Icon: Users },
   { id: "outings", label: "Outings", longLabel: "Outings & Invites", Icon: CalendarHeart },
   { id: "negotiations", label: "Negotiate", longLabel: "Negotiations", Icon: MessageSquare },
   { id: "fusion", label: "Fusion", longLabel: "Persona Fusion", Icon: Combine },
   { id: "misc", label: "Misc", longLabel: "Misc & Extras", Icon: BookOpen },
];
