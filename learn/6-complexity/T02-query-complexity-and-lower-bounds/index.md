---
id: T02
title: Query complexity and lower bounds
slug: query-lower-bounds
headline: ["To prove that no quantum algorithm is faster,", "count queries, and turn them into polynomials."]
dek: "Lower bounds are where quantum computing meets proof: statements that no algorithm, however clever, can do better. In the query model they are within reach. This lesson develops the two main techniques, the polynomial method and the adversary method, applies them to OR, parity and the collision problem, and explains what they say about where quantum speed-ups can come from."
keywords: ["query complexity", "lower bounds", "polynomial method", "approximate degree", "symmetrization", "Chebyshev polynomials", "Markov inequality", "adversary method", "general adversary bound", "span programs", "collision problem", "element distinctness", "total functions", "promise problems"]
level: L3
minutes: 60
date: 2026-12-11
before: "Lesson 6.1 for complexity classes, Lesson 2.6 for Grover search and Lesson 2.7 for the first lower bounds."
prereqs: [T01, A06]
objectives:
  - State the query model precisely and prove that amplitudes after T queries are polynomials of degree at most T in the input bits
  - Use symmetrization and approximation theory to show that OR needs order √N queries, and see why Chebyshev polynomials make that tight
  - Apply Ambainis's adversary bound to a simple function, and state what the general adversary bound achieves
  - Explain why total functions allow only polynomial quantum speed-ups, and what promises add
posts: []
reading:
  - ref: beals-2001
    where: "Sections 1 to 4"
    why: "The paper that introduced the polynomial method for quantum queries."
  - ref: ambainis-2002
    where: "The introduction and the proof of the basic theorem"
    why: "The adversary method, in the form most often used in practice."
  - ref: aaronson-shi-2004
    where: "The introduction and the outline of the proof"
    why: "A hard lower bound, for the collision problem, obtained by extending the polynomial method."
  - ref: dewolf-notes
    where: "The chapters on query lower bounds"
    why: "Clear proofs of both methods, with exercises."
quiz:
  - q: "After T queries, what is the largest possible degree of the acceptance probability, as a polynomial in the input bits?"
    options: ["T", "2T", "T²", "2^T"]
    answer: 1
    why: "Each amplitude has degree at most T, and the probability is a sum of squared magnitudes."
  - q: "What is the quantum query complexity of computing the parity of N bits?"
    options: ["N/2", "√N", "log N", "1"]
    answer: 0
    why: "Parity has degree N as a polynomial, so 2T ≥ N; pairing bits with Deutsch's algorithm achieves N/2."
  - q: "What does symmetrization do in the polynomial method?"
    options: ["It makes the algorithm faster", "It averages a polynomial over permutations of the input, giving a polynomial in the Hamming weight of the same or lower degree", "It replaces the input with a random one", "It removes the measurement"]
    answer: 1
    why: "For symmetric functions such as OR, this reduces a question about N variables to one about a single variable."
  - q: "What is the quantum query complexity of the collision problem, deciding whether a function is one-to-one or two-to-one?"
    options: ["Θ(1)", "Θ(√N)", "Θ(N)", "Θ(N^{1/3})"]
    answer: 3
    why: "Brassard, Høyer and Tapp gave an O(N^{1/3}) algorithm, and Aaronson and Shi proved it optimal with the polynomial method."
  - q: "What did Reichardt show about the general adversary bound?"
    options: ["It is nearly tight: it characterises quantum query complexity", "It is always zero", "It applies only to OR", "It is weaker than the polynomial method"]
    answer: 0
    why: "Using span programs, he turned the dual of the bound into an algorithm, so the bound and the true complexity agree up to small factors."
---

In a paper published in 1994, Noam Nisan and Mario Szegedy asked a question with no quantum mechanics in it: how low can the degree of a real polynomial be if it approximates a Boolean function on every input? For the OR of $N$ bits they found the answer to be about $\sqrt N$, using a century-old inequality about how fast polynomials can grow.
{: .lead-in }

In 1998 Robert Beals, Harry Buhrman, Richard Cleve, Michele Mosca and Ronald de Wolf noticed that this was also a statement about quantum computers. A quantum algorithm's acceptance probability is a polynomial in its input, of degree at most twice the number of queries. Lower bounds on degree become lower bounds on queries, and Grover's $\sqrt N$ is exactly what the approximation theory allows.

## The query model

