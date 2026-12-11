---
id: E13
title: qLDPC codes
slug: qldpc-codes
headline: ["The surface code spends hundreds of qubits on one.", "Longer wires let a block hold twelve."]
dek: "A surface-code patch of distance 12 uses 287 physical qubits to protect one logical qubit, and a theorem says no code with short-range checks on a flat chip can do much better. Codes whose checks stay small but reach farther, quantum low-density parity-check codes, can. This lesson explains the bound that holds the surface code back, how hypergraph products and newer constructions escape it, what IBM's gross code achieves with 288 qubits, and what the saving costs in wiring, decoding and logical gates."
keywords: ["qLDPC code", "quantum low-density parity-check code", "encoding rate", "Bravyi-Poulin-Terhal bound", "hypergraph product code", "Tillich-Zemor", "good qLDPC codes", "bivariate bicycle code", "gross code", "Tanner graph", "long-range connectivity", "BP+OSD", "Bring's code"]
level: L3
minutes: 60
date: 2026-12-08
before: "Lesson 4.7 for the surface code's qubit count and distance, and Lesson 4.8 for decoders, including BP+OSD."
prereqs: [E07, E08]
objectives:
  - Define a qLDPC code and its rate, and explain why the surface code is one with a very low rate
  - State the Bravyi–Poulin–Terhal bound and explain why it forces longer-range checks for a higher rate
  - Build a hypergraph product code from two classical codes, and recognise the surface code as one
  - Compare the bivariate bicycle codes with the surface code, and list what their saving costs
posts: [gpu-in-the-loop]
reading:
  - ref: breuckmann-eberhardt-2021
    where: "The first half"
    why: "A tutorial review of qLDPC codes, from the definitions to the constructions and open problems."
  - ref: bpt-2010
    where: "The paper"
    why: "The bound $k d^2 = O(n)$ for codes with local checks in two dimensions."
  - ref: tillich-zemor-2014
    where: "The abstract and the construction"
    why: "The hypergraph product: two classical LDPC codes in, a quantum LDPC code with constant rate out."
  - ref: panteleev-kalachev-2022
    where: "The abstract and introduction"
    why: "The first qLDPC codes with both constant rate and distance growing linearly with block size."
  - ref: bravyi-2024
    where: "The abstract and the code table"
    why: "Bivariate bicycle codes, including the [[144,12,12]] gross code, simulated against the surface code."
  - ref: maurer-2025
    where: "The abstract"
    why: "Decoding the gross code fast enough for hardware, on FPGAs."
quiz:
  - q: "What makes a family of stabilizer codes qLDPC?"
    options: ["Every check has weight 2", "Every check acts on a bounded number of qubits and every qubit is in a bounded number of checks, as the codes grow", "The codes have a high threshold", "The codes are CSS codes"]
    answer: 1
    why: "Low density refers to the check matrix: few nonzero entries in each row and each column, however large the code."
  - q: "Is the surface code a qLDPC code?"
    options: ["Yes: its checks have weight at most 4 and each qubit is in at most 4 checks", "Only the toric code is", "Only at distance 3", "No, because its checks are local"]
    answer: 0
    why: "The surface code is a qLDPC code with a very low rate. The term is often used for codes that go beyond it, with longer-range checks and higher rates."
  - q: "What does the Bravyi–Poulin–Terhal bound say about codes with local checks on a 2D grid?"
    options: ["Their distance is at most 3", "They have no threshold", "$k d^2$ is at most a constant times $n$, so many logical qubits and a large distance cannot both come cheaply", "They cannot be decoded"]
    answer: 2
    why: "For the surface code $k = 1$ and $d^2 \\approx n/2$, which nearly saturates the bound. A higher rate at the same distance needs checks that reach farther."
  - q: "How many physical qubits does IBM's gross code use, and how many logical qubits does it store?"
    options: ["144 and 1", "72 and 12", "288 and 1", "288 and 12"]
    answer: 3
    why: "The [[144,12,12]] code has 144 data qubits and 144 check qubits. Twelve surface-code patches of distance 12 would need nearly 3,500 qubits."
  - q: "Which of these is a cost of the bivariate bicycle codes compared with the surface code?"
    options: ["Each qubit needs connections beyond its nearest neighbours, decoding needs methods like BP+OSD, and gates on one logical qubit of a block need extra machinery", "A lower threshold by a factor of 100", "They cannot store more than one logical qubit", "They need no measurements"]
    answer: 0
    why: "The threshold is similar, about 0.8% in IBM's simulations. The costs are in the wiring, the decoder and the logical operations."
