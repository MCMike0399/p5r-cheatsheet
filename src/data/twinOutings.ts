export interface TwinOuting {
   location: string;
   availableDate: string;
   requirements: string;
   rewards: string[];
}

export const twinOutingsData: TwinOuting[] = [
   {
      location: "Big Bang Burger",
      availableDate: "June 6",
      requirements: "None",
      rewards: ["Maragi", "Mabufu"],
   },
   {
      location: "Shibuya Movie Theater",
      availableDate: "June 7",
      requirements: "Must have watched a movie at the Shibuya theater first",
      rewards: ["Frei", "Psi"],
   },
   {
      location: "Shibuya Gym",
      availableDate: "June 15",
      requirements: "Chariot Rank 5",
      rewards: ["Apt Pupil", "Counter"],
   },
   {
      location: "Kanda Chapel",
      availableDate: "June 25",
      requirements: "None",
      rewards: ["Samarecarm"],
   },
   {
      location: "Shinagawa Aquarium",
      availableDate: "July 26",
      requirements: "Read 'Aquarium-a-Day' or accept Akechi’s July 29 aquarium invitation",
      rewards: ["Masukukaja", "Masukunda"],
   },
   {
      location: "Sky Tower (Asakusa)",
      availableDate: "July 28",
      requirements: "Star Rank 6, Lovers Rank 7, or read Shita-machi Reborn",
      rewards: ["Tarukaja", "Rakukaja", "Sukukaja"],
   },
   {
      location: "Miura Beach",
      availableDate: "September 2 – 29",
      requirements: "Daytime or after school only; unavailable on rainy days",
      rewards: ["Growth 2"],
   },
   {
      location: "Akihabara Maid Cafe",
      availableDate: "September 3",
      requirements: "Visit cafe beforehand",
      rewards: ["Tetraja", "Dekunda", "Dekaja"],
   },
   {
      location: "Destinyland",
      availableDate: "October 1",
      requirements: "October 11 story visit or read 'Theme Park Escort'; unavailable on rainy days",
      rewards: ["Tetrakarn"],
   },
   {
      location: "Ueno Art Museum",
      availableDate: "October 1 – November 3",
      requirements: "Emperor Rank 3",
      rewards: ["Regenerate 3"],
   },
   {
      location: "Leblanc",
      availableDate: "November 25",
      requirements: "None",
      rewards: ["High Counter"],
   },
   {
      location: "Shibuya Underground Mall",
      availableDate: "December 1 – 19",
      requirements: "None",
      rewards: ["Heat Riser"],
   },
   {
      location: "Leblanc Attic Room (Lavenza)",
      availableDate: "January 13",
      requirements: "Bonus outing — requires the Café Leblanc event cleared",
      rewards: ["Enduring Soul"],
   },
];
