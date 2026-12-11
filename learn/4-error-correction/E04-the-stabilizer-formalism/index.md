---
id: E04
title: The stabilizer formalism
slug: the-stabilizer-formalism
headline: ["Stop writing down the states.", "List what leaves them unchanged."]
dek: "By 1997 there were several quantum codes, each written out as long superpositions with its own tricks. Daniel Gottesman's PhD thesis that year described them all in one language: a code is the set of states left unchanged by a group of Pauli operators. This lesson sets out that language, the stabilizer formalism. It covers the Pauli group, stabilizer groups and code spaces, syndromes as patterns of commutation, logical operators and distance, the condition for a set of errors to be correctable, and the counting that makes five qubits the smallest code for any single error."
keywords: ["stabilizer formalism", "stabilizer code", "Pauli group", "commutation", "code space", "syndrome", "logical operator", "normalizer", "code distance", "[[n,k,d]]", "five-qubit code", "quantum Hamming bound", "Hadamard test", "Gottesman"]
level: L2
minutes: 60
date: 2026-12-08
before: "Lesson 4.3 for Shor's code, its checks and its distance. Lesson 1.12 met stabilizers briefly as a way to simulate circuits."
prereqs: [E03]
objectives:
  - Decide whether two Pauli operators commute by counting the positions where they clash
  - Describe a code by its stabilizer generators, and compute the number of logical qubits from their number
  - Find the syndrome of a Pauli error from its commutation with the generators, and measure a generator with one ancilla
  - Identify logical operators, compute a code's distance, and use the quantum Hamming bound to show that five qubits are needed to correct any single error
posts: []
reading:
  - ref: gottesman-1997
    where: "The first chapters"
    why: "The thesis that set out the formalism, with the codes of the time rewritten in it."
  - ref: nielsen-chuang
    where: "Section 10.5"
    why: "The stabilizer formalism, its codes, and circuits for encoding and measuring them."
  - ref: gottesman-2009
    where: "The sections on stabilizer codes"
    why: "A shorter, free account by the formalism's author, with the five-qubit code worked through."
  - ref: laflamme-1996
    where: "The paper"
    why: "The five-qubit code found by direct search, and the argument that five is the minimum."
  - ref: bennett-1996
    where: "Section 5"
    why: "The five-qubit code found independently, in a long paper that links error correction to entanglement."
quiz:
  - q: "Do $XZZXI$ and $IXZZX$ commute?"
    options: ["No: they clash in one position", "No: they clash in three positions", "Yes: they clash in two positions", "Only if multiplied by $i$"]
    answer: 2
    why: "Position by position: X with I, Z with X (clash), Z with Z, X with Z (clash), I with X. Two clashes, an even number, so the operators commute."
  - q: "A code on 7 qubits has 6 independent stabilizer generators. How many logical qubits does it encode?"
    options: ["1", "0", "6", "7"]
    answer: 0
    why: "Each independent generator halves the dimension: $2^7 / 2^6 = 2$, a single logical qubit. In general $k = n - r$ for $r$ generators."
  - q: "When does a stabilizer code detect a Pauli error $E$?"
    options: ["When $E$ anticommutes with at least one stabilizer generator", "When $E$ commutes with every generator", "When $E$ has weight at least 2", "Always"]
    answer: 0
    why: "If $E$ anticommutes with a generator $g$, then $g E\\ket{\\psi} = -E\\ket{\\psi}$, so measuring $g$ gives $-1$. An error that commutes with every generator is invisible: either harmless, if it lies in the stabilizer group, or a logical operator."
  - q: "What is a logical operator of a stabilizer code?"
    options: ["A Pauli operator that commutes with every stabilizer but is not itself in the stabilizer group", "Any stabilizer generator", "Any operator of weight 1", "An operator that anticommutes with every generator"]
    answer: 0
    why: "It maps the code space to itself, since it commutes with the stabilizers, but acts nontrivially on it. The smallest weight of such an operator is the code's distance."
  - q: "Why must a nondegenerate code that corrects every single-qubit error on one logical qubit use at least five qubits?"
    options: ["Because of the no-cloning theorem", "It needs a distinct syndrome for no error and each of the $3n$ single errors: $1 + 3n \\le 2^{n-1}$, which first holds at $n = 5$", "Because the Pauli group has five elements", "Because $2^5 = 32$ is the first power of two above 30"]
    answer: 1
    why: "With $n - 1$ generators there are $2^{n-1}$ syndromes. At $n = 4$, $1 + 12 = 13 > 8$; at $n = 5$, $1 + 15 = 16 = 16$, with no syndrome to spare."
