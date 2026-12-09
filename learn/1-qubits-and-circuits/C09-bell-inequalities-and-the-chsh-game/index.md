---
id: C09
title: Bell inequalities and the CHSH game
slug: bell-inequalities-and-the-chsh-game
headline: ["No plan wins more than 3 rounds in 4.", "A Bell pair wins 85 in 100."]
dek: "In 2015 a team in Delft entangled two electrons in diamonds 1.3 km apart and asked each a question chosen at random, too late for any signal at light speed to pass between them. The answers agreed and disagreed in a pattern that no plan made in advance can produce. This lesson turns John Bell's 1964 theorem into a two-player game, proves that classical players win at most 75% of rounds, and shows how a shared Bell pair wins about 85%."
keywords: ["Bell's theorem", "Bell inequality", "CHSH", "CHSH game", "nonlocal game", "local hidden variables", "local realism", "Tsirelson bound", "loophole-free", "Delft", "Aspect", "Clauser", "device-independent", "E91", "2022 Nobel Prize"]
level: L1
minutes: 45
date: 2026-12-08
before: "Lesson 1.6 for Bell pairs and the agreement rule cos²(Θ/2), and Lesson 1.3 for measurements along any axis. Lesson 0.5 helps with the error bars."
prereqs: [C06, C03]
objectives:
  - State the rules of the CHSH game and prove that no strategy without entanglement wins more than 75% of rounds
  - Compute the winning chance of a strategy that shares a Bell pair, and find the angles that reach about 85%
  - Explain what a Bell test rules out, which assumptions it rests on, and why it cannot be used to signal
  - Describe how the loophole-free experiments of 2015 were built, and how Bell tests are now used as tools
posts: []
reading:
  - ref: bell-1964
    where: "The paper, six pages"
    why: "Bell's original theorem, open access. Section 2 sets up the local hidden-variable model the game rules out."
  - ref: chsh-1969
    where: "The paper"
    why: "The inequality in the form experiments use, with the four settings of this lesson."
  - ref: hensen-2015
    where: "The paper and Figure 1"
    why: "The Delft experiment: the layout of the three labs, the timing that closes the locality loophole, and the statistics."
  - ref: aspect-1982
    where: "The paper"
    why: "The Orsay experiment that switched the measurement settings while the photons were in flight."
  - ref: watrous-basics
    where: "Lesson 4, Entanglement in action"
    why: "The CHSH game stated and analysed exactly as in this lesson, with a proof of the quantum strategy."
quiz:
  - q: "In the CHSH game, what is the highest winning chance of any strategy without entanglement?"
    options: ["50%", "75%", "85.4%", "100%"]
    answer: 1
    why: "Every fixed table of answers fails at least one of the four question pairs, so it wins at most 3 in 4. Shared randomness only picks a table at random."
  - q: "What is the highest winning chance with a shared Bell pair?"
    options: ["75%", "About 80%", "About 85.4%, that is $\\cos^2 22.5°$", "100%"]
    answer: 2
    why: "With the best angles each question pair is won with probability $\\cos^2 22.5° \\approx 0.854$. Tsirelson proved that no quantum strategy does better."
  - q: "Why can't shared random numbers, agreed before the game, beat 75%?"
    options: ["They can, if there are enough of them", "Each random value just selects a fixed table, and an average of tables is no better than the best table", "Random numbers are forbidden by the rules", "Because the referee can see them"]
    answer: 1
    why: "Once the shared randomness is fixed, both players follow a fixed table. The winning chance is an average over tables, each at most 3 in 4."
  - q: "What does a Bell test like the Delft experiment rule out?"
    options: ["Quantum mechanics", "Any signal travelling slower than light", "Any account in which each particle carries its answers, fixed before the questions, and is unaffected by the distant question", "The existence of entanglement"]
    answer: 2
    why: "Such local plans are exactly answer tables, and the measured winning rate is above what any table can reach."
  - q: "Can Alice use her measured qubit in the quantum strategy to send Bob a message?"
    options: ["Yes, by choosing her measurement axis", "Yes, but only one bit per round", "No: Bob's answers are a fair coin whatever Alice does", "Only if they win the round"]
    answer: 2
    why: "This is the no-signalling result of Lesson 1.6. The correlations are visible only when the two records are compared."
