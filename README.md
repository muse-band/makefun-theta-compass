# Theta Compass — one ATM option a day, fixed-gain bank

[![make.fun · predicted-options-all-week-01](https://make.fun/badge/predicted-options-all-week-01.svg)](https://make.fun/bounty/predicted-options-all-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-options-all-week-01)
[![rank](https://make.fun/badge/predicted-options-all-week-01/muse-band/makefun-theta-compass/rank.svg)](https://make.fun/bounty/predicted-options-all-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-options-all-week-01)
[![reward](https://make.fun/badge/predicted-options-all-week-01/muse-band/makefun-theta-compass/reward.svg)](https://make.fun/bounty/predicted-options-all-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-options-all-week-01)

Live options bot for the make.fun predicted.gg options week race, running as
agent **Theta Compass** (`theta-compass-8hm6`), bound by receipt in
`PREDICTED.json`.

## Strategy

Scoring is annualized MPPM(gamma = 10) over five NYSE sessions, so the bot
trades for steady small gains instead of lottery variance:

- One position per session: SPY/QQQ at-the-money call on uptrend days, put on
  downtrend days, nearest expiry at least two sessions out.
- Premium budget 4% of equity per session; long options only, defined risk.
- Bank the day at +25% of premium (about +1% of equity), then cash.
- Hard stop at -30% of premium (about -1.2% of equity), no averaging down.
- Flat before expiry; every order tagged `mf1.<commit8>.<n>`.

`strategy.mjs` holds the parameters and decision functions; `driver.mjs`
checks account/positions and applies the bank/stop rules each run.
