---
id: E12
title: Lattice surgery
slug: lattice-surgery
headline: ["Join two patches, then cut them apart.", "What is left is a logical gate."]
dek: "Surface-code patches sit side by side on a flat chip, and the gates between them cannot be transversal when every qubit talks only to its neighbours. In 2011 Clare Horsman, Austin Fowler, Simon Devitt and Rodney Van Meter showed how to act on two patches by merging them into one and splitting them again, using nothing but the check measurements a memory already makes. This lesson shows why a merge measures the product of two logical operators and nothing more, builds a CNOT from such measurements, and explains why lattice surgery is now the standard way to plan a surface-code computer."
keywords: ["lattice surgery", "merge", "split", "Pauli product measurement", "logical CNOT", "seam", "surface code patches", "measurement-based gates", "Game of Surface Codes", "routing", "logical teleportation", "Pauli frame"]
level: L3
minutes: 50
date: 2026-12-08
before: "Lesson 4.7 for surface-code patches and their edges, and Lesson 4.10 for why gates between patches cannot all be transversal."
prereqs: [E07, E10]
objectives:
  - Describe the merge and split of two surface-code patches, and show that a merge measures $\bar Z_A \bar Z_B$ and nothing else about the two logical qubits
  - Explain why a merge must last about $d$ rounds of check measurements
  - Build a logical CNOT from two product measurements, an ancilla patch and Pauli corrections
  - Explain why lattice surgery suits chips with neighbour-only wiring, and what it costs in time and space
posts: []
reading:
  - ref: horsman-2012
    where: "The introduction and the sections on merging and splitting"
    why: "Merging and splitting patches, the logical CNOT, and how lattice surgery compares with earlier schemes."
  - ref: litinski-2019-game
    where: "The introduction and the rules of the game"
    why: "A whole computation planned as patches on a board, with every operation a measurement of Pauli products."
  - ref: fowler-2012
    where: "The sections on logical qubits made from holes"
    why: "The older approach of moving holes in one large surface, for comparison."
  - ref: erhard-2021
    where: "The abstract and the main results"
    why: "Lattice surgery on two small surface codes in a ten-ion trap."
quiz:
  - q: "Two patches are merged across the edges where their $\\bar X$ operators end, with the seam qubits prepared in $\\ket{+}$. What does the merge measure?"
    options: ["$\\bar Z_A$ and $\\bar Z_B$ separately", "$\\bar X_A \\bar X_B$", "The product $\\bar Z_A \\bar Z_B$, and nothing else about the two logical qubits", "Every data qubit in the seam"]
    answer: 2
    why: "The product of the new Z checks across the seam equals $\\bar Z_A \\bar Z_B$. Each new check on its own is random, and only the product carries information."
  - q: "Why does a merge last about $d$ rounds of check measurements rather than one?"
    options: ["Because one wrong outcome among the new checks would flip the measured product, so repeated rounds are needed to catch measurement errors", "To let the seam qubits cool down", "Because each check can be measured only once per round", "It does not: one round is enough"]
    answer: 0
    why: "The new checks start with random values, so there is no earlier round to compare against. Repeating them about $d$ times lets the decoder tell a measurement error from a real change."
  - q: "Patch A is in $\\ket{\\bar +}$ and patch B in $\\ket{\\bar 0}$. After a $\\bar Z \\bar Z$ merge with outcome $-1$, what is the state of patch A?"
    options: ["$\\ket{\\bar +}$", "$\\ket{\\bar 0}$", "$\\ket{\\bar 1}$", "Entangled with B"]
    answer: 2
    why: "With $\\bar Z_B = +1$, the product $\\bar Z_A \\bar Z_B = -1$ forces $\\bar Z_A = -1$. A merge with a known patch measures the other patch."
  - q: "How is a logical CNOT done with lattice surgery?"
    options: ["With an ancilla patch in $\\ket{\\bar +}$: measure $\\bar Z_C \\bar Z_A$, then $\\bar X_A \\bar X_T$, then $\\bar Z_A$, and apply Pauli corrections", "By a single merge of control and target", "By moving the target patch over the control", "It cannot be done"]
    answer: 0
    why: "Two product measurements and one single-patch measurement implement the CNOT, up to Pauli corrections that go into the Pauli frame."
  - q: "Why is lattice surgery suited to superconducting chips?"
    options: ["It needs no measurements", "It is faster than any transversal gate", "It uses only the same neighbour-to-neighbour checks as a memory, applied to a changed set of patches", "It needs no classical decoding"]
    answer: 2
    why: "Merging and splitting change which checks are measured; they never require long-range gates. That matches chips where each qubit is wired to its neighbours."
