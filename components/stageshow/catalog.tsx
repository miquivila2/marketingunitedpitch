import type { ComponentType } from "react";
import EnPlaza from "./shows/en-plaza";

export type Show = {
  id: string;
  /** The journey step it animates, as on the Paper board "0 Recorrido": number and name. */
  screen: string;
  /** Whose screen it is: the brand that hires the activation, or the Marketing United team. */
  side: "Cliente" | "Equipo";
  /** What happens, in one sentence. */
  story: string;
  /** Design width over height at desktop width, when it is not the usual 720 × 440. */
  ratio?: number;
  Demo: ComponentType;
};

/** Every stageshow, in the order of the campaign journey. */
export const SHOWS: Show[] = [
  {
    id: "en-plaza",
    screen: "5 · En plaza",
    side: "Equipo",
    story: "El promotor suma degustaciones y toma una foto; la marca lo ve al momento en «En vivo».",
    Demo: EnPlaza,
  },
];
