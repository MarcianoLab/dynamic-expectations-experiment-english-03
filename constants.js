// Use var for top-level settings: Qualtrics may reload this script in the same page context.
var PRACTICE_GAME = { diceResults: [6, 1, 3, 4, 3, 6] };

// First five rolls from the Dicejack experiment trajectories document, in ID order.
var TRAJECTORY_ROLLS = [
    [6, 3, 3, 3, 2], // 1
    [4, 5, 5, 1, 2], // 2
    [5, 4, 3, 4, 1], // 3
    [1, 4, 4, 4, 4], // 4
    [3, 2, 2, 6, 4], // 5
    [4, 2, 2, 3, 6], // 6
    [4, 5, 3, 3, 4], // 7
    [3, 2, 3, 4, 3], // 8
    [4, 5, 3, 2, 3], // 9
    [3, 2, 3, 5, 4], // 10
    [1, 4, 6, 5, 1], // 11
    [3, 4, 3, 4, 3], // 12
    [5, 4, 1, 1, 6], // 13
    [3, 4, 3, 6, 1], // 14
    [5, 2, 2, 4, 4], // 15
    [2, 5, 3, 4, 3], // 16
    [4, 4, 2, 2, 5], // 17
    [5, 5, 4, 3, 2], // 18
    [2, 2, 4, 6, 5], // 19
    [5, 5, 2, 1, 2], // 20
    [2, 2, 3, 4, 4], // 21
    [5, 6, 2, 4, 1], // 22
    [1, 2, 5, 5, 5], // 23
    [5, 5, 4, 3, 1], // 24
    [2, 2, 3, 4, 6], // 25
    [2, 2, 4, 6, 3], // 26
    [5, 5, 2, 1, 4], // 27
];

// Wins among the 14 sampled main games. Use a whole number from 0 to 14.
var SAMPLED_TRAJECTORY_WIN_COUNT = 9;

// Approved Dicejack 03 updates. Set false to restore the previous version's
// layout, timing, colors and unconstrained early-game schedule in one step.
// The total win count and all legacy settings below are independent.
var ENABLE_EXPERIMENTAL_UPDATES = true;
var ROLL_COOLDOWN_MS = 300; // Extra wait after the new winning chance; 0 = off.
var SATISFACTION_SLIDER_DELAY_MS = 400; // After the question appears; 0 = off.
var FIRST_SIX_WIN_COUNT = 3; // null = original unconstrained order.
var KEEP_GAME_VISIBLE_DURING_SATISFACTION = true; // false = separate rating screen.
var SATISFACTION_TRANSITION_MS = 240; // 0 = same screen without slide animation.
var COLORED_OUTCOMES_ENABLED = true; // false = original outcome colors.
var SQUARE_BAR_BOTTOMS_ENABLED = true; // false = original rounded corners.

var HEBREW = false;
var ENABLE_GAME_SOUNDS = false;

// Legacy group manipulations are disabled in version 03; ignore Qualtrics window overrides.
var chances_text_glow_enabled = false;
var chances_text_glow_duration_ms = 500;

var chance_loading_animation_enabled = false;
var chance_loading_animation_duration_ms = 2000;

var chance_scale_enabled = false;
var extended_satisfaction_scale_enabled = false;
var final_chance_animation_duration_ms = window.final_chance_animation_duration_ms || 1500;

// Set any of these flags to true to enable the corresponding feature.
var SIGNED_SATISFACTION_SCALE_ENABLED = true;
var ALLOWANCE_ENABLED = true;
var STARTING_ALLOWANCE = 10;
var WIN_POINTS = 2;
var LOSS_POINTS = 1; // Deducted after a loss.
var GOLDEN_QUESTIONS_ENABLED = false;
var GOLDEN_CORRECT_POINTS = 5;
var GOLDEN_INCORRECT_POINTS = 0; // Deducted after an incorrect answer.

// Score the five displayed percentages before the final outcome.
var GOLDEN_YES_NO = { en: ["Yes", "No"], he: ["כן", "לא"] };