---

In November 2021 Pavel Panteleev and Gleb Kalachev posted a paper with a dry title, "Asymptotically good quantum and locally testable classical LDPC codes". It settled a question that had been open for two decades. Quantum codes whose checks each touch only a few qubits were known, and so were quantum codes with many logical qubits and a large distance, but no one had found a family with all three at once: small checks, a number of logical qubits growing in proportion to the block, and a distance growing in proportion too. Panteleev and Kalachev constructed one.
{: .lead-in }

Their codes are not ready to build. But the result changed what people thought fault tolerance would cost. The surface code, the code of every lesson since 4.7, spends hundreds of physical qubits on each logical qubit, and a theorem says that no code with short-range checks on a flat chip can do much better. Codes with small checks that reach farther can. This lesson is about those codes, the **quantum low-density parity-check** codes, and about the practical ones that hardware groups have begun to plan around.

## Rate, and why the surface code's is low

A code that stores $k$ logical qubits in $n$ physical qubits has **rate** $k/n$.

::: definition qLDPC code
A family of stabilizer codes is **quantum low-density parity-check (qLDPC)** if every check acts on at most a fixed number of qubits and every qubit takes part in at most a fixed number of checks, however large the codes become.
:::

By this definition the surface code is a qLDPC code: its checks have weight at most 4, and each qubit is in at most 4 checks. The term is usually used for codes that go beyond it, and the reason is the rate. A rotated surface code of distance $d$ has $k = 1$ and $n = d^2$ data qubits, so its rate falls like $1/d^2$. At distance 12, with check qubits counted, it uses 287 physical qubits for one logical qubit.

That is not a failure of design. In 2009 Sergey Bravyi and Barbara Terhal showed that a code with local checks on a two-dimensional grid has distance at most of order $\sqrt n$, and in 2010 Bravyi, David Poulin and Terhal strengthened this into a trade-off.

::: result Bravyi–Poulin–Terhal bound
For any family of codes whose checks act on qubits within a bounded distance of each other on a two-dimensional grid,

$$
k\, d^2 = O(n).
$$

:::

The surface code, with $k = 1$ and $d^2 \approx n$, sits right at the bound. Any code that stores more logical qubits at the same distance and the same $n$ must use checks that reach across the chip. The question is how far, and at what cost.

## Escaping the plane: hypergraph products

In 2009 Jean-Pierre Tillich and Gilles Zémor showed how to build quantum LDPC codes from classical ones. Start with two classical codes given by parity-check matrices $H_1$ and $H_2$, with $n_1$ and $n_2$ bits and $m_1$ and $m_2$ checks. The **hypergraph product** puts qubits on two sets, $n_1 n_2$ of one kind and $m_1 m_2$ of the other, and builds X checks and Z checks from the two matrices so that every X check commutes with every Z check.

::: result Hypergraph product
If $H_1$ and $H_2$ are full-rank checks of classical codes $[n_1, k_1, d_1]$ and $[n_2, k_2, d_2]$, their hypergraph product is a quantum code with $n = n_1 n_2 + m_1 m_2$ qubits, $k = k_1 k_2$ logical qubits and distance $\min(d_1, d_2)$. If the classical codes are LDPC, so is the quantum one.
:::

Taking both classical codes to be repetition codes of length $d$, with $d - 1$ checks each, gives $n = d^2 + (d-1)^2$, $k = 1$ and distance $d$: the original surface code, before rotation. Taking good classical LDPC codes instead, with $k$ and $d$ both proportional to the block length, gives quantum codes with constant rate and distance of order $\sqrt n$. Their checks are no longer local in two dimensions.

Panteleev and Kalachev went further in 2021, reaching distance proportional to $n$ with constant rate, the "good" qLDPC codes. Codes like these are why, in principle, the number of physical qubits per logical qubit need not grow without bound as computations get longer.

## Bivariate bicycle codes and the gross code

In 2023 a team at IBM led by Sergey Bravyi proposed a family of codes chosen for hardware: the **bivariate bicycle** codes. They are built from two matrices $A$ and $B$, each a sum of three cyclic shifts on an $\ell \times m$ grid of qubit labels, with X checks $[A \mid B]$ and Z checks $[B^T \mid A^T]$. Every check has weight 6, and every qubit is connected to six checks.

<div class="table-wrap" markdown="1">

