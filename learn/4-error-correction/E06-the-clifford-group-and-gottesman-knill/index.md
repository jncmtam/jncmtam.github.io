---
id: E06
title: The Clifford group and Gottesman–Knill
slug: the-clifford-group-and-gottesman-knill
headline: ["Follow the operators, not the state.", "Clifford circuits become easy."]
dek: "In 1925 Heisenberg wrote a quantum theory in which measurable quantities, not states, change in time. In 1998 Daniel Gottesman used that point of view to explain why a whole family of quantum circuits can be simulated on an ordinary computer. This lesson defines the Clifford group, shows how Pauli strings move through H, S and CNOT and how measurements update them, counts the group, and explains why error-correction circuits live on this easy ground while the T gate does not."
keywords: ["Clifford group", "Gottesman-Knill theorem", "Heisenberg picture", "stabilizer state", "stabilizer simulation", "tableau", "Pauli frame", "Clifford hierarchy", "T gate", "Stim", "classical simulation"]
level: L2
minutes: 45
date: 2026-12-08
before: "Lesson 4.4 for stabilizer groups, and Lesson 1.12, which stated the Gottesman–Knill theorem and showed how two stabilizers describe a Bell state."
prereqs: [E04, C12]
objectives:
  - Define the Clifford group, and update a list of stabilizer generators through H, S and CNOT using the rules for each gate
  - Decide whether measuring a qubit of a stabilizer state gives a random or a determined outcome, and update the generators afterwards
  - Count the Clifford group and the stabilizer states for one and two qubits
  - Explain why T lies outside the Clifford group and why error-correction circuits can be simulated at scale
posts: []
reading:
  - ref: gottesman-1998
    where: "The paper"
    why: "The Heisenberg picture applied to quantum circuits, and the theorem now called Gottesman–Knill."
  - ref: nielsen-chuang
    where: "Sections 10.5.2 to 10.5.4"
    why: "Unitary gates and measurements in the stabilizer formalism, and the Gottesman–Knill theorem."
  - ref: aaronson-gottesman-2004
    where: "Sections 1 to 3"
    why: "The tableau algorithm that makes stabilizer simulation fast, with destabilizers for quick measurements."
  - ref: gidney-2021
    where: "The abstract and Section 1"
    why: "Stim, the simulator that samples error-correction circuits with thousands of qubits."
  - ref: bravyi-kitaev-2005
    where: "The introduction"
    why: "How Clifford gates, easy to simulate on their own, become universal when given suitable extra states."
quiz:
  - q: "What makes a unitary $U$ a Clifford gate?"
    options: ["It has only real entries", "It is a product of Hadamard gates", "It commutes with every Pauli", "Conjugating any Pauli operator by $U$ gives another Pauli operator: $UPU^\\dagger$ is a Pauli for every Pauli $P$"]
    answer: 3
    why: "Clifford gates map Pauli strings to Pauli strings, so a list of stabilizer generators stays a list of Pauli strings as the circuit runs."
  - q: "How many single-qubit Clifford gates are there, ignoring global phase?"
    options: ["6", "8", "Infinitely many", "24"]
    answer: 3
    why: "They are the rotations of the Bloch sphere that permute the six points $\\pm x, \\pm y, \\pm z$, the 24 rotations of a cube."
  - q: "The state $\\frac{1}{\\sqrt2}(\\ket{000} + \\ket{111})$, with generators $XXX$, $ZZI$, $IZZ$, has qubit 1 measured, giving 0. What happens when qubit 2 is measured next?"
    options: ["It gives 1 with certainty", "It gives 0 or 1 at random", "It gives 0 with certainty", "The measurement is not allowed"]
    answer: 2
    why: "After the first measurement the generators are $ZII$, $ZZI$, $IZZ$. $Z_2$ is the product of $ZII$ and $ZZI$, both with sign $+$, so the outcome is fixed at 0."
  - q: "Why is the T gate not a Clifford gate?"
    options: ["It is not unitary", "It maps X to $(X + Y)/\\sqrt2$, which is not a Pauli operator", "It does not commute with Z", "It acts on two qubits"]
    answer: 1
    why: "A Clifford gate must send each Pauli to a Pauli. T sends X to an equal mixture of X and Y, so stabilizer generators stop being Pauli strings."
  - q: "Why can error-correction circuits with thousands of qubits be simulated on a laptop?"
    options: ["Because the qubits are not entangled", "Because encoding, syndrome measurement and corrections use Clifford gates and Pauli measurements, and errors are modelled as random Paulis", "Because error correction uses few gates", "Because the simulation is only approximate"]
    answer: 1
    why: "Everything in a memory experiment stays within the stabilizer formalism, which the Gottesman–Knill theorem says a classical computer can track efficiently."
