---
id: A05
title: Shor's algorithm
slug: shors-algorithm
headline: ["Factoring hides a period.", "A quantum computer can find it."]
dek: "In 1994 Peter Shor showed that a quantum computer could factor large numbers and compute discrete logarithms in polynomial time, which would break the public-key cryptography that protects most of the internet. The algorithm is mostly classical number theory around one quantum step: finding the order of a number modulo N, which is phase estimation applied to modular multiplication. This lesson goes through the reduction from factoring to order finding, the quantum circuit, the continued fractions that turn one measurement into the period, and what it costs to run at the scale of real keys."
keywords: ["Shor's algorithm", "factoring", "order finding", "period finding", "modular exponentiation", "continued fractions", "RSA", "discrete logarithm", "elliptic curves", "number field sieve", "phase estimation", "gcd", "resource estimates"]
level: L2
minutes: 75
date: 2026-12-10
before: "Lesson 2.4 for phase estimation and Lesson 2.3 for the QFT of a periodic state. Some comfort with arithmetic modulo N helps; the lesson reviews what it uses."
prereqs: [A04, A03]
objectives:
  - Reduce factoring an odd composite N to finding the order of a random a modulo N, and explain why the reduction succeeds with probability at least 1/2
  - Write order finding as phase estimation on the unitary that multiplies by a modulo N, and identify its eigenstates
  - Recover the order from one measured value using continued fractions, and handle the cases where the denominator is only a divisor of r
  - Count the qubits and gates of the algorithm, and compare published estimates for 2048-bit RSA with the best classical method
posts: []
reading:
  - ref: shor-1997
    where: "Sections 1, 4 and 5"
    why: "Shor's own paper: the reduction, the period-finding analysis and the discrete logarithm algorithm."
  - ref: nielsen-chuang
    where: "Section 5.3, Applications: order-finding and the factoring problem, with Appendix 4 for the number theory"
    why: "The phase-estimation form of the algorithm and full proofs of the number-theoretic facts used here."
  - ref: shor-physics-today
    where: "The whole interview"
    why: "How the algorithm was found and how its announcement spread."
  - ref: gidney-2025
    where: "Section 1 and the summary of costs"
    why: "The current best published estimate for factoring a 2048-bit RSA number on a surface-code machine."
  - ref: smolin-2013
    where: "The whole paper, which is short"
    why: "Why small factoring demonstrations that use knowledge of the answer prove little, and what the right measure of difficulty is."
quiz:
  - q: "You have found that $a = 7$ has order $r = 4$ modulo $N = 15$. What are the factors?"
    options: ["$4$ and $15/4$", "$\\gcd(7 - 1, 15)$ and $\\gcd(7 + 1, 15)$", "$\\gcd(7^2 - 1, 15) = 3$ and $\\gcd(7^2 + 1, 15) = 5$", "The order does not help"]
    answer: 2
    why: "$7^2 = 49 \\equiv 4$, so $15$ divides $(4-1)(4+1) = 15$ but neither factor alone. The gcds give 3 and 5."
  - q: "Which unitary does Shor's algorithm feed into phase estimation?"
    options: ["$U_a|y\\rangle = |ay \\bmod N\\rangle$", "The QFT", "The Grover diffusion", "A rotation by $2\\pi/N$"]
    answer: 0
    why: "Its eigenvalues are $e^{2\\pi i s/r}$, so phase estimation returns $s/r$ for a random $s$. The target starts in $|1\\rangle$, an equal superposition of eigenstates."
  - q: "Why must the counting register have about $2\\log_2 N$ qubits?"
    options: ["To store $N$", "It need not; $\\log_2 N$ is enough", "To make the QFT unitary", "So the estimate of $s/r$ is precise enough that continued fractions single it out among fractions with denominator below $N$"]
    answer: 3
    why: "Two distinct fractions with denominators below $N$ differ by at least $1/N^2$. An estimate within $1/(2N^2)$ identifies $s/r$ as a convergent of the measured fraction."
  - q: "One run returns the fraction $1/3$ when the true order is $r = 6$. What went wrong, and what do you do?"
    options: ["The algorithm failed; start over with a new $a$", "The sampled $s = 2$ shares a factor with $r$; run again and take the lcm of the denominators", "The order is 3", "Nothing; 3 is correct"]
    answer: 1
    why: "Continued fractions return $s/r$ in lowest terms. If $\\gcd(s, r) > 1$ the denominator is a proper divisor of $r$. A check $a^{3} \\not\\equiv 1$ reveals it, and a second run usually fixes it."
  - q: "Which part of Shor's algorithm dominates its cost?"
    options: ["The QFT", "The classical continued fractions", "Modular exponentiation, the controlled multiplications by $a^{2^j} \\bmod N$", "Measuring the register"]
    answer: 2
    why: "It needs about $2n$ controlled multiplications of $n$-bit numbers, so of order $n^3$ gates with schoolbook arithmetic. The approximate QFT needs far fewer."
