import type { UnitMix as UnitMixData, UnitMixRow } from "../../lib/property";

const SQFT_PER_SQM = 10.7639;
const sqft = (v: number) => v.toLocaleString("en-US");
const sqm = (v: number) => Math.round(v / SQFT_PER_SQM).toLocaleString("en-US");

/**
 * One group of rows (homes, or retail). Each row carries a bar showing where
 * its size range falls against the largest unit in the group, so the spread
 * of sizes reads at a glance before any number is read.
 */
function Group({
  label,
  rows,
  unitWord,
}: {
  label: string;
  rows: UnitMixRow[];
  unitWord: string;
}) {
  const max = Math.max(...rows.map((r) => r.toSqft));
  return (
    <tbody className="um-group">
      <tr className="um-group-head">
        <th colSpan={4} scope="colgroup">
          {label}
        </th>
      </tr>
      {rows.map((row) => (
        <tr key={row.type} data-anim="element" className="fp-hide um-row">
          <th scope="row" className="um-type font-display">
            {row.type}
          </th>
          <td className="um-count">
            <span className="um-count-n">{row.units}</span>
            <span className="um-count-w">
              {row.units === 1 ? unitWord : `${unitWord}s`}
            </span>
          </td>
          <td className="um-size">
            <span className="um-size-ft">
              {sqft(row.fromSqft)} – {sqft(row.toSqft)} sq ft
            </span>
            <span className="um-size-m">
              {sqm(row.fromSqft)} – {sqm(row.toSqft)} m²
            </span>
          </td>
          <td className="um-range" aria-hidden="true">
            <span className="um-track">
              <span
                className="um-bar"
                style={{
                  left: `${(row.fromSqft / max) * 100}%`,
                  width: `${Math.max(((row.toSqft - row.fromSqft) / max) * 100, 1.5)}%`,
                }}
              />
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  );
}

/**
 * The fact sheet's payment plan: one bar split in proportion to each stage's
 * share, so the weighting (most of it on completion) shows before any figure
 * is read, and the stages listed beneath it at equal width, so a 5% stage is
 * as legible as a 75% one.
 */
function PaymentPlan({ stages }: { stages: NonNullable<UnitMixData["paymentPlan"]> }) {
  // Lighter to fuller champagne, stage by stage: the order of payment.
  const tone = (i: number) => 0.3 + (0.7 * (i + 1)) / stages.length;
  return (
    <section className="um-plan" aria-labelledby="um-plan-heading">
      <h3 id="um-plan-heading" className="um-group-title">
        Payment plan
      </h3>
      <div data-anim="element" className="fp-hide um-plan-bar" aria-hidden="true">
        {stages.map((stage, i) => (
          <span
            key={stage.label}
            style={{ flexGrow: stage.percent, background: `hsl(var(--champagne) / ${tone(i)})` }}
          />
        ))}
      </div>
      <ol className="um-plan-stages">
        {stages.map((stage, i) => (
          <li key={stage.label} data-anim="element" className="fp-hide um-plan-stage">
            <span className="um-plan-swatch" style={{ background: `hsl(var(--champagne) / ${tone(i)})` }} />
            <span className="um-plan-pct font-display">{stage.percent}%</span>
            <span className="um-plan-label">{stage.label}</span>
            <span className="um-plan-when">{stage.when}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * The unit mix from a property's fact sheet, for a property that publishes
 * no floor-plan drawings: each home type, how many there are and the range
 * of sizes, in square feet as published and square metres beside them.
 */
export function UnitMix({ data, name }: { data: UnitMixData; name: string }) {
  const homes = data.residential.reduce((n, r) => n + r.units, 0);
  const facts = [
    { value: homes, label: "Homes" },
    { value: data.residential.length, label: data.residential.length === 1 ? "Type" : "Types" },
    ...(data.commercial?.length
      ? [{ value: data.commercial.reduce((n, r) => n + r.units, 0), label: "Retail units" }]
      : []),
    ...(data.parking ? [{ value: data.parking, label: "Parking spaces" }] : []),
  ];

  return (
    <div className="um mt-12 lg:mt-16">
      <dl data-anim="element" className="fp-hide um-facts">
        {facts.map((fact) => (
          <div key={fact.label} className="um-fact">
            <dt className="um-fact-label">{fact.label}</dt>
            <dd className="um-fact-value font-display">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <table className="um-table">
        <caption className="sr-only">
          Home types at {name}, with the number of each and their sizes
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Number</th>
            <th scope="col">Size</th>
            <th scope="col">Size range</th>
          </tr>
        </thead>
        <Group label="Residences" rows={data.residential} unitWord="home" />
        {data.commercial?.length ? (
          <Group label="Retail" rows={data.commercial} unitWord="unit" />
        ) : null}
      </table>

      {data.paymentPlan?.length ? <PaymentPlan stages={data.paymentPlan} /> : null}
    </div>
  );
}
