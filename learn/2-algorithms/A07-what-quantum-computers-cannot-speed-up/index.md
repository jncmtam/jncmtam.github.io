---
id: A07
title: What quantum computers cannot speed up
slug: what-quantum-computers-cannot-speed-up
headline: ["Some problems have no quantum shortcut.", "Others have one too small to use."]
dek: "A quantum algorithm is useful only if it beats the best classical method on real hardware, for a problem someone needs solved. Four obstacles stand in the way. Lower bounds prove that some problems allow no speed-up, or only a quadratic one. Getting data in and answers out can cost more than the computation. Error-corrected operations are millions of times slower than classical ones, which eats small speed-ups. And classical algorithms keep improving. This lesson goes through each obstacle with the arguments behind it, so that claims of quantum advantage can be checked."
keywords: ["lower bounds", "query complexity", "BBBV", "optimality of Grover", "parity", "polynomial method", "NP-complete", "quadratic speedup", "error-correction overhead", "data loading", "readout", "crossover", "dequantization", "quantum advantage"]
level: L2
minutes: 40
date: 2026-12-10
before: "Lesson 2.6 for Grover search. Lesson 4.11 on magic states helps with the section on overheads but is not required."
prereqs: [A06]
objectives:
  - Explain the hybrid argument behind the √N lower bound for search, and what it implies for NP-complete problems
  - State the parity lower bound and the polynomial relation between classical and quantum query complexity for total functions
  - Identify input and output bottlenecks that can erase a speed-up
  - Estimate when a quadratic speed-up beats a classical computer, given the cost of an error-corrected step
posts: [gpu-in-the-loop]
reading:
  - ref: bbbv-1997
    where: "Sections 1 to 3"
    why: "The proof that unstructured search needs order √N quantum queries, and its consequence for NP."
  - ref: beals-2001
    where: "Sections 1 to 4"
    why: "The polynomial method: quantum query algorithms give low-degree polynomials, which yields the parity bound and the polynomial relation for total functions."
  - ref: babbush-2021
    where: "The whole paper"
    why: "A careful estimate of when quadratic speed-ups pay off on surface-code machines, and the case for quartic ones."
  - ref: aaronson-2015
    where: "The whole article, which is short"
    why: "The fine print of the linear-algebra algorithms: input, output, sparsity and conditioning, which Lesson 2.10 develops."
  - ref: dalzell-2023
    where: "Section 1 and the chapters on the applications you care about"
    why: "A survey that tracks end-to-end costs, including loading and readout, for the main proposed applications."
quiz:
  - q: "What does the BBBV lower bound say about NP-complete problems?"
    options: ["They are in BQP", "Nothing", "Quantum computers solve them in polynomial time with Grover", "Brute-force search over $2^n$ candidates cannot be done with fewer than about $2^{n/2}$ queries, so a quantum computer that ignores the structure of the problem gains only a quadratic factor"]
    answer: 3
    why: "It does not prove NP is outside BQP, since a clever algorithm could use structure. It rules out the approach of searching all candidates in superposition."
  - q: "How many quantum queries are needed to compute the parity of $N$ bits?"
    options: ["About $\\sqrt N$", "At least $N/2$", "About $\\log N$", "1"]
    answer: 1
    why: "Parity has polynomial degree $N$, and a $T$-query algorithm gives a polynomial of degree at most $2T$. Deutsch's algorithm achieves $N/2$ by pairing bits."
  - q: "For total Boolean functions, with no promise on the input, how are deterministic classical and quantum query complexities related?"
    options: ["They can differ exponentially", "They are equal", "They are polynomially related: $D(f) = O(Q(f)^4)$", "Quantum is always quadratically better"]
    answer: 2
    why: "Exponential separations need a promise or structure on the input, as in Simon's problem. Without one, the gap is at most a fourth power."
  - q: "A quadratic speed-up runs on a machine whose error-corrected step takes 1 ms, against $10^9$ classical guesses per second. Roughly when does it start to win?"
    options: ["Only for searches that would take the classical computer about 20 minutes or more", "Immediately", "Never", "Only for $N < 1000$"]
    answer: 0
    why: "Setting $N/(2R) = \\frac{\\pi}{4}\\sqrt N\\,\\tau$ gives $\\sqrt N = \\frac{\\pi}{2}R\\tau \\approx 1.6\\times10^6$, so $N \\approx 2.5\\times10^{12}$ and both take about 1,200 seconds."
  - q: "A quantum algorithm produces a state whose $2^{30}$ amplitudes encode the answer to a problem. What is the catch?"
    options: ["None", "Amplitudes are always real", "The state cannot be prepared", "Reading all $2^{30}$ amplitudes takes at least that many runs, so the algorithm helps only if a few samples or one expectation value is what you need"]
    answer: 3
    why: "Each run returns 30 bits. Output that is a whole vector is the most common way exponential speed-ups disappear on closer reading."
