---
id: E05
title: CSS codes and the Steane code
slug: css-codes-and-the-steane-code
headline: ["Hamming's code from 1950.", "Used twice, it protects a qubit."]
dek: "In the summer of 1996 Andrew Steane, and separately Robert Calderbank with Peter Shor, showed how to build quantum codes out of classical ones. Steane's example took Richard Hamming's seven-bit code and used it once against bit flips and once against phase flips. This lesson reviews classical linear codes, gives the Calderbank–Shor–Steane construction, works through Steane's seven-qubit code, and shows why its symmetry lets whole gates act on encoded qubits one physical qubit at a time."
keywords: ["CSS code", "Calderbank-Shor-Steane", "Steane code", "[[7,1,3]]", "Hamming code", "linear code", "parity-check matrix", "dual code", "colour code", "transversal gate", "X and Z checks"]
level: L2
minutes: 50
date: 2026-12-08
before: "Lesson 4.4 for stabilizer generators, syndromes and distance, and Lesson 4.1 for Hamming's story."
prereqs: [E04]
objectives:
  - Use a parity-check matrix to find the syndrome of a classical linear code, and decode Hamming's seven-bit code by reading the syndrome as a binary number
  - State the CSS construction from two nested classical codes, and explain why its X and Z checks commute
  - Write the stabilizer generators and logical states of the Steane code, and decode any single-qubit error on it
  - Show that H, S and CNOT applied qubit by qubit act as logical gates on the Steane code, and that T does not
posts: [gpu-in-the-loop]
reading:
  - ref: steane-1996
    where: "The paper"
    why: "The seven-qubit code, built from Hamming's code and presented with the general idea behind it."
  - ref: calderbank-shor-1996
    where: "Sections 1 to 3"
    why: "The same construction found independently, with the proof that good quantum codes exist."
  - ref: nielsen-chuang
    where: "Sections 10.4.1 to 10.4.3"
    why: "Classical linear codes, CSS codes and the Steane code, with exercises."
  - ref: hamming-1950
    where: "The paper"
    why: "The classical code at the heart of Steane's, in its author's words."
  - ref: nigg-2014
    where: "The abstract and Figure 1"
    why: "The Steane code, in its colour-code form, run on seven trapped ions with logical gates applied."
  - ref: ryan-anderson-2021
    where: "Sections I and II"
    why: "A seven-qubit colour code corrected repeatedly in real time on a trapped-ion machine."
quiz:
  - q: "In Hamming's seven-bit code, the three parity checks read $1, 1, 0$, most significant bit first. Which bit flipped?"
    options: ["Bit 3", "Bit 6", "Bit 2", "None"]
    answer: 1
    why: "Column $j$ of the parity-check matrix is $j$ written in binary, so a flip of bit $j$ produces the syndrome $j$. Binary 110 is 6."
  - q: "The CSS construction takes two classical codes with $C_2 \\subset C_1$. Why is that containment needed?"
    options: ["To make the code space larger", "So that the decoder runs faster", "It is not needed", "So that every X check commutes with every Z check: each X check is a word of $C_2$, which lies in $C_1$ and so passes every parity check of $C_1$ an even number of times"]
    answer: 3
    why: "An X check and a Z check commute when they overlap on an even number of qubits, which is what it means for the X check's pattern to satisfy the Z check's parity condition."
  - q: "What are the parameters of the Steane code?"
    options: ["$[[7, 4, 3]]$", "$[[7, 1, 3]]$", "$[[7, 1, 7]]$", "$[[9, 1, 3]]$"]
    answer: 1
    why: "Seven qubits, six generators, so $7 - 6 = 1$ logical qubit. The lightest logical operators, such as a Z on three qubits forming a Hamming codeword of weight 3, have weight 3."
  - q: "What does applying S to each of the seven qubits do to the Steane code?"
    options: ["It leaves the code space", "It acts as the logical T", "Nothing", "It acts as the logical $S^\\dagger$"]
    answer: 3
    why: "S multiplies each term $\\ket{x}$ by $i^{\\text{wt}(x)}$. The terms of $\\ket{\\bar 0}$ have weight 0 or 4, giving $+1$; those of $\\ket{\\bar 1}$ have weight 3 or 7, giving $-i$. That is $\\mathrm{diag}(1, -i) = S^\\dagger$ on the logical qubit."
  - q: "What does the Steane code offer that the smaller five-qubit code does not?"
    options: ["A larger distance", "Separate X and Z checks, and Clifford gates that can be applied one qubit at a time", "More logical qubits", "Protection against two errors"]
    answer: 1
    why: "Both are distance 3 with one logical qubit. The Steane code's CSS structure and symmetry make H, S and CNOT transversal, which is why it is a common choice for fault-tolerant gates."
