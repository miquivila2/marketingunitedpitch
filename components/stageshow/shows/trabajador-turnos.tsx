"use client";

import type { CSSProperties, ReactNode } from "react";
import { Phone, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { photo } from "./page";
import "../look.css";
import "./trabajador-turnos.css";

/**
 * App del trabajador · Mis turnos. Mariana López's phone app, its three screens in a row as the Paper board lays them
 * out ("Panel trabajador"): Mis turnos, Turno del día, En plaza. She taps Saturday the 6th and the row slides to that
 * shift (campaign, plaza, hours, team); she taps "Empezar turno" and it slides on to En plaza, the counter she uses all
 * day. Only her own shifts: no amounts, no other people's plazas.
 * The data is the Paper's "Trabajador 1 Mis turnos", "Trabajador 2 Turno del día" and "Trabajador 3 En plaza".
 * Buildable as is: a list of the shifts assigned to the person signed in, a page per shift, a button that saves the start.
 * Reset: the phones fade as a page reopening does, back on the first screen.
 */

const SHIFTS = [
  { id: "sab", day: "SÁB", num: "6", name: "Lumbre Frío", place: "Alameda Central · CDMX", time: "10:00 – 18:00" },
  { id: "dom", day: "DOM", num: "7", name: "Lumbre Frío", place: "Alameda Central · CDMX", time: "10:00 – 18:00" },
  { id: "vuelo", day: "SÁB", num: "20", name: "Tenis Vuelo", place: "Plaza por confirmar", time: "Sin confirmar", open: true },
];
const FACTS = [
  ["Campaña", "Lumbre Frío"],
  ["Plaza", "Alameda Central, CDMX"],
  ["Horario", "10:00 – 18:00"],
  ["Equipo", "Tú y 4 personas"],
];
const REST = { wide: { x: 600, y: 300 }, compact: { x: 320, y: 560 } };
// Where the phone in use sits on each screen, and the distance between phones. Wide: the first phone a gutter from
// the left, the second centered, the third a gutter from the right, so the row never leaves an empty side. Compact:
// one phone, centered, the others off the sides.
const ROW = {
  wide: { width: 250, pitch: 320, at: [36, 235, 434] },
  compact: { width: 300, pitch: 340, at: [29, 29, 29] },
};

type S = { step: number; out: boolean };
const initial: S = { step: 0, out: false };
const poster: S = { step: 1, out: false };

async function script(a: Act<S>) {
  await a.wait(1000);
  a.mark("open");
  await a.click("sab");
  a.put({ step: 1 });
  await a.move(REST);
  await a.wait(1800);
  a.mark("start");
  await a.click("start");
  a.put({ step: 2 });
  a.mark("payoff");
  await a.move(REST);
  await a.wait(2600);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

function Screen({ at, step, row, children }: { at: number; step: number; row: (typeof ROW)["wide"]; children: ReactNode }) {
  return (
    <div className="tt-slot" data-on={at === step || undefined} style={{ "--x": `${row.at[step] + (at - step) * row.pitch}px` } as CSSProperties}>
      <Phone width={row.width} className="tt-phone">
        <div className="tt-app">{children}</div>
      </Phone>
    </div>
  );
}

export default function TrabajadorTurnos() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 500 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: REST, style: "touch" }}
      className="mu-show tt"
    >
      {(s, _rect, layout) => {
        const row = ROW[layout];
        return (
          <div className="tt-row" data-out={s.out || undefined}>
            {/* ---- 1 · Mis turnos ---- */}
            <Screen at={0} step={s.step} row={row}>
              <div className="tt-head">
                <span className="tt-title">Mis turnos</span>
                <span className="tt-who">
                  Mariana López <span className="tt-tag">Trabajador</span>
                </span>
              </div>
              <span className="tt-lede">Tus próximas activaciones. Toca una para ver el detalle.</span>
              {SHIFTS.map((t) => (
                <div key={t.id} className="tt-shift" data-kind={t.id === "sab" ? "next" : t.open ? "open" : undefined} data-target={t.id === "sab" ? "sab" : undefined}>
                  <span className="tt-date">
                    <span className="tt-date__small">{t.day}</span>
                    <span className="tt-date__num">{t.num}</span>
                    <span className="tt-date__small">MAR</span>
                  </span>
                  <span className="tt-shift__text">
                    <span className="tt-shift__name">{t.name}</span>
                    <span className="tt-muted">{t.place}</span>
                    <span className="tt-muted">{t.time}</span>
                  </span>
                </div>
              ))}
              <span className="tt-done">HECHOS</span>
              <span className="tt-done__row tt-muted">
                <span>Sáb 27 feb · Motos Brío</span>
                <span>640 degustaciones</span>
              </span>
            </Screen>

            {/* ---- 2 · Turno del día ---- */}
            <Screen at={1} step={s.step} row={row}>
              <span className="tt-back tt-muted">‹ Mis turnos</span>
              <span className="tt-title">Sábado 6 de marzo</span>
              <div className="tt-photo" style={photo("brindis")} />
              <div className="tt-facts">
                {FACTS.map(([k, v]) => (
                  <span key={k} className="tt-fact">
                    <span className="tt-muted">{k}</span>
                    <strong>{v}</strong>
                  </span>
                ))}
              </div>
              <span className="tt-cta" data-target="start">
                Empezar turno
              </span>
            </Screen>

            {/* ---- 3 · En plaza ---- */}
            <Screen at={2} step={s.step} row={row}>
              <div className="tt-head">
                <span className="tt-title">Alameda Central</span>
                <span className="tt-who">Mariana López</span>
              </div>
              <div className="tt-photo tt-photo--tall" style={photo("brindis")}>
                <span className="tt-shoot">Tomar foto</span>
              </div>
              <div className="tt-counter">
                <span className="tt-round" aria-hidden>
                  −
                </span>
                <span className="tt-count">
                  1,780
                  <span className="tt-muted">degustaciones hoy</span>
                </span>
                <span className="tt-round" aria-hidden>
                  +
                </span>
              </div>
              <span className="tt-cta">Terminar día</span>
            </Screen>
          </div>
        );
      }}
    </Stage>
  );
}