---

Peter Shor was a mathematician at AT&T Bell Laboratories in New Jersey when he found the algorithm, in 1994. He had been thinking about Daniel Simon's period-finding paper (Lesson 2.2), and he knew that the discrete logarithm problem, and factoring with it, could be turned into finding a period. He found a quantum algorithm for discrete logarithms first and then one for factoring. News of the result spread well before the paper appeared at the Symposium on Foundations of Computer Science that November, and quantum computing drew far more attention from then on.
{: .lead-in }

The reason was cryptography. RSA, described in 1977, is secure only if factoring the product of two large primes is infeasible. Diffie–Hellman key exchange and elliptic-curve cryptography rest on discrete logarithms. Shor's algorithm makes all of them easy for a large enough quantum computer.

Seven years later, in 2001, a team at IBM's Almaden research centre ran the algorithm on seven nuclear spins in a specially made molecule and factored 15. It remains the kind of number that experiments factor. The gap between 15 and a 2048-bit key is the subject of the end of this lesson, and of Lessons 2.12 and 7.3.

## Factoring reduces to order finding

Let $N$ be the number to factor. Assume it is odd and not a power of a prime; both cases are easy to detect and handle classically.

Pick $a$ at random between 2 and $N-1$. If $\gcd(a, N) > 1$ you have found a factor by luck, using Euclid's algorithm. Otherwise $a$ is coprime to $N$, and the powers $a, a^2, a^3, \ldots \bmod N$ eventually return to 1.

::: definition Order
The order of $a$ modulo $N$ is the smallest $r \geq 1$ with $a^r \equiv 1 \pmod N$. The sequence $a^x \bmod N$ is periodic in $x$ with period $r$.
:::

Suppose $r$ is even. Then $a^r - 1 = (a^{r/2} - 1)(a^{r/2} + 1)$ is a multiple of $N$. The first factor is not a multiple of $N$, since $r$ is the smallest exponent with $a^r \equiv 1$. If the second factor is not a multiple of $N$ either, that is, if $a^{r/2} \not\equiv -1 \pmod N$, then $N$ shares a non-trivial factor with each of them, and
$$\gcd(a^{r/2} - 1, N) \quad\text{and}\quad \gcd(a^{r/2} + 1, N)$$
are non-trivial factors of $N$.

::: result Reduction to order finding
For odd $N$ that is not a prime power, a random $a$ coprime to $N$ has an even order $r$ with $a^{r/2} \not\equiv -1 \pmod N$ with probability at least $1/2$. So a few random choices of $a$, each followed by order finding and two gcds, factor $N$ with high probability.
:::

The proof uses the Chinese remainder theorem and is in Appendix 4 of Nielsen and Chuang. Everything here except finding $r$ runs fast on a classical computer. Finding $r$ classically is believed to be as hard as factoring.

