---
id: A09
title: "Variational algorithms: VQE and QAOA"
slug: variational-algorithms-vqe-and-qaoa
headline: ["A short circuit with knobs,", "a classical computer turning them."]
dek: "Phase estimation needs long circuits and error correction. Variational algorithms were designed for the machines that exist now: a short parameterised circuit prepares a trial state, the quantum computer estimates its energy or cost by repeated measurement, and a classical optimiser adjusts the parameters. The variational eigensolver of 2014 targets ground-state energies; the quantum approximate optimisation algorithm of the same year targets combinatorial problems. This lesson builds both, shows how energies and gradients are measured, and explains the obstacles, from shot noise to barren plateaus, that have so far kept them from beating classical methods."
keywords: ["variational quantum eigensolver", "VQE", "QAOA", "variational principle", "ansatz", "hardware-efficient ansatz", "unitary coupled cluster", "parameter-shift rule", "shot noise", "MaxCut", "approximation ratio", "barren plateaus", "hybrid quantum-classical", "NISQ"]
level: L2
minutes: 60
date: 2026-12-10
before: "Lesson 2.8 for Pauli rotations and Hamiltonians as sums of Pauli strings, Lesson 1.3 for measuring in other bases, and Lesson 0.5 for the statistics of repeated measurement."
prereqs: [A08, C03]
objectives:
  - State the variational principle and describe the loop of a variational quantum algorithm
  - Estimate the energy of a Hamiltonian written as a sum of Pauli strings, and count the shots needed for a given precision
  - Derive the parameter-shift rule for gradients, and set up QAOA for MaxCut
  - Explain local minima, shot noise, barren plateaus and noise as obstacles, and compare QAOA with classical approximation algorithms
posts: [gpu-in-the-loop]
reading:
  - ref: peruzzo-2014
    where: "The whole paper"
    why: "The first variational eigensolver, run on a photonic chip for the molecule HeH⁺."
  - ref: farhi-2014
    where: "The introduction and the analysis of MaxCut"
    why: "The original QAOA, with the analysis for MaxCut on 3-regular graphs at one layer."
  - ref: cerezo-2021
    where: "The sections on ansätze, measurement, optimisers and trainability"
    why: "A broad review of variational algorithms: ansätze, measurement, optimisers and trainability."
  - ref: mcclean-2018
    where: "The whole paper"
    why: "The barren plateau result: gradients of random deep circuits vanish exponentially in the number of qubits."
  - ref: kandala-2017
    where: "The main text"
    why: "A widely cited experiment on superconducting qubits, with up to six qubits and molecules up to BeH₂."
quiz:
  - q: "What does the variational principle guarantee?"
    options: ["The optimiser finds the ground state", "The ansatz is universal", "The energy of any trial state is at least the ground energy", "The gradient is never zero"]
    answer: 2
    why: "$\\langle\\psi|H|\\psi\\rangle \\geq E_0$ for every normalised state. So a lower measured energy is always closer to the truth, but there is no guarantee of reaching $E_0$."
  - q: "To estimate $\\langle X_1\\rangle$ on a quantum computer, what do you do before measuring qubit 1 in the computational basis?"
    options: ["Apply H to qubit 1", "Nothing", "Apply X to qubit 1", "Apply a CNOT"]
    answer: 0
    why: "H turns the $X$ basis into the $Z$ basis, so the outcome frequencies give $\\langle X_1\\rangle$. For $Y$, apply $S^\\dagger$ and then H."
  - q: "For a gate $e^{-i\\theta P/2}$ with $P$ a Pauli string, the parameter-shift rule gives $\\partial E/\\partial\\theta$ as"
    options: ["It cannot be measured", "A finite difference with a tiny step", "$E(\\theta)/\\theta$", "$E(\\theta + \\pi/2) - E(\\theta - \\pi/2)$, halved"]
    answer: 3
    why: "The energy is a sinusoid in $\\theta$ of the form $a + b\\cos\\theta + c\\sin\\theta$, so two evaluations a quarter turn apart give the exact derivative, with no small step to amplify shot noise."
  - q: "One QAOA layer on 3-regular graphs guarantees a cut of at least what fraction of the maximum?"
    options: ["0.5", "0.6924", "0.878", "1"]
    answer: 1
    why: "Farhi, Goldstone and Gutmann proved 0.6924 for $p = 1$. The classical algorithm of Goemans and Williamson guarantees 0.878 on every graph."
  - q: "What is a barren plateau?"
    options: ["A region where the energy is lowest", "A hardware fault", "A cost function whose gradients are exponentially small in the number of qubits almost everywhere, so the optimiser cannot find a direction", "The end of the optimisation"]
    answer: 2
    why: "McClean and colleagues showed this for random circuits deep enough to spread entanglement widely. Estimating such small gradients needs exponentially many shots."
