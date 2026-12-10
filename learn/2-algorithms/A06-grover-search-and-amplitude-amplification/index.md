---
id: A06
title: Grover search and amplitude amplification
slug: grover-search-and-amplitude-amplification
headline: ["Find one item in a million", "with about a thousand looks."]
dek: "In 1996 Lov Grover found a quantum algorithm that searches N unsorted items in about the square root of N steps, against N/2 on average for checking one by one. It works by turning the state a small, fixed angle at each step, using nothing but two reflections. The speed-up is only quadratic, but it applies to almost any problem where you can recognise a solution, and the same rotation, called amplitude amplification, speeds up any algorithm that succeeds with small probability. This lesson builds the geometry, the circuit, the exact number of steps, and the extensions to unknown numbers of solutions, counting and estimation."
keywords: ["Grover's algorithm", "unstructured search", "quadratic speedup", "oracle", "diffusion operator", "inversion about the mean", "reflection", "rotation", "amplitude amplification", "amplitude estimation", "quantum counting", "optimality", "Monte Carlo"]
level: L1
minutes: 60
date: 2026-12-10
before: "Lesson 2.1 for phase oracles, and Lesson 2.4 for phase estimation, which the section on counting uses."
prereqs: [A01, A04]
objectives:
  - State the unstructured search problem and compare classical and quantum query counts
  - Show that the oracle and the diffusion are reflections, and that together they turn the state by 2θ with sin θ = √(M/N)
  - Compute the best number of Grover steps and the success probability, and explain why running longer makes things worse
  - Apply amplitude amplification to any algorithm with success probability p, and describe quantum counting and amplitude estimation
posts: []
reading:
  - ref: grover-1996
    where: "The whole paper, which is short"
    why: "The original algorithm, presented as inversion about the average."
  - ref: nielsen-chuang
    where: "Section 6.1, The quantum search algorithm, and Section 6.3, Quantum counting"
    why: "The two-dimensional geometric picture used in this lesson, with the circuit for the diffusion and the counting algorithm."
  - ref: bbht-1998
    where: "Sections 1 to 4"
    why: "The exact analysis, and the method for when the number of solutions is unknown."
  - ref: bhmt-2002
    where: "Sections 1 to 3"
    why: "Amplitude amplification and amplitude estimation for any algorithm, which is how Grover's idea is used today."
  - ref: montanaro-2015
    where: "Section 1"
    why: "How amplitude estimation gives a quadratic speed-up for Monte Carlo estimation."
quiz:
  - q: "One item in $N = 10^6$ is marked. About how many oracle queries does Grover's algorithm need?"
    options: ["About 785", "About 20", "About 500,000", "About $10^6$"]
    answer: 0
    why: "$\\frac{\\pi}{4}\\sqrt{10^6} \\approx 785$. Checking classically one at a time takes 500,000 on average."
  - q: "What does the diffusion operator do to the amplitudes of the items?"
    options: ["Flips the sign of the marked items", "Measures them", "Sets them all equal", "Reflects every amplitude about their mean"]
    answer: 3
    why: "$2|s\\rangle\\langle s| - I$ maps each amplitude $a$ to $2\\bar a - a$. After the oracle has made the marked amplitudes negative, this pushes them far above the mean."
  - q: "With $N = 4$ and one marked item, how many Grover steps find it with certainty?"
    options: ["Two", "One", "Three", "It cannot be done with certainty"]
    answer: 1
    why: "$\\sin\\theta = 1/2$, so $\\theta = 30°$. One step turns the state by $60°$ to $90°$, exactly onto the marked item."
  - q: "You run twice the best number of Grover steps. What happens?"
    options: ["Success becomes even more likely", "Nothing changes", "The state turns past the marked direction and the success probability falls, close to zero", "The algorithm crashes"]
    answer: 2
    why: "Each step turns by a fixed $2\\theta$. After about $\\pi/(2\\theta)$ steps the state has turned half a circle and is back near the start."
  - q: "An algorithm $A$ finds a solution with probability $p = 10^{-4}$. Repeating it classically needs about $10^4$ runs. What does amplitude amplification need?"
    options: ["About 80 rounds, each using $A$ once and $A^{-1}$ once", "About $10^4$", "About 4", "It does not apply"]
    answer: 0
    why: "The success amplitude is $\\sin\\theta = \\sqrt p = 0.01$, so about $\\frac{\\pi}{4}/0.01 \\approx 79$ rounds, each using $A$ once and $A^{-1}$ once."
