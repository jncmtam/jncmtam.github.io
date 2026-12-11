---
id: E10
title: Fault-tolerant gates
slug: fault-tolerant-gates
headline: ["One fault must stay one error.", "Every gadget is built around that rule."]
dek: "A code that corrects one error is no use if a single faulty gate can create two. In 1996 Peter Shor showed how to compute on encoded qubits without letting faults multiply, and every fault-tolerant scheme since follows the same rule. This lesson follows errors as they spread through CNOT gates, defines what makes a gadget fault-tolerant, explains why transversal gates are the easy case and why no code has enough of them, and shows how checks are measured without spreading errors: cat states, encoded helpers and flag qubits."
keywords: ["fault tolerance", "fault-tolerant gadget", "error propagation", "transversal gate", "Eastin-Knill theorem", "hook error", "flag qubit", "Shor syndrome extraction", "cat state", "Steane syndrome extraction", "Knill error correction", "code switching", "Reed-Muller code"]
level: L3
minutes: 45
date: 2026-12-08
before: "Lesson 4.5 for the Steane code and its transversal gates, and Lesson 4.6 for how Pauli errors move through Clifford gates."
prereqs: [E05, E06]
objectives:
  - Follow X and Z errors through a circuit of CNOT gates, and say when one fault becomes several errors in a block
  - State what makes a gadget fault-tolerant, and explain why transversal gates satisfy it
  - State the Eastin–Knill theorem and explain why it forces a non-transversal ingredient for universal computation
  - Explain hook errors in check measurement and how cat states, encoded helpers and flag qubits prevent them
posts: [gpu-in-the-loop]
reading:
  - ref: shor-1996
    where: "The introduction and the section on syndrome measurement"
    why: "The first fault-tolerant constructions: syndrome measurement with verified cat states, and encoded gates that do not spread errors."
  - ref: gottesman-2009
    where: "The sections on fault-tolerant gadgets and the threshold"
    why: "A clear account of fault-tolerant gadgets, error propagation and the threshold argument built on them."
  - ref: eastin-knill-2009
    where: "The paper"
    why: "A short proof that no code detecting single-qubit errors has a universal set of transversal gates."
  - ref: chao-reichardt-2018
    where: "The abstract and Figure 1"
    why: "Flag qubits: catching the dangerous faults in check measurement with one or two extra qubits."
  - ref: nielsen-chuang
    where: "Section 10.6"
    why: "Fault-tolerant operations on the Steane code, worked through gate by gate."
quiz:
  - q: "An X error sits on the control qubit before a CNOT. What is there after the gate?"
    options: ["X on the target only", "X on the control only", "X on both control and target", "Z on the target"]
    answer: 2
    why: "A CNOT copies X from control to target and Z from target to control. One error before the gate becomes two after it."
  - q: "What property makes a transversal gate fault-tolerant?"
    options: ["It uses no two-qubit gates", "It is always a Clifford gate", "It has no measurements", "Each physical gate touches at most one qubit of each block, so one fault leaves at most one error per block"]
    answer: 3
    why: "Errors can still spread from one block to another, but never to a second qubit of the same block, and a distance-3 code corrects one error per block."
  - q: "What does the Eastin–Knill theorem say?"
    options: ["No code has any transversal gates", "No code that detects every single-qubit error has a universal set of transversal logical gates", "Transversal gates are never fault-tolerant", "Only CSS codes have transversal gates"]
    answer: 1
    why: "Some essential gate, for many codes the T gate, has to be done another way, such as with magic states."
  - q: "A weight-4 X check is measured with one helper qubit and four CNOTs. An X fault hits the helper after the second CNOT. What does it leave on the data?"
    options: ["Nothing", "X errors on two data qubits, which even after multiplying by the check have weight 2", "One X error", "X errors on all four data qubits, which is harmless"]
    answer: 1
    why: "The fault spreads to the two data qubits still to be touched. Multiplying by the check gives X on the other two instead, still weight 2: a hook error."
  - q: "What does a flag qubit do?"
    options: ["It corrects errors on the data directly", "It replaces the helper qubit", "It detects the faults on the helper that could spread into a dangerous error, so the decoder can treat that round specially", "It measures the logical qubit"]
    answer: 2
    why: "Two extra CNOTs connect the helper to the flag around the middle of the circuit. A fault there flips the flag, announcing a possible hook error."
---

In May 1996 Peter Shor posted a paper that took on a problem the first quantum codes had set aside. Those codes assumed that encoding, checking and correcting were perfect, and that only stored qubits suffered errors. In a real machine every one of those operations is made of faulty gates, and a fault in a correcting circuit can make things worse than doing nothing. Shor's paper, "Fault-tolerant quantum computation", gave circuits for measuring checks and applying gates on encoded qubits in which no single fault could do damage that the code could not repair.
{: .lead-in }

