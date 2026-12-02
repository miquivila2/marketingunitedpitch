"use client";

import { Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, n, photo } from "./page";
import "../look.css";
import "./en-vivo.css";

/**
 * 6 · En vivo (Cliente). Renata watches the activation on Saturday without asking anyone: each plaza's count ticks up
 * as the promoters log tastings, and a new photo from Alameda Central slides into the strip. No cursor: the page
 * updates by itself. Buildable as is: the page reads the counts and photos the field app saves (En plaza).
 * The starting numbers are the Paper's "Cliente 3" board. Reset: the page fades as a page reopening does.
 */

const BASE = { cdmx: 1780, gdl: 1350, mty: 1240, pue: 860 };
type City = keyof typeof BASE;
const PINS: { id: City; label: string; pic: string; x: number; y: number; pill: { x: number; y: number } }[] = [
  { id: "mty", label: "MTY", pic: "monterrey", x: 214, y: 127, pill: { x: 14, y: -34 } },
  { id: "gdl", label: "GDL", pic: "guadalajara", x: 180, y: 187, pill: { x: -92, y: 14 } },
  { id: "cdmx", label: "CDMX", pic: "cdmx", x: 228, y: 204, pill: { x: -70, y: 24 } },
  { id: "pue", label: "Puebla", pic: "puebla", x: 240, y: 207, pill: { x: 16, y: -12 } },
];
const STRIP = ["cierre-vasos", "persona-vaso", "mano-vaso"];

type S = Record<City, number> & { room: boolean; landed: boolean; out: boolean };
const initial: S = { cdmx: 0, gdl: 0, mty: 0, pue: 0, room: false, landed: false, out: false };
const poster: S = { cdmx: 3, gdl: 2, mty: 1, pue: 1, room: true, landed: true, out: false };

async function script(a: Act<S>) {
  await a.wait(900);
  a.put((s) => ({ cdmx: s.cdmx + 1 }));
  await a.wait(1000);
  a.put((s) => ({ gdl: s.gdl + 2 }));
  await a.wait(900);
  // A photo from Alameda Central: the strip makes room, then it arrives.
  a.mark("photo");
  a.put({ room: true });
  await a.wait(400);
  a.put((s) => ({ landed: true, cdmx: s.cdmx + 1 }));
  await a.wait(1200);
  a.put((s) => ({ mty: s.mty + 1 }));
  await a.wait(900);
  a.put((s) => ({ pue: s.pue + 1, cdmx: s.cdmx + 1 }));
  a.mark("payoff");
  await a.wait(2400);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

export default function EnVivo() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 600 }}
      initial={initial} poster={poster} script={script} theme={theme} className="mu-show ev">
      {(s) => {
        const count = (c: City) => BASE[c] + s[c];
        const total = (Object.keys(BASE) as City[]).reduce((sum, c) => sum + count(c), 0);
        return (
          <MuPage step="En vivo" stepPhoto="brindis" who="Renata Solís" client out={s.out}>
            <div className="ev-map">
              <span className="ev-land" />
              <span className="ev-total">
                <span className="ev-total__num mu-num mu-display-num">
                  <Roll>{n(total)}</Roll>
                </span>
                <span className="mu-muted">degustaciones hoy · actualizado hace segundos</span>
              </span>
              {PINS.map((p) => (
                <span key={p.id}>
                  <span className="ev-dot" style={{ left: p.x, top: p.y }} />
                  <span
                    className="ev-pill"
                    data-here={p.id === "cdmx" || undefined}
                    style={{ left: p.x + p.pill.x, top: p.y + p.pill.y }}
                  >
                    <span className="ev-pill__photo" style={photo(p.pic)} />
                    {p.label}{" "}
                    <span className="mu-num">
                      <Roll>{n(count(p.id))}</Roll>
                    </span>
                  </span>
                </span>
              ))}
            </div>

            <div className="ev-side">
              <h2 className="ev-title">
                Sábado 6 de marzo,
                <br />
                en vivo
              </h2>
              <span className="ev-place">CDMX, Alameda Central</span>
              <span className="ev-here">
                <span className="ev-here__num mu-num mu-display-num">
                  <Roll>{n(count("cdmx"))}</Roll>
                </span>
                <span className="mu-muted">degustaciones hoy</span>
              </span>
              <span className="ev-caption mu-muted">
                Mariana López y 4 personas · última foto <Roll>{s.landed ? "hace un momento" : "hace 2 min"}</Roll>
              </span>
              <div className="ev-strip">
                <div className="ev-strip__track" data-room={s.room || undefined}>
                  <span className="ev-shot ev-shot--new" data-on={s.landed || undefined} style={photo("brindis")} />
                  {STRIP.map((name) => (
                    <span key={name} className="ev-shot" style={photo(name)} />
                  ))}
                </div>
              </div>
            </div>
          </MuPage>
        );
      }}
    </Stage>
  );
}
