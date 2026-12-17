# ChatGPT prompt packet (copy to docs/chatgpt-prompts/YYYY-MM-DD-slug.md, fill in, send the WHOLE file text)

Rule: CLAUDE.md Workflow 0b. The prompt must stand alone: ChatGPT has not seen this repo, this chat, or our rules. Never send a summary where the real text exists. The plan.md section 9 row for this debate carries `PROMPT: docs/chatgpt-prompts/<this file>`.

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, copied, typos kept)
> (paste the owner's exact words that started this, every message that changed it, and the date)

## 2. GOAL AND WHO IT SERVES
(one paragraph: the money or reader outcome, from the project CLAUDE.md first lines)

## 3. SITUATION (facts, each with its source)
- (fact) , source: file:line, URL, command output, CI run, date
- (what is built, what is measured, what is unknown)

## 4. CONSTRAINTS (hard rules, pasted verbatim from CLAUDE.md, not paraphrased)
- (only the rules that touch this question, word for word)

- DESIGN PROMPTS (any look, page, part, colour or font question): paste DESIGN.md section 2 (engine tokens, file:line) and 2b verbatim, plus the owner rule "anything that doesn't look like the engine is most likely wrong" and "Only if we can do better, but that is literally a worst case scenario.", and this line: "propose no colour, font or part that is not in the engine unless you prove it measurably better".

## 5. WHAT I ALREADY DID, DECIDED AND WHY (including what failed)
- (steps, results, numbers; wrong turns too)

## 6. EXACT EVIDENCE (pasted, not described)
```
(the code lines, config, log lines, table rows, or error text that the question depends on; if more than about 150 lines, attach as a file and quote the part that matters)
```

## 7. MY QUESTION (full, with the options I see and my own recommendation, so you can attack it)
(the whole question, not a headline)

## 8. WHAT I WANT BACK
(format: table first, then verdict; "could not verify" instead of guessing; cost numbers with the assumptions stated)

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
