---
id: A02
title: Bernstein–Vazirani and Simon
slug: bernstein-vazirani-and-simon
headline: ["A hidden string in one query.", "A hidden period in a handful."]
dek: "Deutsch–Jozsa beat only computers that must never err. Two problems from 1993 and 1994 went further. Bernstein and Vazirani recovered an n-bit secret with one query where any classical method needs n, and Daniel Simon found a hidden period with about n queries where any classical method, even a lucky randomized one, needs about the square root of 2 to the n. Simon's paper was turned down by one conference and then set Peter Shor on the road to factoring. This lesson works through both algorithms and the idea that links them to Shor: the Hadamard transform is a Fourier transform, and it finds hidden periods."
keywords: ["Bernstein-Vazirani algorithm", "Simon's algorithm", "hidden string", "hidden period", "Hadamard transform", "Fourier transform over bit strings", "bitwise inner product", "linear equations mod 2", "birthday bound", "exponential separation", "hidden subgroup problem", "quantum period finding", "superposition attacks"]
level: L1
minutes: 50
date: 2026-12-10
before: "Lesson 2.1 for oracles, phase kickback and the identity for n Hadamards on a basis state."
prereqs: [A01]
objectives:
  - Recover the hidden string of f(x) = s · x with one query, and explain why classical algorithms need n
  - Run Simon's algorithm and show that each run returns a uniformly random y with y · s = 0
  - Solve for s from the measured strings by linear algebra mod 2, and estimate how many runs that takes
  - Use the birthday bound to show that classical algorithms need about 2^(n/2) queries, and place Simon's problem inside the hidden subgroup problem
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 5.4, General applications of the quantum Fourier transform, including the hidden subgroup problem"
    why: "Places Simon's problem, period finding and discrete logarithms under one framework."
  - ref: simon-1997
    where: "Sections 1 to 3"
    why: "Simon's own statement of the problem, the algorithm and the classical lower bound."
  - ref: bernstein-vazirani-1997
    where: "Section 1 and the section on recursive Fourier sampling"
    why: "The paper that introduced the hidden-string problem and formalized quantum complexity classes."
  - ref: shor-physics-today
    where: "The whole interview"
    why: "Shor's own account of how Simon's paper led him to discrete logarithms and factoring."
  - ref: kaplan-2016
    where: "Sections 1 and 2"
    why: "A modern use of Simon's algorithm: attacks on symmetric cryptography by an adversary who can query in superposition."
quiz:
  - q: "For $f(x) = s \\cdot x \\bmod 2$, what does the phase oracle produce from the uniform superposition?"
    options: ["The state $H^{\\otimes n}|s\\rangle$", "The state $|s\\rangle$", "A random basis state", "The uniform superposition again"]
    answer: 0
    why: "The phases $(-1)^{s\\cdot x}$ are exactly the amplitudes of $H^{\\otimes n}|s\\rangle$, so one more layer of Hadamards returns $|s\\rangle$."
  - q: "Why does any classical algorithm need $n$ queries to find $s$ in the Bernstein–Vazirani problem?"
    options: ["It needs $2^n$", "Classical computers cannot compute inner products", "Because of the birthday bound", "Each query returns one bit, and $s$ has $n$ unknown bits"]
    answer: 3
    why: "A classical query returns $s\\cdot x$, a single bit, and there are $2^n$ possible strings. Fewer than $n$ bits of answers cannot single one out."
  - q: "In Simon's algorithm, which strings $y$ can a single run return?"
    options: ["Only $s$", "Uniformly random strings with $y\\cdot s = 0$", "Any string, uniformly", "Strings with $y \\cdot s = 1$"]
    answer: 1
    why: "The two branches $|x_0\\rangle$ and $|x_0 \\oplus s\\rangle$ interfere. Their contributions to $y$ cancel when $y\\cdot s = 1$ and add when $y \\cdot s = 0$."
  - q: "A classical algorithm has queried $q$ random inputs of a Simon function on $n$ bits. Roughly when does it expect its first collision?"
    options: ["When $q$ is about $n$", "When $q$ is about $2^n$", "When $q$ is about $2^{n/2}$", "Never"]
    answer: 2
    why: "Each pair of queries collides with probability about $2^{-n}$, and $q$ queries make about $q^2/2$ pairs. That is the birthday bound."
  - q: "What do Simon's problem, period finding over the integers and the discrete logarithm have in common?"
    options: ["All are hidden subgroup problems over abelian groups, solved by a quantum Fourier transform", "All are NP-complete", "All need Grover search", "None has a known classical algorithm"]
    answer: 0
    why: "In each, a function is constant on the cosets of a hidden subgroup. Fourier sampling over the group reveals the subgroup, and for abelian groups this is efficient."