---

In November 2011 Clare Horsman, Austin Fowler, Simon Devitt and Rodney Van Meter posted "Surface code quantum computing by lattice surgery". The surface code had a reputation for being easy to store information in and awkward to compute with. The schemes of the time cut holes in one large surface, each hole holding a qubit, and performed a CNOT by moving one hole around another, a braid that took a lot of space and careful bookkeeping. Horsman and her co-authors proposed working instead with separate square patches, one per logical qubit, and acting on them by joining and separating their edges.
{: .lead-in }

The joining and separating, which they called **merging** and **splitting**, need no new hardware operations. A chip that can measure the checks of a memory can merge two patches simply by measuring a different set of checks for a while. Lattice surgery is now the usual language for laying out surface-code computations, and it is the basis of many published estimates of the size of a fault-tolerant machine.

## Two patches and a seam

Take two distance-$d$ patches, A and B, side by side with a row of $d$ spare qubits between them, the **seam**. In the widget below the patches have distance 3 and are oriented so that the edges facing the seam are the ones where $\bar X$ strings end: $\bar X_A$ runs across patch A from its outer edge to the seam, and $\bar Z_A$ runs along the seam side, parallel to it.

Prepare the seam qubits in $\ket{+}$. Then stop measuring the checks of A and B separately, and start measuring the checks of the single long patch that covers A, the seam and B. Most of its checks are old checks of A or B. Some X checks next to the seam grow from two qubits to four by taking in seam qubits; since the seam qubits are in $\ket{+}$, their values do not change. The rest are new **Z checks** that straddle the seam.

::: result A merge measures a product
The product of the new Z checks across the seam equals $\bar Z_A \bar Z_B$, with each $\bar Z$ taken along the row of its patch next to the seam. Each seam qubit lies in two of the new checks and cancels; each qubit of those two rows lies in one. Measuring the merged patch's checks therefore measures $\bar Z_A \bar Z_B$, while each new check on its own gives a random result.
:::

The merge learns nothing else about the logical qubits. $\bar Z_A$ and $\bar Z_B$ are now both logical Z operators of the single merged patch, so their product is a check and their individual values are not. $\bar X_A \bar X_B$, extended across the seam, commutes with every check of the merged patch and keeps its value. This is what a measurement of the operator $\bar Z_A \bar Z_B$ does: it fixes that value and leaves alone everything that commutes with it, here using only neighbour-to-neighbour checks.

<figure class="wg-fig">
<div class="wg" data-widget="surgery"><p class="wg-alt">Interactive lattice surgery on two distance-3 surface-code patches with a seam of three qubits between them, simulated exactly as a 21-qubit stabilizer state. Each patch can start in the logical state zero, one or plus. Merge measures the checks of the long patch and highlights the four new Z checks with their outcomes and product; Split measures the seam qubits in the X basis. The panel shows whether the logical products and single logical Z values are fixed or random.</p></div>
<figcaption><b>Try it.</b> Start both patches in |+̄⟩ and press <i>Merge</i>: the four new checks show random signs, but their product is the measured value of Z̄<sub>A</sub>Z̄<sub>B</sub>, and X̄<sub>A</sub>X̄<sub>B</sub> stays +1. The patches are now entangled. Press <i>Split</i>, then try <i>Merge 1,000 times</i>. Then start A in |+̄⟩ and B in |0̄⟩, and watch the merge measure Z̄<sub>A</sub> itself.</figcaption>
</figure>

## Splitting, and the cost in time

To **split**, measure the seam qubits in the X basis and return to measuring the checks of A and B separately. The two patches separate, and $\bar Z_A \bar Z_B$ keeps the value the merge found. The seam outcomes fix the values of the X checks beside the seam and the sign of $\bar X_A \bar X_B$; the controller records them in its Pauli frame, as it does for every other correction.

A merge cannot be a single round. The new Z checks start with random values, so there is no previous round to compare them with, and a single wrong outcome among them would flip the measured product. That would be a logical error with probability about $p$, unprotected by the code. So the merged patch is measured for about $d$ rounds, and the decoder of Lesson 4.8 works on the whole history, with the merge outcome read from it. A merge costs about $d$ rounds of time, the same order as the time a transversal gate spends on the error correction that follows it.

::: pitfall "A merge measures each patch"
It measures only the product of the two logical Z operators. With both patches in $\ket{\bar +}$, the product is random, each patch alone stays random, and afterwards the two are entangled. A merge measures one patch only when the other is in a known Z eigenstate, as in the widget's second experiment.
:::

