---
id: I03
title: Quantum channels
slug: quantum-channels
headline: ["Every noise process, every gate, every measurement:", "one kind of map."]
dek: "Unitary gates are the ideal. Real operations leak, decay and dephase, and they are described by quantum channels: the most general physical maps from density matrices to density matrices. This lesson gives three equivalent ways to write a channel, as a sum over Kraus operators, as a unitary interaction with an environment that is then discarded, and as a single matrix named after Man-Duen Choi. It works through the standard noise channels for a qubit, shows what each does to the Bloch ball, and explains why a map that sends states to states can still be unphysical."
keywords: ["quantum channel", "completely positive trace-preserving map", "CPTP", "Kraus operators", "operator-sum representation", "Stinespring dilation", "Choi matrix", "Choi–Jamiołkowski isomorphism", "bit flip", "phase flip", "depolarizing channel", "amplitude damping", "unital channel", "process tomography"]
level: L2
minutes: 60
date: 2026-12-11
before: "Lesson 3.1 for density matrices and the Bloch ball, and Lesson 3.2 for the partial trace and purification."
prereqs: [I01, I02]
objectives:
  - State what makes a map physical, and explain why complete positivity is needed beyond positivity
  - Write the standard one-qubit channels in Kraus form and describe each as a map of the Bloch ball
  - Build a Stinespring dilation from Kraus operators, and interpret a channel as an interaction with a discarded environment
  - Use the Choi matrix to test whether a map is completely positive and trace-preserving
posts: []
reading:
  - ref: nielsen-chuang
    where: "Chapter 8, Quantum noise and quantum operations, Sections 8.2 and 8.3"
    why: "The three pictures of a channel and the standard qubit channels, with Bloch-ball drawings."
  - ref: preskill-ch3
    where: "The sections on superoperators, the Kraus representation and examples of channels"
    why: "Derives the operator-sum form from unitary evolution of a system and its environment."
  - ref: watrous-tqi
    where: "Chapter 2, the section on channels and their representations"
    why: "Kraus, Stinespring and Choi representations proved equivalent, carefully."
  - ref: choi-1975
    where: "The main theorem"
    why: "A short paper with the criterion for complete positivity that bears its author's name."
quiz:
  - q: "Kraus operators $\\{K_i\\}$ define a trace-preserving channel when"
    options: ["$\\sum_i K_iK_i^\\dagger = 0$", "Each $K_i$ is unitary", "Each $K_i$ is Hermitian", "$\\sum_i K_i^\\dagger K_i = I$"]
    answer: 3
    why: "Trace preservation for every $\\rho$ requires $\\mathrm{Tr}\\sum_iK_i\\rho K_i^\\dagger = \\mathrm{Tr}\\big(\\sum_iK_i^\\dagger K_i\\,\\rho\\big) = 1$, which holds for all $\\rho$ exactly when $\\sum_iK_i^\\dagger K_i = I$."
  - q: "Which map sends every qubit state to a qubit state but is not a physical channel?"
    options: ["Depolarizing", "The transpose $\\rho \\mapsto \\rho^T$", "A unitary", "Amplitude damping"]
    answer: 1
    why: "The transpose is positive but not completely positive: applied to one half of a Bell state it produces a matrix with a negative eigenvalue."
  - q: "What does a qubit channel do to the Bloch ball?"
    options: ["Maps it to a single point always", "Rotates it only", "Maps it to an ellipsoid inside it, by an affine map $\\mathbf r \\mapsto T\\mathbf r + \\mathbf t$", "Enlarges it"]
    answer: 2
    why: "Linearity on density matrices makes the action on Bloch vectors affine. Positivity keeps the image inside the ball."
  - q: "The Stinespring dilation says that every channel"
    options: ["Is a unitary interaction of the system with an environment in a fixed state, followed by discarding the environment", "Can be inverted", "Is unitary", "Has exactly four Kraus operators"]
    answer: 0
    why: "Given Kraus operators, $U|\\psi\\rangle|0\\rangle_E = \\sum_iK_i|\\psi\\rangle|i\\rangle_E$ defines an isometry; tracing out $E$ gives the channel."
  - q: "Which of these channels is not unital, that is, does not map $I/2$ to $I/2$?"
    options: ["Bit flip", "Depolarizing", "Phase flip", "Amplitude damping"]
    answer: 3
    why: "Amplitude damping pushes every state towards $|0\\rangle$, so it moves the centre of the ball. The other three shrink the ball around the centre."
