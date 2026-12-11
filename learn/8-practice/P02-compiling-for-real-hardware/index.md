---
id: P02
title: Compiling for real hardware
slug: compiling-for-real-hardware
headline: ["A device runs a handful of gates on fixed pairs of qubits.", "The compiler rewrites your circuit to fit."]
dek: "A real processor offers a few native gates and couples each qubit to only a few neighbours. This lesson follows a circuit through the compiler: translation into native gates, the choice of physical qubits, the SWAPs that routing inserts, and the optimisation that removes what it can. The gate count that comes out sets the error you will see."
keywords: ["transpiler", "compiler", "transpile", "native gates", "basis gates", "instruction set architecture", "ISA circuit", "coupling map", "connectivity", "heavy-hex lattice", "qubit mapping", "layout", "routing", "SWAP insertion", "SABRE", "VF2Layout", "optimisation level", "virtual Z gate", "estimated success probability", "pass manager"]
level: L1
minutes: 45
date: 2026-12-11
before: "Lesson 8.1 on circuits in code and Lesson 1.10 on universal gate sets."
prereqs: [P01, C10]
objectives:
  - List the stages a compiler runs and what each one changes
  - Translate Hadamard and CNOT gates into a native set of Rz, √X and CZ
  - Count the SWAPs, and the two-qubit gates, needed to route a circuit onto a given coupling map
  - Estimate how compilation changes the chance that a circuit runs without error
posts: []
reading:
  - ref: li-ding-xie-2019
    where: "Sections 3 and 4: the problem and the SABRE algorithm"
    why: "The routing heuristic that Qiskit and other compilers build on."
  - ref: javadi-abhari-2024
    where: "The section on the transpiler"
    why: "How Qiskit's stages fit together, from its developers."
  - ref: cirq-docs
    where: "Guides on transforming circuits and on devices"
    why: "The same problems in a second framework."
quiz:
  - q: "How many CNOT (or CZ) gates does one SWAP cost?"
    options: ["One", "Two", "Three", "Four"]
    answer: 2
    why: "SWAP = CNOT·CNOT·CNOT with the middle one reversed."
  - q: "On many superconducting processors, why does an Rz gate count as free?"
    options: ["It is merged into the readout", "It is never used", "It is performed by the classical computer after measurement", "It is implemented by shifting the phase of later pulses in software, so it takes no time and adds no error"]
    answer: 3
    why: "The calibration data of such devices list Rz with zero duration and zero error."
  - q: "What does the routing stage of a compiler do?"
    options: ["Chooses the order in which jobs enter the queue", "Inserts SWAP gates so that every two-qubit gate acts on coupled qubits", "Translates gates into pulses", "Removes measurements"]
    answer: 1
    why: "Layout picks the starting physical qubits; routing moves qubits as the circuit proceeds."
  - q: "A circuit compiles to 10 CZ gates instead of 4. Each CZ fails with probability 0.004. Roughly how much lower is the chance that no CZ fails?"
    options: ["Unchanged", "About 0.1% lower", "About 2.3% lower", "About 25% lower"]
    answer: 2
    why: "(0.996)⁴ ≈ 0.984 and (0.996)¹⁰ ≈ 0.961: about 2.3 percentage points lower."
  - q: "Why fix seed_transpiler when you compare compiled circuits?"
    options: ["Layout and routing use randomised searches, so different seeds can give different gate counts", "It changes the noise", "It makes the circuit run faster", "It is required by the hardware"]
    answer: 0
    why: "Heuristics such as SABRE try random starting points and keep the best."
---

The circuits of this course assume that any gate can act on any qubit and that any two qubits can interact. A real processor offers neither. It runs a few native operations, calibrated every day, and a two-qubit gate works only between qubits that are wired, or otherwise coupled, to each other. Before a circuit runs, a compiler must rewrite it into a form the device accepts, and each rewrite can add gates, and so add errors.
{: .lead-in }

In Qiskit the compiler is called the **transpiler**, and its output is called an ISA circuit, for instruction set architecture: a circuit that uses only the device's native gates on its coupled pairs. IBM's cloud service accepts only ISA circuits. This lesson follows a five-qubit GHZ circuit through the compiler on a model of a 156-qubit IBM processor.