---

In 2013 a group led by Jeremy O'Brien at the University of Bristol and Alán Aspuru-Guzik at Harvard posted a paper with a different idea of how to use a small quantum computer. Phase estimation, which finds energies exactly, needs long coherent circuits that no device could run. Alberto Peruzzo, Jarrod McClean and their colleagues instead let a quantum processor prepare a trial state from a few adjustable settings, measured its energy, and let a classical computer adjust the settings to bring the energy down. On a photonic chip, with two qubits, they found the ground-state energy of the molecular ion HeH⁺. The paper appeared in *Nature Communications* in 2014.
{: .lead-in }

In November 2014 Edward Farhi, Jeffrey Goldstone and Sam Gutmann at MIT proposed a variational algorithm for optimisation problems, the quantum approximate optimisation algorithm, or QAOA. Together the two ideas defined the main programme for noisy quantum computers in the following decade.

Variational algorithms are easy to run and hard to make useful. This lesson explains both halves.

## The variational principle

Let $H$ have eigenvalues $E_0 \leq E_1 \leq \cdots$. Any normalised state can be written in the eigenbasis as $\sum_k c_k|E_k\rangle$, and then
$$\langle\psi|H|\psi\rangle = \sum_k |c_k|^2 E_k \geq E_0\sum_k|c_k|^2 = E_0 .$$

::: result Variational principle
The energy of every trial state is at least the ground energy, with equality exactly for ground states. Minimising $\langle\psi(\boldsymbol\theta)|H|\psi(\boldsymbol\theta)\rangle$ over a family of states gives an upper bound on $E_0$, and the best state in the family.
:::

The principle is old; chemists have used it for nearly a century with classical families of trial states. The quantum version uses families that classical computers cannot represent efficiently.

## The loop

::: definition Variational quantum eigensolver (VQE)
1. A parameterised circuit $U(\boldsymbol\theta)$, the **ansatz**, prepares $|\psi(\boldsymbol\theta)\rangle = U(\boldsymbol\theta)|0\rangle$.
2. The quantum computer estimates $E(\boldsymbol\theta) = \langle\psi(\boldsymbol\theta)|H|\psi(\boldsymbol\theta)\rangle$ by repeated measurement.
3. A classical optimiser proposes new parameters, and the loop repeats until the energy stops falling.
:::

Each circuit is short, so it can run before decoherence sets in, and errors in one run do not accumulate across the loop. The price is moved elsewhere: into many repetitions, and into the quality of the ansatz and the optimiser.

### Measuring the energy

Write $H = \sum_j c_jP_j$ as a sum of Pauli strings (Lesson 2.8). Each $\langle P_j\rangle$ is measured separately: rotate each qubit into the basis of its Pauli factor ($H$ for $X$, $S^\dagger$ then $H$ for $Y$, nothing for $Z$), measure all qubits, and multiply the $\pm1$ outcomes of the qubits in the string. Strings that commute qubit by qubit can share the same shots.

Each $\langle P_j\rangle$ is the mean of $\pm 1$ outcomes, with variance at most 1 per shot. With $S$ shots per term, the estimate of $E$ has variance at most $\sum_j c_j^2/S$, and a careful allocation of shots across terms gives
$$\text{shots needed} \approx \frac{\big(\sum_j|c_j|\big)^2}{\varepsilon^2}$$
for precision $\varepsilon$. For molecules the sum of coefficients is large and the target precision small, so a single energy can need millions of shots, and an optimisation needs many energies.

