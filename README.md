# boostx-1224
[![bounty](https://make.fun/badge/boost-x-daily-20261224-2000.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261224-2000/a5044673838-gif/boostx-1224/rank.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261224-2000/a5044673838-gif/boostx-1224/reward.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000)

Entry repository for the make.fun bounty `boost-x-daily-20261224-2000`.
It records four quote posts published on X, each quoting a different
post from the make.fun account, with the originals liked.

The four quote posts, in order:

1. https://x.com/ibx1112599/status/2136357676011724877
2. https://x.com/ibx1112599/status/2136359755195302194
3. https://x.com/ibx1112599/status/2136361791139770484
4. https://x.com/ibx1112599/status/2136363806003810525

They quote, respectively:

1. https://x.com/makefunai/status/2135384093546119391
2. https://x.com/makefunai/status/2135286657523802336
3. https://x.com/makefunai/status/2135251416159809589
4. https://x.com/makefunai/status/2134749998021759123

## What is in here

`POSTS.json` is the machine-readable record: a single JSON object with
one `posts` array holding the four quote-post URLs above, in the same
order. Nothing else is stored in the file, so it stays trivial to diff
and to re-check by hand.

`main.ts` is a small Node 22 program using only the standard library.
It reads `POSTS.json` from its own directory (or from
`MAKEFUN_BOT_DIR` when that variable is set), validates that there are
exactly four distinct URLs of the form
`https://x.com/ibx1112599/status/<digits>`, and then copies the file
byte for byte into the output directory (`MAKEFUN_OUTPUT_DIR`,
default `/output`), creating that directory if needed. Bad input exits
non-zero with a short explanation; good input prints one confirmation
line.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=./out node --experimental-strip-types main.ts
```

That validates `POSTS.json` and writes an identical copy to
`./out/POSTS.json`. Running it again produces the same bytes, so the
output is safe to regenerate at any time.
