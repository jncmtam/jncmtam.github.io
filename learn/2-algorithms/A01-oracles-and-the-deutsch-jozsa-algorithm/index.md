---
id: A01
title: Oracles and the Deutsch–Jozsa algorithm
slug: oracles-and-the-deutsch-jozsa-algorithm
headline: ["Ask a function a question once.", "Learn something no single classical query can."]
dek: "The first quantum algorithms were puzzles about hidden functions. You may ask a black box for values, and the cost is the number of questions. In 1985 David Deutsch found a question that a quantum computer answers with fewer queries than any classical one, and the idea he used, a phase picked up from the function and turned into an outcome by interference, runs through every algorithm in this part. This lesson builds the query model, the oracle as a reversible circuit, phase kickback, and the Deutsch–Jozsa algorithm, and says honestly what its speed-up is worth."
keywords: ["oracle", "query complexity", "black box", "phase kickback", "phase oracle", "Deutsch's algorithm", "Deutsch-Jozsa algorithm", "constant or balanced", "promise problem", "Hadamard transform", "quantum parallelism", "interference", "bitwise inner product"]
level: L1
minutes: 45
date: 2026-12-10
before: "Lesson 1.5 for CNOT and the kickback circuit, Lesson 1.4 for the Hadamard gate, and Lesson 0.6 for reversible circuits."
prereqs: [C05, F06]
objectives:
  - Describe the query model and write an oracle as the reversible operation |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩
  - Use phase kickback to turn the oracle into the phase (−1)^f(x) on the input register
  - Run Deutsch's algorithm and the Deutsch–Jozsa algorithm by hand, using the identity for n Hadamards on a basis state
  - Compare quantum, deterministic classical and randomized classical query counts, and say what the comparison does and does not show
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 1.4.3, Deutsch's algorithm, and Section 1.4.4, the Deutsch–Jozsa algorithm"
    why: "The standard textbook account, with the same circuit and the same Hadamard identity used here."
  - ref: cleve-1998
    where: "Sections 1 to 3"
    why: "The paper that put phase kickback at the centre and gave the one-query version of both algorithms taught today."
  - ref: deutsch-jozsa-1992
    where: "The whole paper, which is short"
    why: "The original statement of the constant-or-balanced problem and its exponential separation from exact classical algorithms."
  - ref: dewolf-notes
    where: "Chapter 2, The circuit model and the Deutsch–Jozsa algorithm"
    why: "A compact treatment with the query model stated carefully, including the randomized classical comparison."
quiz:
  - q: "In the query model, what is counted?"
    options: ["The number of gates in the circuit", "The number of qubits", "The number of times the black box is applied", "The running time in seconds"]
    answer: 2
    why: "The oracle is treated as a box whose inside you cannot read. Counting its uses makes lower bounds provable, which is why the first quantum speed-ups were stated this way."
  - q: "The oracle maps $|x\\rangle|y\\rangle \\to |x\\rangle|y \\oplus f(x)\\rangle$. What happens when the target qubit starts in $|-\\rangle$?"
    options: ["The input register picks up the phase $(-1)^{f(x)}$ and the target stays $|-\\rangle$", "The target becomes $|f(x)\\rangle$", "The input register is measured", "Nothing changes"]
    answer: 0
    why: "Flipping $|-\\rangle$ multiplies it by $-1$, so the oracle writes $f(x)$ into a sign. That sign sits on the input branch $|x\\rangle$, which is phase kickback."
  - q: "In the Deutsch–Jozsa algorithm, why does a balanced function never give the outcome $0\\ldots0$?"
    options: ["The oracle forbids it", "It does, with probability 1/2", "Measurement errors remove it", "The amplitude of $0\\ldots0$ is the average of $(-1)^{f(x)}$, which is 0 when half the signs are minus"]
    answer: 3
    why: "After the last layer of Hadamards the amplitude of the all-zero string is $\\frac{1}{2^n}\\sum_x (-1)^{f(x)}$. Equal numbers of $+1$ and $-1$ cancel exactly."
  - q: "How many queries does a deterministic classical algorithm need, in the worst case, to tell constant from balanced on $n$ bits?"
    options: ["1", "$2^{n-1}+1$", "$n$", "$2^n$"]
    answer: 1
    why: "After $2^{n-1}$ equal answers the function could still be balanced. One more query settles it."
  - q: "Why is the Deutsch–Jozsa speed-up not a practical advantage?"
    options: ["It needs too many qubits", "The quantum algorithm is probabilistic", "A randomized classical algorithm answers correctly with high probability after a few queries", "Balanced functions do not exist"]
    answer: 2
    why: "Ten random queries that all agree make a balanced function unlikely, with error at most $2^{-9}$. The exponential gap is only against algorithms that must never err."
