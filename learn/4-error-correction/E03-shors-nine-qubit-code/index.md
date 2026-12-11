---
id: E03
title: Shor's nine-qubit code
slug: shors-nine-qubit-code
headline: ["Nine qubits hold one.", "Any error on one of them can be undone."]
dek: "In October 1995 Peter Shor published a code that protects one qubit against every kind of error on any one of nine qubits. It answered a question many physicists had settled the other way. This lesson builds the code by placing the bit-flip code inside the phase-flip code, reads its eight checks, shows why correcting X and Z is enough to correct everything, and meets degeneracy, a feature that classical codes do not have."
keywords: ["Shor code", "nine-qubit code", "concatenated code", "arbitrary single-qubit error", "discretization of errors", "Pauli basis", "degenerate code", "code distance", "logical operators", "Bacon-Shor code"]
level: L2
minutes: 50
date: 2026-12-08
before: "Lesson 4.2 for the bit-flip and phase-flip codes and their syndromes."
prereqs: [E02]
objectives:
  - Write the logical states of Shor's code and explain how it nests the bit-flip code inside the phase-flip code
  - Read the eight checks of the code and find the syndrome of any X, Y or Z error on one qubit
  - Prove that a code correcting X, Y and Z on each qubit corrects every error on one qubit, including continuous ones
  - Explain degeneracy, find the code's distance, and estimate its failure rate under independent noise
posts: []
reading:
  - ref: shor-1995
    where: "The paper"
    why: "Four pages that changed the outlook: nine qubits, and an argument that any error on one of them can be undone."
  - ref: nielsen-chuang
    where: "Sections 10.2 and 10.3"
    why: "The Shor code, then the general conditions for a code to correct a set of errors."
  - ref: preskill-ch7
    where: "The section on the nine-qubit code"
    why: "The same code, with the argument for arbitrary errors set out carefully."
  - ref: laflamme-1996
    where: "The abstract"
    why: "The five-qubit code, the smallest that corrects any error on one qubit, found a few months later."
  - ref: egan-2021
    where: "The abstract and Figure 1"
    why: "A descendant of Shor's code, the Bacon–Shor code, run fault-tolerantly on 13 trapped-ion qubits."
quiz:
  - q: "How is Shor's code built from the three-qubit codes?"
    options: ["The bit-flip code is applied twice", "Each qubit of the phase-flip code is itself encoded in the bit-flip code", "The phase-flip code is applied to nine copies of the qubit", "Three phase-flip codes are run side by side with no link between them"]
    answer: 1
    why: "The outer phase-flip code turns the qubit into three qubits in the $\\pm$ basis, and each of those becomes a block of three in the bit-flip code, nine in all."
  - q: "A Z error hits qubit 5, in the middle block. Which checks light up?"
    options: ["$Z_4Z_5$ and $Z_5Z_6$", "Only $X_1\\cdots X_6$", "Both X checks, $X_1\\cdots X_6$ and $X_4\\cdots X_9$", "None"]
    answer: 2
    why: "A Z on any qubit of block 2 flips that block's sign. Both X checks contain block 2, so both read $-1$. Z on any qubit of the block is a valid correction."
  - q: "Why does correcting X, Y and Z on each qubit correct every possible error on one qubit?"
    options: ["Because any operator on one qubit is a combination of I, X, Y and Z, and measuring the syndrome collapses the combination to one of them", "Because noise is always small", "Because the code has nine qubits", "Because every error is one of these three"]
    answer: 0
    why: "Write the error as $e_0 I + e_1 X + e_2 Y + e_3 Z$. The four terms produce different syndromes, so the measurement selects one, with probability set by its coefficient, and the table fixes it."
  - q: "In Shor's code, Z on qubit 1 and Z on qubit 2 have the same syndrome. Is that a problem?"
    options: ["Yes: the decoder cannot tell which happened", "Yes, unless both are corrected", "No: they differ by $Z_1Z_2$, a check that acts as nothing on encoded states, so either correction works", "No, because Z errors never happen"]
    answer: 2
    why: "Applying $Z_1$ after an error $Z_2$ leaves $Z_1Z_2$, which every encoded state is a $+1$ eigenstate of. The code is degenerate: different errors with the same effect on the code need not be told apart."
  - q: "What is the distance of Shor's code?"
    options: ["1", "2", "9", "3"]
    answer: 3
    why: "The lightest operators that change the encoded qubit without lighting a check have weight 3, for example $Z_1Z_4Z_7$ or $X_1X_2X_3$. A code of distance 3 corrects any error on one qubit."
