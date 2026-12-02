"use client";

import { Badge, Button, Caret, Collapse, Icon, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, photo } from "./page";
import "../look.css";
import "./solicitud.css";

/**
 * 1 · Solicitud (Cliente → Equipo). Renata, at Café Lumbre, fills in what she wants to activate: she types the goal
 * and sends it. A moment later the request is the first row of the team's "Proyectos" list, marked "Nueva".
 * Buildable as is: a form that saves a row, and a list that reads it.
 * Reset: the page and the list fade as a page reopening does.
 */

const CITIES = ["CDMX", "Guadalajara", "Monterrey", "Puebla"];
const CITY_PHOTO: Record<string, string> = { CDMX: "cdmx", Guadalajara: "guadalajara", Monterrey: "monterrey", Puebla: "puebla" };
const REST = { x: 300, y: 408 };

type S = { meta: string; typing: boolean; sent: "no" | "sending" | "yes"; arrived: boolean; out: boolean };
const initial: S = { meta: "", typing: false, sent: "no", arrived: false, out: false };
const poster: S = { ...initial, meta: "9,600", sent: "yes", arrived: true };

async function script(a: Act<S>) {
  await a.wait(800);
  await a.click("meta");
  a.put({ typing: true });
  await a.type("meta", "9,600", { interval: 110 });
  await a.wait(300);
  a.put({ typing: false });
  a.mark("send");
  await a.click("send");
  a.put({ sent: "sending" });
  await a.wait(700);
  a.put({ sent: "yes" });
  // The team's list hears about it a beat later.
  await a.wait(600);
  a.put({ arrived: true });
  a.mark("payoff");
  await a.move(REST);
  await a.wait(2400);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

const LABEL = { no: "Enviar solicitud", sending: "Enviando…", yes: "Solicitud enviada" } as const;

export default function Solicitud() {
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
      cursor={{ at: { wide: REST, compact: { x: 300, y: 620 } } }}
      className="mu-show so"
    >
      {(s) => (
        <>
          <MuPage step="Solicitud" stepPhoto="vaso-palma" who="Renata Solís" client out={s.out}>
            <div className="so-form">
              <h2 className="mu-h1">¿Qué quieres activar?</h2>
              <label className="so-field">
                <span className="so-label">Producto</span>
                <span className="so-input">Lumbre Frío, café frío de Café Lumbre</span>
              </label>
              <div className="so-field">
                <span className="so-label">Ciudades</span>
                <span className="so-chips">
                  {CITIES.map((c) => (
                    <span key={c} className="so-chip">
                      <span className="so-chip__photo" style={photo(CITY_PHOTO[c])} />
                      {c}
                    </span>
                  ))}
                </span>
              </div>
              <div className="so-pair">
                <label className="so-field">
                  <span className="so-label">Fechas</span>
                  <span className="so-input">Sáb 6 y dom 7 de marzo</span>
                </label>
                <label className="so-field">
                  <span className="so-label">Meta</span>
                  <span className="so-input" data-target="meta" data-cursor="text" data-focus={s.typing || undefined}>
                    <span className="mu-num">{s.meta}</span>
                    {s.typing ? <Caret /> : null}
                    <span className="mu-muted">&nbsp;degustaciones</span>
                  </span>
                </label>
              </div>
              <Button
                variant="primary"
                size="large"
                className="mu-cta so-send"
                data-target="send"
                icon={s.sent === "yes" ? <Icon name="check" size={14} /> : undefined}
              >
                {LABEL[s.sent]}
              </Button>
            </div>
            <div className="so-photo mu-photo" style={photo("vaso-palma")} />
          </MuPage>

          <div className="so-team mu-card mu-satellite" data-out={s.out || undefined}>
            <div className="so-team__head">
              <span className="so-team__title">Proyectos</span>
              <span className="mu-muted">Valeria Ortiz · Equipo</span>
            </div>
            <Collapse open={s.arrived} reveal="drop">
              <div className="so-project so-project--new">
                <span className="so-project__photo" style={photo("vaso-palma")} />
                <span className="so-project__text">
                  <span className="so-project__name">Café Lumbre · Lumbre Frío</span>
                  <span className="so-project__sub">
                    <Badge tone="success">Nueva</Badge>
                    <span className="mu-muted">Solicitud recibida hoy</span>
                  </span>
                </span>
              </div>
            </Collapse>
            {[
              ["Tenis Vuelo", "En plaza", "persona-vaso"],
              ["Banca Nube", "Plan", "barra"],
              ["Motos Brío", "Cierre y cobro", "mano-vaso"],
            ].map(([name, step, pic]) => (
              <div key={name} className="so-project">
                <span className="so-project__photo" style={photo(pic)} />
                <span className="so-project__text">
                  <span className="so-project__name">{name}</span>
                  <span className="mu-muted">{step}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Stage>
  );
}