---

In 1985 the Royal Society published a paper by David Deutsch, then at the University of Oxford, describing a universal quantum computer: a machine whose steps are quantum operations and which, he argued, could simulate any finite physical system. Near the end he gave an example of something it could do better than a classical machine. Given a function that takes one bit to one bit, decide whether its two values are equal or different. His procedure answered with a single use of the function, but only half the time; the other half it reported failure.
{: .lead-in }

In 1992 Deutsch and Richard Jozsa extended the puzzle to functions of many bits and made the answer certain, at the cost of a second use of the function. In 1998 Richard Cleve, Artur Ekert, Chiara Macchiavello and Michele Mosca showed that one use is enough and gave the circuit that every course now teaches. The same year, Jonathan Jones and Michele Mosca ran Deutsch's algorithm on two nuclear spins in a molecule of cytosine, one of the first quantum algorithms carried out on any physical system.

The problem is artificial and the advantage, as this lesson shows, is fragile. The mechanism is not. A function's values are written into phases, and a layer of Hadamard gates makes those phases interfere so that a global property of the function shows up in a single measurement. Bernstein–Vazirani, Simon, Shor and Grover all work this way.

## The query model

Many algorithms can be described as questions put to a function you cannot see inside. You give the box an input $x$ and it returns $f(x)$. The **query complexity** of a task is the number of questions needed. Everything else, the gates before and after the queries, is free in this accounting.

The model is a simplification, chosen because it allows proofs. Lower bounds on running time are almost never provable, while lower bounds on the number of queries often are. If a classical algorithm provably needs exponentially many queries and a quantum one needs few, that is a real separation, as long as you remember that the box itself must still be built.

A quantum computer cannot use a box that simply outputs $f(x)$ and discards $x$, because that would not be reversible (Lesson 0.6) and so not unitary. The standard fix keeps the input and adds the answer into a spare bit.

::: definition Oracle
For a function $f : \{0,1\}^n \to \{0,1\}$, the oracle $U_f$ acts on $n$ input qubits and one target qubit by
$$U_f\,|x\rangle|y\rangle = |x\rangle\,|y \oplus f(x)\rangle,$$
where $\oplus$ is addition mod 2. Applying $U_f$ twice undoes it, so it is its own inverse and unitary. One application counts as one query, whatever the input state.
:::

On a basis state the oracle is a classical reversible circuit: compute $f$, add the result to $y$, and clean up any scratch bits. On a superposition of inputs it acts on every branch at once, by linearity. That fact is often called quantum parallelism, and it is the source of a common misunderstanding taken up below.

## Phase kickback

Put the target qubit in $|-\rangle = (|0\rangle - |1\rangle)/\sqrt{2}$. If $f(x) = 0$ nothing happens. If $f(x) = 1$ the target is flipped, and flipping $|-\rangle$ gives $-|-\rangle$. In both cases
$$U_f\,|x\rangle|-\rangle = (-1)^{f(x)}\,|x\rangle|-\rangle.$$

The target never changes. The value of $f$ has become a sign on the branch $|x\rangle$, and since that sign is a number it can be attached to either factor. You met the two-qubit version in Lesson 1.5, where a CNOT with its target in $|-\rangle$ changed the phase of its control.