---

In May 1997 Daniel Gottesman posted his Caltech PhD thesis, *Stabilizer Codes and Quantum Error Correction*, to the arXiv: 114 pages. In the two years since Shor's paper, quantum codes had multiplied. Shor's had nine qubits, Steane's seven, and two groups had found codes of five. Each was written as a pair of long superpositions, and each had been analysed by its own arguments. Gottesman's thesis put them in one framework, built on a single observation: a code can be described by the operators that leave every encoded state unchanged.
{: .lead-in }

The encoded states of Shor's code have 512 amplitudes each. Its eight checks, which Lesson 4.3 read one by one, describe it completely, and they say at a glance which errors it catches. That shift, from states to the operators that fix them, is the **stabilizer formalism**. Nearly every code in use today is a stabilizer code, and the rest of this part of the course is written in its language.

## The Pauli group

An $n$-qubit **Pauli operator** is a tensor product of $I$, $X$, $Y$ and $Z$, one per qubit, with an overall factor $\pm 1$ or $\pm i$. Strings such as $XZZXI$ are written without the tensor signs. The **weight** of a Pauli operator is the number of positions that are not $I$.

On one qubit, any two of $X$, $Y$, $Z$ anticommute: $XZ = -ZX$, and so on. On $n$ qubits, swapping the order of two Pauli strings gives one factor of $-1$ for each position where both are non-identity and different. Call such a position a **clash**.

::: result Commuting Pauli operators
Two Pauli operators either commute or anticommute. They commute when they clash in an even number of positions and anticommute when they clash in an odd number.
:::

$Z_1Z_2$ and $X_1X_2$ clash twice and commute, which is why the Bell state $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ can be an eigenstate of both, with eigenvalue $+1$ each. A Hermitian Pauli operator other than $\pm I$ squares to $I$, has eigenvalues $\pm 1$ in equal numbers, and has trace zero.

## A code is what a group leaves alone

::: definition Stabilizer code
A **stabilizer group** $\mathcal S$ is a set of commuting Pauli operators, closed under multiplication, that does not contain $-I$. Its **code space** is the set of states $\ket{\psi}$ with $s\ket{\psi} = \ket{\psi}$ for every $s$ in $\mathcal S$. The group is described by a list of independent **generators** $g_1, \ldots, g_r$, and a state is fixed by the whole group exactly when it is fixed by each generator.
:::

The generators are the checks of earlier lessons. The bit-flip code has generators $Z_1Z_2$ and $Z_2Z_3$; their product $Z_1Z_3$ is also in the group. Shor's code has the eight generators of Lesson 4.3.

::: result Each generator halves the space
A stabilizer group with $r$ independent generators on $n$ qubits has a code space of dimension $2^{n-r}$. It encodes $k = n - r$ logical qubits.
:::

The reason is the projector $\frac12(I + g)$ onto the $+1$ eigenspace of $g$. Its trace is $\frac12 \cdot 2^n$, since $g$ has trace zero, so it keeps half the space. For commuting, independent generators the projectors multiply and each one halves what the previous ones kept. Shor's code: $9 - 8 = 1$ logical qubit. The Bell state: 2 qubits, 2 generators $XX$ and $ZZ$, $k = 0$, a single state.

::: example The five-qubit code
The five-qubit code has the four generators

$$
XZZXI, \quad IXZZX, \quad XIXZZ, \quad ZXIXZ,
$$

each a cyclic shift of the one before. Any two of them clash in exactly two positions, so they commute. Five qubits and four generators give $k = 1$. Writing out $\ket{\bar 0}$ takes 16 terms with signs. The four strings above say everything about the code.
:::

## Syndromes are patterns of commutation

