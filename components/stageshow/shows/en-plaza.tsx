"use client";

import { Bar, Fly, Phone, Roll, Stage, Window, type Act, type Rect } from "../kit";
import { useHostTheme } from "../use-host-theme";
import "../look.css";
import "./en-plaza.css";

/**
 * 5 · En plaza (Equipo). The promoter's phone at Alameda Central, and behind it the brand's "En vivo" page.
 * Two taps on + count two tastings, then "Tomar foto" takes a photo. Each one reaches the brand a beat later:
 * CDMX and the day's total roll up, and the photo flies into the brand's photo strip. That is the point of the step:
 * what the team does in the street, the client sees live.
 * Reset: both screens fade as a page reopening does, and the numbers go back behind it.
 */

// The Paper's "Cliente 3 · En vivo" numbers: Alameda Central is all of CDMX today, so the phone and the CDMX row agree.
const TOTAL = 5230;
const HERE = 1780;
const OTHERS = [
  ["Guadalajara", 1350],
  ["Monterrey", 1240],
  ["Puebla", 860],
] as const;
const STRIP = ["vaso-palma", "cierre-vasos", "persona-vaso", "mano-vaso"];
const REST = { x: 300, y: 400 };

type Flight = { from: Rect; to: Rect; go: boolean };
type S = { taps: number; seen: number; flash: boolean; shot: boolean; room: boolean; landed: boolean; fly: Flight | null; out: boolean };
const initial: S = { taps: 0, seen: 0, flash: false, shot: false, room: false, landed: false, fly: null, out: false };
const poster: S = { ...initial, taps: 2, seen: 2, room: true, landed: true };

const n = (v: number) => v.toLocaleString("en-US");
const photo = (name: string) => ({ backgroundImage: `url(/photos/${name}.jpg)` });

async function script(a: Act<S>) {
  await a.wait(900);
  for (let i = 1; i <= 2; i++) {
    a.mark(`tap-${i}`);
    await a.click("plus");
    a.put({ taps: i });
    // The brand's page hears about it a moment later.
    await a.wait(600);
    a.put({ seen: i });
    await a.wait(500);
  }
  a.mark("photo");
  await a.click("shoot");
  a.put({ flash: true });
  await a.wait(140);
  a.put({ flash: false, shot: true });
  await a.wait(500);
  // The strip makes room first, so the photo has a place to land.
  a.put({ room: true });
  await a.wait(400);
  const from = a.rect("shot");
  const to = a.rect("slot");
  await a.set({ fly: { from, to, go: false } });
  await a.set((s) => ({ shot: false, fly: { ...s.fly!, go: true } }));
  await a.wait(900);
  await a.set({ landed: true, fly: null });
  a.mark("payoff");
  await a.move(REST);
  await a.wait(2200);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

function Strip({ s }: { s: S }) {
  return (
    <div className="ep-strip">
      <div className="ep-strip__track" data-room={s.room || undefined}>
        <span className="ep-thumb ep-thumb--new" data-target="slot" data-on={s.landed || undefined} style={photo("brindis")} />
        {STRIP.map((name) => (
          <span key={name} className="ep-thumb" style={photo(name)} />
        ))}
      </div>
    </div>
  );
}

export default function EnPlaza() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={430}
      compact={{ below: 600, width: 358, height: 600 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: REST, style: "touch" }}
      className="mu-show ep"
    >
      {(s, _rect, layout) => {
        const total = TOTAL + s.seen;
        return (
          <>
            {layout === "wide" ? (
              <Window
                className="ep-win"
                title="Lumbre Frío"
                sidebarWidth={150}
                sidebar={
                  <div className="ep-side">
                    {[64, 48, 72, 56].map((w, i) => (
                      <Bar key={i} w={w} h={6} tone={i === 1 ? 4 : 2} />
                    ))}
                  </div>
                }
              >
                <div className="ep-live" data-out={s.out || undefined}>
                  <div className="ep-live__head">
                    <span className="ep-live__title">En vivo</span>
                    <span className="ep-dot" />
                  </div>
                  <div className="ep-total">
                    <Roll delay={250}>{n(total)}</Roll>
                  </div>
                  <span className="ep-muted">degustaciones hoy</span>
                  <div className="ep-cities">
                    <div className="ep-city">
                      <span>CDMX</span>
                      <span className="ep-num">
                        <Roll>{n(HERE + s.seen)}</Roll>
                      </span>
                    </div>
                    {OTHERS.map(([city, count]) => (
                      <div key={city} className="ep-city">
                        <span>{city}</span>
                        <span className="ep-num">{n(count)}</span>
                      </div>
                    ))}
                  </div>
                  <span className="ep-live__label">Fotos</span>
                  <Strip s={s} />
                </div>
              </Window>
            ) : (
              <div className="ep-card" data-out={s.out || undefined}>
                <div className="ep-live__head">
                  <span className="ep-live__title">En vivo</span>
                  <span className="ep-card__total">
                    <Roll delay={250}>{n(total)}</Roll>
                    <span className="ep-muted"> hoy</span>
                  </span>
                </div>
                <Strip s={s} />
              </div>
            )}

            <Phone width={layout === "wide" ? 320 : 326} className="ep-phone">
              <div className="ep-app" data-out={s.out || undefined}>
                <div className="ep-app__head">
                  <span className="ep-app__place">Alameda Central</span>
                  <span className="ep-app__who">Mariana López</span>
                </div>
                <div className="ep-photo" style={photo("brindis")}>
                  <span className="ep-flash" data-on={s.flash || undefined} />
                  <span className="ep-shot" data-target="shot" data-on={s.shot || undefined} style={photo("brindis")} />
                  <span className="ep-shoot" data-target="shoot">
                    Tomar foto
                  </span>
                </div>
                <div className="ep-counter">
                  <span className="ep-round" aria-hidden>
                    −
                  </span>
                  <span className="ep-count">
                    <Roll>{n(HERE + s.taps)}</Roll>
                  </span>
                  <span className="ep-round" data-target="plus" aria-hidden>
                    +
                  </span>
                </div>
                <span className="ep-app__label">degustaciones hoy</span>
                <span className="ep-end">Terminar día</span>
              </div>
            </Phone>

            {s.fly ? (
              <Fly from={s.fly.from} to={s.fly.to} go={s.fly.go} duration={900}>
                <span className="ep-thumb ep-thumb--fly" style={photo("brindis")} />
              </Fly>
            ) : null}
          </>
        );
      }}
    </Stage>
  );
}
