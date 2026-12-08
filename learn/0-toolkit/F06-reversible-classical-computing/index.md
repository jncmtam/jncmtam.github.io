---
id: F06
title: Reversible classical computing
slug: reversible-classical-computing
headline: ["Forgetting a bit has a price.", "Quantum gates never forget."]
dek: "In 1961 Rolf Landauer argued that erasing one bit must release a minimum amount of heat, and in 2012 an experiment in Lyon measured it. Quantum gates cannot erase anything, so every classical step inside a quantum algorithm has to be rebuilt to run backwards. This lesson is the reference for doing that: bits and logic, reversible gates from NOT to Toffoli, cleaning up scratch bits, the oracles of Part 2, and the arithmetic inside Shor's algorithm."
keywords: ["truth table", "XOR", "parity", "Landauer", "erasure", "reversible", "permutation", "Toffoli", "Fredkin", "SWAP", "garbage", "ancilla", "uncompute", "Bennett", "oracle", "phase kickback", "half adder", "modular arithmetic", "modular exponentiation", "order", "Euclid", "gcd", "T gates", "Shor", "RSA"]
level: L0
minutes: 45
date: 2026-12-08
before: "Binary numbers help. Lesson 0.3 for unitaries and Lesson 0.4 for kets of several qubits, used in the second half."
prereqs: [F04]
objectives:
  - Describe Boolean functions by truth tables and build them from AND, OR, NOT and XOR
  - Explain why AND loses information, what Landauer's bound says about erasure, and why quantum gates must be reversible
  - Compute with the reversible gates NOT, CNOT, SWAP, Toffoli and Fredkin, and build any function reversibly
  - Remove scratch bits with Bennett's compute, copy, uncompute method, and explain why leftover bits ruin interference
  - Write the bit oracle $\ket{x}\ket{y} \mapsto \ket{x}\ket{y \oplus f(x)}$ and derive the phase oracle by phase kickback
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 1.4.1, Classical computations on a quantum computer; Section 3.2.5, Energy and computation; Section 4.3, Controlled operations"
    why: "Reversible simulation of classical circuits, Landauer's principle and Bennett's construction, and the standard decomposition of the Toffoli gate."
  - ref: mermin-qcs
    where: "Chapter 1, Cbits and Qbits"
    why: "A physicist's patient account of classical bits as the special case of qubits, with reversible operations treated as matrices from the start."
  - ref: landauer-1961
    where: "The paper"
    why: "The argument that a logically irreversible step must dissipate heat."
  - ref: bennett-1973
    where: "The paper"
    why: "The proof that any computation can be made reversible, by recording, copying the result and undoing the record."
  - ref: berut-2012
    where: "The paper"
    why: "The experiment that measured the heat of erasing one bit stored in a single colloidal particle."
  - ref: gidney-ekera-2021
    where: "Sections 1 and 2"
    why: "A full resource estimate for factoring 2048-bit numbers, dominated by reversible modular arithmetic of the kind sketched in this lesson."