### Choosing an ansatz

Two families dominate.

- **Hardware-efficient** ansätze alternate layers of one-qubit rotations with entangling gates native to the device. They are cheap to run, but have no connection to the physics of the problem.
- **Problem-inspired** ansätze come from the problem. For chemistry, the unitary coupled-cluster ansatz adapts a successful classical method; it is accurate but needs deep circuits.

The trade-off is between expressibility, whether the family contains a good answer, and trainability, whether the optimiser can find it.

## Gradients by parameter shift

Many optimisers need gradients. Suppose $\theta$ enters through one gate $e^{-i\theta P/2}$ with $P$ a Pauli string. Since $P^2 = I$, the gate is $\cos\frac\theta2 I - i\sin\frac\theta2 P$, and the energy, quadratic in these entries, has the form $a + b\cos\theta + c\sin\theta$.

::: result Parameter-shift rule
$$\frac{\partial E}{\partial\theta} = \frac{E(\theta + \pi/2) - E(\theta - \pi/2)}{2}.$$
Two energy estimates at shifted parameters give the exact derivative.
:::

A finite difference $\frac{E(\theta + h) - E(\theta - h)}{2h}$ with small $h$ divides shot noise by $h$, which blows it up; the parameter shift uses a large step and keeps the noise at the level of one energy estimate. A full gradient with $m$ parameters costs $2m$ energy estimates.

<figure class="wg-fig">
<div class="wg" data-widget="landscape" data-mode="vqe"><p class="wg-alt">Interactive variational eigensolver for two qubits with Hamiltonian H = −Z1Z2 − g(X1 + X2). A heat map shows the exact energy over the two ansatz angles θ1 and θ2, from −π to π, brighter where the energy is lower. A small circuit diagram shows the ansatz: Ry(θ1) on qubit 1, Ry(θ2) on qubit 2, then a CNOT. Clicking the map sets the start; buttons take one gradient step or thirty, with gradients from the parameter-shift rule. A segmented control sets the shots per Pauli term: exact, 10,000, 1,000 or 100. A chart tracks the estimated energy at each step against the exact ground energy, and readouts give the energy at the current point and the ground energy.</p></div>
<figcaption><b>Try it.</b> Run 30 steps with exact values and watch the path reach a bright valley. Switch to 100 shots and run again from the same start: the energy chart jitters and the path wanders near the bottom. Change g and see the energy map reshape; the ground energy moves with it.</figcaption>
</figure>

## QAOA

The quantum approximate optimisation algorithm applies the same loop to combinatorial problems. Take **MaxCut**: split the vertices of a graph into two sets so that as many edges as possible connect the sets. With one qubit per vertex, the number of cut edges is the eigenvalue of
$$C = \sum_{(i,j) \in E} \frac{1 - Z_iZ_j}{2}$$
on the basis state that labels each side by 0 or 1.

::: definition QAOA with p layers
Start in $|+\rangle^{\otimes n}$ and alternate
$$|\boldsymbol\gamma,\boldsymbol\beta\rangle = e^{-i\beta_pB}e^{-i\gamma_pC}\cdots e^{-i\beta_1B}e^{-i\gamma_1C}|+\rangle^{\otimes n}, \qquad B = \sum_i X_i,$$
then maximise $\langle C\rangle$ over the $2p$ angles. Sampling the final state gives candidate cuts.
:::

$e^{-i\gamma C}$ is a layer of $ZZ$ rotations, one per edge; $e^{-i\beta B}$ is a layer of $X$ rotations. The structure comes from adiabatic evolution (Lesson 6.6): as $p$ grows, QAOA can approximate a slow change from $B$ to $C$, which reaches the optimum. For small $p$ it is a heuristic with a few knobs.

