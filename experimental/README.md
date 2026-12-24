# Dicejack 03

Open `index.html` to preview the standalone experiment. Edit `constants.js` to configure the three opt-in features. The Golden Questions switch is off in the current configuration.

| Setting | Behavior when enabled |
| --- | --- |
| `SIGNED_SATISFACTION_SCALE_ENABLED` | The satisfaction slider records integer ratings from −50 to 50. Its midpoint is 0. With the switch off, the slider records 0 to 100. |
| `ALLOWANCE_ENABLED` | Main games start with `STARTING_ALLOWANCE` (10). A win adds `WIN_POINTS` (2) and a loss deducts `LOSS_POINTS` (1). The outcome shows the change for that game. The balance stays hidden. |
| `GOLDEN_QUESTIONS_ENABLED` | After submitting satisfaction in three randomly selected main games, the participant answers a question about the game they just played. A correct answer adds `GOLDEN_CORRECT_POINTS` (5). An incorrect answer deducts `GOLDEN_INCORRECT_POINTS` (0). |

Each main question appears exactly once, and each selected game gets one question. The practice question `PRACTICE_GOLDEN_QUESTION` appears after the practice satisfaction rating and carries zero points. All questions are scored from the displayed percentages after rolls 1–5. Exactly 55% is neither above nor below 55%. For the shape question, ties are ignored and the correct response is “Neither” for paths with zero or multiple reversals.

## Main-game schedule

Each session schedules 20 games before the first roll. Trajectories 1–6 each appear once as losses. Trajectories 2 and 5 appear in nonadjacent positions among games 1–6. The other 14 trajectories are drawn without replacement from IDs 7–27. Set `SAMPLED_TRAJECTORY_WIN_COUNT` in `constants.js` to an integer from 0 to 14. It determines how many of the sampled games end in a win (currently 9). The rest end in a loss. The sampled games are shuffled with trajectories 1, 3, 4, and 6.

The [trajectory table](https://docs.google.com/document/d/1aMysosG5iGN1G1VKmnYlZkL_g546OzZ_FberD-w4zDo/edit?tab=t.jvwptn1dvnh4) defines rolls 1–5. For wins, roll 6 is sampled uniformly from the die faces that give a final total of at least 21. For losses, roll 6 is sampled uniformly from the die faces that give a final total below 21, except trajectories 2 and 5, which always end at exactly 20. Qualtrics receives each numbered trajectory in the existing `isPredefined` field and as `source` in `games_summary` (for example, `trajectory_2`).

## Qualtrics

The app sends data through its existing `postMessage([field, value], "*")` interface before sending the final `next` message. Have the Qualtrics listener capture these fields when using the new modes:

- `final_points` is the allowance plus all game and Golden Question changes with allowance mode on. With only Golden Questions on, it contains the Golden Question points. Qualtrics handles any conversion to money.
- `golden_points` is the net Golden Question total when that feature is on.
- Per-game fields and `games_summary` include `pointsDelta` for paid games, `satisfactionScaleMin` for the signed scale, and `goldenQuestion` for answered questions. The Golden Question record contains the question ID, the answer given (1 for A, 2 for B, 3 for C), correctness, points, and response time in milliseconds. Its individual field is a JSON string.

## Experimental preview

This isolated copy leaves version 03 at the repository root unchanged.

- `ROLL_COOLDOWN_MS = 300`: minimum extra wait after each intermediate chance is displayed, in addition to the existing die animation.
- `SATISFACTION_SLIDER_DELAY_MS = 400`: the question appears before the slider and Continue button. The satisfaction RT remains measured from the question screen (including the delay).
- `FIRST_SIX_WIN_COUNT = 3`: exactly three of the first six games are wins; six further wins occur among the remaining fourteen games with the current total of nine. Set to `null` to restore the old unrestricted allocation. Trajectories 2 and 5 remain nonadjacent losses in the first six games.
- `SHOW_SATISFACTION_RECAP = true`: the game aims for the original die size (100px) and bar range (35% of viewport height), scaled down only when needed to leave space for the rating panel. When the round ends, the existing completed board moves upward as the satisfaction question and slider appear underneath, retaining the actual dice, chance bars, displayed percentages, scores and outcome. Set to `false` to restore the original full-size game and separate rating screen. This is a change in information availability during rating and may affect the memory processes being measured.
- Outcome text is green for wins and red for losses.

No change to the existing Qualtrics field names or payout logic.
