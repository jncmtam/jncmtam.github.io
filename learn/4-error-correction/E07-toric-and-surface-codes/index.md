---
id: E07
title: Toric and surface codes
slug: toric-and-surface-codes
headline: ["Draw the qubits on a doughnut.", "An error must circle it to do harm."]
dek: "In July 1997 Alexei Kitaev described a code whose qubits sit on the edges of a grid drawn on a torus, with every check involving four neighbouring qubits. Errors in it are strings, a check lights only where a string ends, and only a string that wraps all the way around changes the encoded information. The next year the torus was cut open into a flat patch: the surface code, the code of Google's error-correction experiments. This lesson constructs both and shows why making the patch bigger protects the qubit better without making any check larger."
keywords: ["toric code", "surface code", "rotated surface code", "topological code", "Kitaev", "star operator", "plaquette operator", "anyons", "error strings", "logical operator", "boundaries", "code distance", "local checks", "measure qubits"]
level: L2
minutes: 60
date: 2026-12-08
before: "Lesson 4.4 for stabilizer generators, logical operators and distance."
prereqs: [E04]
objectives:
  - Build the toric code from star and plaquette operators, show that they commute, and count its logical qubits
  - Explain why error chains light checks only at their ends and why only chains that wrap around the torus are logical operators
  - Describe the rotated surface code of distance $d$, its $d^2$ data qubits and $d^2 - 1$ checks, and its logical operators running between opposite edges
  - Explain why the distance grows with the size of the patch while every check stays local
posts: []
reading:
  - ref: kitaev-2003
    where: "The opening sections"
    why: "The toric code as first described, with qubits on the edges of a lattice on a torus and errors as pairs of anyons."
  - ref: bravyi-kitaev-1998
    where: "The paper"
    why: "The torus cut open: a planar code with boundaries, the ancestor of the surface code."
  - ref: dennis-2002
    where: "The sections on the toric code and on error chains"
    why: "The surface code as a quantum memory, error chains, and repeated measurement of noisy checks."
  - ref: fowler-2012
    where: "The first half"
    why: "A long, practical introduction to the surface code as hardware groups use it, free on the arXiv."
  - ref: acharya-2023
    where: "Figure 1"
    why: "A distance-5 surface code on 49 superconducting qubits: the layout of data and measure qubits shown in this lesson."
quiz:
  - q: "In the toric code, how many qubits does each star or plaquette check act on?"
    options: ["2", "3", "It grows with the size of the lattice", "4"]
    answer: 3
    why: "Each vertex of a square lattice touches four edges and each face is bounded by four edges. The checks stay at weight 4 however large the lattice is."
  - q: "A string of Z errors runs along five edges of the toric code's lattice. Which checks light up?"
    options: ["All the stars it touches", "Only the two stars at its ends", "Every plaquette it crosses", "None"]
    answer: 1
    why: "A star in the middle of the string touches two of its edges, and two Z's on one star cancel. Only the stars at the ends touch an odd number of the string's edges."
  - q: "Which Z strings in the toric code act as logical operators?"
    options: ["Any string of length at least 2", "Closed loops around a single plaquette", "Strings with two ends", "Closed loops that wrap around the torus, which cannot be shrunk to a point"]
    answer: 3
    why: "A string with ends lights checks. A closed loop that can be shrunk is a product of checks and does nothing. A loop that wraps around the torus lights nothing and is not a product of checks, so it changes the encoded state."
  - q: "How many physical qubits does a rotated surface code of distance 7 use, counting one measure qubit per check?"
    options: ["49", "97", "73", "101"]
    answer: 1
    why: "$d^2 = 49$ data qubits and $d^2 - 1 = 48$ checks, each with its own measure qubit: $2d^2 - 1 = 97$."
  - q: "Why does a larger surface code protect better, even though its checks are no larger?"
    options: ["It measures each check more often", "Larger codes have fewer errors per qubit", "It does not: the protection is fixed by the check weight", "A logical error needs a chain of errors stretching across the patch, and the patch is wider"]
    answer: 3
    why: "The distance equals the width of the patch. For a decoder to be fooled, errors must cover about half of a path across it, so the chance of failure falls steeply as the patch grows."
---

On 9 July 1997, Alexei Kitaev posted a paper with a striking title: "Fault-tolerant quantum computation by anyons". In it he described a code built on a grid drawn on the surface of a torus, a doughnut, with a qubit on every edge. Each check involved only the four qubits around a vertex or around a square, and the encoded information was stored in the way the whole surface was wrapped. An error could change it only by stretching all the way around the torus.
{: .lead-in }