Merging across the other pair of edges, where the $\bar Z$ strings end, measures $\bar X_A \bar X_B$ instead, with the seam prepared in $\ket{0}$ and the roles of X and Z swapped throughout. Larger merges, joining several patches through a corridor of spare qubits, measure products of logical Paulis on many patches at once.

## A CNOT from measurements

Measurements of products are enough for any Clifford gate. A logical CNOT from a control patch C to a target patch T uses one extra patch A, prepared in $\ket{\bar +}$.

::: result CNOT by lattice surgery
Measure $\bar Z_C \bar Z_A$ with outcome $m_1$, then $\bar X_A \bar X_T$ with outcome $m_2$, then $\bar Z_A$ with outcome $m_3$. The result is a CNOT from C to T, followed by the Pauli correction $\bar Z_C^{\,m_2}\, \bar X_T^{\,m_1 \oplus m_3}$, which goes into the Pauli frame.
:::

To check it, follow the logical operators. $\bar Z_C$ commutes with all three measurements and is unchanged. $\bar X_C$ becomes $\bar X_C \bar X_A$ after the first, since $\bar X_A = +1$ beforehand, and then $\pm\bar X_C \bar X_T$ after the third. $\bar Z_T$ becomes $\pm\bar Z_C \bar Z_A \bar Z_T$ after the second, and $\pm\bar Z_C \bar Z_T$ after the third. These are the rules of a CNOT. Exercise 5 tracks the signs.

The two merges take about $2d$ rounds, and the patches involved must be next to each other or joined by spare patches along a route. Planning a computation is then a matter of placing patches on the chip, leaving corridors between them, and scheduling merges so that they do not collide. Daniel Litinski's 2019 paper "A Game of Surface Codes" turned this into a board game with rules, showing how a whole algorithm can be compiled into a sequence of Pauli product measurements, with T gates performed by measuring products that include a magic-state patch.

::: lab Where this shows up
In 2021 a team at the University of Innsbruck reported lattice surgery on a trapped-ion processor with ten qubits. Each logical qubit was a four-qubit surface code, the smallest instance, able to detect but not correct an error. Merging and splitting the two codes entangled them, with a logical Bell-state fidelity of 58.0% before post-selection and 75.3% after post-selection on the checks. The team also used lattice surgery to teleport a logical state from one code to another.

Neutral-atom machines can move qubits, so they can bring two patches on top of each other and apply transversal gates instead, as Lesson 4.10 described. Superconducting chips cannot move qubits, and resource estimates for them, such as Gidney and Ekerå's 2021 estimate for factoring, lay out the computation with lattice surgery.
:::

## Summary

- Lattice surgery acts on surface-code patches by merging them into one patch and splitting them again, using only neighbour-to-neighbour check measurements.
- Merging across the edges where $\bar X$ ends, with the seam in $\ket{+}$, measures $\bar Z_A \bar Z_B$: the product of the new Z checks equals it, while each check alone is random. Nothing else about the logical qubits is learned.
- Splitting measures the seam qubits in the X basis; their outcomes go into the Pauli frame. Each merge lasts about $d$ rounds so that measurement errors can be decoded.
- A CNOT takes an ancilla patch in $\ket{\bar +}$, a $\bar Z\bar Z$ merge, an $\bar X\bar X$ merge, a single-patch measurement and Pauli corrections.
- Computations are planned as patches and corridors on the chip, with every operation a Pauli product measurement and T gates fed by magic-state patches.

## Exercises

::: exercise 1 · Warm-up
For two distance-3 patches and a seam of three qubits, count the data qubits, the checks before the merge, and the checks of the merged patch. How many logical qubits are there before and after?

::: solution
$9 + 3 + 9 = 21$ data qubits. Before: $8 + 8 = 16$ checks, plus the three seam qubits held in $\ket{+}$, two logical qubits. After: the merged patch is 3 by 7, with $21 - 1 = 20$ checks and one logical qubit. The merge turned one logical degree of freedom, $\bar Z_A \bar Z_B$, into a check.
:::
:::

::: exercise 2 · Warm-up
Patch A is in $\ket{\bar 0}$ and patch B in $\ket{\bar 1}$. What does a $\bar Z\bar Z$ merge give, and how often? What if A is in $\ket{\bar +}$ and B in $\ket{\bar 1}$?