## Order finding is phase estimation

Let $n = \lceil\log_2 N\rceil$ and define a unitary on $n$ qubits:
$$U_a\,|y\rangle = |a y \bmod N\rangle \quad\text{for } y < N,$$
acting as the identity on $y \geq N$. Multiplying by $a$ permutes the numbers below $N$ because $a$ has an inverse modulo $N$, so $U_a$ is unitary.

The states
$$|u_s\rangle = \frac{1}{\sqrt r}\sum_{k=0}^{r-1} e^{-2\pi i\, sk/r}\,|a^k \bmod N\rangle, \qquad s = 0, 1, \ldots, r-1,$$
are eigenstates. Multiplying by $a$ shifts $k$ by one, which the phases absorb: $U_a|u_s\rangle = e^{2\pi i s/r}|u_s\rangle$. So phase estimation on $U_a$ returns an estimate of $s/r$.

We cannot prepare a particular $|u_s\rangle$ without knowing $r$. We do not need to. Summing over $s$ makes every term except $k = 0$ cancel:
$$\frac{1}{\sqrt r}\sum_{s=0}^{r-1} |u_s\rangle = |1\rangle .$$
The easy state $|1\rangle$ is an equal superposition of all the eigenstates. By Lesson 2.4, phase estimation with the target in $|1\rangle$ returns an estimate of $s/r$ for a uniformly random $s$.

### The controlled powers

Phase estimation needs controlled-$U_a^{2^j}$ for $j = 0, \ldots, t-1$. Here $U_a^{2^j} = U_{a^{2^j} \bmod N}$, multiplication by a number that the classical computer finds by squaring $a$ repeatedly. Each controlled power is one controlled modular multiplication, whatever $j$ is. Together they compute
$$|x\rangle|1\rangle \to |x\rangle\,|a^x \bmod N\rangle,$$
modular exponentiation in superposition. This reversible arithmetic circuit, built from Toffoli gates as in Lesson 0.6, is most of the algorithm.

### The same thing as period finding

Shor's original presentation reads differently and is equivalent. After the exponentiation the state is $\frac{1}{\sqrt Q}\sum_x |x\rangle|a^x \bmod N\rangle$ with $Q = 2^t$. If you measure the second register, the first collapses to the $x$ with that value of $a^x$: an offset $x_0$ plus multiples of $r$. That is the periodic state of Lesson 2.3, and the QFT gives peaks near multiples of $Q/r$. Measuring $y$ near $sQ/r$ gives $y/Q \approx s/r$, the same as phase estimation.

## From a measurement to r: continued fractions

The measurement gives a $t$-bit integer $y$ with $y/Q$ close to $s/r$. Both $s$ and $r$ are unknown, but $r < N$.

Choose $Q = 2^t \geq N^2$. Two different fractions with denominators below $N$ differ by at least $1/N^2$, so a fraction within $1/(2N^2)$ of $y/Q$ with denominator below $N$ is unique. Lesson 2.3 showed that the nearest $y$ to $sQ/r$ has $|y/Q - s/r| \leq 1/(2Q) \leq 1/(2N^2)$, and comes out with total probability at least about $4/\pi^2$ over all $s$.

Finding that fraction is a classical problem with a classical answer: the **continued fraction** expansion of $y/Q$. Write
$$\frac{y}{Q} = \cfrac{1}{a_1 + \cfrac{1}{a_2 + \cfrac{1}{a_3 + \cdots}}},$$
and cut it off after each step to get the convergents. A theorem from number theory says that any fraction $p/q$ with $|y/Q - p/q| < 1/(2q^2)$ is one of the convergents. So $s/r$ in lowest terms is among them, and it is the last convergent with denominator below $N$.