---

In 1996 Lov Grover, a physicist at Bell Laboratories, presented a paper at the Symposium on Theory of Computing with the title *A fast quantum mechanical algorithm for database search*. Shor's algorithm, two years old, had shown that quantum computers could solve certain structured problems exponentially faster. Grover asked about the least structured problem there is: a list of $N$ items, one of which is marked, and no clue where. Checking items one by one takes $N/2$ looks on average. Grover's algorithm takes about $\frac{\pi}{4}\sqrt N$.
{: .lead-in }

Bennett, Bernstein, Brassard and Vazirani proved in the same period that no quantum algorithm can do better than a constant times $\sqrt N$, so the speed-up is the best possible for this problem. In 1998 Jonathan Jones, Michele Mosca and Rasmus Hansen ran Grover's algorithm on two nuclear spins, finding one item among four in a single step.

The quadratic speed-up is far smaller than Shor's exponential one, and Lesson 2.7 shows how much of it error correction eats. Its value is generality. Any problem where a proposed solution can be checked becomes a search, and amplitude amplification, the same idea in general form, sits inside many other algorithms.

## The search problem

There are $N = 2^n$ items labelled by $n$-bit strings, and a function $f(x) = 1$ for the $M$ marked items and 0 for the rest. You can query $f$; nothing else is known. Find a marked item.

Classically, every query reveals one item. With $M = 1$, you need $N/2$ queries on average and $N - 1$ in the worst case, and randomness does not help.

Quantumly, the query is the phase oracle of Lesson 2.1: $O_f|x\rangle = (-1)^{f(x)}|x\rangle$. The marked items get a minus sign. A sign is invisible to measurement, so the algorithm must turn it into amplitude.

## Two reflections make a rotation

Start in the uniform superposition $|s\rangle = H^{\otimes n}|0\rangle = \frac{1}{\sqrt N}\sum_x |x\rangle$. Split it into marked and unmarked parts:
$$|\beta\rangle = \frac{1}{\sqrt M}\sum_{f(x) = 1}|x\rangle, \qquad |\alpha\rangle = \frac{1}{\sqrt{N-M}}\sum_{f(x)=0}|x\rangle,$$
$$|s\rangle = \cos\theta\,|\alpha\rangle + \sin\theta\,|\beta\rangle, \qquad \sin\theta = \sqrt{M/N}.$$

The whole algorithm stays in the plane spanned by $|\alpha\rangle$ and $|\beta\rangle$. Two operations act on it.

- The **oracle** $O_f$ flips the sign of $|\beta\rangle$ and leaves $|\alpha\rangle$ alone. In the plane, that is a reflection across the $|\alpha\rangle$ axis.
- The **diffusion** $D = 2|s\rangle\langle s| - I$ leaves $|s\rangle$ alone and flips the sign of anything perpendicular to it. That is a reflection across the $|s\rangle$ axis.

Two reflections across lines that meet at angle $\theta$ make a rotation by $2\theta$. So one Grover step $G = D\,O_f$ turns the state by $2\theta$ towards $|\beta\rangle$.