---

On 29 July 1996, *Physical Review Letters* published Andrew Steane's paper "Error correcting codes in quantum theory". It described a code that protects one qubit with seven, two fewer than Shor's, and the idea behind it was older than the field. Steane took the seven-bit code Richard Hamming had published in 1950, the code that grew from the lost weekends of Lesson 4.1, and used it twice: once to catch bit flips and once, in the Hadamard basis, to catch phase flips. Days later *Physical Review A* published a paper by Robert Calderbank and Peter Shor that reached the same construction independently, under the title "Good quantum error-correcting codes exist".
{: .lead-in }

Their recipe, now called the **CSS construction** after the three authors, turns pairs of classical codes into quantum codes. It made fifty years of classical coding theory available to quantum computing, and the codes it produces have their X checks and Z checks cleanly separated, which matters for decoding and for gates. This lesson reviews the classical side, gives the recipe, and works through Steane's code in detail.

## Classical linear codes in one page

A classical **linear code** is a set of $n$-bit words closed under bitwise addition modulo 2. If it has $2^k$ words, it is written $[n, k, d]$, where $d$ is the smallest weight of a nonzero word. It can be described by a **parity-check matrix** $H$, with one row per check: a word $c$ belongs to the code exactly when $Hc = 0$ modulo 2.

If a codeword $c$ is hit by an error pattern $e$, the receiver sees $c + e$ and computes $H(c + e) = He$, the syndrome. Like the quantum syndrome, it depends on the error alone.

Hamming's code has $n = 7$ and three checks, chosen so that column $j$ of $H$ is the number $j$ written in binary:

$$
H = \begin{pmatrix} 0&0&0&1&1&1&1 \\ 0&1&1&0&0&1&1 \\ 1&0&1&0&1&0&1 \end{pmatrix}.
$$

A flip of bit $j$ gives syndrome $He_j$, column $j$: the syndrome spells out the position of the error. This is the answer to Hamming's question of 1947, a machine that says where its error is. The code is $[7, 4, 3]$: 16 codewords, and any two differ in at least three places.

::: definition Dual code
The **dual** $C^\perp$ of a linear code $C$ is the set of words whose overlap with every codeword is even. The rows of the parity-check matrix of $C$ span $C^\perp$.
:::

The dual of Hamming's code is spanned by the three rows of $H$. Its eight words are $0000000$ and seven words of weight 4, and each of them is itself a Hamming codeword: $C^\perp \subset C$. That containment is the property the quantum construction needs.

## The CSS construction

Take two classical codes $C_2 \subset C_1$ of length $n$. Use the parity checks of $C_1$ as Z checks, which catch X errors, and the words of $C_2$ as X checks, which catch Z errors.

::: definition CSS code
Given linear codes $C_2 \subset C_1$, the **CSS code** has a Z-type generator $Z^{h}$ for each row $h$ of the parity-check matrix of $C_1$, and an X-type generator $X^{c}$ for each word $c$ in a basis of $C_2$. Here $Z^h$ means Z on the qubits where $h$ has a 1. It encodes $k_1 - k_2$ logical qubits, with logical states
$$
\ket{x + C_2} = \frac{1}{\sqrt{\abs{C_2}}} \sum_{y \in C_2} \ket{x + y}, \qquad x \in C_1 .
$$
:::