---

Peter Shor has described how the road to his factoring algorithm began with a rejection. He was on the program committee of the Symposium on Theory of Computing when a paper by Daniel Simon came up for decision. Shor thought it a very good paper; the committee turned it down. He kept thinking about it. Simon's algorithm found a hidden period in a function, and Shor knew that periods are at the heart of the discrete logarithm problem, on which much of public-key cryptography rested.
{: .lead-in }

Shor found a quantum algorithm for discrete logarithms first, and then one for factoring. Simon resubmitted his paper, and both appeared at the Symposium on Foundations of Computer Science in Santa Fe in November 1994.

A year earlier Ethan Bernstein and Umesh Vazirani had given a cleaner puzzle in the same spirit: an $n$-bit secret hidden in a function, recovered with a single quantum query. Their paper also set up the formal definitions of quantum complexity that Part 6 uses.

This lesson does both. The first shows that the Hadamard layer from Lesson 2.1 is a Fourier transform. The second shows what a Fourier transform is good for: finding a hidden period that classical methods can only stumble upon.

## The Hadamard transform is a Fourier transform

Lesson 2.1 used the identity
$$H^{\otimes n}|s\rangle = \frac{1}{\sqrt{2^n}} \sum_{x} (-1)^{s\cdot x}\,|x\rangle.$$

Read it as a change of basis. The states on the right, one for each $s$, are orthonormal, and they are the "waves" of the group of $n$-bit strings under addition mod 2: the sign $(-1)^{s\cdot x}$ flips each time $x$ moves along a direction where $s$ has a 1. The string $s$ plays the role of a frequency. Measuring after $H^{\otimes n}$ reads off which frequency a state contains.

Lesson 2.3 builds the same transform for the integers mod $2^n$, where the waves are complex phases instead of signs. Every algorithm in this part up to Shor uses one or the other.

## Bernstein–Vazirani: a hidden string

The function is $f(x) = s \cdot x \bmod 2$ for an unknown $n$-bit string $s$. Find $s$.

The circuit is the one from Deutsch–Jozsa: Hadamards, one phase query, Hadamards. After the query the state is
$$\frac{1}{\sqrt{2^n}}\sum_x (-1)^{s\cdot x}\,|x\rangle = H^{\otimes n}|s\rangle,$$
and since $H^{\otimes n}$ is its own inverse, the final layer returns exactly $|s\rangle$.

::: result Bernstein–Vazirani
One query to $f(x) = s\cdot x$ followed by measurement in the Hadamard basis returns $s$ with certainty. Every classical algorithm, deterministic or randomized, needs $n$ queries.
:::

The classical bound is a counting argument. A query returns one bit, $s \cdot x$. With fewer than $n$ answers, at least two strings $s$ are consistent with everything seen, and no algorithm can tell them apart. Querying $100\ldots0$, $010\ldots0$ and so on reads $s$ one bit at a time, which shows $n$ is enough.

A factor of $n$ is a modest gain. Bernstein and Vazirani used the problem as a building block: in **recursive Fourier sampling**, each value of an outer function is itself the hidden string of an inner one, several levels deep. The quantum advantage compounds level by level, and the result was the first oracle problem where quantum algorithms beat randomized classical ones by more than any polynomial.