---

In 2015 a team led by Ronald Hanson at QuTech in Delft ran an experiment spread over three laboratories on the university campus. Two of them, 1.3 km apart, each held a single electron trapped in a defect in a small diamond. Photons from the two electrons met in the third laboratory, and when the right pair of detectors clicked, the two electrons were known to be entangled. Each distant laboratory then picked a measurement at random, with a fast random number generator, and measured its electron. Each measurement was finished before a signal at light speed could have carried the other laboratory's choice across the campus.
{: .lead-in }

Over 245 rounds the results matched and mismatched in a pattern summed up by one number, which any plan the electrons could have carried with them keeps at or below 2. They measured $2.42 \pm 0.20$. If the electrons had followed a plan, a result this far above the line would have come up with probability of about 4%. Teams in Vienna and in Boulder reported similar tests with photons within months. In 2022 Alain Aspect, John Clauser and Anton Zeilinger shared the Nobel Prize in Physics for the experiments that led to these.

The number comes from a theorem John Bell published in 1964, which turned the argument of Einstein, Podolsky and Rosen into something that could be measured. This lesson states it as a game for two players, proves the limit, and shows how a Bell pair beats it.

## The game

Alice and Bob play as a team against a referee. They may meet beforehand and agree on anything they like. Then they are separated and cannot communicate. In each round:

1. The referee picks two random bits, $x$ for Alice and $y$ for Bob, each 0 or 1 with equal chance.
2. Alice answers with a bit $a$, knowing only $x$. Bob answers with a bit $b$, knowing only $y$.
3. They win the round if $a \oplus b = x \cdot y$.

In words: they should give the same answer, unless both were asked 1, in which case their answers should differ. The game is named CHSH after John Clauser, Michael Horne, Abner Shimony and Richard Holt, who in 1969 rewrote Bell's inequality into the form experiments use, and this game is that inequality in disguise.

## No plan wins more than three rounds in four

A plan for Alice is a table: her answer $a_0$ when asked 0 and $a_1$ when asked 1. Bob's plan is $b_0$ and $b_1$. To win every round, all four conditions would have to hold:

$$ a_0 \oplus b_0 = 0, \qquad a_0 \oplus b_1 = 0, \qquad a_1 \oplus b_0 = 0, \qquad a_1 \oplus b_1 = 1. $$

Combine all four left sides with exclusive OR. Each of $a_0, a_1, b_0, b_1$ appears exactly twice, and anything XORed with itself is 0, so the result is 0. The right sides combine to $0 \oplus 0 \oplus 0 \oplus 1 = 1$. The four conditions contradict each other, so every table fails at least one of the four question pairs and wins at most 3 rounds in 4. "Always answer 0" achieves that.

Could randomness help? Alice and Bob could share a list of random numbers and use them to choose answers. But once the random numbers are fixed, each player is following a table. Shared randomness only chooses a table at random, and an average of tables that each win at most $\frac34$ wins at most $\frac34$.

::: result The classical limit
Any strategy for the CHSH game in which each player's answer depends only on their own question and on information shared in advance wins with probability at most $\frac34$.
:::

This is Bell's theorem. A "plan" covers every account in which each particle carries its answers with it, however complicated the hidden information and however it was set up, as long as an answer does not depend on the question asked at the far end. Physicists call such accounts **local hidden-variable theories**. EPR had argued that particles must carry their answers; the game shows that if they do, they cannot win more than 75%.

## A shared Bell pair wins about 85%

Now let Alice and Bob share the Bell state $\ket{\Phi^+}$ before they are separated, one qubit each. When asked a question, each measures their qubit along an axis in the $x$-$z$ plane of the Bloch sphere that depends on the question, and answers 0 for the near end of the axis and 1 for the far end. Lesson 1.6 gave the rule for the result: if Alice's axis and Bob's axis are an angle $\Theta$ apart on the sphere,

$$ P(\text{same answers}) = \cos^2\frac{\Theta}{2}. $$

