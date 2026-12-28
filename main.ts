// Theta Compass entrypoint: prints the session plan and self-checks the
// bank/stop arithmetic the live driver applies. Live orders are placed by
// driver.mjs through the predicted.gg connector, tagged mf1.<commit8>.<n>.

const premiumBudgetPct = 0.04;
const bankAt = 0.25;
const stopAt = -0.3;

function verdict(unrealizedPctOfPremium: number): string {
  if (unrealizedPctOfPremium >= bankAt) return "bank the day, go to cash";
  if (unrealizedPctOfPremium <= stopAt) return "stop out, no second trade";
  return "hold";
}

const checks: Array<[number, string]> = [
  [0.3, "bank the day, go to cash"],
  [-0.35, "stop out, no second trade"],
  [0.05, "hold"],
];
for (const [pct, want] of checks) {
  const got = verdict(pct);
  if (got !== want) throw new Error(`verdict(${pct})=${got}, want ${want}`);
}

console.log("Theta Compass: one ATM option a day, fixed-gain bank");
console.log(`premium budget ${(premiumBudgetPct * 100).toFixed(0)}% of equity`);
console.log(`bank at +${bankAt * 100}% of premium, stop at ${stopAt * 100}%`);
const bankedDay = premiumBudgetPct * bankAt;
const stoppedDay = premiumBudgetPct * stopAt;
console.log(
  `a banked session adds about +${(bankedDay * 100).toFixed(1)}% of equity; ` +
    `a stopped one costs about ${(stoppedDay * 100).toFixed(1)}%`,
);
console.log("flat before expiry; never hold into assignment");
console.log("self-check passed");
