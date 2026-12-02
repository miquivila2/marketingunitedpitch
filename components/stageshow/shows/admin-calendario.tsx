"use client";

import type { CSSProperties } from "react";
import { Bar, Menu, Popover, Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { AdminPage } from "./page";
import "../look.css";
import "./admin-calendario.css";

/**
 * Panel admin · Calendario. March on one grid, each campaign a bar on its days (dashed: not confirmed yet). Saturday 6
 * is open in the side card: every plaza with its lead, and Banca Nube's Angelópolis without one. Banca Nube is listed
 * first (the Paper lists Lumbre Frío first) so the plaza the story is about stays in the frame. Valeria picks Carla Núñez for it; the bar
 * stops saying "falta 1" and the count of plazas without a lead goes to 0.
 * The data is the Paper's "Admin 5 Calendario" board; Carla Núñez (Responsable · Puebla) is from "Admin 3 Equipo".
 * Buildable as is: a month grid that reads the campaigns' dates, and a select of people on each plaza.
 * Reset: the page fades as a page reopening does.
 */

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
// March 2027 starts on a Monday: five weeks, the last one running into April.
const WEEKS = Array.from({ length: 5 }, (_, w) => Array.from({ length: 7 }, (_, d) => w * 7 + d + 1));
const LUMBRE = [
  ["Alameda Central", "Mariana López"],
  ["Av. Chapultepec", "Óscar Ruiz"],
  ["Parque Fundidora", "Paola Garza"],
  ["Zócalo", "Iván Torres"],
];
const BANCA = [
  ["Plaza Satélite", "Tomás Vega"],
  ["Andares", "Diana Ríos"],
];
const REST = { x: 470, y: 150 };

type S = { menu: boolean; assigned: boolean; out: boolean };
const initial: S = { menu: false, assigned: false, out: false };
const poster: S = { ...initial, assigned: true };

async function script(a: Act<S>) {
  await a.wait(1000);
  a.mark("assign");
  await a.click("assign");
  a.put({ menu: true });
  await a.wait(600);
  await a.click("carla");
  a.put({ menu: false, assigned: true });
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

export default function AdminCalendario() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 660 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 150 } } }}
      className="mu-show cl"
    >
      {(s) => (
        <AdminPage tab="Calendario" out={s.out}>
          <div className="cl-title">
            <h2 className="mu-h1">Calendario</h2>
            <span className="ad-stats">
              <span className="ad-stat">
                <span className="ad-stat__num">7</span>
                plazas este fin de semana
              </span>
              <span className="ad-stat">
                <span className="ad-stat__num">
                  <Roll delay={500}>{s.assigned ? "0" : "1"}</Roll>
                </span>
                <Roll delay={500}>{s.assigned ? "plazas sin responsable" : "plaza sin responsable"}</Roll>
              </span>
            </span>
          </div>

          <div className="cl-main">
            <div className="cl-month mu-card">
              <div className="cl-week cl-week--head">
                {DAYS.map((d, i) => (
                  <span key={d} className="cl-dayname" data-weekend={i > 4 || undefined}>
                    {d}
                  </span>
                ))}
              </div>
              {WEEKS.map((week, w) => (
                <div key={w} className="cl-week">
                  {week.map((day, i) => (
                    <span key={day} className="cl-cell" data-weekend={i > 4 || undefined} data-later={day > 31 || undefined}>
                      <span className="cl-num" data-today={day === 6 || undefined}>
                        {day > 31 ? day - 31 : day}
                      </span>
                    </span>
                  ))}
                  {w === 0 ? (
                    <>
                      <span className="cl-bar cl-bar--soft" style={{ "--from": 4, "--span": 1, "--lane": 0 } as CSSProperties}>
                        Montaje
                      </span>
                      <span className="cl-bar" style={{ "--from": 5, "--span": 2, "--lane": 0 } as CSSProperties}>
                        Lumbre Frío <span className="cl-bar__meta">4 plazas</span>
                      </span>
                      <span className="cl-bar" style={{ "--from": 5, "--span": 2, "--lane": 1 } as CSSProperties}>
                        Banca Nube{" "}
                        <span className="cl-bar__meta">
                          <Roll delay={250}>{s.assigned ? "3 plazas" : "falta 1"}</Roll>
                        </span>
                      </span>
                    </>
                  ) : null}
                  {w === 1 ? (
                    <span className="cl-bar cl-bar--soft" style={{ "--from": 0, "--span": 2, "--lane": 0 } as CSSProperties}>
                      Reporte <span className="cl-bar__meta">Lumbre Frío</span>
                    </span>
                  ) : null}
                  {w === 2 ? (
                    <span className="cl-bar cl-bar--dashed" style={{ "--from": 5, "--span": 2, "--lane": 0 } as CSSProperties}>
                      Tenis Vuelo
                    </span>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="cl-day mu-card">
              <span className="cl-day__title">Sábado 6 de marzo</span>
              <span className="mu-muted">2 campañas · 7 plazas</span>
              <span className="cl-group">Banca Nube</span>
              {BANCA.map(([plaza, lead]) => (
                <span key={plaza} className="cl-line">
                  <span>{plaza}</span>
                  <span className="mu-muted">{lead}</span>
                </span>
              ))}
              <span className="cl-line cl-line--open" data-raised={s.menu || undefined}>
                <span>Angelópolis</span>
                {/* The button and the name share one place: one fades out as the other comes in. */}
                <span className="cl-lead">
                  <span className="cl-assign" data-target="assign" data-cursor="pointer" data-on={!s.assigned || undefined}>
                    + Asignar responsable
                  </span>
                  <span className="cl-lead__name" data-on={s.assigned || undefined}>
                    Carla Núñez
                  </span>
                </span>
                <Popover show={s.menu} origin="bottom right" className="cl-menu">
                  <Menu
                    items={[
                      <span key="c" className="cl-option">
                        Carla Núñez <span className="mu-muted">Puebla</span>
                      </span>,
                      <Bar key="a" w={70} h={6} tone={2} />,
                      <Bar key="b" w={84} h={6} tone={2} />,
                    ]}
                    targets={["carla"]}
                  />
                </Popover>
              </span>
              <span className="cl-group">Lumbre Frío</span>
              {LUMBRE.map(([plaza, lead]) => (
                <span key={plaza} className="cl-line">
                  <span>{plaza}</span>
                  <span className="mu-muted">{lead}</span>
                </span>
              ))}
              <span className="cl-foot mu-muted">Montaje el viernes 5 · reporte el lunes 8</span>
            </div>
          </div>
        </AdminPage>
      )}
    </Stage>
  );
}