::: result X and Z checks commute
An X check $X^c$ and a Z check $Z^h$ commute when $c$ and $h$ overlap in an even number of positions. Since $c \in C_2 \subset C_1$ and $h$ is a parity check of $C_1$, $h \cdot c = 0$ modulo 2. Every X check commutes with every Z check.
:::

X errors are found by the Z checks, as in $C_1$'s classical decoder, and Z errors by the X checks, which form the parity checks of $C_2^\perp$. The two halves can be decoded separately, each by a classical method. The code's distance is the smaller of the lightest X-type and Z-type logical operators.

## The Steane code

Steane chose $C_1$ to be Hamming's code and $C_2 = C_1^\perp$, the eight words spanned by the rows of $H$. Then $k = 4 - 3 = 1$, and the generators are the rows of $H$ written with X and with Z:

$$
\begin{aligned}
&IIIXXXX, \quad IXXIIXX, \quad XIXIXIX, \\
&IIIZZZZ, \quad IZZIIZZ, \quad ZIZIZIZ .
\end{aligned}
$$

::: definition The Steane code
The **Steane code** is the $[[7, 1, 3]]$ CSS code built from Hamming's code. Its logical states are
$$
\ket{\bar 0} = \tfrac{1}{\sqrt8} \sum_{c\, \in\, C_1^\perp} \ket{c}, \qquad \ket{\bar 1} = \tfrac{1}{\sqrt8} \sum_{c\, \in\, C_1^\perp} \ket{c + 1111111}.
$$
$\ket{\bar 0}$ is the sum of the eight Hamming codewords of even weight, 0 or 4, and $\ket{\bar 1}$ the sum of the eight of odd weight, 3 or 7.
:::

Decoding inherits Hamming's trick. The three Z checks read an X error's position in binary, the three X checks read a Z error's position, and a Y on qubit $j$ makes both read $j$. Logical operators include $\bar X = X^{\otimes 7}$ and $\bar Z = Z^{\otimes 7}$, and their lightest forms have weight 3: Z on the three qubits of a weight-3 Hamming codeword, such as qubits 1, 2 and 3, commutes with every X check but is not a stabilizer.

<figure class="wg-fig">
<div class="wg" data-widget="codes" data-codes="steane7,shor9,five5" data-code="steane7" data-noise="dep"><p class="wg-alt">Interactive panel for the Steane code: seven qubits and six checks. Each error lights a pattern of checks, and the panel reads the Z checks and the X checks as binary numbers that name the qubit at fault.</p></div>
<figcaption><b>Try it.</b> Put an X on qubit 5 and read the note: the Z checks spell 101, five in binary. Put a Z on qubit 6 instead, then a Y on qubit 3. Then compare the three codes on the chart under all three kinds of error: the five-qubit code wins on this measure, and Lesson 4.10 explains why the Steane code is still the more common choice.</figcaption>
</figure>

Under independent X, Y and Z errors with perfect checks, the widget's table fails on 147 of the 189 pairs of errors on two qubits, giving a leading failure rate of $147(p/3)^2 \approx 16p^2$, slightly worse than Shor's $13p^2$ and the five-qubit code's $10p^2$. On this count alone the smallest code is the best. Its rival's strength lies elsewhere.

## Gates that act qubit by qubit

The X and Z checks of the Steane code have the same pattern. Applying H to all seven qubits swaps X and Z in every generator, so it maps the stabilizer group to itself, and it swaps $\bar X = X^{\otimes 7}$ with $\bar Z = Z^{\otimes 7}$. It acts on the encoded qubit as a logical H.

The phase gate works by weight. $S^{\otimes 7}$ multiplies $\ket{x}$ by $i^{\text{wt}(x)}$. The terms of $\ket{\bar 0}$ have weight 0 or 4, giving $i^0 = i^4 = 1$; those of $\ket{\bar 1}$ have weight 3 or 7, giving $i^3 = i^7 = -i$. So $S^{\otimes 7}$ acts as $\mathrm{diag}(1, -i) = S^\dagger$ on the logical qubit, and applying it three times gives S.

