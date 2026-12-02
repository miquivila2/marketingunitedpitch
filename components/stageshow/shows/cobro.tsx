"use client";

import { Button, Icon, Meter, Spinner, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, n, photo } from "./page";
import "../look.css";
import "./cobro.css";

/**
 * 7 · Cierre y cobro (Equipo). The weekend is over: 10,050 tastings against a goal of 9,600, and 96 photos. Sofía sends
 * the report to Café Lumbre, then the invoice for what is left to charge after the deposit.
 * Buildable as is: the report and the invoice are made from data the app already has, and sent by email.
 * The numbers are the Paper's "Equipo 5" board. Reset: the page fades as a page reopening does.
 */

const DONE = 10050;
const GOAL = 9600;
const REST = { x: 520, y: 406 };

type Sent = "no" | "sending" | "yes";
type S = { report: Sent; invoice: Sent; out: boolean };
const initial: S = { report: "no", invoice: "no", out: false };
const poster: S = { report: "yes", invoice: "yes", out: false };

async function send(a: Act<S>, key: "report" | "invoice") {
  await a.click(key);
  a.put({ [key]: "sending" } as Partial<S>);
  await a.wait(800);
  a.put({ [key]: "yes" } as Partial<S>);
}

async function script(a: Act<S>) {
  await a.wait(1000);
  a.mark("report");
  await send(a, "report");
  await a.wait(900);
  a.mark("invoice");
  await send(a, "invoice");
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

const money = (v: number) => `$${n(v)}`;
const icon = (sent: Sent) =>
  sent === "yes" ? <Icon name="check" size={14} /> : sent === "sending" ? <Spinner size={13} /> : undefined;

export default function Cobro() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 640 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 610 } } }}
      className="mu-show co"
    >
      {(s) => (
        <MuPage step="Cobro" stepPhoto="cierre-vasos" who="Sofía Méndez" out={s.out}>
          <div className="co-left">
            <span className="co-done mu-num mu-display-num">{n(DONE)}</span>
            <span className="co-goal">
              <span>degustaciones</span>
              <span className="mu-muted">
                Meta {n(GOAL)} · {Math.round((DONE / GOAL) * 100)}%
              </span>
            </span>
            <Meter value={1} tone="ink" className="co-meter" />
            <div className="co-photos">
              <span className="co-photo mu-photo" style={photo("cierre-vasos")} />
              <span className="co-photo mu-photo" style={photo("persona-vaso")} />
              <span className="co-count">96 fotos</span>
            </div>
            <Button variant="primary" size="large" className="mu-cta" data-target="report" icon={icon(s.report)}>
              {s.report === "yes" ? "Reporte enviado" : s.report === "sending" ? "Enviando…" : "Enviar reporte a Café Lumbre"}
            </Button>
          </div>

          <div className="co-card mu-card">
            <span className="co-card__title">Cobro de Lumbre Frío</span>
            <div className="mu-row">
              <span className="mu-muted">Precio sin IVA</span>
              <span className="mu-num">{money(480000)}</span>
            </div>
            <div className="mu-row">
              <span className="mu-muted">Costo</span>
              <span className="mu-num">{money(336000)}</span>
            </div>
            <div className="mu-row">
              <span className="mu-muted">Ganancia</span>
              <span className="mu-num">{money(144000)} · 30%</span>
            </div>
            <div className="mu-row">
              <span className="mu-muted">Anticipo pagado 50%</span>
              <span className="mu-num">{money(278400)}</span>
            </div>
            <div className="mu-row co-due">
              <span>Resto por cobrar</span>
              <span className="mu-num">{money(278400)}</span>
            </div>
            <Button variant="primary" size="large" className="mu-cta co-invoice" data-target="invoice" icon={icon(s.invoice)}>
              {s.invoice === "yes" ? "Factura enviada" : s.invoice === "sending" ? "Enviando…" : "Enviar factura"}
            </Button>
          </div>
        </MuPage>
      )}
    </Stage>
  );
}