One of his devices was to measure a check through a **cat state**, an entangled state of several helper qubits, each touching only one data qubit, and to test the cat state before using it. The details have been refined many times since, but the principle has not changed. This lesson is about that principle and the ways of meeting it.

## Errors spread through gates

Lesson 4.6 gave the rule for how Pauli errors move through a CNOT:

$$
X \otimes I \;\mapsto\; X \otimes X, \qquad I \otimes Z \;\mapsto\; Z \otimes Z ,
$$

with the control written first. An X on the control is copied to the target, and a Z on the target is copied back to the control. Z on the control and X on the target pass through unchanged.

So a circuit of CNOTs can turn one fault into many errors. Inside a code block this is fatal: a distance-3 code corrects one error per block, and a single fault that becomes two errors in the same block can be corrected the wrong way. The widget below shows four circuits. In the one labelled *Inside one block*, an X fault on the first qubit before the first gate reaches all four qubits.

## What makes a gadget fault-tolerant

A **gadget** is a circuit that implements one encoded operation: a logical gate, a preparation, a measurement, or a round of error correction.

::: definition Fault-tolerant gadget
For a code that corrects $t$ errors, a gadget is **fault-tolerant** if any $s \leq t$ faults inside it leave at most $s$ errors in each output block, in addition to errors carried in from its inputs. For a distance-3 code: one fault leaves at most one error per block.
:::

A fault here means any departure from the ideal: a wrong gate, a wrong preparation, a wrong measurement outcome, or an error on an idle qubit. If every gadget in a computation has this property, an encoded computation fails only when two faults fall close together, with probability of order $p^2$. That is the starting point of the threshold argument in Lesson 4.9.

## Transversal gates

Lesson 4.5 defined a **transversal** gate as one built from gates that each act on a single qubit of a block, or on matching qubits of different blocks. A transversal CNOT between two blocks applies a CNOT from the $j$-th qubit of the first block to the $j$-th qubit of the second, for each $j$. A fault in one of those CNOTs can put errors on qubit $j$ of both blocks, but never on a second qubit of the same block.

::: result Transversal gates are fault-tolerant
In a transversal gate, a single fault leaves at most one error in each block. Errors may move from one block to another, but each block still has at most one, which the next round of correction removes.
:::

On the Steane code, H, S and CNOT are all transversal, which gives the whole Clifford group. On the surface code, a transversal CNOT between two patches laid over each other works, and a transversal H swaps the roles of X and Z checks, leaving a patch turned by 90 degrees that must be moved back into place.

<figure class="wg-fig">
<div class="wg" data-widget="spread" data-start="check"><p class="wg-alt">Interactive circuits of CNOT gates. Clicking a wire between two gates places an X, Y or Z fault there; a highlighted trail shows where it spreads, and the panel reports how many errors are left in each block and which measurements flip. Four circuits are offered: a transversal CNOT between two blocks, CNOTs inside one block, a weight-4 check measured with one helper qubit, and the same check with a flag qubit. A button tries every single fault in turn.</p></div>
<figcaption><b>Try it.</b> The widget opens on the hook error: an X fault on the helper after its second CNOT. Press <i>Try every single fault</i> on each of the four circuits. On the transversal CNOT, no fault leaves two errors in a block. Inside one block, many do. On the check, exactly two faults do, and with the flag qubit the same faults remain but now the flag announces them.</figcaption>
</figure>

## No code has enough transversal gates

If every logical gate could be done transversally, fault tolerance would be simple. It cannot.

::: result Eastin–Knill theorem
No quantum code that can detect every error on a single qubit has a universal set of transversal logical gates.
:::

Bryan Eastin and Emanuel Knill published the proof in 2009. The idea is short. A universal set of gates generates logical unitaries arbitrarily close to the identity. If they were transversal, there would be a continuous family of them, generated by a sum of terms each acting on a single physical qubit. Such a term moves the encoded state within the code space, so it is a logical operator acting on one qubit. But a code that detects every single-qubit error has no logical operator on a single qubit: any operator on one qubit is either detected or acts trivially. So the transversal gates form a finite group, and a finite group cannot be universal.

Codes differ in which gates they make transversal. The Steane code has the Cliffords and lacks T. The 15-qubit quantum Reed–Muller code has a transversal T and lacks a transversal H. Neither breaks the theorem. Several routes lead around it.

- **Magic states.** Prepare a special state, check it, and consume it with Clifford gates and a measurement, as Lesson 1.11 did for T. The gadget is fault-tolerant if the state is good enough. Lesson 4.11 covers how good states are made.
- **Code switching.** Move the logical qubit from a code with transversal Cliffords to one with a transversal T and back. The switch itself is a fault-tolerant but non-transversal procedure.
- **Other constructions** use measurements and gauge choices to achieve gates that no single code makes transversal.