The codes of Lessons 4.3 to 4.5 have checks that reach across the whole block: Shor's code has checks on six qubits, and the Steane code's checks link qubits with no natural geometry. On a chip, where each qubit is wired only to its neighbours, that is hard to build. Kitaev's code needs only neighbours, and its protection grows with the size of the grid while every check stays at four qubits.

In the autumn of 1998, Sergey Bravyi and Kitaev, and separately Michael Freedman and David Meyer, showed how to cut the torus open into a flat patch with edges. That flat version is the **surface code**. It has been run on superconducting chips and on arrays of neutral atoms, and it is the code of Google's experiments described at the end of this lesson.

## The toric code

Draw an $L \times L$ square grid on a torus, so that the right edge joins the left and the top joins the bottom. Put a qubit on every edge: $2L^2$ qubits in all.

::: definition Toric code
For each vertex $v$, the **star** operator $A_v$ is the product of X on the four edges that meet at $v$. For each face $p$, the **plaquette** operator $B_p$ is the product of Z on the four edges around $p$. The **toric code** is the stabilizer code generated by all stars and all plaquettes.
:::

A star and a plaquette either share no edge or share exactly two, where the vertex lies on the corner of the face, so they always commute. Two stars commute because they contain only X's, and two plaquettes because they contain only Z's.

There are $L^2$ stars and $L^2$ plaquettes, but they are not independent. Every edge belongs to exactly two stars, so the product of all the stars is the identity, and likewise for the plaquettes. That leaves $2L^2 - 2$ independent generators on $2L^2$ qubits, and the code encodes $k = 2$ logical qubits.

## Errors are strings

A Z error on one edge anticommutes with the two stars at the ends of that edge. Put Z errors on a path of edges. A star in the middle of the path touches two of its edges, and the two clashes cancel; only the stars at the two ends touch the path once. So a chain of Z errors lights exactly two checks, at its endpoints. X errors behave the same way on the dual lattice, lighting the plaquettes at the ends of a chain that crosses edges.

::: result Checks see only the ends of error chains
In the toric code a chain of Z errors lights the stars at its endpoints and nothing else, and a chain of X errors lights the plaquettes at its endpoints. A closed chain lights nothing.
:::

Kitaev described the lit checks as particles, **anyons**, created in pairs by an error and moved apart as the chain grows. The picture is useful: a decoder sees particles and must guess the strings that joined them.

Closed chains come in two kinds. A loop that can be shrunk to a point, such as the boundary of a group of faces, is a product of the plaquettes inside it, a stabilizer, and does nothing to encoded states. A loop that wraps around the torus cannot be written as a product of plaquettes. It lights no checks, yet it is not a stabilizer: it is a logical operator.

::: result Logical operators of the toric code
The logical Z operators are Z loops that wrap around the torus, one for each of the two directions, and the logical X operators are X loops on the dual lattice wrapping around it. The shortest such loop has length $L$, so the toric code has distance $L$: it is a $[[2L^2, 2, L]]$ code.
:::

Making the torus larger raises the distance without changing the checks. That is the defining feature of a **topological code**: what protects the information is the shape of the surface, which no local error can change.

## The surface code

A chip is flat, and joining its edges into a torus would need long wires. Cutting the torus open leaves a patch with boundaries, and the trick of Bravyi and Kitaev, and of Freedman and Meyer, was to choose the checks at the edges so that the patch still stores a qubit. Along two opposite edges the checks are arranged so that Z chains can end there without lighting anything, and along the other two, X chains can. A logical operator is then a chain that runs from one edge to the opposite one.

The version built in hardware today is the **rotated surface code**, drawn in the widget below. Data qubits sit on the corners of a $d \times d$ grid. Between them is a checkerboard of square checks, alternately X-type and Z-type, each acting on the four data qubits at its corners, and along each edge a row of half-checks acting on two.

::: definition Rotated surface code
The **rotated surface code** of distance $d$, for odd $d$, has $d^2$ data qubits and $d^2 - 1$ checks: $(d-1)^2$ of weight 4 in the bulk and $2(d-1)$ of weight 2 on the edges, half X-type and half Z-type. It is a $[[d^2, 1, d]]$ code. With one measure qubit per check it uses $2d^2 - 1$ physical qubits.
:::

