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
  {
    puzzleId: "cyber-password-validation",
    title: "Strengthen password validation",
    question: "A password is valid only when it has at least 12 characters and contains a number. Which condition is safe?",
    codeSnippet: `function validPassword(password) {
  return password.length > 12 &&
    password.includes("a");
}`,
    choices: [
      { id: "a", text: "return password.length >= 12 && /[0-9]/.test(password);" },
      { id: "b", text: "return password.length < 12 || /[0-9]/.test(password);" },
      { id: "c", text: "return password.length === 12 || password.includes('a');" },
    ],
    correctAnswer: "a",
    explanation: "At least 12 characters uses >= 12, and a numeric character should be verified with a digit test.",
    difficulty: "HARD",
    pointsReward: 400,
    levels: ["level-4"],
    category: "password-validation",
  },
  {
    puzzleId: "cyber-input-validation",
    title: "Reject invalid user input",
    question: "The account ID must be an integer from 1000 through 9999. Which validation is correct?",
    codeSnippet: `function validAccountId(value) {
  return typeof value === "string";
}`,
    choices: [
      { id: "a", text: "return Number.isInteger(value) && value >= 1000 && value <= 9999;" },
      { id: "b", text: "return value > 0 || value < 10000;" },
      { id: "c", text: "return typeof value === \"string\" && value.length > 0;" },
    ],
    correctAnswer: "a",
    explanation: "The value must be an integer and stay inside the inclusive account-ID range.",
    difficulty: "HARD",
    pointsReward: 400,
    levels: ["level-4"],
    category: "input-validation",
  },
  {
    puzzleId: "cyber-access-control",
    title: "Fix the role access check",
    question: "A protected report requires an authenticated admin or an authenticated auditor. Which condition is correct?",
    codeSnippet: `function canViewReport(isAuthenticated, role) {
  return isAuthenticated && role === "guest";
}`,
    choices: [
      { id: "a", text: "isAuthenticated && (role === \"admin\" || role === \"auditor\")" },
      { id: "b", text: "!isAuthenticated || role === \"admin\"" },
      { id: "c", text: "isAuthenticated || role === \"auditor\"" },
    ],
    correctAnswer: "a",
    explanation: "Authentication is mandatory, and both privileged roles are explicit alternatives.",
    difficulty: "HARD",
    pointsReward: 400,
    levels: ["level-4"],
    category: "access-control",
  },
  {
    puzzleId: "cyber-suspicious-code",
    title: "Detect suspicious script execution",
    question: "Reject input containing script tags or a JavaScript URL before rendering it. Which check is safe?",
    codeSnippet: `function suspicious(input) {
  return input.includes("hello");
}`,
    choices: [
      { id: "a", text: "return /<script/i.test(input) || /^javascript:/i.test(input.trim());" },
      { id: "b", text: "return input.length === 0;" },
      { id: "c", text: "return input.includes(\"https://\") || input.includes(\"http://\");" },
    ],
    correctAnswer: "a",
    explanation: "Script tags and javascript: protocols are suspicious patterns, while normal HTTPS links are not inherently suspicious.",
    difficulty: "HARD",
    pointsReward: 450,
    levels: ["level-4"],
    category: "suspicious-code",
  },
  {
    puzzleId: "cyber-safe-error-handling",
    title: "Avoid leaking sensitive errors",
    question: "How should a security routine handle an unexpected parsing exception safely?",
    codeSnippet: `try {
  parseSecurityRecord(raw);
} catch (error) {
  console.log(error);
}`,
    choices: [
      { id: "a", text: "Send the full error object and stack trace to the browser." },
      { id: "b", text: "Log generic server-side details and return a safe public error message." },
      { id: "c", text: "Remove the try/catch and let the exception crash the page." },
    ],
    correctAnswer: "b",
    explanation: "Safe handling records controlled diagnostic details internally and exposes only a generic message to users.",
    difficulty: "HARD",
    pointsReward: 450,
    levels: ["level-4"],
    category: "safe-error-handling",
  },
  {
    puzzleId: "ultimate-core-state-loop",
    title: "Repair the core-state loop",
    question: "The core stabilizer must process indexes 0 through 4 exactly once. Which loop is correct?",
    codeSnippet: `for (let index = 0; index <= coreModules.length; index -= 1) {
  stabilize(coreModules[index]);
}`,
    choices: [
      { id: "a", text: "index < coreModules.length; index += 1" },
      { id: "b", text: "index <= coreModules.length; index += 1" },
      { id: "c", text: "index = 1; index < coreModules.length; index += 2" },
    ],
    correctAnswer: "a",
    explanation: "Valid indexes stop before length and must increase by one to process every module exactly once.",
    difficulty: "HARD",
    pointsReward: 500,
    levels: ["level-5"],
    category: "multi-stage-loop",
  },
  {
    puzzleId: "ultimate-core-authorization",
    title: "Restore combined authorization",
    question: "Core repair requires authentication, a valid operator or supervisor role, and no lockdown. Which condition is correct?",
    codeSnippet: `function canRepair(authenticated, role, lockdown) {
  return authenticated || role === "operator"
    && lockdown;
}`,
    choices: [
      { id: "a", text: "authenticated && (role === \"operator\" || role === \"supervisor\") && !lockdown" },
      { id: "b", text: "authenticated && role === \"operator\" || lockdown" },
      { id: "c", text: "!authenticated && role === \"supervisor\" && lockdown" },
    ],
    correctAnswer: "a",
    explanation: "Authentication and one approved role are always required, while the lockdown must be inactive.",
    difficulty: "HARD",
    pointsReward: 500,
    levels: ["level-5"],
    category: "logic-security",
  },
  {
    puzzleId: "ultimate-core-variable-sync",
    title: "Synchronize the core counters",
    question: "The charge and reserve counters must both update safely when charge exceeds reserve. Which block is correct?",
    codeSnippet: `let charge = 40;
let reserve = 60;
if (charge > reserve) {
  charge = charge;
  reserve = reserve;
}`,
    choices: [
      { id: "a", text: "charge = reserve; reserve = charge;" },
      { id: "b", text: "const transferred = charge - reserve; charge -= transferred; reserve += transferred;" },
      { id: "c", text: "charge += reserve; reserve += charge;" },
    ],
    correctAnswer: "b",
    explanation: "The transferred amount must be saved before either counter changes, preventing a self-referential update.",
    difficulty: "HARD",
    pointsReward: 550,
    levels: ["level-5"],
    category: "variable-logic",
  },
  {
    puzzleId: "ultimate-core-input-defense",
    title: "Defend the final input gate",
    question: "The core accepts only a finite integer between 1 and 100 that is not represented by a string. Which validation is correct?",
    codeSnippet: `function validCoreSignal(value) {
  return typeof value === "string";
}`,
    choices: [
      { id: "a", text: "Number.isInteger(value) && value >= 1 && value <= 100" },
      { id: "b", text: "typeof value === \"string\" || value > 100" },
      { id: "c", text: "value >= 1 || value <= 100" },
    ],
    correctAnswer: "a",
    explanation: "A real integer in the inclusive range rejects strings and values outside the accepted signal range.",
    difficulty: "HARD",
    pointsReward: 550,
    levels: ["level-5"],
    category: "combined-validation",
  },
  {
    puzzleId: "ultimate-ai-core-repair",
    title: "Complete the final AI core repair",
    question: "The repair sequence succeeds only after integrity is restored, the breach is contained, and a safe shutdown completes. Which sequence is correct?",
    codeSnippet: `function repairAI(coreIntegrity, breachContained, shutdownComplete) {
  return coreIntegrity || breachContained || !shutdownComplete;
}`,
    choices: [
      { id: "a", text: "coreIntegrity && breachContained && shutdownComplete" },
      { id: "b", text: "coreIntegrity && breachContained && !shutdownComplete" },
      { id: "c", text: "coreIntegrity || breachContained || shutdownComplete" },
    ],
    correctAnswer: "a",
    explanation: "All three objective stages must be true; using OR or requiring shutdown to remain false would invalidate the repair.",
    difficulty: "HARD",
    pointsReward: 600,
    levels: ["level-5"],
    category: "final-repair",
  },
];
