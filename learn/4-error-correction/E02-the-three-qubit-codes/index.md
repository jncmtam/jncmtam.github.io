---
id: E02
title: The three-qubit codes
slug: the-three-qubit-codes
headline: ["Ask whether two qubits agree.", "Never ask what they are."]
dek: "In September 1998 a team of eight physicists reported the first experiment in quantum error correction: three nuclear spins in a liquid, protected against phase errors by a three-qubit code. This lesson builds that code and its twin for bit flips in full: the encoding circuit, the helper qubits that measure the syndrome without reading the data, the correction table, and the reason a small, continuous error turns into either no error or a whole one."
keywords: ["bit-flip code", "phase-flip code", "three-qubit code", "syndrome", "parity check", "ancilla", "syndrome measurement", "discretization of errors", "logical qubit", "Hadamard basis", "code space"]
level: L2
minutes: 45
date: 2026-12-08
before: "Lesson 4.1 for the repetition code and the idea of measuring parities, and Lesson 1.5 for CNOT."
prereqs: [E01]
objectives:
  - Encode a qubit into the bit-flip code and the phase-flip code, and write the logical states of each
  - Build the circuit that measures a parity such as $Z_1 Z_2$ with a helper qubit, and show that it leaves the encoded superposition intact
  - Read the syndrome table of each code and compute its logical error rate under independent flips
  - Show that measuring the syndrome turns a small rotation into either no error or a full Pauli error
posts: []
reading:
  - ref: nielsen-chuang
    where: "Sections 10.1.1 and 10.1.2"
    why: "The three-qubit bit-flip and phase-flip codes, with the syndrome described as measuring $Z_1Z_2$ and $Z_2Z_3$."
  - ref: preskill-ch7
    where: "The sections on the three-qubit code"
    why: "The same codes with a careful account of what the syndrome measurement does to the state."
  - ref: gottesman-2009
    where: "The early sections"
    why: "A free introduction that starts from the bit-flip code and leads to stabilizer codes."
  - ref: cory-1998
    where: "The paper"
    why: "The first experiment in quantum error correction: the three-qubit phase-flip code on nuclear spins."
  - ref: google-2021
    where: "Figure 1"
    why: "Data qubits and measure qubits in a line, checking neighbouring parities round after round."
quiz:
  - q: "In the bit-flip code, the check $Z_1Z_2$ reads $-1$ and $Z_2Z_3$ reads $-1$. Which correction is applied?"
    options: ["X on qubit 2", "X on qubit 1", "X on qubit 3", "None"]
    answer: 0
    why: "Qubit 2 is the one that disagrees with both neighbours, so both checks that contain it light up. A flip on qubit 1 lights only $Z_1Z_2$, and one on qubit 3 only $Z_2Z_3$."
  - q: "Why does measuring $Z_1 Z_2$ on $\\alpha\\ket{000} + \\beta\\ket{111}$, or on that state after a single flip, leave $\\alpha$ and $\\beta$ untouched?"
    options: ["Because the measurement is done very gently", "Because $Z_1Z_2$ commutes with every operator", "Because both terms of the state give the same value of $Z_1Z_2$, so the outcome carries no information about $\\alpha$ and $\\beta$", "Because the helper qubit is discarded"]
    answer: 2
    why: "The state is an eigenstate of $Z_1Z_2$. Measuring it returns the eigenvalue with certainty and leaves the state as it was."
  - q: "Noise applies $\\cos\\theta\\, I - i\\sin\\theta\\, X_1$ to an encoded state. What does the syndrome measurement leave?"
    options: ["With probability $\\cos^2\\theta$ the original state, with probability $\\sin^2\\theta$ the state with a full X on qubit 1, which the table corrects", "A state rotated by $\\theta$, which cannot be corrected", "Always the original state", "A mixed state that no correction can purify"]
    answer: 0
    why: "The two parts of the state have different syndromes, so the measurement picks one of them. Both outcomes lead back to the encoded state."
  - q: "What are the two logical basis states of the phase-flip code?"
    options: ["$\\ket{000}$ and $\\ket{111}$", "$\\ket{0+0}$ and $\\ket{1-1}$", "$\\ket{+++}$ and $\\ket{---}$", "$\\ket{+00}$ and $\\ket{-11}$"]
    answer: 2
    why: "In the Hadamard basis a phase flip acts as a bit flip, so the phase-flip code is the bit-flip code with H applied to every qubit."
  - q: "Which single-qubit error goes unnoticed by the phase-flip code and damages the encoded qubit?"
    options: ["X on any qubit", "Z on any qubit", "No single error: the code corrects all of them", "Only Y on qubit 2"]
    answer: 0
    why: "X leaves $\\ket{+}$ alone and multiplies $\\ket{-}$ by $-1$, so it changes $\\alpha\\ket{+++} + \\beta\\ket{---}$ into $\\alpha\\ket{+++} - \\beta\\ket{---}$ without lighting either check. Each code covers one kind of flip only."