---

In October 1995 *Physical Review A* printed a four-page paper by Peter Shor of AT&T Bell Laboratories, the year after his factoring algorithm had made quantum computers worth building. Its title was modest, "Scheme for reducing decoherence in quantum computer memory", and so was its claim: nine qubits could store one, and any error on any one of the nine could be undone. Earlier that year an analysis in the same journal had concluded that coupling to the environment would cut quantum calculations short. Shor's scheme did not deny the coupling. It showed how to repair its effects.
{: .lead-in }

The code is the two codes of Lesson 4.2 placed one inside the other. Within a year, Andrew Steane had found a seven-qubit code, and two groups had found codes of five qubits, the smallest possible. Shor's code is not the most economical, but its structure is the easiest to see through, and every idea of the general theory appears in it.

## A code inside a code

Start from the phase-flip code, which protects against Z by working in the $\pm$ basis: $\ket{\bar 0} \to \ket{+++}$, $\ket{\bar 1} \to \ket{---}$. Its weakness is X errors. Now encode each of its three qubits in the bit-flip code, which handles X: in the $\pm$ basis, $\ket{\pm} = \frac{1}{\sqrt2}(\ket{0} \pm \ket{1})$ becomes $\frac{1}{\sqrt2}(\ket{000} \pm \ket{111})$.

::: definition Shor's code
The **Shor code** encodes one qubit in nine, grouped in three blocks of three:

$$
\ket{\bar 0} = \tfrac{1}{2\sqrt2}\big(\ket{000} + \ket{111}\big)^{\otimes 3}, \qquad \ket{\bar 1} = \tfrac{1}{2\sqrt2}\big(\ket{000} - \ket{111}\big)^{\otimes 3}.
$$

It is a **concatenated** code: the phase-flip code on the outside, the bit-flip code inside each block.
:::

The encoding circuit follows the same nesting. CNOTs from qubit 1 to qubits 4 and 7 make the outer bit-flip pattern, Hadamards on qubits 1, 4 and 7 turn it into the phase-flip code, and then CNOTs inside each block, from its first qubit to the other two, make the inner bit-flip codes.

## Eight checks

Each block carries the two checks of the bit-flip code. The outer code compares the signs of the blocks, and the sign of a block is read by $X \otimes X \otimes X$ on it: $X^{\otimes 3}$ maps $\ket{000} \pm \ket{111}$ to $\pm(\ket{000} \pm \ket{111})$.

<div class="table-wrap" markdown="1">

| Check | Asks | Catches |
|---|---|---|
| $Z_1Z_2$, $Z_2Z_3$ | do the qubits of block 1 agree? | an X in block 1 |
| $Z_4Z_5$, $Z_5Z_6$ | the same for block 2 | an X in block 2 |
| $Z_7Z_8$, $Z_8Z_9$ | the same for block 3 | an X in block 3 |
| $X_1X_2X_3X_4X_5X_6$ | do blocks 1 and 2 have the same sign? | a Z in block 1 or 2 |
| $X_4X_5X_6X_7X_8X_9$ | do blocks 2 and 3 have the same sign? | a Z in block 2 or 3 |

</div>

An X on qubit 5 lights $Z_4Z_5$ and $Z_5Z_6$ and nothing else. A Z on qubit 5 flips the sign of block 2, which lights both X checks. Since $Y = iXZ$, a Y on qubit 5 lights all four, and the correction is X and Z together. Every single-qubit error has a syndrome that names its block, and for X errors its qubit.