In the widget's layout, X-type half-checks line the top and bottom edges and Z-type half-checks line the left and right edges. An X chain can therefore end on the top or bottom edge without lighting a Z check, and the logical $\bar X$ is a column of X's from top to bottom. The logical $\bar Z$ is a row of Z's from left to right. Each has weight $d$, and they cross at one qubit, so they anticommute, as a logical X and Z must.

<figure class="wg-fig">
<div class="wg" data-widget="surface" data-mode="play" data-d="5"><p class="wg-alt">Interactive rotated surface code of distance 3, 5 or 7. Data qubits sit on the corners of light X-check squares and dark Z-check squares. Clicking a data qubit adds an X or Z error, and the checks it clashes with light up. Decode pairs the lit checks and applies a correction; the logical operators are drawn as dashed lines.</p></div>
<figcaption><b>Try it.</b> With X errors selected, click a qubit in the middle: two dark checks light. Click the qubit next to it, so the errors form a chain, and watch the light move to the ends. Then build a whole column of X errors, top to bottom: every check goes dark, and the patch now holds a flipped qubit that no check can see. Finally add three scattered errors on a distance-7 patch and press Decode.</figcaption>
</figure>

## Why size protects

The decoder sees the lit checks, which mark the ends of error chains, and must guess which chains joined them. If it guesses chains that, together with the actual errors, form closed loops or end on matching edges, the leftover is a stabilizer and the qubit is safe. If its chains and the errors together run from one edge to the opposite one, the leftover is a logical operator and the qubit is flipped.

For a sensible decoder to be fooled, the actual errors must cover more than half of some path across the patch, so that the shorter explanation of the lit checks runs the wrong way. That takes at least $(d+1)/2$ errors, and if each qubit fails independently with probability $p$, the chance of that falls roughly like $p^{(d+1)/2}$. Each step up in distance multiplies the protection, provided $p$ is small enough. How small is the subject of Lesson 4.9, and how decoders make their guesses the subject of Lesson 4.8.

::: pitfall "Larger checks would protect better"
The surface code's checks are deliberately small: four qubits at most, all neighbours. Protection comes from the number of qubits a logical operator must cover, which grows with the patch, not from the size of any check. Small checks also keep the circuits that measure them short, so they introduce fewer faults.
:::

::: pitfall "A lit check means the qubit under it has an error"
A lit check marks the end of a chain, and its neighbouring qubits may well be fine. In the widget, a chain of four errors lights two checks, neither of which touches the middle two errors. The decoder has to infer the chain from its ends.
:::

## Measuring the checks

Each check has its own **measure qubit**, placed in the middle of its square. To measure a Z check, the measure qubit starts in $\ket{0}$, receives CNOTs from its four data qubits, and is read out; an X check uses the mirror-image circuit with Hadamards. All the checks of the patch are measured at once, in a **round** or **cycle**, and the rounds repeat for as long as the qubit is stored. The order of the four CNOTs matters, because a fault on a measure qubit partway through spreads to the data qubits it has yet to touch. Lesson 4.10 shows how the order is chosen so that such faults do no extra harm.

Measure qubits fail too, so a single round's syndrome cannot be trusted. Decoders compare each round with the one before and look for changes, which turns the two-dimensional problem of this lesson into a three-dimensional one in space and time. Lesson 4.8 takes this up.

::: lab Where this shows up
In 2023 Google Quantum AI reported a distance-5 surface code on 49 qubits of a 72-qubit chip, 25 data and 24 measure qubits, and compared it with distance-3 codes on 17 qubits. Over 25 cycles, the distance-5 code's error per cycle was 2.914%, against 3.028% averaged over the distance-3 codes: the first time a larger surface code had beaten a smaller one, but only just. The authors described their device as close to threshold.

In a paper posted in August 2024 and published in *Nature* in 2025, Google reported a distance-7 code on 101 qubits with an error of 0.143% per cycle, and found that each step of two in distance divided the error by 2.14. Lesson 4.9 explains why that ratio is the number to watch. Neutral atoms run surface codes too: in a paper published in December 2023, a team led from Harvard and working with QuEra reported surface codes of distance 3 to 7 on a reconfigurable array of atoms.
:::

## Summary

