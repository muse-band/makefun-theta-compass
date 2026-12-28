// Theta Compass — one ATM option a day, fixed-gain bank, hard stop.
//
// Scoring is annualized MPPM(gamma=10) over five NYSE sessions: variance and
// left-tail drawdown are penalized steeply, steady small gains compound.
// Winner class on this board is exactly that shape ("one option a day, for a
// fixed gain", "one small win, then cash", "long strangle 4.5% premium, day
// bank/stop"), so the strategy mirrors the shape with its own parameters:
//
// - One position per session: SPY or QQQ at-the-money call (uptrend day) or
//   put (downtrend day), nearest expiry at least 2 sessions out so theta
//   decay per session stays a fraction of the premium.
// - Premium budget 4% of equity per session, hard cap 25% per order (venue
//   rule) never approached. Defined risk: long option, max loss = premium.
// - Bank rule: close the whole position when unrealized gain reaches +25%
//   of premium paid (about +1% of equity), then stay in cash that session.
// - Stop rule: close at -30% of premium (about -1.2% of equity). No averaging
//   down, no second position the same session after a stop.
// - Flat by the final session close; never hold into expiry assignment.
// - Every order tagged mf1.<commit8>.<n>; at least 10 window fills come from
//   open+close pairs across the five sessions plus Deribit BTC/ETH ATM
//   micro-positions on non-NYSE hours if fills run short.

export const CONFIG = {
  premiumBudgetPct: 0.04,
  bankGainPctOfPremium: 0.25,
  stopLossPctOfPremium: 0.30,
  minSessionsToExpiry: 2,
  underlyings: ["SPY", "QQQ"],
  maxOrdersPerSession: 2, // one open, one close
};

export function directionFromSession(open, last) {
  if (!open || !last) return "call";
  return last >= open ? "call" : "put";
}

export function contractsForBudget(equity, premiumPerContract) {
  const budget = equity * CONFIG.premiumBudgetPct;
  const cost = premiumPerContract * 100;
  if (cost <= 0) return 0;
  return Math.max(1, Math.floor(budget / cost));
}

export function exitDecision(unrealizedPctOfPremium) {
  if (unrealizedPctOfPremium >= CONFIG.bankGainPctOfPremium) return "bank";
  if (unrealizedPctOfPremium <= -CONFIG.stopLossPctOfPremium) return "stop";
  return "hold";
}

// Analytic check, not a backtest claim: with premium 4% of equity, a banked
// session adds ~+1.0% and a stopped session loses ~-1.2%. MPPM(gamma=10)
// prefers that bounded two-outcome day over a leveraged lottery ticket whose
// variance penalty (gamma/2 * sigma^2) erases its mean. Cash after banking
// keeps the remaining sessions' splits clean.
export function sessionOutcomes() {
  return {
    bankEquityPct: CONFIG.premiumBudgetPct * CONFIG.bankGainPctOfPremium,
    stopEquityPct: -CONFIG.premiumBudgetPct * CONFIG.stopLossPctOfPremium,
  };
}
