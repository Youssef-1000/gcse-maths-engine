# How Equation Forge checks a model

Two different questions matter. Does the equation preserve the mathematics? Does it show enough of the relationship for a student to practise forming an equation?

## Accepted models

For three identical tickets and one £4 fee totalling £31, let x be the cost of one ticket.

| Submission | Decision | Reason |
| --- | --- | --- |
| `3x + 4 = 31`, `31 = 4 + 3x` | Accept | The two sides model the quantities directly. |
| `3x = 27`, `31 − 4 = 3x` | Accept | The ticket count survives the rearrangement. |
| `x = (31 − 4)/3`, `x = 27/3` | Accept | The calculation still shows the division by the ticket count. |
| `3(x + 4) = 31` | Ask about the fee | The brackets charge the fee on every ticket. |
| `x = 9`, `x + 0 = 9`, `2x = 18` | Ask for more modelling | Each gives the same answer, with no recognised link to the original relationship. |
| `x² = 81` | Reject | There is a second solution. |
| `3x + 4` | Request an equality | An expression alone gives no balance to check. |

The marker in `engine/forge/algebra.ts` uses each authored equation. It never consults `puzzle.answers` to decide whether to accept a model.

1. Parse both sides separately with `engine/forge/expressions.ts`. Normalise to four exact rational coefficients for 1, x, y and x². Each fraction uses a signed integer numerator, a positive denominator and reduction by their greatest common divisor.
2. Reject a missing unknown, an identity or an inconsistent constant equation. Matching polynomial sides in either order are a direct match. This allows expanding, collecting terms and changing the order of addition.
3. For rearrangements, subtract right from left. Require all four coefficients to be in the same nonzero proportion to those of the target difference. Multiplication by a nonzero constant preserves all roots. A single correct substitution cannot establish this.
4. For a linear difference, require evidence of the original quantities as described below. Matching quadratics already preserve the entire polynomial up to scale, including root multiplicities.
5. Check authored misconceptions after accepting valid models. Compare both normalised sides, allowing a side swap. This keeps prompts about a particular mistake tied to that mistake.

### Evidence in linear equations

Every nondegenerate linear equation with the same root is a scalar multiple of the reference after moving all terms to one side. A scalar test alone would award full credit for a numerical guess. The game accepts a rearrangement if one of these conditions holds.

- The coefficient of the unknown still has magnitude other than one, and the difference is unchanged up to sign or uses a recognised denominator clearance. A clearance can match a denominator on either reference side, a power of ten up to 1,000 that clears such a denominator, or the least common multiple or product of explicit integer divisors.
- A signed term remains visible when both forms split a quantity into two or more parts. The comparison uses the common scale, distributes numeric factors and removes cancelling pairs of terms. For instance `7(x + 2) + 4 = 123` becomes `x + 2 = 17`, retaining the extra two in each group.
- A visible multiplication or division shows the change of scale, optionally after clearing a denominator. Chained operations can show this scale, as in `x = 124/80×100`. A neutral factor or adjacent cancellation alone cannot supply the evidence. A percentage calculation showing the original amount, rate and conversion to 100 counts even if the amount and rate happen to be equal. A reduced fraction such as `x = 20/9` can itself be the final answer. For the work-rates puzzle, show `x/4 + x/5 = 1`, `9x = 20` or `x = (4×5)/(4+5)` during modelling. The fraction `20/9` is welcome in Solve.

This is a teaching rule. Algebra alone cannot recover how a player thought of an equation. Some mathematically correct rescalings lose the evidence needed by this rule. The game then asks for the original relationship without calling the answer wrong. A player who knows the result can still construct an equation containing the expected structure.

### Domain and system rules

- A quadratic and a linear equation that share a single root do not in general describe the same relationship. The game asks for the relationship before choosing a root. Only supply `Puzzle.alternatives` after establishing the contextual restriction. For example, `(x + 8)² = 9x²` allows `x + 8 = 3x` when both expressions are positive lengths. Test the alternative and its domain independently. Other quadratics do not inherit that rule.
- In a system, enter two linear equations. Each must match a different authored clue up to nonzero scale. Students can swap the lines, rearrange the terms or swap sides. Two proportional student lines repeat one condition. When elimination preserves the unique intersection but obscures the separate clues, the marker asks to see both clues. Authors must verify that the two reference lines are independent.
- In Solve, `checkAnswer(input, expected)` compares exact rational values. `answerValue(input)` reports invalid input or the sign of a valid value. The puzzle's answer key selects the value justified by the context, such as a positive length. Preserve that justification in the worked explanation.

## Input and safety limits

The recursive-descent parser interprets a small maths language. It never runs text as code. No network call, symbolic service or third-party parser is involved.

- One equality per line. Use the chosen single ASCII letter for one variable, or x and y for a system. Letters are case insensitive. Numerical answers contain no letters or equals sign. Units belong outside the field.
- Integers, decimals with a point, fractions written with `/` or `÷`, postfix percentages, round or square brackets, addition, subtraction and multiplication with `×`, `*` or a centred dot are supported. Write thousands without separators. Use `(2+1/3)` for a mixed number.
- Powers bind before a leading sign, so `−2²` is −4 and `(−2)²` is 4. Use a single whole exponent from 0 to 4 for constants, or 1 or 2 for an expression with a letter. Both `^2` and `²` work. Zero to the zeroth power is rejected.
- Implicit multiplication before a letter or opening bracket has the same precedence as explicit multiplication and division. Evaluate these from left to right. Thus `1/2x` means `(1/2)x`. Parenthesise negative operands after an operator, as in `3×(−2)`.
- Divisors must be nonzero constants. A letter anywhere in the divisor could introduce a domain restriction, including in an expression that simplifies. Express the relationship with the denominator cleared and account for domain restrictions in the puzzle design.
- Unsupported operations include roots, functions, inequalities, products of different letters, higher-degree polynomials and variable exponents. A line or numerical answer has at most 120 characters. Each expression has at most 80 tokens and 12 nested bracket pairs. A literal has at most 15 digits. Reduced numerators and denominators must each have magnitude below 2²⁵⁶. Intermediate operations that exceed the limits stop with feedback.

Run `node --test tests/forge-algebra.test.ts` for direct, rearranged, adversarial and sign cases. See [question design](forge-families.md) for generation and independent story checks.
