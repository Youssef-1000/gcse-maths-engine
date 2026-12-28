# Contributing to SpawnPoint Maths

Start with the [local setup](README.md#run-locally). Use a focused branch and include the learning goal, change summary and checks in your pull request.

## Mathematical content

1. Write an original question with one unambiguous expected answer. Explain units, constraints, calculator assumptions and any rounding required. The current marker supports exact numbers only.
2. Specify the level, prerequisite knowledge and the misconception the worked steps address. Use GCSE terminology and clear UK English.
3. Test known examples and edge values. For a generator, derive an independent check from the rendered prompt. Include seeds that reproduce any reported failures.
4. Ask for mathematical review before merging. Do not copy past papers, videos, diagrams or another author's questions.

## Site changes

- Refer to Grade 9 Gauntlet, Maths Connections and Equation Forge collectively as “daily maths challenges” in site copy and link previews.
- Keep the engine free of web dependencies. Avoid new dependencies without an explanation.
- Make each path usable by keyboard and at small widths. Include screenshots for layout changes and check reduced motion and colour contrast.
- Preserve anonymous access. Avoid collecting student data, even in test fixtures and screenshots.
- Follow the [provider review process](docs/development.md#provider-review) for resource changes.
- Run the test, build and browser commands in the README. Mention any checks that could not run and why.

Contribute only work you have the right to license under MIT. For a bug report, include the route, browser, steps, expected result and what happened. Exclude personal information.
