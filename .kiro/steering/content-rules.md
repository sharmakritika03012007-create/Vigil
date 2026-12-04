---
inclusion: fileMatch
fileMatchPattern: "src/data/**/*.json"
---

# Vigil: question content rules

## Scope
- Subject: maths, class 8 to 10 level, plain English.
- Night I "The Foundations": order of operations, fractions, percentages, ratios.
- Night II "The Unknown": linear equations, exponents, expanding brackets, substitution.
- 6 questions per night, ramping from easy (Q1 to 2) to medium (Q3 to 4) to harder (Q5 to 6).

## Schema (`src/data/questions.json` is an array of these)
```ts
type Question = {
  id: string;            // "n1-q3": night 1, question 3. Unique.
  night: 1 | 2;
  topic: string;
  type: "choice" | "numeric";
  prompt: string;        // plain Unicode maths, no LaTeX
  options?: string[];    // choice only: exactly 4
  answerIndex?: number;  // choice only: 0 to 3
  answer?: number;       // numeric only
  tolerance?: number;    // numeric only: default 0; 0.01 for decimal answers
  explanation: string;   // 1 to 3 sentences
};
```

## Rules
- Ids never change once committed. Haunted-question persistence depends on them.
- Choice questions have exactly one correct option. Each distractor must match a real common mistake. No "all of the above" or "none of the above".
- Numeric questions have a single numeric answer.
- Every explanation shows the method and names the common mistake.
- No trick wording and no ambiguity. Write original questions; do not copy from textbooks.
- Every answer must be checked by a human before it is committed. Never trust a generated answer. The validation hook checks structure only, not correctness.
- Plain Unicode only: x², √, ×, ÷, fractions as 3/4.

## Examples
```json
[
  {
    "id": "n1-q1",
    "night": 1,
    "topic": "Order of operations",
    "type": "choice",
    "prompt": "Evaluate 6 + 4 × 3 − 2",
    "options": ["16", "28", "14", "22"],
    "answerIndex": 0,
    "explanation": "Multiply first: 4 × 3 = 12. Then 6 + 12 − 2 = 16. Working left to right gives 28, which is the common mistake."
  },
  {
    "id": "n2-q1",
    "night": 2,
    "topic": "Linear equations",
    "type": "numeric",
    "prompt": "Solve for x: 3x + 5 = 20",
    "answer": 5,
    "tolerance": 0,
    "explanation": "Subtract 5 from both sides to get 3x = 15, then divide by 3. A common mistake is dividing only part of the equation by 3."
  }
]
```