<figure class="wg-fig">
<div class="wg" data-widget="codes" data-codes="shor9,bit3,phase3" data-code="shor9" data-noise="dep"><p class="wg-alt">Interactive panel with Shor's nine qubits in three blocks and its eight checks. Click qubits to add X, Z or Y errors, then Correct. The chart compares the code's failure rate with one bare qubit when every qubit suffers X, Y or Z errors.</p></div>
<figcaption><b>Try it.</b> Put a Z on qubit 4, then on qubit 5, then on qubit 6: the same two checks light each time, and the correction works for all three. Put a Y anywhere and watch four checks light. Then put X on two qubits of one block and press Correct: the panel reports a logical error. Finally read the chart: below about 10% per qubit the code beats a bare qubit.</figcaption>
</figure>

## Fixing X and Z fixes everything

Shor's code corrects nine qubits' worth of X, Y and Z errors, 27 errors in all. The claim was stronger: any error on one qubit, including a small rotation about a tilted axis, or the gradual decay of Lesson 3.4.

The key is that the four Pauli matrices span all $2 \times 2$ matrices. Any operator $E$ on qubit $k$ can be written

$$
E = e_0 I + e_1 X_k + e_2 Y_k + e_3 Z_k .
$$

Applied to an encoded state, it gives a superposition of four terms, and in Shor's code those terms have four different syndromes. Measuring the syndrome picks one term, with probability proportional to $\abs{e_i}^2$, and the table corrects that one.

::: result Correcting a basis of errors corrects their combinations
If a code corrects each of the errors $E_1, \ldots, E_m$, it corrects every linear combination of them. In particular, a code that corrects X, Y and Z on each qubit corrects every operator that acts on a single qubit, and with it every noise process that acts on one qubit at a time.
:::

This is how the second objection of Lesson 4.1, that quantum errors form a continuum, falls away. The decoder never has to know the angle of a rotation. The syndrome measurement turns the continuum into a finite list of cases.

::: pitfall "The code fixes small errors approximately"
It fixes them exactly. A rotation by a small angle becomes, after syndrome measurement, either no error, with probability close to 1, or a full Pauli error that the table removes. What the code cannot fix is two errors in the wrong places, and small rotations make those rare: their chance scales as the angle to the fourth power.
:::

## Degeneracy

A Z on qubit 1, on qubit 2 or on qubit 3 flips the sign of block 1 in the same way, and all three give the same syndrome. A classical decoder faced with three errors sharing a syndrome would have to guess. Here the guess does not matter. If the error was $Z_2$ and the decoder applies $Z_1$, what remains is $Z_1Z_2$, a check. Every encoded state is a $+1$ eigenstate of it, so it acts as nothing.

::: definition Degenerate code
A code is **degenerate** when distinct errors it corrects act identically on every encoded state, that is, when they differ by an operator that fixes the code space. A degenerate code need not tell such errors apart.
:::

Degeneracy has no classical counterpart, because distinct bit flips never act identically on a codeword. It is one reason quantum codes can sometimes do better than counting arguments based on classical codes would suggest.

## Distance and failure rate

The code fails when the errors and the correction together form an operator that commutes with every check but changes the encoded qubit, a **logical operator**. The lightest such operators in Shor's code have weight 3. One Z in each block, such as $Z_1Z_4Z_7$, flips the sign of every block and turns $\ket{\bar 0}$ into $\ket{\bar 1}$: a logical X. And $X_1X_2X_3$ multiplies $\ket{\bar 1}$ by $-1$ and leaves $\ket{\bar 0}$ alone: a logical Z.

::: definition Distance
The **distance** of a code is the smallest weight of a logical operator. A code of distance $d$ corrects any error on up to $\lfloor (d-1)/2 \rfloor$ qubits. Shor's code has distance 3, written $[[9, 1, 3]]$: nine physical qubits, one logical qubit, distance 3.
:::