::: result Grover's algorithm
After $k$ steps the state is
$$G^k|s\rangle = \cos\big((2k+1)\theta\big)|\alpha\rangle + \sin\big((2k+1)\theta\big)|\beta\rangle,$$
and measuring gives a marked item with probability $\sin^2\big((2k+1)\theta\big)$. The best $k$ is the whole number nearest to $\frac{\pi}{4\theta} - \frac12$. For $M \ll N$ this is about $\frac{\pi}{4}\sqrt{N/M}$, and the success probability is at least $1 - M/N$.
:::

<figure class="wg-fig">
<div class="wg" data-widget="grover" data-mode="rotate"><p class="wg-alt">Interactive Grover search. Buttons choose the number of qubits n (N = 2^n items) and a slider the number of marked items M. On the left, a circle shows the state as an arrow in the plane of |α⟩ (unmarked) and |β⟩ (marked), with the start direction |s⟩ dashed and earlier positions as dots. On the right, bars show the signed amplitude of each item (up to 32), marked items in white, with a dashed line at the mean. Below, a curve shows the probability of measuring a marked item after k steps, with the current step highlighted. Buttons apply the oracle, the diffusion, a full Grover step, or reset.</p></div>
<figcaption><b>Try it.</b> With n = 2 and one marked item, press Grover step once: the arrow lands on |β⟩. With n = 6, press Oracle and Diffusion separately and watch the bars: the oracle flips the white bar below zero, and the diffusion reflects every bar about the dashed mean, which throws the white bar up. Keep stepping past the best point and the probability falls.</figcaption>
</figure>

### Inversion about the mean

Grover described the diffusion differently, and his picture is worth having. Write the state as amplitudes $a_x$ with mean $\bar a$. Then
$$D\sum_x a_x|x\rangle = \sum_x (2\bar a - a_x)|x\rangle:$$
each amplitude is reflected about the mean. At the start every amplitude is $1/\sqrt N$. The oracle makes the marked one $-1/\sqrt N$, which lowers the mean slightly. Reflecting about the mean leaves the unmarked amplitudes almost where they were and sends the marked one to about $3/\sqrt N$. Each step adds about $2/\sqrt N$ to it, so about $\sqrt N$ steps are needed to bring it near 1.

### Why stopping matters

The rotation does not stop at $|\beta\rangle$. After the best number of steps the next ones turn the state past it, and after about twice the best number it is back near the start. Grover's algorithm is not like a classical search that can only get closer. The number of steps must be chosen in advance, which needs $M$, or at least an estimate of it.

## The circuit

The diffusion is $H^{\otimes n}(2|0\rangle\langle 0| - I)H^{\otimes n}$. The middle part flips the sign of every basis state except $|0\ldots0\rangle$, which up to a global sign is a phase flip on $|0\ldots0\rangle$ alone. Build it with X gates on every qubit, a Z controlled by all the others (a multi-controlled Z, made from Toffolis and one scratch qubit), and X gates again.

One Grover step is then one oracle query plus about $n$ one-qubit gates and one $n$-qubit controlled Z. The oracle is the expensive part in practice: it must compute $f$ reversibly on a superposition, for example by checking whether an assignment satisfies a formula, and then uncompute its scratch work (Lesson 2.1).

::: pitfall "Grover's algorithm searches a database"
Grover's title used the word, and the image stuck. A physical database of $N$ records has to be loaded into the oracle, which takes about $N$ operations, already more than brute force. Grover search helps when the items are not stored but computed: candidate keys, assignments, paths. The oracle checks a candidate by computation, and the quantum computer never holds a list.
:::

## Unknown numbers of solutions

If $M$ is unknown, the best number of steps is unknown too. Boyer, Brassard, Høyer and Tapp gave a simple fix in 1996: choose the number of steps at random from a range, run, check the result classically, and grow the range by a constant factor each time it fails. The expected number of queries stays of order $\sqrt{N/M}$, and if there are no solutions the method stops after about $\sqrt N$ queries and reports none.

## Amplitude amplification

