import type { ComponentType } from "react";
import AdminCalendario from "./shows/admin-calendario";
import AdminCampanas from "./shows/admin-campanas";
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
    story: "La marca define producto, plazas, fechas y meta en un solo formulario. La solicitud entra al instante en el tablero del equipo.",
    Demo: Solicitud,
  },
  {
    id: "propuesta",
    screen: "2 · Propuesta",
    side: "Equipo",
    story: "El equipo cotiza cada concepto. Subtotal, margen e IVA se calculan automáticamente, sin hojas de cálculo.",
    Demo: Propuesta,
  },
  {
    id: "anticipo",
    screen: "3 · Aceptación y anticipo",
    side: "Cliente",
    story: "La marca aprueba la cotización y paga el 50% de anticipo en línea. La campaña pasa a planeación de inmediato.",
    Demo: Anticipo,
  },
  {
    id: "plan",
    screen: "4 · Plan",
    side: "Equipo",
    story: "Cada plaza tiene un responsable asignado. El plan solo se confirma cuando todas están cubiertas.",
    Demo: Plan,
  },
  {
    id: "en-plaza",
    screen: "5 · En plaza",
    side: "Equipo",
    story: "El promotor registra cada degustación y sube fotos desde su móvil. Los datos llegan a la marca en segundos.",
    Demo: EnPlaza,
  },
  {
    id: "en-vivo",
    screen: "6 · En vivo",
    side: "Cliente",
    story: "La marca sigue el avance por plaza en tiempo real, con fotos de evidencia.",
    Demo: EnVivo,
  },
  {
    id: "cobro",
    screen: "7 · Cierre y cobro",
    side: "Equipo",
    story: "Al cerrar la campaña, el equipo envía el reporte de resultados y la factura del saldo.",
    Demo: Cobro,
  },
  {
    id: "reporte",
    screen: "8 · Reporte y pago final",
    side: "Cliente",
    story: "La marca revisa resultados por plaza contra la meta, con toda la evidencia, y liquida el saldo en línea.",
    Demo: Reporte,
  },
];

/** One of the product's panels (who signs in and what they see), with its screens as stageshows. */
export type Panel = { id: string; name: string; story: string; shows: Show[] };

/**
 * The product's panels, for the Paneles tab. The admin panel is the office's web app; the worker's panel ("panel de
 * usuario", the phone app) goes after it once its Paper screens are drawn. A show's `screen` numbers it in its panel.
 */
export const PANELS: Panel[] = [
  {
    id: "admin",
    name: "Panel admin",
    story: "La oficina de Marketing United: Campañas, Calendario, Equipo y Cobros en una sola app web.",
    shows: [
      {
        id: "admin-campanas",
        screen: "1 · Campañas",
        side: "Equipo",
        story: "Todas las campañas con su paso del recorrido. Una solicitud nueva entra arriba y cada campaña abre su ficha con las degustaciones del día por plaza.",
        Demo: AdminCampanas,
      },
      {
        id: "admin-calendario",
        screen: "2 · Calendario",
        side: "Equipo",
        story: "El mes con cada campaña en sus días. El día abierto lista sus plazas y responsables, y la plaza que falta se asigna ahí mismo.",
        Demo: AdminCalendario,
      },
    ],
  },
];

/** Every stageshow on the site, journey and panels: for the solo pages. */
export const ALL_SHOWS: Show[] = [...SHOWS, ...PANELS.flatMap((p) => p.shows)];