---

In the summer of 1925 Werner Heisenberg wrote down a quantum theory in which the quantities that can be measured are the objects that change in time. Physicists soon learned that the two descriptions, moving states or moving observables, give the same predictions. Seventy-three years later, in July 1998, Daniel Gottesman applied Heisenberg's point of view to quantum computers. Instead of following the state through a circuit, his paper "The Heisenberg representation of quantum computers" followed a handful of Pauli operators, and showed that for a large family of circuits this takes only a modest amount of classical work.
{: .lead-in }

The family is the circuits built from H, S, CNOT and Pauli measurements, the **Clifford circuits**. The result, known as the Gottesman–Knill theorem, was stated in Lesson 1.12. This lesson looks at the machinery: the group these gates generate, the rules that move Pauli strings through them, what happens at a measurement, and why the T gate falls outside. It matters for error correction because nearly everything in a memory experiment is a Clifford operation.

## The Clifford group

::: definition Clifford group
A unitary $U$ on $n$ qubits is a **Clifford** operation if $U P U^\dagger$ is a Pauli operator, up to sign, for every Pauli operator $P$. The Clifford operations form a group, the **Clifford group**. Two Cliffords that differ only by a global phase count as the same.
:::

Because every Pauli string is a product of single-qubit X's and Z's, a Clifford is pinned down by where it sends $X_1, Z_1, \ldots, X_n, Z_n$: $2n$ signed Pauli strings. This list is called its **tableau**.

H, S and CNOT are Cliffords, and they generate the whole group. On one qubit, Cliffords are the rotations of the Bloch sphere that permute the six points $\pm x$, $\pm y$, $\pm z$, which are the 24 rotations of a cube. The count for $n$ qubits is

$$
\abs{\mathcal C_n} = 2^{n^2 + 2n} \prod_{j=1}^{n} \big(4^j - 1\big),
$$

which gives 24 for one qubit and 11,520 for two. The group is finite, so Clifford circuits on a given number of qubits reach only finitely many unitaries, and they cannot approximate the rest. On their own they are not universal.

## Following Pauli strings through a circuit

If a state $\ket{\psi}$ is fixed by a Pauli $g$, then $U\ket{\psi}$ is fixed by $UgU^\dagger$:

$$
\big(U g U^\dagger\big)\, U\ket{\psi} = U g \ket{\psi} = U\ket{\psi}.
$$

So to follow a stabilizer state through a Clifford circuit, start from the generators $Z_1, \ldots, Z_n$ of $\ket{0\cdots0}$ and conjugate each one by each gate. Write a Pauli string as two bit vectors, $x$ and $z$, with Y where both are 1, plus a sign.

::: result Update rules
- **H on qubit $q$**: swap $x_q$ and $z_q$; flip the sign if both were 1 (Y becomes $-$Y).
- **S on qubit $q$**: set $z_q \leftarrow z_q \oplus x_q$; flip the sign if both were 1 (X becomes Y, Y becomes $-$X).
- **CNOT from $c$ to $t$**: $x_t \leftarrow x_t \oplus x_c$ and $z_c \leftarrow z_c \oplus z_t$, with a sign rule; an X on the control spreads to the target, and a Z on the target spreads to the control.
- **X or Z on qubit $q$**: the strings stay; flip the sign of each one that anticommutes with the gate.
:::

Each gate touches one or two columns of the generator list. For the Bell state, $ZI$ and $IZ$ become $XI$ and $IZ$ after H on qubit 1, then $XX$ and $ZZ$ after the CNOT, as Lesson 1.12 found.