- The toric code puts $2L^2$ qubits on the edges of a grid on a torus, with weight-4 star (X) and plaquette (Z) checks. Two dependencies leave $k = 2$, and the code is $[[2L^2, 2, L]]$.
- Error chains light checks only at their ends. Closed loops that can be shrunk are stabilizers; loops that wrap around the torus are logical operators.
- The surface code cuts the torus into a flat patch with two kinds of edge. The rotated surface code of distance $d$ has $d^2$ data qubits, $d^2 - 1$ checks of weight 4 or 2, and $2d^2 - 1$ qubits in all.
- Logical operators run from one edge to the opposite one, so the distance grows with the patch while every check stays local.
- Checks are measured in repeated rounds with one measure qubit each, and decoders must work from the changing pattern of lit checks.

## Exercises

::: exercise 1 · Warm-up
For the toric code with $L = 3$ and $L = 5$, give the number of qubits, of independent checks and of logical qubits, and the distance.

::: solution
$L = 3$: 18 qubits, 9 stars and 9 plaquettes with two dependencies, so 16 independent checks, $k = 2$, $d = 3$. $L = 5$: 50 qubits, 48 independent checks, $k = 2$, $d = 5$.
:::
:::

::: exercise 2 · Warm-up
For the rotated surface code of distance 5, count the data qubits, the weight-4 checks, the weight-2 checks, and the total number of qubits with one measure qubit per check.

::: solution
25 data qubits; $(5-1)^2 = 16$ weight-4 checks and $2(5-1) = 8$ weight-2 checks, 24 in all; $25 + 24 = 49$ qubits, the size of Google's 2023 distance-5 code.
:::
:::

::: exercise 3 · Core
Show that a star and a plaquette of the toric code share either no edge or exactly two, and conclude that they commute.

::: solution
A star uses the four edges at a vertex $v$, and a plaquette the four edges around a face $p$. If $v$ is not a corner of $p$, none of the star's edges bounds $p$. If $v$ is a corner of $p$, exactly two of the edges at $v$ lie on the boundary of $p$: the two sides of the square that meet at that corner. Two shared positions mean two clashes between X and Z, an even number, so the operators commute.
:::
:::

::: exercise 4 · Core
Show that the product of all the plaquettes of the toric code is the identity. Why does this, together with the same fact for stars, give $k = 2$?

::: solution
Each edge borders exactly two faces, so in the product of all plaquettes every edge carries $Z^2 = I$. The plaquettes therefore satisfy one relation, and $L^2 - 1$ of them are independent; one can show there are no other relations. The same holds for the stars. That gives $2L^2 - 2$ independent generators on $2L^2$ qubits, and $k = 2L^2 - (2L^2 - 2) = 2$.
:::
:::

::: exercise 5 · Core
In the rotated surface code of distance 5, X errors sit on three data qubits in a horizontal line in the middle row. How many Z checks light? Now extend the line to the full row of five qubits. What happens, and is that row a logical operator?

::: solution
Two Z checks light, one near each end of the chain. Extending the line to the full row puts its ends against the left and right edges, which carry Z half-checks, and two of those light: a horizontal X row is not a logical operator in this layout. The logical $\bar X$ runs vertically, from the top edge to the bottom edge, where there are no Z checks, and a full column of X errors lights nothing. The widget lets you check both.
:::
:::

::: exercise 6 · Challenge
Show that the rotated surface code of distance $d$ has $(d-1)^2 + 2(d-1) = d^2 - 1$ checks, and confirm that this gives exactly one logical qubit. Why do no dependencies appear among the checks, unlike the toric code?

::: solution
$(d-1)^2 + 2(d-1) = d^2 - 2d + 1 + 2d - 2 = d^2 - 1$. With $d^2$ data qubits, $k = d^2 - (d^2 - 1) = 1$ if the checks are independent. On the torus, every edge sat in two stars, which made the product of all stars trivial. On the patch, qubits along the edges sit in only one check of a given type, so the product of all X checks, for example, still has X's on some edge qubits and is not the identity. No product of checks is trivial, so they are independent.
:::
:::

::: exercise 7 · Challenge
A computation needs 100 logical qubits, each a rotated surface code of distance 25, with one measure qubit per check. How many physical qubits does that take, and what fraction of them carry encoded information? What happens to this fraction as the distance grows?

::: solution
Each patch uses $2 \times 625 - 1 = 1249$ qubits, so 100 patches need 124,900 physical qubits, and the rate is $100/124{,}900 \approx 0.08\%$. The fraction is $1/(2d^2 - 1)$, which falls toward zero as $d$ grows. This is the price of local checks on a flat surface, and Lesson 4.13 shows a bound proving that any code with local checks in two dimensions pays a price of this kind, and how codes with longer-range checks escape it.
:::
:::