---

In September 1998, *Physical Review Letters* printed the first experiment in quantum error correction. David Cory and seven colleagues, among them Emanuel Knill, Raymond Laflamme and Wojciech Zurek, used three nuclear spins in each molecule of a liquid as qubits, steered by the radio pulses of nuclear magnetic resonance. They encoded one spin's state across all three with the three-qubit code for phase errors, exposed it to phase errors, decoded it, and confirmed the stabilization the code predicts.
{: .lead-in }

They were also candid about the limits. Nuclear spins in a liquid are only slightly polarized, so the qubits start in highly mixed states, and the authors noted that a net improvement would require very high polarization. The code worked; the machine around it was too noisy to profit. That pattern, a code doing its job inside hardware not yet good enough to benefit, recurs through this part of the course.

This lesson builds the code they used and its twin for bit flips. Each one protects a single qubit against a single kind of error, and each one shows in miniature everything the larger codes of later lessons do.

## The bit-flip code

Two CNOTs from the first qubit to two fresh qubits encode a qubit:

$$
\alpha\ket{0} + \beta\ket{1} \;\mapsto\; \alpha\ket{000} + \beta\ket{111} = \alpha\ket{\bar 0} + \beta\ket{\bar 1}.
$$

::: definition Logical states and code space
The **logical states** of the bit-flip code are $\ket{\bar 0} = \ket{000}$ and $\ket{\bar 1} = \ket{111}$. Every superposition of them is a valid encoded state, and together they form the **code space**, a two-dimensional subspace of the eight-dimensional space of three qubits.
:::

An X error on one qubit moves the state out of the code space into one of three other subspaces: X on qubit 1 sends it into the span of $\ket{100}$ and $\ket{011}$, and so on. The job of the syndrome is to report which of the four subspaces the state is in, without saying where in that subspace it sits.

## Measuring a parity without reading the qubits

The operator $Z_1 Z_2$, a Z on qubit 1 times a Z on qubit 2, has eigenvalue $+1$ on basis states where the first two qubits agree and $-1$ where they differ. On $\ket{010}$, for example, $Z_1 Z_2$ gives $(+1)(-1) = -1$.

::: definition Syndrome of the bit-flip code
The **checks** of the bit-flip code are $Z_1 Z_2$ and $Z_2 Z_3$. Every encoded state is a $+1$ eigenstate of both. After at most one X error the state is still an eigenstate of both, and the pair of eigenvalues is the **syndrome**.
:::

To measure $Z_1 Z_2$, bring in a helper qubit, called an **ancilla**, in $\ket{0}$. Apply a CNOT from qubit 1 to the ancilla and another from qubit 2 to the ancilla. Each basis term adds both bits into the ancilla, so it ends holding their parity $x_1 \oplus x_2$. Then measure the ancilla.

Run this on the encoded state with an X on qubit 2, $\alpha\ket{010} + \beta\ket{101}$:

$$
\big(\alpha\ket{010} + \beta\ket{101}\big)\ket{0} \;\mapsto\; \alpha\ket{010}\ket{0 \oplus 1} + \beta\ket{101}\ket{1 \oplus 0} = \big(\alpha\ket{010} + \beta\ket{101}\big)\ket{1}.
$$

Both terms put the ancilla into the same state, so it factors out. Measuring it gives 1 with certainty and leaves the data exactly as it was, $\alpha$ and $\beta$ included.

