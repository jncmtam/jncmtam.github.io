---
id: T06
title: "Other models: measurement-based, adiabatic, annealing"
slug: other-models
headline: ["The same power, without a sequence of gates:", "compute by measuring, or by changing a Hamiltonian slowly."]
dek: "The circuit model is one way to describe a quantum computation. Two others are equivalent to it in power and quite different in practice: measurement-based computation, which consumes an entangled resource state one measurement at a time, and adiabatic computation, which follows a ground state as a Hamiltonian changes. Quantum annealing is the noisy, special-purpose relative of the second. This lesson explains each, why they are equivalent, and what the annealing experiments show."
keywords: ["measurement-based quantum computation", "one-way quantum computer", "cluster state", "graph state", "byproduct operators", "feed-forward", "adiabatic quantum computation", "adiabatic theorem", "spectral gap", "Landau–Zener transition", "adiabatic Grover search", "quantum annealing", "transverse-field Ising model", "stoquastic Hamiltonians", "D-Wave"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 1.8 for teleportation, Lesson 2.8 for Hamiltonian evolution, and Lesson 6.4 for history states."
prereqs: [C08, A08]
objectives:
  - Build a cluster state and show how single-qubit measurements on it apply gates, with Pauli byproducts corrected by feed-forward
  - State the adiabatic condition in terms of the minimum spectral gap, and use the Landau–Zener formula to see how the gap sets the run time
  - Explain why adiabatic and circuit computation are polynomially equivalent, and why adiabatic search needs a carefully chosen schedule
  - Distinguish quantum annealing from adiabatic computation, and read the annealing experiments with their classical counterparts
posts: []
reading:
  - ref: raussendorf-briegel-2001
    where: "The whole letter"
    why: "The one-way quantum computer, introduced in four pages."
  - ref: briegel-2009
    where: "Sections on cluster states and on the computational model"
    why: "A review of measurement-based computation by its originators and colleagues."
  - ref: albash-lidar-2018
    where: "Sections I, II and on the equivalence with the circuit model"
    why: "The standard review of adiabatic quantum computation."
  - ref: ronnow-2014
    where: "The definitions of speedup and the main results"
    why: "How to test an annealer against classical algorithms fairly."
quiz:
  - q: "In measurement-based computation, what does the computer do after preparing the cluster state?"
    options: ["Measures single qubits, choosing later bases according to earlier outcomes", "Applies two-qubit gates between distant qubits", "Cools the system to its ground state", "Nothing: the answer is already in the state"]
    answer: 0
    why: "All entanglement is created at the start; the computation is driven by adaptive single-qubit measurements."
  - q: "What sets the run time of adiabatic computation?"
    options: ["The number of qubits only", "The largest energy in the Hamiltonian", "The temperature", "The minimum spectral gap along the path, roughly as its inverse square"]
    answer: 3
    why: "To stay in the ground state the change must be slow compared with the gap; the standard condition gives T of order 1/g_min²."
  - q: "Adiabatic search with a linear schedule takes time of order N. How did Roland and Cerf recover √N?"
    options: ["By adding more qubits", "By adjusting the speed to the local gap, slowing down only near the minimum", "By using a different final Hamiltonian", "By running at high temperature"]
    answer: 1
    why: "The gap is small only near the middle of the path, so the evolution can move fast elsewhere."
  - q: "What did Aharonov and colleagues show in 2004?"
    options: ["Adiabatic computation is weaker than circuits", "Annealers solve NP-complete problems", "Adiabatic computation and the circuit model are polynomially equivalent", "Cluster states cannot be made"]
    answer: 2
    why: "They used a history-state Hamiltonian, as in Kitaev's construction, as the final Hamiltonian, and showed the gap stays inverse-polynomial."
  - q: "What did Rønnow and colleagues find in 2014 for a D-Wave Two device on random spin-glass instances?"
    options: ["No evidence of quantum speed-up when the whole data set was considered", "An exponential speed-up", "That the device was not quantum", "That annealing is universal"]
    answer: 0
    why: "Comparing scaling with optimised classical algorithms, they found no evidence of speed-up overall, while noting that subsets of instances needed further study."
---

Every algorithm in this course so far has been a circuit: a sequence of gates followed by measurements. In 2000 and 2001 two different proposals did without the sequence. Edward Farhi, Jeffrey Goldstone, Sam Gutmann and Michael Sipser suggested starting a system in the easy ground state of one Hamiltonian and changing it slowly into a Hamiltonian whose ground state encodes the answer. Robert Raussendorf and Hans Briegel showed that a fixed entangled state of many qubits, measured one qubit at a time, can carry out any quantum computation.
{: .lead-in }

Both models turned out to have exactly the power of circuits, in the sense of BQP. Both changed how hardware is designed: measurement-based computation is the natural model for photonic architectures, and the adiabatic idea, in a noisy form called quantum annealing, runs on commercial machines with thousands of qubits.

## Measurement-based computation

::: definition Cluster state
Place a qubit in $|+\rangle$ at each vertex of a graph and apply a controlled-Z gate across every edge. The result is a **graph state**; on a square lattice it is called a **cluster state**. Since the CZ gates commute, the order does not matter.
:::

Computation starts once the state is ready, and uses only single-qubit measurements. The basic step involves two qubits joined by an edge. If the first holds $|\psi\rangle$ and the second $|+\rangle$, the CZ gives $a|0\rangle|+\rangle + b|1\rangle|-\rangle$. Measuring the first qubit in the basis $(|0\rangle \pm e^{-i\theta}|1\rangle)/\sqrt2$ leaves the second qubit in
$$X^m\, H\, P(\theta)\, |\psi\rangle,$$
where $P(\theta) = \text{diag}(1, e^{i\theta})$ and $m \in \{0, 1\}$ is the outcome (Exercise 3). It is teleportation (Lesson 1.8) with a gate added. Four such steps along a chain of five qubits give any single-qubit rotation, and the CZ bonds between neighbouring chains give the entangling gates.

The outcome $m$ is random, so each step leaves a Pauli **byproduct**. Byproducts are pushed forward: a later rotation $P(\theta)$ that must act after an $X$ is replaced by $P(-\theta)$, so the sign of later measurement angles depends on earlier results. This **feed-forward** (Lesson 1.11) is what makes the model work. Measurements in Pauli bases need no adaptation, so the Clifford part of a computation can be done in the first round, all at once.

::: result Universality of the one-way computer
Single-qubit measurements on a cluster state, with classical feed-forward, simulate any quantum circuit with polynomial overhead. (Raussendorf and Briegel, 2001; detailed proof with Daniel Browne, 2003)
:::

The model separates entanglement from computation. Making the resource state is the hard part, and it can be done in advance, in pieces, or probabilistically, with failed pieces discarded. This suits photons, which are easy to measure and hard to make interact (Lesson 5.5).

## Adiabatic computation

Choose an initial Hamiltonian $H_0$ with an easy ground state and a final Hamiltonian $H_1$ whose ground state encodes the answer, and run
$$H(s) = (1 - s)H_0 + sH_1,$$
with $s = t/T$ running from 0 to 1 over a total time $T$.

The **adiabatic theorem** says that if the change is slow enough, a system that starts in the ground state stays close to it. How slow depends on the **spectral gap** $g(s)$ between the ground state and the first excited state. A standard sufficient condition is
$$T \gg \frac{\max_s \|dH/ds\|}{g_{\min}^2}.$$
The physics is clearest at an avoided crossing between two levels, where the gap is smallest. If the levels are swept through the crossing at a constant rate, the chance of jumping to the excited level is given by the Landau–Zener formula, $\exp(-\pi g_{\min}^2/2v)$, with $v$ the rate at which the energy difference between the two crossing levels changes.

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="adiabatic"><p class="wg-alt">Interactive Landau–Zener sweep for a two-level system with Hamiltonian minus half delta X minus half epsilon Z, where epsilon is swept linearly from minus 10 to 10. Sliders set the minimum gap Δ, from 0.1 to 2, the total sweep time T, from 0.3 to 1,000 on a logarithmic scale, and the progress through the sweep; a Play button animates it. The upper panel shows the two energy levels with their avoided crossing and two dots whose sizes show the population in each level. The lower panel plots the probability of ending in the ground state against T: dots from the simulation and a dashed curve from the Landau–Zener formula. Readouts give the final ground-state probability and the time scale W over Δ squared.</p></div>
<figcaption><b>Try it.</b> At gap 0.5 and sweep time 20, press Play: only about a third of the population ends in the ground level. Raise T to 200 and about 98% follows the ground state. Now halve the gap to 0.25: at T = 200 only about 62% does, and it takes T = 800 to reach 98% again. Halving the gap costs four times the time.</figcaption>
</figure>

**Search.** For Grover's problem, take $H_0 = I - |u\rangle\langle u|$ with $|u\rangle$ the uniform superposition and $H_1 = I - |m\rangle\langle m|$. The gap is smallest at $s = \frac12$, where it equals $1/\sqrt N$ (Exercise 5). A linear schedule must be slow everywhere and takes time of order $N$, no better than classical search. Jérémie Roland and Nicolas Cerf showed in 2002 that adjusting the speed to the local gap, slow only near the minimum, gives time of order $\sqrt N$, recovering Grover's speed-up.

**Equivalence.** Any adiabatic computation can be simulated by a circuit, by splitting the evolution into short time steps (Lesson 2.8). The converse was shown by Dorit Aharonov, Wim van Dam, Julia Kempe, Zeph Landau and Seth Lloyd in 2004: take as $H_1$ a Hamiltonian whose ground state is the history state of the circuit, as in Kitaev's construction (Lesson 6.4), and prove that the gap along the path is at least inverse-polynomial. Adiabatic computation is therefore universal for BQP.

The hard part is the gap. For optimisation problems, the gap can become exponentially small. Boris Altshuler, Hari Krovi and Roland showed in 2010 that for random instances of an NP-complete problem, a localisation effect produces such gaps near the end of the evolution, so adiabatic optimisation with the standard path takes exponential time on those instances.

::: pitfall "Adiabatic computers solve hard optimisation problems by finding the lowest energy"
They do if the evolution is slow compared with the minimum gap, and for hard instances that gap can be exponentially small, making the run time exponential. Adiabatic computation has the same power as circuits, and no evidence suggests that circuits solve NP-complete problems efficiently (Lesson 6.1).
:::

## Quantum annealing

Tadashi Kadowaki and Hidetoshi Nishimori proposed **quantum annealing** in 1998, as a quantum version of simulated annealing: replace the slowly decreasing temperature with a slowly decreasing transverse field,
$$H(s) = -A(s)\sum_i X_i + B(s)\,H_{\text{Ising}},$$
$$H_{\text{Ising}} = \sum_i h_i Z_i + \sum_{i<j} J_{ij} Z_i Z_j ,$$
where $A$ falls from large to zero and $B$ rises, so the final Hamiltonian is a classical Ising problem. Annealing differs from adiabatic computation in practice: the hardware runs at finite temperature and is coupled to its environment, the anneal may be too fast to be adiabatic, and the problem Hamiltonians are **stoquastic** (their off-diagonal elements in the computational basis are non-positive). Stoquastic Hamiltonians avoid the sign problem of quantum Monte Carlo, so many of them can be simulated classically.

D-Wave Systems builds annealers from superconducting flux qubits; Mark Johnson and colleagues at the company reported annealing with these "manufactured spins" in 2011. The question was whether they were faster than classical methods. In 2014 Troels Rønnow and colleagues compared a D-Wave Two device with up to 503 qubits against classical algorithms on random spin-glass instances, defining speed-up by how the time to solution scales with problem size. They found no evidence of quantum speed-up over the data set as a whole.

Later work changed the question from optimisation to simulation. In 2023 Andrew King and colleagues at D-Wave showed that a 5,000-qubit annealer reproduced the coherent critical dynamics of a programmable spin glass, in quantitative agreement with the Schrödinger equation on small instances. In 2025 they reported that annealers sampled quench dynamics of spin glasses in two and three dimensions that several leading classical methods could not match. In 2025 Joseph Tindall and colleagues and, separately, Linda Mauron and Giuseppe Carleo posted classical simulations that reached comparable accuracy on some of these systems, the same exchange seen for circuit sampling in Lesson 6.3.

::: lab Where this shows up
Measurement-based ideas underlie photonic fault tolerance, where small entangled resource states are joined by measurements into a large cluster that also implements an error-correcting code. Feed-forward with low latency is the control-system challenge of Lesson 5.9. The variational algorithm QAOA (Lesson 2.9) is a discretised annealing schedule with adjustable steps. Annealers are used commercially for optimisation heuristics; the evidence for an advantage there is weaker than for simulation, and claims should be read with the four questions of Lesson 6.3.
:::

## Summary

- A cluster state is made by CZ gates between qubits in $|+\rangle$. Single-qubit measurements on it, with feed-forward to undo random Pauli byproducts, perform any quantum computation.
- Adiabatic computation follows the ground state of a slowly changing Hamiltonian. The run time grows as the inverse square of the minimum gap, as the Landau–Zener formula shows for one crossing.
- Adiabatic search needs a schedule matched to the gap to achieve √N. Using history-state Hamiltonians, adiabatic computation is equivalent to the circuit model.
- Quantum annealing is a finite-temperature, stoquastic, special-purpose version of adiabatic optimisation. Tests against optimised classical algorithms found no general speed-up for optimisation; recent claims concern the simulation of quantum dynamics, and classical methods have answered some of them.

## Exercises

::: exercise 1 · Warm-up
Compute $\text{CZ}|+\rangle|+\rangle$ and show that it equals $\frac{1}{\sqrt2}(|0\rangle|+\rangle + |1\rangle|-\rangle)$. Is it entangled?

::: solution
$|+\rangle|+\rangle = \frac12(|00\rangle + |01\rangle + |10\rangle + |11\rangle)$. CZ flips the sign of $|11\rangle$, giving $\frac12(|00\rangle + |01\rangle + |10\rangle - |11\rangle)$. Grouping the terms by the first qubit, this is $\frac{1}{\sqrt2}\left(|0\rangle|+\rangle + |1\rangle|-\rangle\right)$. It is entangled: its Schmidt decomposition has two equal terms, since $|+\rangle$ and $|-\rangle$ are orthogonal. It is a Bell state up to a Hadamard on the second qubit.
:::
:::

::: exercise 2 · Warm-up
Using the widget's formula $P_{\text{ground}} = 1 - \exp(-\pi\Delta^2 T/4W)$ with $W = 10$, find the sweep time that gives 99% at $\Delta = 0.5$. What happens to it if $\Delta$ is halved?

::: solution
$\pi \cdot 0.25 \cdot T/40 = \ln 100 \approx 4.61$, so $T \approx 235$. Halving $\Delta$ divides $\Delta^2$ by 4, so $T$ must be multiplied by 4, to about 940.
:::
:::

::: exercise 3 · Core
Let qubit 1 hold $a|0\rangle + b|1\rangle$ and qubit 2 hold $|+\rangle$. After a CZ, project qubit 1 onto $\frac{1}{\sqrt2}(\langle0| + (-1)^m e^{i\theta}\langle1|)$. Show that qubit 2 is left in $X^m H P(\theta)(a|0\rangle + b|1\rangle)$, and that each outcome has probability ½.

::: solution
After the CZ the state is $a|0\rangle|+\rangle + b|1\rangle|-\rangle$. Projecting leaves qubit 2 in $\frac{1}{\sqrt2}\left(a|+\rangle + (-1)^m e^{i\theta} b|-\rangle\right)$. This is $H$ applied to $\frac{1}{\sqrt2}\left(a|0\rangle + (-1)^m e^{i\theta}b|1\rangle\right)$, which equals $\frac{1}{\sqrt2} Z^m P(\theta)|\psi\rangle$. Since $HZ = XH$, this is $\frac{1}{\sqrt2}X^m H P(\theta)|\psi\rangle$. The norm squared is ½ for each $m$.
:::
:::

::: exercise 4 · Core
Show that $X P(\theta) X = e^{i\theta} P(-\theta)$. Use it to explain why, after a byproduct $X$ from an earlier step, the next measurement angle must change sign.

::: solution
Conjugating by $X$ swaps the diagonal entries, so $X P(\theta) X = \text{diag}(e^{i\theta}, 1)$. Factoring out $e^{i\theta}$ leaves $\text{diag}(1, e^{-i\theta}) = P(-\theta)$. Suppose the state carries a byproduct, $X|\phi\rangle$, and we want $P(\theta')$ applied to $|\phi\rangle$. Measuring at angle $-\theta'$ applies $P(-\theta')X|\phi\rangle$. This equals $X\,(XP(-\theta')X)|\phi\rangle$, which is proportional to $X P(\theta')|\phi\rangle$: the wanted gate, with the byproduct still in front, to be handled later. So the angle used depends on the earlier outcome.
:::
:::

::: exercise 5 · Core
For adiabatic search with $H_0 = I - |u\rangle\langle u|$ and $H_1 = I - |m\rangle\langle m|$, the gap of $H(s) = (1-s)H_0 + sH_1$ is
$$g(s) = \sqrt{1 - 4\left(1 - \tfrac1N\right)s(1-s)}.$$ Find its minimum, and estimate the run time of a linear schedule from $T \sim 1/g_{\min}^2$.

::: solution
$s(1-s)$ is largest at $s = \frac12$, where $g = \sqrt{1 - (1 - \frac1N)} = 1/\sqrt N$. A linear schedule must satisfy the condition at the worst point, giving $T \sim N$, no faster than checking items one by one. Roland and Cerf's local schedule moves at speed proportional to $g(s)^2$, and integrating $ds/g(s)^2$ gives time of order $\sqrt N$.
:::
:::

::: exercise 6 · Challenge
Explain both directions of the equivalence between adiabatic and circuit computation: how a circuit simulates an adiabatic evolution, and why Aharonov and colleagues needed a history-state Hamiltonian, not just "the Hamiltonian whose ground state is the output", for the other direction.

::: solution
A circuit simulates $e^{-i\int H(t)dt}$ by splitting $[0, T]$ into short steps and using product formulas for each local term (Lesson 2.8); the cost is polynomial in $T$ and the number of terms. For the converse, the final Hamiltonian must be local, and its ground state must be computable from the circuit. The output state of a circuit is generally not the ground state of any simple local Hamiltonian that can be written down without already knowing it. The history state is: Kitaev's construction gives a local Hamiltonian with it as ground state, built gate by gate. Measuring the clock in the history state yields the final time with probability $1/(T+1)$, which can be raised by padding the circuit with identity gates. The remaining work is to show that the gap along the path from a simple initial Hamiltonian stays at least inverse-polynomial.
:::
:::

::: exercise 7 · Challenge
A study reports median time to solution for an annealer and for simulated annealing on random instances. Annealer: 1 ms at $n = 200$ and 8 ms at $n = 500$. Simulated annealing: 0.1 ms at $n = 200$ and 3.2 ms at $n = 500$. (Illustrative numbers.) Fit each to $A \cdot 2^{bn}$, find where the curves would cross, and give two reasons to distrust the extrapolation.

::: solution
Annealer: $2^{300b} = 8$, so $b = 0.010$. Simulated annealing: $2^{300b} = 32$, so $b \approx 0.0167$. The annealer is slower at these sizes but scales better; the curves cross when $10 = 2^{0.00667(n - 200)}$, at $n \approx 700$. Reasons for caution: two points cannot establish an exponential law; if the annealer's run time was fixed rather than optimised for each size, its small-$n$ times are inflated and its scaling looks artificially flat, a pitfall Rønnow and colleagues pointed out; and the classical baseline may not be the best algorithm for these instances. A fair claim compares optimised scaling against the best classical method.
:::
:::
