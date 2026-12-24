# Dicejack 03

Open `index.html` to preview the standalone experiment. Edit `constants.js` to configure the approved updates and legacy optional features. The approved updates, signed satisfaction scale, and allowance are enabled by default; Golden Questions are currently disabled.

| Setting | Behavior when enabled |
| --- | --- |
| `SIGNED_SATISFACTION_SCALE_ENABLED` | The satisfaction slider records integer ratings from −50 to 50. Its midpoint is 0. With the switch off, the slider records 0 to 100. |
| `ALLOWANCE_ENABLED` | Main games start with `STARTING_ALLOWANCE` (10). A win adds `WIN_POINTS` (2) and a loss deducts `LOSS_POINTS` (1). The outcome shows the change for that game. The balance stays hidden. |
| `GOLDEN_QUESTIONS_ENABLED` | After submitting satisfaction in three randomly selected main games, the participant answers a question about the game they just played. A correct answer adds `GOLDEN_CORRECT_POINTS` (5). An incorrect answer deducts `GOLDEN_INCORRECT_POINTS` (0). |

Each main question appears exactly once, and each selected game gets one question. The practice question `PRACTICE_GOLDEN_QUESTION` appears after the practice satisfaction rating and carries zero points. All questions are scored from the displayed percentages after rolls 1–5. Exactly 55% is neither above nor below 55%. For the shape question, ties are ignored and the correct response is “Neither” for paths with zero or multiple reversals.

## Main-game schedule

Each session schedules 20 games before the first roll. Trajectories 1–6 each appear once as losses. Trajectories 2 and 5 appear in nonadjacent positions among games 1–6. The other 14 trajectories are drawn without replacement from IDs 7–27. Set `SAMPLED_TRAJECTORY_WIN_COUNT` in `constants.js` to an integer from 0 to 14. It determines how many of the sampled games end in a win (currently 9). The rest end in a loss. The sampled games are shuffled with trajectories 1, 3, 4, and 6, subject to the configurable early-win constraint below.

The [trajectory table](https://docs.google.com/document/d/1aMysosG5iGN1G1VKmnYlZkL_g546OzZ_FberD-w4zDo/edit?tab=t.jvwptn1dvnh4) defines rolls 1–5. For wins, roll 6 is sampled uniformly from the die faces that give a final total of at least 21. For losses, roll 6 is sampled uniformly from the die faces that give a final total below 21, except trajectories 2 and 5, which always end at exactly 20. Qualtrics receives each numbered trajectory in the existing `isPredefined` field and as `source` in `games_summary` (for example, `trajectory_2`).

## Qualtrics

The app sends data through its existing `postMessage([field, value], "*")` interface before sending the final `next` message. Have the Qualtrics listener capture these fields when using the new modes:

- `final_points` is the allowance plus all game and Golden Question changes with allowance mode on. With only Golden Questions on, it contains the Golden Question points. Qualtrics handles any conversion to money.
- `golden_points` is the net Golden Question total when that feature is on.
- Per-game fields and `games_summary` include `pointsDelta` for paid games, `satisfactionScaleMin` for the signed scale, and `goldenQuestion` for answered questions. The Golden Question record contains the question ID, the answer given (1 for A, 2 for B, 3 for C), correctness, points, and response time in milliseconds. Its individual field is a JSON string.

## Approved experimental updates (now in the main version)

All controls are in `constants.js`. The root URL now uses the approved configuration. The `experimental/` preview remains available as the previous approved snapshot.

| Setting | Default | How to turn off / change |
| --- | --- | --- |
| `ENABLE_EXPERIMENTAL_UPDATES` | `true` | `false` restores the previous 03 layout, timing, outcome colors, bar corners and unconstrained early-game schedule. Other legacy settings and the total win count remain unchanged. |
| `KEEP_GAME_VISIBLE_DURING_SATISFACTION` | `true` | `false` for the original separate rating screen. When on, the existing completed board moves upward and the question/slider appear underneath. |
| `ROLL_COOLDOWN_MS` | `300` | `0` removes the added wait after each intermediate chance. The die still cannot be rolled while its normal animation is ongoing. |
| `SATISFACTION_SLIDER_DELAY_MS` | `400` | `0` makes the slider and Continue button appear immediately with the question. |
| `SATISFACTION_TRANSITION_MS` | `240` | `0` removes the sliding animation while keeping the game visible if that option is enabled. |
| `FIRST_SIX_WIN_COUNT` | `3` | `null` restores the unconstrained early-game order. A number from 0 to 4 must be compatible with the total of `SAMPLED_TRAJECTORY_WIN_COUNT` wins, because trajectories 2 and 5 occupy two nonadjacent early loss positions. |
| `COLORED_OUTCOMES_ENABLED` | `true` | `false` restores the original outcome text colors. |
| `SQUARE_BAR_BOTTOMS_ENABLED` | `true` | `false` restores rounded lower corners on the blue bars. |

The total of 9 wins and other existing settings do not change when switching the master flag off. With the default early-win constraint, 3 wins occur in games 1–6 and 6 in games 7–20. The existing anti-reentry click guard remains in both modes (it does not add waiting time when the cooldown is off). Satisfaction RT remains measured from the question screen, including any configured delay. There are no changes to the Qualtrics field names or payout logic. Keeping the completed game visible can affect memory processes during satisfaction rating; select and document the setting before data collection.

If an embedded Qualtrics page still loads a pre-update `constants.js` without the master flag, the script falls back to the old behavior. Use matching updated `constants.js`, `script.js`, and `style.css` assets and reload before testing.