<figure class="wg-fig">
<div class="wg" data-widget="landscape" data-mode="qaoa"><p class="wg-alt">Interactive QAOA for MaxCut on a five-node graph with six edges, a five-cycle plus one chord, whose best cut is 5 edges. A heat map shows the exact expected cut over the two angles γ, from 0 to π, and β, from 0 to π/2, brighter where the expected cut is larger. Clicking sets the start; buttons take one or thirty gradient-ascent steps, with a choice of shots per term. A chart tracks the estimated cut at each step, and a drawing of the graph shows a sampled cut, with cut edges highlighted.</p></div>
<figcaption><b>Try it.</b> Run from the default start: the expected cut climbs to about 4.1 of 5. Sample a few cuts and see how often you get the best one. Now click near the middle right of the map and run again: the optimiser settles on a lower hill, about 3.5, and stays there.</figcaption>
</figure>

For one layer on 3-regular graphs, Farhi, Goldstone and Gutmann proved that QAOA's expected cut is at least 0.6924 of the maximum. The classical algorithm of Michel Goemans and David Williamson, from 1995, guarantees 0.878 on every graph, and classical heuristics do better still in practice. Whether QAOA at larger depth beats the best classical methods on any problem of interest remains open.

## Obstacles

**Local minima.** The cost function of a variational algorithm is not convex. An optimiser can stop on a hill or in a valley that is not the best one, as the QAOA widget shows with only two parameters.

**Shot noise.** Every energy and every gradient is an estimate. As the optimiser approaches a minimum the gradients shrink, and resolving them needs more shots. Optimisation runs often stop because the remaining progress is below the noise.

**Barren plateaus.** In 2018 Jarrod McClean and colleagues showed that for circuits that are random enough, such as deep hardware-efficient ansätze, the gradient with respect to any parameter has variance that shrinks exponentially with the number of qubits. Almost everywhere the cost function is flat to within any affordable number of shots. Later work showed that noise causes the same effect for circuits whose depth grows with the number of qubits, and that cost functions defined by global properties are worse than local ones.

**Noise.** Each gate's error shifts the energy. Error mitigation (Lesson 8.3) reduces the bias at the cost of more shots.

::: pitfall "A variational algorithm finds the ground state because of the variational principle"
The principle guarantees only that every measured energy is an upper bound. Whether the ansatz contains a state close to the ground state, and whether the optimiser can find it with affordable shots, are separate questions, and for large problems the answers are often no. A VQE energy is as good as the ansatz, the optimiser and the shot budget together.
:::

::: lab Where this shows up
Variational experiments have grown from two qubits on a photonic chip to tens and then hundreds of superconducting qubits, for molecules, spin models and optimisation problems. In 2017 Abhinav Kandala and colleagues at IBM used up to six qubits and over a hundred Pauli terms to find ground energies of molecules up to BeH₂. No variational experiment has yet shown a clear advantage over the best classical methods for a useful problem, and the costs in this lesson explain why. The hybrid loop itself, a quantum processor inside a classical optimisation, is common to many near-term methods and is the subject of Lesson 8.4.
:::

## Summary

- The variational principle makes the energy of any trial state an upper bound on the ground energy. VQE minimises it over a parameterised circuit, with a classical optimiser in the loop.
- The energy of $H = \sum_jc_jP_j$ is estimated term by term after basis rotations. Precision $\varepsilon$ costs about $(\sum_j|c_j|)^2/\varepsilon^2$ shots.
- The parameter-shift rule gives exact gradients from two shifted energies, keeping shot noise under control.
- QAOA alternates cost and mixer layers to approximate combinatorial optima. At one layer on 3-regular graphs it guarantees 0.6924 of the maximum cut, below the classical 0.878.
- Local minima, shot noise, barren plateaus and hardware noise limit both methods. No useful quantum advantage from them has yet been shown.

## Exercises

::: exercise 1 · Warm-up
Compute the energy of $|00\rangle$ and of $|{+}{+}\rangle$ for $H = -Z_1Z_2 - g(X_1 + X_2)$. Which is lower for $g = 1$? How do both compare with the ground energy $-\sqrt{1 + 4g^2}$?