::: result Phase oracle
With the target in $|-\rangle$, one query acts on the input register as
$$O_f\,|x\rangle = (-1)^{f(x)}\,|x\rangle.$$
From here on the target is left out of the pictures and $O_f$ is treated as the query.
:::

A sign on one basis state is invisible to measurement in the computational basis. It becomes visible only when branches with different signs are combined, which is the job of the Hadamard gates.

## Deutsch's problem

Take one input bit. There are four functions: two constant, $f(x) = 0$ and $f(x) = 1$, and two balanced, $f(x) = x$ and $f(x) = 1 - x$. Classically you must look at both $f(0)$ and $f(1)$ to know whether they are equal.

The quantum circuit is H, query, H. Starting from $|0\rangle$:
$$|0\rangle \xrightarrow{H} \tfrac{1}{\sqrt2}\big(|0\rangle + |1\rangle\big) \xrightarrow{O_f} \tfrac{1}{\sqrt2}\big((-1)^{f(0)}|0\rangle + (-1)^{f(1)}|1\rangle\big).$$

If $f(0) = f(1)$ this is $\pm|+\rangle$, and the final H gives $\pm|0\rangle$. If they differ it is $\pm|-\rangle$, and the final H gives $\pm|1\rangle$. The measured bit is $f(0) \oplus f(1)$, with certainty, from one query. The overall sign is a global phase and does not matter.

What the circuit did not do is learn $f(0)$ or $f(1)$. It learned one bit about how they relate, and that is all one query can ever reveal here.

## The Deutsch–Jozsa algorithm

Now let $f$ take $n$ bits, with a promise: $f$ is either **constant**, the same on all $2^n$ inputs, or **balanced**, equal to 0 on exactly half of them. Decide which.

The circuit is $n$ Hadamards, one query, $n$ Hadamards, then measure. The key identity is what $n$ Hadamards do to a basis state:
$$H^{\otimes n}|x\rangle = \frac{1}{\sqrt{2^n}} \sum_{y} (-1)^{x\cdot y}\,|y\rangle, \qquad x \cdot y = x_1y_1 \oplus \cdots \oplus x_ny_n.$$
It follows from the one-qubit rule $H|x\rangle = (|0\rangle + (-1)^x|1\rangle)/\sqrt2$ applied to each qubit. For $x = 0\ldots0$ every sign is $+$, which gives the uniform superposition.

Step by step:
$$|0\rangle^{\otimes n} \xrightarrow{H^{\otimes n}} \frac{1}{\sqrt{2^n}}\sum_x |x\rangle \xrightarrow{O_f} \frac{1}{\sqrt{2^n}}\sum_x (-1)^{f(x)}|x\rangle \xrightarrow{H^{\otimes n}} \sum_y \Big(\frac{1}{2^n}\sum_x (-1)^{f(x) + x\cdot y}\Big)|y\rangle.$$

Look only at the outcome $y = 0\ldots0$. Its amplitude is
$$\frac{1}{2^n}\sum_x (-1)^{f(x)},$$
the average of the signs. For a constant function this is $+1$ or $-1$, so the outcome is all zeros with certainty. For a balanced function it is exactly 0, so all zeros never appears.

::: result Deutsch–Jozsa
One query decides constant or balanced with certainty: measure all $n$ qubits, and answer "constant" if and only if every bit is 0.
:::

<figure class="wg-fig">
<div class="wg" data-widget="oracle" data-mode="dj" data-n="3"><p class="wg-alt">Interactive Deutsch–Jozsa game. A hidden function on 3 or 4 input bits is either constant or balanced. A grid of buttons, one per input, lets you query the function classically one input at a time, revealing its value; a counter tracks your queries and says when the answer is certain. A button runs the quantum algorithm with one query and shows the exact probability of each measured string as a bar. Other buttons draw a new hidden function and reveal the current one.</p></div>
<figcaption><b>Try it.</b> Query inputs by hand until you are sure, and count the questions. Then run the quantum algorithm. For a balanced function, look at where the probability went: several strings can appear, but never 000. Draw new functions until you have seen both kinds.</figcaption>
</figure>