<figure class="wg-fig">
<div class="wg" data-widget="oracle" data-mode="bv" data-n="4"><p class="wg-alt">Interactive Bernstein–Vazirani game. A hidden string s of 3 or 4 bits defines f(x) = s · x mod 2. A grid of buttons queries f one input at a time and a readout counts how many strings are still consistent with the answers. A button runs the quantum algorithm with one query and shows the exact probability of each measured string. You can also set s yourself bit by bit, or reveal it.</p></div>
<figcaption><b>Try it.</b> Query a few inputs and watch how many strings still fit. Querying 1000, 0100, 0010 and 0001 reads s directly. Then run the quantum algorithm: all the probability lands on one string. Set s yourself and check that the output follows it.</figcaption>
</figure>

## Simon's problem: a hidden period

Now the function returns strings: $f : \{0,1\}^n \to \{0,1\}^n$. The promise is that there is a non-zero string $s$ with
$$f(x) = f(y) \iff y = x \text{ or } y = x \oplus s.$$
So $f$ is two-to-one, and it repeats with "period" $s$ under addition mod 2. Find $s$.

Classically, the only useful event is a collision: two inputs with the same output, whose xor is $s$. Without one, the outputs seen are all distinct and say nothing about $s$.

### One run of the circuit

Use two registers of $n$ qubits and the oracle $U_f|x\rangle|z\rangle = |x\rangle|z \oplus f(x)\rangle$.

1. Apply $H^{\otimes n}$ to the first register: $\frac{1}{\sqrt{2^n}}\sum_x |x\rangle|0\rangle$.
2. Query: $\frac{1}{\sqrt{2^n}}\sum_x |x\rangle|f(x)\rangle$.
3. Measure the second register. You see some value $f(x_0)$, and the first register is left with the two inputs that give it:
$$\tfrac{1}{\sqrt2}\big(|x_0\rangle + |x_0 \oplus s\rangle\big).$$
4. Apply $H^{\otimes n}$ and measure the first register.

The amplitude of outcome $y$ after step 4 is
$$\frac{1}{\sqrt{2^{n+1}}}\Big((-1)^{x_0\cdot y} + (-1)^{(x_0\oplus s)\cdot y}\Big) = \frac{(-1)^{x_0\cdot y}}{\sqrt{2^{n+1}}}\Big(1 + (-1)^{s\cdot y}\Big).$$

When $s \cdot y = 1$ the two terms cancel. When $s\cdot y = 0$ they add, giving probability $2/2^n$ to each of the $2^{n-1}$ such strings.

::: result One run of Simon's circuit
Each run uses one query and returns a uniformly random $y$ with $y \cdot s = 0$. The value $x_0$ is random and unknown, but it only enters as a sign, which measurement cannot see.
:::

Step 3 is not needed. If you never measure the second register, the first register is in an equal mixture of the pairs $\{x_0, x_0 \oplus s\}$, each of which gives the same distribution. The measurement only makes the analysis easier to read.

### From equations to s

Each run gives a linear equation mod 2: $y_1 s_1 \oplus \cdots \oplus y_n s_n = 0$. With $n - 1$ linearly independent equations there is exactly one non-zero solution, found by Gaussian elimination mod 2 in time polynomial in $n$.

How many runs does that take? While you hold $k < n-1$ independent equations, they span $2^k$ of the $2^{n-1}$ possible outcomes, so a new run adds a new equation with probability $1 - 2^{k-(n-1)}$. Summing the expected waiting times gives fewer than $n + 1$ runs on average, and $O(n)$ runs with high probability.

<figure class="wg-fig">
<div class="wg" data-widget="oracle" data-mode="simon" data-n="4"><p class="wg-alt">Interactive Simon's problem. A hidden non-zero string s of 3 or 4 bits defines a two-to-one function that gives the same letter to x and x xor s. A grid of buttons queries the function one input at a time and reports a collision when two inputs share a letter. A button runs the quantum circuit once: it shows the probability of each outcome, half of them zero, and records the measured y. A list keeps the measured strings and the non-zero strings s still consistent with all of them.</p></div>
<figcaption><b>Try it.</b> Query inputs by hand until two share a letter, and count the queries. Then run the quantum circuit several times. Each run measures a y with y · s = 0, and the list of strings that could still be s shrinks until one is left.</figcaption>
</figure>

