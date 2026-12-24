var DiceGame = class DiceGame {
    get experimentalUpdatesEnabled() {
        // A stale, pre-update constants.js (e.g. an embedded cached copy) safely
        // uses the old behavior until the matching new constants.js is loaded.
        return typeof ENABLE_EXPERIMENTAL_UPDATES !== "undefined" && ENABLE_EXPERIMENTAL_UPDATES;
    }

    constructor() {
        this.NUM_OF_DICE = 6;
        this.CURRENT_SUM = 0;
        this.TOTAL_WINS = 0;
        this.GAME_LIST = [];
        this.CURRENT_GAME = {};
        this.GAME_DATA = {};
        this.IS_STARTED = false;
        this.ENABLE_GAME_SOUNDS = ENABLE_GAME_SOUNDS;
        this.audioContext = null;
        this.gameStartTime = 0;
        this.HEBREW = HEBREW;
        this.TEXT = this.HEBREW ? UI_TEXT.he : UI_TEXT.en;
        if (
            typeof chance_loading_animation_enabled === "undefined" ||
            typeof chance_loading_animation_duration_ms === "undefined" ||
            typeof chances_text_glow_enabled === "undefined" ||
            typeof chances_text_glow_duration_ms === "undefined" ||
            typeof chance_scale_enabled === "undefined" ||
            typeof extended_satisfaction_scale_enabled === "undefined"
        ) {
            console.error("Missing required configuration: chance_loading_animation_enabled, chance_loading_animation_duration_ms, chances_text_glow_enabled, chances_text_glow_duration_ms, chance_scale_enabled, and extended_satisfaction_scale_enabled must be defined in constants.js");
            throw new Error("Missing configuration in constants.js");
        }
        this.TEXT_ANIMATION_ENABLED = chances_text_glow_enabled;
        this.CHANCES_TEXT_GLOW_DURATION = chances_text_glow_duration_ms;
        this.CHANCE_LOADING_ANIMATION_ENABLED = chance_loading_animation_enabled;
        this.CHANCE_LOADING_DURATION = chance_loading_animation_duration_ms;
        this.CHANCE_SCALE_ENABLED = chance_scale_enabled;
        this.EXTENDED_SATISFACTION_SCALE_ENABLED = extended_satisfaction_scale_enabled;
        this.satisfactionMin = SIGNED_SATISFACTION_SCALE_ENABLED ? -50 : 0;
        this.pointsBalance = 0;
        this.goldenPoints = 0;
        this.isPractice = false;
        this.FINAL_CHANCE_ANIMATION_DURATION = typeof final_chance_animation_duration_ms !== 'undefined' ? final_chance_animation_duration_ms : 1500;
        this.scaleArrow = null;
        this.startTime = 0;
        this.endTime = 0;
        this.app = this.createGeneralElement("div", ["app"], "app");
        this.applyLanguageSettings();

        const body = document.querySelector("body");
        body.append(this.app);

        this.hideQualtricsElements();

        window.addEventListener("resize", () => {
            this.updateCompactDiceScale();
            document.querySelectorAll(".progress-wrapper").forEach((wrapper) => {
                const prob = wrapper.dataset.probability;
                const prog = wrapper.querySelector(".progress");
                if (prob !== undefined && prog) {
                    this.updateProgressBarHeight(wrapper, prog, parseFloat(prob));
                }
            });
        });
    }

    getAudioContext() {
        if (!this.ENABLE_GAME_SOUNDS) return null;

        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;

        if (!this.audioContext) {
            this.audioContext = new AudioContextClass();
        }

        if (this.audioContext.state === "suspended") {
            this.audioContext.resume();
        }

        return this.audioContext;
    }

    playTone(frequency, startTime, duration, volume, type = "sine") {
        const audioContext = this.getAudioContext();
        if (!audioContext) return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime + startTime;
        const endTime = now + duration;

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, endTime);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(endTime + 0.02);
    }

    playChanceSound(probability) {
        if (!this.ENABLE_GAME_SOUNDS) return;

        const chance = Math.max(0, Math.min(100, probability));

        if (chance >= 80) {
            this.playTone(659.25, 0, 0.08, 0.07);
            this.playTone(783.99, 0.08, 0.09, 0.075);
            this.playTone(987.77, 0.17, 0.12, 0.08);
        } else if (chance >= 60) {
            this.playTone(523.25, 0, 0.08, 0.065);
            this.playTone(659.25, 0.09, 0.1, 0.07);
        } else if (chance >= 40) {
            this.playTone(440, 0, 0.07, 0.055, "triangle");
            this.playTone(493.88, 0.08, 0.08, 0.055, "triangle");
        } else if (chance >= 20) {
            this.playTone(246.94, 0, 0.12, 0.075, "triangle");
            this.playTone(220, 0.12, 0.12, 0.07, "triangle");
        } else {
            this.playTone(164.81, 0, 0.12, 0.08, "triangle");
            this.playTone(146.83, 0.12, 0.12, 0.075, "triangle");
            this.playTone(130.81, 0.24, 0.12, 0.07, "triangle");
        }
    }

    playResultSound(isWin) {
        if (!this.ENABLE_GAME_SOUNDS) return;

        if (isWin) {
            this.playTone(523.25, 0, 0.08, 0.1);
            this.playTone(659.25, 0.08, 0.08, 0.11);
            this.playTone(783.99, 0.16, 0.1, 0.12);
            this.playTone(1046.5, 0.27, 0.16, 0.14);
            this.playTone(1318.51, 0.37, 0.22, 0.1);
        } else {
            this.playTone(293.66, 0, 0.2, 0.1, "triangle");
            this.playTone(246.94, 0.18, 0.24, 0.095, "triangle");
            this.playTone(196, 0.4, 0.35, 0.085, "triangle");
        }
    }

    hideQualtricsElements() {
        // Hide Qualtrics header, logo, and question text
        const elementsToHide = [
            "#Header",
            "#Logo",
            ".QuestionText",
            "#Buttons",
            ".QuestionOuter .QuestionText"
        ];

        elementsToHide.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = "none";
            }
        });

        // Make SkinInner full screen
        const skinInner = document.getElementsByClassName("SkinInner")[0];
        if (skinInner) {
            skinInner.style.padding = "0";
            skinInner.style.margin = "0";
        }
    }

    applyLanguageSettings() {
        const direction = this.HEBREW ? "rtl" : "ltr";

        this.app.setAttribute("dir", direction);
        this.app.style.direction = direction;
        this.app.classList.toggle("hebrew", this.HEBREW);

        document.body.setAttribute("dir", direction);
        document.body.style.direction = direction;

        document.documentElement.lang = this.HEBREW ? "he" : "en";
        document.documentElement.dir = direction;
    }

    createTrajectoryGame(trajectoryId, isWin) {
        const firstFiveRolls = TRAJECTORY_ROLLS[trajectoryId - 1];
        const subtotal = firstFiveRolls.reduce((sum, roll) => sum + roll, 0);
        // Trajectories 2 and 5 must finish their losses at exactly 20.
        // For all other outcomes, sample uniformly from compatible die faces.
        const fixedLoss = !isWin && (trajectoryId === 2 || trajectoryId === 5);
        const minRoll = isWin ? Math.max(1, 21 - subtotal) : fixedLoss ? 20 - subtotal : 1;
        const maxRoll = isWin ? 6 : Math.min(6, 20 - subtotal);
        if (minRoll < 1 || minRoll > maxRoll) {
            throw new Error(`Trajectory ${trajectoryId} cannot produce the planned outcome.`);
        }
        const finalRoll = minRoll + Math.floor(Math.random() * (maxRoll - minRoll + 1));
        return {
            diceResults: [...firstFiveRolls, finalRoll],
            isPredefined: `trajectory_${trajectoryId}`,
        };
    }

    createMainGameSchedule() {
        const sampledGameCount = 14;
        if (!Number.isInteger(SAMPLED_TRAJECTORY_WIN_COUNT) ||
            SAMPLED_TRAJECTORY_WIN_COUNT < 0 || SAMPLED_TRAJECTORY_WIN_COUNT > sampledGameCount) {
            throw new Error(`SAMPLED_TRAJECTORY_WIN_COUNT must be a whole number from 0 to ${sampledGameCount}.`);
        }

        const sampledIds = _.shuffle(TRAJECTORY_ROLLS.map((_, index) => index + 1).slice(6))
            .slice(0, sampledGameCount);
        let otherGames;
        const earlyWinConstraint = this.experimentalUpdatesEnabled ? FIRST_SIX_WIN_COUNT : null;
        if (earlyWinConstraint === null) {
            // Original Dicejack 03 generation and shuffle, without an early-win constraint.
            otherGames = _.shuffle([
                ...[1, 3, 4, 6].map(id => this.createTrajectoryGame(id, false)),
                ...sampledIds.map((id, index) => this.createTrajectoryGame(id, index < SAMPLED_TRAJECTORY_WIN_COUNT)),
            ]);
        } else {
            const wins = sampledIds.slice(0, SAMPLED_TRAJECTORY_WIN_COUNT)
                .map(id => this.createTrajectoryGame(id, true));
            const losses = [
                ...[1, 3, 4, 6].map(id => this.createTrajectoryGame(id, false)),
                ...sampledIds.slice(SAMPLED_TRAJECTORY_WIN_COUNT).map(id => this.createTrajectoryGame(id, false)),
            ];
            // Two of the first six positions are reserved for loss trajectories 2 and 5.
            const earlyWins = earlyWinConstraint;
            const earlyLosses = 4 - earlyWins;
            if (!Number.isInteger(earlyWins) || earlyWins < 0 || earlyWins > 4 ||
                earlyWins > wins.length || earlyLosses > losses.length) {
                throw new Error("FIRST_SIX_WIN_COUNT is incompatible with this schedule.");
            }
            const shuffledWins = _.shuffle(wins);
            const shuffledLosses = _.shuffle(losses);
            otherGames = [
                ..._.shuffle([...shuffledWins.slice(0, earlyWins), ...shuffledLosses.slice(0, earlyLosses)]),
                ..._.shuffle([...shuffledWins.slice(earlyWins), ...shuffledLosses.slice(earlyLosses)]),
            ];
        }

        // Choose uniformly among the nonadjacent pairs of positions in games 1–6.
        const earlyPositionPairs = [];
        for (let first = 0; first < 6; first++) {
            for (let second = first + 2; second < 6; second++) {
                earlyPositionPairs.push([first, second]);
            }
        }
        const [first, second] = _.shuffle(earlyPositionPairs)[0];
        const earlyIds = _.shuffle([2, 5]);
        otherGames.splice(first, 0, this.createTrajectoryGame(earlyIds[0], false));
        otherGames.splice(second, 0, this.createTrajectoryGame(earlyIds[1], false));

        return otherGames.map((game, index) => ({ ...game, id: `game${index + 1}` }));
    }

    createGamesSummary() {
        const summary = {};

        Object.keys(this.GAME_DATA).forEach((gameId) => {
            const game = this.GAME_DATA[gameId];
            const rollTimings = {};
            for (let index = 1; index <= this.NUM_OF_DICE; index++) {
                const field = `dice${index}-rt`;
                rollTimings[field] = game[field];
            }
            summary[gameId] = {
                gameId: game.gameId,
                serial_num: game.serial_num,
                source: game.isPredefined,
                diceResults: game.diceResults,
                probabilities: game.probabilities,
                ...rollTimings,
                sum: game.sum,
                result: game.result,
                totalWins: game.totalWins,
                duration: game.duration,
                satisfaction: game.surveyResult,
                satisfactionRt: game.surveyRt,
                satisfactionScaleMin: game.satisfactionScaleMin,
                pointsDelta: game.pointsDelta,
                goldenQuestion: game.goldenQuestion,
            };
        });

        return JSON.stringify(summary);
    }

    writeGameField(game, field, value) {
        const fieldName = source => field === "duration" ? `${source}_duration` : `${source}-${field}`;
        this.writeToLogs(fieldName(game.gameId), value);
        const sourceName = game.isPredefined;
        if (sourceName && sourceName !== "Random") {
            this.writeToLogs(fieldName(sourceName), value);
        }
    }

    initGameArray(isPractice) {
        this.TOTAL_WINS = 0;
        this.CURRENT_SUM = 0;
        this.GAME_DATA = {};
        this.isPractice = isPractice;
        this.pointsBalance = !isPractice && ALLOWANCE_ENABLED ? STARTING_ALLOWANCE : 0;
        this.goldenPoints = 0;
        this.GAME_LIST = isPractice
            ? [{ ...PRACTICE_GAME, id: "practice", isPredefined: "PRACTICE_GAME" }]
            : this.createMainGameSchedule();

        if (GOLDEN_QUESTIONS_ENABLED) {
            if (isPractice) {
                this.GAME_LIST[0].goldenQuestion = PRACTICE_GOLDEN_QUESTION;
            } else {
                this.scheduleGoldenQuestions();
            }
        }
        this.CURRENT_GAME = this.GAME_LIST[0];
    }

    scheduleGoldenQuestions() {
        const selectedGames = _.shuffle(this.GAME_LIST).slice(0, GOLDEN_QUESTIONS.length);
        _.shuffle(GOLDEN_QUESTIONS).forEach((question, index) => {
            selectedGames[index].goldenQuestion = question;
        });
    }

    showDiceScreen() {
        this.displayedChances = [];
        this.app.innerHTML = "";
        this.app.classList.remove("slider-page", "rating-with-game");
        this.app.classList.toggle("compact-game", this.experimentalUpdatesEnabled &&
            KEEP_GAME_VISIBLE_DURING_SATISFACTION && !this.CHANCE_SCALE_ENABLED);
        this.app.classList.toggle("square-bar-bottoms", this.experimentalUpdatesEnabled && SQUARE_BAR_BOTTOMS_ENABLED);
        this.updateCompactDiceScale();
        document.body.classList.add("body-style");
        document.body.style.backgroundColor = "#dddddd";
        document.body.style.height = "100vh";
        const qualtricsElements =
            document.getElementsByClassName("SkinInner")[0];
        if (qualtricsElements) {
            qualtricsElements.style.backgroundColor = "#dddddd";
        }

        this.gameStartTime = performance.now();
        const gameId = this.CURRENT_GAME.id;
        this.GAME_DATA[gameId] = {
            gameId: gameId,
            serial_num: Number(gameId.replace("game", "")),
            isPredefined: this.CURRENT_GAME.isPredefined,
            diceResults: this.CURRENT_GAME.diceResults,
            probabilities: [],
        };
        const numArray = [];
        for (let i = 0; i < this.NUM_OF_DICE; i++) {
            numArray.push(i);
        }
        const dices = numArray.map((num) => {
            return this.createDiceElement(num);
        });
        this.startTime = performance.now();
        const rollBtn = this.createButton("roll", ["roll"], this.TEXT.rollDice);
        rollBtn.addEventListener("click", () => {
            if (rollBtn.disabled || !dices.length || this.CURRENT_GAME.id !== gameId) return;
            this.endTime = performance.now();
            const rt = this.endTime - this.startTime;
            return this.randomDice(
                dices ? dices.shift() : null,
                rollBtn,
                gameId,
                rt,
            );
        });

        const wideContainerDices = this.createContainer("dices", "wide");
        const wideContainerBtn = this.createContainer("btn", "wide");
        const longContainerBtn = this.createContainer("btn", "long");

        longContainerBtn.append(rollBtn);
        wideContainerBtn.append(longContainerBtn);

        const preStartElement = this.createPreStartElement();
        wideContainerDices.append(preStartElement);

        dices.forEach((dice, ind) => {
            const longContainer = this.createContainer(ind, "long");
            const container = this.createContainer(ind, "normal");
            container.append(dice);
            longContainer.append(container);
            wideContainerDices.append(longContainer);
            this.addCurrentScore(ind, longContainer);
            if (ind === 0) return;
            longContainer.classList.add("disable");
        });
        if (this.CHANCE_SCALE_ENABLED) {
            const scale = this.createChanceScale();
            this.app.prepend(scale);
            const initialProbability = this.calculateProbability(0, this.NUM_OF_DICE) * 100;
            this.scaleArrow.style.transition = 'none';
            this.updateScaleArrow(Math.round(initialProbability), false);
            void this.scaleArrow.offsetHeight;
            this.scaleArrow.style.transition = '';
        }
        this.app.append(wideContainerDices);
        this.app.append(wideContainerBtn);
    }

    updateCompactDiceScale() {
        if (!this.app.classList.contains("compact-game")) return;
        // Aim for the original 100px die and 35%-of-viewport chance bars.
        // Leave space for the rating panel on smaller laptop screens so the
        // completed board can slide upward without changing size.
        const viewportHeight = window.innerHeight;
        const styles = window.getComputedStyle(this.app);
        const innerWidth = (this.app.clientWidth || window.innerWidth)
            - (parseFloat(styles.paddingLeft) || 0) - (parseFloat(styles.paddingRight) || 0);
        const availableWidth = innerWidth;
        const scale = Math.max(0.25, Math.min(1,
            (Math.min(180, availableWidth * 0.12) - 8) / 100, viewportHeight / 700));
        const ratingSpace = viewportHeight <= 550 ? 290 : 350;
        const originalBarHeight = Math.min(352, viewportHeight * 0.35 + 52);
        const availableBarHeight = viewportHeight - 100 * scale - ratingSpace;
        const barHeight = Math.max(82, Math.min(originalBarHeight, availableBarHeight));
        this.app.style.setProperty("--compact-die-zoom", String(scale));
        this.app.style.setProperty("--compact-bar-height", barHeight + "px");
    }

    showSliderScreen(gameId) {
        const board = this.app.querySelector("#wide-containerdices");
        if (this.app.classList.contains("compact-game") && board) {
            // Keep the real, completed board. Only replace the roll controls.
            const previousTop = board.getBoundingClientRect().top;
            this.app.querySelector("#wide-containerbtn")?.remove();
            this.app.classList.add("slider-page", "rating-with-game");
            // Keep completed dice dimmed exactly as they were at the outcome.
            // Restore the exact percentages previously displayed; no new probability is calculated.
            board.querySelectorAll(".progress-text").forEach(el => el.style.display = "");
            board.querySelectorAll(".chance-text").forEach(el => el.style.display = "none");
            const slider = this.createCustomSlider(gameId);
            this.app.append(slider);
            const delta = previousTop - board.getBoundingClientRect().top;
            if (SATISFACTION_TRANSITION_MS > 0 &&
                !window.matchMedia("(prefers-reduced-motion: reduce)").matches && board.animate) {
                board.animate([{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
                    { duration: SATISFACTION_TRANSITION_MS, easing: "ease-out" });
                slider.animate([{ transform: `translateY(${Math.max(18, delta)}px)`, opacity: 1 }, { transform: "translateY(0)", opacity: 1 }],
                    { duration: SATISFACTION_TRANSITION_MS, easing: "ease-out" });
            }
        } else {
            this.app.innerHTML = "";
            this.app.classList.remove("compact-game", "rating-with-game");
            this.app.classList.add("slider-page");
            this.app.append(this.createCustomSlider(gameId));
        }
    }

    startNextGame() {
        this.GAME_LIST.shift();

        if (this.GAME_LIST.length > 0) {
            this.CURRENT_GAME = this.GAME_LIST[0];
            this.CURRENT_SUM = 0;
            this.showDiceScreen();
        } else {
            this.app.innerHTML = "";
            this.app.classList.remove("slider-page", "compact-game", "rating-with-game");
            const qualtricsElements =
                document.getElementsByClassName("SkinInner")[0];
            if (qualtricsElements) {
                qualtricsElements.style.backgroundColor = "#fff";
            }
            document.body.style.backgroundColor = "#fff";
            this.showQualtricsElements();
            window.postMessage("next", "*");
        }
    }

    showQualtricsElements() {
        // Show Qualtrics elements again when game ends
        const elementsToShow = [
            "#Header",
            "#Logo",
            ".QuestionText",
            "#Buttons",
            ".QuestionOuter .QuestionText"
        ];

        elementsToShow.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = "";
            }
        });
    }

    createGeneralElement(element, classes, id) {
        const newElement = document.createElement(element);
        newElement.classList.add(...classes);
        newElement.id = id;
        return newElement;
    }

    createContainer(id, containerType) {
        const className = containerType + "-container";
        const container = this.createGeneralElement(
            "div",
            [className],
            className + id
        );
        if (containerType === "wide") {
            container.style.direction = this.HEBREW ? "rtl" : "ltr";
        }
        return container;
    }

    createButton(id, classes, text) {
        const button = this.createGeneralElement("button", classes, "btn" + id);
        button.innerText = text;
        return button;
    }

    createProgressBar(id, showChanceText = false) {
        const classes = ["progress-wrapper", "progress", "progress-text"];
        const elements = classes.map((className) => {
            return this.createGeneralElement(
                "div",
                [className],
                className + id
            );
        });
        const [progressWrapper, progress, progressText] = elements;
        progressText.innerText = "0%";
        progressWrapper.appendChild(progress);
        progress.appendChild(progressText);

        if (this.CHANCE_SCALE_ENABLED) {
            progressWrapper.style.display = "none";
        }

        if (showChanceText) {
            const textContainer = this.createGeneralElement(
                "div",
                ["text-container"],
                `text-container-${id}`
            );
            const chanceText = this.createGeneralElement(
                "div",
                ["chance-text"],
                `chance-text-${id}`
            );
            chanceText.innerHTML = this.TEXT.currentWinningChance;
            chanceText.style.fontSize = "17px";
            chanceText.style.marginBottom = "10px";

            textContainer.appendChild(chanceText);
            textContainer.appendChild(progressText);
            progress.innerHTML = '';
            progress.appendChild(textContainer);
        }

        return { progressWrapper, progress, progressText };
    }

    createChanceScale() {
        const wrapper = this.createGeneralElement("div", ["chance-scale-wrapper"], "chance-scale");

        const title = this.createGeneralElement("div", ["chance-scale-title"], "scale-title");
        title.textContent = this.TEXT.scaleTitle;

        const barArea = this.createGeneralElement("div", ["chance-scale-bar-area"], "scale-bar-area");

        const arrowTrack = this.createGeneralElement("div", ["chance-scale-arrow-track"], "scale-arrow-track");
        const arrow = this.createGeneralElement("div", ["chance-scale-arrow"], "scale-arrow");
        const arrowLabel = this.createGeneralElement("div", ["chance-scale-arrow-label"], "scale-arrow-label");
        arrowLabel.textContent = "0%";
        arrow.appendChild(arrowLabel);
        arrowTrack.appendChild(arrow);

        const bar = this.createGeneralElement("div", ["chance-scale-bar"], "scale-bar");

        const ticksContainer = this.createGeneralElement("div", ["chance-scale-ticks"], "scale-ticks");
        const tickGroups = [];

        for (let i = 0; i <= 100; i += 10) {
            const tickGroup = this.createGeneralElement("div", ["chance-scale-tick-group"], `scale-tick-group-${i}`);
            tickGroup.style.left = `${i}%`;

            const tickMark = this.createGeneralElement("div", ["chance-scale-tick-mark"], `scale-tick-${i}`);
            const tickLabel = this.createGeneralElement("span", ["chance-scale-tick-label"], `scale-label-${i}`);
            tickLabel.textContent = i + "%";

            tickGroup.appendChild(tickMark);
            tickGroup.appendChild(tickLabel);
            ticksContainer.appendChild(tickGroup);

            tickGroups.push({ element: tickGroup, percentage: i });
        }

        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                const width = entry.contentRect.width;
                const dpr = window.devicePixelRatio || 1;
                tickGroups.forEach(tick => {
                    // Snap to physical pixel boundaries by rounding in physical space first
                    const physicalPos = Math.round((tick.percentage / 100) * width * dpr);
                    const cssPos = physicalPos / dpr;
                    tick.element.style.left = `${cssPos}px`;
                });
            }
        });
        resizeObserver.observe(ticksContainer);

        barArea.appendChild(arrowTrack);
        barArea.appendChild(bar);
        barArea.appendChild(ticksContainer);

        wrapper.appendChild(title);
        wrapper.appendChild(barArea);

        this.scaleArrow = arrow;
        this.scaleArrowLabel = arrowLabel;
        this.scaleArrowCurrentValue = 0;
        return wrapper;
    }

    updateScaleArrow(probability, animate = true) {
        if (!this.scaleArrow) return;
        this.scaleArrow.style.left = `${probability}%`;

        if (!this.scaleArrowLabel) return;

        const to = Math.round(probability);

        if (!animate) {
            this.scaleArrowLabel.textContent = to + "%";
            this.scaleArrowCurrentValue = to;
            return;
        }

        const from = this.scaleArrowCurrentValue !== undefined ? this.scaleArrowCurrentValue : 0;
        const duration = 400; // ms — matches the CSS transition duration
        const startTime = performance.now();

        // Cancel any in-progress animation
        if (this._arrowLabelRaf) cancelAnimationFrame(this._arrowLabelRaf);

        const animationStep = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // ease-out cubic to match CSS ease-out feel
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(from + (to - from) * eased);
            this.scaleArrowLabel.textContent = current + "%";
            if (progress < 1) {
                this._arrowLabelRaf = requestAnimationFrame(animationStep);
            } else {
                this.scaleArrowCurrentValue = to;
                this._arrowLabelRaf = null;
            }
        };

        this._arrowLabelRaf = requestAnimationFrame(animationStep);
    }

    updateProgressBarHeight(progressWrapper, progress, probability) {
        if (!progressWrapper || !progress) return;
        progressWrapper.dataset.probability = probability;
        if (this.app.classList.contains("compact-game")) {
            // Use one common bar-height scale for every stage of the round.
            const barRange = Math.max(20, progressWrapper.clientHeight - 52);
            progress.style.height = ((probability / 100) * barRange) + "px";
            return;
        }
        const scaleEl = this.CHANCE_SCALE_ENABLED ? document.querySelector('.chance-scale-wrapper') : null;
        const scaleBottom = scaleEl ? scaleEl.getBoundingClientRect().bottom : 0;
        const barBottom = progressWrapper.getBoundingClientRect().bottom || (window.innerHeight * 0.7);
        const textContainer = progress.querySelector('.text-container');
        const textHeight = textContainer ? Math.max(textContainer.offsetHeight, Math.abs(textContainer.offsetTop || 0)) : 100;
        const availableHeight = Math.max(20, barBottom - scaleBottom - textHeight - 15);
        const standardMaxHeight = window.innerHeight * 0.35;
        const maxProgressHeight = Math.max(15, Math.min(standardMaxHeight, availableHeight));
        progress.style.height = ((probability / 100) * maxProgressHeight) + "px";
    }

    createDiceElement(id) {
        const dice = this.createGeneralElement("div", ["dice"], "dice" + id);
        const faces = ["front", "back", "left", "right", "top", "bottom"];
        faces.forEach((face, _) => {
            const faceDiv = this.createGeneralElement(
                "div",
                ["face", face],
                face + id
            );
            dice.appendChild(faceDiv);
        });
        return dice;
    }

    setContainerDisable(diceId) {
        const normalContainer = "#normal-container";
        const longContainer = "#long-container";
        const currentNormalDiceContainer = document.querySelector(
            normalContainer + diceId
        );
        const nextLongDiceContainer = document.querySelector(
            longContainer + `${Number(diceId) + 1}`
        );
        const nextNormalDiceContainer = document.querySelector(
            normalContainer + `${Number(diceId) + 1}`
        );
        currentNormalDiceContainer.classList.add("disable");
        if (!nextLongDiceContainer) return;
        nextLongDiceContainer.classList.remove("disable");
        nextNormalDiceContainer.classList.remove("disable");
    }

    rollDice(random, dice) {
        const xRotation = 1440 + Math.random() * 360;
        const yRotation = 1440 + Math.random() * 360;

        void dice.offsetHeight;

        dice.style.transform = `rotateX(${xRotation}deg) rotateY(${yRotation}deg)`;

        setTimeout(() => {
            this.setFinalPosition(random, dice);
        }, 200);
    }

    setFinalPosition(random, dice) {
        dice.style.transition = "transform 0.2s ease-out";

        switch (random) {
            case 1:
                dice.style.transform = "rotateX(0deg) rotateY(0deg)";
                break;
            case 6:
                dice.style.transform = "rotateX(180deg) rotateY(0deg)";
                break;
            case 2:
                dice.style.transform = "rotateX(-90deg) rotateY(0deg)";
                break;
            case 5:
                dice.style.transform = "rotateX(90deg) rotateY(0deg)";
                break;
            case 3:
                dice.style.transform = "rotateX(0deg) rotateY(90deg)";
                break;
            case 4:
                dice.style.transform = "rotateX(0deg) rotateY(-90deg)";
                break;
        }
    }

    calculateProbability(currentSum, remainingDice, targetSum = 21) {
        if (currentSum >= targetSum) return 1;
        if (remainingDice === 0) return currentSum >= targetSum ? 1 : 0;

        let favorableOutcomes = 0;
        const totalOutcomes = Math.pow(6, remainingDice);

        function countFavorableOutcomes(sum, diceLeft) {
            if (diceLeft === 0) {
                if (sum >= targetSum) favorableOutcomes++;
                return;
            }
            for (let i = 1; i <= 6; i++) {
                countFavorableOutcomes(sum + i, diceLeft - 1);
            }
        }

        countFavorableOutcomes(currentSum, remainingDice);
        return favorableOutcomes / totalOutcomes;
    }

    createPreStartElement() {
        const longContainer = this.createContainer("pre-start", "long");
        const container = this.createContainer("pre-start", "normal");

        const circle = this.createGeneralElement(
            "div",
            ["dice", "circle"],
            "pre-start-circle"
        );
        circle.innerText = this.TEXT.preStart;

        const { progressWrapper, progress, progressText } = this.createProgressBar("pre-start", true);

        longContainer.append(progressWrapper);
        container.append(circle);
        longContainer.append(container);
        this.addCurrentScore("pre-start", longContainer, "visible");

        if (this.HEBREW) {
            longContainer.style.marginLeft = "20px";
        } else {
            longContainer.style.marginRight = "20px";
        }

        const initialProbability = this.calculateProbability(0, this.NUM_OF_DICE) * 100;
        progressText.textContent = Math.round(initialProbability) + "%";
        requestAnimationFrame(() => {
            this.updateProgressBarHeight(progressWrapper, progress, initialProbability);
        });

        return longContainer;
    }

    getRollResult(diceId) {
        const roll = this.CURRENT_GAME.diceResults[diceId];
        this.CURRENT_SUM += roll;
        return roll;
    }

    randomDice(dice, rollBtn, gameId, rt) {
        if (!dice || rollBtn.disabled || this.CURRENT_GAME.id !== gameId) return;
        rollBtn.disabled = true; // Lock immediately, including synthetic repeated clicks.
        if (!this.IS_STARTED) {
            const preStartNormalContainer = document.querySelector(
                "#normal-containerpre-start"
            );
            preStartNormalContainer.classList.add("disable");
            this.IS_STARTED = true;
        }
        const diceId = dice.id.slice(-1);
        const random = this.getRollResult(diceId);
        const longDiceContainer = document.querySelector(
            "#long-container" + diceId
        );
        this.rollDice(random, dice);
        setTimeout(() => {
            this.changeCurrentScore(diceId);
            this.GAME_DATA[gameId][`dice${parseInt(diceId) + 1}-rt`] = rt;

            const remainingDice = this.NUM_OF_DICE - parseInt(diceId) - 1;

            if (remainingDice <= 0) {
                this.setContainerDisable(diceId);
                const isWin = this.CURRENT_SUM >= 21;
                this.GAME_DATA[gameId].probabilities.push(isWin ? 100 : 0);
                this.finishGame(rollBtn, gameId, dice);
            } else {
                const { progressWrapper, progress, progressText } = this.createProgressBar(diceId, true);
                longDiceContainer.prepend(progressWrapper);

                const probability = this.calculateProbability(this.CURRENT_SUM, remainingDice) * 100;

                const currentGame = this.GAME_DATA[gameId];
                currentGame.probabilities.push(Math.round(probability));

                // Hide all other progress texts and spinners
                document.querySelectorAll('.progress-text').forEach(el => {
                    if (el !== progressText) {
                        el.style.display = 'none';
                    }
                });
                document.querySelectorAll('.chance-spinner').forEach(el => el.remove());

                // Hide all other chance texts
                const currentChanceText = progress.querySelector('.chance-text');
                document.querySelectorAll('.chance-text').forEach(el => {
                    if (el !== currentChanceText) {
                        el.style.display = 'none';
                    }
                });

                const finishRollStep = () => {
                    this.setContainerDisable(diceId);
                    const unlock = () => {
                        if (rollBtn.isConnected && this.CURRENT_GAME.id === gameId) {
                            rollBtn.disabled = false;
                        }
                    };
                    if (this.experimentalUpdatesEnabled && ROLL_COOLDOWN_MS > 0) setTimeout(unlock, ROLL_COOLDOWN_MS);
                    else unlock();
                };

                const showChanceResult = () => {
                    void progress.offsetHeight;
                    const displayedChance = this.CHANCE_SCALE_ENABLED
                        ? Math.round(probability)
                        : Math.floor(probability);
                    this.displayedChances.push(displayedChance);
                    progressText.textContent = displayedChance + "%";
                    progressText.style.display = "";

                    this.updateProgressBarHeight(progressWrapper, progress, probability);

                    if (this.CHANCE_SCALE_ENABLED) {
                        this.updateScaleArrow(probability);
                    }

                    this.playChanceSound(probability);

                    // Yellow glow animation on the chance label and percentage text
                    if (this.TEXT_ANIMATION_ENABLED) {
                        rollBtn.disabled = true;
                        [progressText, currentChanceText].forEach(el => {
                            if (!el) return;
                            el.classList.remove('progress-text-glow', 'chance-text-glow');
                            void el.offsetWidth; // force reflow so animation restarts
                            el.classList.add(progressText === el ? 'progress-text-glow' : 'chance-text-glow');
                        });

                        setTimeout(() => {
                            finishRollStep();
                        }, this.CHANCES_TEXT_GLOW_DURATION);
                    } else {
                        finishRollStep();
                    }
                };

                if (this.CHANCE_LOADING_ANIMATION_ENABLED && !this.CHANCE_SCALE_ENABLED) {
                    progress.style.height = "0px";
                    progressText.style.display = "none";
                    rollBtn.disabled = true;

                    const textContainer = progress.querySelector('.text-container');
                    const spinner = this.createGeneralElement("div", ["chance-spinner"], `spinner-${diceId}`);
                    if (textContainer) {
                        textContainer.appendChild(spinner);
                    }

                    setTimeout(() => {
                        if (spinner && spinner.parentNode) {
                            spinner.parentNode.removeChild(spinner);
                        }
                        showChanceResult();
                    }, this.CHANCE_LOADING_DURATION);
                } else {
                    showChanceResult();
                }
            }

        }, 425);
    }

    finishGame(rollBtn, gameId, dice) {
        const isWin = this.CURRENT_SUM >= 21;
        const game = this.GAME_DATA[gameId];
        if (game.result !== undefined) return;
        let resultText;
        let resultTextColor;
        if (isWin) {
            this.TOTAL_WINS += 1;
            resultText = this.TEXT.youWon;
            resultTextColor = this.experimentalUpdatesEnabled && COLORED_OUTCOMES_ENABLED
                ? "#16733b" : this.CHANCE_SCALE_ENABLED ? "green" : "#012060";
        } else {
            resultText = this.TEXT.youLose;
            resultTextColor = this.experimentalUpdatesEnabled && COLORED_OUTCOMES_ENABLED
                ? "#b91c1c" : this.CHANCE_SCALE_ENABLED ? "red" : "#012060";
        }

        const diceId = dice.id.slice(-1);
        const longDiceContainer = document.querySelector(
            "#long-container" + diceId
        );

        const resultElement = this.createGeneralElement(
            "h2",
            ["modal-text"],
            "result-text"
        );
        resultElement.innerText = resultText;
        resultElement.style.color = resultTextColor;
        if (ALLOWANCE_ENABLED && !this.isPractice) {
            game.pointsDelta = isWin ? WIN_POINTS : -LOSS_POINTS;
            this.pointsBalance += game.pointsDelta;
            resultElement.append(" ", this.createPointsChange(game.pointsDelta));
        }

        if (this.CHANCE_SCALE_ENABLED) {
            const scaleWrapper = document.getElementById('chance-scale');
            if (scaleWrapper) {
                resultElement.style.position = 'absolute';
                resultElement.style.bottom = '100%';
                resultElement.style.margin = '0';
                resultElement.style.marginBottom = '20px';
                resultElement.style.width = 'max-content';
                scaleWrapper.prepend(resultElement);
            }
        } else if (this.app.classList.contains("compact-game")) {
            const resultSlot = this.createGeneralElement("div", ["compact-result-slot"], "");
            resultSlot.append(resultElement);
            longDiceContainer.prepend(resultSlot);
        } else {
            longDiceContainer.prepend(resultElement);
        }

        // Hide all progress texts and chance texts
        document.querySelectorAll('.progress-text').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.chance-text').forEach(el => el.style.display = 'none');

        // Move arrow to 0 or 100
        if (this.CHANCE_SCALE_ENABLED) {
            this.updateScaleArrow(isWin ? 100 : 0);
        }

        game.sum = this.CURRENT_SUM;
        game.result = isWin ? "win" : "loss";
        game.totalWins = this.TOTAL_WINS;

        this.IS_STARTED = false;
        this.playResultSound(isWin);

        setTimeout(() => {
            this.GAME_DATA[gameId].duration = Math.round(performance.now() - this.gameStartTime);
            this.showSliderScreen(gameId);
        }, this.FINAL_CHANCE_ANIMATION_DURATION);
    }

    createPointsChange(points) {
        const change = document.createElement("span");
        const amount = document.createElement("bdi");
        amount.dir = "ltr";
        amount.textContent = points >= 0 ? `+${points}` : String(points);
        change.append(amount, ` ${this.TEXT.points}`);
        return change;
    }

    showGoldenQuestion(game, question) {
        this.app.innerHTML = "";
        this.app.classList.remove("compact-game", "rating-with-game");
        const panel = this.createGeneralElement("form", ["slider-parent", "golden-question"], "golden-question");
        const title = this.createGeneralElement("h2", [], "golden-title");
        title.textContent = this.TEXT.goldenQuestion;
        const language = this.HEBREW ? "he" : "en";
        const answers = this.createGeneralElement("fieldset", ["golden-answers"], "golden-answers");
        const prompt = document.createElement("legend");
        prompt.textContent = question[language];
        const scope = this.createGeneralElement("p", ["golden-scope"], "golden-scope");
        scope.textContent = this.TEXT.goldenChanceScope;
        answers.setAttribute("aria-describedby", scope.id);
        answers.append(prompt, scope);
        question.choices[language].forEach((choice, index) => {
            const letter = (this.HEBREW ? ["א", "ב", "ג"] : ["A", "B", "C"])[index];
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "golden-answer";
            input.value = String(index + 1);
            input.required = true;
            label.append(input, `${letter}. ${choice}`);
            answers.append(label);
        });

        const submit = this.createButton("golden-submit", ["roll"], this.TEXT.goldenSubmit);
        submit.type = "submit";
        panel.append(title, answers, submit);
        this.app.append(panel);
        title.tabIndex = -1;
        title.focus();
        const startTime = performance.now();

        panel.addEventListener("submit", event => {
            event.preventDefault();
            const answer = panel.querySelector('input[name="golden-answer"]:checked');
            if (game.goldenQuestion || !answer) return;
            const response = Number(answer.value);
            const correct = response === question.answer(this.displayedChances);
            const points = this.isPractice ? 0
                : correct ? GOLDEN_CORRECT_POINTS : (-GOLDEN_INCORRECT_POINTS || 0);
            this.goldenPoints += points;
            this.pointsBalance += points;
            game.goldenQuestion = {
                id: question.id,
                response,
                correct,
                points,
                rt: performance.now() - startTime,
            };
            this.writeGameField(game, "goldenQuestion", JSON.stringify(game.goldenQuestion));
            const feedback = document.createElement("p");
            feedback.setAttribute("role", "status");
            feedback.textContent = correct ? this.TEXT.goldenCorrect : this.TEXT.goldenIncorrect;
            if (!this.isPractice) {
                feedback.append(" ", this.createPointsChange(points));
            }
            const next = this.createButton("golden-next", ["roll"], this.TEXT.continue);
            next.type = "button";
            next.addEventListener("click", () => this.completeGame(), { once: true });
            panel.replaceChildren(title, feedback, next);
            next.focus();
        });
    }

    completeGame() {
        // Save each completed game independently, including its raw timing fields.
        const game = this.GAME_DATA[this.CURRENT_GAME.id];
        this.writeToLogs(`${game.gameId}_json`, JSON.stringify(game));

        if (this.GAME_LIST.length === 1) {
            // Independently count completed outcomes using ordinary loops, avoiding
            // runtime-dependent Object.values behavior in embedded survey pages.
            let completed = 0;
            let wins = 0;
            const gameIds = Object.keys(this.GAME_DATA);
            for (let index = 0; index < gameIds.length; index++) {
                const result = this.GAME_DATA[gameIds[index]].result;
                if (result === "win" || result === "loss") completed++;
                if (result === "win") wins++;
            }
            if (wins !== this.TOTAL_WINS) {
                console.warn("Dicejack win count discrepancy", this.TOTAL_WINS, wins);
            }
            this.TOTAL_WINS = wins;
            if (this.isPractice) {
                this.writeToLogs("practice_totalWins", wins);
            } else {
                // Use a scoped name as well as the original field for compatibility.
                this.writeToLogs("main_totalWins", wins);
                this.writeToLogs("main_games_completed", completed);
                this.writeToLogs("totalWins", wins);
            }
            this.writeToLogs(this.isPractice ? "practice_games_summary" : "games_summary", this.createGamesSummary());
            if (!this.isPractice && (ALLOWANCE_ENABLED || GOLDEN_QUESTIONS_ENABLED)) {
                this.writeToLogs("final_points", this.pointsBalance);
                if (GOLDEN_QUESTIONS_ENABLED) this.writeToLogs("golden_points", this.goldenPoints);
            }
        }
        this.startNextGame();
    }

    createCircle(color, left, isMovable = false) {
        const circle = this.createGeneralElement(
            "div",
            ["circle-slider", `${color}`],
            isMovable ? "sliderThumb" : ""
        );
        circle.style.left = left;
        return circle;
    }

    createLabel(text, left) {
        const label = this.createGeneralElement("div", ["label"], "");
        label.textContent = text;
        label.style.left = left;
        return label;
    }

    createCustomSlider(gameId) {

        const parent = this.createGeneralElement(
            "div",
            ["slider-parent"],
            "slider-parent"
        );
        const title = this.createGeneralElement("h2", [], "slider-title");
        title.textContent = this.TEXT.satisfiedQuestion;

        const sliderContainer = this.createGeneralElement(
            "div",
            ["slider-container"],
            "sliderContainer"
        );

        const track = this.createGeneralElement(
            "div",
            ["slider-track"],
            "sliderTrack"
        );
        const thumb = this.createCircle("yellow", "50%", true);
        let currentSliderValue = this.satisfactionMin + 50;
        const minLabel = this.createLabel(this.TEXT.veryDissatisfied, "0%");
        const maxLabel = this.createLabel(this.TEXT.verySatisfied, "100%");
        const valueDisplay = SIGNED_SATISFACTION_SCALE_ENABLED
            ? this.createGeneralElement("output", ["satisfaction-value"], "satisfaction-value")
            : null;
        if (valueDisplay) {
            valueDisplay.dir = "ltr";
            valueDisplay.textContent = String(currentSliderValue);
            thumb.appendChild(valueDisplay);
            sliderContainer.classList.add("signed-satisfaction-scale");
            const minValue = document.createElement("span");
            const maxValue = document.createElement("span");
            minValue.textContent = "−50";
            maxValue.textContent = "50";
            minLabel.prepend(minValue);
            maxLabel.prepend(maxValue);
        }
        const sliderElements = [
            track,
            this.createCircle("black", "0%"),
            minLabel,
        ];

        if (this.EXTENDED_SATISFACTION_SCALE_ENABLED) {
            sliderElements.push(
                this.createCircle("black", "33.33%"),
                this.createLabel(this.TEXT.dissatisfied, "33.33%"),
                this.createCircle("black", "66.67%"),
                this.createLabel(this.TEXT.satisfied, "66.67%")
            );
        }

        sliderElements.push(
            this.createCircle("black", "100%"),
            maxLabel,
            thumb
        );

        sliderElements.forEach((element) => {
            sliderContainer.appendChild(element);
        });

        const button = this.createGeneralElement(
            "button",
            ["roll"],
            "continueBtn"
        );
        button.textContent = this.TEXT.continue;
        button.disabled = true;

        const reminder = this.createGeneralElement(
            "div",
            ["reminder"],
            "reminderText"
        );
        reminder.textContent = this.TEXT.sliderReminder;

        parent.append(title, sliderContainer, button, reminder);
        const startTime = performance.now();

        let hasMoved = false;
        let sliderReady = false;
        let reminderTimeout;
        const revealSlider = () => {
            if (!parent.isConnected) return;
            sliderReady = true;
            sliderContainer.style.visibility = "";
            sliderContainer.inert = false;
            button.style.visibility = "";
            reminderTimeout = setTimeout(() => {
                if (!hasMoved && parent.isConnected) reminder.style.display = "block";
            }, 4000);
        };
        const sliderDelay = this.experimentalUpdatesEnabled ? SATISFACTION_SLIDER_DELAY_MS : 0;
        if (sliderDelay > 0) {
            sliderContainer.style.visibility = "hidden";
            sliderContainer.inert = true;
            button.style.visibility = "hidden";
            // Wait for the question to be mounted before starting the visible delay.
            requestAnimationFrame(() => setTimeout(revealSlider, sliderDelay));
        } else {
            // Original behavior: the slider appears immediately with the question.
            sliderReady = true;
            reminderTimeout = setTimeout(() => {
                if (!hasMoved && parent.isConnected) reminder.style.display = "block";
            }, 4000);
        }

        sliderContainer.addEventListener("mousedown", (e) => {
            if (!sliderReady) return;
            e.preventDefault();
            thumb.style.transition = "none";
            if (!hasMoved) {
                hasMoved = true;
                button.disabled = false;
                reminder.style.display = "none";
                clearTimeout(reminderTimeout);
            }

            const rect = sliderContainer.getBoundingClientRect();

            const setThumbPosition = (clientX) => {
                let x = clientX - rect.left;
                x = Math.max(0, Math.min(rect.width, x));
                const percent = (x / rect.width) * 100;
                thumb.style.left = `${percent}%`;
                currentSliderValue = this.satisfactionMin + Math.round(percent);
                if (valueDisplay) {
                    valueDisplay.textContent = String(currentSliderValue);
                }
            };

            setThumbPosition(e.clientX);

            const onMouseMove = (moveEvent) => {
                setThumbPosition(moveEvent.clientX);
            };

            const onMouseUp = () => {
                thumb.style.transition = "left 0.2s ease";
                document.removeEventListener("mousemove", onMouseMove);
                document.removeEventListener("mouseup", onMouseUp);
            };

            document.addEventListener("mousemove", onMouseMove);
            document.addEventListener("mouseup", onMouseUp);
        });

        button.addEventListener("click", () => {
            if (button.disabled) return;
            button.disabled = true;
            const endTime = performance.now();
            const rt = endTime - startTime;
            const currentGame = this.GAME_DATA[gameId];
            currentGame.surveyResult = currentSliderValue;
            currentGame.surveyRt = rt;
            if (SIGNED_SATISFACTION_SCALE_ENABLED) {
                currentGame.satisfactionScaleMin = this.satisfactionMin;
            }
            Object.entries(currentGame).forEach(([field, value]) => {
                this.writeGameField(currentGame, field, value);
            });
            const question = this.CURRENT_GAME.goldenQuestion;
            if (question) {
                this.showGoldenQuestion(currentGame, question);
            } else {
                this.completeGame();
            }
        });

        return parent;
    }

    addCurrentScore(diceId, longContainer, visibility = "hidden") {
        const currentScore = this.createGeneralElement(
            "p",
            [],
            "current-score" + diceId
        );
        const maxScore = this.createGeneralElement(
            "b",
            ["current-score"],
            "max-score" + diceId
        );
        const boldScore = this.createGeneralElement(
            "b",
            ["bold-score"],
            "bold-score" + diceId
        );

        maxScore.textContent = "/21";
        boldScore.textContent = "0";
        currentScore.appendChild(boldScore);
        currentScore.appendChild(maxScore);
        currentScore.style.visibility = visibility;
        longContainer.append(currentScore);
    }

    changeCurrentScore(diceId) {
        const boldScore = document.querySelector("#bold-score" + diceId);
        const currentScore = document.querySelector("#current-score" + diceId);
        boldScore.innerText = this.CURRENT_SUM;
        currentScore.style.visibility = "visible";
    }

    createModal(text, textColor, gameId) {
        const modal = this.createGeneralElement("div", ["modal"], "modal");
        const modalContent = this.createGeneralElement(
            "div",
            ["modal-inner"],
            "modal-inner"
        );
        const continueButton = this.createButton(
            "close",
            ["modal-btn"],
            this.TEXT.continue
        );
        continueButton.addEventListener("click", () => {
            modal.classList.remove("open");
            this.showSliderScreen(gameId);
        });

        const modalText = this.createGeneralElement(
            "h2",
            ["modal-text"],
            "modal-text"
        );
        modalText.innerText = text;
        modalText.style.color = textColor;
        modalContent.appendChild(modalText);
        modalContent.appendChild(continueButton);
        modal.appendChild(modalContent);
        return modal;
    }

    writeToLogs(field, value) {
        window.console.log(field, ":", value);
        window.postMessage([field, value], "*");
    }
}
