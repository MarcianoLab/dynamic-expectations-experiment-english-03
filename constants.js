var PRACTICE_GAME = { diceResults: [6, 1, 3, 4, 1, 2] };

// First five rolls from the Dicejack experiment trajectories document, in ID order.
const TRAJECTORY_ROLLS = [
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

var HEBREW = false;
var ENABLE_GAME_SOUNDS = false;

var chances_text_glow_enabled = window.chances_text_glow_enabled || false;
var chances_text_glow_duration_ms = 500;

var chance_loading_animation_enabled = window.chance_loading_animation_enabled || false;
var chance_loading_animation_duration_ms = 2000;

var chance_scale_enabled = window.chance_scale_enabled || false;
var extended_satisfaction_scale_enabled = window.extended_satisfaction_scale_enabled || false;
var final_chance_animation_duration_ms = window.final_chance_animation_duration_ms || 1500;

// Set any of these flags to true to enable the corresponding feature.
const SIGNED_SATISFACTION_SCALE_ENABLED = true;
const ALLOWANCE_ENABLED = true;
const STARTING_ALLOWANCE = 10;
const WIN_POINTS = 2;
const LOSS_POINTS = 1; // Deducted after a loss.
const GOLDEN_QUESTIONS_ENABLED = true;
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