quiz:
  - q: "Why is the AND gate irreversible?"
    options: ["It uses more energy than other gates", "Three different inputs give the same output, so the input cannot be recovered", "It has two inputs", "It cannot be built from transistors"]
    answer: 1
    why: "00, 01 and 10 all give 0. Seeing the output 0, you cannot tell which input produced it. A gate is reversible exactly when its truth table is one-to-one."
  - q: "What does the Toffoli gate do to $(a, b, c)$?"
    options: ["$(a, b, a \\oplus b)$", "$(a, b, c \\oplus ab)$", "$(b, a, c)$", "$(a, a \\oplus b, c)$"]
    answer: 1
    why: "It flips the target $c$ when both controls are 1. With $c = 0$ it computes $a \\wedge b$; with $c = 1$ it computes NAND. The controls pass through unchanged, which keeps it reversible."
  - q: "A quantum algorithm computes $f(x)$ into a register and leaves scratch bits $g(x)$ behind. What goes wrong?"
    options: ["Nothing, the scratch bits can be ignored", "The scratch bits are entangled with $x$ and act as a record that destroys interference between different $x$", "The computation becomes irreversible", "The answer is wrong"]
    answer: 1
    why: "Leftover bits that depend on $x$ are a which-path record, as in Lesson 1.1: amplitudes for different $x$ can no longer cancel. Bennett's uncomputation resets them to 0."
  - q: "What is $U_f\\ket{x}\\ket{-}$, for the oracle $U_f\\ket{x}\\ket{y} = \\ket{x}\\ket{y \\oplus f(x)}$?"
    options: ["$\\ket{x}\\ket{-}$", "$\\ket{x}\\ket{f(x)}$", "$(-1)^{f(x)}\\ket{x}\\ket{-}$", "$\\ket{f(x)}\\ket{-}$"]
    answer: 2
    why: "$\\ket{-}$ is an eigenvector of NOT with eigenvalue $-1$. When $f(x) = 1$ the target is flipped, which multiplies the state by $-1$; the sign lands on $\\ket{x}$. This phase kickback drives Deutsch–Jozsa and Grover."
  - q: "Is multiplication by 3 modulo 15 a reversible operation on $\\{0, 1, \\dots, 14\\}$?"
    options: ["Yes, multiplication is always reversible", "No, because 3 and 15 share the factor 3", "Yes, because 3 is prime", "Only for odd inputs"]
    answer: 1
    why: "$0 \\times 3$ and $5 \\times 3 = 15$ both give 0 modulo 15, so two inputs collide. Multiplication by $a$ modulo $N$ is a permutation exactly when $\\gcd(a, N) = 1$, which is why Shor's algorithm first checks that gcd."
---

In 1961 Rolf Landauer, a physicist at IBM, asked what the laws of thermodynamics say about computing. His answer was about forgetting. Any step that erases information, such as resetting a bit to 0 without knowing what it held, must release at least $kT\ln 2$ of heat into the surroundings, where $T$ is the temperature and $k$ is Boltzmann's constant. At room temperature that is about $3 \times 10^{-21}$ joules, far below what real chips dissipate per operation, but not zero. Twelve years later his IBM colleague Charles Bennett showed that the price can be avoided in principle: any computation can be carried out without erasing anything, if every step can be run backwards.
{: .lead-in }

For decades the bound was a matter of theory. In 2012 a team at the École normale supérieure de Lyon, with colleagues in Germany, stored one bit in the position of a single glass bead held by laser light in one of two wells, erased it slowly, and measured the heat. The average came down to Landauer's value.

A quantum computer lives entirely on Bennett's side of the line. Its gates are unitary, [Lesson 0.3](/learn/matrices-and-operators/) showed, and every unitary can be undone. So every classical calculation a quantum algorithm needs, from checking a candidate answer to the modular arithmetic of Shor's algorithm, has to be written as a reversible circuit first. This lesson shows how, starting from bits and logic gates.

## Bits, logic gates and truth tables

A **bit** is 0 or 1; a string of $n$ bits is one of $2^n$ values. A **Boolean function** takes bit strings to bit strings, and is described completely by its **truth table**, which lists the output for every input. The familiar gates:

| $a$ | $b$ | NOT $a$ | $a$ AND $b$ | $a$ OR $b$ | $a$ XOR $b$ | $a$ NAND $b$ |
|---|---|---|---|---|---|---|
| 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 | 0 | 0 |

AND is also written $a \wedge b$ or $ab$, OR is $a \vee b$, NOT is $\bar a$, and XOR is $a \oplus b$, addition modulo 2. Any Boolean function can be built from AND, OR and NOT: for each row of the truth table where the output is 1, AND together the inputs (negated where they are 0), then OR the results. NAND alone is enough too, since NOT, AND and OR can all be built from it. A set of gates that can build every function is called **universal**.

Bit strings also encode numbers. The string $x_{n-1}\dots x_1x_0$ stands for $x = \sum_i x_i2^i$, so $n$ bits cover $0$ to $2^n - 1$, and a number $N$ needs about $\log_2 N$ bits. A 2048-bit RSA modulus has 617 decimal digits. Algorithms are measured by how their cost grows with $n$, the number of bits of the input, not with the number itself.

## XOR is the reversible workhorse

Exclusive OR adds bits without carrying. Its rules make it the basic tool of reversible computing:

$$ a \oplus 0 = a, \qquad a \oplus 1 = \bar a, \qquad a \oplus a = 0, \qquad a \oplus b = b \oplus a, \qquad (a \oplus b) \oplus c = a \oplus (b \oplus c). $$