Let $E$ be a Pauli error and $g$ a generator. If they commute, $g E\ket{\psi} = E g\ket{\psi} = E\ket{\psi}$, so the damaged state is still a $+1$ eigenstate of $g$. If they anticommute, $g E\ket{\psi} = -E g \ket{\psi} = -E\ket{\psi}$, a $-1$ eigenstate.

::: result Syndrome of a Pauli error
Measuring generator $g_j$ on a state hit by the Pauli error $E$ gives $-1$ exactly when $E$ anticommutes with $g_j$. The **syndrome** is the list of these signs, $r$ bits in all, and it depends only on $E$, never on the encoded state.
:::

To measure a generator $g$, prepare an ancilla in $\ket{+}$, apply $g$ to the data controlled by the ancilla, then measure the ancilla in the X basis. Before the measurement the joint state is

$$
\ket{0}\,\tfrac12(I + g)\ket{\psi} + \ket{1}\,\tfrac12(I - g)\ket{\psi},
$$

after a final Hadamard on the ancilla. Outcome 0 projects the data onto the $+1$ eigenspace of $g$ and outcome 1 onto the $-1$ eigenspace. This is the **Hadamard test**. For $g = Z_1Z_2$, the controlled operation is two controlled-Z gates, which the Hadamards turn into the two CNOTs into the ancilla of Lesson 4.2.

<figure class="wg-fig">
<div class="wg" data-widget="codes" data-codes="five5,steane7,shor9,bit3,phase3" data-code="five5" data-noise="dep"><p class="wg-alt">Interactive panel for five stabilizer codes. Each row is a generator written as a Pauli string under the qubits; it lights when the error placed on the qubits clashes with it in an odd number of positions. Correct applies the lightest error with the observed syndrome.</p></div>
<figcaption><b>Try it.</b> With the five-qubit code, put a Z on qubit 3 and check each lit row by counting clashes. Try X, Y and Z on every qubit: all fifteen give different syndromes, and with no error that makes sixteen, every syndrome the four generators can produce. Then add a second error and watch the table fail.</figcaption>
</figure>

## Logical operators and distance

An error that commutes with every generator lights nothing. There are two kinds. If it lies in $\mathcal S$, it fixes every encoded state and does no harm. If it lies outside $\mathcal S$, it maps the code space to itself but changes the encoded state: it is a **logical operator**.

::: definition Logical operators and distance
The Pauli operators that commute with every element of $\mathcal S$ form its **normalizer**. Those in the normalizer but not in $\mathcal S$ act on the code space as nontrivial logical operations. The **distance** $d$ of the code is the smallest weight of such an operator. A code with $n$ qubits, $k$ logical qubits and distance $d$ is called an $[[n, k, d]]$ code.
:::

For the five-qubit code, $XXXXX$ and $ZZZZZ$ commute with all four generators: each clashes with each generator in an even number of places. They anticommute with each other, five clashes, and they are not in $\mathcal S$, so they serve as $\bar X$ and $\bar Z$. Multiplying by generators gives lighter versions. $ZZZZZ \cdot XZZXI$ is $YIIYZ$ up to phase, of weight 3. No lighter logical operator exists, so the code is $[[5, 1, 3]]$.

The lists so far: the bit-flip code is $[[3, 1, 1]]$, since a single Z is a logical operator, and Shor's code is $[[9, 1, 3]]$. Lesson 4.5 adds Steane's $[[7, 1, 3]]$.

## Which errors a code can correct

A decoder sees only the syndrome. It can recover from every error in a set $\{E_a\}$ if, whenever two errors $E_a$ and $E_b$ give the same syndrome, applying the correction for one after the other does no harm.

::: result Correctable sets of Pauli errors
A stabilizer code corrects every error in the set $\{E_a\}$ if, for every pair, the product $E_a^\dagger E_b$ either anticommutes with some generator or lies in $\mathcal S$ (up to a phase). Equivalently, no product $E_a^\dagger E_b$ is a logical operator.
:::

If $E_a^\dagger E_b$ anticommutes with a generator, the two errors have different syndromes and the decoder can tell them apart. If it lies in $\mathcal S$, the two have the same effect on the code: the degeneracy of Lesson 4.3. Products of two errors of weight $t$ have weight at most $2t$, so a code of distance $d$ corrects all errors of weight $t$ when $2t < d$, that is $t \le \lfloor (d-1)/2 \rfloor$.