## Why classical algorithms need about 2^(n/2) queries

Suppose a classical algorithm has made $q$ queries and seen no collision. Every unqueried pair is still equally likely to be the hidden pair, so the next query collides with one of the earlier ones with probability at most about $q / 2^n$. Summed over $q$ queries, the chance of any collision is at most about
$$\frac{q^2}{2^{n+1}},$$
which is small until $q$ approaches $2^{n/2}$. This is the **birthday bound**, named after the fact that 23 people are enough for a better-than-even chance of a shared birthday among 365 days.

Simon proved that no classical algorithm, even a randomized one that may err with small probability, does better than about $2^{n/2}$ queries. Against $O(n)$ quantum queries this was the first exponential separation between quantum and randomized classical computation, in the query model.

::: pitfall "Simon's algorithm finds collisions in any function"
It finds the hidden period only under the promise that collisions come in the pattern $x$ and $x \oplus s$. For a general two-to-one function, or a hash function, finding a collision quantumly takes about $2^{n/3}$ queries in the query model, a far smaller gain. The algorithm exploits a structure, and the structure must be there.
:::

## The hidden subgroup problem

Simon's problem has a pattern that recurs. The strings $\{0, s\}$ form a subgroup of the $n$-bit strings under xor, and $f$ is constant on each coset $\{x, x \oplus s\}$ and different on different cosets. The task is to find the subgroup.

::: definition Hidden subgroup problem
Given a group $G$ and a function $f$ on $G$ that is constant on the cosets of an unknown subgroup $K$ and distinct on different cosets, find $K$.
:::

The same recipe solves it whenever $G$ is abelian: prepare a superposition over $G$, query, apply the Fourier transform of $G$, and measure. Each outcome is a random element of the subgroup "orthogonal" to $K$, and a few of them pin $K$ down.

<div class="table-wrap" markdown="1">

| Problem | Group | Hidden subgroup | Fourier transform |
|---|---|---|---|
| Simon | $n$-bit strings under xor | $\{0, s\}$ | $H^{\otimes n}$ |
| Period finding, inside Shor (Lesson 2.5) | integers under addition | multiples of the period $r$ | QFT mod $2^n$ (Lesson 2.3) |
| Discrete logarithm | pairs of integers mod $N$ | a line whose slope is the logarithm | QFT on two registers |

</div>

For non-abelian groups the question is mostly open. Graph isomorphism reduces to a hidden subgroup problem over the symmetric group, and a problem about short vectors in lattices relates to the dihedral group; no efficient quantum algorithm is known for either. This matters for Part 7, because some post-quantum cryptography rests on lattice problems.

::: lab Where this shows up
Simon's algorithm has a second life in symmetric cryptography. Kaplan, Leurent, Leverrier and Naya-Plasencia showed in 2016 that many standard authentication modes, CBC-MAC and GCM among them, are broken by Simon's algorithm if an attacker can query the secret-keyed function in superposition. Real systems do not usually offer such access, so the result defines a strong security model rather than a practical break, and it shaped the design of schemes meant to survive it. The direct line from Simon to Shor runs through Lessons 2.3 to 2.5.
:::

## Summary

- $H^{\otimes n}$ is the Fourier transform for $n$-bit strings under xor; measuring after it reads off a "frequency" $s$.
- Bernstein–Vazirani: the phase oracle for $s\cdot x$ prepares $H^{\otimes n}|s\rangle$, so one query and one Hadamard layer return $s$. Classical algorithms need $n$ queries.
- Simon: each run returns a random $y$ with $y\cdot s = 0$; fewer than $n+1$ runs on average give $n-1$ independent equations, which determine $s$.
- Classical algorithms need about $2^{n/2}$ queries, by the birthday bound. This was the first exponential separation from randomized classical algorithms.
- Simon's problem, period finding and discrete logarithms are hidden subgroup problems over abelian groups, all solved by Fourier sampling.

## Exercises

::: exercise 1 · Warm-up
For $n = 3$ and $s = 101$, list $f(x) = s\cdot x$ for all eight inputs. Which three classical queries determine $s$?

