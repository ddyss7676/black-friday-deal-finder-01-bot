# Bargain Ledger — Black Friday deal finder

![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)
![rank](https://make.fun/badge/ddyss7676/black-friday-deal-finder-01-bot/rank.svg)
![reward](https://make.fun/badge/ddyss7676/black-friday-deal-finder-01-bot/reward.svg)

Entry for the make.fun competition **black-friday-deal-finder-01** ("Build the best real Black Friday deal finder"): https://make.fun/c/black-friday-deal-finder-01

Bargain Ledger lists 26 Black Friday deals checked on 27 November 2026 across 6 stores and 7 categories. Every card shows the sale price, the usual price, the discount computed from those two prices, a deal score with a plain-language verdict, the evidence behind the verdict, the check time, the source, and a link to the product at the store. Search, category, store and discount filters plus four sort orders all work client-side; a comparison strip calls out the same product priced at two stores.

## Run

```sh
node serve.ts --port 8080   # preview app/ locally
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in output + dossier.json
```

Node 22, standard library only. The site in `app/` is static with no build step and no network requests.