---

In 1955 the mathematician W. Forrest Stinespring published a short paper in the *Proceedings of the American Mathematical Society* about positive maps between algebras of operators. He proved that every map of a certain kind, called completely positive, can be built by embedding the algebra into a larger one, acting there in the simplest possible way, and cutting back down. It was a result in pure mathematics.
{: .lead-in }

Physicists took the result up later, to answer a question that quantum computing now asks every day: what is the most general thing that can happen to a quantum system? Karl Kraus worked out the answer for physicists in a series of papers and his 1983 lectures, and in 1975 Man-Duen Choi gave a simple test. The answer is a **quantum channel**, and the three descriptions of one, named after Kraus, Stinespring and Choi, are the subject of this lesson.

## What a physical map must do

A process takes an input state $\rho$ to an output $\Phi(\rho)$. Three requirements follow from what states are.

1. **Linear.** If the input is $\rho_1$ with probability $p$ and $\rho_2$ otherwise, the output must be the same mixture of outputs: $\Phi(p\rho_1 + (1-p)\rho_2) = p\Phi(\rho_1) + (1-p)\Phi(\rho_2)$.
2. **Trace-preserving.** Outputs have trace 1.
3. **Completely positive.** Outputs must be positive, and stay positive when $\Phi$ acts on one part of a larger system: $(\Phi\otimes\mathrm{id})(\rho_{AB}) \geq 0$ for every state $\rho_{AB}$ of the system and any ancilla.

The third condition is stronger than positivity alone, because the input may be entangled with something the process does not touch.

::: definition Quantum channel
A **quantum channel** is a linear map on density matrices that is completely positive and trace-preserving (CPTP).
:::

Unitaries, measurements whose outcomes are discarded, adding an ancilla, discarding a subsystem and every noise process are all channels, and so is any composition of them.

## Kraus operators

::: result Operator-sum representation
A map $\Phi$ is a channel if and only if it can be written as
$$\Phi(\rho) = \sum_iK_i\,\rho\,K_i^\dagger, \qquad \sum_iK_i^\dagger K_i = I,$$
for some operators $K_i$, called **Kraus operators**. At most $d_{\text{in}}d_{\text{out}}$ of them are needed.
:::

The standard qubit channels, with a parameter $p$ or $\gamma$ between 0 and 1:

<div class="table-wrap" markdown="1">

| Channel | Kraus operators | Effect on the Bloch vector |
|---|---|---|
| Bit flip | $\sqrt{1-p}\,I$, $\sqrt p\,X$ | $(x, y, z) \mapsto (x, (1-2p)y, (1-2p)z)$ |
| Phase flip | $\sqrt{1-p}\,I$, $\sqrt p\,Z$ | $(x, y, z) \mapsto ((1-2p)x, (1-2p)y, z)$ |
| Depolarizing | $\sqrt{1 - \frac{3p}{4}}\,I$, $\frac{\sqrt p}{2}X$, $\frac{\sqrt p}{2}Y$, $\frac{\sqrt p}{2}Z$ | $\mathbf r \mapsto (1-p)\,\mathbf r$ |
| Amplitude damping | $\begin{pmatrix}1&0\\0&\sqrt{1-\gamma}\end{pmatrix}$, $\begin{pmatrix}0&\sqrt\gamma\\0&0\end{pmatrix}$ | $(x, y, z) \mapsto (\sqrt{1-\gamma}\,x, \sqrt{1-\gamma}\,y, \gamma + (1-\gamma)z)$ |

</div>

The depolarizing channel can also be written $\rho \mapsto (1-p)\rho + p\,\frac I2$: with probability $p$ the qubit is replaced by a completely random one. Amplitude damping models energy loss: $|1\rangle$ decays to $|0\rangle$ with probability $\gamma$.