::: solution
$f(x) = x_1 \oplus x_3$: $f(000) = 0$, $f(001) = 1$, $f(010) = 0$, $f(011) = 1$, $f(100) = 1$, $f(101) = 0$, $f(110) = 1$, $f(111) = 0$. Querying $100$, $010$ and $001$ returns $s_1 = 1$, $s_2 = 0$, $s_3 = 1$.
:::
:::

::: exercise 2 · Warm-up
For $n = 3$ and $s = 110$, list the strings $y$ that Simon's circuit can return.

::: solution
$y \cdot s = y_1 \oplus y_2 = 0$: $000$, $001$, $110$, $111$, each with probability $1/4$.
:::
:::

::: exercise 3 · Core
Two runs of Simon's circuit on 3 bits return $y = 011$ and $y = 111$. Find $s$.

::: solution
$s_2 \oplus s_3 = 0$ and $s_1 \oplus s_2 \oplus s_3 = 0$. The second minus the first gives $s_1 = 0$, so $s_2 = s_3$, and $s \neq 000$ forces $s = 011$.
:::
:::

::: exercise 4 · Core
Show that after the query in Bernstein–Vazirani, measuring in the computational basis (with no final Hadamards) gives a uniformly random string. What does this say about where the information about $s$ is stored?

::: solution
The state is $\frac{1}{\sqrt{2^n}}\sum_x (-1)^{s\cdot x}|x\rangle$; every amplitude has magnitude $2^{-n/2}$, so every outcome has probability $2^{-n}$. The information about $s$ is entirely in the relative signs, which only an interfering measurement, the Hadamard layer, can read.
:::
:::

::: exercise 5 · Core
For $n = 4$, compute the expected number of runs of Simon's circuit needed to collect three independent equations.

::: solution
The outcomes live in a space of $2^3 = 8$ strings. With $k$ independent equations, a new run adds one with probability $1 - 2^k/8$, so the expected waits are $1/(1 - 1/8)$, $1/(1 - 2/8)$ and $1/(1 - 4/8)$ for $k = 0, 1, 2$. (The first run is useless only if it returns $0000$, probability $1/8$.) Total: $8/7 + 4/3 + 2 \approx 4.48$ runs.
:::
:::

::: exercise 6 · Challenge
Make the birthday bound precise. Choose $s$ uniformly among the non-zero strings and give the outputs random distinct labels. Show that any classical algorithm that makes $q$ distinct queries sees a collision with probability at most $q(q-1)/(2(2^n - 1))$.

::: solution
Until the first collision, every answer is a fresh random label that carries no information about $s$. So the queries $a_1, \ldots, a_q$ the algorithm makes before a collision do not depend on $s$, and can be treated as fixed in advance. A collision needs a pair with $a_i \oplus a_j = s$. For each of the $q(q-1)/2$ pairs this has probability $1/(2^n - 1)$, because $s$ is uniform over the non-zero strings, and the union bound gives $q(q-1)/(2(2^n-1))$. An algorithm that succeeds with constant probability therefore needs $q$ of order $2^{n/2}$.
:::
:::

::: exercise 7 · Challenge
Generalize Simon's problem: $f$ is constant on the cosets of a hidden subspace $K$ of dimension $k$ (so $f$ is $2^k$-to-one). Show that each run of the same circuit returns a uniform element of $K^\perp = \{y : y\cdot s = 0 \text{ for all } s \in K\}$, and say how many runs are needed.

::: solution
After measuring the second register, the first holds the uniform superposition over a coset $x_0 \oplus K$. The amplitude of $y$ after $H^{\otimes n}$ is $\frac{(-1)^{x_0\cdot y}}{\sqrt{2^n |K|}}\sum_{s \in K}(-1)^{s\cdot y}$. The sum is $|K|$ when $y \in K^\perp$; otherwise half the terms are $+1$ and half $-1$, so it is 0. Each $y \in K^\perp$ therefore has probability $|K|/2^n$, and $y$ is uniform on $K^\perp$, of dimension $n - k$. Collecting $n - k$ independent $y$ takes $O(n)$ runs, and $K$ is the space orthogonal to all of them.
:::
:::