| Code | Data qubits | Logical qubits | Distance | Physical qubits | Surface code at the same distance |
|---|---|---|---|---|---|
| [[72,12,6]] | 72 | 12 | 6 | 144 | 12 × 71 = 852 |
| [[90,8,10]] | 90 | 8 | 10 | 180 | 8 × 199 = 1,592 |
| [[144,12,12]] | 144 | 12 | 12 | 288 | 12 × 287 = 3,444 |
| [[288,12,18]] | 288 | 12 | 18 | 576 | 12 × 647 = 7,764 |

</div>

The [[144,12,12]] member is called the **gross code**, after the old word for a dozen dozen. With one check qubit per check it uses 288 physical qubits. The paper's simulations, with noise on every gate, preparation and measurement, gave a threshold of about 0.8%, close to the surface code's, and found that at a physical error rate of 0.1% the code would preserve its 12 logical qubits for nearly a million rounds. The authors estimated that surface codes would need nearly 3,000 physical qubits for the same protection.

<figure class="wg-fig">
<div class="wg" data-widget="overhead"><p class="wg-alt">Interactive comparison of physical qubit counts for storing a chosen number of logical qubits, from 12 to 1,200, with the surface code and with a bivariate bicycle code of distance 6, 10, 12 or 18. Two bars drawn to scale show the totals, with a solid strip marking the share that corresponds to the stored logical qubits; an option counts data qubits only.</p></div>
<figcaption><b>Try it.</b> At distance 12, set 120 logical qubits and compare the totals. Then change the distance: the ratio is largest at distance 12 and 18, where the bicycle codes hold 12 logical qubits per block. Tick <i>Count data qubits only</i> and see that the ratio barely changes, since both codes use about one check qubit per data qubit.</figcaption>
</figure>

## What the saving costs

The bound of the previous section says the gross code cannot be laid out on a flat grid with short connections, and it is not. Each qubit needs connections beyond its nearest neighbours. IBM's paper showed that the connections can be split into two layers, each of which can be drawn flat, so that a chip with two layers of wiring and some longer couplers could hold it.

- **Wiring.** Superconducting chips must add long-range couplers and a second wiring layer. Trapped ions and neutral atoms, which can move qubits or connect any pair, have an easier time.
- **Decoding.** An error in a bicycle code can light more than two checks, so matching does not apply. Decoders such as BP+OSD, from Lesson 4.8, are slower and harder to run in real time.
- **Gates.** A block holds 12 logical qubits, and its logical operators spread over the whole block. A gate on one logical qubit cannot be done by acting on a few physical qubits, and transversal gates act on all logical qubits of a block together. Proposed designs attach extra systems of qubits that measure chosen logical Pauli products, in the spirit of lattice surgery, or move logical qubits in and out of other codes.

::: pitfall "qLDPC codes have higher thresholds, so they need better hardware less"
The gross code's simulated threshold, about 0.8%, is close to the surface code's, not higher. Its advantage is in the number of qubits per logical qubit at a given level of protection, not in the error rate it tolerates.
:::

::: pitfall "A higher-rate code means fewer qubits for the whole computer"
For memory, yes. A full machine also needs qubits for gates, routing and magic states, and those parts may still use surface codes. The saving on stored qubits is real, but the total depends on the whole design.
:::

::: lab Where this shows up
IBM has said it plans a machine called Starling, for 2029, with 200 logical qubits able to run 100 million gates, built on bivariate bicycle codes. In a preprint posted in October 2025, IBM researchers reported decoding the gross code's memory circuits on FPGAs in under a microsecond per round, for circuit error rates below $3 \times 10^{-3}$.

The [GPU-in-the-loop](/posts/gpu-in-the-loop/) experiment on Quantinuum's Helios used Bring's code, a [[30,8,3]] code with 30 data qubits and 22 independent checks, to store eight logical qubits. Eight rotated surface codes of distance 3 would need 72 data qubits. Trapped ions can couple any pair of qubits, which makes such codes natural there, and the decoding was done by BP+OSD on GPUs.
:::

## Summary

- The rate of a code is $k/n$. qLDPC codes have checks of bounded weight and qubits in a bounded number of checks; the surface code is one, with rate falling like $1/d^2$.
- The Bravyi–Poulin–Terhal bound, $k d^2 = O(n)$ for local checks in two dimensions, says the surface code's rate is close to the best possible on a flat grid with short connections.
- Hypergraph products of classical LDPC codes give constant rate and distance of order $\sqrt n$; the surface code is the product of two repetition codes. Good qLDPC codes, found in 2021, reach linear distance.
- IBM's bivariate bicycle codes have checks of weight 6. The [[144,12,12]] gross code stores 12 logical qubits in 288 physical qubits, with a simulated threshold near 0.8%.
- The costs are longer connections, harder decoding and harder logical gates. Trapped ions and neutral atoms suit such codes; superconducting chips need new wiring.

