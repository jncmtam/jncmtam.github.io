---
id: I09
title: Measuring entanglement
slug: measuring-entanglement
headline: ["Is this state entangled, and how much?", "Two questions, both harder than they look."]
dek: "For pure states of two systems, entanglement has one natural measure, the entanglement entropy. Mixed states, the kind every experiment produces, are harder: deciding whether a state is entangled at all can be difficult, and different measures answer different operational questions. This lesson defines separability, gives the partial transpose test and entanglement witnesses, introduces concurrence, entanglement of formation and negativity, and follows a Bell pair as noise turns it from strongly entangled to separable, passing through a region where it is entangled but violates no Bell inequality."
keywords: ["entanglement measure", "separable state", "Werner state", "partial transpose", "PPT criterion", "Peres–Horodecki criterion", "entanglement witness", "concurrence", "entanglement of formation", "negativity", "logarithmic negativity", "entanglement distillation", "LOCC", "bound entanglement", "CHSH"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 1.6 for Bell states, Lesson 1.9 for the CHSH inequality, Lesson 3.3 for why the transpose is not a channel, and Lesson 3.6 for entanglement entropy."
prereqs: [I03, I06]
objectives:
  - Define separable states and explain why entanglement is defined relative to local operations and classical communication
  - Apply the partial transpose test, and use a fidelity witness to certify entanglement in an experiment
  - Compute concurrence, entanglement of formation and negativity for Werner states
  - Explain why entanglement, a negative partial transpose and Bell violation are different properties, using the Werner family
posts: []
reading:
  - ref: horodecki-2009
    where: "Sections on separability criteria, entanglement witnesses and entanglement measures"
    why: "The standard review, with the full map of criteria and measures."
  - ref: peres-1996
    where: "The whole paper"
    why: "A short paper that introduces the partial transpose test and applies it to Werner states."
  - ref: wootters-1998
    where: "The main result and its examples"
    why: "A closed formula for the entanglement of formation of any two-qubit state."
  - ref: bennett-1996
    where: "The sections defining entanglement of formation and distillation"
    why: "Where the operational measures of mixed-state entanglement were first set out."
quiz:
  - q: "A two-qubit state's partial transpose has a negative eigenvalue. What follows?"
    options: ["The state is separable", "Nothing", "The state is entangled", "The state violates CHSH"]
    answer: 2
    why: "Separable states always have a positive partial transpose, so a negative eigenvalue proves entanglement. For two qubits the converse also holds."
  - q: "The Werner state $p|\\Psi^-\\rangle\\langle\\Psi^-| + (1-p)\\frac I4$ is entangled exactly when"
    options: ["$p > \\frac13$", "$p > 0$", "$p > \\frac{1}{\\sqrt2}$", "$p = 1$"]
    answer: 0
    why: "The smallest eigenvalue of the partial transpose is $\\frac{1 - 3p}{4}$, negative exactly when $p > \\frac13$."
  - q: "Which property must every entanglement measure have?"
    options: ["It is at most 1 for any dimension", "It equals the von Neumann entropy of the whole state", "It is linear in the state", "It does not increase under local operations and classical communication"]
    answer: 3
    why: "Entanglement is the resource that LOCC cannot create, so a measure of it must not grow under LOCC."
  - q: "An experiment prepares a two-qubit state with fidelity 0.8 to the Bell state $|\\Phi^+\\rangle$. What can be concluded?"
    options: ["Nothing without full tomography", "The state is entangled, because every separable state has fidelity at most $\\frac12$ with a Bell state", "The state violates CHSH", "The state is pure"]
    answer: 1
    why: "Fidelity above $\\frac12$ with a maximally entangled two-qubit state is an entanglement witness."
  - q: "For a pure state of two systems, which measure do entanglement of formation, distillable entanglement and entanglement cost all reduce to?"
    options: ["Concurrence", "The negativity", "The entropy of either reduced state", "The fidelity with a Bell state"]
    answer: 2
    why: "For pure states every reasonable measure, in the asymptotic sense, is the entanglement entropy $S(\\rho_A) = S(\\rho_B)$."
---

In 1989 Reinhard Werner published a paper in *Physical Review A* with a long title about quantum states with Einstein–Podolsky–Rosen correlations that admit a hidden-variable model. He gave a precise definition of what it means for a mixed state to be unentangled: it can be prepared by two parties using local operations and shared randomness. Then he wrote down a family of two-particle states, mixtures of a singlet with white noise.
{: .lead-in }

Some of those states are entangled under his definition, yet he constructed a local hidden-variable model that reproduces every projective measurement on them. They violate no Bell inequality. Entanglement and Bell nonlocality, which had looked like the same thing for pure states, came apart. The states now carry his name, and this lesson uses them to show how entanglement is detected and measured.

## Separable and entangled

::: definition Separable state
A state of systems $A$ and $B$ is **separable** if it is a mixture of product states,
$$\rho_{AB} = \sum_ip_i\,\rho^A_i\otimes\rho^B_i ,$$
and **entangled** otherwise.
:::

Separable states are exactly those that two parties can prepare with **LOCC**, local operations and classical communication, starting from nothing shared. Entanglement is the resource that LOCC cannot create, so any sensible **entanglement measure** $E$ must not increase under LOCC, and must vanish on separable states.

For a pure state $|\psi\rangle_{AB}$ there is essentially one answer. The entanglement entropy $S(\rho_A)$ of Lesson 3.6 measures both how many Bell pairs are needed to make $n$ copies of $|\psi\rangle$ by LOCC, and how many can be extracted from them, per copy, as $n$ grows. For mixed states these two quantities, the **entanglement cost** and the **distillable entanglement**, can differ, and other measures appear.

## Detecting entanglement

Deciding whether a general state is separable is hard: Leonid Gurvits showed in 2003 that the exact problem is NP-hard. For two qubits, though, there is a complete test.

::: result Partial transpose criterion (Peres; Horodecki)
If $\rho_{AB}$ is separable, its **partial transpose** $\rho^{T_B}$, the transpose applied to $B$ alone, has no negative eigenvalues. For two qubits, and for a qubit with a qutrit, the converse holds: $\rho^{T_B} \geq 0$ implies separable.
:::

The reason: transposing $B$ in a product state gives another product state, since $(\rho^B_i)^T$ is still a valid state. But the transpose is not completely positive (Lesson 3.3), so on an entangled state it can produce a negative eigenvalue. In larger dimensions there are entangled states with positive partial transpose. They cannot be distilled into Bell pairs, and are called **bound entangled**.

In an experiment, full tomography is expensive. An **entanglement witness** is an observable $W$ with $\mathrm{Tr}(W\sigma) \geq 0$ for every separable $\sigma$, so that a negative value proves entanglement. The most used is the fidelity witness: every separable two-qubit state has fidelity at most $\frac12$ with a Bell state (Exercise 5), so measuring a fidelity above $\frac12$ certifies entanglement.

## Measures for two qubits

::: definition Concurrence, formation and negativity
- The **entanglement of formation** $E_F(\rho)$ is the least average entanglement entropy over all ways of writing $\rho$ as a mixture of pure states.
- For two qubits, Wootters showed that $E_F = H\big(\frac{1 + \sqrt{1 - C^2}}{2}\big)$, where the **concurrence** $C(\rho)$, between 0 and 1, has a closed formula from the eigenvalues of $\rho(Y\otimes Y)\rho^*(Y\otimes Y)$.
- The **negativity** $N(\rho)$ is the sum of the absolute values of the negative eigenvalues of $\rho^{T_B}$, and the **log-negativity** is $\log_2(1 + 2N)$.
:::

For the Werner state $\rho_W = p|\Psi^-\rangle\langle\Psi^-| + (1-p)\frac I4$:

<div class="table-wrap" markdown="1">

| Quantity | Value | Positive when |
|---|---|---|
| Smallest eigenvalue of $\rho_W^{T_B}$ | $\frac{1 - 3p}{4}$ | negative for $p > \frac13$ |
| Concurrence | $\max\big(0, \frac{3p - 1}{2}\big)$ | $p > \frac13$ |
| Negativity | $\max\big(0, \frac{3p - 1}{4}\big)$ | $p > \frac13$ |
| Largest CHSH value | $2\sqrt2\,p$ | exceeds 2 for $p > \frac{1}{\sqrt2}$ |

</div>

<figure class="wg-fig">
<div class="wg" data-widget="entangle" data-model="mix"><p class="wg-alt">Interactive picture of a singlet degraded by noise. Buttons choose how the noise enters: mixing white noise directly, depolarizing one qubit, or depolarizing both, and a slider sets the noise. Two groups of bars show the four eigenvalues of the state and of its partial transpose; a negative bar, in red, means entangled. A chart plots concurrence, entanglement of formation and log-negativity against the singlet weight p, with a marker at the current state, above a strip marking where the state is separable (p up to 1/3), entangled with a local model (up to 1/2), entangled without a CHSH violation (up to 1/√2), and CHSH-violating. Readouts give the smallest partial-transpose eigenvalue, the concurrence and the entanglement of formation, and the best CHSH value.</p></div>
<figcaption><b>Try it.</b> Lower p from 1: the red bar shrinks and disappears at 1/3, when every measure reaches zero together. At p = 0.6 the state is entangled but its best CHSH value is only 1.70. Switch to depolarizing both qubits: entanglement is gone already at q ≈ 0.42, while depolarizing one qubit takes q = 2/3.</figcaption>
</figure>

The Werner family shows three different thresholds. Below $p = \frac13$ the state is separable. Werner's model covers $p \leq \frac12$, so those states, though entangled, produce only local correlations under projective measurements. Above $p = \frac{1}{\sqrt2}$ the CHSH inequality is violated. Between $\frac12$ and $\frac{1}{\sqrt2}$, CHSH is not violated, and whether other Bell tests can show nonlocality is a harder question that research has narrowed but not fully closed.

::: pitfall "A state that violates no Bell inequality is not entangled"
Werner states with $\frac13 < p \leq \frac12$ are entangled, as the partial transpose shows, and yet a local hidden-variable model reproduces all their projective measurement statistics. Bell violation certifies entanglement, but its absence does not rule entanglement out. Entanglement witnesses and the partial transpose detect entanglement that Bell tests miss, at the cost of trusting the measurement devices.
:::

::: lab Where this shows up
Experiments certify entanglement mostly with witnesses, for example by reporting a Bell-state or GHZ-state fidelity above $\frac12$, since full tomography grows exponentially with the number of qubits. Quantum networks distribute Bell pairs that arrive noisy, close to Werner states, and **entanglement distillation** turns many noisy pairs into fewer good ones by LOCC (Lesson 7.5). Device-independent key distribution needs a Bell violation, not only entanglement, which is why its noise tolerance is lower than for ordinary entanglement-based protocols (Lesson 7.2).
:::

## Summary

- A state is separable if it is a mixture of product states, equivalently preparable by LOCC; otherwise it is entangled. Entanglement measures do not increase under LOCC.
- For pure states, the entanglement entropy is the measure; for mixed states, cost, distillable entanglement, formation and negativity can differ.
- A negative eigenvalue of the partial transpose proves entanglement; for two qubits it is also necessary. A fidelity above $\frac12$ with a Bell state is a practical witness.
- Werner states are separable for $p \leq \frac13$, entangled above, local under projective measurements up to $p = \frac12$, and CHSH-violating only above $p = \frac{1}{\sqrt2}$.

## Exercises

::: exercise 1 · Warm-up
Compute the partial transpose of $|\Phi^+\rangle\langle\Phi^+| = \frac12\sum_{i,j}|ii\rangle\langle jj|$ and its eigenvalues.

::: solution
Transposing $B$ maps $|i\rangle\langle j|_B \mapsto |j\rangle\langle i|_B$, so $\frac12\sum_{ij}|i\rangle\langle j|\otimes|j\rangle\langle i| = \frac12\,\mathrm{SWAP}$. The swap has eigenvalues $+1$ (three times) and $-1$ (once), so the partial transpose has eigenvalues $\frac12, \frac12, \frac12, -\frac12$.
:::
:::

::: exercise 2 · Warm-up
For the Werner state with $p = 0.5$, give the smallest partial-transpose eigenvalue, the concurrence and the largest CHSH value. Is it entangled? Does it violate CHSH?

::: solution
$\frac{1 - 1.5}{4} = -0.125$; $C = \frac{1.5 - 1}{2} = 0.25$; CHSH $= 2\sqrt2(0.5) \approx 1.41$. Entangled, and no CHSH violation.
:::
:::

::: exercise 3 · Core
A singlet's second qubit passes through a depolarizing channel $\rho \mapsto (1-q)\rho + q\,\mathrm{Tr}(\rho)\frac I2$. Show that the result is a Werner state with $p = 1 - q$. At what $q$ is entanglement lost? Repeat when both qubits are depolarized with the same $q$.

::: solution
$(\mathrm{id}\otimes\mathcal D)(\Psi^-) = (1-q)\Psi^- + q\,\rho_A\otimes\frac I2 = (1-q)\Psi^- + q\frac I4$, since $\rho_A = \frac I2$. Entanglement is lost at $1 - q = \frac13$, $q = \frac23$. With both, the same argument twice gives $p = (1-q)^2$, lost at $(1-q)^2 = \frac13$, $q = 1 - \frac{1}{\sqrt3} \approx 0.42$.
:::
:::

::: exercise 4 · Core
Show that every separable state has a positive partial transpose.

::: solution
$\big(\sum_ip_i\rho^A_i\otimes\rho^B_i\big)^{T_B} = \sum_ip_i\rho^A_i\otimes(\rho^B_i)^T$. Each $(\rho^B_i)^T$ is positive with trace 1, since transposition preserves eigenvalues, so the sum is a separable state and positive.
:::
:::

::: exercise 5 · Core
Show that $\langle\Phi^+|(|a\rangle\langle a|\otimes|b\rangle\langle b|)|\Phi^+\rangle \leq \frac12$ for any product of pure states, and conclude that $W = \frac12I - |\Phi^+\rangle\langle\Phi^+|$ is an entanglement witness.

::: solution
$\langle\Phi^+|a\rangle|b\rangle = \frac{1}{\sqrt2}\sum_ia_ib_i = \frac{1}{\sqrt2}\langle\bar a|b\rangle$, whose squared magnitude is at most $\frac12$. By linearity every separable state has $\langle\Phi^+|\sigma|\Phi^+\rangle \leq \frac12$, so $\mathrm{Tr}(W\sigma) \geq 0$. A state with fidelity $F > \frac12$ has $\mathrm{Tr}(W\rho) = \frac12 - F < 0$.
:::
:::

::: exercise 6 · Challenge
Compute the entanglement of formation of the Werner state with $p = 0.8$, and compare it with its log-negativity.

::: solution
$C = \frac{2.4 - 1}{2} = 0.7$, $\sqrt{1 - 0.49} \approx 0.714$, so $E_F = H(0.857) \approx 0.592$ ebits. The partial transpose has eigenvalues $0.45$ (three times) and $-0.35$, so $N = 0.35$ and the log-negativity is $\log_2(1.7) \approx 0.766$. The two measures disagree in value but agree on where entanglement starts.
:::
:::

::: exercise 7 · Challenge
Show that the largest CHSH value of the Werner state is $2\sqrt2\,p$. Use the fact that the CHSH operator is a sum of products of Pauli-type observables $A\otimes B$ with $\mathrm{Tr}(A) = \mathrm{Tr}(B) = 0$.

::: solution
For each term, $\mathrm{Tr}\big((A\otimes B)\rho_W\big) = p\,\langle\Psi^-|A\otimes B|\Psi^-\rangle + \frac{1-p}{4}\mathrm{Tr}(A)\mathrm{Tr}(B) = p\,\langle\Psi^-|A\otimes B|\Psi^-\rangle$. So every CHSH value of $\rho_W$ is $p$ times the value for the singlet, whose largest value is $2\sqrt2$ (Tsirelson's bound, Lesson 1.9). The maximum is $2\sqrt2\,p$, above 2 exactly for $p > \frac{1}{\sqrt2}$.
:::
:::