::: pitfall "Continued fractions always return r"
They return $s/r$ in lowest terms. If $s$ and $r$ share a factor, the denominator is a proper divisor of $r$. The check $a^{r'} \equiv 1 \pmod N$ catches this. Two or three runs, combining the denominators by their least common multiple, find $r$ with high probability; $s = 0$ gives nothing and is simply discarded.
:::

<figure class="wg-fig">
<div class="wg" data-widget="fourier" data-mode="shor"><p class="wg-alt">Interactive order finding for N = 15, 21, 33 or 35. Buttons choose N and a base a coprime to N. A strip shows a^x mod N for x from 0 to 23, with the first period shaded. A histogram shows the exact output distribution of the counting register, of size Q, the first power of two at least N squared, with dotted lines at multiples of Q/r. A button runs the circuit once: it highlights the measured y, lists the continued-fraction convergents of y/Q with denominator below N, combines denominators across runs by their least common multiple, checks whether a to that power is 1 mod N, and when it is, computes the two gcds that give the factors.</p></div>
<figcaption><b>Try it.</b> With N = 15 and a = 7 the order is 4 and one run usually factors 15. Try N = 21 with a = 2: the order is 6, so a run that lands on 2/6 = 1/3 gives only the divisor 3; run again and the lcm reaches 6. For N = 15, a = 14 is left out because 14 ≡ −1 gives only trivial factors; find another a for N = 21 or 35 that fails the same way.</figcaption>
</figure>

## The whole algorithm

1. If $N$ is even, or a prime power, factor it classically.
2. Pick a random $a$ in $[2, N-1]$. If $\gcd(a, N) > 1$, return it.
3. Run phase estimation on $U_a$ with $t \approx 2n$ counting qubits and the target in $|1\rangle$. Measure $y$.
4. Use continued fractions on $y/Q$ to get a candidate $r'$. Check $a^{r'} \equiv 1$; if not, repeat step 3 and combine.
5. If $r$ is odd or $a^{r/2} \equiv -1 \pmod N$, return to step 2. Otherwise output $\gcd(a^{r/2} \pm 1, N)$.

Only step 3 is quantum. Every other step runs in time polynomial in $n$ on a classical computer.

## What it costs

Count for an $n$-bit $N$. The counting register has about $2n$ qubits, or one if the semiclassical QFT is used (Lesson 2.3). The target register has $n$ qubits, and the arithmetic needs some scratch space. Stéphane Beauregard gave a circuit with $2n + 3$ qubits in total in 2003.

The gate count is dominated by modular exponentiation: about $2n$ controlled modular multiplications, each costing of order $n^2$ gates with schoolbook arithmetic. That is of order $n^3$ gates overall. The QFT, of order $n \log n$ gates in its approximate form, is a small addition.

The best known classical method, the general number field sieve, takes time that grows roughly like $\exp\!\big(c\, n^{1/3} (\log n)^{2/3}\big)$, faster than any polynomial. The largest RSA challenge number factored with it, RSA-250 with 829 bits, took about 2,700 core-years of computing in 2020.

<div class="table-wrap" markdown="1">

| Estimate | Target | Logical qubits | Gate count | Physical qubits and time |
|---|---|---|---|---|
| Gidney and Ekerå, 2019 | RSA-2048 | $3n + 0.002\,n\log_2 n \approx 6{,}200$ | $0.3n^3 + 0.0005\,n^3\log_2 n \approx 2.6$ billion Toffolis | about 20 million, 8 hours |
| Gidney, 2025 | RSA-2048 | fewer, using approximate residue arithmetic | over 100 times fewer Toffolis than the 2024 method it builds on | under 1 million, under a week |
| Roetteler, Naehrig, Svore and Lauter, 2017 | 256-bit elliptic curve | at most $9n + 2\lceil\log_2 n\rceil + 10 = 2{,}330$ | at most $448n^3\log_2 n + 4090n^3 \approx 1.3 \times 10^{11}$ Toffolis | not estimated |

</div>