## The Bloch-ball picture

Because channels are linear, a qubit channel acts on Bloch vectors as an affine map $\mathbf r \mapsto T\mathbf r + \mathbf t$ with a real $3\times3$ matrix $T$ and a vector $\mathbf t$. The ball is mapped to an ellipsoid inside itself. A channel is **unital** if it maps $I/2$ to itself, that is $\mathbf t = 0$.

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="channel"><p class="wg-alt">Interactive picture of a qubit channel. Buttons choose bit flip, phase flip, depolarizing or amplitude damping. Sliders set the strength, the number of times the channel is applied, and the tilt and turn of a pure input state. The Bloch sphere shows the input as a faint arrow and the output as a green arrow, and green curves trace the image of the sphere's three great circles, the ellipsoid that the whole ball is mapped to, with a dot at the image of the centre. Readouts give the length of the output vector, whether the channel is unital, and the Kraus operators.</p></div>
<figcaption><b>Try it.</b> Choose phase flip and raise p to 0.5: the ball collapses onto the z axis, and every state loses its phase. Choose amplitude damping with γ = 0.3 and apply it 8 times: the ellipsoid shrinks and slides up until it is nearly the single point |0⟩. Compare depolarizing, which shrinks evenly around the centre.</figcaption>
</figure>

## Stinespring: a channel is an interaction you forget

Given Kraus operators, define an operator $V$ from the system to the system plus an environment $E$ with basis $|i\rangle_E$:
$$V|\psi\rangle = \sum_iK_i|\psi\rangle\otimes|i\rangle_E .$$
The condition $\sum_iK_i^\dagger K_i = I$ says exactly that $V^\dagger V = I$, so $V$ preserves inner products. It can be completed to a unitary $U$ on system and environment with $U|\psi\rangle|0\rangle_E = V|\psi\rangle$.

::: result Stinespring dilation
Every channel can be realised as: attach an environment in a fixed state $|0\rangle_E$, apply a unitary $U$ to system and environment together, and discard the environment:
$$\Phi(\rho) = \mathrm{Tr}_E\Big(U\big(\rho\otimes|0\rangle\langle0|_E\big)U^\dagger\Big).$$
:::

This is purification (Lesson 3.2) applied to processes. Any noise is a unitary interaction with something outside the computer, and the noise is what that interaction looks like when the outside is ignored. For amplitude damping, $U$ acts like a beam splitter: the excitation of the qubit either stays, or moves into the environment as a photon (Exercise 4).

The Kraus operators of a channel are not unique. If $K'_j = \sum_iu_{ji}K_i$ for a unitary matrix $u$, the $K'_j$ give the same channel; this corresponds to measuring the discarded environment in a different basis. For example, the phase flip at $p = \frac12$ has Kraus operators $\frac{1}{\sqrt2}I$ and $\frac{1}{\sqrt2}Z$, and also $|0\rangle\langle0|$ and $|1\rangle\langle1|$: it is the same as measuring in the computational basis and forgetting the result (Exercise 6).

## Choi: one matrix for the whole channel

Apply the channel to one half of an unnormalised maximally entangled state:
$$J(\Phi) = \sum_{i,j}\Phi\big(|i\rangle\langle j|\big)\otimes|i\rangle\langle j| = (\Phi\otimes\mathrm{id})\big(|\Omega\rangle\langle\Omega|\big), \qquad |\Omega\rangle = \sum_i|i\rangle|i\rangle .$$
This **Choi matrix** determines $\Phi$ completely, since $\Phi(|i\rangle\langle j|)$ can be read off from its blocks.

::: result Choi's theorem
$\Phi$ is completely positive if and only if $J(\Phi) \geq 0$. It is trace-preserving if and only if tracing $J(\Phi)$ over the output gives $I$. The eigenvectors of $J(\Phi)$ give a set of Kraus operators, with the fewest possible.
:::