::: pitfall "A transversal gate cannot spread errors"
It spreads errors between blocks. An X error on the control block of a transversal CNOT is copied to the target block. What it never does is put two errors into one block. That is why each transversal gate is followed by error correction on every block it touched.
:::

## Measuring checks without spreading errors

Measuring a stabilizer is itself a gadget, and the simplest circuit for it is not fault-tolerant. To measure the check $XXXX$, prepare a helper qubit in $\ket{+}$, apply CNOTs from it to the four data qubits, and measure it in the X basis. An X fault on the helper partway through is copied onto every data qubit the helper has yet to touch.

::: definition Hook error
A **hook error** is an error on several data qubits caused by one fault on the helper qubit of a check measurement. For a weight-4 check, an X fault after the second CNOT leaves X on two data qubits, and multiplying by the check gives X on the other two: either way, weight 2.
:::

Three classic remedies, and one newer one:

- **Shor's method** replaces the single helper by a cat state, $\frac{1}{\sqrt2}(\ket{0000} + \ket{1111})$, so that each helper qubit touches only one data qubit. The cat state is checked before use, since a fault while preparing it could still correlate errors.
- **Steane's method** prepares a whole encoded block in a known state, couples it to the data block with a transversal CNOT, and measures every qubit of the helper block. Classical decoding of the outcome gives all the X or all the Z checks at once.
- **Knill's method** teleports the data into a fresh encoded block, reading off the syndrome from the teleportation measurements.
- **Flag qubits**, described by Rui Chao and Ben Reichardt in a paper published in 2018, keep the single helper and add one more qubit that watches it. Two CNOTs from the helper to the flag bracket the middle of the circuit. A fault on the helper between them, exactly where a hook error can start, flips the flag, and the decoder then knows to treat that round differently. They showed that the five-qubit code can be protected with only two extra qubits, seven in all.

The surface code uses a single helper per check with no flag, and copes with hook errors by geometry. The order of the four CNOTs is chosen so that every hook error lies across the direction of the logical operator it could help to build. It then never shortens the path a logical error must take, and the code keeps its full distance.

::: pitfall "Measuring each check once per round is enough"
A measurement can give the wrong answer, and a wrong answer looks just like a data error. Fault-tolerant schemes repeat the check measurements, about $d$ rounds for a code of distance $d$ or continuously in a memory, and decode the history, as Lesson 4.8 described.
:::

::: lab Where this shows up
In the experiment published in December 2023, a team led from Harvard and working with QuEra moved whole blocks of neutral atoms over one another so that each atom of one logical qubit met its partner in another, and applied transversal CNOT gates between surface codes. Moving atoms makes transversal gates between blocks natural; on a fixed chip with neighbour-only wiring, the patches cannot overlap and the surface code relies on lattice surgery, the subject of Lesson 4.12.

In the [GPU-in-the-loop](/posts/gpu-in-the-loop/) experiment on Quantinuum's Helios, each of the logical Toffoli gate's seven T steps consumed a magic state prepared in the Steane code. The T gates could not come from a transversal gate on that code, and the Eastin–Knill theorem says no other code would have offered all the needed gates transversally either.
:::

## Summary

- A CNOT copies X forward and Z backward, so a circuit can turn one fault into several errors. Inside a block, that defeats the code.
- A gadget is fault-tolerant if $s$ faults leave at most $s$ errors per block, for $s$ up to the number the code corrects.
- Transversal gates are fault-tolerant: each physical gate touches one qubit per block. The Steane code has transversal Cliffords; the 15-qubit Reed–Muller code has a transversal T.
- The Eastin–Knill theorem rules out a universal transversal gate set for any code that detects single-qubit errors. Magic states and code switching supply the missing gate.
- A single helper measuring a weight-4 check can cause hook errors of weight 2. Cat states, encoded helpers, teleportation, flag qubits, or a careful gate order in the surface code prevent the damage.

## Exercises

::: exercise 1 · Warm-up
A CNOT from qubit 1 to qubit 2 is followed by a CNOT from qubit 2 to qubit 3. Push each of these errors, placed before both gates, through the circuit: $X_1$, $X_2$, $Z_3$, $Z_1$.

::: solution
$X_1 \to X_1X_2 \to X_1X_2X_3$. $X_2 \to X_2$ (target of the first) $\to X_2X_3$. $Z_3$: unchanged by the first gate, then the second copies it back to qubit 2: $Z_2Z_3$. $Z_1$: Z on a control passes through, and qubit 1 is not a target of the second gate: $Z_1$.
:::
:::

::: exercise 2 · Warm-up
A two-qubit gate between qubits 1 and 2 of the same Steane block fails and leaves the error $X_1X_2$. Why is this worse than the same failure in a transversal CNOT between two blocks?

