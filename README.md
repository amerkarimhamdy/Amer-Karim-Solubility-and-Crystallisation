# Amer Karim - Solubility and Crystallisation

The solubility work of the Thanawiya chemistry course as a working page: how much of a salt dissolves in a
given mass of water, how much comes out as crystals when a saturated solution is cooled, and whether a
given mixture is saturated.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **What dissolves**: solubility is given the way the tables print it, grams per 100 grams of water, so
  sixty at 100 g of water is sixty grams and half the water holds half as much. The saturated solution's
  total mass is the water plus what it holds, and the water needed for a wanted mass comes out of the same
  relation.
- **Crystals on cooling**: the difference between the solubility at the top temperature and at the bottom
  one, times the water, over a hundred, so cooling a hundred grams of water from sixty to twenty gives
  forty grams of crystals. The page also shows what stays dissolved and the crystals as a share of what
  was dissolved.
- **Whether a solution is saturated**: the mass the water can hold against what was put in, saying
  saturated, unsaturated, or how much would sit undissolved at the bottom.
- Refusals: a solubility, mass or water of zero or less where it is divided by, a negative mass, and a
  cold solubility above the hot one, which is not a cooling crystallisation at all.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/solubility-crystallisation.test.mjs` - the suite.

## License

MIT, Amer Karim.