<figure class="wg-fig">
<div class="wg" data-widget="tableau"><p class="wg-alt">Interactive panel with three qubits. Apply H, S, X, Z, T, CNOT or a Z measurement to any qubit; the circuit grows, the three stabilizer generators update as signed Pauli strings, and the eight amplitudes of the same state are shown beside them.</p></div>
<figcaption><b>Try it.</b> Press <i>Make GHZ</i>, then measure qubit 1 and qubit 2 and compare the two messages: one outcome is random, the other is fixed. Apply S and H to a few qubits and check that the strings and the amplitudes agree. Then apply T to qubit 1 of the GHZ state and watch the stabilizer description stop while the state vector carries on.</figcaption>
</figure>

## Measurements in the stabilizer picture

Measuring $Z_q$ on a stabilizer state has only two possible behaviours.

::: result Measuring a stabilizer state
If some generator anticommutes with $Z_q$, the outcome is 0 or 1 with probability $\frac12$ each. Afterwards, every other generator that anticommutes with $Z_q$ is multiplied by that one, and that one is replaced by $\pm Z_q$, with the sign set by the outcome. If no generator anticommutes with $Z_q$, then $\pm Z_q$ is a product of generators and the outcome is determined by its sign. Nothing changes.
:::

The GHZ state $\frac{1}{\sqrt2}(\ket{000} + \ket{111})$ has generators $XXX$, $ZZI$, $IZZ$. $XXX$ anticommutes with $Z_1$, so measuring qubit 1 gives a coin toss, say 0, and $XXX$ is replaced by $ZII$. Now $Z_2 = (ZII)(ZZI)$, a product of generators with sign $+$, so qubit 2 is certain to read 0. Every outcome probability in a Clifford circuit is therefore 0, 1, or a power of $\frac12$.

## The Gottesman–Knill theorem, at work

A Clifford circuit on $n$ qubits started in $\ket{0\cdots0}$ and ending in Pauli measurements is described at every step by $n$ signed Pauli strings, $n(2n + 1)$ bits. A gate updates one or two columns of that table, and a measurement updates at most all $n$ rows. The work grows polynomially in $n$ and in the number of gates, where a state vector would need $2^n$ amplitudes. Aaronson and Gottesman's 2004 refinement adds $n$ more rows, the destabilizers, so that determined measurements are found without searching for a product.

::: pitfall "Clifford circuits are easy because they make no entanglement"
They make plenty: Bell pairs, GHZ states, and the highly entangled code states of every stabilizer code. The GHZ state above was built and measured without trouble. Entanglement alone is not what makes a quantum computation hard to simulate.
:::

There are exactly six stabilizer states of one qubit, the six points $\pm x, \pm y, \pm z$ on the Bloch sphere, and 60 of two qubits. In general there are $2^n \prod_{k=1}^{n}(2^k + 1)$, a number that grows like $2^{n^2/2}$: vast, but a vanishing fraction of all states, and spaced apart rather than filling the sphere.

## Where T falls outside

T multiplies $\ket{1}$ by $e^{i\pi/4}$. It leaves Z alone, but

$$
T X T^\dagger = \tfrac{1}{\sqrt2}(X + Y),
$$

a sum of two Pauli strings. A generator with an X or Y on the qubit becomes such a sum, and after many T gates the number of strings needed can double with each one. The T gate is not a Clifford.

It is, however, only one step outside. Lesson 1.11 showed that $T X T^\dagger = e^{-i\pi/4} S X$, which is a Clifford gate. Gates that map every Pauli to a Clifford form the third level of the **Clifford hierarchy**: Paulis are the first level, Cliffords the second, and T sits in the third. That position is why a T gate can be made from a Clifford circuit, a measurement and a Clifford correction acting on a prepared state, as Lesson 1.11 did with magic-state injection.

::: pitfall "The Gottesman–Knill theorem says quantum computers are no faster than classical ones"
It says the opposite of a speedup for one family of circuits only. Add T gates, or any other non-Clifford gate, and the simulation methods above lose their efficiency. Lesson 1.10 showed that Clifford gates plus T reach every unitary.
:::

