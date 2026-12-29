# Review Findings: `app/`

Scope: `src/game.ts`, `src/game-runner.ts` and `tests/`.

## Bugs (fixed)

| Severity | Finding | Fix |
|---|---|---|
| High | `add()` initialised state at index `players.length` after pushing, so the first player started with `undefined`. Their location and coins became `NaN` and they could never win. | One `Player` object per player, initialised to 0 |
| High | A player never left the penalty box: `inPenaltyBox` was not reset. | Reset on an odd roll |
| Medium | Question decks ran out after 50 questions and printed `undefined`. | Used questions go back to the bottom |
| Medium | Playing without players used `undefined` as the player. | Throws an error |
| Low | Importing `game-runner.ts` ran a whole game. | Runs only when started directly |
| Low | A player who stayed in the penalty box could still get an "incorrectly answered" message, although no question was asked. | The turn just passes |
| Low | Typo "corrent". | Corrected |

## Code quality (fixed)

- Four parallel arrays replaced with a `Player` type.
- Repeated move and turn-change code extracted into methods.
- Magic numbers 12, 6 and 50 named.
- `didPlayerWin()` returned `true` when the player had not won. Removed.
- `var` and `==` removed from `game.ts`.

## Not changed

- No minimum of two players or maximum number of players is enforced, since no rule is stated.
- `typescript` 2.9 is old and listed as a runtime dependency. There is no `tsconfig.json`.

## Tests

- The golden master only proved that behaviour had not changed, including the bugs. `master.txt` was regenerated after the fixes and contains no `NaN` or `undefined`.
- The golden master test no longer writes `test-run.txt`, and it restores `console.log` if a game fails.
- New tests check behaviour through return values and printed output. No mocks of the game are used.
- Breaking the penalty box exit, winning limit, question reuse or board size makes tests fail.