---

In November 2020 six researchers at Google Quantum AI posted a short perspective with a blunt conclusion. Ryan Babbush, Jarrod McClean, Michael Newman, Craig Gidney, Sergio Boixo and Hartmut Neven compared quadratic quantum speed-ups, the kind Grover search gives, with classical computers on realistic error-corrected hardware. Quadratic speed-ups, they found, would not give an advantage on early fault-tolerant machines unless error correction became far cheaper. Quartic speed-ups looked much better.
{: .lead-in }

They called the conclusion folk wisdom in the small community that studies these costs, and wrote it down to put it on record. It is one of several limits that apply to every quantum algorithm, and that any claim of quantum advantage has to get past. This lesson collects them.

## Limit 1: proofs that no speed-up exists

Query complexity (Lesson 2.1) allows lower bounds: proofs that no algorithm, however clever, uses fewer queries.

### Search needs about √N queries

The first quantum lower bound came from Bennett, Bernstein, Brassard and Vazirani. Their **hybrid argument** goes roughly as follows. Run any $T$-query algorithm on the function with no marked item, and track how much amplitude each query puts on each input $x$. These "query weights" sum to $T$ over all $x$, so some $x$ receives total weight at most about $T/N$. If $x$ were marked instead, each query could change the state by at most an amount set by the square root of the weight on $x$, so the final state moves by at most about $T/\sqrt N$. To tell "nothing marked" from "$x$ marked" the states must differ by a constant, which needs $T$ of order $\sqrt N$.

::: result Optimality of Grover search
Any quantum algorithm that finds a marked item among $N$ with constant probability uses at least order $\sqrt N$ queries. Christof Zalka later showed that Grover's $\frac{\pi}{4}\sqrt N$ is optimal even in the constant.
:::

This settles what a quantum computer can do by brute force. An NP-complete problem such as satisfiability on $n$ variables has $2^n$ candidate solutions. Searching them in superposition takes about $2^{n/2}$ steps: still exponential. The bound does not prove that quantum computers cannot solve NP-complete problems efficiently, since an algorithm might use the structure of a particular problem. No such algorithm is known, and most researchers expect none exists (Lesson 6.1).

### Parity needs N/2 queries

Some problems allow no meaningful speed-up at all. To compute the parity $x_1 \oplus \cdots \oplus x_N$ of $N$ hidden bits, a classical algorithm needs all $N$ queries. Deutsch's algorithm computes the parity of two bits with one query, so pairing the bits gives $N/2$ quantum queries. Farhi, Goldstone, Gutmann and Sipser, and independently Beals and colleagues, proved in 1998 that $N/2$ is the minimum.

The second proof introduced the **polynomial method**. After $T$ queries, every amplitude of a quantum algorithm is a polynomial of degree at most $T$ in the input bits, so every output probability has degree at most $2T$. Parity, written as a polynomial in the $\pm 1$ form of the bits, has degree $N$, so $2T \geq N$.

### No exponential speed-up without structure

The polynomial method also shows something general. For a **total** function, one defined on every input with no promise, deterministic classical and quantum query complexities are polynomially related. The best bound known, from Aaronson, Ben-David, Kothari, Rao and Tal in 2020, is $D(f) = O(Q(f)^4)$, and an example shows that a fourth power is possible, up to logarithmic factors.

So exponential query speed-ups need a promise: Simon's function has the form $f(x) = f(x\oplus s)$, Shor's function is periodic. This is the precise sense in which quantum algorithms need structure.

## Limit 2: getting data in and answers out

The query model treats the input as free. Real problems come with data.

**Input.** If a problem's input is a list of $N$ numbers stored classically, an algorithm that touches every number needs at least $N$ steps to load it, which wipes out any speed-up below linear. Proposals to avoid this assume a quantum random access memory (QRAM) that answers superposition queries in $O(\log N)$ time; no such device exists at useful scale, and building one would need about $N$ components, each of which must be reliable.

**Output.** A quantum computation ends in a measurement. Each run returns $n$ bits. An algorithm whose answer is "a state with $2^n$ amplitudes" is useful only when a few samples or a single average of that state is what you need. Learning all the amplitudes needs at least $2^n$ runs.

