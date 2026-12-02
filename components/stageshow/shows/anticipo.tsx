"use client";

import { Button, Icon, Roll, Spinner, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, n, photo } from "./page";
import "../look.css";
import "./anticipo.css";

/**
 * 3 · Aceptación y anticipo (Cliente). Renata reads the proposal with VAT and accepts it by paying the 50% deposit.
 * The payment goes through, the bar says so, and the campaign moves on to its next step, the plan.
 * Buildable as is: an accept button that starts a card payment with a payment provider and marks the deposit paid.
 * Reset: the page fades as a page reopening does.
 */

const LINES = [
  ["Personal, 16 personas", 168000],
  ["Stands y montaje", 176000],
  ["Producto y logística", 64000],
  ["Promocionales", 20000],
  ["Coordinación y reporte", 52000],
] as const;
const SUBTOTAL = 480000;
const IVA = 76800;
const TOTAL = 556800;
const DEPOSIT = TOTAL / 2;
const REST = { x: 470, y: 300 };

type S = { paid: "no" | "paying" | "yes"; step: boolean; out: boolean };
const initial: S = { paid: "no", step: false, out: false };
const poster: S = { paid: "yes", step: true, out: false };

async function script(a: Act<S>) {
  await a.wait(1400);
  a.mark("pay");
  await a.click("pay");
  a.put({ paid: "paying" });
  await a.wait(1100);
  a.put({ paid: "yes" });
  await a.wait(700);
  a.put({ step: true });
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

const LABEL = { no: "Aceptar y pagar anticipo", paying: "Procesando pago", yes: "Anticipo pagado" } as const;
const money = (v: number) => `$${n(v)}`;

export default function Anticipo() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 540 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 510 } } }}
      className="mu-show an"
    >
      {(s) => (
        <MuPage step={s.step ? "Plan" : "Propuesta"} stepPhoto="vaso-blanco" who="Renata Solís" client out={s.out}>
          <div className="an-photo mu-photo" style={photo("vaso-blanco")} />
          <div className="an-quote">
            <h2 className="mu-h1 an-title">Lumbre Frío en cuatro ciudades</h2>
            {LINES.map(([name, price]) => (
              <div key={name} className="mu-row an-row">
                <span>{name}</span>
                <span className="mu-num">{money(price)}</span>
              </div>
            ))}
            <div className="mu-row an-row mu-muted">
              <span>Subtotal</span>
              <span className="mu-num">{money(SUBTOTAL)}</span>
            </div>
            <div className="mu-row an-row mu-muted">
              <span>IVA</span>
              <span className="mu-num">{money(IVA)}</span>
            </div>
            <div className="an-total">
              <span>Total</span>
              <span className="mu-num mu-display-num">{money(TOTAL)} MXN</span>
            </div>
            <div className="an-pay">
              <span className="an-pay__amount">
                <span className="mu-muted">
                  <Roll>{s.paid === "yes" ? "Pagado" : "Anticipo 50%"}</Roll>
                </span>
                <span className="mu-num">{money(DEPOSIT)}</span>
              </span>
              <Button
                variant="primary"
                size="large"
                className="mu-cta"
                data-target="pay"
                icon={s.paid === "yes" ? <Icon name="check" size={14} /> : s.paid === "paying" ? <Spinner size={13} /> : undefined}
              >
                {LABEL[s.paid]}
              </Button>
            </div>
          </div>
        </MuPage>
      )}
    </Stage>
  );
}
