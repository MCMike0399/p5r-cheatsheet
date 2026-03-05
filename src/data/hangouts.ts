import type { ConfidantRank } from "../types";

const hangouts: Record<string, ConfidantRank[]> = {
   "Ann Takamaki": [
      {
         rank: "Hangout: Study Session",
         responses: [
            {
               response: "Study Event (5/9, 7/11, 10/15)",
               values: ["Any response+1"],
            },
         ],
      },
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (7/17)",
               values: ["Understandable.+2", "Other options+1"],
            },
         ],
      },
      {
         rank: "Hangout: Meiji Shrine",
         responses: [
            {
               response: "Shrine Visit (8/6)",
               values: ["You're amazing, doc.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Hawaii",
         responses: [
            {
               response: "Hawaii Trip (9/10, Romance)",
               values: ["Multiple romance options+3"],
            },
         ],
      },
      {
         rank: "Hangout: Inokashira Park",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Let's just enjoy the air.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ikebukuro",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Did you make a wish?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Shibuya",
         responses: [
            {
               response: "Dialogue Choice (Receive Choco Fountain)",
               values: ["Sounds like a good plan.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Harajuku",
         responses: [
            {
               response: "Dialogue Choice (Receive Idol Poster)",
               values: ["Yeah.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ueno",
         responses: [
            {
               response: "Dialogue Choice (Rank 9+)",
               values: ["A lot has changed.+3"],
            },
         ],
      },
   ],
   "Ryuji Sakamoto": [
      {
         rank: "Hangout: Study Session",
         responses: [
            {
               response: "Study Event (5/10, 7/12, 10/16)",
               values: ["Any response+1"],
            },
         ],
      },
      {
         rank: "Hangout: Harajuku",
         responses: [
            {
               response: "Harajuku Visit (5/29)",
               values: ["Kinda want to try it.+3", "He is suspicious.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (5/29)",
               values: ["They do.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ichigaya",
         responses: [
            {
               response: "Fishing Trip (7/3)",
               values: ["This is shady.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ogikubo",
         responses: [
            {
               response: "Dialogue Choice (Receive Ramen Bowl)",
               values: ["I'm in love.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Tsukishima",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Wanna see who can eat more?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Suidobashi",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Don't get sick again, OK?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Akihabara",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Money is everything.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Nakano",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Multiple options+2"],
            },
         ],
      },
   ],
   "Makoto Nijima": [
      {
         rank: "Hangout: Study Session",
         responses: [
            {
               response: "Study Event (7/12, 10/14)",
               values: ["Any response+1", "I'm doing okay.+1"],
            },
         ],
      },
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (7/28)",
               values: ["Not at all.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ikebukuro",
         responses: [
            {
               response: "Ikebukuro Visit (7/30)",
               values: ["The stars were pretty.+2", "That helps.+2", "We're investigating.+1"],
            },
         ],
      },
      {
         rank: "Hangout: Jinbocho",
         responses: [
            {
               response: "Bookstore Visit (8/15)",
               values: ["Let's get cracking.+1"],
            },
         ],
      },
      {
         rank: "Hangout: Hawaii",
         responses: [
            {
               response: "Hawaii Trip (9/10)",
               values: ["Multiple options+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ogikubo",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["You're not alone now.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Harajuku",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["That's not necessarily true.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Tsukishima",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Anything's worth a try.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Suidobashi",
         responses: [
            {
               response: "Dialogue Choice (Receive Gi-Nyant Doll)",
               values: ["Let's go ride something.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Chinatown",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Spring rolls?+3", "Let's find some.+2"],
            },
         ],
      },
   ],
   "Yusuke Kitagawa": [
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (8/5)",
               values: ["I don't mind.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Study Session",
         responses: [
            {
               response: "Study Event (10/15)",
               values: ["Any response+1"],
            },
         ],
      },
      {
         rank: "Hangout: Ogikubo",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Nutrients?+2"],
            },
         ],
      },
      {
         rank: "Hangout: Jinbocho",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["It's an incredible book.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ueno",
         responses: [
            {
               response: "Dialogue Choice (Receive Nude Statue)",
               values: ["This noise is relaxing?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Meiji Shrine",
         responses: [
            {
               response: "Dialogue Choice (Receive Hamaya)",
               values: ["Boatloads of money.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ikebukuro",
         responses: [
            {
               response: "Dialogue Choice (Receive Star Stickers)",
               values: ["I'm glad you're better now.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Shinagawa",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Truly one of life's mysteries.+3", "Want a free sample?+3"],
            },
         ],
      },
   ],
   "Futaba Sakura": [
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (10/2)",
               values: ["I think so...+2"],
            },
         ],
      },
      {
         rank: "Hangout: Nakano",
         responses: [
            {
               response: "Nakano Visit (10/9)",
               values: ["Work a part time job?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Harajuku",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Are you giving up?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Akihabara",
         responses: [
            {
               response: "Dialogue Choice (Receive Hero Figurine)",
               values: ["You feel betrayed...+3"],
            },
         ],
      },
      {
         rank: "Hangout: Asakusa (Sky Tree)",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["I'm glad you like it.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Asakusa (Nakamise)",
         responses: [
            {
               response: "Dialogue Choice (Receive I <3 Tokyo Shirt)",
               values: ["Hey look, a ninja.+3"],
            },
         ],
      },
   ],
   "Haru Okumura": [
      {
         rank: "Hangout: Asakusa",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["No need to apologize.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Movies",
         responses: [
            {
               response: "Movie Event (11/13)",
               values: ["I like them a lot.+2"],
            },
         ],
      },
      {
         rank: "Hangout: Ogikubo",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Don't worry.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Harajuku",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["You were smiling too.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Tsukishima",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Multiple options+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ginza",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Do you come here often?+2"],
            },
         ],
      },
      {
         rank: "Hangout: Akihabara",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Electronics are incredible.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Meiji Shrine",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["What kind of odor?+2"],
            },
         ],
      },
   ],
   "Chihaya Mifuine": [
      {
         rank: "Hangout: Jinbocho",
         responses: [
            {
               response: "Dialogue Choice (Rank 4+)",
               values: ["Autobiographies of great people.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Skytree",
         responses: [
            {
               response: "Dialogue Choice (Rank 8+, Receive Skytree Lamp)",
               values: ["Such a delicious thrill...+3"],
            },
         ],
      },
   ],
   "Munehisa Iwai": [
      {
         rank: "Hangout: Inokashira Park",
         responses: [
            {
               response: "Dialogue Choice (Rank 3+, Receive Swan Boat)",
               values: ["You gonna have a picnic here?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ikebukuro",
         responses: [
            {
               response: "Dialogue Choice (Rank 6+)",
               values: ["Want me to teach you?+3"],
            },
         ],
      },
   ],
   "Tae Takemi": [
      {
         rank: "Hangout: Inokashira Park",
         responses: [
            {
               response: "Dialogue Choice (Rank 3-9)",
               values: ["What's on today's menu?+3"],
            },
         ],
      },
      {
         rank: "Hangout: Tsukishima",
         responses: [
            {
               response: "Dialogue Choice (Rank 9+, Friendship)",
               values: ["Wow. Cooking for me now?+3"],
            },
         ],
      },
   ],
   "Sadayo Kawakami": [
      {
         rank: "Hangout: Hawaii",
         responses: [
            {
               response: "Hawaii Trip (9/10, Rank 10, Romance)",
               values: ["Multiple romance options+3"],
            },
         ],
      },
      {
         rank: "Hangout: School Festival",
         responses: [
            {
               response: "Post Festival (10/26, Rank 10, Romance, Receive Sadayo Taiyaki)",
               values: ["Thanks.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ueno",
         responses: [
            {
               response: "Dialogue Choice (Rank 10)",
               values: ["I'm looking forward to it.+3"],
            },
         ],
      },
   ],
   "Ichiko Ohya": [
      {
         rank: "Hangout: Odaiba",
         responses: [
            {
               response: "Dialogue Choice (Rank 4-6)",
               values: ["Yeah, totally!+3"],
            },
         ],
      },
      {
         rank: "Hangout: Ginza",
         responses: [
            {
               response: "Dialogue Choice (Rank 8+, Receive Sushi Teacup)",
               values: ["Let's keep our spirits up.+3"],
            },
         ],
      },
   ],
   "Shinya Oda": [
      {
         rank: "Hangout: Asakusa",
         responses: [
            {
               response: "Dialogue Choice (Rank 4-9)",
               values: ["Let's walk around and eat.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Maihama",
         responses: [
            {
               response: "Dialogue Choice (Rank 9, Weekends, Receive Balloons)",
               values: ["Coming alone isn't bad.+3"],
            },
         ],
      },
   ],
   "Hifumi Togo": [
      {
         rank: "Hangout: Hawaii",
         responses: [
            {
               response: "Hawaii Trip (9/10, Rank 5+)",
               values: ["Multiple options+3"],
            },
         ],
      },
      {
         rank: "Hangout: Inokashira Park",
         responses: [
            {
               response: "Dialogue Choice",
               values: ["Any response+3"],
            },
         ],
      },
      {
         rank: "Hangout: Jinbocho",
         responses: [
            {
               response: "Dialogue Choice (Rank 8+, Receive King Piece)",
               values: ["Leave it to me.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Wilton Buffet",
         responses: [
            {
               response: "Dialogue Choice (Rank 9+, Friendship)",
               values: ["I have a recommendation.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Odaiba",
         responses: [
            {
               response: "Dialogue Choice (Rank 9+, Romance)",
               values: ["You can always count on me.+3"],
            },
         ],
      },
   ],
   "Kasumi Yoshizawa": [
      {
         rank: "Hangout: Meiji Shrine",
         responses: [
            {
               response: "Dialogue Choice (Rank 5 or below)",
               values: ["When I have a wish, sure.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Inokashira Park (Early)",
         responses: [
            {
               response: "Dialogue Choice (Rank 5 or below)",
               values: ["I don't mind.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Shinagawa",
         responses: [
            {
               response: "Dialogue Choice (Rank 5 or below, Receive Sea Slug Doll)",
               values: ["Yeah.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Seaside Park",
         responses: [
            {
               response: "Dialogue Choice (Rank 5, before 12/22)",
               values: ["I know how you feel.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Inokashira Park (Late)",
         responses: [
            {
               response: "Dialogue Choice (Rank 7+)",
               values: ["This is easy.+3"],
            },
         ],
      },
      {
         rank: "Hangout: Asakusa",
         responses: [
            {
               response: "Dialogue Choice (Rank 9+, Friendship)",
               values: ["You don't mind heights?+2"],
            },
         ],
      },
   ],
   "Goro Akechi": [
      {
         rank: "Hangout: Penguin Sniper (Billiards)",
         responses: [
            {
               response: "Billiards at Kichijoji (Wed/Sat nights)",
               values: ["This place is nice.+3", "Why me?+2"],
            },
         ],
      },
      {
         rank: "Hangout: Penguin Sniper (Darts)",
         responses: [
            {
               response: "Darts at Kichijoji - Akechi always picks 701 difficulty",
               values: ["No encouragement needed - Akechi scores bullseyes+0"],
            },
         ],
      },
   ],
};

export const getHangoutsForConfidant = (name: string): ConfidantRank[] => {
   return hangouts[name] || [];
};
