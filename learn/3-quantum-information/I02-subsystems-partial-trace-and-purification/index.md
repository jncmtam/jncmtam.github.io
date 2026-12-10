---
id: I02
title: Subsystems, partial trace and purification
slug: subsystems-partial-trace-and-purification
headline: ["Know everything about the pair,", "and nothing about either qubit."]
dek: "Lesson 3.1 met mixed states as ignorance about how a qubit was prepared. They have a second, deeper source: a qubit entangled with something else has no pure state of its own, even when the pair is known exactly. This lesson introduces the partial trace, the operation that gives the state of one part of a larger system, and the Schmidt decomposition, which describes every entangled pure state of two parts. It ends with purification, the fact that every mixed state is one half of a pure state, which turns many questions about noise into questions about entanglement."
keywords: ["partial trace", "reduced density matrix", "subsystem", "Schmidt decomposition", "Schmidt rank", "Schmidt coefficients", "purification", "entanglement", "decoherence", "environment", "Bell state", "GHZ state"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 3.1 for density matrices, Lesson 1.6 for entanglement and Bell states, and Lesson 0.4 for tensor products."
prereqs: [I01, C06]
objectives:
  - Compute the reduced density matrix of a subsystem with the partial trace, and explain why it gives every local prediction
  - Find the Schmidt decomposition of a two-part pure state and use it to decide whether the state is entangled
  - Explain how a qubit loses coherence when another system keeps a record of it
  - Construct a purification of a mixed state and state in what sense it is unique
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 2.4.3, The reduced density operator, and Section 2.5, The Schmidt decomposition and purifications"
    why: "The standard proofs, short and complete."
  - ref: preskill-ch2
    where: "The sections on the bipartite pure state, the Schmidt decomposition and purification"
    why: "A careful physical discussion, including why a reduced state is a complete local description."
  - ref: schrodinger-1935
    where: "The opening sections"
    why: "Where entanglement got its English name, and the observation that knowing a whole is not knowing its parts."
  - ref: zurek-2003
    where: "The sections on decoherence and environment-induced superselection"
    why: "How records in the environment make quantum systems look classical."
quiz:
  - q: "What is the reduced state of one qubit of $\\frac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$?"
    options: ["$I/2$", "$|+\\rangle$", "$|0\\rangle$", "It is not defined"]
    answer: 0
    why: "$\\mathrm{Tr}_B$ keeps the diagonal blocks: $\\frac12|0\\rangle\\langle0| + \\frac12|1\\rangle\\langle1| = I/2$. The pair is pure, each qubit maximally mixed."
  - q: "A pure state of two systems is entangled exactly when"
    options: ["Its Schmidt rank is 1", "It has a minus sign", "Its amplitudes are all nonzero", "Its reduced states are mixed"]
    answer: 3
    why: "A product state has pure reduced states. Any pure state with Schmidt rank above 1 gives mixed reduced states, with the Schmidt weights as eigenvalues."
  - q: "For a pure state of $A$ and $B$, the reduced states $\\rho_A$ and $\\rho_B$ have"
    options: ["The same Bloch vector", "The same nonzero eigenvalues", "Eigenvalues that add to 2", "No relation"]
    answer: 1
    why: "Both have the squared Schmidt coefficients as eigenvalues, so they have equal purity and equal entropy, even if $A$ and $B$ have different dimensions."
  - q: "Qubit $A$ is in $\\alpha|0\\rangle + \\beta|1\\rangle$, and an environment records it, ending in $|e_0\\rangle$ or $|e_1\\rangle$. The coherence $\\rho_{01}$ of $A$ is multiplied by"
    options: ["$|\\alpha|^2$", "0 always", "$\\langle e_1|e_0\\rangle$", "$\\langle e_0|e_0\\rangle$"]
    answer: 2
    why: "Tracing out the environment gives $\\rho_{01} = \\alpha\\bar\\beta\\langle e_1|e_0\\rangle$. Orthogonal records erase the coherence; identical records leave it intact."
  - q: "What is a purification of $\\rho_A$?"
    options: ["A pure state of $A$ and a reference system whose reduced state on $A$ is $\\rho_A$", "The eigenvector with the largest eigenvalue", "The state after error correction", "$\\rho_A^2$ normalised"]
    answer: 0
    why: "Every mixed state has one, for example $\\sum_k\\sqrt{\\lambda_k}|k\\rangle|k\\rangle$, and all purifications with the same reference system are related by a unitary on the reference."
---

In 1935, in a paper for the Cambridge Philosophical Society, Erwin Schrödinger gave entanglement its English name. He had noticed something that troubled him about two systems that had interacted and then separated. Quantum mechanics could give a complete description of the pair, the best knowledge that the theory allows, while giving no such description of either part. A classical observer who knows everything about two coins knows everything about each. A quantum observer who knows everything about two qubits can know nothing definite about either one.
{: .lead-in }

This lesson makes Schrödinger's observation precise. The tool is the partial trace, which gives the state of a part, and the result is that a part of an entangled whole is always in a mixed state. That fact is the root of decoherence, the reason a qubit loses its quantum behaviour when its surroundings keep track of it.

## The state of a part

Let a system $AB$ have density matrix $\rho_{AB}$. Someone with access only to $A$ can measure observables of the form $M \otimes I$. We want a density matrix $\rho_A$ on $A$ alone that gives the same predictions:
$$\mathrm{Tr}\big(\rho_{AB}\,(M\otimes I)\big) = \mathrm{Tr}(\rho_A M) \quad\text{for every } M .$$

::: definition Partial trace
The **partial trace** over $B$ is the linear map defined on product operators by
$$\mathrm{Tr}_B\big(|a\rangle\langle a'| \otimes |b\rangle\langle b'|\big) = |a\rangle\langle a'|\;\langle b'|b\rangle .$$
The **reduced density matrix** of $A$ is $\rho_A = \mathrm{Tr}_B\,\rho_{AB}$. It is the unique operator satisfying the condition above.
:::

In a basis, $(\rho_A)_{ij} = \sum_k (\rho_{AB})_{ik,jk}$: for each pair of indices of $A$, add the diagonal entries of $B$. Write $\rho_{AB}$ as a $2\times2$ grid of blocks for a qubit $A$, and $\mathrm{Tr}_B$ replaces each block by its trace.

For the Bell state $|\Phi^+\rangle = \frac{1}{\sqrt2}(|00\rangle + |11\rangle)$,
$$\rho_{AB} = \tfrac12\big(|00\rangle\langle00| + |00\rangle\langle11| + |11\rangle\langle00| + |11\rangle\langle11|\big), \qquad \rho_A = \tfrac12\big(|0\rangle\langle0| + |1\rangle\langle1|\big) = \tfrac{I}{2}.$$
The cross terms vanish because $\langle1|0\rangle = 0$. The pair is in a pure state, and each qubit alone is maximally mixed. No measurement on one qubit, in any basis, reveals anything.

::: result Locality of the reduced state
$\rho_A$ determines every measurement statistic on $A$. In particular, nothing done to $B$ alone, a unitary or a measurement whose outcome is not reported, changes $\rho_A$.
:::

The second sentence is the no-signalling principle again (Lesson 3.1, Exercise 7), now as an identity: $\mathrm{Tr}_B\big((I\otimes U)\rho_{AB}(I \otimes U^\dagger)\big) = \mathrm{Tr}_B\,\rho_{AB}$ by the cyclic property of the trace on $B$.

## The Schmidt decomposition

::: result Schmidt decomposition
Every pure state of $AB$ can be written as
$$|\psi\rangle = \sum_{k=1}^{r}\sqrt{\lambda_k}\,|a_k\rangle|b_k\rangle,$$
with orthonormal $\{|a_k\rangle\}$ in $A$, orthonormal $\{|b_k\rangle\}$ in $B$, and $\lambda_k > 0$ with $\sum_k\lambda_k = 1$. The number $r$ is the **Schmidt rank**.
:::

The proof is the singular value decomposition of the matrix of amplitudes $\psi_{ij} = \langle i, j|\psi\rangle$. From the decomposition,
$$\rho_A = \sum_k\lambda_k|a_k\rangle\langle a_k|, \qquad \rho_B = \sum_k\lambda_k|b_k\rangle\langle b_k| :$$
both reduced states have the same nonzero eigenvalues, the **Schmidt weights**. A pure state is a product state exactly when $r = 1$, so:

::: result Entanglement of pure states
A pure state of two parts is entangled if and only if its reduced states are mixed. The spread of the Schmidt weights measures how entangled it is (Lesson 3.6 turns this into the entanglement entropy).
:::

## Records erase coherence

Suppose qubit $A$ starts in $\alpha|0\rangle + \beta|1\rangle$ and interacts with a second system that ends up in state $|e_0\rangle$ if $A$ is 0 and $|e_1\rangle$ if $A$ is 1:
$$|\psi\rangle = \alpha|0\rangle|e_0\rangle + \beta|1\rangle|e_1\rangle, \qquad \rho_A = \begin{pmatrix}|\alpha|^2 & \alpha\bar\beta\,\langle e_1|e_0\rangle\\ \bar\alpha\beta\,\langle e_0|e_1\rangle & |\beta|^2\end{pmatrix}.$$
The populations are untouched. The coherence is multiplied by the overlap of the two records. If the records are identical, nothing happens; if they are orthogonal, the second system holds a perfect record of $A$ in the computational basis, and $A$'s coherence is gone, exactly as if $A$ had been measured.

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="reduced"><p class="wg-alt">Interactive picture of one half of a two-qubit pure state, √p |0⟩|0⟩ + √(1−p) |1⟩|χ⟩, where B's state |χ⟩ makes an adjustable angle with |0⟩. Two Bloch spheres show the reduced states of qubit A and qubit B. Sliders set the weight p and how different B's two records are, from identical to orthogonal. Readouts give the Schmidt weights, the entanglement entropy and the reduced density matrix of A.</p></div>
<figcaption><b>Try it.</b> Start with the records identical: A's arrow touches the sphere, a pure product state. Make the records more different and A's arrow shrinks towards the z axis, while B's arrow, which is generally pointing elsewhere, shrinks by exactly the same amount. With orthogonal records and p = 0.5 both qubits sit at the centre: a Bell state.</figcaption>
</figure>

This is the mechanism of **decoherence**. The environment of a qubit, stray photons, nuclear spins, two-level defects in a substrate, does not need to be watched by anyone. If its state depends on the qubit's state, it carries a record, and the qubit's coherence shrinks by the overlap of the records. Lesson 3.4 turns this into rates.

::: pitfall "If a qubit's reduced state is mixed, the qubit is really in some pure state that we just don't know"
For half of an entangled pure state, there is no pure state of the qubit to be ignorant of. Any story of the form "it is secretly $|0\rangle$ or $|1\rangle$" would predict correlations with $B$ that obey Bell inequalities, and entangled pairs violate them (Lesson 1.9). The reduced density matrix is a complete description of what is local; what is missing is in the correlations with $B$.
:::

## Purification

The converse also holds: every mixed state is half of a pure one. If $\rho_A = \sum_k\lambda_k|k\rangle\langle k|$, introduce a **reference system** $R$ with orthonormal states $|k\rangle_R$ and set
$$|\psi\rangle_{AR} = \sum_k\sqrt{\lambda_k}\,|k\rangle_A|k\rangle_R .$$
Then $\mathrm{Tr}_R|\psi\rangle\langle\psi| = \rho_A$.

::: result Purification
Every density matrix $\rho_A$ is the reduced state of a pure state on $A \otimes R$, with $R$ at least as large as the rank of $\rho_A$. Any two purifications on the same $R$ are related by a unitary acting on $R$ alone.
:::

Uniqueness follows from the Schmidt decomposition: two purifications have the same Schmidt weights and the same $|a_k\rangle$, so they differ only in the choice of the orthonormal $|b_k\rangle$, and a unitary on $R$ maps one choice to the other. Purification is a powerful habit of thought. Any mixed state can be treated as a pure state of a larger system; any noise can be treated as a unitary interaction with an environment that is then forgotten (Lesson 3.3).

::: lab Where this shows up
Simulators of noisy circuits either track density matrices directly or keep pure states of the qubits plus their environment and trace it out at the end. In experiments, the reduced state of one qubit of a Bell pair is a quick test of entanglement: if both qubits look maximally mixed while the pair has high fidelity with a Bell state, the correlations must be in the joint state. In error correction, the ancilla qubits that measure checks are entangled with the data for a short time and then measured; if an ancilla is lost or leaks before measurement, it carries away a record and decoheres the data, which is why leakage is treated as a serious error.
:::

## Summary

- The partial trace $\mathrm{Tr}_B$ gives the reduced density matrix $\rho_A$, which predicts every measurement on $A$ alone. Nothing done to $B$ alone changes it.
- Every pure state of two parts has a Schmidt decomposition $\sum_k\sqrt{\lambda_k}|a_k\rangle|b_k\rangle$. Both reduced states have eigenvalues $\lambda_k$.
- A pure state is entangled exactly when its reduced states are mixed.
- When another system records a qubit's value, the qubit's coherence is multiplied by the overlap of the records. Orthogonal records destroy it.
- Every mixed state has a purification, unique up to a unitary on the reference system.

## Exercises

::: exercise 1 · Warm-up
Find the reduced state of the first qubit for $\frac{1}{\sqrt2}(|00\rangle + |01\rangle)$ and for $\frac{1}{\sqrt2}(|01\rangle - |10\rangle)$. Which state is entangled?

::: solution
$\frac{1}{\sqrt2}(|00\rangle + |01\rangle) = |0\rangle|+\rangle$, so $\rho_A = |0\rangle\langle0|$, pure: a product state. For the singlet, $\rho_A = \frac12(|0\rangle\langle0| + |1\rangle\langle1|) = I/2$: entangled.
:::
:::

::: exercise 2 · Warm-up
Show from the definition that $\mathrm{Tr}\big(\rho_{AB}(M\otimes I)\big) = \mathrm{Tr}(\rho_AM)$ for $\rho_{AB} = |a\rangle\langle a'| \otimes |b\rangle\langle b'|$.

::: solution
Left side: $\mathrm{Tr}(|a\rangle\langle a'|M)\,\mathrm{Tr}(|b\rangle\langle b'|) = \langle a'|M|a\rangle\langle b'|b\rangle$. Right side: $\rho_A = |a\rangle\langle a'|\langle b'|b\rangle$, so $\mathrm{Tr}(\rho_AM) = \langle a'|M|a\rangle\langle b'|b\rangle$. Linearity extends this to every $\rho_{AB}$.
:::
:::

::: exercise 3 · Core
Find the Schmidt decomposition of $\frac12(|00\rangle + |01\rangle + |10\rangle - |11\rangle)$. Is it entangled, and how much?

::: solution
Group by the first qubit: $\frac{1}{\sqrt2}\big(|0\rangle|+\rangle + |1\rangle|-\rangle\big)$. This is already a Schmidt form with $\lambda_1 = \lambda_2 = \frac12$ and bases $\{|0\rangle, |1\rangle\}$, $\{|+\rangle, |-\rangle\}$. Equal weights: maximally entangled, like a Bell state (it is $(I\otimes H)|\Phi^+\rangle$).
:::
:::

::: exercise 4 · Core
For $|\psi\rangle = \sqrt p|0\rangle|0\rangle + \sqrt{1-p}|1\rangle|\chi\rangle$ with $|\chi\rangle = \cos\frac\beta2|0\rangle + \sin\frac\beta2|1\rangle$, find $\rho_A$ and the length of its Bloch vector. For which $\beta$ is the state a product?

::: solution
$\rho_A = \begin{pmatrix}p & \sqrt{p(1-p)}\cos\frac\beta2\\ \sqrt{p(1-p)}\cos\frac\beta2 & 1-p\end{pmatrix}$, so $\mathbf r_A = \big(2\sqrt{p(1-p)}\cos\frac\beta2, 0, 2p-1\big)$ and $|\mathbf r_A|^2 = (2p-1)^2 + 4p(1-p)\cos^2\frac\beta2$. For $\beta = 0$ this is 1, a product state (for any $p$). Otherwise, if $0 < p < 1$, it is less than 1 and the state is entangled.
:::
:::

::: exercise 5 · Core
Write a purification of $\rho = \frac34|0\rangle\langle0| + \frac14|1\rangle\langle1|$ on two qubits. Find a second purification by applying $H$ to the reference qubit, and check that it gives the same $\rho$.

::: solution
$|\psi\rangle = \frac{\sqrt3}{2}|0\rangle|0\rangle + \frac12|1\rangle|1\rangle$. Applying $H$ to the second qubit gives $\frac{\sqrt3}{2}|0\rangle|+\rangle + \frac12|1\rangle|-\rangle$. Tracing out the reference: the cross terms carry $\langle -|+\rangle = 0$, leaving $\frac34|0\rangle\langle0| + \frac14|1\rangle\langle1|$.
:::
:::

::: exercise 6 · Challenge
Prove that two purifications $|\psi\rangle$ and $|\psi'\rangle$ of the same $\rho_A$ on the same reference system $R$ satisfy $|\psi'\rangle = (I\otimes U)|\psi\rangle$ for some unitary $U$ on $R$.

::: solution
Write $\rho_A = \sum_k\lambda_k|a_k\rangle\langle a_k|$. By the Schmidt decomposition, each purification has the form $\sum_k\sqrt{\lambda_k}|a_k\rangle|b_k\rangle$, with the same $\lambda_k$ and, for distinct eigenvalues, the same $|a_k\rangle$; for repeated eigenvalues one can choose the same $|a_k\rangle$ in both by rotating the $|b_k\rangle$ correspondingly. The two differ in orthonormal sets $\{|b_k\rangle\}$ and $\{|b'_k\rangle\}$ in $R$. Extend both to bases of $R$ and let $U$ map $|b_k\rangle$ to $|b'_k\rangle$; then $(I\otimes U)|\psi\rangle = |\psi'\rangle$.
:::
:::

::: exercise 7 · Challenge
For the three-qubit state $\frac{1}{\sqrt2}(|000\rangle + |111\rangle)$, find the reduced state of qubit 1 and the reduced state of qubits 1 and 2. Is the pair 1, 2 entangled? What does this say about where the entanglement of this state lives?

::: solution
$\rho_1 = I/2$. $\rho_{12} = \frac12\big(|00\rangle\langle00| + |11\rangle\langle11|\big)$, a mixture of two product states: perfectly correlated in $Z$ but not entangled. The state is entangled, yet tracing out any one qubit leaves the other two with only classical correlations. Its entanglement is genuinely three-party: measuring qubit 3 in the $X$ basis would instead leave qubits 1 and 2 in a Bell state.
:::
:::