Nothing in the rotation argument needed the start to be the uniform superposition. Let $A$ be any algorithm, quantum or classical made reversible, that prepares
$$A|0\rangle = \sqrt{1-p}\,|\text{bad}\rangle + \sqrt p\,|\text{good}\rangle,$$
where good outcomes can be recognised by a phase oracle. Replace $H^{\otimes n}$ by $A$: the diffusion becomes $A(2|0\rangle\langle 0| - I)A^{-1}$, and the same two-reflection argument holds with $\sin\theta = \sqrt p$.

::: result Amplitude amplification
An algorithm that succeeds with probability $p$ can be made to succeed with probability close to 1 using about $\frac{\pi}{4\sqrt p}$ applications of $A$ and $A^{-1}$, against about $1/p$ repetitions classically.
:::

Grover search is the case where $A$ is the Hadamard layer and $p = M/N$. Amplitude amplification is how the quadratic speed-up is used inside larger algorithms: it boosts a heuristic, a sampling step, or a subroutine that rarely succeeds.

## Counting and estimation

The Grover step $G$ is a rotation by $2\theta$ in the plane, so its eigenvalues there are $e^{\pm 2i\theta}$. Phase estimation on $G$ (Lesson 2.4) therefore estimates $\theta$, and hence $M = N\sin^2\theta$. This is **quantum counting**, from Brassard, Høyer and Tapp in 1998.

The same applies to amplitude amplification. Estimating $p$ to precision $\varepsilon$ with **amplitude estimation** takes about $1/\varepsilon$ uses of $A$, while sampling $A$ and averaging takes about $1/\varepsilon^2$. Ashley Montanaro showed in 2015 that this gives a quadratic speed-up for Monte Carlo estimation of averages in general, which is why finance and risk analysis appear in proposals for quantum computers. The caveats of Lesson 2.7 apply in full.

::: lab Where this shows up
Grover's algorithm is the standard reference point for quantum attacks on symmetric cryptography: searching a $k$-bit key takes about $2^{k/2}$ Grover steps, which is why doubling key lengths, for example AES-256 instead of AES-128, is the usual response (Lesson 7.4). Each step runs the full cipher reversibly, so real estimates are far above $2^{k/2}$ gates. Amplitude amplification and estimation appear inside many algorithms of this part, including the linear-systems algorithm of Lesson 2.10 and quantum walks (Lesson 2.11).
:::

## Summary

- Unstructured search over $N$ items with $M$ marked needs about $N/M$ classical queries and about $\frac{\pi}{4}\sqrt{N/M}$ quantum ones. No quantum algorithm does better than order $\sqrt{N/M}$.
- The oracle reflects across the unmarked direction $|\alpha\rangle$, the diffusion across the start $|s\rangle$; together they rotate by $2\theta$ with $\sin\theta = \sqrt{M/N}$.
- After $k$ steps the success probability is $\sin^2((2k+1)\theta)$. Stopping at the right step matters: running longer turns the state away again.
- The diffusion is inversion about the mean, built from Hadamards, X gates and a multi-controlled Z. The oracle, which computes $f$ reversibly, is usually the expensive part.
- Amplitude amplification boosts any algorithm with success probability $p$ in about $1/\sqrt p$ rounds. Phase estimation on the Grover step gives quantum counting and amplitude estimation, a quadratic speed-up for Monte Carlo.

## Exercises

::: exercise 1 · Warm-up
For $N = 2^{20}$ and $M = 1$, find $\theta$, the best number of steps and the classical expected number of queries.

::: solution
$\sin\theta = 2^{-10}$, so $\theta \approx 9.77\times10^{-4}$ rad. Best $k = $ nearest whole number to $\frac{\pi}{4\theta} - \frac12 \approx 804.2 - 0.5$, so 804 steps. Classically about $2^{19} = 524{,}288$ queries.
:::
:::

::: exercise 2 · Warm-up
With $N = 8$ and one marked item, compute the amplitudes of the marked and unmarked items after one oracle and one diffusion, using inversion about the mean.

