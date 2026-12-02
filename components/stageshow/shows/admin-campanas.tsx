"use client";

import { Button, Collapse, Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { AdminPage, n, photo } from "./page";
import "../look.css";
import "./admin-campanas.css";

/**
 * Panel admin · Campañas. Valeria's list of campaigns, each on its journey step. A new request arrives at the top as
 * "Nueva" and the active count rolls to 5; she opens Lumbre Frío, and its page ("Ficha") shows today's tastings by
 * plaza, still coming in. The numbers are the Paper's "Admin 1 Campañas" and "Admin 2 Ficha de campaña" boards.
 * Buildable as is: a list that reads the campaigns, a page per campaign that reads the field app's counts.
 * Reset: the page fades as a page reopening does.
 */

// The journey's steps the client does (1, 3, 6, 8, as in catalog.tsx): their segments are in the client's color.
const CLIENT_STEPS = [1, 3, 6, 8];
const ROWS = [
  { id: "lumbre", name: "Café Lumbre · Lumbre Frío", sub: "En plaza hoy · 3,480 degustaciones", step: 5, label: "En plaza", amount: "$556,800", note: "Anticipo cobrado", pic: "vaso-palma" },
  { id: "banca", name: "Banca Nube · Cuenta Joven", sub: "Falta responsable en Puebla", step: 4, label: "Plan", amount: "$382,800", note: "Anticipo cobrado", pic: "barra" },
  { id: "brio", name: "Motos Brío · Brío 125", sub: "Factura enviada hace 3 días", step: 7, label: "Cierre y cobro", amount: "$403,680", note: "Faltan $201,840", pic: "mano-vaso" },
  { id: "crujo", name: "Snacks Crujo · Crujo Picante", sub: "Reporte enviado, espera el pago", step: 8, label: "Reporte y pago final", amount: "$296,960", note: "Faltan $148,480", pic: "cierre-vasos" },
];
const PLAZAS = [
  { plaza: "Alameda Central", who: "CDMX · Mariana López y 3 personas", count: 1180, pic: "cdmx" },
  { plaza: "Avenida Chapultepec", who: "Guadalajara · Óscar Ruiz y 3 personas", count: 890, pic: "guadalajara" },
  { plaza: "Parque Fundidora", who: "Monterrey · Paola Garza y 3 personas", count: 820, pic: "monterrey" },
  { plaza: "Zócalo", who: "Puebla · Iván Torres y 3 personas", count: 590, pic: "puebla" },
];
const MONEY = [
  ["Precio sin IVA", "$480,000"],
  ["Costo", "$336,000"],
] as const;
const REST = { x: 660, y: 150 };

type S = { arrived: boolean; ficha: boolean; ticks: [number, number]; out: boolean };
const initial: S = { arrived: false, ficha: false, ticks: [0, 0], out: false };
const poster: S = { ...initial, arrived: true };

async function script(a: Act<S>) {
  await a.wait(1000);
  a.mark("arrive");
  a.put({ arrived: true });
  await a.wait(1600);
  a.mark("open");
  await a.click("lumbre");
  a.put({ ficha: true });
  await a.move(REST);
  // The plazas keep counting while she reads: the field app sends each tasting as it happens.
  await a.wait(1100);
  a.put({ ticks: [1, 0] });
  await a.wait(900);
  a.put({ ticks: [2, 1] });
  a.mark("payoff");
  await a.wait(2400);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

function Progress({ step }: { step: number }) {
  return (
    <span className="ca-progress" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="ca-seg" data-done={i < step ? (CLIENT_STEPS.includes(i + 1) ? "client" : "team") : undefined} />
      ))}
    </span>
  );
}