The third rule is the important one: XOR-ing the same value twice undoes it. If a register holds $y$ and you replace it by $y \oplus f(x)$, doing the same again restores $y$. For strings, $\oplus$ acts bit by bit, and the **bitwise inner product** $x \cdot y = x_1y_1 \oplus x_2y_2 \oplus \dots$ is the parity of the positions where both strings have a 1. It appeared in the Hadamard transform of [Lesson 0.4](/learn/tensor-products/).

## Which gates lose information

::: definition Reversible gate
A gate with $n$ input bits and $n$ output bits is **reversible** if different inputs always give different outputs. Its truth table is then a one-to-one list, a **permutation** of the $2^n$ bit strings, and the input can always be recovered from the output.
:::

NOT is reversible. AND is not: it has two inputs and one output, and the inputs 00, 01 and 10 all give 0. Seeing 0, you cannot say which input it was. Any gate with fewer outputs than inputs must merge some inputs. On $n$ bits there are $(2^n)!$ reversible gates, one for each permutation; on 3 bits that is $8! = 40{,}320$.

Landauer's reasoning connects this to physics. A memory that can hold 0 or 1 and is reset to 0 goes from two possible physical states to one. The laws of physics are themselves reversible at the microscopic level, so the lost distinction cannot vanish: it must be pushed into the surroundings, as disorder, which is heat. The second law of thermodynamics makes the minimum precise.

::: result Landauer's bound
Erasing one bit of information at temperature $T$ releases at least

$$ Q = kT\ln 2 $$

of heat. With $k = 1.380649 \times 10^{-23}$ J/K, this is $2.87 \times 10^{-21}$ J at 300 K, and about $10^{-25}$ J at the 10 millikelvin of a dilution refrigerator.
:::

The bound applies to logically irreversible steps. A computation made only of reversible steps has no minimum heat cost at all in principle, which is Bennett's result.

## Reversible gates: NOT, CNOT, SWAP, Toffoli, Fredkin

| Gate | Action | Notes |
|---|---|---|
| NOT | $a \mapsto \bar a$ | the quantum $X$ gate |
| CNOT | $(a, b) \mapsto (a, b \oplus a)$ | flips the target when the control is 1; with $b = 0$ it copies $a$ |
| SWAP | $(a, b) \mapsto (b, a)$ | three CNOTs, alternating direction |
| Toffoli (CCNOT) | $(a, b, c) \mapsto (a, b, c \oplus ab)$ | flips the target when both controls are 1 |
| Fredkin (CSWAP) | $(a, b, c) \mapsto (a, b, c)$ if $a = 0$; $(a, c, b)$ if $a = 1$ | swaps two bits when the control is 1; never changes the number of 1s |

Each of these undoes itself: applying it twice gives back the input.

The **Toffoli gate**, introduced by Tommaso Toffoli in 1980, is the key one, because it is universal for reversible computing. Fixing some of its bits gives the irreversible gates as special cases, with the extra bits kept:

- with $c = 0$: $(a, b, 0) \mapsto (a, b, ab)$, the AND of $a$ and $b$;
- with $c = 1$: $(a, b, 1) \mapsto (a, b, \overline{ab})$, NAND;
- with $a = b = 1$: $c \mapsto \bar c$, NOT;
- with $a = 1$: $(1, b, c) \mapsto (1, b, c \oplus b)$, CNOT, which with $c = 0$ makes a copy of $b$.

Since NAND and copying are enough to build any circuit, Toffoli gates plus a supply of bits set to 0 or 1 can compute anything. Bits prepared in a fixed state to help a computation are called **ancillas**.

The **Fredkin gate**, from Edward Fredkin, is universal too, and it conserves the number of 1s, as if bits were particles that are moved but never created or destroyed. Fredkin and Toffoli developed this idea as "conservative logic" in 1982.

<figure class="wg-fig">
<div class="wg" data-widget="reversible"><p class="wg-alt">Interactive reversible circuit. Wires run left to right with NOT, CNOT and Toffoli gates on them, and a preset menu chooses AND with a Toffoli, OR from NOTs and a Toffoli, SWAP from three CNOTs, a half adder, and the compute, copy, uncompute construction for the AND of three bits. Clicking an input bit flips it and the value on every wire after every gate is shown. A truth table lists every input with its output, confirming that no two inputs share an output. A toggle removes the uncompute step so the scratch bit is left holding garbage.</p></div>
<figcaption><b>Try it.</b> Open the half adder and step through all four inputs: which wire holds the sum and which the carry? Then open the three-bit AND, flip the inputs, and watch the scratch wire return to 0 at the end. Switch off the uncompute step and see what the scratch wire is left holding.</figcaption>
</figure>