function goldenDirectionAnswer(chances) {
    const directions = chances.slice(1)
        .map((chance, index) => Math.sign(chance - chances[index]))
        .filter(direction => direction !== 0);
    const turn = directions.findIndex(direction => direction !== directions[0]);
    if (turn === -1 || !directions.slice(turn).every(direction => direction === -directions[0])) {
        return 3;
    }
    return directions[0] === 1 ? 1 : 2;
}

var GOLDEN_QUESTIONS = [
    {
        id: "chance_direction",
        en: "How did your chance of winning change during the recent round?",
        he: "איך השתנה הסיכוי שלך לזכות במהלך הסיבוב האחרון?",
        choices: {
            en: ["It rose and then fell.", "It fell and then rose.", "Neither."],
            he: ["הוא עלה ואז ירד.", "הוא ירד ואז עלה.", "אף אחת מהתשובות."],
        },
        answer: goldenDirectionAnswer,
    },
    {
        id: "chance_always_vs_55",
        en: "How did your chance of winning compare with 55% during the round?",
        he: "איך הסיכוי שלך לזכות במהלך הסיבוב השתווה ל־55%?",
        choices: {
            en: ["It was always above 55%.", "It was always below 55%.", "Neither."],
            he: ["הוא תמיד היה מעל 55%.", "הוא תמיד היה מתחת ל־55%.", "אף אחת מהתשובות."],
        },
        answer(chances) {
            if (chances.every(chance => chance > 55)) return 1;
            if (chances.every(chance => chance < 55)) return 2;
            return 3;
        },
    },
    {
        id: "chance_ever_above_55",
        en: "Did your chance of winning ever go above 55%?",
        he: "האם הסיכוי שלך לזכות היה בשלב כלשהו מעל 55%?",
        choices: GOLDEN_YES_NO,
        answer: chances => chances.some(chance => chance > 55) ? 1 : 2,
    },
];

var PRACTICE_GOLDEN_QUESTION = {
    id: "chance_ever_below_55",
    en: "Did your chance of winning ever go below 55%?",
    he: "האם הסיכוי שלך לזכות היה בשלב כלשהו מתחת ל־55%?",
    choices: GOLDEN_YES_NO,
    answer: chances => chances.some(chance => chance < 55) ? 1 : 2,
};

var UI_TEXT = {
    en: {
        rollDice: "Roll Die",
        currentWinningChance: "Current winning<br>chance",
        preStart: "Pre-start",
        youWon: "You Won!",
        youLose: "You Lose!",
        satisfiedQuestion: "How satisfied are you at this moment?",
        veryDissatisfied: "Very dissatisfied",
        dissatisfied: "Dissatisfied",
        satisfied: "Satisfied",
        verySatisfied: "Very satisfied",
        continue: "Continue",
        goldenQuestion: "Golden Question",
        goldenChanceScope: "Use the percentages shown after rolls 1–5.",
        goldenSubmit: "Submit answer",
        goldenCorrect: "Correct!",
        goldenIncorrect: "Incorrect.",
        points: "points",
        sliderReminder: "Please move the slider according to the instructions",
        scaleTitle: "Current Winning (21+ points) Chance",
    },
    he: {
        rollDice: "להטיל קובייה",
        currentWinningChance: "הסיכויים שלך לזכות",
        preStart: "טרום משחק",
        youWon: "ניצחת!",
        youLose: "הפסדת!",
        satisfiedQuestion: "כמה את/ה מרוצה כרגע?",
        veryDissatisfied: "מאוד לא מרוצה",
        dissatisfied: "לא כל כך מרוצה",
        satisfied: "מרוצה",
        verySatisfied: "מאוד מרוצה",
        continue: "המשך/י",
        goldenQuestion: "שאלת זהב",
        goldenChanceScope: "התייחסו לאחוזים שהוצגו אחרי הטלות 1–5.",
        goldenSubmit: "שליחת תשובה",
        goldenCorrect: "תשובה נכונה!",
        goldenIncorrect: "תשובה שגויה.",
        points: "נקודות",
        sliderReminder: "גרור/י את המחוון למיקום המתאים",
        scaleTitle: "הסיכויים שלך לזכות (21 נקודות ומעלה)",
    },
};