Both RSA estimates assume a square grid of superconducting qubits with 0.1% gate errors, 1 μs surface-code cycles and a 10 μs reaction time for the control system. Lesson 2.12 shows how such estimates are built, and Lesson 7.3 what they mean for real keys.

::: lab Where this shows up
Small demonstrations need care. In 2013 John Smolin, Graeme Smith and Alex Vargo showed that if you use the known factors to simplify the circuit, you can "factor" numbers of any size with two qubits. The honest measure of an experiment is the period it actually found and whether its circuit was built without knowing the answer. A team at Innsbruck and MIT factored 15 on trapped ions in 2016 with a version designed to scale. Real progress toward Shor's algorithm is better tracked by logical error rates and magic-state throughput (Part 4) than by the size of numbers factored.
:::

## Discrete logarithms

Given $g$ and $h = g^m \bmod p$, find $m$. Shor's second algorithm considers $f(x_1, x_2) = g^{x_1} h^{-x_2} \bmod p$, which is constant along lines $x_1 - m x_2 = \text{const}$: a hidden subgroup in two dimensions (Lesson 2.2). A two-register QFT and a little algebra recover $m$. The same idea works on elliptic curves, where the group operation is point addition, and since elliptic-curve keys are shorter, they need fewer qubits to attack than RSA keys of similar classical strength.

## Summary

- Factoring an odd composite $N$ that is not a prime power reduces to finding the order $r$ of a random $a$ modulo $N$: if $r$ is even and $a^{r/2} \not\equiv -1$, then $\gcd(a^{r/2} \pm 1, N)$ are factors. This works for at least half of all $a$.
- Order finding is phase estimation on $U_a|y\rangle = |ay \bmod N\rangle$, whose eigenvalues are $e^{2\pi i s/r}$. The start state $|1\rangle$ is an equal superposition of the eigenstates.
- With about $2\log_2 N$ counting qubits, continued fractions turn one measurement into $s/r$ in lowest terms. A few runs and an lcm give $r$.
- Modular exponentiation dominates: about $n^3$ gates on about $2n$ to $3n$ logical qubits. Published estimates for 2048-bit RSA fell from about 20 million physical qubits in 2019 to under a million in 2025, under the same hardware assumptions.
- Discrete logarithms, including on elliptic curves, fall to the same method.

## Exercises

::: exercise 1 · Warm-up
List the powers $2^x \bmod 21$ for $x = 0, 1, \ldots, 7$. What is the order of 2 modulo 21, and which factors does it give?

::: solution
$1, 2, 4, 8, 16, 11, 1, 2$. The order is $r = 6$. $2^3 = 8$, which is not $\equiv -1 = 20$. $\gcd(7, 21) = 7$ and $\gcd(9, 21) = 3$.
:::
:::

::: exercise 2 · Warm-up
For $N = 15$, which $a$ in $\{2, 4, 7, 8, 11, 13, 14\}$ fail to give factors, and why?

::: solution
Orders: $2 \to 4$, $4 \to 2$, $7 \to 4$, $8 \to 4$, $11 \to 2$, $13 \to 4$, $14 \to 2$. All are even. $a^{r/2}$: $4, 4, 4, 4, 11, 4, 14$. Only $a = 14$ has $a^{r/2} = 14 \equiv -1$, so it fails. The rest work, for example $a = 11$: $\gcd(10, 15) = 5$ and $\gcd(12, 15) = 3$.
:::
:::

::: exercise 3 · Core
Check directly that $U_a|u_s\rangle = e^{2\pi i s/r}|u_s\rangle$, and that $\frac{1}{\sqrt r}\sum_s |u_s\rangle = |1\rangle$.

