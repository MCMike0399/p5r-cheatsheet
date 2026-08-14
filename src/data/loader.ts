import type { Confidant, Negotiation, Outing, RawConfidantRank } from "../types";

type RawNegotiation = Omit<Negotiation, "id">;

import AnnTakamaki from "./confidants/Ann_Takamaki.json";
import ChihayaMifune from "./confidants/Chihaya_Mifune.json";
import FutabaSakura from "./confidants/Futaba_Sakura.json";
import GoroAkechi from "./confidants/Goro_Akechi.json";
import HaruOkumura from "./confidants/Haru_Okumura.json";
import HifumiTogo from "./confidants/Hifumi_Togo.json";
import IchikoOhya from "./confidants/Ichiko_Ohya.json";
import KasumiYoshizawa from "./confidants/Kasumi_Yoshizawa.json";
import MakotoNiijima from "./confidants/Makoto_Niijima.json";
import MunehisaIwai from "./confidants/Munehisa_Iwai.json";
import RyujiSakamoto from "./confidants/Ryuji_Sakamoto.json";
import SadayoKawakami from "./confidants/Sadayo_Kawakami.json";
import ShinyaOda from "./confidants/Shinya_Oda.json";
import SojiroSakura from "./confidants/Sojiro_Sakura.json";
import TaeTakemi from "./confidants/Tae_Takemi.json";
import TakutoMaruki from "./confidants/Takuto_Maruki.json";
import ToranosukeYoshida from "./confidants/Toranosuke_Yoshida.json";
import YusukeKitagawa from "./confidants/Yusuke_Kitagawa.json";
import YuukiMishima from "./confidants/Yuuki_Mishima.json";
import Morgana from "./confidants/Morgana.json";
import NegotiationData from "./negotiation.json";
import OutingData from "./outings.json";

const confidantFiles = [
   { name: "Ann Takamaki", shortName: "Ann", arcana: "Lovers", data: AnnTakamaki as RawConfidantRank[] },
   { name: "Chihaya Mifune", shortName: "Chihaya", arcana: "Fortune", data: ChihayaMifune as RawConfidantRank[] },
   { name: "Futaba Sakura", shortName: "Futaba", arcana: "Hermit", data: FutabaSakura as RawConfidantRank[] },
   { name: "Goro Akechi", shortName: "Akechi", arcana: "Justice", data: GoroAkechi as RawConfidantRank[] },
   { name: "Haru Okumura", shortName: "Haru", arcana: "Empress", data: HaruOkumura as RawConfidantRank[] },
   { name: "Hifumi Togo", shortName: "Hifumi", arcana: "Star", data: HifumiTogo as RawConfidantRank[] },
   { name: "Ichiko Ohya", shortName: "Ohya", arcana: "Devil", data: IchikoOhya as RawConfidantRank[] },
   { name: "Kasumi Yoshizawa", shortName: "Kasumi", arcana: "Faith", data: KasumiYoshizawa as RawConfidantRank[] },
   { name: "Makoto Niijima", shortName: "Makoto", arcana: "Priestess", data: MakotoNiijima as RawConfidantRank[] },
   { name: "Morgana", shortName: "Morgana", arcana: "Magician", data: Morgana as RawConfidantRank[] },
   { name: "Munehisa Iwai", shortName: "Iwai", arcana: "Hanged Man", data: MunehisaIwai as RawConfidantRank[] },
   { name: "Ryuji Sakamoto", shortName: "Ryuji", arcana: "Chariot", data: RyujiSakamoto as RawConfidantRank[] },
   { name: "Sadayo Kawakami", shortName: "Kawakami", arcana: "Temperance", data: SadayoKawakami as RawConfidantRank[] },
   { name: "Shinya Oda", shortName: "Shinya", arcana: "Tower", data: ShinyaOda as RawConfidantRank[] },
   { name: "Sojiro Sakura", shortName: "Sojiro", arcana: "Hierophant", data: SojiroSakura as RawConfidantRank[] },
   { name: "Tae Takemi", shortName: "Takemi", arcana: "Death", data: TaeTakemi as RawConfidantRank[] },
   { name: "Takuto Maruki", shortName: "Maruki", arcana: "Councillor", data: TakutoMaruki as RawConfidantRank[] },
   { name: "Toranosuke Yoshida", shortName: "Yoshida", arcana: "Sun", data: ToranosukeYoshida as RawConfidantRank[] },
   { name: "Yusuke Kitagawa", shortName: "Yusuke", arcana: "Emperor", data: YusukeKitagawa as RawConfidantRank[] },
   { name: "Yuuki Mishima", shortName: "Mishima", arcana: "Moon", data: YuukiMishima as RawConfidantRank[] },
];

export const loadData = (): { confidants: Confidant[]; negotiations: Negotiation[]; outings: Outing[] } => {
   const confidants = confidantFiles.map((confidant, index) => ({
      id: (index + 1).toString(),
      name: confidant.name,
      shortName: confidant.shortName,
      arcana: confidant.arcana,
      ranks: confidant.data,
   }));

   // JSON imports widen the `unconfirmed` string literals to string[], so the
   // personality keys need re-narrowing on the way in.
   const negotiations = (NegotiationData as RawNegotiation[]).map((negotiation, index) => ({
      ...negotiation,
      id: (index + 1).toString(),
   }));

   // Same widening problem for `kind`, which is a literal union.
   const outings = OutingData as unknown as Outing[];

   return { confidants, negotiations, outings };
};