## Five qubits is the minimum

A code that corrects every error on one qubit must handle $3n + 1$ cases: no error, and X, Y or Z on each of $n$ qubits. If the code is not degenerate, each case needs its own syndrome, and $n - k$ generators give $2^{n-k}$ syndromes.

::: result Quantum Hamming bound for one error
A nondegenerate $[[n, k]]$ code that corrects every single-qubit error satisfies $(1 + 3n)\, 2^k \le 2^n$. For $k = 1$ this reads $1 + 3n \le 2^{n-1}$.
:::

At $n = 3$: $10 > 4$. At $n = 4$: $13 > 8$. At $n = 5$: $16 = 16$. The five-qubit code meets the bound exactly, every syndrome in use, which is why Laflamme, Miquel, Paz and Zurek titled their 1996 paper "Perfect quantum error correcting code". Degeneracy does not rescue smaller codes: it is known that no code of four or fewer qubits corrects every single-qubit error.

::: pitfall "The stabilizer group is the set of errors the code corrects"
It is the set of operators that do nothing to encoded states. Errors are detected because they fail to commute with it, and an operator in the group, applied by accident, is harmless. The dangerous operators are those that commute with the whole group without belonging to it.
:::

::: pitfall "A code with more generators protects better"
Each generator costs a logical qubit's worth of space: $k = n - r$. What matters is the distance, the weight of the lightest logical operator, and that depends on how the generators are arranged, not on how many there are.
:::

::: lab Where this shows up
Every code in the experiments of Lesson 4.14 is a stabilizer code: the surface code of Google's chips, the colour codes run on trapped ions and neutral atoms, IBM's gross code, and Bring's code in the [GPU-in-the-loop](/posts/gpu-in-the-loop/) post, a $[[30, 8, 3]]$ code with 22 independent checks. Each experiment is specified by a list of Pauli strings, the order in which ancillas measure them, and a decoder.

Stabilizer simulators such as Stim, met in Lesson 1.12, work in this language too. Since check circuits use Clifford gates and errors are modelled as random Paulis, a simulator only has to track how Pauli strings move through a circuit, which Lesson 4.6 explains.
:::

## Summary

- Pauli strings commute when they clash in an even number of positions, and anticommute otherwise.
- A stabilizer code is the common $+1$ eigenspace of a commuting group of Pauli operators. With $r$ independent generators on $n$ qubits it encodes $k = n - r$ qubits.
- The syndrome of a Pauli error is its pattern of anticommutation with the generators. A generator is measured with one ancilla by the Hadamard test.
- Logical operators commute with every stabilizer without being one. The smallest weight among them is the distance $d$, and the code is called $[[n, k, d]]$.
- A set of errors is correctable when no product of two of them is a logical operator. A distance-$d$ code corrects any $\lfloor (d-1)/2 \rfloor$ errors, and the counting bound makes the $[[5, 1, 3]]$ code the smallest that corrects every single-qubit error.

## Exercises

::: exercise 1 · Warm-up
Which pairs among $XXXX$, $ZZZZ$, $XZXZ$ and $ZZII$ commute?

::: solution
Count clashes. $XXXX$ and $ZZZZ$: 4, commute. $XXXX$ and $XZXZ$: 2, commute. $XXXX$ and $ZZII$: 2, commute. $ZZZZ$ and $XZXZ$: 2, commute. $ZZZZ$ and $ZZII$: 0, commute. $XZXZ$ and $ZZII$: 1, at position 1, anticommute.
:::
:::

::: exercise 2 · Warm-up
Give two stabilizer generators for each of the Bell states $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ and $\frac{1}{\sqrt2}(\ket{01} - \ket{10})$.

::: solution
The first is fixed by $XX$ and $ZZ$. The second has the two qubits disagreeing, so $ZZ$ gives $-1$, and swapping them with $XX$ gives $\ket{10} - \ket{01}$, also $-1$. Its generators are $-XX$ and $-ZZ$. In both cases $n = 2$ and $r = 2$, so each group fixes a single state.
:::
:::

::: exercise 3 · Core
Find the syndrome of $Y_3$, $X_1$ and $Z_5$ in the five-qubit code, with generators $g_1 = XZZXI$, $g_2 = IXZZX$, $g_3 = XIXZZ$, $g_4 = ZXIXZ$.