Suppose every qubit independently suffers X, Y or Z, each with probability $p/3$. One error is always corrected. Of the 324 possible pairs of errors on two different qubits, the widget's lookup table fails on 117: two X errors in the same block, for example, make the table apply the third X and complete $X_1X_2X_3$. To leading order the code fails with probability $117\,(p/3)^2 = 13p^2$, about 0.13% at $p = 1\%$, eight times better than a bare qubit. It wins whenever $p$ is below about 10%.

That figure assumes perfect checks and perfect corrections, a model called **code capacity**. Real checks are built from gates that fail too, and Lesson 4.10 shows how to keep their faults from spreading.

::: example Two X errors in one block
After $X_1X_2$, block 1 is in the span of $\ket{110}$ and $\ket{001}$, so $Z_1Z_2 = +1$ and $Z_2Z_3 = -1$, the syndrome of an X on qubit 3. The table applies $X_3$, leaving $X_1X_2X_3$ in total. That operator flips the sign of $\ket{\bar 1}$: a logical Z error. Two X errors in different blocks, by contrast, are corrected block by block.
:::

::: lab Where this shows up
Shor's three-by-three structure lives on in the Bacon–Shor code, which keeps nine data qubits in a grid but gathers its syndrome from measurements on pairs of neighbouring qubits. In 2021 Laird Egan and colleagues ran a Bacon–Shor logical qubit on 13 trapped-ion qubits and reported fault-tolerant preparation, measurement, rotations and check measurements. After error correction, the logical qubit had an average preparation and measurement error of 0.6% and a Clifford gate error of 0.3%.

The general lesson of Shor's code is concatenation: a code whose qubits are themselves encoded. Repeating that construction level after level is how the threshold theorem of Lesson 4.9 was first proved.
:::

## Summary

- Shor's code nests the bit-flip code inside the phase-flip code: $\ket{\bar 0}, \ket{\bar 1} = \frac{1}{2\sqrt2}(\ket{000} \pm \ket{111})^{\otimes 3}$.
- Six Z checks locate X errors within each block, and two six-qubit X checks locate the block whose sign a Z error flipped. A Y lights both kinds.
- Any operator on one qubit is a combination of I, X, Y and Z, and the syndrome measurement selects one term, so correcting those four corrects every single-qubit error.
- The code is degenerate: Z errors on qubits of the same block differ by a check and need not be told apart.
- It is a $[[9, 1, 3]]$ code. Under independent noise with perfect checks it fails with probability about $13p^2$, better than a bare qubit below about 10%.

## Exercises

::: exercise 1 · Warm-up
Check that $\ket{\bar 0}$ and $\ket{\bar 1}$ are both $+1$ eigenstates of $X_1X_2X_3X_4X_5X_6$, and that $X_1X_2X_3$ alone gives $+1$ on $\ket{\bar 0}$ and $-1$ on $\ket{\bar 1}$.

::: solution
$X^{\otimes 3}$ swaps $\ket{000}$ and $\ket{111}$, so it fixes $\ket{000} + \ket{111}$ and multiplies $\ket{000} - \ket{111}$ by $-1$. On $\ket{\bar 0}$ both blocks give $+1$, product $+1$. On $\ket{\bar 1}$ both give $-1$, product $+1$. $X_1X_2X_3$ alone touches one block: $+1$ on $\ket{\bar 0}$ and $-1$ on $\ket{\bar 1}$, which makes it a logical Z.
:::
:::

::: exercise 2 · Warm-up
Give the full syndrome, all eight checks, for an X on qubit 5 and for an X on qubit 9.

::: solution
$X_5$: $Z_4Z_5 = -1$ and $Z_5Z_6 = -1$; the other six are $+1$, since X commutes with the X checks. $X_9$: only $Z_8Z_9 = -1$, the one check of block 3 that contains qubit 9.
:::
:::

::: exercise 3 · Core
Find the syndrome of $Z_8$, and show that $Z_7$ and $Z_9$ give the same one. Show that applying $Z_7$ to correct an actual $Z_8$ leaves the encoded state unchanged.