::: solution
Start: all $1/\sqrt8 \approx 0.354$. After the oracle the marked one is $-0.354$; the mean is $(7 - 1)/(8\sqrt8) = 0.265$. Reflecting: marked $2(0.265) + 0.354 = 0.884$; unmarked $2(0.265) - 0.354 = 0.177$. Check: $0.884^2 + 7(0.177)^2 \approx 0.781 + 0.219 = 1$. Success probability 78%.
:::
:::

::: exercise 3 · Core
Show that the diffusion $D = 2|s\rangle\langle s| - I$ maps amplitudes $a_x$ to $2\bar a - a_x$.

::: solution
$\langle s|\psi\rangle = \frac{1}{\sqrt N}\sum_x a_x = \sqrt N\,\bar a$. So $2|s\rangle\langle s|\psi\rangle = 2\sqrt N\bar a\cdot\frac{1}{\sqrt N}\sum_x|x\rangle = \sum_x 2\bar a|x\rangle$. Subtracting $|\psi\rangle$ gives $\sum_x(2\bar a - a_x)|x\rangle$.
:::
:::

::: exercise 4 · Core
With $N = 64$ and $M = 16$, what is $\theta$? How many steps are best, and what is the success probability? Compare with simply measuring the start state.

::: solution
$\sin\theta = \sqrt{1/4} = 1/2$, $\theta = 30°$. After $k = 1$ step the angle is $90°$: success with certainty. Measuring $|s\rangle$ directly succeeds with probability $1/4$.
:::
:::

::: exercise 5 · Core
Prove that two reflections across lines through the origin meeting at angle $\theta$ make a rotation by $2\theta$. (Use reflection across the line at angle $\phi$: $(\cos\psi, \sin\psi) \mapsto (\cos(2\phi - \psi), \sin(2\phi - \psi))$.)

::: solution
Reflect across the line at angle 0: $\psi \mapsto -\psi$. Then across the line at angle $\theta$: $-\psi \mapsto 2\theta - (-\psi) = \psi + 2\theta$. Every vector turns by $2\theta$, which is a rotation. In Grover's algorithm the first line is $|\alpha\rangle$ and the second is $|s\rangle$, at angle $\theta$.
:::
:::

::: exercise 6 · Challenge
Show that the success probability after the best number of steps is at least $1 - M/N$.

::: solution
The best $k$ makes $(2k+1)\theta$ the closest odd multiple of $\theta$ to $\pi/2$. Consecutive odd multiples differ by $2\theta$, so the closest is within $\theta$ of $\pi/2$. Then $\sin^2((2k+1)\theta) \ge \cos^2\theta = 1 - \sin^2\theta = 1 - M/N$.
:::
:::

::: exercise 7 · Challenge
Quantum counting runs phase estimation on $G$ starting from $|s\rangle$. Show that $|s\rangle$ is a superposition of the two eigenvectors of $G$ in the plane, and say what phase estimation returns. How many uses of $G$ estimate $M$ to within $\pm\sqrt M$ when $M \ll N$?

::: solution
In the plane $G$ is a rotation by $2\theta$, with eigenvectors $\frac{1}{\sqrt2}(|\alpha\rangle \pm i|\beta\rangle)$ and eigenvalues $e^{\mp 2i\theta}$. Any vector in the plane, $|s\rangle$ included, is a combination of them, with equal weights here. Phase estimation returns $\theta/\pi$ or $1 - \theta/\pi$, either of which gives $\theta$ and $M = N\sin^2\theta$. Since $M \approx N\theta^2$, an error $\delta\theta$ changes $M$ by about $2N\theta\,\delta\theta = 2\sqrt{NM}\,\delta\theta$. For an error of $\sqrt M$ we need $\delta\theta \approx 1/(2\sqrt N)$, so about $\sqrt N$ uses of $G$.
:::
:::