## Garbage, and Bennett's way to clean it

Replace every gate of an ordinary circuit by its Toffoli version and you get a reversible circuit for the same function. It needs ancillas, and at the end they no longer hold 0: they hold intermediate values, called **garbage**, that depended on the input. The reversible circuit computes

$$ (x, 0, 0) \longmapsto (x, g(x), f(x)), $$

with the answer $f(x)$ and the garbage $g(x)$. For a classical computer, garbage is merely untidy. For a quantum computer it is fatal, and the reason is the which-path detector of [Lesson 1.1](/learn/the-qubit/). A quantum algorithm runs its circuit on a superposition of many inputs $x$ at once, and needs the amplitudes of different $x$ to interfere afterwards. If garbage $g(x)$ remains, each $x$ is tied to a different garbage state, a record of which $x$ was taken, and the amplitudes of different $x$ can no longer cancel or reinforce. Nobody needs to look at the garbage for this to happen.

::: result Bennett's compute, copy, uncompute
1. **Compute**: run the reversible circuit, $(x, 0, 0, 0) \mapsto (x, g(x), f(x), 0)$.
2. **Copy**: CNOT the answer into a fresh register, $\mapsto (x, g(x), f(x), f(x))$.
3. **Uncompute**: run step 1 backwards, $\mapsto (x, 0, 0, f(x))$.

The ancillas return to 0, and only the input and the answer remain. The cost is about twice the gates of the original circuit, plus the extra register.
:::

The widget's three-bit AND shows the method in miniature: a Toffoli puts $a \wedge b$ on a scratch wire, a second Toffoli puts $(a \wedge b) \wedge c$ on the output, and a third Toffoli, identical to the first, resets the scratch wire to 0.

## From reversible circuits to quantum gates

A reversible gate permutes the bit strings. Written as a matrix acting on the basis states $\ket{x}$, a permutation has a single 1 in every row and every column, and its columns are distinct basis vectors, so they are orthonormal: every permutation matrix is unitary. So NOT, CNOT, SWAP, Toffoli and Fredkin are all quantum gates, and any reversible classical circuit is a quantum circuit. The Toffoli gate's matrix is the $8 \times 8$ identity with its last two rows swapped.

On a superposition, a reversible circuit acts on every basis state at once, by linearity: $\sum_x\alpha_x\ket{x}\ket{0} \mapsto \sum_x\alpha_x\ket{x}\ket{f(x)}$. This is sometimes called quantum parallelism. A measurement still returns only one $x$ with its $f(x)$, and Lesson 2.1 shows what more an algorithm must do to gain from it.

::: definition Bit oracle
For any function $f: \{0,1\}^n \to \{0,1\}^m$, the **oracle** $U_f$ acts on an input register and an output register by

$$ U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}. $$
:::

$U_f$ is reversible even when $f$ is not, because the input is kept and the XOR can be undone: applying $U_f$ twice gives $y \oplus f(x) \oplus f(x) = y$. So $U_f$ is its own inverse and is unitary for every $f$. With $y = 0$ it writes $f(x)$ into a clean register.

::: result Phase kickback
Put the output qubit of a one-bit oracle in $\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$. Then

$$ U_f\ket{x}\ket{-} = \frac{1}{\sqrt2}\ket{x}\left(\ket{f(x)} - \ket{1 \oplus f(x)}\right) = (-1)^{f(x)}\ket{x}\ket{-}. $$

The output qubit is unchanged, and the value $f(x)$ has become a sign on the input.
:::

The bracket is $\ket{0} - \ket{1}$ when $f(x) = 0$ and $\ket{1} - \ket{0}$ when $f(x) = 1$: flipping $\ket{-}$ multiplies it by $-1$, because $\ket{-}$ is the eigenvector of $X$ with eigenvalue $-1$ ([Lesson 0.3](/learn/matrices-and-operators/)). The sign then sits on $\ket{x}$, where interference can use it. The algorithms of Deutsch and Jozsa, Bernstein and Vazirani, and Grover (Lessons 2.1, 2.2 and 2.6) all start this way.