The input is a string $x \in \{0,1\}^N$ that the algorithm cannot read directly. It may only query an oracle
$$O_x|i, b\rangle = |i, b \oplus x_i\rangle,$$
acting on an index register and an answer bit, plus any workspace. A $T$-query algorithm is a sequence $U_T O_x U_{T-1} \cdots U_1 O_x U_0$ applied to a fixed starting state, where the unitaries $U_t$ do not depend on $x$, followed by a measurement. The cost is $T$; everything else is free.

The **quantum query complexity** $Q(f)$ of a function $f$ is the smallest $T$ that computes $f(x)$ with error at most ⅓ on every allowed input. The corresponding deterministic and randomised costs are $D(f)$ and $R(f)$.

Because the model counts only queries, lower bounds in it are proofs: no algorithm, whatever it does between queries, can do better.

## The polynomial method

::: result Amplitudes are polynomials
After $T$ queries, every amplitude of the state is a polynomial of degree at most $T$ in the bits $x_1, \ldots, x_N$. Every measurement probability is therefore a real polynomial of degree at most $2T$.
:::

The reason is that one query changes amplitudes linearly, with coefficients $x_i$ or $1 - x_i$ (Exercise 1), and the unitaries in between mix amplitudes without involving $x$. So each query raises the degree by at most one.

A $T$-query algorithm for $f$ thus gives a polynomial $p$ of degree at most $2T$ with $|p(x) - f(x)| \leq \frac13$ on every input. The smallest such degree is the **approximate degree** $\widetilde{\deg}(f)$, and
$$Q(f) \geq \tfrac12\,\widetilde{\deg}(f).$$

For exact algorithms, which never err, the polynomial must equal $f$, and the bound becomes $Q_E(f) \geq \frac12\deg(f)$. Parity has degree $N$ in the $\pm1$ representation, so it needs $N/2$ queries, which Deutsch's algorithm applied to pairs achieves.

## OR and the square root

For a symmetric function, one that depends only on the number of ones $k = |x|$, the approximating polynomial can be **symmetrized**: averaging it over all permutations of the input gives a polynomial $q(k)$ in one variable, of no higher degree (Exercise 4). For OR this polynomial must satisfy
$$q(0) \leq \tfrac13, \qquad q(k) \geq \tfrac23 \ \text{ for } 1 \leq k \leq N,$$
and $0 \leq q(k) \leq 1$ at every integer $k$ from 0 to $N$.

So $q$ rises by at least ⅓ between $k = 0$ and $k = 1$, yet stays bounded on all $N + 1$ integer points. A classical inequality of the brothers Markov bounds the derivative of a bounded polynomial by the square of its degree, and from it Nisan and Szegedy, and also Ramamohan Paturi, showed that the degree must be of order $\sqrt N$.

The bound is tight, and Chebyshev polynomials show why. $T_d(y)$ stays between $-1$ and $1$ on $[-1, 1]$ and then grows as fast as any polynomial of degree $d$ can. Map $k = 1, \ldots, N$ into $[-1, 1]$; then $k = 0$ lands just outside, where $T_d$ is already large, so $1 - T_d^2/T_d(\text{outside})^2$ is 0 at $k = 0$ and close to 1 for every $k \geq 1$.

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="poly"><p class="wg-alt">Interactive polynomial for the OR function. Sliders set the number of input bits N, as a power of two from 4 to 1,024, and the number of queries T. A chart plots, against the number of ones k from 0 to N, a polynomial of degree 2T built from a Chebyshev polynomial: it is 0 at k = 0 and must stay above two thirds, the shaded band, for every k from 1 to N. The curve is green when it succeeds and red when it dips below. Readouts give the worst error for k at least 1 and the smallest degree that achieves error one third, compared with the square root of N and Grover's number of queries.</p></div>
<figcaption><b>Try it.</b> At N = 64 with 4 queries the curve dips to about 0.58 at k = 1: not good enough. Five queries pass, with worst error 0.28. Raise N to 1,024 and find the smallest passing T: 19, against √N = 32 and Grover's 25. Quadruple N and the degree needed roughly doubles.</figcaption>
</figure>

The polynomial method also gives harder results. In 2004 Scott Aaronson and Yaoyun Shi proved that the **collision problem**, deciding whether a function on $N$ points is one-to-one or two-to-one, needs order $N^{1/3}$ queries, matching an algorithm of Gilles Brassard, Peter Høyer and Alain Tapp. From it follows an $N^{2/3}$ bound for **element distinctness**, matched by Ambainis's quantum walk (Lesson 2.11).