## What the speed-up is worth

A deterministic classical algorithm can be unlucky. After $2^{n-1}$ queries that all return 0, the function could still be balanced, with the other half all 1. It needs $2^{n-1} + 1$ queries to be certain. Against that, one quantum query is an exponential improvement.

Allow the classical algorithm a small chance of error and the gap closes. Query $k$ inputs chosen at random. If any two answers differ, the function is balanced, for sure. If all agree, answer "constant". For a balanced function, the chance that $k$ random queries all agree is at most $2^{1-k}$, so ten queries give an error below $0.2\%$ and twenty below one in half a million, independent of $n$.

So the Deutsch–Jozsa problem separates quantum from exact classical algorithms, and barely separates it from randomized ones. Its value is as the first clear example of the mechanism. Lesson 2.2 shows the same mechanism beating randomized algorithms too.

::: pitfall "A quantum computer evaluates the function on every input at once, so it knows all the values"
After the query the register does hold all $2^n$ values, as signs. Measuring it gives one input at random and loses the rest. The algorithm works because the final Hadamards turn one global property, the average sign, into the amplitude of a single outcome. Questions that need many independent values, such as listing $f$, get no help.
:::

## Building the oracle

The query model hides the cost of $U_f$, and real algorithms have to pay it. For a function given as a classical circuit, Lesson 0.6 showed how to make it reversible with Toffoli gates and scratch bits, then compute $f$, copy the answer into the target with a CNOT, and run the circuit backwards to clear the scratch bits. That last step matters: scratch bits left entangled with the input branches would spoil the interference that the algorithm relies on.

For Deutsch's one-bit problem the four oracles are tiny: nothing for $f = 0$; an X on the target for $f = 1$; a CNOT from input to target for $f(x) = x$; and a CNOT followed by an X for $f(x) = 1-x$.

::: lab Where this shows up
The query model is how Grover search (Lesson 2.6), Simon's problem (Lesson 2.2) and the period finding inside Shor's algorithm (Lesson 2.5) are first analysed, and phase kickback is the step that makes phase estimation work (Lesson 2.4). In a full algorithm the oracle becomes a large reversible circuit, often the most expensive part. For factoring, the oracle is modular exponentiation, and its Toffoli gates dominate the cost estimates of Lesson 2.12.
:::

## Summary

- In the query model, an algorithm is charged for each use of a black-box function. Quantum oracles are reversible: $U_f|x\rangle|y\rangle = |x\rangle|y \oplus f(x)\rangle$.
- With the target in $|-\rangle$, a query becomes the phase oracle $|x\rangle \to (-1)^{f(x)}|x\rangle$. This is phase kickback.
- Deutsch's algorithm finds $f(0) \oplus f(1)$ with one query. The Deutsch–Jozsa algorithm decides constant or balanced on $n$ bits with one query, because the all-zero outcome has amplitude equal to the average sign.
- Exact classical algorithms need $2^{n-1}+1$ queries, but randomized ones need only a handful for a small error, so the separation is a demonstration of the mechanism more than a useful speed-up.
- The superposition holds all values as signs, but a measurement returns one branch; interference extracts a global property, not a table.

## Exercises

::: exercise 1 · Warm-up
Write the four one-bit functions and, for each, the oracle $U_f$ as a circuit on two qubits using only X and CNOT.

::: solution
$f = 0$: no gates. $f = 1$: X on the target. $f(x) = x$: CNOT with the input as control and the target as target. $f(x) = 1 - x$: that CNOT followed by X on the target (or X on the input, CNOT, X on the input again).
:::
:::

