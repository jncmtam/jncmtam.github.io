---
id: I08
title: General measurements and state discrimination
slug: general-measurements-and-state-discrimination
headline: ["Sometimes the best answer to a quantum question", "is “I don't know.”"]
dek: "The projective measurements of Part 1 are not the only measurements quantum mechanics allows. A qubit can be measured with three outcomes, or four, or with outcomes that are only partly reliable. This lesson introduces the general framework, measurement operators and POVMs, shows that every such measurement is a projective measurement on a larger system, and puts it to work on the basic task of telling two quantum states apart: either with the fewest errors, or with no errors at all at the price of sometimes giving up."
keywords: ["POVM", "positive operator-valued measure", "generalized measurement", "measurement operators", "Naimark dilation", "state discrimination", "minimum-error discrimination", "Helstrom measurement", "unambiguous state discrimination", "IDP limit", "trine measurement", "SIC-POVM", "readout error"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 1.3 for projective measurement, Lesson 3.3 for Kraus operators and Stinespring dilation, and Lesson 3.5 for the Helstrom bound."
prereqs: [I03, I05]
objectives:
  - Describe a general measurement by measurement operators or by a POVM, and compute outcome probabilities and post-measurement states
  - Construct a Naimark dilation that realises a POVM as a projective measurement on the system and an ancilla
  - Find the minimum-error measurement for two states with any prior probabilities
  - Construct the unambiguous discrimination measurement for two pure states and compute its success probability
posts: []
reading:
  - ref: nielsen-chuang
    where: "Sections 2.2.3 to 2.2.6, on general measurements and POVMs"
    why: "The measurement postulate in its general form, with POVM examples."
  - ref: barnett-croke-2009
    where: "The sections on minimum-error and unambiguous discrimination"
    why: "A tutorial review of state discrimination with worked examples and experiments."
  - ref: peres-1988
    where: "The whole paper"
    why: "A short paper that finds the best rate of error-free discrimination for two pure states."
  - ref: preskill-ch3
    where: "The sections on generalized measurement and POVMs"
    why: "Derives POVMs from projective measurements on a larger system."
quiz:
  - q: "A set of operators $\\{E_m\\}$ is a valid POVM when"
    options: ["Each $E_m$ is a projector", "Each $E_m \\geq 0$ and $\\sum_mE_m = I$", "There are at most $d$ of them", "They commute"]
    answer: 1
    why: "Positivity makes probabilities non-negative and the sum condition makes them add to 1 for every state. Nothing else is required."
  - q: "With equal priors, the best probability of identifying one of two pure states without ever being wrong is"
    options: ["$\\frac12$", "$|\\langle\\psi_1|\\psi_2\\rangle|$", "$1 - |\\langle\\psi_1|\\psi_2\\rangle|$", "$1 - |\\langle\\psi_1|\\psi_2\\rangle|^2$"]
    answer: 2
    why: "This is the Ivanovic–Dieks–Peres limit. The remaining probability, equal to the overlap, goes to the inconclusive outcome."
  - q: "Naimark's theorem says that every POVM"
    options: ["Can be realised as a projective measurement on the system together with an ancilla", "Has at most two outcomes", "Is projective", "Destroys the state"]
    answer: 0
    why: "Attach an ancilla, apply a unitary that correlates it with the system, and measure the ancilla projectively."
  - q: "How many outcomes can a POVM on a single qubit have?"
    options: ["Exactly 2", "At most 3", "At most 4", "Any finite number"]
    answer: 3
    why: "Any number of positive operators can sum to $I$. Four rank-one outcomes suffice for an informationally complete measurement, such as the tetrahedral SIC-POVM."
  - q: "You are given $|0\\rangle$ or $|+\\rangle$ with equal probability and must always answer. What is the best probability of being right?"
    options: ["0.5", "About 0.854", "0.707", "1"]
    answer: 1
    why: "Helstrom: $\\frac12\\big(1 + \\sqrt{1 - |\\langle0|+\\rangle|^2}\\big) = \\frac12(1 + 0.707)$."
---

In 1987 Igor Ivanovic asked a question in a short paper in *Physics Letters A*: two quantum states that are not orthogonal cannot be told apart with certainty, but could they sometimes be identified with certainty, if the measurement were allowed to answer "I don't know" the rest of the time? He showed that they could. Within a year Dennis Dieks and Asher Peres had found the best possible rate.
{: .lead-in }

Ivanovic's measurement has three outcomes on a qubit, so it cannot be a projective measurement in the sense of Part 1, which has at most two. It needs the general measurements that quantum mechanics allows, and this lesson builds them.

## General measurements

::: definition Measurement operators and POVM
A **measurement** is a set of operators $\{M_m\}$ with $\sum_mM_m^\dagger M_m = I$. Outcome $m$ occurs with probability
$$p(m) = \mathrm{Tr}\big(M_m\rho M_m^\dagger\big) = \mathrm{Tr}(E_m\rho), \qquad E_m = M_m^\dagger M_m,$$
and leaves the state $M_m\rho M_m^\dagger/p(m)$. The operators $E_m$ form a **POVM** (positive operator-valued measure): each $E_m \geq 0$ and $\sum_mE_m = I$.
:::

When only the outcome statistics matter, the POVM is all one needs. Projective measurements are the special case where the $E_m$ are orthogonal projectors. In general there can be more outcomes than dimensions, and the elements need not commute.

Three examples on a qubit:

- **Noisy readout.** A detector that reports 1 for $|0\rangle$ with probability $\varepsilon_0$ and reports 0 for $|1\rangle$ with probability $\varepsilon_1$ is the POVM $E_0 = (1-\varepsilon_0)|0\rangle\langle0| + \varepsilon_1|1\rangle\langle1|$, $E_1 = I - E_0$.
- **Trine.** Three pure states $|\varphi_k\rangle$ at 120° on a great circle of the Bloch sphere give $E_k = \frac23|\varphi_k\rangle\langle\varphi_k|$, which sum to $I$ (Exercise 1).
- **Tetrahedron.** Four pure states at the corners of a regular tetrahedron give $E_k = \frac12|\varphi_k\rangle\langle\varphi_k|$. Its statistics determine any qubit state completely, making it a **symmetric informationally complete** POVM, or SIC-POVM.

## Every POVM is a projective measurement in disguise

Given measurement operators $M_m$, define $V|\psi\rangle = \sum_mM_m|\psi\rangle\otimes|m\rangle_A$ on the system and an ancilla. The condition $\sum M_m^\dagger M_m = I$ makes $V$ an isometry, which extends to a unitary on system and ancilla. Measuring the ancilla in the basis $|m\rangle$ then gives outcome $m$ with probability $\|M_m|\psi\rangle\|^2$ and leaves $M_m|\psi\rangle$, up to normalisation.

::: result Naimark dilation
Every POVM can be realised by attaching an ancilla in a fixed state, applying a unitary to system and ancilla, and making a projective measurement of the ancilla.
:::

This is the Stinespring construction of Lesson 3.3 with the environment measured instead of discarded. POVMs add nothing beyond what unitaries and projective measurements already allow; they are the right way to describe what happens to the system alone.

## Telling two states apart

Alice sends $\rho_1$ with probability $p$ or $\rho_2$ with probability $q = 1 - p$. Bob must identify which. There are two standard goals.

::: result Minimum-error discrimination (Helstrom)
The highest probability of a correct guess is
$$P_{\text{success}} = \tfrac12\big(1 + \|p\rho_1 - q\rho_2\|_1\big),$$
achieved by projecting onto the positive part of $p\rho_1 - q\rho_2$. For pure states,
$$P_{\text{success}} = \tfrac12\Big(1 + \sqrt{1 - 4pq\,|\langle\psi_1|\psi_2\rangle|^2}\Big).$$
:::

With equal priors this is the bound of Lesson 3.5, $\frac12(1 + D)$.

::: result Unambiguous discrimination (Ivanovic, Dieks, Peres)
For two pure states with equal priors, a measurement that never misidentifies a state can succeed with probability at most
$$P_{\text{success}} = 1 - |\langle\psi_1|\psi_2\rangle| ,$$
and the remaining probability goes to an inconclusive outcome.
:::

The construction: outcome "it was $\psi_1$" uses the POVM element $E_1 = c\,|\psi_2^\perp\rangle\langle\psi_2^\perp|$, which never fires on $|\psi_2\rangle$, and likewise $E_2 = c\,|\psi_1^\perp\rangle\langle\psi_1^\perp|$. The largest $c$ that keeps $E_? = I - E_1 - E_2$ positive is $c = 1/(1 + |\langle\psi_1|\psi_2\rangle|)$.

<figure class="wg-fig">
<div class="wg" data-widget="info" data-mode="discriminate"><p class="wg-alt">Interactive comparison of two strategies for telling apart two pure qubit states, drawn in the x–z slice of the Bloch ball. A slider sets the angle between the states. Buttons choose the strategy: fewest errors, which measures along the axis splitting the two states and always answers, or never wrong, a three-outcome measurement whose two conclusive elements point opposite each state and whose inconclusive element points along z, with segment lengths showing each element's weight. Bars below give the exact probabilities of a correct answer, a wrong answer and no answer, and a button runs 1,000 random trials and marks the observed frequencies.</p></div>
<figcaption><b>Try it.</b> At 90° the fewest-errors strategy is right 85% of the time and wrong 15%. Switch to never wrong: it is right only 29% of the time, but the wrong bar is empty. Run the trials to check. Close the angle and both strategies degrade; at 180° both succeed every time.</figcaption>
</figure>

::: pitfall "A qubit measurement has two outcomes"
Projective measurements on a qubit have at most two outcomes, but POVMs can have any number. The unambiguous discrimination measurement has three, and the tetrahedral SIC-POVM has four. More outcomes do not mean more information: the Holevo bound of Lesson 3.7 still caps what a qubit can deliver at one bit.
:::

::: lab Where this shows up
Every real qubit readout is a POVM: assignment errors make "0" correspond to an element like $E_0$ above, not a projector. Readout error mitigation (Lesson 8.3) measures these confusion probabilities and inverts them. The B92 quantum key distribution protocol, proposed by Charles Bennett in 1992, encodes bits in two non-orthogonal states and relies on unambiguous discrimination, so that Bob knows which of his results are certain. Randomized measurement methods such as classical shadows, which estimate many properties of a state from few measurements, can be described as a POVM made of random bases.
:::

## Summary

- A general measurement is a set of operators $M_m$ with $\sum M_m^\dagger M_m = I$. Its statistics depend only on the POVM $E_m = M_m^\dagger M_m$: positive operators summing to $I$.
- POVMs can have more outcomes than the dimension. Naimark: every POVM is a projective measurement on the system plus an ancilla.
- Minimum-error discrimination of $\rho_1$ and $\rho_2$ with priors $p, q$ succeeds with probability $\frac12(1 + \|p\rho_1 - q\rho_2\|_1)$.
- Unambiguous discrimination of two pure states with equal priors succeeds with probability at most $1 - |\langle\psi_1|\psi_2\rangle|$, using a third, inconclusive outcome.

## Exercises

::: exercise 1 · Warm-up
Show that the trine POVM elements $\frac23|\varphi_k\rangle\langle\varphi_k|$ sum to $I$. Use $|\varphi\rangle\langle\varphi| = \frac12(I + \mathbf n\cdot\boldsymbol\sigma)$.

::: solution
$\sum_k\frac23\cdot\frac12(I + \mathbf n_k\cdot\boldsymbol\sigma) = \frac13\big(3I + (\sum_k\mathbf n_k)\cdot\boldsymbol\sigma\big) = I$, since three unit vectors at 120° in a plane sum to zero.
:::
:::

::: exercise 2 · Warm-up
A readout reports 1 for $|0\rangle$ with probability 0.02 and reports 0 for $|1\rangle$ with probability 0.05. Write $E_0$ and $E_1$, and find the probability of reading 0 for the state $|+\rangle$.

::: solution
$E_0 = 0.98|0\rangle\langle0| + 0.05|1\rangle\langle1|$, $E_1 = 0.02|0\rangle\langle0| + 0.95|1\rangle\langle1|$. For $|+\rangle$, $p(0) = \frac12(0.98 + 0.05) = 0.515$.
:::
:::

::: exercise 3 · Core
Bob receives $|0\rangle$ with probability 0.8 or $|+\rangle$ with probability 0.2. What is the best probability of guessing correctly? Compare with always guessing $|0\rangle$.

::: solution
$\frac12\big(1 + \sqrt{1 - 4(0.8)(0.2)(0.5)}\big) = \frac12(1 + \sqrt{0.68}) \approx 0.912$. Always guessing $|0\rangle$ is right with probability 0.8, so measuring helps.
:::
:::

::: exercise 4 · Core
Construct the unambiguous discrimination POVM for $|0\rangle$ and $|+\rangle$ with equal priors. Check that $E_?$ is positive, and compute the probability of each outcome when the state is $|0\rangle$.

::: solution
$|\langle0|+\rangle| = \frac{1}{\sqrt2}$, so $c = \frac{1}{1 + 1/\sqrt2} \approx 0.586$. "It was $|0\rangle$": $E_1 = c|-\rangle\langle-|$, which is zero on $|+\rangle$. "It was $|+\rangle$": $E_2 = c|1\rangle\langle1|$, zero on $|0\rangle$. $E_? = I - c(|-\rangle\langle-| + |1\rangle\langle1|)$; the bracket has eigenvalues $1 \pm \frac{1}{\sqrt2}$, so $E_?$ has eigenvalues $1 - c(1 + \frac{1}{\sqrt2}) = 0$ and $1 - c(1 - \frac{1}{\sqrt2}) > 0$, positive. For $|0\rangle$: $p(E_1) = c\cdot\frac12 \approx 0.293$, $p(E_2) = 0$, $p(E_?) \approx 0.707$.
:::
:::

::: exercise 5 · Core
Show that $V|\psi\rangle = \sum_mM_m|\psi\rangle\otimes|m\rangle$ satisfies $V^\dagger V = I$, and that measuring the ancilla gives outcome $m$ with probability $\langle\psi|E_m|\psi\rangle$.

::: solution
$V^\dagger V = \sum_{m,m'}M_{m'}^\dagger M_m\langle m'|m\rangle = \sum_mM_m^\dagger M_m = I$. The projector $I\otimes|m\rangle\langle m|$ applied to $V|\psi\rangle$ leaves $M_m|\psi\rangle\otimes|m\rangle$, whose squared norm is $\langle\psi|M_m^\dagger M_m|\psi\rangle = \langle\psi|E_m|\psi\rangle$.
:::
:::

::: exercise 6 · Challenge
Show that if two non-orthogonal pure states could be discriminated perfectly, they could be cloned. Then show that the unambiguous discrimination limit $1 - |\langle\psi_1|\psi_2\rangle|$ is consistent with no-cloning: what does a successful outcome let Bob do?

::: solution
Perfect discrimination tells Bob which state he has; he can then prepare as many copies of it as he likes, which clones the pair, contradicting no-cloning (Lesson 1.7). Unambiguous discrimination tells him the state only on a conclusive outcome, after which he can make copies; on the inconclusive outcome he cannot. This is a probabilistic cloner that succeeds with probability below 1, which no-cloning allows.
:::
:::

::: exercise 7 · Challenge
Derive the pure-state Helstrom formula: find the eigenvalues of $p|\psi_1\rangle\langle\psi_1| - q|\psi_2\rangle\langle\psi_2|$ and show that their absolute values sum to $\sqrt{1 - 4pq|\langle\psi_1|\psi_2\rangle|^2}$.

::: solution
The operator acts in the span of the two vectors, with trace $p - q$. Its determinant there is $-pq(1 - |\langle\psi_1|\psi_2\rangle|^2)$, from the Gram matrix. The eigenvalues are $\frac12\big((p - q) \pm \sqrt{(p - q)^2 + 4pq(1 - |o|^2)}\big)$ with $o = \langle\psi_1|\psi_2\rangle$. Since $(p - q)^2 + 4pq = 1$, the root is $\sqrt{1 - 4pq|o|^2}$. One eigenvalue is positive and one negative, so the sum of absolute values is their difference, $\sqrt{1 - 4pq|o|^2}$.
:::
:::