The Choi matrix turns "is this a physical process?" into one eigenvalue computation. It is also how processes are measured: prepare half of a Bell pair, send the other half through the process, and do state tomography on the pair. This is **process tomography**, and it gives $J(\Phi)/d$.

::: pitfall "Any map that sends density matrices to density matrices is a physical channel"
The transpose $\rho \mapsto \rho^T$ sends every qubit state to a qubit state: it reflects the Bloch ball in the x–z plane. But its Choi matrix is the swap operator, which has eigenvalue $-1$. Applied to one qubit of a Bell pair it produces a matrix with a negative eigenvalue, which is not a state. No physical process acts as the transpose. Lesson 3.9 turns this failure into a test for entanglement.
:::

::: lab Where this shows up
Noise models for simulators are lists of Kraus operators, and resource estimates for error correction usually assume depolarizing or Pauli channels after each gate. Real noise is not that simple, so experiments characterise it: process tomography for one or two qubits, and scalable methods such as randomized benchmarking (Lesson 5.8) for larger systems. Techniques such as Pauli twirling, inserting random Pauli gates that cancel in the ideal circuit, turn an arbitrary channel into a Pauli channel with the same average error, so that the simple models become accurate.
:::

## Summary

- A quantum channel is a linear, completely positive, trace-preserving map. Gates, discarded measurements and all noise processes are channels.
- Every channel has a Kraus form $\rho \mapsto \sum_iK_i\rho K_i^\dagger$ with $\sum_iK_i^\dagger K_i = I$. Kraus operators are unique up to a unitary mixing.
- Qubit channels act on the Bloch ball as affine maps onto ellipsoids. Bit flip, phase flip and depolarizing are unital; amplitude damping moves states towards $|0\rangle$.
- Stinespring: every channel is a unitary interaction with an environment in a fixed state, followed by discarding the environment.
- Choi: a map is completely positive exactly when its Choi matrix is positive. The transpose is positive but not completely positive.

## Exercises

::: exercise 1 · Warm-up
Check that the bit-flip Kraus operators satisfy $\sum_iK_i^\dagger K_i = I$, and compute the output of the bit-flip channel on $|0\rangle\langle0|$.

::: solution
$(1-p)I + pX^\dagger X = (1-p)I + pI = I$. Output: $(1-p)|0\rangle\langle0| + pX|0\rangle\langle0|X = (1-p)|0\rangle\langle0| + p|1\rangle\langle1|$; the Bloch vector goes from $(0,0,1)$ to $(0, 0, 1-2p)$.
:::
:::

::: exercise 2 · Warm-up
Show that the depolarizing Kraus operators in the table give $\rho \mapsto (1-p)\rho + p\frac I2$. You may use $\rho + X\rho X + Y\rho Y + Z\rho Z = 2\,\mathrm{Tr}(\rho)\,I$ for a qubit.

::: solution
$\big(1 - \frac{3p}{4}\big)\rho + \frac p4(X\rho X + Y\rho Y + Z\rho Z) = \big(1 - \frac{3p}{4}\big)\rho + \frac p4(2I - \rho) = (1-p)\rho + \frac p2 I$.
:::
:::

::: exercise 3 · Core
Derive the action of amplitude damping on the Bloch vector: apply the two Kraus operators to $\rho = \frac12\begin{pmatrix}1+z & x-iy\\ x+iy & 1-z\end{pmatrix}$.

::: solution
$K_0\rho K_0^\dagger = \frac12\begin{pmatrix}1+z & \sqrt{1-\gamma}(x-iy)\\ \sqrt{1-\gamma}(x+iy) & (1-\gamma)(1-z)\end{pmatrix}$ and $K_1\rho K_1^\dagger = \frac12\begin{pmatrix}\gamma(1-z) & 0\\0&0\end{pmatrix}$. The sum has $z' = \frac12\big(1 + z + \gamma(1-z)\big)\cdot2 - 1 = \gamma + (1-\gamma)z$ and off-diagonal $\sqrt{1-\gamma}$ times the original, so $x' = \sqrt{1-\gamma}\,x$, $y' = \sqrt{1-\gamma}\,y$.
:::
:::

