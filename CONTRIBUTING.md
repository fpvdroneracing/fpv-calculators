# Contributing

Bug reports and corrections are welcome, most of all for a wrong number.

## Reporting a wrong result

Open an issue with the calculator, the exact input, the result you got, the result you expected and a source for the expected value (a standard, a maker's document, a worked example). Do not include personal data.

## Changing a formula

The formulas here are the ones used on fpvdrone.racing, and the tests require both to give the same result. A pull request that changes a formula, a preset or a text cannot be merged as is: the site is updated first and this repository follows. Open an issue with the source instead, and the change will be made in both places.

Pull requests for tests, documentation, examples and the input checks are fine. Run this before you send one:

```sh
cd packages/core
npm ci
npm run typecheck
npm test
npm run build
```

## Ground rules

- No new runtime dependencies in the core.
- No network requests, tracking or storage of user input.
- Every result keeps its factors and its no-liability note.