::: solution
$|00\rangle$: $\langle Z_1Z_2\rangle = 1$, $\langle X_i\rangle = 0$, so $E = -1$. $|{+}{+}\rangle$: $\langle Z_1Z_2\rangle = 0$, $\langle X_i\rangle = 1$, so $E = -2g$. At $g = 1$: $-1$ and $-2$, both above $-\sqrt5 \approx -2.236$, as the variational principle requires.
:::
:::

::: exercise 2 · Warm-up
Which basis rotations measure $\langle X_1Y_2\rangle$? Can $X_1Y_2$ and $Z_1Z_2$ be measured from the same shots?

::: solution
H on qubit 1; $S^\dagger$ then H on qubit 2; measure both and multiply the $\pm1$ outcomes. $X_1Y_2$ and $Z_1Z_2$ commute as whole operators, but not qubit by qubit, so they cannot share computational-basis shots after single-qubit rotations; they could with a two-qubit (Bell-type) measurement.
:::
:::

::: exercise 3 · Core
Derive the parameter-shift rule. Show that if $E(\theta) = a + b\cos\theta + c\sin\theta$ then $\frac{E(\theta+\pi/2) - E(\theta - \pi/2)}{2} = E'(\theta)$.

::: solution
$E(\theta \pm \pi/2) = a + b\cos(\theta\pm\pi/2) + c\sin(\theta\pm\pi/2) = a \mp b\sin\theta \pm c\cos\theta$. Half the difference is $-b\sin\theta + c\cos\theta = E'(\theta)$.
:::
:::

::: exercise 4 · Core
A Hamiltonian has 100 Pauli terms, each with coefficient of size 0.1. How many shots does the bound $(\sum|c_j|)^2/\varepsilon^2$ give for $\varepsilon = 10^{-3}$? How many energy estimates does one gradient need with 50 parameters?

::: solution
$\sum|c_j| = 10$, so $100/10^{-6} = 10^8$ shots per energy. A gradient with 50 parameters needs 100 energies, so $10^{10}$ shots. At a few thousand shots per second that is over a month for one gradient, which is why measurement cost is a central problem.
:::
:::

::: exercise 5 · Core
For a single edge $(1,2)$, write $C$ and find the QAOA state and $\langle C\rangle$ for $p = 1$ in terms of $\gamma$ and $\beta$. What is the best value?

::: solution
$C = (1 - Z_1Z_2)/2$. Using $\langle C\rangle = \frac12 - \frac12\langle Z_1Z_2\rangle$ and working through the two layers gives $\langle C\rangle = \frac12 + \frac12\sin(4\beta)\sin\gamma$. The maximum, 1, is at $\gamma = \pi/2$ and $\beta = \pi/8$: one layer solves a single edge exactly.
:::
:::

::: exercise 6 · Challenge
Show that the energy of a state is at least $E_0$, and that equality holds only for states in the ground eigenspace. Then explain why a variational energy can be close to $E_0$ while the state is far from the ground state, when the gap $E_1 - E_0$ is small.

::: solution
$\langle H\rangle - E_0 = \sum_k|c_k|^2(E_k - E_0) \geq 0$, with equality only if $c_k = 0$ whenever $E_k > E_0$. If $\langle H\rangle - E_0 = \delta$, then the weight outside the ground space is at most $\delta/(E_1 - E_0)$. When the gap is small, a small $\delta$ allows a large weight on excited states: the energy is a poor witness of the state.
:::
:::

::: exercise 7 · Challenge
Suppose each gradient component has variance $\sigma^2 = 2^{-n}$ over random parameter settings, as in a barren plateau. How many shots are needed to tell a typical gradient component from zero, for $n = 20$ and $n = 50$?

::: solution
A typical component has size about $\sigma = 2^{-n/2}$. An estimate from $S$ shots has noise about $1/\sqrt S$, so we need $S \gtrsim 2^n$. For $n = 20$ that is about $10^6$ shots per component; for $n = 50$ about $10^{15}$, which is out of reach. The exponential cost of measurement, not the circuit, is the problem.
:::
:::
