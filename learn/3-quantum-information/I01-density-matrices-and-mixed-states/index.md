---
id: I01
title: Density matrices and mixed states
slug: density-matrices-and-mixed-states
headline: ["Not knowing the state", "is not the same as a superposition."]
dek: "A state vector describes a qubit you know everything about. Real qubits are prepared imperfectly, disturbed by their surroundings and entangled with things you cannot see, and for those a state vector is not enough. The density matrix is the description that covers every case: it packs your ignorance and the quantum state into one matrix that predicts every measurement. This lesson defines it, puts mixed qubits inside the Bloch sphere, and shows a surprising fact: very different ways of preparing a qubit can be indistinguishable."
keywords: ["density matrix", "density operator", "mixed state", "pure state", "purity", "Bloch ball", "ensemble", "statistical mixture", "trace", "maximally mixed state", "state tomography", "Hughston-Jozsa-Wootters"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 1.2 for the Bloch sphere, Lesson 1.3 for measurement in different bases, and Lesson 0.3 for Hermitian matrices and their eigenvalues."
prereqs: [C02, C03]
objectives:
  - Distinguish a statistical mixture of states from a superposition, and show with a measurement how they differ
  - Build the density matrix of an ensemble and use Tr(ρA) to compute probabilities and expectation values
  - Place any qubit state in the Bloch ball, and read off its purity and eigenvalues from the length of its Bloch vector
  - Show that different ensembles can give the same density matrix, and explain why no measurement can tell them apart
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 2.4, The density operator"
    why: "The standard treatment, with the ensemble and the reduced-state views side by side."
  - ref: preskill-ch2
    where: "Sections on the density operator and the Bloch sphere"
    why: "A physicist's route to mixed states, with the ambiguity of ensembles worked out in detail."
  - ref: watrous-basics
    where: "The lesson on density matrices"
    why: "A gentle online introduction with worked examples and quick checks."
  - ref: watrous-tqi
    where: "Chapter 2, sections on registers and states"
    why: "The mathematician's version: states as positive semidefinite operators of trace one."
quiz:
  - q: "A source sends $|0\\rangle$ or $|1\\rangle$ with probability 1/2 each. Another sends $|+\\rangle$. How can you tell the sources apart?"
    options: ["Measure in the computational basis", "You cannot", "Measure in the $X$ basis: the second always gives +", "Measure twice in a row"]
    answer: 2
    why: "Both give 50/50 in the computational basis. In the $X$ basis the mixture still gives 50/50, while $|+\\rangle$ gives + every time."
  - q: "Which property must every density matrix have?"
    options: ["Positive semidefinite with trace 1", "All entries real", "Unitary", "Trace 0"]
    answer: 0
    why: "Hermitian, positive semidefinite and trace one. The entries can be complex, and a density matrix is unitary only in trivial cases."
  - q: "A qubit's Bloch vector has length 0.6. What is its purity $\\mathrm{Tr}\\,\\rho^2$?"
    options: ["0.36", "0.6", "0.8", "0.68"]
    answer: 3
    why: "$\\mathrm{Tr}\\,\\rho^2 = (1 + |\\mathbf r|^2)/2 = (1 + 0.36)/2 = 0.68$."
  - q: "The maximally mixed state $I/2$ can be prepared as an equal mixture of"
    options: ["$|0\\rangle$ and $|1\\rangle$ only", "Any two orthogonal states, and many other ensembles", "$|+\\rangle$ and $|-\\rangle$ only", "No pure states"]
    answer: 1
    why: "Any pair of antipodal points on the Bloch sphere, mixed equally, gives the centre. So do three or more states arranged symmetrically."
  - q: "What is $\\mathrm{Tr}(\\rho A)$?"
    options: ["The purity", "The probability of outcome 0", "The expectation value of $A$ in the state $\\rho$", "The determinant of $A$"]
    answer: 2
    why: "For an ensemble $\\sum_i p_i|\\psi_i\\rangle\\langle\\psi_i|$ it equals $\\sum_i p_i\\langle\\psi_i|A|\\psi_i\\rangle$, the average of the expectation values."
---

In 1927, a year after Schrödinger published his equation, two physicists independently noticed that the state vector could not describe every situation. Lev Landau, then nineteen, was studying how an atom loses energy to the radiation field around it, and needed to describe the atom alone when it was tangled up with the field. John von Neumann was building a mathematical foundation for quantum statistics, where a physicist knows only the probabilities of several possible states. Both arrived at the same object: a matrix built from the state vectors, now called the density matrix.
{: .lead-in }

For quantum computing the density matrix is not a technicality. Every qubit in a real machine is slightly mixed, because preparation is imperfect and the environment leaks in. Error rates, fidelities and the noise models of Part 4 are all statements about density matrices. This lesson starts Part 3 by building them from scratch.

## Two kinds of uncertainty

Consider two sources. The first flips a fair coin and sends $|0\rangle$ on heads, $|1\rangle$ on tails. The second always sends $|+\rangle = \frac{1}{\sqrt2}(|0\rangle + |1\rangle)$.

Measured in the computational basis, both give 0 or 1 with probability $\frac12$. Measured in the $X$ basis, they differ. The state $|+\rangle$ gives $+$ every time. The coin source gives $|0\rangle$ or $|1\rangle$, each of which gives $+$ or $-$ with probability $\frac12$, so it gives 50/50 again.

The first source has classical uncertainty: the qubit is in a definite state, and you do not know which. The second has none: the state is known exactly, and the randomness in the $Z$ basis is quantum. A description of the first source as "a superposition with random phases" or "$|+\rangle$ with some uncertainty" would predict the wrong statistics. We need a new object.

## The density matrix

::: definition Density matrix
If a system is in state $|\psi_i\rangle$ with probability $p_i$, its **density matrix** is
$$\rho = \sum_i p_i\,|\psi_i\rangle\langle\psi_i| .$$
The collection $\{p_i, |\psi_i\rangle\}$ is an **ensemble** for $\rho$. A state is **pure** if $\rho = |\psi\rangle\langle\psi|$ for a single vector, and **mixed** otherwise.
:::

The two sources above have
$$\rho_{\text{coin}} = \tfrac12|0\rangle\langle0| + \tfrac12|1\rangle\langle1| = \begin{pmatrix}\frac12 & 0\\ 0 & \frac12\end{pmatrix}, \qquad \rho_{+} = |+\rangle\langle+| = \begin{pmatrix}\frac12 & \frac12\\ \frac12 & \frac12\end{pmatrix}.$$
The diagonal entries are the probabilities of 0 and 1, the **populations**; the off-diagonal entries, the **coherences**, carry the phase relation that makes $|+\rangle$ predictable in the $X$ basis.

Everything you can predict comes from $\rho$. If a measurement has projectors $\Pi_m$, then
$$P(m) = \sum_i p_i\langle\psi_i|\Pi_m|\psi_i\rangle = \mathrm{Tr}(\rho\,\Pi_m), \qquad \langle A\rangle = \mathrm{Tr}(\rho A),$$
using $\langle\psi|B|\psi\rangle = \mathrm{Tr}(|\psi\rangle\langle\psi|B)$ and linearity of the trace. A unitary $U$ acts as $\rho \mapsto U\rho U^\dagger$.

::: result Which matrices are density matrices
A matrix $\rho$ is the density matrix of some ensemble exactly when it is Hermitian, positive semidefinite ($\langle\phi|\rho|\phi\rangle \geq 0$ for all $|\phi\rangle$) and has trace 1. It is pure exactly when $\mathrm{Tr}\,\rho^2 = 1$; otherwise $\mathrm{Tr}\,\rho^2 < 1$.
:::

The quantity $\mathrm{Tr}\,\rho^2$ is the **purity**. In dimension $d$ it ranges from 1 down to $1/d$, reached by the **maximally mixed state** $I/d$.

## The Bloch ball

Every $2\times2$ Hermitian matrix of trace 1 can be written as
$$\rho = \frac12\big(I + xX + yY + zZ\big) = \frac12\begin{pmatrix}1 + z & x - iy\\ x + iy & 1 - z\end{pmatrix},$$
with a real vector $\mathbf r = (x, y, z)$, and $x = \mathrm{Tr}(\rho X)$ and so on. Its eigenvalues are $\frac12(1 \pm |\mathbf r|)$, so positivity is the condition $|\mathbf r| \leq 1$.

::: result Bloch ball
Qubit states are the points of the unit ball. Pure states are the surface, the Bloch sphere of Lesson 1.2. Mixed states are the inside, and the centre is $I/2$. The purity is $\mathrm{Tr}\,\rho^2 = \frac12(1 + |\mathbf r|^2)$.
:::

Mixing is averaging: an ensemble with Bloch vectors $\mathbf r_i$ and weights $p_i$ has Bloch vector $\sum_ip_i\mathbf r_i$. Any point inside the ball lies on many chords between points of the surface, and each chord is an ensemble.

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="mixed"><p class="wg-alt">Interactive Bloch ball. Sliders set the length of the Bloch vector from 0 to 1 and its tilt and turn. The sphere shows the vector, and a green dashed chord through its tip joins the two eigenstates on the surface, the ensemble of eigenvectors. A button draws a second, white chord through the same point in a random direction, another ensemble of two pure states with the same density matrix. Readouts give the purity, the eigenvalues, the density matrix entries and the weights of both ensembles.</p></div>
<figcaption><b>Try it.</b> Shorten the vector to 0.6: the purity drops to 0.68 and the eigenvalues become 0.8 and 0.2. Press the button a few times: every white chord passes through the same point, so every one of those mixtures is the same state. Set the length to 0 and every chord through the centre is an equal mixture of antipodal states.</figcaption>
</figure>

## One state, many ensembles

The widget shows that $\rho$ does not remember how it was made. The coin source and a source that sends $|+\rangle$ or $|-\rangle$ at random both give
$$\tfrac12|0\rangle\langle0| + \tfrac12|1\rangle\langle1| = \tfrac12|+\rangle\langle+| + \tfrac12|-\rangle\langle-| = \tfrac{I}{2}.$$
Since every prediction is a function of $\rho$, no experiment on the qubits can tell the two sources apart. This is not a limit of current technology: if it could be done, Alice could choose a basis to measure her half of an entangled pair and send a signal to Bob faster than light (Exercise 7).

Lane Hughston, Richard Jozsa and William Wootters showed in 1993 exactly which ensembles share a density matrix: those whose vectors $\sqrt{p_i}|\psi_i\rangle$ are related by a unitary mixing of the list. The eigenvector ensemble is one of them, and it is special: its weights are the eigenvalues, and it uses the fewest states.

::: pitfall "The maximally mixed state is a qubit that is secretly 0 or 1"
$I/2$ is equally an unknown $|+\rangle$ or $|-\rangle$, or an unknown point anywhere on the sphere chosen uniformly. None of these stories is more correct than the others, because no measurement prefers one. The density matrix is the complete description; an ensemble is one way to prepare it.
:::

## Measurement and update

After a measurement with projectors $\Pi_m$ gives outcome $m$, the state becomes
$$\rho \mapsto \frac{\Pi_m\rho\,\Pi_m}{\mathrm{Tr}(\rho\,\Pi_m)} .$$
If the outcome is not recorded, the state is the average over outcomes, $\sum_m\Pi_m\rho\,\Pi_m$. For a computational-basis measurement this keeps the diagonal and erases the coherences: a measurement whose result is thrown away turns $|+\rangle$ into $I/2$. The same thing happens when the environment, not an experimenter, does the measuring, and that is decoherence (Lesson 3.4).

::: lab Where this shows up
Experiments report density matrices. **State tomography** measures $\langle X\rangle$, $\langle Y\rangle$ and $\langle Z\rangle$ for one qubit, or all $4^n - 1$ Pauli expectations for $n$ qubits, and reconstructs $\rho$; finite statistics can give a matrix with a slightly negative eigenvalue, which is then fitted to the nearest physical state. The fidelity of a prepared Bell state, the purity of a qubit after an operation, and every noise model for simulation are statements about density matrices. Lesson 3.2 shows the other source of mixed states: a pure entangled state, seen from one side.
:::

## Summary

- A density matrix $\rho = \sum_ip_i|\psi_i\rangle\langle\psi_i|$ describes a system whose state is known only as an ensemble. Probabilities are $\mathrm{Tr}(\rho\,\Pi_m)$ and expectations $\mathrm{Tr}(\rho A)$.
- Density matrices are exactly the positive semidefinite matrices of trace one. Pure states have purity $\mathrm{Tr}\,\rho^2 = 1$; mixed states have less.
- A qubit's density matrix is $\frac12(I + \mathbf r\cdot\boldsymbol\sigma)$ with $|\mathbf r| \leq 1$. Pure states are on the sphere, mixed states inside, and $I/2$ at the centre.
- Different ensembles can give the same $\rho$, and then no measurement can tell them apart.
- A measurement whose outcome is discarded removes coherences in its basis, which is the mechanism of decoherence.

## Exercises

::: exercise 1 · Warm-up
Write the density matrix of the ensemble that sends $|0\rangle$ or $|+\rangle$ with probability $\frac12$ each. Find its Bloch vector and its purity.

::: solution
$\rho = \frac12\begin{pmatrix}1&0\\0&0\end{pmatrix} + \frac12\begin{pmatrix}\frac12&\frac12\\\frac12&\frac12\end{pmatrix} = \begin{pmatrix}\frac34&\frac14\\\frac14&\frac14\end{pmatrix}$. The Bloch vector is the average of $(0,0,1)$ and $(1,0,0)$, namely $(\frac12, 0, \frac12)$. Purity $\frac12(1 + \frac12) = \frac34$; directly, $\frac{9}{16} + \frac{1}{16} + 2\cdot\frac{1}{16} = \frac34$.
:::
:::

::: exercise 2 · Warm-up
Compute $\mathrm{Tr}(\rho Z)$ and $\mathrm{Tr}(\rho X)$ for $\rho_{\text{coin}}$ and for $\rho_+$, and explain the difference in words.

::: solution
$\rho_{\text{coin}}$: $\langle Z\rangle = 0$, $\langle X\rangle = 0$. $\rho_+$: $\langle Z\rangle = 0$, $\langle X\rangle = 1$. Both are random in $Z$; only the superposition is certain in $X$, because its coherence $\frac12$ is what $\langle X\rangle = 2\,\mathrm{Re}\,\rho_{01}$ reads.
:::
:::

::: exercise 3 · Core
Show that the ensembles $\{\frac12, |0\rangle; \frac12, |1\rangle\}$ and $\{\frac12, |+\rangle; \frac12, |-\rangle\}$ give the same density matrix. Then show directly that a measurement along any axis $\hat n$ gives $\pm1$ with probability $\frac12$ for both.

::: solution
$\frac12(|+\rangle\langle+| + |-\rangle\langle-|) = \frac12 I$ since $\{|+\rangle, |-\rangle\}$ is a basis. For a pure state with Bloch vector $\mathbf r_i$, outcome $+1$ along $\hat n$ has probability $\frac12(1 + \hat n\cdot\mathbf r_i)$. Averaging over antipodal pairs $\pm\mathbf r$ gives $\frac12$ for any $\hat n$, in both ensembles.
:::
:::

::: exercise 4 · Core
Show that the eigenvalues of $\frac12(I + \mathbf r\cdot\boldsymbol\sigma)$ are $\frac12(1 \pm |\mathbf r|)$, and hence that it is a density matrix exactly when $|\mathbf r| \leq 1$. Verify $\mathrm{Tr}\,\rho^2 = \frac12(1 + |\mathbf r|^2)$.

::: solution
$(\mathbf r\cdot\boldsymbol\sigma)^2 = |\mathbf r|^2I$ because the Paulis anticommute and square to $I$, so $\mathbf r\cdot\boldsymbol\sigma$ has eigenvalues $\pm|\mathbf r|$ and $\rho$ has $\frac12(1 \pm |\mathbf r|)$. Both are non-negative iff $|\mathbf r| \leq 1$. $\mathrm{Tr}\,\rho^2$ is the sum of squared eigenvalues: $\frac14\big((1 + r)^2 + (1 - r)^2\big) = \frac12(1 + r^2)$.
:::
:::

::: exercise 5 · Core
A tomography experiment estimates $\langle X\rangle = 0.4$, $\langle Y\rangle = -0.2$, $\langle Z\rangle = 0.6$. Write $\rho$ and its purity. A second run estimates $\langle X\rangle = 0.8$, $\langle Y\rangle = 0$, $\langle Z\rangle = 0.7$. What is wrong, and why can it happen?

::: solution
First: $\rho = \frac12\begin{pmatrix}1.6 & 0.4 + 0.2i\\ 0.4 - 0.2i & 0.4\end{pmatrix}$, $|\mathbf r|^2 = 0.56$, purity $0.78$. Second: $|\mathbf r|^2 = 0.64 + 0.49 = 1.13 > 1$, so the matrix has a negative eigenvalue and is not a state. Each expectation is estimated from finitely many shots, and statistical errors can push a nearly pure state outside the ball. Tomography fits the data to the nearest physical state, for example by maximum likelihood.
:::
:::

::: exercise 6 · Challenge
Find an ensemble of two pure states with equal weights whose density matrix is $\frac34|0\rangle\langle0| + \frac14|1\rangle\langle1|$. Give the two states as kets.

::: solution
The Bloch vector is $(0, 0, \frac12)$. Two points on the sphere with equal weights average to it if they are $(\pm\sin\theta, 0, \cos\theta)$ with $\cos\theta = \frac12$, so $\theta = 60°$. The states are $\cos30°|0\rangle \pm \sin30°|1\rangle = \frac{\sqrt3}{2}|0\rangle \pm \frac12|1\rangle$. Check: $\frac12\sum_\pm$ of their projectors has diagonal $\frac34, \frac14$ and the off-diagonal terms cancel.
:::
:::

::: exercise 7 · Challenge
Alice and Bob share $\frac{1}{\sqrt2}(|00\rangle + |11\rangle)$. Alice measures her qubit in the $Z$ basis or in the $X$ basis. Find the ensemble Bob's qubit is left in for each choice, and show that Bob's density matrix is the same. Why does this matter?

::: solution
In the $Z$ basis Alice gets 0 or 1 with probability $\frac12$, leaving Bob in $|0\rangle$ or $|1\rangle$. Since $\frac{1}{\sqrt2}(|00\rangle + |11\rangle) = \frac{1}{\sqrt2}(|{+}{+}\rangle + |{-}{-}\rangle)$, in the $X$ basis she leaves Bob in $|+\rangle$ or $|-\rangle$, each with probability $\frac12$. Both ensembles give $\rho_B = I/2$. If Bob could distinguish ensembles with the same density matrix, he could learn Alice's choice instantly, which would be signalling faster than light. The fact that $\rho$ is the complete description is what keeps entanglement from sending messages.
:::
:::