Between two code blocks, CNOT applied pairwise, qubit $j$ of one block to qubit $j$ of the other, acts as a logical CNOT, a property of every CSS code: it maps $\ket{x + C_2}\ket{y + C_2}$ to $\ket{x + C_2}\ket{x + y + C_2}$.

::: definition Transversal gate
A logical gate is **transversal** when it is carried out by gates that each act on one qubit of a code block, or on matching qubits of several blocks. A single faulty gate then damages at most one qubit per block, which the code can correct.
:::

The Steane code has transversal H, S and CNOT, and with them every Clifford gate (Lesson 4.6). It does not have a transversal T. $T^{\otimes 7}$ multiplies $\ket{x}$ by $e^{i\pi\,\text{wt}(x)/4}$, which is $+1$ on the weight-0 term of $\ket{\bar 0}$ and $-1$ on its weight-4 terms: it moves $\ket{\bar 0}$ out of the code space. Lessons 4.10 and 4.11 show that no code escapes this problem, and how magic states get around it.

::: pitfall "A CSS code uses two different classical codes for X and Z errors, so it needs twice as many qubits"
Both kinds of check act on the same $n$ qubits. The Steane code uses Hamming's code against both kinds of error at once, on seven qubits, because the code contains its own dual.
:::

::: pitfall "Transversal S gives the logical S"
On the Steane code it gives $S^\dagger$, because the odd-weight terms have weight 3 or 7, not 1. Which logical gate a transversal pattern produces depends on the weights in the code, and has to be computed for each code.
:::

::: lab Where this shows up
In 2014 Daniel Nigg and colleagues in Innsbruck encoded a qubit in seven trapped ions using the smallest colour code, which is the Steane code with its qubits drawn on the corners of three joined plaquettes. They called it the first complete CSS code in an experiment: it could detect a bit flip, a phase flip or both on any qubit, and they applied logical Clifford gates to it. In 2021 a Honeywell team, now part of Quantinuum, corrected the same seven-qubit colour code repeatedly in real time on a 10-qubit trapped-ion machine, as Lesson 1.11 described.

The [GPU-in-the-loop](/posts/gpu-in-the-loop/) post describes a logical Toffoli gate on Quantinuum's Helios machine in which each of seven T steps consumed a magic state prepared in Steane's code. The code's transversal Cliffords make it a natural home for those states, which Lesson 4.11 builds.
:::

## Summary

- A classical linear code is given by a parity-check matrix $H$; the syndrome $He$ depends only on the error. Hamming's $[7, 4, 3]$ code reads a single flip's position directly from its syndrome.
- The CSS construction uses two codes $C_2 \subset C_1$: Z checks from $C_1$'s parity checks and X checks from $C_2$'s words. The containment makes the two kinds of check commute, and $k = k_1 - k_2$.
- The Steane code is the $[[7, 1, 3]]$ CSS code built from Hamming's code and its dual. Its Z checks and X checks name the position of an X or a Z error in binary.
- H, S (as $S^\dagger$) and CNOT are transversal on the Steane code, so every Clifford gate is. T is not.
- On failure rate with perfect checks the five-qubit code does better; the Steane code's value lies in its separate checks and its transversal gates.

## Exercises

::: exercise 1 · Warm-up
The Hamming codeword $0110011$ arrives as $0110111$. Compute the syndrome and locate the error.

::: solution
Row 1 checks bits 4 to 7: $0 + 1 + 1 + 1 = 1$. Row 2 checks bits 2, 3, 6, 7: $1 + 1 + 1 + 1 = 0$. Row 3 checks bits 1, 3, 5, 7: $0 + 1 + 1 + 1 = 1$. The syndrome is 101, binary for 5, and indeed bit 5 flipped.
:::
:::

::: exercise 2 · Warm-up
List the eight terms of the Steane code's $\ket{\bar 0}$ and check that each has weight 0 or 4.

