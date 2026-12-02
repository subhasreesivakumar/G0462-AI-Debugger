// Each question stores its choices and correct answer separately from game logic.
window.DEBUG_QUESTIONS = [
  {
    questionId: "incorrect-condition",
    title: "Repair the laboratory door check",
    prompt: "The door should open when DebugBot has a key. Which change fixes the condition?",
    code: `function canOpenDoor(hasKey) {
  return hasKey === false;
}`,
    choices: [
      { id: "a", text: "Change false to null." },
      { id: "b", text: "Change false to true." },
      { id: "c", text: "Remove hasKey from the condition." },
    ],
    correctAnswer: "b",
    explanation: "The door should open when hasKey is true, so the condition must check for true.",
    difficulty: "Beginner",
  },
  {
    questionId: "wrong-variable-value",
    title: "Set the correct power-cell requirement",
    prompt: "The generator needs 2 cells to start. Which value should be corrected?",
    code: `const requiredCells = 3;
const collectedCells = 2;
const generatorReady = collectedCells >= requiredCells;`,
    choices: [
      { id: "a", text: "Change requiredCells from 3 to 1." },
      { id: "b", text: "Change >= to <=." },
      { id: "c", text: "Change requiredCells from 3 to 2." },
    ],
    correctAnswer: "c",
    explanation: "The rule says the generator needs 2 cells, so requiredCells should be 2.",
    difficulty: "Beginner",
  },
  {
    questionId: "missing-logical-step",
    title: "Add the missing safety check",
    prompt: "The airlock needs a suit and a connected safety tether. What check is missing?",
    code: `function canUseAirlock(hasSuit) {
  return hasSuit;
}`,
    choices: [
      { id: "a", text: "Allow entry when hasSuit is false." },
      { id: "b", text: "Remove the return statement." },
      { id: "c", text: "Add safetyTetherConnected and require both checks." },
    ],
    correctAnswer: "c",
    explanation: "Both requirements must be true, so add the tether check and join it with &&.",
    difficulty: "Beginner",
  },
  {
    questionId: "incorrect-comparison",
    title: "Fix the terminal distance check",
    prompt: "DebugBot is near when the distance is 2 units or less. Which operator is correct?",
    code: `const isNearTerminal = distance < 2;`,
    choices: [
      { id: "a", text: "Replace < with >." },
      { id: "b", text: "Replace < with <=." },
      { id: "c", text: "Replace < with ===." },
    ],
    correctAnswer: "b",
    explanation: "The inclusive boundary includes a distance of exactly 2, so use <=.",
    difficulty: "Beginner",
  },
  {
    questionId: "wrong-loop-condition",
    title: "Stop the scanner at the last panel",
    prompt: "Visit each panel once without reading past the end of the list. Which loop fix is correct?",
    code: `const panels = ["A", "B", "C"];
for (let index = 0; index <= panels.length; index += 1) {
  console.log(panels[index]);
}`,
    choices: [
      { id: "a", text: "Change <= to >=." },
      { id: "b", text: "Change index += 1 to index -= 1." },
      { id: "c", text: "Change <= to <." },
    ],
    correctAnswer: "c",
    explanation: "The last valid index is panels.length - 1, so the loop must stop before panels.length.",
    difficulty: "Beginner",
  },
];