::: try The notebook for this lesson
The notebook compiles circuits for a line, a ring and the 156-qubit device model, prints the gate counts at each optimisation level, and checks that every compiled circuit is equivalent to the original.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P02-compiling.ipynb) [Download the notebook](/assets/learn/notebooks/P02-compiling.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P02-compiling.ipynb)
{: .nb-links }
:::

## What a device accepts

::: definition Native gates and coupling map
The **native gates** of a device are the operations it implements directly. The **coupling map** is a graph with a vertex for each physical qubit and an edge for each pair on which a native two-qubit gate is available. A circuit can run only if every gate is native and every two-qubit gate sits on an edge.
:::

The device model used here, Qiskit's `FakeFez`, copies the coupling map and a calibration snapshot of a 156-qubit processor. Its native gates are $R_z(\phi)$, $\sqrt X$, $X$ and CZ, plus measurement and reset. Its qubits sit on a heavy-hex lattice in which each qubit couples to at most three others. The snapshot gives these typical values:

<div class="table-wrap" markdown="1">

| Operation | Median error | Duration |
|---|---|---|
| $R_z(\phi)$ | 0 | 0 ns |
| $\sqrt X$, $X$ | $2.3\times10^{-4}$ | 24 ns |
| CZ | $3.9\times10^{-3}$ | 84 ns |
| Measurement | $7.6\times10^{-3}$ | 1,560 ns |

</div>

The zero for $R_z$ is real. On this kind of hardware a rotation about $z$ is applied by shifting the phase of every later pulse on that qubit, a bookkeeping step in the control software. It is called a **virtual Z gate**. Two-qubit gates cost about seventeen times more error than single-qubit ones, which is why compilers count them first.

## Translation

Every gate must be rewritten in the native set. Two identities do most of the work:
$$H = e^{i\pi/4}\, R_z(\tfrac{\pi}{2})\, \sqrt X\, R_z(\tfrac{\pi}{2}),$$
$$\mathrm{CNOT}_{c\to t} = (I \otimes H_t)\; \mathrm{CZ}\; (I \otimes H_t).$$
The global phase $e^{i\pi/4}$ has no physical effect (Lesson 1.2). The second identity holds because $HZH = X$: conjugating the target of a controlled-Z by Hadamards turns it into a controlled-X. Lesson 1.10 showed why a set like this is universal, and a known result bounds the cost of the general case: any two-qubit gate can be built from at most three CNOTs and single-qubit rotations.

## Layout and routing

The compiler must also decide which physical qubit plays each logical qubit. This choice is the **layout**. If a two-qubit gate then falls on an uncoupled pair, the compiler inserts **SWAP** gates to move one qubit's state next to the other: this is **routing**. A SWAP is three CNOTs,
$$\mathrm{SWAP} = \mathrm{CX}_{1\to2}\,\mathrm{CX}_{2\to1}\,\mathrm{CX}_{1\to2},$$
where CX is another name for CNOT, so each SWAP adds three two-qubit gates and their errors.

Take the star-shaped GHZ circuit: a Hadamard on $q_0$, then CNOTs from $q_0$ to $q_1, q_2, q_3, q_4$. On five qubits in a line, $q_0$ has at most two neighbours, so at least two SWAPs are needed. Placed at the end of the line it needs three, and the circuit grows from 4 two-qubit gates to 13. Placed in the middle it needs two, giving 10. Rewriting the circuit as a chain, CNOTs from $q_0$ to $q_1$, $q_1$ to $q_2$ and so on, prepares the same state with 4 gates and no SWAPs at all.

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="route"><p class="wg-alt">Interactive routing diagram. Five physical qubits, labelled p0 to p4, are drawn as circles joined by couplers: a line, a ring, or every pair. Each circle shows which logical qubit starts there. Buttons choose the circuit (a star of four CNOTs from q0, or a chain of neighbouring CNOTs), the device and the starting layout; a slider sets the two-qubit error rate. Couplers used by inserted SWAPs turn red with a count. Readouts give the number of two-qubit gates after routing and the probability that none of them fails, with and without routing.</p></div><figcaption><b>Try it.</b> Route the star onto the line in order: three SWAPs, 13 gates. Move <span class="math">$q_0$</span> to the middle and the count drops to 10, the same numbers Qiskit gives in the notebook. Then switch to the chain circuit, or to an all-to-all device, as in trapped-ion machines.</figcaption></figure>

