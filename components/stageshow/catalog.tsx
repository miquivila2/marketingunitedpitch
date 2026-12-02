import type { ComponentType } from "react";
import Anticipo from "./shows/anticipo";
import Cobro from "./shows/cobro";
import EnPlaza from "./shows/en-plaza";
import EnVivo from "./shows/en-vivo";
import Plan from "./shows/plan";
import Propuesta from "./shows/propuesta";
import Reporte from "./shows/reporte";
import Solicitud from "./shows/solicitud";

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
    id: "solicitud",
    screen: "1 · Solicitud",
    side: "Cliente",
    story: "La marca pide la activación en un formulario y la solicitud llega al momento a la lista del equipo.",
    Demo: Solicitud,
  },
  {
    id: "propuesta",
    screen: "2 · Armar propuesta",
    side: "Equipo",
    story: "El equipo pone precio a cada línea; el total, la ganancia y el precio con IVA se calculan solos.",
    Demo: Propuesta,
  },
  {
    id: "anticipo",
    screen: "3 · Aceptar y anticipo",
    side: "Cliente",
    story: "La marca acepta la propuesta pagando el 50% de anticipo, y la campaña pasa al plan.",
    Demo: Anticipo,
  },
  {
    id: "plan",
    screen: "4 · Plan",
    side: "Equipo",
    story: "El equipo asigna un responsable a cada plaza y confirma el plan cuando están las cuatro.",
    Demo: Plan,
  },
  {
    id: "en-plaza",
    screen: "5 · En plaza",
    side: "Equipo",
    story: "El promotor suma degustaciones y toma una foto; la marca lo ve al momento en «En vivo».",
    Demo: EnPlaza,
  },
  {
    id: "en-vivo",
    screen: "6 · En vivo",
    side: "Cliente",
    story: "La marca sigue el día sin preguntar a nadie: los números de cada plaza suben y llegan las fotos.",
    Demo: EnVivo,
  },
  {
    id: "cobro",
    screen: "7 · Cierre y cobro",
    side: "Equipo",
    story: "Con la meta superada, el equipo envía el reporte y la factura del resto.",
    Demo: Cobro,
  },
  {
    id: "reporte",
    screen: "8 · Reporte y pago final",
    side: "Cliente",
    story: "La marca ve el resultado y las fotos, y paga lo que queda.",
    Demo: Reporte,
  },
];