## The adversary method

In 2000 Andris Ambainis proposed a different technique. Imagine running the algorithm on a superposition of inputs, some with $f = 0$ and some with $f = 1$, entangled with a register that records which input it is. At the start, the algorithm's state carries no information about the input. At the end, states for inputs with different answers must be nearly orthogonal. Each query can only change the overlap by a limited amount, set by how many pairs of inputs differ at any single position.

::: result Ambainis's adversary bound
Let $R$ relate inputs with $f(x) = 0$ to inputs with $f(y) = 1$. Suppose every such $x$ is related to at least $m$ inputs $y$, every $y$ to at least $m'$ inputs $x$, and, for each input and each position $i$, at most $\ell$ (respectively $\ell'$) of its partners differ from it at position $i$. Then
$$Q(f) = \Omega\!\left(\sqrt{\frac{m\,m'}{\ell\,\ell'}}\right).$$
:::

For OR, relating the all-zero input to the $N$ inputs with a single one gives $\sqrt N$ immediately (Exercise 5). The method is often easier to apply than the polynomial method, especially for functions that are not symmetric.

Allowing negative weights in the relation gives the **general adversary bound**. In 2009 Ben Reichardt showed that this bound is nearly tight for every Boolean function: its dual can be turned into an algorithm through span programs. Quantum query complexity is thereby characterised by a semidefinite program. The polynomial method has no such guarantee: there are functions whose approximate degree is well below their query complexity.

::: pitfall "A lower bound in the query model proves that no fast algorithm exists"
Query lower bounds apply to algorithms that access the input only through the oracle. A real problem usually has a short description, such as a formula for satisfiability, and an algorithm may exploit that description in ways no oracle algorithm can. The $\sqrt N$ bound shows that brute-force search gains only quadratically; it does not by itself show that NP-complete problems are hard for quantum computers.
:::

## Structure and speed-up

For **total** functions, defined on all $2^N$ inputs, the polynomial method shows that quantum and classical query complexities are polynomially related. Beals and colleagues proved $D(f) = O(Q(f)^6)$. In 2021 Aaronson, Shalev Ben-David, Robin Kothari, Shravas Rao and Tal improved this to $D(f) = O(Q(f)^4)$, using Hao Huang's proof of the sensitivity conjecture, and a function built from pointers by Ambainis and colleagues shows that the fourth power can occur, up to logarithmic factors.

Exponential separations need a **promise**: a restriction on the allowed inputs, such as periodicity for Shor's algorithm or the hidden XOR mask in Simon's problem. Query complexity makes precise the statement that quantum algorithms need structure.

::: lab Where this shows up
Lower bounds guide algorithm design: when a quantum algorithm matches a lower bound, the search for a better one can stop. Grover's search, amplitude estimation, element distinctness and collision finding are all known to be optimal in the query model. The adversary bound's dual, as span programs and later "learning graphs", has also been used to discover new quantum algorithms. Lower bounds for collision finding enter the analysis of hash functions in post-quantum cryptography (Lesson 7.4).
:::

## Summary

- In the query model, an algorithm accesses its input only through an oracle, and the cost is the number of queries.
- After $T$ queries, amplitudes are polynomials of degree at most $T$ and probabilities of degree at most $2T$, so $Q(f) \geq \frac12\widetilde{\deg}(f)$.
- Symmetrization and the Markov inequality give $\widetilde{\deg}(\text{OR}) = \Theta(\sqrt N)$. Chebyshev polynomials show it is tight. Parity needs $N/2$ queries; collision needs $N^{1/3}$.
- Ambainis's adversary method bounds queries by how slowly an algorithm can separate related inputs. The general adversary bound is nearly tight for every function.
- For total functions, $D(f) = O(Q(f)^4)$, and this is optimal. Exponential speed-ups need promises.

## Exercises

::: exercise 1 · Warm-up
Let a state be $\sum_{i,b} \alpha_{i,b}|i, b\rangle$ (ignoring workspace). Write the amplitudes after one query $O_x$ in terms of the old ones and the bits $x_i$, and show that their degree in $x$ rises by at most one.

::: solution
$O_x$ maps $|i, b\rangle$ to $|i, b \oplus x_i\rangle$. So the new amplitudes are $\alpha'_{i,0} = (1 - x_i)\alpha_{i,0} + x_i\alpha_{i,1}$ and $\alpha'_{i,1} = x_i\alpha_{i,0} + (1 - x_i)\alpha_{i,1}$. Each is a linear combination of old amplitudes with coefficients of degree at most 1 in $x$. The unitaries between queries are fixed linear maps, which do not change degree.
:::
:::