::: solution
$X_1X_2$ is two errors in one block, and the Steane code corrects only one; the decoder sees the syndrome of a single error on some third qubit and its correction completes a logical X. In a transversal CNOT the gate joins qubit $j$ of one block to qubit $j$ of another, so the same failure puts one error in each block, and both are corrected.
:::
:::

::: exercise 3 · Core
In the one-helper measurement of $X_1X_2X_3X_4$, with CNOTs to data qubits 1, 2, 3, 4 in that order, list the effect on the data of an X fault on the helper before the first CNOT, after the first, after the second, after the third, and after the fourth. Which are harmful for a distance-3 code?

::: solution
Before the first: $X_1X_2X_3X_4$, the check itself, harmless. After the first: $X_2X_3X_4$, equal to $X_1$ times the check, weight 1. After the second: $X_3X_4$, equal to $X_1X_2$ times the check, weight 2. After the third: $X_4$, weight 1. After the fourth: nothing on the data. Only the fault after the second CNOT is harmful. The widget's *Try every single fault* finds it, together with the Y fault at the same place.
:::
:::

::: exercise 4 · Core
Show that a transversal CNOT between two Steane blocks acts as a logical CNOT, by checking where it sends $\bar X \otimes \bar I$, $\bar I \otimes \bar X$, $\bar Z \otimes \bar I$ and $\bar I \otimes \bar Z$, with $\bar X = X^{\otimes 7}$ and $\bar Z = Z^{\otimes 7}$. Why do the stabilizers stay stabilizers?

::: solution
Qubit by qubit, $X \otimes I \mapsto X \otimes X$, so $\bar X \otimes \bar I \mapsto \bar X \otimes \bar X$. $I \otimes X$ is unchanged, so $\bar I \otimes \bar X \mapsto \bar I \otimes \bar X$. $Z \otimes I$ is unchanged, and $I \otimes Z \mapsto Z \otimes Z$, so $\bar I \otimes \bar Z \mapsto \bar Z \otimes \bar Z$. These are the rules of a logical CNOT. An X-type check $g$ on the first block maps to $g \otimes g$, a product of a check on each block, and a Z-type check on the second block maps to the same check on both. Because both blocks use the same code, every check goes to a product of checks. The same argument works for any CSS code.
:::
:::

::: exercise 5 · Core
In the flag circuit of the widget, the flag CNOTs come after the first data CNOT and before the last. Explain why an X fault on the helper before the first flag CNOT, or after the second, leaves the flag quiet, and why such faults are harmless anyway.

::: solution
An X fault before both flag CNOTs is copied to the flag twice, and two X's cancel; a fault after both is not copied at all. So the flag fires only for faults between the two flag CNOTs. A fault before the first flag CNOT is also before at least three of the data CNOTs, leaving X on three or four data qubits, which is weight 1 or 0 after multiplying by the check. A fault after the second flag CNOT has at most one data CNOT left, weight at most 1. Only the middle window can produce weight 2, and that is the window the flag watches.
:::
:::

::: exercise 6 · Challenge
Lesson 4.5 showed with weights that transversal S on the Steane code acts as $S^\dagger$. Show it again with operators: compute where $S^{\otimes 7}$ sends $\bar X = X^{\otimes 7}$, using $SXS^\dagger = Y$ and $Y = iXZ$, and compare with $S^\dagger \bar X S = -\bar Y$ where $\bar Y = i\bar X\bar Z$.

::: solution
$S^{\otimes 7} X^{\otimes 7} (S^\dagger)^{\otimes 7} = Y^{\otimes 7} = (iXZ)^{\otimes 7} = i^7\, X^{\otimes 7} Z^{\otimes 7} = -i\,\bar X \bar Z = -\bar Y$. A logical S would send $\bar X$ to $+\bar Y$; the logical $S^\dagger$ sends it to $-\bar Y$. Since $\bar Z$ is unchanged, the transversal gate acts as $S^\dagger$. The factor $i^7$ comes from the block length 7, which is $3 \bmod 4$, the same fact that made the weights of $\ket{\bar 1}$ equal 3 or 7.
:::
:::

::: exercise 7 · Challenge
The Steane code has transversal H but not T, and the 15-qubit Reed–Muller code has transversal T but not H. A scheme moves a logical qubit back and forth between the two codes. Does this contradict the Eastin–Knill theorem? What does the scheme pay instead?

::: solution
No. The theorem is about the transversal gates of one code. Moving between codes is a separate procedure, which measures checks of the target code and applies corrections; it is fault-tolerant if designed carefully but not transversal. The cost is that procedure: extra qubits for the larger code, rounds of check measurements and decoding at each switch, and the time this takes. Magic states pay a different price, in distillation. Which is cheaper depends on the hardware and the codes.
:::
:::
