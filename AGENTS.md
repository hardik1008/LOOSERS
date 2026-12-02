# Repository instructions for Codex

- Read START_HERE.md and docs before editing; scope precedence: START_HERE.md > PRD > architecture > UI > build/test > demo. Existing code is baseline, not a promise that all planned behavior is shipped.
- Work on the supplied single-file HTML; if extracting modules, retain simple static launch and Node tests. Do not introduce npm installs, frameworks or external services. All assets local. No video or LLM integration.
- Before each change run relevant tests; after each milestone run `node test.cjs`. Add regression tests for every changed engine invariant. If test runner is refactored, keep `node test.cjs` working.
- Do not allow UI or comedy code to mutate scientific state. Never treat commentary as an intervention. Escape untrusted strings via textContent and safe DOM operations. Do not use eval on user input. The existing test VM may execute trusted local source only.
- All gameplay inputs validated; planner uses bounded candidate counts and horizon. Single timer, stop on pause/reset/rewind/end. No secret credentials or network calls.
- Prefer small functions and minimal changes, clear names, integer INR amounts and explicit units. Document new formula/weight choices; keep synthetic label visible.
- Do not silently change baseline semantics. If deliberately changing formulas or scenarios, explain migration and update tests with independently derived expected values rather than deleting assertions to pass.
- On failure, preserve the last runnable milestone. Mark blocked/unverified in STATUS.md. No unsupported completion claims.