## Exercises

::: exercise 1 · Warm-up
Compute the rate of a distance-12 rotated surface code with check qubits counted, and of the gross code with check qubits counted. By what factor do they differ?

::: solution
Surface code: $1/287 \approx 0.0035$. Gross code: $12/288 = 1/24 \approx 0.042$. The ratio is $287/24 \approx 12$.
:::
:::

::: exercise 2 · Warm-up
Confirm that the rotated surface code is a qLDPC family: give the largest check weight and the largest number of checks any data qubit belongs to, and say why neither grows with $d$.

::: solution
Checks have weight 4 in the bulk and 2 on the edges. A data qubit in the bulk is a corner of four squares, so it lies in four checks; on the edges fewer. Both numbers come from the local geometry of a square grid and do not depend on the size of the patch.
:::
:::

::: exercise 3 · Core
Compute $k d^2 / n$, with $n$ the number of data qubits, for the rotated surface code at distances 6, 12 and 18, and for the bivariate bicycle codes [[72,12,6]], [[144,12,12]] and [[288,12,18]]. What does the trend say about laying the bicycle codes out with short connections?

::: solution
Surface code: $d^2/d^2 = 1$ at every distance. Bicycle codes: $12 \times 36 / 72 = 6$, $12 \times 144 / 144 = 12$, $12 \times 324 / 288 = 13.5$. The surface code's value stays constant, as the bound allows. The bicycle codes' value grows along the family, which the bound forbids for any family with checks of bounded range on a flat grid. So their checks must reach farther as the codes grow.
:::
:::

::: exercise 4 · Core
The repetition code of length $d$ has a $(d - 1) \times d$ check matrix of full rank. Use the hypergraph product formula to find $n$, $k$ and the distance of the product of two such codes, and compare with the number of data qubits in a rotated surface code of the same distance.

::: solution
$n = d \cdot d + (d-1)(d-1) = d^2 + (d-1)^2 = 2d^2 - 2d + 1$, $k = 1 \cdot 1 = 1$, distance $d$. This is the original, unrotated surface code. The rotated version stores the same qubit with the same distance in $d^2$ data qubits, about half as many.
:::
:::

::: exercise 5 · Core
Store 200 logical qubits at distance 12. Compute the physical qubits needed with surface-code patches, and with gross-code blocks, counting check qubits in both. Why is this not the size of a machine that computes with them?

::: solution
Surface code: $200 \times 287 = 57{,}400$. Gross code: $\lceil 200/12 \rceil = 17$ blocks of 288, which is 4,896. The ratio is about 12. A machine that computes also needs qubits to act on single logical qubits, to route operations between blocks, and to make magic states, none of which is counted here.
:::
:::

::: exercise 6 · Challenge
Bring's code is a [[30,8,3]] code with 22 independent checks. Compare its data qubits, and its data plus check qubits with one check qubit per check, with eight rotated surface codes of distance 3. What property of trapped-ion machines makes the comparison relevant there?

::: solution
Bring's code: 30 data qubits, $30 + 22 = 52$ with check qubits. Eight distance-3 patches: $8 \times 9 = 72$ data qubits, $8 \times 17 = 136$ with check qubits. Bring's code uses well under half. Its checks connect qubits that would be far apart on any flat layout, which a fixed superconducting chip with neighbour-only couplers cannot easily provide. In a trapped-ion machine, ions can be moved and any pair can be made to interact, so the layout costs little.
:::
:::

::: exercise 7 · Challenge
A gross-code block holds 12 logical qubits, and its logical operators have weight at least 12. Explain why applying the same single-qubit gate to all 144 data qubits cannot be used to act on just one of the 12 logical qubits. Describe two ways a machine could act on one of them.

::: solution
A gate applied to every data qubit acts on the whole block. If it maps the code to itself at all, it acts on all 12 logical qubits together, in a way fixed by the code's structure, and it cannot single one out. One way to address a single logical qubit is to measure a logical Pauli product involving it, using an extra system of qubits joined to the block, in the spirit of lattice surgery; sequences of such measurements give Clifford gates, and with magic states, T gates. Another is to move the logical qubit's state into a separate code, such as a surface-code patch, by teleportation, act on it there, and move it back.
:::
:::