::: pitfall "The answer is in the quantum state, so the algorithm solved the problem"
A state that encodes an answer is not the answer. Shor's algorithm works because one measured number, plus classical post-processing, gives the factors. When the output is a vector, a distribution or a matrix, the cost of extracting what you need has to be counted, and it is often what decides whether there is an advantage. Lesson 2.10 is a case study.
:::

## Limit 3: slow operations

A classical processor does billions of simple operations per second per core, and search is easy to split across many cores. An error-corrected quantum computer does far fewer. A surface-code cycle takes about a microsecond on superconducting hardware and longer on ions and atoms, a logical operation takes many cycles, and non-Clifford gates wait for magic states (Lesson 4.11). Each step of a Grover search also has to compute the oracle reversibly, which may take thousands of logical gates.

A quadratic speed-up pays off only after the two running times cross. With $R$ classical guesses per second against $\frac{\pi}{4}\sqrt N$ Grover steps of $\tau$ seconds each, the times are equal when
$$\frac{N}{2R} = \frac{\pi}{4}\sqrt N\,\tau \quad\Longrightarrow\quad \sqrt N = \frac{\pi}{2}R\tau,$$
and both machines then take time $\frac{\pi^2}{8}R\tau^2$. The break-even time grows with the square of the quantum step time.

<figure class="wg-fig">
<div class="wg" data-widget="grover" data-mode="race"><p class="wg-alt">Interactive comparison of brute-force search and Grover search. Two sliders set the classical guesses per second, from 10^6 to 10^18, and the time per Grover step on an error-corrected machine, from 0.1 microseconds to 0.1 seconds. A log-log chart shows time against the number of items N, from 2^10 to 2^90, for both: brute force as a line of slope 1 and Grover as a line of slope one half, with horizontal guides at one second, an hour, a day, a year, a thousand years and the age of the universe. A circle marks where the lines cross, and readouts give the break-even N and the time both machines take there.</p></div>
<figcaption><b>Try it.</b> Start from 10⁹ guesses per second and 1 ms per step: Grover wins only for searches longer than about 20 minutes. Raise the classical rate to 10¹², which a cluster of processors reaches, and break-even moves to about two weeks. Then shorten the quantum step tenfold and see how much it buys back.</figcaption>
</figure>

The calculation is crude: it ignores that classical search spreads over many machines while Grover search gains only the square root of the number of quantum machines, and that the quantum computer must run the whole search without a logical failure. Both make the picture worse for Grover. A speed-up of degree four, where the quantum cost grows like $N^{1/4}$ against $N$, crosses much sooner, which is why Babbush and colleagues pointed attention there.

## Limit 4: classical algorithms improve

A speed-up is measured against the best classical algorithm, and that is a moving target. In 2018 Ewin Tang, then an undergraduate at the University of Texas at Austin, found a classical algorithm for recommendation systems that matched the quantum one that had been thought exponentially faster, under the same assumptions about access to the data. Several other quantum machine-learning speed-ups fell the same way (Lesson 6.5). Simulations of quantum experiments have also been sped up classically many times (Lesson 6.3).

The algorithms that have survived decades of classical attention have something in common: a structure, such as periodicity or the physics of quantum systems, that classical methods are not known to exploit. Shor's algorithm and the simulation of quantum systems (Lesson 2.8) are the main examples.

::: lab Where this shows up
Before quoting a speed-up, ask five questions. Is it exponential, high-degree polynomial, or quadratic? Against which classical algorithm, and is that the best known? How is the input loaded, and how is the answer read out? What does one logical step cost on the intended hardware? How large must the problem be before the quantum machine wins, and how long does it then run? Resource estimates (Lesson 2.12) answer the last two, and the survey by Dalzell and colleagues tracks them for the main applications.
:::

## Summary

- Lower bounds are possible in the query model. Unstructured search needs order $\sqrt N$ queries (BBBV), so brute-force search over $2^n$ candidates stays exponential, and Grover search is optimal.
- Parity needs $N/2$ quantum queries, by the polynomial method. For total functions, classical and quantum query complexities differ by at most a fourth power: exponential gaps need structure or a promise.
- Loading $N$ classical numbers and reading out $2^n$ amplitudes both cost far more than the algorithms that assume them away.
- Error-corrected steps are slow, so a quadratic speed-up wins only for runs whose length grows with the square of the step time. Speed-ups of degree four or more fare much better.
- Classical algorithms improve; the surviving exponential speed-ups rest on structure such as periodicity or quantum dynamics.