::: result Parity checks do not disturb the code
Because the encoded state, with or without a single flip, is an eigenstate of each check, measuring the checks returns definite values and leaves the state unchanged. The syndrome locates the error; it reveals nothing about $\alpha$ and $\beta$.
:::

The correction table follows the four cases of Lesson 4.1:

<div class="table-wrap" markdown="1">

| $Z_1Z_2$ | $Z_2Z_3$ | Most likely error | Correction |
|---|---|---|---|
| $+1$ | $+1$ | none | none |
| $-1$ | $+1$ | X on qubit 1 | $X_1$ |
| $-1$ | $-1$ | X on qubit 2 | $X_2$ |
| $+1$ | $-1$ | X on qubit 3 | $X_3$ |

</div>

With independent X errors of probability $p$, the code fails when two or three qubits flip, with probability $3p^2 - 2p^3$, exactly as for the classical repetition code.

::: pitfall "Measuring Z₁ and Z₂ separately gives the same information"
It gives more, and that is the problem. Measuring $Z_1$ alone on $\alpha\ket{000} + \beta\ket{111}$ returns 0 with probability $\abs{\alpha}^2$ and collapses the state to $\ket{000}$. The product $Z_1 Z_2$ asks only whether the two agree, a question every term answers the same way. The ancilla circuit measures the product without ever learning the factors.
:::

<figure class="wg-fig">
<div class="wg" data-widget="codes" data-codes="bit3,phase3" data-noise="X"><p class="wg-alt">Interactive panel with three qubits. Click a qubit to give it an X, Z or Y error; the checks that clash with the error light up, and Correct applies the table's correction. A chart compares the code's failure rate with one bare qubit under bit flips, phase flips or all three.</p></div>
<figcaption><b>Try it.</b> In the bit-flip code, put an X on each qubit in turn and read the lit checks against the table. Put X on two qubits and press Correct to see the code fail. Then put a Z on any qubit: nothing lights, and the panel reports a logical error. Switch to the phase-flip code and repeat with Z and X swapped.</figcaption>
</figure>

## A small error becomes a whole one, or none

Noise rarely applies a full X. Suppose it turns qubit 1 by a small angle, applying $e^{-i\theta X_1} = \cos\theta\, I - i\sin\theta\, X_1$ to the encoded state $\ket{\bar\psi} = \alpha\ket{000} + \beta\ket{111}$:

$$
\cos\theta\, \ket{\bar\psi} \;-\; i \sin\theta\, X_1 \ket{\bar\psi}.
$$

The first part has syndrome $(+1, +1)$ and the second $(-1, +1)$. Measuring the syndrome therefore picks one part. With probability $\cos^2\theta$ the result is $(+1, +1)$ and the state collapses to $\ket{\bar\psi}$: no error at all. With probability $\sin^2\theta$ the result is $(-1, +1)$ and the state is $X_1\ket{\bar\psi}$, which the correction $X_1$ undoes exactly.

::: result Measuring the syndrome discretizes errors
An error that is a superposition of Paulis, $\sum_k c_k E_k$, becomes after syndrome measurement a single Pauli $E_k$, chosen with probability $\abs{c_k}^2$ when the $E_k$ have different syndromes. A code that corrects each $E_k$ therefore corrects every combination of them, including continuous rotations.
:::

The probability of a real error, $\sin^2\theta \approx \theta^2$, is quadratic in a small angle. A rotation of 0.01 radians becomes a full flip only about once in 10,000 rounds.

## The phase-flip code

A phase flip $Z$ swaps $\ket{+}$ and $\ket{-}$, just as X swaps $\ket{0}$ and $\ket{1}$. In the Hadamard basis, then, a phase flip is a bit flip, and the bit-flip code turned into that basis protects against it. Encode as before, then apply H to each qubit:

$$
\alpha\ket{0} + \beta\ket{1} \;\mapsto\; \alpha\ket{+++} + \beta\ket{---}.
$$

The checks become $X_1X_2$ and $X_2X_3$, because $H Z H = X$. A Z on qubit 2 changes the signs it touches so that qubit 2 disagrees with both neighbours in the $\pm$ basis, and both checks read $-1$. The table is the same with X replaced by Z. To measure $X_1X_2$, apply H to both qubits, measure $Z_1Z_2$ with an ancilla, and apply H again; or prepare the ancilla in $\ket{+}$ and use it as the control of two CNOTs.

