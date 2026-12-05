// Phase 08 questions remain in this pool alongside new difficulty levels.
window.DEBUG_QUESTIONS = [
  {
    puzzleId: "phase08-door-condition",
    title: "Repair the laboratory door check",
    question: "The door should open when DebugBot has a key. Which change fixes the condition?",
    codeSnippet: `function canOpenDoor(hasKey) {
  return hasKey === false;
}`,
    choices: [
      { id: "a", text: "Change false to null." },
      { id: "b", text: "Change false to true." },
      { id: "c", text: "Remove hasKey from the condition." },
    ],
    correctAnswer: "b",
    explanation: "The door should open when hasKey is true, so the condition must check for true.",
    difficulty: "EASY",
    pointsReward: 100,
    levels: ["level-1"],
    category: "condition",
  },
  {
    puzzleId: "phase08-cell-requirement",
    title: "Set the correct power-cell requirement",
    question: "The generator needs 2 cells to start. Which value should be corrected?",
    codeSnippet: `const requiredCells = 3;
const collectedCells = 2;
const generatorReady = collectedCells >= requiredCells;`,
    choices: [
      { id: "a", text: "Change requiredCells from 3 to 1." },
      { id: "b", text: "Change >= to <=." },
      { id: "c", text: "Change requiredCells from 3 to 2." },
    ],
    correctAnswer: "c",
    explanation: "The rule says the generator needs 2 cells, so requiredCells should be 2.",
    difficulty: "EASY",
    pointsReward: 100,
    levels: ["level-1"],
    category: "variable",
  },
  {
    puzzleId: "phase08-missing-tether-check",
    title: "Add the missing safety check",
    question: "The airlock needs a suit and a connected safety tether. What check is missing?",
    codeSnippet: `function canUseAirlock(hasSuit) {
  return hasSuit;
}`,
    choices: [
      { id: "a", text: "Allow entry when hasSuit is false." },
      { id: "b", text: "Remove the return statement." },
      { id: "c", text: "Add safetyTetherConnected and require both checks." },
    ],
    correctAnswer: "c",
    explanation: "Both requirements must be true, so add the tether check and join it with &&.",
    difficulty: "EASY",
    pointsReward: 100,
    levels: ["level-1"],
    category: "logic",
  },
  {
    puzzleId: "phase09-charge-value",
    title: "Correct the battery charge value",
    question: "The robot can boot with 50% charge. Which value is wrong?",
    codeSnippet: `const requiredCharge = 75;
const batteryCharge = 50;
const canBoot = batteryCharge >= requiredCharge;`,
    choices: [
      { id: "a", text: "Change requiredCharge from 75 to 50." },
      { id: "b", text: "Change batteryCharge from 50 to 75." },
      { id: "c", text: "Change >= to <." },
    ],
    correctAnswer: "a",
    explanation: "The rule sets the minimum at 50%, so requiredCharge should be 50.",
    difficulty: "EASY",
    pointsReward: 100,
    levels: ["level-2"],
    category: "variable",
  },
  {
    puzzleId: "phase09-night-lights",
    title: "Fix the night-light condition",
    question: "Laboratory lights should turn on during the night shift. Which value should the condition check?",
    codeSnippet: `const isNightShift = true;
const lightsShouldBeOn = isNightShift === false;`,
    choices: [
      { id: "a", text: "Change === to !==." },
      { id: "b", text: "Change false to true." },
      { id: "c", text: "Change isNightShift to false." },
    ],
    correctAnswer: "b",
    explanation: "When isNightShift is true, the lights should be on, so compare it with true.",
    difficulty: "EASY",
    pointsReward: 100,
    levels: ["level-2"],
    category: "condition",
  },
  {
    puzzleId: "phase08-terminal-distance",
    title: "Fix the terminal distance check",
    question: "DebugBot is near when the distance is 2 units or less. Which operator is correct?",
    codeSnippet: `const isNearTerminal = distance < 2;`,
    choices: [
      { id: "a", text: "Replace < with >." },
      { id: "b", text: "Replace < with <=." },
      { id: "c", text: "Replace < with ===." },
    ],
    correctAnswer: "b",
    explanation: "The inclusive boundary includes a distance of exactly 2, so use <=.",
    difficulty: "MEDIUM",
    pointsReward: 100,
    levels: ["level-1"],
    category: "comparison",
  },
  {
    puzzleId: "phase08-panel-loop",
    title: "Stop the scanner at the last panel",
    question: "Visit each panel once without reading past the end of the list. Which loop fix is correct?",
    codeSnippet: `const panels = ["A", "B", "C"];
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
    difficulty: "MEDIUM",
    pointsReward: 100,
    levels: ["level-1"],
    category: "loop",
  },
  {
    puzzleId: "phase09-launch-function",
    title: "Repair the launch function",
    question: "Launch requires a pilot and ready engines. Which function condition matches that rule?",
    codeSnippet: `function canLaunch(hasPilot, enginesReady) {
  return hasPilot || enginesReady;
}`,
    choices: [
      { id: "a", text: "Change || to &&." },
      { id: "b", text: "Change hasPilot to !hasPilot." },
      { id: "c", text: "Remove enginesReady from the function." },
    ],
    correctAnswer: "a",
    explanation: "Both launch requirements must be true, so the function needs logical AND (&&).",
    difficulty: "MEDIUM",
    pointsReward: 150,
    levels: ["level-2"],
    category: "function-logic",
  },
  {
    puzzleId: "phase09-module-loop",
    title: "Scan the first module too",
    question: "The scan should start at the first item, index 0. What needs changing?",
    codeSnippet: `for (let index = 1; index < modules.length; index += 1) {
  scanModule(modules[index]);
}`,
    choices: [
      { id: "a", text: "Change index < modules.length to index <= modules.length." },
      { id: "b", text: "Start index at 0 instead of 1." },
      { id: "c", text: "Change index += 1 to index -= 1." },
    ],
    correctAnswer: "b",
    explanation: "Array indexes start at 0, so starting at 1 skips the first module.",
    difficulty: "MEDIUM",
    pointsReward: 150,
    levels: ["level-2"],
    category: "loop",
  },
  {
    puzzleId: "phase09-core-access",
    title: "Restore the core access rule",
    question: "Core access needs a badge or emergency override, and the alarm must be off. Which condition is correct?",
    codeSnippet: `function canEnterCore(hasBadge, emergencyOverride, alarmActive) {
  return hasBadge && emergencyOverride || alarmActive;
}`,
    choices: [
      { id: "a", text: "hasBadge || emergencyOverride || alarmActive" },
      { id: "b", text: "(hasBadge || emergencyOverride) && !alarmActive" },
      { id: "c", text: "hasBadge && emergencyOverride && alarmActive" },
    ],
    correctAnswer: "b",
    explanation: "Either access method is enough, but the alarm must be off; group the first checks and negate alarmActive.",
    difficulty: "HARD",
    pointsReward: 200,
    levels: ["level-1"],
    category: "multi-step-logic",
  },
  {
    puzzleId: "phase09-diagnostic-lock",
    title: "Make the diagnostic check safe",
    question: "Diagnostics need power, an engineer or remote approval, and no maintenance lock. Which condition follows all three rules?",
    codeSnippet: `function canRunDiagnostic(powerOn, engineerPresent, remoteApproval, maintenanceLock) {
  return powerOn && engineerPresent || remoteApproval && maintenanceLock;
}`,
    choices: [
      { id: "a", text: "powerOn && (engineerPresent || remoteApproval) && !maintenanceLock" },
      { id: "b", text: "powerOn || engineerPresent && remoteApproval || maintenanceLock" },
      { id: "c", text: "powerOn && engineerPresent && remoteApproval && maintenanceLock" },
    ],
    correctAnswer: "a",
    explanation: "Power is always required, either approval path is accepted, and the maintenance lock must be off.",
    difficulty: "HARD",
    pointsReward: 200,
    levels: ["level-2"],
    category: "multi-step-logic",
  },
  {
    puzzleId: "phase09-security-gate",
    title: "Correct the security gate logic",
    question: "Open the gate only with a valid code and either an admin or a work permit, while lockdown is off. Which condition is correct?",
    codeSnippet: `function canOpenGate(validCode, isAdmin, hasWorkPermit, lockdown) {
  return validCode && isAdmin || hasWorkPermit && lockdown;
}`,
    choices: [
      { id: "a", text: "validCode || (isAdmin && hasWorkPermit) && !lockdown" },
      { id: "b", text: "validCode && (isAdmin || hasWorkPermit) && !lockdown" },
      { id: "c", text: "validCode && isAdmin && hasWorkPermit && lockdown" },
    ],
    correctAnswer: "b",
    explanation: "The code and a clear lockdown are always required; the admin and work-permit paths are alternatives.",
    difficulty: "HARD",
    pointsReward: 200,
    levels: ["level-2"],
    category: "multi-step-logic",
  },
  {
    puzzleId: "logic-master-countdown",
    title: "Fix the countdown loop",
    question: "The countdown must print 5, 4, 3, 2, 1, but the loop skips 5 and ends at 1. Which loop is correct?",
    codeSnippet: `for (let count = 5; count > 0; count -= 2) {
  console.log(count);
}`,
    choices: [
      { id: "a", text: "Change count > 0 to count >= 0 and count -= 2 to count -= 1." },
      { id: "b", text: "Change count -= 2 to count -= 1." },
      { id: "c", text: "Change count = 5 to count = 4." },
    ],
    correctAnswer: "b",
    explanation: "Starting at 5 and decreasing by 1 until count is 0 prints every value 5 through 1.",
    difficulty: "HARD",
    pointsReward: 300,
    levels: ["level-3"],
    category: "loop",
  },
  {
    puzzleId: "logic-master-temperature",
    title: "Repair the temperature gate",
    question: "The reactor is safe only above 20 degrees and at or below 80 degrees. Which condition is correct?",
    codeSnippet: `const safeTemperature =
  temperature >= 20 && temperature > 80;`,
    choices: [
      { id: "a", text: "temperature > 20 && temperature <= 80" },
      { id: "b", text: "temperature >= 20 || temperature <= 80" },
      { id: "c", text: "temperature > 20 || temperature > 80" },
    ],
    correctAnswer: "a",
    explanation: "The lower limit is exclusive and the upper limit is inclusive, so use > 20 and <= 80.",
    difficulty: "HARD",
    pointsReward: 300,
    levels: ["level-3"],
    category: "comparison",
  },
  {
    puzzleId: "logic-master-operator-precedence",
    title: "Group the authorization checks",
    question: "Authorization requires ADMIN, or USER with VERIFICATION, and never when LOCKDOWN is active.",
    codeSnippet: `function authorized(role, verified, lockdown) {
  return role === "admin" || role === "user"
    && verified && !lockdown;
}`,
    choices: [
      { id: "a", text: "Remove ! from !lockdown." },
      { id: "b", text: "(role === \"admin\" || role === \"user\" && verified) && !lockdown" },
      { id: "c", text: "(role === \"admin\" || (role === \"user\" && verified)) && !lockdown" },
    ],
    correctAnswer: "c",
    explanation: "An admin should not require verification, while a user does. Group those alternatives before applying the lockdown check.",
    difficulty: "HARD",
    pointsReward: 350,
    levels: ["level-3"],
    category: "logical-operators",
  },
  {
    puzzleId: "logic-master-fibonacci",
    title: "Correct the sequence accumulator",
    question: "The loop must sum the first 6 Fibonacci values, starting at 1 and 1. Which corrected assignment sequence works?",
    codeSnippet: `let previous = 1;
let current = 1;
let total = 0;
for (let step = 0; step < 6; step += 1) {
  total += previous;
  previous = previous;
  current = previous + current;
}`,
    choices: [
      { id: "a", text: "Add total twice, then set previous = current." },
      { id: "b", text: "Set previous = current, then current = previous + current." },
      { id: "c", text: "Save next = previous + current; set previous = current; set current = next." },
    ],
    correctAnswer: "c",
    explanation: "Saving next before updates prevents the old previous value from being lost while advancing the pair.",
    difficulty: "HARD",
    pointsReward: 350,
    levels: ["level-3"],
    category: "variable-loop",
  },
  {
    puzzleId: "logic-master-array-filter",
    title: "Repair the duplicate data filter",
    question: "Keep only positive values that are also multiples of 3, but never include 0. Which condition is correct?",
    codeSnippet: `const kept = values.filter((value) => 
  value > 0 && value % 3 !== 0
);`,
    choices: [
      { id: "a", text: "value >= 0 || value % 3 === 0" },
      { id: "b", text: "value > 0 && value % 3 === 0" },
      { id: "c", text: "value < 0 && value % 3 === 0" },
    ],
    correctAnswer: "b",
    explanation: "Positive values use > 0, and exact multiples use remainder === 0.",
    difficulty: "HARD",
    pointsReward: 300,
    levels: ["level-3"],
    category: "variable-operator",
  },
];