## Exercises

::: exercise 1 · Warm-up
Satisfiability on $n = 100$ variables is attacked by Grover search over all assignments. How many Grover steps does that take, roughly? How long at one step per microsecond?

::: solution
$\frac{\pi}{4}\sqrt{2^{100}} = \frac{\pi}{4}2^{50} \approx 8.8\times 10^{14}$ steps. At $10^{-6}$ s per step that is $8.8 \times 10^8$ s, about 28 years. Clever classical solvers handle many 100-variable instances in moments, because real instances have structure.
:::
:::

::: exercise 2 · Warm-up
Write the parity of two bits $x_1, x_2$ in the $\pm 1$ form $y_i = (-1)^{x_i}$, as a polynomial. What is its degree?

::: solution
$(-1)^{x_1\oplus x_2} = y_1y_2$, degree 2. For $N$ bits it is $y_1y_2\cdots y_N$, degree $N$.
:::
:::

::: exercise 3 · Core
Show how to compute the parity of $N$ bits (with $N$ even) using $N/2$ quantum queries, by applying Deutsch's algorithm to pairs.

::: solution
Treat each pair $(x_{2i-1}, x_{2i})$ as a one-bit function $g(0) = x_{2i-1}$, $g(1) = x_{2i}$. Deutsch's algorithm returns $g(0)\oplus g(1)$ with one query to $g$, and one query to $g$ is one query to the input. Do this for all $N/2$ pairs and add the results mod 2.
:::
:::

::: exercise 4 · Core
Derive the break-even time $\frac{\pi^2}{8}R\tau^2$ from the equation in the lesson. If $\tau$ is 10 μs and $R = 10^{10}$, what is it?

::: solution
From $\sqrt N = \frac{\pi}{2}R\tau$, $N = \frac{\pi^2}{4}R^2\tau^2$, and the classical time is $N/(2R) = \frac{\pi^2}{8}R\tau^2$. With $R = 10^{10}$ and $\tau = 10^{-5}$: $\frac{\pi^2}{8}\times 10^{10}\times 10^{-10} \approx 1.2$ seconds, at $N \approx 2.5\times10^{10}$. A fast quantum step makes the crossover easy, which is why step time is the parameter to watch.
:::
:::

::: exercise 5 · Core
Classical search splits perfectly across $P$ processors. Grover search split across $P$ quantum computers, each searching $N/P$ items, takes $\frac{\pi}{4}\sqrt{N/P}$ steps. By what factor does the break-even size $N$ grow when both sides use $P$ machines?

::: solution
Classical time $N/(2RP)$, quantum $\frac{\pi}{4}\sqrt{N/P}\,\tau$. Equal when $\sqrt N = \frac{\pi}{2}R\tau\sqrt P$, so $N$ grows by a factor of $P$, and the break-even time $\frac{\pi^2}{8}R\tau^2$ is unchanged. Parallelism does not help the quantum side catch up.
:::
:::

::: exercise 6 · Challenge
Repeat the break-even calculation for a quartic speed-up, with classical cost $N/R$ and quantum cost $N^{1/4}\tau$. How does the break-even time depend on $R\tau$? Compare with the quadratic case for $R = 10^{12}$ and $\tau = 1$ ms.

::: solution
$N/R = N^{1/4}\tau$ gives $N^{3/4} = R\tau$, so $N = (R\tau)^{4/3}$ and the time is $N/R = R^{1/3}\tau^{4/3}$. With $R\tau = 10^9$: $N = 10^{12}$ and time $1$ second. The quadratic case gives $\frac{\pi^2}{8}R\tau^2 \approx 1.2\times10^6$ s, about two weeks. The higher degree moves break-even from weeks to seconds under the same assumptions.
:::
:::

::: exercise 7 · Challenge
Use the polynomial method to show that computing the OR of $N$ bits with certainty (zero error) needs at least $N/2$ quantum queries. Why does this not contradict Grover's $O(\sqrt N)$?

::: solution
An exact algorithm's acceptance probability equals OR on every input, so it is a polynomial of degree at most $2T$ that represents OR exactly. The exact polynomial for OR is $1 - \prod_i(1 - x_i)$ in the 0/1 form, of degree $N$, and the representation is unique, so $2T \geq N$. Grover's algorithm has a small error probability; allowing error lets a polynomial of degree about $\sqrt N$ approximate OR, which is the bounded-error lower bound's matching side.
:::
:::