Finding the layout and SWAPs that minimise the gate count is too expensive to do exactly for large circuits, so compilers use heuristics. SABRE, published by Gushu Li, Yufei Ding and Yuan Xie in 2019, runs a routing pass forward and backward through the circuit to choose a good starting layout, and chooses each SWAP by looking ahead at the gates that are waiting. Qiskit's preset compiler first tries VF2Layout, which searches for a layout that needs no SWAPs at all, and falls back to SABRE when none exists.

::: pitfall "The compiled circuit has different qubits"
After compilation, logical qubit 0 may live on physical qubit 103, and routing may leave the qubits permuted at the end. The framework maps measured bits back to your classical register, so counts are safe. A state vector or an operator taken from the compiled circuit is not: it is written in physical qubits, in the final permutation. Compare compiled and original circuits with a check that accounts for the layout, such as Qiskit's `Operator.from_circuit`.
:::

## Optimisation

The last stage removes what it can: adjacent gates that cancel, rotations that merge, and blocks of gates on two qubits that can be rebuilt from fewer CZs. Qiskit exposes four optimisation levels, 0 to 3; higher levels search harder. On the 156-qubit model, the notebook compiles the star GHZ circuit with these results:

<div class="table-wrap" markdown="1">

| Optimisation level | CZ gates | No error anywhere (estimate) |
|---|---|---|
| 0 | 13 | 0.882 |
| 1 | 10 | 0.936 |
| 3 | 7 | 0.948 |

</div>

The last column multiplies $(1 - e)$ over every gate and measurement, with each error $e$ taken from the calibration data.

::: result Error grows with the compiled gate count
If a circuit compiles to $G$ two-qubit gates of error $\varepsilon$ each, the probability that none of them fails is about
$$(1-\varepsilon)^{G} \approx e^{-\varepsilon G}.$$
Compilation changes $G$, often by a factor of two or more, so the same algorithm can succeed or fail on the same device depending on the compiler's choices. Layout, routing and optimisation are part of the experiment.
:::

::: lab Where this shows up
Every experiment on hardware reports, or should report, the compiled two-qubit gate count and depth, because those set the error. Algorithms are often rewritten to suit a coupling map: the chain GHZ above is one example, and the experiments of Lesson 6.3 chose circuits that match their processors' lattices. Devices with all-to-all coupling, such as trapped-ion machines, skip routing at the price of slower gates.
:::

## Summary

- A device accepts only native gates on coupled pairs; the compiler rewrites every circuit into that form.
- Translation uses identities such as $H \propto R_z(\pi/2)\sqrt X R_z(\pi/2)$ and $\mathrm{CNOT} = (I\otimes H)\,\mathrm{CZ}\,(I\otimes H)$; on superconducting devices $R_z$ is virtual and free.
- Layout assigns logical to physical qubits; routing inserts SWAPs, at three two-qubit gates each.
- Optimisation cancels and merges gates; higher levels search harder.
- The chance of an error-free run falls roughly as $e^{-\varepsilon G}$ in the compiled count $G$.

## Exercises

::: exercise 1 · Warm-up
A circuit needs 6 CNOTs as written, and routing inserts 4 SWAPs. How many two-qubit gates run on the device?

::: solution
$6 + 3 \times 4 = 18$, before any optimisation removes some.
:::
:::

::: exercise 2 · Warm-up
Using the table of typical values, which costs more error: one CZ or ten $\sqrt X$ gates? Which takes longer?

::: solution
One CZ, at $3.9\times10^{-3}$, against $10 \times 2.3\times10^{-4} = 2.3\times10^{-3}$. Ten $\sqrt X$ gates take 240 ns against 84 ns for one CZ, so the single-qubit gates take longer but fail less.
:::
:::