The price is the mirror image of the bit-flip code. An X on any one qubit leaves $\ket{+}$ alone and multiplies $\ket{-}$ by $-1$, so it turns $\alpha\ket{+++} + \beta\ket{---}$ into $\alpha\ket{+++} - \beta\ket{---}$ without lighting a check. The phase-flip code is blind to bit flips, and a single one damages the encoded qubit.

::: example Phase-flip syndromes
For $\alpha\ket{+++} + \beta\ket{---}$ with a Z on qubit 3, the state is $\alpha\ket{++-} + \beta\ket{--+}$. In both terms qubits 1 and 2 agree in the $\pm$ basis and qubits 2 and 3 disagree, so $X_1X_2 = +1$ and $X_2X_3 = -1$: correct with $Z_3$.
:::

::: pitfall "A quiet syndrome means nothing happened"
It means nothing the code can see happened. Three X errors on the bit-flip code turn $\ket{\bar 0}$ into $\ket{\bar 1}$ and leave every check at $+1$; so does a single Z, which flips the sign of $\beta$. An all-clear syndrome says only that the state is back in the code space.
:::

::: lab Where this shows up
Superconducting repetition codes use exactly the parity circuit above, laid out in a line: data qubits alternate with measure qubits, and each measure qubit checks its two neighbours with two CNOTs or the equivalent native gates, round after round. In Google's 2021 experiment the largest code had 21 qubits, 11 data qubits and the 10 measure qubits between them. The team ran the code in both forms, checking $ZZ$ parities to catch bit flips and $XX$ parities to catch phase flips, which is why the title says "bit or phase flip errors".

Measuring the checks repeatedly matters because the measure qubits fail too. A wrong syndrome bit triggers a wrong correction, which adds an error instead of removing one. Comparing each round's syndrome with the previous round's, and decoding the changes, is how real codes cope; Lesson 4.8 returns to it.
:::

## Summary

- The bit-flip code encodes $\alpha\ket{0} + \beta\ket{1}$ as $\alpha\ket{000} + \beta\ket{111}$. Its checks $Z_1Z_2$ and $Z_2Z_3$ locate any single X error.
- An ancilla and two CNOTs measure a parity such as $Z_1Z_2$. The encoded state is an eigenstate of the check, so the measurement returns a definite value and leaves $\alpha$ and $\beta$ alone.
- Measuring the syndrome turns a superposition of errors into one of them, so correcting X on each qubit corrects every small rotation about X as well.
- The phase-flip code is the bit-flip code in the Hadamard basis: states $\ket{+++}$ and $\ket{---}$, checks $X_1X_2$ and $X_2X_3$.
- Each code fails against the other kind of error, and a quiet syndrome only means the state is back in the code space.

## Exercises

::: exercise 1 · Warm-up
Encode $\ket{+}$ in the bit-flip code. Write the encoded state, then the state after an X on qubit 3, and give the values of $Z_1Z_2$ and $Z_2Z_3$.

::: solution
$\ket{+} \mapsto \frac{1}{\sqrt2}(\ket{000} + \ket{111})$. After $X_3$: $\frac{1}{\sqrt2}(\ket{001} + \ket{110})$. In both terms qubits 1 and 2 agree and qubits 2 and 3 differ, so $Z_1Z_2 = +1$ and $Z_2Z_3 = -1$, which points at qubit 3.
:::
:::

::: exercise 2 · Warm-up
Give the eigenvalue of $Z_1Z_2$ and of $Z_2Z_3$ on each of the eight basis states of three qubits. Which basis states share the syndrome $(-1, +1)$?

::: solution
$Z_1Z_2$ is $+1$ on $\ket{000}, \ket{001}, \ket{110}, \ket{111}$ and $-1$ on the other four. $Z_2Z_3$ is $+1$ on $\ket{000}, \ket{100}, \ket{011}, \ket{111}$ and $-1$ on the rest. The syndrome $(-1, +1)$ belongs to $\ket{100}$ and $\ket{011}$, the subspace reached from the code space by $X_1$.
:::
:::