::: exercise 4 · Core
Find a two-qubit unitary $U$ with $U|0\rangle|0\rangle_E = |0\rangle|0\rangle_E$ and $U|1\rangle|0\rangle_E = \sqrt{1-\gamma}|1\rangle|0\rangle_E + \sqrt\gamma|0\rangle|1\rangle_E$, and show that tracing out $E$ gives amplitude damping. Describe it in words.

::: solution
In the basis $|10\rangle, |01\rangle$ (system first, environment second) let $U$ act as the rotation $\begin{pmatrix}\sqrt{1-\gamma} & -\sqrt\gamma\\ \sqrt\gamma & \sqrt{1-\gamma}\end{pmatrix}$ taking $|10\rangle \mapsto \sqrt{1-\gamma}|10\rangle + \sqrt\gamma|01\rangle$, and let it fix $|00\rangle$ and $|11\rangle$. Then $U|\psi\rangle|0\rangle = K_0|\psi\rangle|0\rangle + K_1|\psi\rangle|1\rangle$ with the Kraus operators of the table, and tracing out $E$ gives the channel. In words: the excitation leaks into an empty environment mode with amplitude $\sqrt\gamma$, like a photon leaving through a partly transparent mirror.
:::
:::

::: exercise 5 · Core
Compute the Choi matrix of the transpose map on a qubit and find its eigenvalues. Then compute the Choi matrix of the completely depolarizing channel $\rho \mapsto I/2$.

::: solution
$J = \sum_{ij}|j\rangle\langle i|\otimes|i\rangle\langle j|$, which maps $|a\rangle|b\rangle$ to $|b\rangle|a\rangle$: the swap. Its eigenvalues are $+1$ (three times, symmetric states) and $-1$ (the singlet), so the transpose is not completely positive. For $\rho\mapsto I/2$: $\Phi(|i\rangle\langle j|) = \delta_{ij}I/2$, so $J = \frac I2\otimes I$, positive, with output trace $I$.
:::
:::

::: exercise 6 · Challenge
Show that the phase flip with $p = \frac12$, with Kraus operators $\frac{1}{\sqrt2}I$ and $\frac{1}{\sqrt2}Z$, is the same channel as the one with Kraus operators $|0\rangle\langle0|$ and $|1\rangle\langle1|$. Find the unitary matrix relating the two sets.

::: solution
$K'_0 = \frac{1}{\sqrt2}(K_0 + K_1) = \frac12(I + Z) = |0\rangle\langle0|$ and $K'_1 = \frac{1}{\sqrt2}(K_0 - K_1) = \frac12(I - Z) = |1\rangle\langle1|$. The mixing matrix is $u = \frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$, a Hadamard. Directly: $\frac12(\rho + Z\rho Z)$ keeps the diagonal of $\rho$ and removes the off-diagonal, which is $|0\rangle\langle0|\rho|0\rangle\langle0| + |1\rangle\langle1|\rho|1\rangle\langle1|$.
:::
:::

::: exercise 7 · Challenge
Show that applying amplitude damping with parameter $\gamma$ $n$ times gives amplitude damping with $\gamma_n = 1 - (1-\gamma)^n$. If a qubit decays for time $t$ in steps of $\delta t$ with $\gamma = \delta t/T_1$, find $\gamma(t)$ as $\delta t \to 0$.

::: solution
On Bloch vectors, one application sends $1 - z \mapsto (1-\gamma)(1-z)$ and scales $x, y$ by $\sqrt{1-\gamma}$. After $n$ steps, $1 - z$ is multiplied by $(1-\gamma)^n$ and $x, y$ by $\sqrt{(1-\gamma)^n}$, which is amplitude damping with $1 - \gamma_n = (1-\gamma)^n$. With $n = t/\delta t$, $(1 - \delta t/T_1)^{t/\delta t} \to e^{-t/T_1}$, so $\gamma(t) = 1 - e^{-t/T_1}$: exponential energy relaxation, the $T_1$ process of Lesson 3.4.
:::
:::