::: exercise 3 · Core
Verify that $R_z(\tfrac\pi2)\sqrt X R_z(\tfrac\pi2) = e^{-i\pi/4} H$, using $R_z(\phi) = \mathrm{diag}(e^{-i\phi/2}, e^{i\phi/2})$ and $\sqrt X = \tfrac12\begin{pmatrix}1+i & 1-i\\ 1-i & 1+i\end{pmatrix}$.

::: solution
Entry $(j,k)$ of the product is $(\sqrt X)_{jk}\, e^{i(\phi_j + \phi_k)}$ with $\phi_0 = -\pi/4$ and $\phi_1 = \pi/4$. The diagonal entries become $\tfrac{1+i}{2}e^{-i\pi/2} = \tfrac{1-i}{2}$ and $\tfrac{1+i}{2}e^{i\pi/2} = -\tfrac{1-i}{2}$; the off-diagonal ones are unchanged, $\tfrac{1-i}{2}$. So the product is $\tfrac{1-i}{2}\begin{pmatrix}1&1\\1&-1\end{pmatrix} = \tfrac{1-i}{\sqrt2}H = e^{-i\pi/4}H$.
:::
:::

::: exercise 4 · Core
Five qubits sit on a line, $p_0$ to $p_4$, with logical $q_i$ on $p_i$. Route the star circuit (CNOTs from $q_0$ to each other qubit) by hand. Then explain why no layout can do it with fewer than two SWAPs.

::: solution
$q_1$ is adjacent: run that CNOT. Swap $p_0, p_1$ to move $q_0$ to $p_1$, next to $q_2$; then swap $p_1, p_2$ to reach $q_3$; then $p_2, p_3$ to reach $q_4$. Three SWAPs. On a line every qubit has at most two neighbours, and $q_0$ must be adjacent at some time to each of four partners. A SWAP changes the neighbours of $q_0$ by at most one new partner, starting from two, so at least two SWAPs are needed; placing $q_0$ in the middle achieves two.
:::
:::

::: exercise 5 · Core
With two-qubit error $\varepsilon = 0.004$, compare the chance that no two-qubit gate fails for the star circuit on a line (13 gates), with $q_0$ in the middle (10 gates), and for the chain circuit (4 gates).

::: solution
$(0.996)^{13} \approx 0.949$, $(0.996)^{10} \approx 0.961$ and $(0.996)^{4} \approx 0.984$. Rewriting the circuit gains more than any layout.
:::
:::

::: exercise 6 · Challenge
Two qubits picked at random from a line of 49 are on average about 16.3 steps apart; on a $7\times7$ grid of the same 49 qubits, about 4.6 steps. If each CNOT between a random pair is routed on its own, how many extra CZs does it cost on each device, and on an all-to-all device?

::: solution
Qubits $d$ steps apart need $d - 1$ SWAPs to become neighbours, so about 15.3 SWAPs (46 CZs) on the line and 3.6 SWAPs (11 CZs) on the grid; an all-to-all device needs none. The averages come from the mean distance between two random points among $n$ in a row, $(n^2-1)/(3n)$: 16.3 for $n = 49$, and $2 	imes 2.29 = 4.6$ for the two axes of the grid with $n = 7$. Compilers do better than routing each gate on its own, but connectivity still sets the scale of the overhead.
:::
:::

::: exercise 7 · Challenge
Two compilations of the same circuit give 120 CZs at depth 60 and 140 CZs at depth 40. Each CZ has error 0.004, and each qubit decoheres with an error of about 0.001 per layer of depth, on 20 qubits. Which compiled circuit has the better chance of running without error? (Illustrative numbers.)

::: solution
Gate errors: $e^{-0.004\times120} = e^{-0.48}$ against $e^{-0.004\times140} = e^{-0.56}$. Idle errors: $e^{-0.001\times20\times60} = e^{-1.2}$ against $e^{-0.001\times20\times40} = e^{-0.8}$. Totals: $e^{-1.68} \approx 0.19$ against $e^{-1.36} \approx 0.26$. The second circuit, with more gates but less depth, wins here: compilers must weigh time as well as gate count.
:::
:::
