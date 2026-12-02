import type { ComponentType } from "react";
import AdminCalendario from "./shows/admin-calendario";
import AdminCampanas from "./shows/admin-campanas";
import AdminCobros from "./shows/admin-cobros";
import AdminEquipo from "./shows/admin-equipo";
import Anticipo from "./shows/anticipo";
import Cobro from "./shows/cobro";
import EnPlaza from "./shows/en-plaza";
import EnVivo from "./shows/en-vivo";
import Plan from "./shows/plan";
import Propuesta from "./shows/propuesta";
import Reporte from "./shows/reporte";
import Solicitud from "./shows/solicitud";
import TrabajadorTurnos from "./shows/trabajador-turnos";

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

/** One of a panel's tabs or screens, as a stop on its intro: what it answers, and the show that animates it. */
export type PanelStop = { name: string; line: string; show: string };

/**
 * One of the product's panels: who signs in, on what device, and what they see. Its intro lists the tabs or screens
 * as stops; under it go its shows. A show's `screen` numbers it in its panel.
 */
export type Panel = {
  id: string;
  name: string;
  device: "web" | "mobile";
  /** The pill beside the name: where and on what it is used. */
  where: string;
  /** Who uses it, in one line. */
  who: string;
  /** What the stops are, as the row's label: the tabs of a web app, the screens of a phone app in order. */
  stopsAre: string;
  stops: PanelStop[];
  shows: Show[];
};

// The worker's third screen is the journey's step 5: the same show, numbered in its panel.
const enPlaza = SHOWS.find((s) => s.id === "en-plaza")!;

/** The product's two panels, for the Paneles tab: the office's web app, then the phone app the people in plaza use. */
export const PANELS: Panel[] = [
  {
    id: "admin",
    name: "Panel admin",
    device: "web",
    where: "Web · oficina",
    who: "La oficina de Marketing United, en la computadora. Ve todas las campañas, la gente y el dinero.",
    stopsAre: "Sus cuatro pestañas",
    stops: [
      { name: "Campañas", line: "¿En qué paso va cada campaña y cuántas degustaciones lleva hoy?", show: "admin-campanas" },
      { name: "Calendario", line: "¿Qué pasa cada día del mes y qué plaza no tiene responsable?", show: "admin-calendario" },
      { name: "Equipo", line: "¿Quién trabaja qué día, en qué plaza, y quién está libre?", show: "admin-equipo" },
      { name: "Cobros", line: "¿Qué se cobró, qué falta por cobrar y cuánto se gana?", show: "admin-cobros" },
    ],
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
      {
        id: "admin-equipo",
        screen: "3 · Equipo",
        side: "Equipo",
        story: "La semana de cada persona, con su rol. A Carla se le asigna Angelópolis el fin de semana, y su ficha muestra su teléfono y que es Trabajador: solo entra a la app de plaza.",
        Demo: AdminEquipo,
      },
      {
        id: "admin-cobros",
        screen: "4 · Cobros",
        side: "Equipo",
        story: "Lo cobrado y lo pendiente de todas las campañas. Se le recuerda el pago a Motos Brío; cuando paga en línea, su cobro pasa a Pagado y los totales se actualizan solos.",
        Demo: AdminCobros,
      },
    ],
  },
  {
    id: "trabajador",
    name: "App del trabajador",
    device: "mobile",
    where: "Móvil · en plaza",
    who: "La gente en plaza, solo en el móvil. Ve únicamente sus turnos: nunca cobros, montos ni márgenes.",
    stopsAre: "Sus tres pantallas, en orden",
    stops: [
      { name: "Mis turnos", line: "Sus próximas activaciones: día, plaza y horario.", show: "trabajador-turnos" },
      { name: "Turno del día", line: "El detalle del turno y el botón para empezarlo.", show: "trabajador-turnos" },
      { name: "En plaza", line: "Cuenta degustaciones y toma fotos; la marca las ve al momento.", show: "en-plaza" },
    ],
    shows: [
      {
        id: "trabajador-turnos",
        screen: "1 · Mis turnos",
        side: "Equipo",
        story: "Mariana ve solo sus turnos. Toca el sábado, ve plaza, horario y equipo, y con «Empezar turno» llega a la pantalla de plaza.",
        Demo: TrabajadorTurnos,
      },
      {
        ...enPlaza,
        screen: "2 · En plaza",
        story: "En plaza cuenta cada degustación y toma fotos desde el móvil. La marca lo ve en su página en segundos.",
      },
    ],
  },
];

/** Every stageshow on the site, journey and panels: for the solo pages. */
export const ALL_SHOWS: Show[] = [...SHOWS, ...PANELS.flatMap((p) => p.shows)];