::: solution
The span of $0001111$, $0110011$ and $1010101$: $0000000$, $0001111$, $0110011$, $1010101$, $0111100$, $1011010$, $1100110$, $1101001$. Apart from the zero word, each has four 1s.
:::
:::

::: exercise 3 · Core
Show directly that $IIIXXXX$ commutes with $IZZIIZZ$ and with $ZIZIZIZ$. Why does every pair of rows of $H$ overlap in an even number of positions?

::: solution
$IIIXXXX$ and $IZZIIZZ$ share positions 6 and 7: two clashes. With $ZIZIZIZ$ they share positions 5 and 7: two. Rows of $H$ are words of $C_1^\perp$, which lies inside $C_1$; each row is therefore a codeword of $C_1$ and passes every parity check of $C_1$, including the other rows. Passing a check means an even overlap.
:::
:::

::: exercise 4 · Core
A Y error hits qubit 6 of the Steane code. What do the Z checks and the X checks read, and what correction is applied?

::: solution
Y has both an X part and a Z part. The Z checks see the X part and read 110, and the X checks see the Z part and also read 110. Both name qubit 6, so the correction is $X_6$ and $Z_6$, which is $Y_6$ up to a phase.
:::
:::

::: exercise 5 · Core
Check that Shor's code is a CSS code. Find a classical code $C_1$ whose parity checks are its six Z checks, a code $C_2 \subset C_1$ whose words give its two X checks, and confirm that $k = k_1 - k_2 = 1$.

::: solution
The Z checks $Z_1Z_2$, $Z_2Z_3$, and so on, are the parity checks of $C_1$ = the words with $x_1 = x_2 = x_3$, $x_4 = x_5 = x_6$ and $x_7 = x_8 = x_9$: eight words, $k_1 = 3$. The X checks are $111111000$ and $000111111$, which span $C_2$ with $k_2 = 2$; both words are constant on each block, so $C_2 \subset C_1$. Then $k = 3 - 2 = 1$.
:::
:::

::: exercise 6 · Challenge
Show that $T^{\otimes 7}$ is not a logical gate of the Steane code: find its effect on $\ket{\bar 0}$ and explain why the result is not in the code space. What does $T^{\otimes 7}$ do to the weight-3 and weight-7 terms of $\ket{\bar 1}$?

::: solution
$T$ multiplies $\ket{1}$ by $e^{i\pi/4}$, so $T^{\otimes 7}\ket{x} = e^{i\pi\,\text{wt}(x)/4}\ket{x}$. On $\ket{\bar 0}$ the zero word keeps phase 1 while the seven weight-4 words get $e^{i\pi} = -1$. The result, $\frac{1}{\sqrt8}(\ket{0000000} - \sum_{\text{wt} 4}\ket{c})$, is not fixed by the X check $IIIXXXX$, which maps $\ket{0000000}$ to the weight-4 word $\ket{0001111}$ and so mixes terms of opposite sign. On $\ket{\bar 1}$ the seven weight-3 words get $e^{3i\pi/4}$ and the weight-7 word gets $e^{7i\pi/4}$, again unequal.
:::
:::

::: exercise 7 · Challenge
Under bit flips only, with probability $p$ on each qubit, the Steane code's Z checks decode the X errors as Hamming's code would. Show that every pair of X errors leads to a logical error, find the leading failure rate, and the error rate below which the code beats a bare qubit to this order.

::: solution
Two flips at positions $i$ and $j$ give syndrome $i \oplus j$ in binary, which names a third position $m$. The decoder flips $m$, leaving three flips at $i$, $j$, $m$ with $i \oplus j \oplus m = 0$: a weight-3 Hamming codeword, which is a logical X operator, times a stabilizer. So all $\binom72 = 21$ pairs fail, and the failure rate is about $21p^2$. The code helps when $21p^2 < p$, below about $1/21 \approx 4.8\%$; the exact sum, which the widget computes, puts the crossing near 6.5%.
:::
:::
