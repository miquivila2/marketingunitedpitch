"use client";

import { Button, Icon, Meter, Roll, Spinner, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, n, photo } from "./page";
import "../look.css";
import "./reporte.css";

/**
 * 8 · Reporte y pago final (Cliente). Renata opens the report: 10,050 tastings in four cities, 105% of the goal, and
 * the photos. She pays what is left, and the page says it is paid.
 * Buildable as is: the report page reads the campaign's data, and "Pagar" is a card payment with a payment provider.
 * The numbers are the Paper's "Cliente 4" board. Reset: the page fades as a page reopening does.
 */

const CITIES = [
  ["CDMX", 3420, "cdmx"],
  ["Guadalajara", 2610, "guadalajara"],
  ["Monterrey", 2380, "monterrey"],
  ["Puebla", 1640, "puebla"],
] as const;
const DONE = 10050;
const GOAL = 9600;
const REST = { x: 300, y: 300 };

type S = { paid: "no" | "paying" | "yes"; out: boolean };
const initial: S = { paid: "no", out: false };
const poster: S = { paid: "yes", out: false };

async function script(a: Act<S>) {
  await a.wait(1600);
  a.mark("pay");
  await a.click("pay");
  a.put({ paid: "paying" });
  await a.wait(1100);
  a.put({ paid: "yes" });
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

export default function Reporte() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 560 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 330 } } }}
      className="mu-show re"
    >
      {(s) => (
        <MuPage step="Reporte" stepPhoto="cierre-vasos" who="Renata Solís" client out={s.out}>
          <div className="re-left">
            <h2 className="mu-h1">{n(DONE)} degustaciones en 4 ciudades</h2>
            <span className="re-goal">
              <span className="mu-muted">Meta {n(GOAL)}</span>
              <span>{Math.round((DONE / GOAL) * 100)}%</span>
            </span>
            <Meter value={1} tone="ink" className="re-meter" />
            {CITIES.map(([city, count, pic]) => (
              <div key={city} className="mu-row re-city">
                <span className="re-city__name">
                  <span className="re-city__photo" style={photo(pic)} />
                  {city}
                </span>
                <span className="mu-num">{n(count)}</span>
              </div>
            ))}
            <div className="re-pay">
              <span className="mu-muted">
                <Roll>{s.paid === "yes" ? "Pago completo" : "Resto por pagar"}</Roll> $278,400
              </span>
              <Button
                variant={s.paid === "yes" ? "secondary" : "primary"}
                size="large"
                className="mu-cta"
                data-target="pay"
                icon={s.paid === "yes" ? <Icon name="check" size={14} /> : s.paid === "paying" ? <Spinner size={13} /> : undefined}
              >
                {s.paid === "yes" ? "Pagado" : s.paid === "paying" ? "Pagando" : "Pagar"}
              </Button>
            </div>
          </div>

          <div className="re-photos">
            <span className="re-photo re-photo--a mu-photo" style={photo("cierre-vasos")}>
              <span className="re-count">96 fotos</span>
            </span>
            <span className="re-photo mu-photo" style={photo("persona-vaso")} />
            <span className="re-photo mu-photo" style={photo("vaso-verde")} />
            <span className="re-photo mu-photo" style={photo("barra")} />
            <span className="re-photo mu-photo" style={photo("mano-vaso")} />
          </div>
        </MuPage>
      )}
    </Stage>
  );
}