::: solution
$Y_3$ clashes with any X or Z at position 3: $g_1$ has Z, $g_2$ Z, $g_3$ X, $g_4$ I. Syndrome $(1, 1, 1, 0)$, writing 1 for $-1$. $X_1$ clashes with Z at position 1: only $g_4$. Syndrome $(0, 0, 0, 1)$. $Z_5$ clashes only with an X at position 5, and only $g_2$ has one there. Syndrome $(0, 1, 0, 0)$.
:::
:::

::: exercise 4 · Core
Show that $\frac12(I + g)$ is a projector of trace $2^{n-1}$ for any Hermitian Pauli $g \ne \pm I$. Then show that for two commuting, independent generators the product of their projectors has trace $2^{n-2}$.

::: solution
$g^2 = I$, so $\big(\frac12(I + g)\big)^2 = \frac14(I + 2g + I) = \frac12(I + g)$: a projector. Its trace is $\frac12(2^n + \operatorname{tr} g) = 2^{n-1}$, since a non-identity Pauli has trace zero. For $g_1$, $g_2$: $\frac14(I + g_1)(I + g_2) = \frac14(I + g_1 + g_2 + g_1g_2)$. Independence means $g_1g_2 \ne \pm I$, so all three non-identity terms have trace zero, and the trace is $\frac14 \cdot 2^n = 2^{n-2}$.
:::
:::

::: exercise 5 · Core
Use the quantum Hamming bound to find the smallest $n$ for a nondegenerate code that encodes $k = 2$ logical qubits and corrects every single-qubit error.

::: solution
The condition is $(1 + 3n) \cdot 4 \le 2^n$, or $1 + 3n \le 2^{n-2}$. At $n = 6$: $19 > 16$. At $n = 7$: $22 \le 32$. So $n \ge 7$. The bound says nothing about whether a $[[7, 2, 3]]$ code exists; it only rules out smaller ones.
:::
:::

::: exercise 6 · Challenge
Show that $XXXXX$ and $ZZZZZ$ commute with all four generators of the five-qubit code and anticommute with each other. Then check that $YIIYZ$, a weight-3 logical operator, commutes with all four generators.

::: solution
Each generator has two X, two Z and one I. $XXXXX$ clashes with the two Z positions, $ZZZZZ$ with the two X positions: two clashes each, so both commute. With each other they clash in all five positions: anticommute. $YIIYZ$: against $g_1 = XZZXI$, clashes at positions 1 and 4 (Y against X): 2. Against $g_2 = IXZZX$: position 4 (Y, Z) and position 5 (Z, X): 2. Against $g_3 = XIXZZ$: position 1 (Y, X) and position 4 (Y, Z): 2. Against $g_4 = ZXIXZ$: position 1 (Y, Z) and position 4 (Y, X): 2. All even, so it commutes with every generator.
:::
:::

::: exercise 7 · Challenge
Write out the Hadamard test for a Hermitian Pauli $g$: ancilla $\ket{+}$, controlled-$g$, Hadamard on the ancilla, measure. Show that outcome 0 occurs with probability $\frac12(1 + \langle\psi|g|\psi\rangle)$ and leaves the data in $\frac12(I + g)\ket{\psi}$, normalized. Why does this circuit never reveal the encoded state when $\ket{\psi}$ is in the code space or has a Pauli error?

::: solution
After the controlled-$g$: $\frac{1}{\sqrt2}(\ket{0}\ket{\psi} + \ket{1}g\ket{\psi})$. After the Hadamard: $\ket{0}\frac12(I + g)\ket{\psi} + \ket{1}\frac12(I - g)\ket{\psi}$. The probability of 0 is $\big\|\frac12(I + g)\ket{\psi}\big\|^2 = \frac14\langle\psi|(I + g)^2|\psi\rangle = \frac12(1 + \langle\psi|g|\psi\rangle)$, using $g^2 = I$. For a code state hit by a Pauli error, the state is an eigenstate of $g$ with eigenvalue $\pm 1$, so the outcome is certain and the state unchanged. The result depends on the error alone, never on the encoded amplitudes.
:::
:::