## Arithmetic, reversibly

Adding two bits gives a sum bit, $a \oplus b$, and a carry bit, $ab$. A Toffoli and a CNOT compute both reversibly:

$$ (a, b, 0) \xrightarrow{\text{Toffoli}} (a, b, ab) \xrightarrow{\text{CNOT } a \to b} (a, a \oplus b, ab). $$

This **half adder** is the building block of reversible addition. Chaining such blocks along the bits of two numbers, passing carries from each position to the next, gives a **ripple-carry adder** that computes $\ket{x}\ket{y} \mapsto \ket{x}\ket{x + y}$ with a number of Toffolis proportional to $n$. Addition in place is reversible because subtraction undoes it.

Shor's algorithm needs arithmetic **modulo** $N$: $a \bmod N$ is the remainder after dividing by $N$, so the numbers wrap around after $N - 1$, like hours on a clock. Two facts carry most of the weight.

- **Multiplication by $a$ modulo $N$ is reversible exactly when $\gcd(a, N) = 1$**, that is, when $a$ and $N$ share no factor. Then it permutes $\{0, \dots, N - 1\}$ and has an inverse. If they share a factor, two inputs collide: $3 \times 0$ and $3 \times 5$ are both 0 modulo 15.
- **Modular exponentiation** $a^x \bmod N$ is computed by repeated squaring. Write $x = \sum_i x_i2^i$; then $a^x = \prod_i\left(a^{2^i}\right)^{x_i}$, a product of $n$ factors, each switched on by one bit of $x$. Each factor is a controlled modular multiplication. With schoolbook multiplication the whole costs on the order of $n^3$ gates.

::: example The cycle inside Shor's algorithm
Multiply by 7 modulo 15, starting from 1: $1 \to 7 \to 49 \bmod 15 = 4 \to 28 \bmod 15 = 13 \to 91 \bmod 15 = 1$. The sequence repeats every 4 steps; 4 is the **order** of 7 modulo 15. Since the order is even, $7^2 - 1 = 48$ and $7^2 + 1 = 50$ are worth checking for common factors with 15, and indeed $\gcd(48, 15) = 3$ and $\gcd(50, 15) = 5$. Finding the order is the hard step, and the quantum Fourier transform of Lesson 2.3 does it. The greatest common divisor is found classically by **Euclid's algorithm**: replace the pair $(m, n)$ by $(n, m \bmod n)$ until the remainder is 0, as in $(48, 15) \to (15, 3) \to (3, 0)$.
:::

## Counting the cost

Two ways of measuring cost appear throughout the course.

**Growth rates.** We write $f(n) = O(g(n))$ when $f(n) \le Cg(n)$ for some constant $C$ and all large $n$: $f$ grows no faster than $g$. Cost that grows like $n$, $n^2$ or $n^3$ is **polynomial** and counts as efficient. Cost that grows like $2^n$ is **exponential** and does not:

| $n$ | $n^2$ | $n^3$ | $2^n$ |
|---|---|---|---|
| 10 | 100 | 1,000 | 1,024 |
| 100 | $10^4$ | $10^6$ | about $1.3 \times 10^{30}$ |
| 1,000 | $10^6$ | $10^9$ | about $10^{301}$ |

**Gate counts.** On error-corrected hardware, the gates are not equally expensive. The Toffoli gate is not a native operation: the standard decomposition into gates that error-correcting codes support uses six CNOTs, two Hadamards and seven $T$ or $T^\dagger$ gates, and the $T$ gates are the costly ones, Lesson 4.11. Resource estimates therefore count Toffolis, or $T$ gates, as the main currency, Lesson 2.12.

::: pitfall "CNOT copies, so qubits can be copied"
CNOT with a target in $\ket{0}$ copies $\ket{0}$ and $\ket{1}$. On $\alpha\ket{0} + \beta\ket{1}$ it gives $\alpha\ket{00} + \beta\ket{11}$, an entangled state. Two copies would be $(\alpha\ket{0} + \beta\ket{1})^{\otimes 2}$, which has a $\ket{01}$ term with amplitude $\alpha\beta$. The no-cloning theorem, Lesson 1.7, shows that no gate copies unknown superpositions.
:::