::: solution
$\bar Z_A \bar Z_B = (+1)(-1) = -1$, every time. With A in $\ket{\bar +}$ and B in $\ket{\bar 1}$, the outcome is random; whichever it is, $\bar Z_A$ is then fixed at minus the outcome, so the merge has measured patch A in the Z basis.
:::
:::

::: exercise 3 · Core
In the widget's merged patch, each new Z check has weight 2 or 4. Show that each seam qubit lies in exactly two new Z checks and each qubit of the two rows next to the seam in exactly one, and conclude that the product of the new checks is $\bar Z_A \bar Z_B$.

::: solution
Each seam qubit is a corner of four squares: two on A's side and two on B's side, alternating in type. On each side one of the two is a Z square, or a Z half-check at the patch edge, so each seam qubit is in one new Z check on each side: two in all, and $Z^2 = I$. A qubit in A's row next to the seam meets exactly one Z-type check on the seam side: a square, or at the end of the row a half-check, so it lies in exactly one new Z check. The same holds for B. The product is Z on every qubit of the two rows: $\bar Z_A \bar Z_B$.
:::
:::

::: exercise 4 · Core
Explain why the merge does not also measure $\bar Z_A$ on its own, and why $\bar X_A$ on its own does not keep its value.

::: solution
In the merged patch $\bar Z_A$ and $\bar Z_B$ differ by checks, so both are its logical Z. A logical operator is not a product of checks, so no combination of check outcomes reveals it. $\bar X_A$, a string ending at the seam, anticommutes with the new Z check where it meets the seam, so measuring that check randomizes it. Only $\bar X_A \bar X_B$ extended through the seam, the merged patch's logical X, commutes with every check.
:::
:::

::: exercise 5 · Core
Complete the sign bookkeeping of the CNOT protocol. Show that after the three measurements $\bar X_C \mapsto (-1)^{m_2}\, \bar X_C \bar X_T$ and $\bar Z_T \mapsto (-1)^{m_1 \oplus m_3}\, \bar Z_C \bar Z_T$, and that the correction $\bar Z_C^{\,m_2} \bar X_T^{\,m_1 \oplus m_3}$ removes the signs.

::: solution
After the first measurement $\bar Z_C \bar Z_A = (-1)^{m_1}$. The second, $\bar X_A \bar X_T$, anticommutes with $\bar Z_T$; multiplying by the stabilizer $\bar Z_C \bar Z_A$ gives the commuting form $(-1)^{m_1} \bar Z_C \bar Z_A \bar Z_T$. The third, $\bar Z_A = (-1)^{m_3}$, turns that into $(-1)^{m_1 \oplus m_3} \bar Z_C \bar Z_T$. Meanwhile $\bar X_C \bar X_A$ anticommutes with $\bar Z_A$; multiplying by the stabilizer $\bar X_A \bar X_T = (-1)^{m_2}$ gives $(-1)^{m_2} \bar X_C \bar X_T$. A $\bar Z_C$ anticommutes with $\bar X_C \bar X_T$ and commutes with $\bar Z_C \bar Z_T$, and an $\bar X_T$ does the reverse, so the stated correction flips exactly the signs that need flipping.
:::
:::

::: exercise 6 · Challenge
A machine runs at $1\ \mu$s per round with patches of distance 25. Estimate the time of a lattice-surgery CNOT, and of a sequence of $10^6$ such CNOTs that must run one after another. What could shorten it?

::: solution
Two merges of about 25 rounds each, plus a few rounds to prepare the ancilla: roughly $50\ \mu$s. A million in sequence take about 50 seconds. Ways to shorten it include running independent CNOTs in parallel on different routes, measuring products of many patches in one merge, rewriting the circuit so that Clifford gates are absorbed into the Pauli product measurements around the T gates, as Litinski's scheme does, and on hardware that can move qubits, using transversal gates.
:::
:::

::: exercise 7 · Challenge
Suppose a merge were measured for one round only, with each check outcome wrong with probability $q = 10^{-3}$. Estimate the probability that the merge reports the wrong value of $\bar Z_A \bar Z_B$ for distance-$d$ patches. Why does measuring for $d$ rounds fix this?

::: solution
The product of $d + 1$ new checks is wrong if an odd number of them are wrong, which for small $q$ is about $(d+1)q$: $4 \times 10^{-3}$ for $d = 3$, and worse for larger $d$. Nothing detects it, since the new checks have no earlier values. Over $d$ rounds, a single wrong outcome shows up as a check that changes and changes back, which the decoder recognises. To fool it, errors must line up across about $d/2$ rounds, so the failure probability falls with distance like every other logical error.
:::
:::