export default function AdminCampanas() {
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
      cursor={{ at: { wide: REST, compact: { x: 300, y: 130 } } }}
      className="mu-show ca"
    >
      {(s) => {
        const counts = PLAZAS.map((p, i) => p.count + (i === 0 ? s.ticks[0] : i === 3 ? s.ticks[1] : 0));
        const total = counts.reduce((sum, c) => sum + c, 0);
        return (
          <AdminPage tab="Campañas" out={s.out}>
            <div className="ca-body">
              {/* ---- The list ---- */}
              <div className="ad-view" data-off={s.ficha || undefined}>
                <div className="ca-title">
                  <h2 className="mu-h1">Campañas</h2>
                  <span className="ad-stats">
                    <span className="ad-stat">
                      <span className="ad-stat__num">
                        <Roll>{s.arrived ? "5" : "4"}</Roll>
                      </span>
                      campañas activas
                    </span>
                    <span className="ad-stat">
                      <span className="ad-stat__num">3,480</span>
                      degustaciones hoy
                    </span>
                  </span>
                </div>
                <div className="ca-table mu-card">
                  <div className="ca-head mu-muted">
                    <span>Campaña</span>
                    <span className="ca-step">Paso</span>
                    <span className="ca-amount">Monto</span>
                  </div>
                  <Collapse open={s.arrived} reveal="drop">
                    <div className="ca-row">
                      <span className="ca-photo mu-photo" style={photo("persona-vaso")} />
                      <span className="ca-name">
                        <span className="ca-name__title">Tenis Vuelo · Vuelo Run</span>
                        <span className="mu-muted">
                          <span className="ca-new">Nueva</span> · recibida hoy, 9:40
                        </span>
                      </span>
                      <span className="ca-step">
                        <span className="ca-step__label" data-client="">
                          1 · Solicitud
                        </span>
                        <Progress step={1} />
                      </span>
                      <span className="ca-amount">
                        <Button variant="primary" size="small">
                          Armar propuesta
                        </Button>
                      </span>
                    </div>
                  </Collapse>
                  {ROWS.map((r) => (
                    <div key={r.id} className="ca-row" data-target={r.id === "lumbre" ? "lumbre" : undefined} data-cursor={r.id === "lumbre" ? "pointer" : undefined}>
                      <span className="ca-photo mu-photo" style={photo(r.pic)} />
                      <span className="ca-name">
                        <span className="ca-name__title">{r.name}</span>
                        <span className="mu-muted">{r.sub}</span>
                      </span>
                      <span className="ca-step">
                        <span className="ca-step__label" data-client={CLIENT_STEPS.includes(r.step) ? "" : undefined}>
                          {r.step} · {r.label}
                        </span>
                        <Progress step={r.step} />
                      </span>
                      <span className="ca-amount">
                        <span className="ca-amount__num mu-num">{r.amount}</span>
                        <span className="mu-muted">{r.note}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ---- The campaign's page ---- */}
              <div className="ad-view" data-off={!s.ficha || undefined}>
                <div className="ca-fhead">
                  <span className="ca-fphoto mu-photo" style={photo("vaso-palma")} />
                  <span className="ca-fname">
                    <h2 className="mu-h1">Lumbre Frío</h2>
                    <span className="mu-muted">Café Lumbre · Sáb 6 y dom 7 de marzo · 4 ciudades</span>
                  </span>
                </div>
                <div className="ca-steps" aria-label="Paso 5 de 8, En plaza">
                  {Array.from({ length: 8 }, (_, i) => {
                    const step = i + 1;
                    const state = step < 5 ? (CLIENT_STEPS.includes(step) ? "client" : "team") : step === 5 ? "now" : undefined;
                    return (
                      <span key={step} className="ca-dot" data-state={state}>
                        {step}
                        {step === 5 ? <span className="ca-dot__label">En plaza</span> : null}
                      </span>
                    );
                  })}
                </div>
                <div className="ca-cards">
                  <div className="ca-plazas mu-card">
                    <div className="ca-plazas__head">
                      <span className="ca-total mu-num mu-display-num">
                        <Roll>{n(total)}</Roll>
                      </span>
                      <span className="ca-total__label">degustaciones hoy</span>
                      <span className="ca-goal mu-muted">Meta 9,600</span>
                    </div>
                    {PLAZAS.map((p, i) => (
                      <div key={p.plaza} className="ca-plaza">
                        <span className="ca-plaza__photo mu-photo" style={photo(p.pic)} />
                        <span className="ca-name">
                          <span className="ca-name__title">{p.plaza}</span>
                          <span className="mu-muted">{p.who}</span>
                        </span>
                        <span className="ca-plaza__count mu-num">
                          <Roll align="end">{n(counts[i])}</Roll>
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="ca-money mu-card">
                    <span className="ca-money__title">Dinero</span>
                    {MONEY.map(([k, v]) => (
                      <span key={k} className="ca-line">
                        <span className={k === "Costo" ? "mu-muted" : undefined}>{k}</span>
                        <span className={`mu-num${k === "Costo" ? " mu-muted" : ""}`}>{v}</span>
                      </span>
                    ))}
                    <span className="ca-line ca-line--profit">
                      <span>Ganancia</span>
                      <span className="mu-num">
                        <strong>$144,000</strong> 30%
                      </span>
                    </span>
                    <span className="ca-line ca-line--paid">
                      <span>Anticipo pagado 50%</span>
                      <span className="mu-num">$278,400</span>
                    </span>
                    <span className="ca-line">
                      <strong>Resto al cerrar</strong>
                      <strong className="mu-num">$278,400</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </AdminPage>
        );
      }}
    </Stage>
  );
}
