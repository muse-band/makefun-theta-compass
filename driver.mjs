// Theta Compass driver: reads account + positions through the local
// predicted.gg connector helper and reports the bank/stop decision.
// Order placement stays a deliberate, tagged step (mf1.<commit8>.<n>).
import { execFileSync } from "node:child_process";
import { CONFIG, exitDecision, sessionOutcomes } from "./strategy.mjs";

const HELPER =
  process.env.PGG_HELPER ??
  `${process.env.HOME}/workspace/custom-connectors/custom.predicted-gg-options/bin/pgg.py`;

function call(...args) {
  const out = execFileSync("python3", [HELPER, ...args], { encoding: "utf8" });
  const [status, ...rest] = out.split(" ");
  return { status: Number(status), data: JSON.parse(rest.join(" ")) };
}

const account = call("account");
const positions = call("positions");
console.log("equity", account.data.equity, "cash", account.data.cash);
console.log("session outcomes", sessionOutcomes(), "config", CONFIG);
for (const p of positions.data.items ?? []) {
  const qty = Math.abs(Number(p.qty ?? p.quantity ?? 0));
  const avg = Number(p.avg_entry_price ?? p.average_price ?? 0);
  const mark = Number(p.mark_price ?? p.current_price ?? avg);
  const pct = avg > 0 ? (mark - avg) / avg : 0;
  console.log(p.symbol, "qty", qty, "avg", avg, "mark", mark,
    "unrealizedPctOfPremium", pct.toFixed(4), "decision", exitDecision(pct));
}
if (!(positions.data.items ?? []).length) console.log("flat: no open positions");