::: solution
A Z on any qubit of block 3 flips that block's sign. $X_1\cdots X_6$ does not touch block 3 and stays $+1$; $X_4\cdots X_9$ contains it and reads $-1$. The Z checks all commute with Z, so they stay $+1$. After the correction the net operator is $Z_7Z_8$, which acts on $\ket{000} \pm \ket{111}$ as the identity, since both basis states have an even number of ones among qubits 7 and 8.
:::
:::

::: exercise 4 · Core
A Y error hits qubit 2. Give its syndrome and the correction. Why is it enough to apply X and Z separately?

::: solution
$Y_2 = iX_2Z_2$. Its X part lights $Z_1Z_2$ and $Z_2Z_3$; its Z part flips block 1 and lights $X_1\cdots X_6$. The correction is $X_2$ and a Z on any qubit of block 1. Since $Y_2$ equals $X_2Z_2$ up to the phase $i$, undoing the X part and the Z part undoes the Y, and a global phase has no effect.
:::
:::

::: exercise 5 · Core
An error $E = e_0 I + e_1 X_1 + e_2 Y_1 + e_3 Z_1$ hits an encoded state $\ket{\bar\psi}$, with $\sum \abs{e_i}^2 = 1$. Give the probability of each syndrome outcome and the state after each. Why are the four branches orthogonal?

::: solution
The four terms $\ket{\bar\psi}$, $X_1\ket{\bar\psi}$, $Y_1\ket{\bar\psi}$ and $Z_1\ket{\bar\psi}$ have four different syndromes, so they lie in eigenspaces of the checks with different eigenvalues, which are orthogonal. Measuring the checks gives each syndrome with probability $\abs{e_i}^2$ and leaves the matching term, normalized. The table then applies nothing, $X_1$, $X_1$ together with a Z on block 1, or a Z on block 1, and every branch ends in $\ket{\bar\psi}$.
:::
:::

::: exercise 6 · Challenge
Show that no operator of weight 1 or 2 is a logical operator of Shor's code, and find all logical operators of weight 3 made only of Z.

::: solution
An operator made of Z's commutes with the Z checks, and commutes with an X check exactly when it has an even number of Z's on that check's six qubits. Let $a_1, a_2, a_3$ be the numbers of Z's in blocks 1, 2 and 3. It commutes with both X checks when $a_1 + a_2$ and $a_2 + a_3$ are even, so the three counts have equal parity. If all are even, each block carries an even number of Z's, which acts trivially on $\ket{000} \pm \ket{111}$: not logical. If all are odd, the operator flips every block's sign: logical. So a Z-type logical needs at least one Z per block, weight 3, and the weight-3 ones are exactly $Z_iZ_jZ_k$ with one qubit from each block, $3^3 = 27$ of them. An operator with any X or Y must commute with the Z checks of each block, so in each block its X part sits on none or all three of the qubits: weight at least 3 again. So no logical operator has weight 1 or 2.
:::
:::

::: exercise 7 · Challenge
Concatenate Shor's code with itself: each of the nine qubits is itself a Shor code, and so on for $k$ levels. Assume each level maps an error rate $p$ to $13p^2$, with perfect checks. Starting at $p = 10^{-3}$, how many levels reach $10^{-15}$, and how many physical qubits does one logical qubit then use? Below what $p$ does concatenation help at all?

::: solution
Level 1: $13 \times 10^{-6} = 1.3 \times 10^{-5}$. Level 2: $13 \times (1.3 \times 10^{-5})^2 \approx 2.2 \times 10^{-9}$. Level 3: $13 \times (2.2 \times 10^{-9})^2 \approx 6.3 \times 10^{-17}$. Three levels suffice, using $9^3 = 729$ qubits. Each level helps when $13p^2 < p$, that is $p < 1/13 \approx 7.7\%$, and below that the error falls doubly exponentially in the number of levels. This is the threshold argument of Lesson 4.9 in its simplest form.
:::
:::