::: pitfall "The oracle needs an invertible function"
$U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}$ is reversible for any $f$, because it keeps $x$. The function itself can be many-to-one, as in Simon's and Shor's problems, where repetitions in $f$ are exactly what the algorithm looks for.
:::

::: pitfall "Measurement and reset are just more gates"
They are the only irreversible operations in a quantum computer. A measurement turns a superposition into one outcome, and a reset erases a qubit, paying Landauer's price in principle. Error correction, Part 4, measures and resets helper qubits over and over: it is the machine's way of pumping out the disorder that noise puts in.
:::

::: lab The cost of factoring is mostly reversible arithmetic
In 2019 Craig Gidney and Martin Ekerå estimated what it would take to factor a 2048-bit RSA number with Shor's algorithm on a surface-code machine, assuming a physical gate error rate of 0.1% and an error-correction cycle of one microsecond. Their answer was about 8 hours on 20 million noisy qubits, published in the journal Quantum in 2021. The bulk of the computation is modular exponentiation, built from reversible additions and multiplications like those above, with the Toffoli-type gates as the expensive part. In May 2025 Gidney posted a preprint that keeps the same hardware assumptions and uses newer techniques, estimating less than a week on fewer than a million noisy qubits. Lesson 7.3 puts these estimates next to today's hardware.
:::

## Summary

- A Boolean function is a truth table. AND, OR and NOT, or NAND alone, can build any of them.
- A gate is reversible when its truth table is one-to-one: a permutation of bit strings. AND is not.
- Landauer: erasing a bit releases at least $kT\ln 2$ of heat. Reversible steps have no minimum cost.
- Toffoli, $(a, b, c) \mapsto (a, b, c \oplus ab)$, is universal for reversible computing with ancillas.
- Reversible circuits leave garbage; compute, copy, uncompute removes it. In a quantum computer garbage destroys interference.
- Permutation matrices are unitary, so reversible circuits are quantum circuits.
- The oracle $U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}$ is unitary for any $f$; with $\ket{-}$ as target it gives $(-1)^{f(x)}\ket{x}$.
- Multiplication by $a$ modulo $N$ is reversible iff $\gcd(a, N) = 1$; modular exponentiation takes $O(n^3)$ gates with schoolbook methods.

## Quick reference

| Concept | Formula |
|---|---|
| XOR rules | $a\oplus 0 = a$, $\ a \oplus a = 0$, $\ a \oplus 1 = \bar a$ |
| Bitwise inner product | $x\cdot y = \bigoplus_i x_iy_i$ |
| Binary value | $x = \sum_i x_i2^i$; $N$ needs $\lceil\log_2(N+1)\rceil$ bits |
| Reversible gate | a permutation of $\{0,1\}^n$; $(2^n)!$ of them |
| Landauer bound | $Q \ge kT\ln 2 \approx 2.87\times10^{-21}$ J at 300 K |
| CNOT | $(a, b) \mapsto (a, a\oplus b)$ |
| Toffoli | $(a, b, c)\mapsto(a, b, c\oplus ab)$; AND with $c = 0$ |
| Fredkin | swap $b, c$ if $a = 1$ |
| SWAP | three CNOTs, alternating direction |
| Bennett | $(x,0,0,0)\to(x,g,f,0)\to(x,g,f,f)\to(x,0,0,f)$ |
| Bit oracle | $U_f\ket{x}\ket{y} = \ket{x}\ket{y\oplus f(x)}$, $\ U_f^2 = I$ |
| Phase kickback | $U_f\ket{x}\ket{-} = (-1)^{f(x)}\ket{x}\ket{-}$ |
| Half adder | $(a, b, 0)\mapsto(a, a\oplus b, ab)$ |
| Modular multiplication | reversible iff $\gcd(a, N) = 1$ |
| Modular exponentiation | $a^x = \prod_i(a^{2^i})^{x_i}$, $O(n^3)$ gates |
| Toffoli cost | 6 CNOT, 2 H, 7 T or T† (standard decomposition) |

## Exercises

::: exercise 1 · Warm-up
Write the truth table of $a \oplus b \oplus c$. As a function from three bits to one bit, is it reversible? Which reversible gate computes it into a fourth bit initially 0?