::: exercise 2 · Warm-up
Check the identity $H^{\otimes 2}|10\rangle = \frac12\sum_y (-1)^{x\cdot y}|y\rangle$ by writing out all four terms.

::: solution
$H|1\rangle H|0\rangle = \frac12(|0\rangle - |1\rangle)(|0\rangle + |1\rangle) = \frac12(|00\rangle + |01\rangle - |10\rangle - |11\rangle)$. With $x = 10$: $x\cdot 00 = 0$, $x\cdot 01 = 0$, $x \cdot 10 = 1$, $x\cdot 11 = 1$, which gives the same signs.
:::
:::

::: exercise 3 · Core
Run Deutsch's algorithm for $f(x) = 1 - x$ step by step, keeping the target qubit, starting from $|0\rangle|1\rangle$ and applying H to both qubits first. Show where the phase appears.

::: solution
After the Hadamards: $\frac{1}{\sqrt2}(|0\rangle + |1\rangle)|-\rangle$. The oracle flips the target when $f(x) = 1$, that is for $x = 0$: $\frac{1}{\sqrt2}(-|0\rangle + |1\rangle)|-\rangle = -|-\rangle|-\rangle$. The final H on the input gives $-|1\rangle|-\rangle$, so the input reads 1: the two values differ. The phase came from flipping $|-\rangle$ on the branch $x = 0$.
:::
:::

::: exercise 4 · Core
For $n = 2$ and the balanced function with $f(00) = f(11) = 0$ and $f(01) = f(10) = 1$, find the full output distribution of the Deutsch–Jozsa circuit.

::: solution
$f(x) = x_1 \oplus x_2 = 11 \cdot x$. The amplitude of $y$ is $\frac14\sum_x (-1)^{(11\oplus y)\cdot x}$, which is 1 when $y = 11$ and 0 otherwise. The output is $11$ with certainty. A balanced function of the form $s\cdot x$ always returns $s$, which is the subject of Lesson 2.2.
:::
:::

::: exercise 5 · Core
A randomized classical algorithm queries $k$ inputs chosen independently and uniformly, and answers "constant" if all values agree. Show that it never errs on a constant function and errs on a balanced function with probability $2^{1-k}$. How many queries give an error below $10^{-6}$?

::: solution
On a constant function all values agree, so the answer is right. On a balanced function the values agree only if all $k$ queries land in the 0 half or all in the 1 half: $2 \cdot (1/2)^k = 2^{1-k}$. (Sampling without repetition makes it slightly smaller.) $2^{1-k} < 10^{-6}$ needs $k \geq 21$.
:::
:::

::: exercise 6 · Challenge
Suppose the promise is broken: $f$ is 1 on exactly a quarter of the inputs. What is the probability that the Deutsch–Jozsa circuit outputs all zeros? Express the general answer in terms of the fraction $p$ of inputs with $f(x) = 1$.

::: solution
The amplitude of all zeros is the average sign, $(1-p)\cdot 1 + p\cdot(-1) = 1 - 2p$, so the probability is $(1-2p)^2$. For $p = 1/4$ it is $1/4$. The circuit estimates how far $f$ is from balanced, which is one way to see that it measures a single global quantity.
:::
:::

::: exercise 7 · Challenge
The oracle leaves scratch qubits behind: $|x\rangle|0\rangle|0\rangle \to |x\rangle|f(x)\rangle|g(x)\rangle$, where $g(x)$ is garbage from the computation and differs between inputs. Show that the Deutsch–Jozsa circuit can then fail on a constant function.

::: solution
With garbage, the state after the query is $\frac{1}{\sqrt{2^n}}\sum_x (-1)^{f(x)}|x\rangle|g(x)\rangle$. If all $g(x)$ are different and orthogonal, the input register is in an equal mixture of basis states, with no coherence left between branches. The final Hadamards then give every outcome with probability $2^{-n}$, so even a constant function yields all zeros only rarely. The garbage records which branch was taken, which destroys the interference; uncomputing it is required.
:::
:::