## Why error correction lives on Clifford ground

Every piece of a memory experiment fits the theorem. Encoding circuits are made of H and CNOT. Measuring a stabilizer uses CNOTs or controlled-Z gates into an ancilla and a measurement. Corrections are Pauli gates. In simulation, errors are modelled as random Pauli operators inserted between gates, which keeps the whole circuit within the stabilizer formalism. Corrections need not even be applied: since Paulis move through Cliffords as Paulis, a controller can record them in a **Pauli frame** and adjust later measurement results, as Lesson 1.11 described.

Logical gates follow the same divide. Clifford gates on many codes can be done transversally or by other cheap means, as Lesson 4.5 showed for the Steane code. The T gate is the expensive one, and Lessons 4.10 and 4.11 are about paying for it. In 2004 Sergey Bravyi and Alexei Kitaev showed how much rides on this: perfect Clifford gates plus a supply of suitable noisy states are universal, provided the states are polarized beyond a threshold, which their abstract puts at about 65% along the right direction.

::: lab Where this shows up
Error-correction experiments are designed and analysed with stabilizer simulations, the practical way to model noisy circuits with hundreds of qubits. Craig Gidney's Stim, published in 2021, reported analysing a distance-100 surface code circuit, with 20 thousand qubits, 8 million gates and a million measurements, in 15 seconds, and then sampling full runs of it a thousand times per second. Decoders are commonly tested on such samples before they meet hardware.

On machines, Pauli frames are standard practice. In the [GPU-in-the-loop](/posts/gpu-in-the-loop/) experiment, part of the rise in the logical Toffoli's measured fidelity came from Pauli-frame bookkeeping, tracking corrections in software instead of applying them as gates.
:::

## Summary

- A Clifford gate maps Pauli operators to Pauli operators by conjugation. H, S and CNOT generate the Clifford group, which has 24 elements on one qubit and 11,520 on two, up to phase.
- A stabilizer state is followed through a Clifford circuit by updating its generators: H swaps X and Z, S turns X into Y, CNOT spreads X forward and Z backward.
- Measuring $Z_q$ gives a random outcome if a generator anticommutes with $Z_q$, and a determined one otherwise. All outcome probabilities in Clifford circuits are 0, 1 or powers of $\frac12$.
- Clifford circuits can be highly entangled and still be simulated efficiently: the Gottesman–Knill theorem.
- $T X T^\dagger = (X + Y)/\sqrt2$, so T is not a Clifford; it lies in the third level of the Clifford hierarchy. Error-correction circuits are Clifford, which is why they can be simulated at scale, and logical T gates are the expensive part of fault tolerance.

## Exercises

::: exercise 1 · Warm-up
Start from the generators $ZII$, $IZI$, $IIZ$. Apply H to qubit 1, then a CNOT from qubit 1 to qubit 2, then a CNOT from qubit 2 to qubit 3. Give the generators after each step.

::: solution
After H on qubit 1: $XII$, $IZI$, $IIZ$. After CNOT 1 to 2: the X on qubit 1 spreads to qubit 2, giving $XXI$; the Z on qubit 2 spreads back to qubit 1, giving $ZZI$; $IIZ$ is untouched. After CNOT 2 to 3: $XXI$ becomes $XXX$, $ZZI$ is unchanged, and $IIZ$ becomes $IZZ$. These are the generators of the GHZ state.
:::
:::

::: exercise 2 · Warm-up
Compute $HYH$ and $SYS^\dagger$. Check them against the update rules.

::: solution
$HYH = -Y$: H swaps X and Z, and $Y = iXZ$ becomes $iZX = -iXZ = -Y$. The rule says swap the bits, which leaves both at 1, and flip the sign since both were 1. $SYS^\dagger = -X$: S maps X to Y and Z to Z, so $Y = iXZ \mapsto iYZ = i(iX) = -X$. The rule: $z \leftarrow z \oplus x = 0$, leaving $x = 1$, an X, with the sign flipped.
:::
:::