::: exercise 2 · Warm-up
Write OR and parity of two bits as polynomials in $x_1, x_2 \in \{0, 1\}$. What is the degree of each?

::: solution
$\text{OR} = x_1 + x_2 - x_1x_2$, degree 2. Parity $= x_1 + x_2 - 2x_1x_2$, degree 2. For $N$ bits, both have degree $N$ as exact polynomials; the difference appears for approximation, where OR drops to about $\sqrt N$ and parity stays at $N$.
:::
:::

::: exercise 3 · Core
Complete the induction: show that after $T$ queries every amplitude has degree at most $T$, and every measurement probability is a real polynomial of degree at most $2T$.

::: solution
At the start, amplitudes are constants, degree 0. A fixed unitary maps amplitudes of degree at most $d$ to linear combinations of them, still degree at most $d$; a query raises the degree by at most 1 (Exercise 1). So after $T$ queries the degree is at most $T$. A probability is a sum of terms $|\alpha|^2 = (\text{Re}\,\alpha)^2 + (\text{Im}\,\alpha)^2$, where real and imaginary parts are real polynomials of degree at most $T$, giving degree at most $2T$. Since $x_i^2 = x_i$ on Boolean inputs, the result can be reduced to a multilinear polynomial of the same or lower degree.
:::
:::

::: exercise 4 · Core
Let $p(x)$ be a multilinear polynomial of degree $d$ on $N$ bits. Show that $q(k)$, the average of $p$ over all inputs with $|x| = k$, is a polynomial in $k$ of degree at most $d$. (Hint: average a single monomial $x_{i_1}\cdots x_{i_j}$ first.)

::: solution
The monomial equals 1 exactly when all $j$ chosen bits are 1. Among inputs with $k$ ones, the fraction with those $j$ bits set is $\binom{N - j}{k - j}/\binom{N}{k} = \frac{k(k-1)\cdots(k-j+1)}{N(N-1)\cdots(N-j+1)}$, a polynomial in $k$ of degree $j \leq d$. By linearity, $q(k)$ is a sum of such terms.
:::
:::

::: exercise 5 · Core
Apply Ambainis's bound to OR on $N$ bits, relating $x = 0\cdots0$ to every $y$ with exactly one 1. Find $m$, $m'$, $\ell$ and $\ell'$.

::: solution
The all-zero input is related to $N$ inputs, so $m = N$. Each $y = e_i$ is related to one $x$, so $m' = 1$. For $x = 0\cdots0$ and position $i$, only $y = e_i$ differs from it at $i$: $\ell = 1$. For $y = e_i$, its single partner differs at position $i$ only: $\ell' = 1$. So $Q(\text{OR}) = \Omega(\sqrt N)$.
:::
:::

::: exercise 6 · Challenge
The widget's polynomial for $N = 1{,}024$ needs degree $2 \times 19$. What lower bound on queries can the polynomial method give for OR on 1,024 bits at error ⅓, at best? Compare it with Grover's 25 iterations and explain why the two need not match.

::: solution
Since a polynomial of degree 38 achieves error ⅓, the approximate degree is at most 38, and the polynomial method can prove at most $T \geq 19$ queries. Grover uses about $\frac\pi4\sqrt{1024} \approx 25$, and Zalka proved this optimal for finding a marked item. The two differ because a polynomial with the right values need not come from any quantum algorithm, and because the polynomial bound concerns deciding OR at error ⅓, a slightly easier task than finding the marked item with high probability. Both scale as $\sqrt N$; they differ in the constant.
:::
:::

::: exercise 7 · Challenge
Suppose $f$ is total and $D(f) = O(Q(f)^4)$. Show that no total function has an exponential quantum speed-up in the query model. Then explain how Simon's problem, which has $Q = O(n)$ and $R = \Omega(2^{n/2})$ on $n$-bit indices, escapes this argument.

::: solution
If $Q(f) = T$, then $D(f) = O(T^4)$, so the classical cost is at most a polynomial in the quantum cost; an exponential gap would require $D$ to exceed every polynomial of $Q$. Simon's problem is not total: it is defined only on functions with the promise $f(x) = f(x \oplus s)$ for some hidden $s$. On inputs outside the promise there is no correct answer, so the polynomial method's argument about total functions does not apply, and exponential separations become possible.
:::
:::
