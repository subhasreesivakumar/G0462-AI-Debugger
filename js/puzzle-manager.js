// Selects and tracks puzzles without owning the game's score.
class PuzzleManager {
  constructor(puzzles) {
    this.puzzles = [];
    this.completedPuzzleIds = new Set();
    this.currentPuzzle = null;
    this.selectedDifficulty = null;
    this.selectedLevel = null;
    this.selectedCategory = null;
    this.loadPuzzles(puzzles);
  }

  loadPuzzles(puzzles) {
    if (!Array.isArray(puzzles)) {
      throw new TypeError("Puzzle data must be an array.");
    }

    const knownIds = new Set();
    puzzles.forEach((puzzle, index) => {
      if (!puzzle || typeof puzzle !== "object") {
        throw new TypeError(`Puzzle at index ${index} must be an object.`);
      }

      if (typeof puzzle.puzzleId !== "string" || puzzle.puzzleId.length === 0) {
        throw new Error(`Puzzle at index ${index} needs a unique puzzleId.`);
      }
      if (knownIds.has(puzzle.puzzleId)) {
        throw new Error(`Duplicate puzzleId: ${puzzle.puzzleId}`);
      }
      knownIds.add(puzzle.puzzleId);

      if (
        typeof puzzle.title !== "string" ||
        typeof puzzle.question !== "string" ||
        typeof puzzle.codeSnippet !== "string" ||
        typeof puzzle.explanation !== "string" ||
        typeof puzzle.category !== "string"
      ) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" is missing required text.`);
      }

      if (!["EASY", "MEDIUM", "HARD"].includes(puzzle.difficulty)) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" has an invalid difficulty.`);
      }
      if (
        !Array.isArray(puzzle.levels) ||
        puzzle.levels.length === 0 ||
        !puzzle.levels.every((level) => typeof level === "string" && level.length > 0)
      ) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" needs at least one valid level.`);
      }
      if (!Array.isArray(puzzle.choices) || puzzle.choices.length !== 3) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" must have exactly three choices.`);
      }

      const choiceIds = new Set();
      puzzle.choices.forEach((choice) => {
        if (
          !choice ||
          typeof choice.id !== "string" ||
          typeof choice.text !== "string" ||
          choiceIds.has(choice.id)
        ) {
          throw new Error(`Puzzle "${puzzle.puzzleId}" has an invalid or duplicate choice.`);
        }
        choiceIds.add(choice.id);
      });

      if (!choiceIds.has(puzzle.correctAnswer)) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" has no matching correct answer.`);
      }
      if (!Number.isInteger(puzzle.pointsReward) || puzzle.pointsReward <= 0) {
        throw new Error(`Puzzle "${puzzle.puzzleId}" needs a positive integer pointsReward.`);
      }
    });

    this.puzzles = puzzles.slice();
    this.resetProgress();
    return this.puzzles.length;
  }

  selectPuzzle({ difficulty, level, category = null, forceNew = false } = {}) {
    if (!["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
      throw new Error("Select a valid puzzle difficulty: EASY, MEDIUM, or HARD.");
    }
    if (typeof level !== "string" || level.length === 0) {
      throw new Error("Select a valid level before loading a puzzle.");
    }
    if (category !== null && typeof category !== "string") {
      throw new TypeError("Puzzle category must be a string when provided.");
    }

    const sameSelection =
      this.selectedDifficulty === difficulty &&
      this.selectedLevel === level &&
      this.selectedCategory === category;

    if (this.currentPuzzle && sameSelection && !forceNew) {
      return this.currentPuzzle;
    }

    this.selectedDifficulty = difficulty;
    this.selectedLevel = level;
    this.selectedCategory = category;

    const availablePuzzles = this.puzzles.filter((puzzle) => (
      puzzle.difficulty === difficulty &&
      puzzle.levels.includes(level) &&
      (category === null || puzzle.category === category) &&
      !this.completedPuzzleIds.has(puzzle.puzzleId)
    ));

    if (availablePuzzles.length === 0) {
      this.currentPuzzle = null;
      return null;
    }

    const randomIndex = Math.floor(Math.random() * availablePuzzles.length);
    this.currentPuzzle = availablePuzzles[randomIndex];
    return this.currentPuzzle;
  }

  selectNextPuzzle() {
    if (
      !this.currentPuzzle ||
      !this.completedPuzzleIds.has(this.currentPuzzle.puzzleId)
    ) {
      return null;
    }

    return this.selectPuzzle({
      difficulty: this.selectedDifficulty,
      level: this.selectedLevel,
      category: this.selectedCategory,
      forceNew: true,
    });
  }

  isCurrentPuzzleCompleted() {
    return Boolean(
      this.currentPuzzle &&
      this.completedPuzzleIds.has(this.currentPuzzle.puzzleId)
    );
  }

  checkAnswer(answerId) {
    if (!this.currentPuzzle) {
      throw new Error("Select a puzzle before checking an answer.");
    }

    const puzzle = this.currentPuzzle;
    const alreadyCompleted = this.completedPuzzleIds.has(puzzle.puzzleId);
    if (alreadyCompleted) {
      return {
        isCorrect: answerId === puzzle.correctAnswer,
        pointsAwarded: 0,
        alreadyCompleted: true,
        puzzle,
      };
    }

    if (!puzzle.choices.some((choice) => choice.id === answerId)) {
      throw new Error(`Answer "${answerId}" is not a choice for puzzle "${puzzle.puzzleId}".`);
    }

    if (answerId !== puzzle.correctAnswer) {
      return {
        isCorrect: false,
        pointsAwarded: 0,
        alreadyCompleted: false,
        puzzle,
      };
    }

    this.completedPuzzleIds.add(puzzle.puzzleId);
    return {
      isCorrect: true,
      pointsAwarded: this.calculatePuzzleScore(puzzle),
      alreadyCompleted: false,
      puzzle,
    };
  }

  calculatePuzzleScore(puzzle = this.currentPuzzle) {
    if (!puzzle) {
      throw new Error("Select a puzzle before calculating its score.");
    }

    return puzzle.pointsReward;
  }

  getProgress({ difficulty = this.selectedDifficulty, level = this.selectedLevel, category = this.selectedCategory } = {}) {
    if (!["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
      throw new Error("Select a valid puzzle difficulty before checking progress.");
    }
    if (typeof level !== "string" || level.length === 0) {
      throw new Error("Select a valid level before checking puzzle progress.");
    }

    const puzzlePool = this.puzzles.filter((puzzle) => (
      puzzle.difficulty === difficulty &&
      puzzle.levels.includes(level) &&
      (category === null || puzzle.category === category)
    ));
    const completedCount = puzzlePool.filter((puzzle) => (
      this.completedPuzzleIds.has(puzzle.puzzleId)
    )).length;
    const totalCount = puzzlePool.length;
    const currentIsCompleted = this.currentPuzzle &&
      this.completedPuzzleIds.has(this.currentPuzzle.puzzleId);

    return {
      completedCount,
      totalCount,
      progressPercent: totalCount === 0 ? 0 : (completedCount / totalCount) * 100,
      currentPuzzleNumber: totalCount === 0
        ? 0
        : Math.min(completedCount + (currentIsCompleted ? 0 : 1), totalCount),
      isComplete: totalCount > 0 && completedCount === totalCount,
    };
  }

  resetProgress() {
    this.completedPuzzleIds.clear();
    this.currentPuzzle = null;
    this.selectedDifficulty = null;
    this.selectedLevel = null;
    this.selectedCategory = null;
  }
}

window.PuzzleManager = PuzzleManager;