::: exercise 3 · Core
Noise applies $e^{-i\theta X_2}$ to $\alpha\ket{000} + \beta\ket{111}$. Find the probability of each syndrome and the state after each outcome, and show that the correction table returns the encoded state in both cases.

::: solution
The state is $\cos\theta(\alpha\ket{000} + \beta\ket{111}) - i\sin\theta(\alpha\ket{010} + \beta\ket{101})$. Syndrome $(+1, +1)$ occurs with probability $\cos^2\theta$ and leaves $\alpha\ket{000} + \beta\ket{111}$: no correction needed. Syndrome $(-1, -1)$ occurs with probability $\sin^2\theta$ and leaves $\alpha\ket{010} + \beta\ket{101}$, up to the global phase $-i$; applying $X_2$ restores the encoded state.
:::
:::

::: exercise 4 · Core
For the phase-flip code, show that $Z_2$ makes both checks $X_1X_2$ and $X_2X_3$ read $-1$, and that $X_1$ leaves both at $+1$ while changing the encoded state. Use $Z\ket{\pm} = \ket{\mp}$ and $X\ket{\pm} = \pm\ket{\pm}$.

::: solution
$Z_2$ turns $\alpha\ket{+++} + \beta\ket{---}$ into $\alpha\ket{+-+} + \beta\ket{-+-}$. In each term qubit 2 differs from both neighbours, and $X_1X_2$ is $-1$ on $\ket{+-}$ and $\ket{-+}$, so both checks read $-1$. $X_1$ gives $\alpha\ket{+++} - \beta\ket{---}$, still in the code space, so both checks read $+1$; but the relative sign has changed, a logical error.
:::
:::

::: exercise 5 · Core
The ancilla circuit for $Z_1Z_2$ is run on $\alpha\ket{000} + \beta\ket{111}$. Write the joint state of data and ancilla before the measurement. Then write what happens if, by mistake, only qubit 1 is connected to the ancilla. Why does the second version destroy the encoded state?

::: solution
Correct version: $(\alpha\ket{000} + \beta\ket{111})\ket{0}$, a product, since both terms give parity 0. With only qubit 1 connected the ancilla copies $x_1$: $\alpha\ket{000}\ket{0} + \beta\ket{111}\ket{1}$, an entangled state. Measuring the ancilla gives 0 with probability $\abs{\alpha}^2$ and leaves $\ket{000}$, or 1 with probability $\abs{\beta}^2$ and leaves $\ket{111}$. That is a measurement of the logical qubit itself, which collapses the superposition the code was meant to protect.
:::
:::

::: exercise 6 · Challenge
Each qubit of the bit-flip code independently suffers an X with probability $p$ and, independently, a Z with probability $p$. Find the probability that the corrected state is wrong, to first order in $p$, and compare it with a single unprotected qubit under the same noise.

::: solution
The X part fails with probability $3p^2 - 2p^3$, and the Z part fails whenever an odd number of qubits get a Z, with probability $\frac12(1 - (1 - 2p)^3) \approx 3p$. The two are independent, so the total is $1 - (1 - 3p^2)(1 - 3p) \approx 3p$. A bare qubit fails if it gets an X or a Z, with probability $1 - (1 - p)^2 \approx 2p$. Under this noise the bit-flip code makes things worse, which is why Lesson 4.3 combines both codes.
:::
:::

::: exercise 7 · Challenge
There is no error on the data, but the ancilla measuring $Z_1Z_2$ suffers an X just before it is read, so the syndrome reads $(-1, +1)$. What correction is applied, and what is the state afterwards? Show that measuring the syndrome twice and correcting only when both rounds agree turns this failure into a second-order event.

::: solution
The table applies $X_1$, putting an error on data that had none: the state becomes $\alpha\ket{100} + \beta\ket{011}$. A single ancilla fault has caused a data error. With two rounds, a correction is made only if both rounds report the same syndrome. A single faulty readout produces disagreeing rounds and no action, and the real data error, if any, is caught on the next pair of rounds. A wrong correction now needs two faults, with probability of order $p^2$. Real decoders refine this idea by decoding the history of syndrome changes (Lesson 4.8).
:::
:::