::: solution
The output is 1 when an odd number of inputs are 1: for 001, 010, 100 and 111. It maps eight inputs to two outputs, so it cannot be reversible. Three CNOTs, from $a$, $b$ and $c$ in turn onto a fourth bit set to 0, compute it while keeping the inputs: $(a, b, c, 0) \mapsto (a, b, c, a\oplus b\oplus c)$.
:::
:::

::: exercise 2 · Warm-up
Track $(a, b)$ through CNOT from $a$ to $b$, then CNOT from $b$ to $a$, then CNOT from $a$ to $b$, and show the result is a swap.

::: solution
$(a, b) \to (a, a\oplus b) \to (a \oplus (a\oplus b), a\oplus b) = (b, a\oplus b) \to (b, (a \oplus b)\oplus b) = (b, a)$.
:::
:::

::: exercise 3 · Warm-up
Show that a Toffoli with its target set to 1 computes NAND, and that with its first control set to 1 it acts as a CNOT.

::: solution
$(a, b, 1) \mapsto (a, b, 1 \oplus ab) = (a, b, \overline{ab})$, the NAND. $(1, b, c) \mapsto (1, b, c \oplus 1 \cdot b) = (1, b, c\oplus b)$, a CNOT from $b$ to $c$.
:::
:::

::: exercise 4 · Core
Build $a \vee b$ reversibly from NOT gates and one Toffoli, returning $a$ and $b$ to their original values. Use $a \vee b = \overline{\bar a \wedge \bar b}$.

::: solution
NOT $a$, NOT $b$, Toffoli onto $c = 0$ (now $c = \bar a\bar b$), NOT $c$ (now $c = a \vee b$), then NOT $a$ and NOT $b$ again to restore them. Five NOTs and one Toffoli; the widget's OR preset is this circuit.
:::
:::

::: exercise 5 · Core
Verify phase kickback for $f(x) = 0$ and $f(x) = 1$ separately. Then show that with the target in $\ket{+}$ instead, the oracle does nothing at all.

::: solution
For $f(x) = 0$, $U_f$ leaves $\ket{x}\ket{-}$ alone. For $f(x) = 1$ it flips the target, $\ket{0} - \ket{1} \to \ket{1} - \ket{0}$, giving $-\ket{x}\ket{-}$. Together, $(-1)^{f(x)}\ket{x}\ket{-}$. With $\ket{+}$, flipping gives $\ket{1} + \ket{0} = \ket{0} + \ket{1}$, unchanged, so $U_f\ket{x}\ket{+} = \ket{x}\ket{+}$ for every $f$: $\ket{+}$ has eigenvalue $+1$ under $X$ and nothing kicks back.
:::
:::

::: exercise 6 · Core
List the powers of 2 modulo 15 and find the order of 2. Is multiplication by 2 modulo 15 reversible? Is multiplication by 6?

::: solution
$2, 4, 8, 16 \bmod 15 = 1$: the order is 4. Since $\gcd(2, 15) = 1$, multiplying by 2 permutes $\{0, \dots, 14\}$ and is reversible. $\gcd(6, 15) = 3$, so multiplying by 6 is not: $6 \times 0 = 0$ and $6 \times 5 = 30 \equiv 0$.
:::
:::

::: exercise 7 · Challenge
Compute Landauer's bound at 300 K and at 10 mK. A computer erasing $10^{20}$ bits per second at room temperature: what is its minimum heat output?

::: solution
$kT\ln 2 = 1.380649\times10^{-23} \times 300 \times 0.693 \approx 2.87\times10^{-21}$ J at 300 K, and $1.380649\times10^{-23}\times0.01\times0.693 \approx 9.6\times10^{-26}$ J at 10 mK. At $10^{20}$ erasures per second and 300 K, the minimum is $2.87\times10^{-21}\times10^{20} \approx 0.29$ W.
:::
:::

::: exercise 8 · Challenge
Using Toffolis and clean ancillas, compute $a \wedge b \wedge c \wedge d$ onto an output bit and return every ancilla to 0. How many Toffolis and ancillas do you need? Generalise to $n$ input bits.

::: solution
Toffoli $a, b \to t_1$; Toffoli $t_1, c \to t_2$; Toffoli $t_2, d \to$ output; then undo: Toffoli $t_1, c \to t_2$ and Toffoli $a, b \to t_1$. Five Toffolis and two ancillas. For $n$ bits: $n - 2$ ancillas and $2(n - 2) + 1 = 2n - 3$ Toffolis.
:::
:::