::: solution
$U_a|u_s\rangle = \frac{1}{\sqrt r}\sum_k e^{-2\pi i sk/r}|a^{k+1}\rangle$. Substitute $k' = k + 1$, with $a^r = 1$ wrapping $k' = r$ to $0$: $\frac{1}{\sqrt r}\sum_{k'} e^{-2\pi i s(k'-1)/r}|a^{k'}\rangle = e^{2\pi i s/r}|u_s\rangle$. For the sum: $\frac{1}{r}\sum_k \big(\sum_s e^{-2\pi i sk/r}\big)|a^k\rangle$; the inner sum is $r$ for $k = 0$ and 0 otherwise, leaving $|a^0\rangle = |1\rangle$.
:::
:::

::: exercise 4 · Core
With $N = 21$ and $Q = 512$, a run measures $y = 427$. Find the continued fraction convergents of $427/512$ with denominator below 21, and the candidate for $r$.

::: solution
$427/512 = 0.83398\ldots$. Expansion: $512/427 = 1$ remainder $85$; $427/85 = 5$ remainder $2$; $85/2 = 42$ remainder 1. So $427/512 = [0; 1, 5, 42, 2]$, with convergents $0/1$, $1/1$, $5/6$, $211/253$, … The last with denominator below 21 is $5/6$, so $r' = 6$. Indeed $2^6 \equiv 1 \pmod{21}$, and $427 \approx 5 \cdot 512/6 = 426.7$.
:::
:::

::: exercise 5 · Core
For RSA-2048, evaluate Gidney and Ekerå's formulas $3n + 0.002\,n\log_2 n$ and $0.3n^3 + 0.0005\,n^3\log_2 n$ at $n = 2048$. How many Toffolis per logical qubit is that?

::: solution
$\log_2 2048 = 11$. Qubits: $6144 + 45 = 6{,}189$. Toffolis: $2048^3 \approx 8.59\times 10^9$, times $0.3 + 0.0055 = 0.3055$, gives about $2.6 \times 10^9$. That is about 420,000 Toffolis per logical qubit, which is why the magic-state supply of Part 4 matters so much.
:::
:::

::: exercise 6 · Challenge
Prove that two different fractions $p/q$ and $p'/q'$ with $q, q' < N$ differ by more than $1/N^2$, and use it to explain why $Q \geq N^2$ is the right size for the counting register.

::: solution
$|p/q - p'/q'| = |pq' - p'q|/(qq')$. The numerator is a non-zero integer, so at least 1, and $qq' < N^2$, so the difference exceeds $1/N^2$. If $|y/Q - s/r| \le 1/(2Q) \le 1/(2N^2)$, then any other fraction with denominator below $N$ is more than $1/N^2 - 1/(2N^2) = 1/(2N^2)$ away from $y/Q$, so $s/r$ is the unique closest one, and continued fractions find it. With a smaller $Q$, two candidate fractions could both be close to $y/Q$.
:::
:::

::: exercise 7 · Challenge
Suppose the order $r$ is odd, or $a^{r/2} \equiv -1$. Show for $N = pq$ with distinct odd primes that this happens for at most half of the $a$ coprime to $N$. (Hint: by the Chinese remainder theorem, $a$ corresponds to a pair $(a \bmod p, a \bmod q)$ chosen independently. Let $2^{d_p}$ and $2^{d_q}$ be the largest powers of 2 dividing the orders modulo $p$ and $q$.)

::: solution
The order $r$ is the lcm of the orders $r_p$ and $r_q$ modulo $p$ and $q$. If $d_p \neq d_q$, say $d_p > d_q$, then $r$ is even, and $a^{r/2} \equiv 1 \pmod q$ (since $r/2$ is still a multiple of $r_q$) but $a^{r/2} \equiv -1 \pmod p$; so $a^{r/2} \not\equiv -1 \pmod N$, and the method succeeds. Failure needs $d_p = d_q$. The multiplicative group mod $p$ is cyclic of even order $p - 1$; exactly half its elements are non-squares, and those all have the same, maximal power of 2 in their order. So whatever $d_q$ is, at most half of the choices of $a \bmod p$ give $d_p = d_q$. Since the two residues are independent, failure has probability at most $1/2$.
:::
:::
