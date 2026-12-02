"use client";

import { Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { AdminPage, n, photo } from "./page";
import "../look.css";
import "./admin-cobros.css";

/**
 * Panel admin · Cobros. Every charge of the season, what is paid and what is pending, and the profit by campaign.
 * No cursor: nobody in the office touches anything. Motos Brío pays its balance online, through the payment provider;
 * its row lights up and turns "Pagado", "cobrado" rolls up and "facturado por cobrar" rolls down by the same $201,840,
 * and the filter counts move one place.
 * The data is the Paper's "Admin 4 Cobros" board; after the payment the totals are its own sums. Its "Recordar pago a
 * Motos Brío" button, at the foot of the profit card, does not fit the stage and is left out.
 * Buildable as is: a list of charges read from the payment provider, totals summed from it.
 * Reset: the page fades as a page reopening does.
 */

const BRIO = 201840;
const COLLECTED = 820120;
const PENDING = 350320;
const ROWS = [
  { name: "Snacks Crujo · Saldo 50%", sub: "Reporte y factura enviados el 25 feb", amount: 148480, status: "Pendiente · 5 días", pic: "cierre-vasos" },
  { name: "Café Lumbre · Anticipo 50%", sub: "Pagado con tarjeta el 14 feb", amount: 278400, pic: "vaso-palma" },
  { name: "Banca Nube · Anticipo 50%", sub: "Pagado por transferencia el 20 feb", amount: 191400, pic: "barra" },
  { name: "Motos Brío · Anticipo 50%", sub: "Pagado con tarjeta el 3 feb", amount: 201840, pic: "mano-vaso" },
  { name: "Snacks Crujo · Anticipo 50%", sub: "Pagado por transferencia el 30 ene", amount: 148480, pic: "cierre-vasos" },
];
// Profit by campaign, without VAT; `w` is the bar's length as on the board.
const PROFIT = [
  { name: "Motos Brío", value: "$111,360 · 32%", w: 80 },
  { name: "Café Lumbre", value: "$144,000 · 30%", w: 75 },
  { name: "Banca Nube", value: "$92,400 · 28%", w: 70 },
  { name: "Snacks Crujo", value: "$64,000 · 25%", w: 63 },
];
type S = { paid: boolean; flash: boolean; out: boolean };
const initial: S = { paid: false, flash: false, out: false };
const poster: S = { ...initial, paid: true };

async function script(a: Act<S>) {
  await a.wait(1800);
  a.mark("paid");
  a.put({ paid: true, flash: true });
  await a.wait(900);
  a.put({ flash: false });
  a.mark("payoff");
  await a.wait(3200);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

export default function AdminCobros() {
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
      className="mu-show co"
    >
      {(s) => (
        <AdminPage tab="Cobros" out={s.out}>
          <div className="co-title">
            <h2 className="mu-h1">Cobros</h2>
            <span className="ad-stats co-stats">
              <span className="ad-stat co-stat--more">
                <span className="ad-stat__num">$1,640,240</span>
                contratado con IVA
              </span>
              <span className="ad-stat">
                <span className="ad-stat__num co-collected">
                  <Roll delay={300}>{`$${n(COLLECTED + (s.paid ? BRIO : 0))}`}</Roll>
                </span>
                cobrado
              </span>
              <span className="ad-stat">
                <span className="ad-stat__num">
                  <Roll delay={300}>{`$${n(PENDING - (s.paid ? BRIO : 0))}`}</Roll>
                </span>
                facturado por cobrar
              </span>
              <span className="ad-stat co-stat--more">
                <span className="ad-stat__num">$469,800</span>
                por facturar al cerrar
              </span>
            </span>
          </div>

          <div className="co-chips">
            <span className="co-chip" data-on="">
              Todos <span className="co-chip__n">6</span>
            </span>
            <span className="co-chip">
              Por cobrar{" "}
              <span className="co-chip__n">
                <Roll delay={500}>{s.paid ? "1" : "2"}</Roll>
              </span>
            </span>
            <span className="co-chip">
              Pagados{" "}
              <span className="co-chip__n">
                <Roll delay={500}>{s.paid ? "5" : "4"}</Roll>
              </span>
            </span>
          </div>

          <div className="co-main">
            <div className="co-list mu-card">
              <div className="co-head mu-muted">
                <span>Cobro</span>
                <span className="co-amount">Monto</span>
                <span>Estado</span>
              </div>
              <div className="co-row co-row--brio" data-flash={s.flash || undefined}>
                <span className="co-photo mu-photo" style={photo("mano-vaso")} />
                <span className="co-name">
                  <span className="co-name__title">Motos Brío · Saldo 50%</span>
                  <span className="mu-muted">
                    <Roll>{s.paid ? "Pagado con tarjeta hoy" : "Factura enviada el 27 feb"}</Roll>
                  </span>
                </span>
                <span className="co-amount mu-num">${n(BRIO)}</span>
                {/* The two pills share one place: one fades out as the other comes in. */}
                <span className="co-status">
                  <span className="co-pill" data-on={!s.paid || undefined}>
                    Pendiente · 3 días
                  </span>
                  <span className="co-pill co-pill--paid" data-on={s.paid || undefined}>
                    Pagado
                  </span>
                </span>
              </div>
              {ROWS.map((r) => (
                <div key={r.name + r.sub} className="co-row">
                  <span className="co-photo mu-photo" style={photo(r.pic)} />
                  <span className="co-name">
                    <span className="co-name__title">{r.name}</span>
                    <span className="mu-muted">{r.sub}</span>
                  </span>
                  <span className="co-amount mu-num">${n(r.amount)}</span>
                  <span className="co-status">
                    <span className={`co-pill${r.status ? "" : " co-pill--paid"}`} data-on="">
                      {r.status ?? "Pagado"}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className="co-side mu-card">
                <span className="mu-muted">Ganancia, sin IVA</span>
                <span className="co-profit mu-display-num">$411,760</span>
                <span className="mu-muted">29% de margen en 4 campañas</span>
                <span className="co-bars">
                  {PROFIT.map((p) => (
                    <span key={p.name} className="co-bar">
                      <span className="co-bar__line">
                        <strong>{p.name}</strong>
                        <span className="mu-num">{p.value}</span>
                      </span>
                      <span className="co-bar__track">
                        <span className="co-bar__fill" style={{ width: `${p.w}%` }} />
                      </span>
                    </span>
                  ))}
                </span>
            </div>
          </div>
        </AdminPage>
      )}
    </Stage>
  );
}
