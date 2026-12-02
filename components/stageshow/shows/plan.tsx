"use client";

import { Bar, Button, Icon, Menu, Popover, Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, photo } from "./page";
import "../look.css";
import "./plan.css";

/**
 * 4 · Plan (Equipo). Diego has three of the four plazas staffed. He picks who leads Puebla from the team list, and
 * with every plaza covered the plan can be confirmed.
 * Buildable as is: a select of people on each plaza, and a confirm button that waits for all four.
 * Reset: the page fades as a page reopening does.
 */

const PLAZAS = [
  { plaza: "Alameda Central", city: "CDMX", lead: "Mariana López", pic: "cdmx" },
  { plaza: "Avenida Chapultepec", city: "Guadalajara", lead: "Óscar Ruiz", pic: "guadalajara" },
  { plaza: "Parque Fundidora", city: "Monterrey", lead: "Paola Garza", pic: "monterrey" },
  { plaza: "Zócalo", city: "Puebla", lead: "Iván Torres", pic: "puebla" },
];
const REST = { x: 520, y: 404 };

type S = { menu: boolean; assigned: boolean; confirmed: "no" | "yes"; out: boolean };
const initial: S = { menu: false, assigned: false, confirmed: "no", out: false };
const poster: S = { menu: false, assigned: true, confirmed: "yes", out: false };

async function script(a: Act<S>) {
  await a.wait(900);
  await a.click("assign");
  a.put({ menu: true });
  await a.wait(500);
  await a.click("ivan");
  a.put({ menu: false, assigned: true });
  await a.wait(900);
  a.mark("confirm");
  await a.click("confirm");
  a.put({ confirmed: "yes" });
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

export default function Plan() {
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
      cursor={{ at: { wide: REST, compact: { x: 300, y: 630 } } }}
      className="mu-show pl"
    >
      {(s) => (
        <MuPage step="Plan" stepPhoto="cdmx" who="Diego Haro" out={s.out}>
          <h2 className="mu-h1">Plan de Lumbre Frío</h2>
          <span className="pl-dates mu-muted">Sáb 6 y dom 7 de marzo · montaje vie 5 de marzo</span>
          <div className="pl-grid">
            {PLAZAS.map((p) => {
              const open = p.city !== "Puebla" || s.assigned;
              return (
                <div key={p.city} className="pl-card mu-card" data-raised={p.city === "Puebla" && s.menu ? "" : undefined}>
                  <span className="pl-card__photo mu-photo" style={photo(p.pic)} />
                  <span className="pl-card__text">
                    <span className="pl-card__plaza">{p.plaza}</span>
                    <span className="mu-muted">{p.city} · 4 personas</span>
                    <span className="pl-card__lead">
                      {open ? (
                        <>
                          <Icon name="user" size={12} />
                          <Roll>{p.lead}</Roll>
                        </>
                      ) : (
                        <span className="pl-assign" data-target="assign" data-cursor="pointer">
                          Elegir responsable <Icon name="chevron-down" size={12} />
                        </span>
                      )}
                    </span>
                  </span>
                  {p.city === "Puebla" ? (
                    <Popover show={s.menu} origin="top left" className="pl-menu">
                      <Menu
                        items={[
                          "Iván Torres",
                          <Bar key="a" w={70} h={6} tone={2} />,
                          <Bar key="b" w={84} h={6} tone={2} />,
                        ]}
                        targets={["ivan"]}
                      />
                    </Popover>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="pl-foot">
            <span className="pl-foot__sum">4 ciudades, 16 personas, 4 stands</span>
            <Button
              variant="primary"
              size="large"
              className="mu-cta"
              data-target="confirm"
              data-off={!s.assigned || undefined}
              icon={s.confirmed === "yes" ? <Icon name="check" size={14} /> : undefined}
            >
              {s.confirmed === "yes" ? "Plan confirmado" : "Confirmar plan"}
            </Button>
          </div>
        </MuPage>
      )}
    </Stage>
  );
}