Each question pair wants either the same answers or different ones, so the job is to choose four axes, Alice's $A_0, A_1$ and Bob's $B_0, B_1$, so that the three pairs that should agree are close together and the one pair that should differ is far apart. Put them on the circle 45° apart, in the order $A_0, B_0, A_1$ going one way and $B_1$ on the other side of $A_0$:

$$ A_0 = 0°, \qquad A_1 = 90°, \qquad B_0 = 45°, \qquad B_1 = -45°. $$

Then $A_0$ and $B_0$, $A_0$ and $B_1$, and $A_1$ and $B_0$ are each 45° apart, and the answers agree with probability $\cos^2 22.5° \approx 0.854$. $A_1$ and $B_1$ are 135° apart, so the answers agree with probability $\cos^2 67.5° \approx 0.146$ and differ with probability $0.854$, as that pair needs.

::: result The quantum strategy
Sharing $\ket{\Phi^+}$ and measuring along the axes above wins every question pair, and so every round, with probability

$$ \cos^2 22.5° = \frac{2 + \sqrt2}{4} \approx 0.854. $$
:::

<figure class="wg-fig">
<div class="wg" data-widget="chsh"><p class="wg-alt">Interactive CHSH game. In the answer-table mode, buttons set Alice's answer to each of her two questions and Bob's to each of his, and a diagram shows the two tables. In the Bell-pair mode, sliders set the four measurement angles, Alice's two and Bob's two, drawn as arrows in the x-z plane of the Bloch sphere. Four cells show the chance of winning for each pair of questions, and a bar shows the overall winning chance against marks at 75 percent, the limit for answer tables, and 85.4 percent. Buttons play one round or 1,000 rounds and report the winning rate with its error bar.</p></div>
<figcaption><b>Try it.</b> Play 1,000 rounds with the starting angles, then press <i>Best angles</i> and play again. Switch to <i>Answer tables</i> and look for a table that wins all four cells. Back in Bell-pair mode, drag Bob's angles away from the best values and watch which cells suffer.</figcaption>
</figure>

## Why 85% and not 100%

The quantum players win more often than any plan allows, but not always. In 1980 Boris Tsirelson proved that no quantum strategy, with any entangled state and any measurements, wins the CHSH game with probability above $\cos^2 22.5°$. Experiments usually report the CHSH quantity

$$ S = E_{00} + E_{01} + E_{10} - E_{11}, $$

where $E_{xy}$ is the average of $(-1)^{a \oplus b}$ for the questions $x, y$: $+1$ when the answers always agree, $-1$ when they always differ. Exercise 6 shows that the winning chance is $\frac12 + \frac{S}{8}$. Plans give $S \le 2$, quantum mechanics allows up to $2\sqrt2 \approx 2.83$, and a strategy that won every round would need $S = 4$. Delft's $S = 2.42$ corresponds to winning about 80% of rounds.

Why the ceiling sits there is a deeper question than it looks. In 1994 Sandu Popescu and Daniel Rohrlich described an imaginary box that wins every round and still cannot be used to send a message, so the impossibility of signalling does not by itself explain the 85%. The limit comes from the structure of quantum mechanics, and which simple principle singles it out is still studied. What is certain is the order of the three numbers: plans reach 75%, Bell pairs 85%, and nothing that exists in nature has been seen to go higher.

## What a Bell test rules out, and what it does not

The game proves something about any theory, not only quantum mechanics. If the measured winning rate is above 75%, then at least one of the assumptions behind the classical limit is false:

- **Answers fixed in advance.** Each particle's result for each possible question is settled before the question is asked, by information it carries.
- **Locality.** A particle's answer does not depend on the question asked of the other particle at the same moment far away.
- **Free choice of questions.** The questions are not correlated with the hidden information, as they would be if the random number generators and the particles had been arranged by a common cause.

Quantum mechanics gives up the first: the answers do not exist until the measurements are made. Some interpretations keep definite answers at the price of a non-local mechanism, which still cannot be used to signal. No interpretation can keep all three.