::: exercise 3 · Core
From the GHZ generators $XXX$, $ZZI$, $IZZ$, measure qubit 2. Is the outcome random? Give the generators after outcome 1, then say what measuring qubit 3 will give.

::: solution
$XXX$ anticommutes with $Z_2$, so the outcome is random. The other two generators commute with $Z_2$ and stay. After outcome 1, $XXX$ is replaced by $-IZI$. Multiplying $-IZI$ by $IZZ$ gives $-IIZ$, so $Z_3$ is fixed at $-1$: measuring qubit 3 gives 1 with certainty. The state has collapsed to $\ket{111}$.
:::
:::

::: exercise 4 · Core
Show that H and S each permute the six Bloch-sphere points $\pm x, \pm y, \pm z$. Why does it follow that every single-qubit Clifford is a rotation of a cube?

::: solution
H swaps $x$ and $z$ and sends $y$ to $-y$. S sends $x$ to $y$, $y$ to $-x$, and leaves $z$. Both map the set $\{\pm x, \pm y, \pm z\}$ to itself, and so do all their products. A rotation that permutes the six face-centres of a cube is a symmetry of the cube, and the cube has 24 rotational symmetries, matching the count of single-qubit Cliffords.
:::
:::

::: exercise 5 · Core
Evaluate $2^{n^2+2n}\prod_{j=1}^n (4^j - 1)$ and $2^n \prod_{k=1}^n (2^k + 1)$ for $n = 1$ and $n = 2$. List the one-qubit stabilizer states.

::: solution
Cliffords: $n = 1$ gives $2^3 \times 3 = 24$; $n = 2$ gives $2^8 \times 3 \times 15 = 11{,}520$. Stabilizer states: $n = 1$ gives $2 \times 3 = 6$; $n = 2$ gives $4 \times 3 \times 5 = 60$. The six one-qubit states are $\ket{0}, \ket{1}, \ket{+}, \ket{-}, \ket{+i}, \ket{-i}$, fixed by $Z, -Z, X, -X, Y, -Y$.
:::
:::

::: exercise 6 · Challenge
Show that $T X T^\dagger = \frac{1}{\sqrt2}(X + Y)$ by multiplying matrices, and that $T Z T^\dagger = Z$. Using $T X T^\dagger = e^{-i\pi/4} S X$, show that T maps every Pauli to a Clifford, placing it in the third level of the hierarchy.

::: solution
With $\omega = e^{i\pi/4}$: $TXT^\dagger = \begin{pmatrix} 0 & \bar\omega \\ \omega & 0 \end{pmatrix}$, and $\frac{1}{\sqrt2}(X + Y) = \frac{1}{\sqrt2}\begin{pmatrix} 0 & 1 - i \\ 1 + i & 0 \end{pmatrix}$; since $\omega = \frac{1 + i}{\sqrt2}$ the two agree. T and Z are both diagonal, so they commute. Then $TZT^\dagger = Z$, $TXT^\dagger \propto SX$, and $TYT^\dagger = T(iXZ)T^\dagger = i(TXT^\dagger)(TZT^\dagger) \propto SXZ$, all Cliffords. Products of Paulis map to products of these, so every Pauli goes to a Clifford.
:::
:::

::: exercise 7 · Challenge
A Clifford circuit acts on $\ket{0\cdots0}$ and then every qubit is measured in the Z basis. Show that each possible outcome string has probability either 0 or $2^{-m}$ for some $m$, the same for all outcomes that can occur. What does this say about using Clifford circuits to sample from interesting distributions?

::: solution
Measure the qubits one at a time. Each measurement is either determined, with probability 1 for the outcome that can occur, or random with probability $\frac12$ for each, and the generator updates do not depend on anything but the stabilizer state. If $m$ of the $n$ measurements turn out random, every reachable string has probability $2^{-m}$; the number $m$ does not depend on which outcomes occurred, since it equals $n$ minus the number of independent Z-type strings in the stabilizer group of the state before the measurements. The output is uniform over $2^m$ strings, which form an affine subspace of bit strings. Such distributions are easy to sample classically, which is why the sampling experiments of Lesson 6.3 need non-Clifford gates.
:::
:::
