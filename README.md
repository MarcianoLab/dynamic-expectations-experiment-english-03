# Dicejack 03

Open `index.html` to preview the standalone experiment. Edit `constants.js` to configure the three opt-in features. All three switches default to `false`.

| Setting | Behavior when enabled |
| --- | --- |
| `SIGNED_SATISFACTION_SCALE_ENABLED` | The satisfaction slider records integer ratings from −50 to 50. Its midpoint is 0. With the switch off, the slider records 0 to 100. |
| `ALLOWANCE_ENABLED` | Main games start with `STARTING_ALLOWANCE` (10). A win adds `WIN_POINTS` (2) and a loss deducts `LOSS_POINTS` (1). The outcome shows the change for that game. The balance stays hidden. |
| `GOLDEN_QUESTIONS_ENABLED` | After submitting satisfaction in each of `GOLDEN_QUESTION_COUNT` (3) randomly selected main games, the participant answers a question about the game they just played. A correct answer adds `GOLDEN_CORRECT_POINTS` (5). An incorrect answer deducts `GOLDEN_INCORRECT_POINTS` (0). |

Edit the prompts and scoring in `GOLDEN_QUESTIONS`. The app draws from the bank without repeats until it exhausts the bank, then reshuffles. Each selected game gets one question, including the last game if selected. Practice games carry no point changes or Golden Questions.

## Qualtrics

The app sends data through its existing `postMessage([field, value], "*")` interface before sending the final `next` message. Have the Qualtrics listener capture these fields when using the new modes:

- `final_points` is the allowance plus all game and Golden Question changes with allowance mode on. With only Golden Questions on, it contains the Golden Question points. Qualtrics handles any conversion to money.
- `golden_points` is the net Golden Question total when that feature is on.
- Per-game fields and `games_summary` include `pointsDelta` for paid games, `satisfactionScaleMin` for the signed scale, and `goldenQuestion` for answered questions. The Golden Question record contains the question ID, the answer given, correctness, points, and response time in milliseconds. Its individual field is a JSON string.