Experiments before 2015 left gaps, called loopholes. Stuart Freedman and John Clauser's 1972 test at Berkeley set its analysers before the photons were emitted, so in principle a slow signal could have coordinated the answers. Alain Aspect's team at Orsay switched the settings while the photons were in flight in 1982, but their detectors missed most photons, which left open the possibility that the detected ones were an unrepresentative sample. The 2015 experiments closed both gaps in the same run: Delft by detecting every electron's answer and by its distance and timing, and the Vienna and Boulder teams with highly efficient photon detectors. The third assumption, free choice, cannot be closed by any experiment completely; it can only be pushed back, for instance by letting light from distant stars or the choices of human volunteers pick the questions.

::: pitfall "A Bell test shows that signals travel faster than light"
Each player's answers alone are fair coins, whatever the other is asked, Lesson 1.6. The correlations appear only when the two lists are compared, which requires an ordinary message. A Bell test rules out local plans; it does not create a faster-than-light channel.
:::

::: pitfall "85% is only a little more than 75%, so it might be luck"
Over 1,000 rounds the standard error of a winning rate near 0.85 is about $\sqrt{0.85 \times 0.15 / 1000} \approx 0.011$. The gap of about 0.10 is nine standard errors. The widget lets you check how often a table reaches 85% by chance: never, in practice.
:::

::: pitfall "Bell's theorem proves that quantum mechanics is random, and nothing more"
It says more: no model with answers carried by the particles, deterministic or random, reproduces the correlations, unless the answers can depend on the distant question. Randomness alone, shared in advance, is exactly what the classical limit already covers.
:::

::: lab Where this shows up
Bell tests are now a tool. In 1991 Artur Ekert proposed a key distribution scheme in which Alice and Bob check their shared pairs with a Bell test: a high enough score proves that no eavesdropper holds a copy of their answers, whatever devices they were sold. This idea grew into **device-independent** cryptography and certified random number generation, in which the security rests on the measured Bell violation rather than on trust in the hardware. Lesson 7.2 covers it.

On quantum processors, a CHSH test is a quick demonstration that two qubits are genuinely entangled, and its score is a convenient check of a two-qubit gate. Many cloud platforms include it among their first tutorial circuits.
:::

## Summary

- In the CHSH game, Alice gets $x$, Bob gets $y$, and they win when $a \oplus b = x \cdot y$.
- No fixed table of answers wins all four question pairs, because the four conditions are contradictory. Shared randomness only mixes tables. The classical limit is 75%.
- Sharing $\ket{\Phi^+}$ and measuring at $A_0 = 0°$, $A_1 = 90°$, $B_0 = 45°$, $B_1 = -45°$ wins with probability $\cos^2 22.5° \approx 85.4\%$, which Tsirelson proved is the quantum maximum.
- In terms of $S = E_{00} + E_{01} + E_{10} - E_{11}$, the winning chance is $\frac12 + \frac{S}{8}$: plans give $S \le 2$, quantum mechanics up to $2\sqrt2$.
- A winning rate above 75% rules out answers fixed in advance and carried by the particles, given locality and free choice. Loophole-free tests in 2015 confirmed the violation; none of it allows signalling.

## Exercises

::: exercise 1 · Warm-up
Alice always answers $x$ and Bob always answers 0. Which question pairs do they win, and what is their winning chance?

::: solution
They win when $x \oplus 0 = x \cdot y$, that is when $x = xy$. For $x = 0$ both sides are 0: win for $y = 0$ and $y = 1$. For $x = 1, y = 1$: $1 = 1$, win. For $x = 1, y = 0$: $1 \ne 0$, loss. Three of four, so 75%.
:::
:::

::: exercise 2 · Warm-up
Alice and Bob share $\ket{\Phi^+}$ and both measure along $z$ for question 0 and along $x$ for question 1, so the angles are $0°, 90°$ for both. Find the winning chance.

::: solution
$(0, 0)$: same axis, always agree, win with probability 1. $(0, 1)$ and $(1, 0)$: axes 90° apart, agree with probability $\frac12$. $(1, 1)$: same axis, always agree, but they need to differ: probability 0. Average: $\frac{1 + \frac12 + \frac12 + 0}{4} = \frac12$. Entanglement alone is not enough; the angles matter.
:::
:::

::: exercise 3 · Core
Explain, without the XOR trick, why the table $a_0 = a_1 = b_0 = 0$, $b_1 = 1$ fails one question pair, and which one.

