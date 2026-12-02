"use client";

import type { CSSProperties } from "react";
import { Button, Icon, Popover, Roll, Segmented, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { AdminPage, photo } from "./page";
import "../look.css";
import "./admin-equipo.css";

/**
 * Panel admin · Equipo. The week of 1 to 7 March, one row per person with their role tag and their shifts. Carla Núñez
 * has nothing on the weekend: Valeria presses "+ Asignar" on her Saturday and Sunday and picks Banca Nube ·
 * Angelópolis (the plaza that had no lead); the bar lands and "en plaza este fin de semana" rolls 16 → 17, "libres"
 * 8 → 7. Then she opens Carla's card: her phone, WhatsApp, and her role, Trabajador (she only gets the phone app).
 * The data is the Paper's "Admin 3 Equipo" and "Admin 3b Equipo · Persona" boards.
 * Buildable as is: a week grid that reads each person's shifts, a select of open plazas, a role on each person.
 * Reset: the page fades as a page reopening does.
 */

const DAYS = ["Lun 1", "Mar 2", "Mié 3", "Jue 4", "Vie 5", "Sáb 6", "Dom 7"];
// Each bar's first day (0 is Monday) and how many days it spans.
type Shift = { from: number; span: number; label: string; meta?: string; kind?: "soft" | "off" };
const PEOPLE: { name: string; ini: string; role: string; shifts: Shift[] }[] = [
  {
    name: "Mariana López",
    ini: "ML",
    role: "Responsable · CDMX",
    shifts: [
      { from: 4, span: 1, label: "Montaje", kind: "soft" },
      { from: 5, span: 2, label: "Lumbre Frío", meta: "Alameda Central" },
    ],
  },
  {
    name: "Lucía Pérez",
    ini: "LP",
    role: "Promotora · CDMX",
    shifts: [{ from: 5, span: 2, label: "Lumbre Frío", meta: "Alameda Central" }],
  },
  {
    name: "Óscar Ruiz",
    ini: "OR",
    role: "Responsable · Guadalajara",
    shifts: [
      { from: 4, span: 1, label: "Montaje", kind: "soft" },
      { from: 5, span: 2, label: "Lumbre Frío", meta: "Av. Chapultepec" },
    ],
  },
  {
    name: "Paola Garza",
    ini: "PG",
    role: "Responsable · Monterrey",
    shifts: [
      { from: 4, span: 1, label: "Montaje", kind: "soft" },
      { from: 5, span: 2, label: "Lumbre Frío", meta: "Parque Fundidora" },
    ],
  },
  {
    name: "Iván Torres",
    ini: "IT",
    role: "Responsable · Puebla",
    shifts: [
      { from: 4, span: 1, label: "Montaje", kind: "soft" },
      { from: 5, span: 2, label: "Lumbre Frío", meta: "Zócalo" },
    ],
  },
];
// Under Carla, the last row, which the stage's bottom edge cuts.
const ANDRES = { name: "Andrés Gil", ini: "AG", role: "Promotor · CDMX", shifts: [{ from: 0, span: 2, label: "No disponible", kind: "off" }] as Shift[] };
const REST = { x: 470, y: 215 };

type S = { pick: boolean; assigned: boolean; card: boolean; out: boolean };
const initial: S = { pick: false, assigned: false, card: false, out: false };
const poster: S = { ...initial, assigned: true, card: true };

async function script(a: Act<S>) {
  await a.wait(1000);
  a.mark("assign");
  await a.click("asignar");
  a.put({ pick: true });
  await a.wait(700);
  await a.click("angelopolis");
  a.put({ pick: false });
  await a.wait(150);
  a.put({ assigned: true });
  await a.wait(1300);
  a.mark("card");
  await a.click("carla");
  a.put({ card: true });
  a.mark("payoff");
  await a.move(REST);
  await a.wait(2800);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

function Bar({ shift }: { shift: Shift }) {
  return (
    <span className="eq-bar" data-kind={shift.kind} data-from={shift.from} style={{ "--from": shift.from, "--span": shift.span } as CSSProperties}>
      {shift.label}
      {shift.meta ? <span className="eq-bar__meta">{shift.meta}</span> : null}
    </span>
  );
}

function Person({ p }: { p: (typeof PEOPLE)[number] }) {
  return (
    <div className="eq-row">
      <span className="eq-person">
        <span className="eq-ini">{p.ini}</span>
        <span className="eq-who">
          <span className="eq-name">
            {p.name} <span className="eq-tag">Trabajador</span>
          </span>
          <span className="mu-muted">{p.role}</span>
        </span>
      </span>
      {DAYS.map((d, i) => (
        <span key={d} className="eq-cell" data-day={i} />
      ))}
      {p.shifts.map((sh) => (
        <Bar key={sh.label} shift={sh} />
      ))}
    </div>
  );
}

export default function AdminEquipo() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 490 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 130 } } }}
      className="mu-show eq"
    >
      {(s) => (
        <AdminPage tab="Equipo" out={s.out}>
          <div className="eq-title">
            <h2 className="mu-h1">Equipo</h2>
            <span className="ad-stats">
              <span className="ad-stat">
                <span className="ad-stat__num">24</span>
                personas
              </span>
              <span className="ad-stat">
                <span className="ad-stat__num">
                  <Roll delay={400}>{s.assigned ? "17" : "16"}</Roll>
                </span>
                en plaza este fin de semana
              </span>
              <span className="ad-stat">
                <span className="ad-stat__num">
                  <Roll delay={400}>{s.assigned ? "7" : "8"}</Roll>
                </span>
                libres
              </span>
            </span>
          </div>

          <div className="eq-table mu-card">
            <div className="eq-row eq-row--head">
              <span className="eq-person mu-muted">Persona</span>
              {DAYS.map((d, i) => (
                <span key={d} className="eq-cell eq-day" data-day={i} data-weekend={i > 4 || undefined}>
                  {d}
                </span>
              ))}
            </div>
            {PEOPLE.map((p) => (
              <Person key={p.name} p={p} />
            ))}

            {/* Carla: the person the story is about, on the last row. */}
            <div className="eq-row eq-row--carla" data-raised={s.pick || s.card || undefined}>
              <span className="eq-person" data-target="carla" data-cursor="pointer">
                <span className="eq-ini eq-ini--on">CN</span>
                <span className="eq-who">
                  <span className="eq-name">
                    Carla Núñez <span className="eq-tag">Trabajador</span>
                  </span>
                  <span className="mu-muted">Responsable · Puebla</span>
                </span>
              </span>
              {DAYS.map((d, i) => (
                <span key={d} className="eq-cell" data-day={i} />
              ))}
              {/* The button and the bar share one place: one fades out as the other lands. */}
              <span className="eq-assign" data-target="asignar" data-cursor="pointer" data-on={!s.assigned || undefined} style={{ "--from": 5, "--span": 2 } as CSSProperties}>
                <Icon name="plus" size={12} />
                Asignar
              </span>
              <span className="eq-land" data-on={s.assigned || undefined}>
                <Bar shift={{ from: 5, span: 2, label: "Banca Nube", meta: "Angelópolis" }} />
              </span>

              <Popover show={s.pick} origin="bottom right" className="eq-pick">
                <span className="eq-pick__label mu-muted">Asignar a Carla Núñez</span>
                <span className="eq-option" data-target="angelopolis" data-cursor="pointer">
                  <span className="eq-option__photo mu-photo" style={photo("barra")} />
                  <span className="eq-who">
                    <span className="eq-option__name">Banca Nube · Angelópolis</span>
                    <span className="mu-muted">Falta responsable · sáb 6 y dom 7</span>
                  </span>
                </span>
              </Popover>

              <Popover show={s.card} origin="bottom left" className="eq-card">
                <span className="eq-card__head">
                  <span className="eq-ini eq-ini--on">CN</span>
                  <span className="eq-who">
                    <span className="eq-option__name">Carla Núñez</span>
                    <span className="mu-muted">Responsable · Puebla</span>
                  </span>
                </span>
                <span className="eq-phone">
                  <span className="mu-num">+52 222 418 9031</span>
                  <Button size="small" className="eq-wa">
                    WhatsApp
                  </Button>
                </span>
                <span className="eq-card__label mu-muted">Rol</span>
                <Segmented className="eq-role" items={["Admin", "Trabajador"]} value={1} />
                <span className="eq-card__note mu-muted">Solo entra a la app de plaza: sus turnos, degustaciones y fotos.</span>
              </Popover>
            </div>
            <Person p={ANDRES} />
          </div>
        </AdminPage>
      )}
    </Stage>
  );
}
