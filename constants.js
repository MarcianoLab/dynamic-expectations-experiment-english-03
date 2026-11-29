var Trajectory_B_Lose = { diceResults: [2, 2, 2, 6, 5, 3] };
var Trajectory_A_Lose = { diceResults: [4, 5, 5, 1, 2, 3] };
var Trajectory_D_Win = { diceResults: [1, 4, 3, 5, 6, 6] };
var Trajectory_C_Win = { diceResults: [5, 6, 2, 4, 2, 4] };

var GAME_5 = { diceResults: [3, 4, 5, 1, 3, 6] };

var Trajectory_B_Win = { diceResults: [2, 2, 2, 6, 5, 4] };
var Trajectory_A_Win = { diceResults: [4, 5, 5, 1, 2, 6] };
var GAME_8 = { diceResults: [1, 4, 3, 5, 6, 1] };
var GAME_9 = { diceResults: [5, 6, 2, 4, 2, 1] };

var PRACTICE_GAME = { diceResults: [6, 1, 3, 4, 1, 2] };

var Trajectory_early_hill = { diceResults: [6, 6, 1, 2, 3, 2] };
var Trajectory_late_hill = { diceResults: [4, 5, 4, 4, 1, 2] };
var Trajectory_early_valley = { diceResults: [1, 2, 5, 5, 4, 3] };
var Trajectory_late_valley = { diceResults: [3, 3, 2, 3, 6, 3] };

var PREPARED_GAME_LIST = [
    Trajectory_early_hill,
    Trajectory_late_hill,
    Trajectory_early_valley,
    Trajectory_late_valley,
];

var HEBREW = true;
var ENABLE_GAME_SOUNDS = false;

var chances_text_glow_enabled = window.chances_text_glow_enabled || false;
var chances_text_glow_duration_ms = 500;

var chance_loading_animation_enabled = window.chance_loading_animation_enabled || false;
var chance_loading_animation_duration_ms = 2000;

var chance_scale_enabled = window.chance_scale_enabled || false;
var extended_satisfaction_scale_enabled = window.extended_satisfaction_scale_enabled || false;
var final_chance_animation_duration_ms = window.final_chance_animation_duration_ms || 1500;

// Set any of these flags to true to enable the corresponding feature.
const SIGNED_SATISFACTION_SCALE_ENABLED = false;
const ALLOWANCE_ENABLED = false;
const STARTING_ALLOWANCE = 10;
const WIN_POINTS = 2;
const LOSS_POINTS = 1; // Deducted after a loss.
const GOLDEN_QUESTIONS_ENABLED = false;
const GOLDEN_QUESTION_COUNT = 3;
const GOLDEN_CORRECT_POINTS = 5;
const GOLDEN_INCORRECT_POINTS = 0; // Deducted after an incorrect answer.

// Each question is scored against the game that was just completed.
const GOLDEN_QUESTIONS = [
    {
        id: "final_sum",
        en: "What was your final dice total in the game you just played?",
        he: "מה היה סכום הקוביות הסופי במשחק שזה עתה שיחקת?",
        answer: game => game.sum,
    },
    {
        id: "first_roll",
        en: "What number came up on your first roll in the game you just played?",
        he: "איזה מספר יצא בהטלה הראשונה במשחק שזה עתה שיחקת?",
        answer: game => game.diceResults[0],
    },
    {
        id: "last_roll",
        en: "What number came up on your last roll in the game you just played?",
        he: "איזה מספר יצא בהטלה האחרונה במשחק שזה עתה שיחקת?",
        answer: game => game.diceResults.at(-1),
    },
    {
        id: "six_count",
        en: "How many times did you roll a six in the game you just played?",
        he: "כמה פעמים יצא המספר שש במשחק שזה עתה שיחקת?",
        answer: game => game.diceResults.filter(roll => roll === 6).length,
    },
];

var UI_TEXT = {
    en: {
        rollDice: "Roll Dice",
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
        goldenAnswer: "Your answer",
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
        goldenAnswer: "התשובה שלך",
        goldenSubmit: "שליחת תשובה",
        goldenCorrect: "תשובה נכונה!",
        goldenIncorrect: "תשובה שגויה.",
        points: "נקודות",
        sliderReminder: "גרור/י את המחוון למיקום המתאים",
        scaleTitle: "הסיכויים שלך לזכות (21 נקודות ומעלה)",
    },
};