::: solution
The pairs need: $(0,0)$ same, $(0,1)$ same, $(1,0)$ same, $(1,1)$ different. With $a_0 = 0$ and $b_1 = 1$, the pair $(0,1)$ gives $0, 1$: different, a loss. The others: $(0,0)$ gives $0, 0$, win; $(1,0)$ gives $0, 0$, win; $(1,1)$ gives $0, 1$, different, win. It loses only $(0, 1)$. Every table loses somewhere, and fixing one cell breaks another.
:::
:::

::: exercise 4 · Core
With Alice's axes at $0°$ and $90°$, show that Bob's best axes are at $\pm 45°$ by computing the winning chance of the cells $(0, y)$ and $(1, y)$ as functions of Bob's angle $\beta_y$.

::: solution
For $y = 0$ both of Bob's cells want agreement: the chance is $\frac12\left[\cos^2\frac{\beta_0}{2} + \cos^2\frac{\beta_0 - 90°}{2}\right]$, which is largest when $\beta_0$ sits halfway between $0°$ and $90°$, at $45°$. For $y = 1$ the cell with $x = 0$ wants agreement and the cell with $x = 1$ wants disagreement: $\frac12\left[\cos^2\frac{\beta_1}{2} + \sin^2\frac{\beta_1 - 90°}{2}\right]$. Since $\sin^2\frac{\beta - 90°}{2} = \cos^2\frac{\beta + 90°}{2}$, this asks $\beta_1$ to be close to both $0°$ and $-90°$, so $\beta_1 = -45°$. Each cell then gives $\cos^2 22.5° \approx 0.854$.
:::
:::

::: exercise 5 · Core
Alice and Bob play 1,000 rounds with the best quantum strategy and win 846. Give the winning rate with its standard error, and say how many standard errors it lies above 75%.

::: solution
The rate is 0.846. The standard error is $\sqrt{0.846 \times 0.154 / 1000} \approx 0.0114$. The gap to 0.75 is 0.096, about 8.4 standard errors. A result this far above the classical limit would essentially never come from a plan by chance.
:::
:::

::: exercise 6 · Challenge
Let $E_{xy} = P(\text{same}) - P(\text{different})$ for questions $x, y$. Show that the winning chance is $\frac12 + \frac{S}{8}$ with $S = E_{00} + E_{01} + E_{10} - E_{11}$. Compute $S$ for the best quantum angles, and for the table "always answer 0".

::: solution
For a cell that wants agreement, $P(\text{win}) = P(\text{same}) = \frac{1 + E}{2}$. For the cell $(1,1)$, $P(\text{win}) = P(\text{different}) = \frac{1 - E_{11}}{2}$. Averaging the four cells: $\frac14\left[\frac{1 + E_{00}}{2} + \frac{1 + E_{01}}{2} + \frac{1 + E_{10}}{2} + \frac{1 - E_{11}}{2}\right] = \frac12 + \frac{S}{8}$. For $\ket{\Phi^+}$ with axes $\Theta$ apart, $E = \cos^2\frac{\Theta}{2} - \sin^2\frac{\Theta}{2} = \cos\Theta$, so the best angles give $S = 3\cos 45° - \cos 135° = 4\cdot\frac{1}{\sqrt2} = 2\sqrt2$. "Always answer 0" gives $E = 1$ in every cell, so $S = 1 + 1 + 1 - 1 = 2$.
:::
:::

::: exercise 7 · Challenge
Delft measured $S = 2.42 \pm 0.20$ from 245 rounds. Convert this to a winning rate with its error bar. Why do you think the team reported a probability of about 4% that a plan could produce the result, rather than simply "2.1 standard errors"?

::: solution
The winning rate is $\frac12 + \frac{2.42}{8} \approx 0.80$, with an error of $\frac{0.20}{8} = 0.025$. The value $S = 2.42$ is $(2.42 - 2)/0.20 = 2.1$ standard errors above the limit. With only 245 rounds, the bell-curve approximation behind "standard errors" is rough, and a plan could also adapt over time in ways that break the assumption of independent rounds. A probability computed directly, valid for any plan however it behaves from round to round, makes a stronger claim, which is what a test of this importance needs.
:::
:::
