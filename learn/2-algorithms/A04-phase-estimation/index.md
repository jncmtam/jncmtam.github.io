---
id: A04
title: Phase estimation
slug: phase-estimation
headline: ["A unitary hides a number in a phase.", "Phase estimation reads it out, bit by bit."]
dek: "Every unitary has eigenvalues of the form e to the 2πiφ, and many questions come down to finding φ: the period in Shor's algorithm, the energy of a molecule, the number of solutions to a search problem. Phase estimation, introduced by Alexei Kitaev in 1995, writes φ into a register as a binary number using controlled powers of the unitary and an inverse quantum Fourier transform. This lesson builds it from phase kickback, works out how many qubits and how many uses of the unitary each extra bit costs, and explains what happens when the input is not an eigenstate, which is where the hard part of quantum chemistry hides."
keywords: ["phase estimation", "QPE", "eigenvalue", "eigenvector", "controlled-U", "phase kickback", "inverse QFT", "counting register", "Hadamard test", "Heisenberg limit", "iterative phase estimation", "ground state energy", "quantum chemistry", "Kitaev"]
level: L2
minutes: 60
date: 2026-12-10
before: "Lesson 2.3 for the quantum Fourier transform and Lesson 2.1 for phase kickback. Lesson 0.3 for eigenvalues of unitary matrices."
prereqs: [A03, F03]
objectives:
  - Use the Hadamard test and phase kickback to turn an eigenvalue of a unitary into a measurable phase
  - Build the phase estimation circuit from controlled powers of U and the inverse QFT, and show it is exact when φ has t binary digits
  - Bound the success probability for a general φ, and choose the number of counting qubits for a given precision and confidence
  - Explain what phase estimation does on a superposition of eigenstates, and why the overlap with the target eigenstate matters
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 5.2, Phase estimation, including the performance analysis in Section 5.2.1"
    why: "The circuit, the bound on the success probability and the formula for the number of counting qubits used here."
  - ref: kitaev-1995
    where: "Sections 1 and 2"
    why: "The original procedure for measuring an eigenvalue of a unitary, one bit at a time."
  - ref: cleve-1998
    where: "Sections 4 and 5"
    why: "Recasts Shor's algorithm as phase estimation, the form used in Lesson 2.5."
  - ref: abrams-lloyd-1999
    where: "The whole paper, which is short"
    why: "The first proposal to use phase estimation to find energies of physical systems."
  - ref: lee-2021
    where: "Section I and the resource estimates for FeMoCo"
    why: "What phase estimation costs for a molecule that matters, with error correction included."
quiz:
  - q: "A controlled-$U$ acts with its target in an eigenstate, $U|u\\rangle = e^{2\\pi i\\varphi}|u\\rangle$, and its control in $|+\\rangle$. What happens?"
    options: ["The target changes", "The control becomes $\\frac{1}{\\sqrt2}(|0\\rangle + e^{2\\pi i\\varphi}|1\\rangle)$ and the target is unchanged", "The two qubits become entangled", "Nothing"]
    answer: 1
    why: "The eigenvalue is a number, so it can sit on the control's $|1\\rangle$ branch. This is phase kickback, as in Lesson 2.1."
  - q: "With $t$ counting qubits and $\\varphi = 0.101$ in binary, $t = 3$, what does phase estimation return?"
    options: ["A random string", "101 with probability about 0.4", "101 with certainty", "010"]
    answer: 2
    why: "When $2^t\\varphi$ is a whole number, the counting register holds exactly the QFT of $|2^t\\varphi\\rangle$, and the inverse QFT returns it."
  - q: "If $\\varphi$ is not a multiple of $1/2^t$, what is the smallest possible chance that the nearest $t$-bit estimate comes out?"
    options: ["$4/\\pi^2 \\approx 0.405$", "$1/2$", "$1/2^t$", "$0.99$"]
    answer: 0
    why: "The worst case is $\\varphi$ halfway between two grid points. Adding a few more counting qubits pushes the chance of being within the desired precision as close to 1 as needed."
  - q: "To learn $\\varphi$ to precision $\\varepsilon$, about how many applications of $U$ does phase estimation use?"
    options: ["About $\\log(1/\\varepsilon)$", "About $2^{1/\\varepsilon}$", "About $1/\\varepsilon^2$", "About $1/\\varepsilon$"]
    answer: 3
    why: "The controlled powers $U, U^2, U^4, \\ldots, U^{2^{t-1}}$ add up to $2^t - 1 \\approx 1/\\varepsilon$ uses. Repeating a one-qubit test and averaging would need about $1/\\varepsilon^2$."
  - q: "The input is $\\frac{1}{\\sqrt2}(|u_1\\rangle + |u_2\\rangle)$, a superposition of two eigenstates with phases $\\varphi_1 \\neq \\varphi_2$. What does phase estimation do?"
    options: ["Returns the average $(\\varphi_1 + \\varphi_2)/2$", "Returns $\\varphi_1$ or $\\varphi_2$, each with probability about 1/2, and leaves the target in the matching eigenstate", "Fails", "Returns both phases at once"]
    answer: 1
    why: "By linearity each eigenstate writes its own phase in the register. Measuring the register picks one branch with probability given by the squared overlap."
---

In November 1995 Alexei Kitaev posted a paper with a modest title, *Quantum measurements and the Abelian stabilizer problem*. It solved a problem that includes factoring and discrete logarithms, the two problems Shor had solved the year before. Kitaev's method was different. At its centre was a procedure for measuring an eigenvalue of a unitary operator, one binary digit at a time.
{: .lead-in }

Three years later Cleve, Ekert, Macchiavello and Mosca put Kitaev's procedure and Shor's algorithm into one picture, using the quantum Fourier transform of Lesson 2.3. That form is now called phase estimation. In the same year Daniel Abrams and Seth Lloyd proposed using it to find the energies of atoms and molecules, and in 2005 Alán Aspuru-Guzik and colleagues ran the idea on a classical simulator of a quantum computer, for water and lithium hydride.

Phase estimation is the workhorse of the algorithms that need error correction. Shor's algorithm, quantum chemistry, quantum counting and the linear-systems algorithm of Lesson 2.10 are all phase estimation applied to different unitaries.

## The problem

A unitary $U$ has eigenvalues of size 1 (Lesson 0.3), so each can be written $e^{2\pi i\varphi}$ with $\varphi$ in $[0, 1)$, a fraction of a turn.

::: definition Phase estimation
Given a way to apply controlled-$U$, controlled-$U^2$, controlled-$U^4$ and so on, and a state $|u\rangle$ with $U|u\rangle = e^{2\pi i\varphi}|u\rangle$, output an estimate of $\varphi$ to $t$ binary digits.
:::

The unitary is the oracle here. The question is how many times it must be applied, and how many extra qubits are needed, for a given precision.

## One qubit: the Hadamard test

Put a control qubit in $|+\rangle$ and apply controlled-$U$ to $|u\rangle$. The target is an eigenstate, so nothing happens to it; the eigenvalue goes onto the control's $|1\rangle$ branch:
$$\tfrac{1}{\sqrt2}\big(|0\rangle + |1\rangle\big)|u\rangle \to \tfrac{1}{\sqrt2}\big(|0\rangle + e^{2\pi i\varphi}|1\rangle\big)|u\rangle.$$

A Hadamard on the control and a measurement give 0 with probability $\frac{1 + \cos 2\pi\varphi}{2}$. Repeating this many times and averaging estimates $\cos 2\pi\varphi$, and a variant with an S† before the Hadamard estimates $\sin 2\pi\varphi$.

This works, but it is slow. Each run gives one random bit, so precision $\varepsilon$ needs about $1/\varepsilon^2$ runs, the usual statistics of Lesson 0.5. Phase estimation does better by using higher powers of $U$.

## Many qubits: controlled powers of U

Applying $U^{2^k}$ to $|u\rangle$ multiplies it by $e^{2\pi i\, 2^k\varphi}$. A control qubit in $|+\rangle$ that controls $U^{2^k}$ picks up $2^k\varphi$ of a turn. Use $t$ control qubits, called the counting register, with qubit $k$ controlling $U^{2^{t-k}}$. The register ends in
$$\bigotimes_{k=1}^{t}\frac{|0\rangle + e^{2\pi i\, 2^{t-k}\varphi}|1\rangle}{\sqrt2} = \frac{1}{\sqrt{2^t}}\sum_{j=0}^{2^t - 1} e^{2\pi i\, j\varphi}\,|j\rangle .$$

Compare the product formula of Lesson 2.3. If $\varphi = m/2^t$ for a whole number $m$, this is exactly $\mathrm{QFT}|m\rangle$.

::: result Phase estimation
Prepare $t$ counting qubits in $|+\rangle$, apply controlled-$U^{2^{t-k}}$ from counting qubit $k$, apply the inverse QFT to the counting register and measure. If $\varphi$ has an exact $t$-bit binary expansion $0.\varphi_1\ldots\varphi_t$, the outcome is $\varphi_1\ldots\varphi_t$ with certainty. The eigenstate $|u\rangle$ is left unchanged and can be reused.
:::

The phase is read in the reverse of the usual order of the bits, like the QFT itself. The highest power $U^{2^{t-1}}$ turns its control by $2^{t-1}\varphi$, whose fractional part is $0.\varphi_t$: the last digit. The lowest power, $U$ itself, carries all the digits.

## When φ is not on the grid

Most phases do not have a short binary expansion. Write $\varphi = m/2^t + \delta$ with $m/2^t$ the nearest grid point and $|\delta| \le 2^{-(t+1)}$. The amplitude of outcome $m$ after the inverse QFT is
$$\frac{1}{2^t}\sum_{j=0}^{2^t-1} e^{2\pi i\, j\delta},$$
a sum of $2^t$ unit arrows turning by $\delta$ of a turn each. They spread over at most half a turn, so they still add up to a large total, and a short calculation gives a probability of at least $4/\pi^2 \approx 0.405$. One of the two grid points next to $\varphi$ comes out with probability at least $8/\pi^2 \approx 0.81$.

<figure class="wg-fig">
<div class="wg" data-widget="fourier" data-mode="qpe"><p class="wg-alt">Interactive phase estimation. A slider sets the phase φ in turns and buttons set the number of counting qubits t (3 to 8). A dial shows φ against the grid of possible estimates m/2^t. A histogram shows the exact probability of each outcome m, with the most likely one highlighted. Readouts give the best estimate with its probability and the chance of landing on either grid point next to φ. Preset buttons set φ to 1/4, 5/8, 1/3 and 0.1.</p></div>
<figcaption><b>Try it.</b> Set φ = 5/8 with t = 3: one bar, probability 1. Now try 1/3: no t gives a single bar, but the peak sharpens as t grows. Move φ to sit halfway between two grid points to find the worst case, about 40% on each neighbour.</figcaption>
</figure>

The tails are what cost confidence. To be within $2^{-n}$ of $\varphi$ with probability at least $1 - \epsilon$, it is enough to use
$$t = n + \left\lceil \log_2\!\Big(2 + \frac{1}{2\epsilon}\Big)\right\rceil$$
counting qubits and keep the top $n$ bits of the outcome. For $\epsilon = 1\%$ that is 6 extra qubits; for one in a million, 19.

## What it costs

The counting register needs $t$ qubits. The controlled powers need $1 + 2 + 4 + \cdots + 2^{t-1} = 2^t - 1$ applications of controlled-$U$ in total, if $U^{2^k}$ is built by repeating $U$. That is about $1/\varepsilon$ uses for precision $\varepsilon$.

::: result Heisenberg scaling
Phase estimation reaches precision $\varepsilon$ with about $1/\varepsilon$ uses of $U$, against about $1/\varepsilon^2$ for repeating a one-qubit test and averaging. No method does better than order $1/\varepsilon$.
:::

Sometimes $U^{2^k}$ is much cheaper than $2^k$ copies of $U$. In Shor's algorithm $U$ multiplies by $a$ modulo $N$, and $U^{2^k}$ multiplies by $a^{2^k} \bmod N$, a number a classical computer finds by squaring $k$ times. Each controlled power then costs about the same, and the whole algorithm stays polynomial in the number of digits. For chemistry there is no such shortcut, and the $1/\varepsilon$ uses of time evolution dominate the cost.

### One counting qubit at a time

Because the QFT is followed by measurement, the semiclassical trick of Lesson 2.3 applies. Use a single control qubit: first with $U^{2^{t-1}}$ to read the last digit $\varphi_t$, then with $U^{2^{t-2}}$ and a phase correction that removes the digit already known, and so on. This iterative phase estimation, close to Kitaev's original, uses one extra qubit and mid-circuit measurement, at the price of running the steps in sequence.

## When the input is not an eigenstate

In practice $|u\rangle$ is rarely available. Any state can be written in the eigenbasis of $U$, $|\psi\rangle = \sum_j c_j|u_j\rangle$, and by linearity each eigenstate writes its own phase:
$$\sum_j c_j\,|\tilde\varphi_j\rangle\,|u_j\rangle,$$
where $|\tilde\varphi_j\rangle$ stands for the counting register peaked at $\varphi_j$.

::: result Phase estimation on a superposition
Measuring the counting register returns an estimate of $\varphi_j$ with probability $|c_j|^2$, and leaves the target in (approximately) $|u_j\rangle$. Phase estimation is a measurement of $U$ in its own eigenbasis.
:::

This is useful and also the catch. To find the ground-state energy of a molecule, take $U = e^{-iHt}$, whose phases are energies times $t$. Phase estimation returns the ground energy with probability equal to the squared overlap of the input with the ground state. A good guess, often from a classical method, has a large overlap and a few runs suffice. A poor guess has an overlap that may shrink exponentially with the size of the molecule, and then phase estimation needs exponentially many runs.

::: pitfall "Phase estimation finds the ground state of any system efficiently"
It returns energies with probabilities set by the overlap of the input state with each eigenstate. Preparing a state with a non-negligible overlap is the hard part, and in the worst case finding ground energies of local Hamiltonians is QMA-hard, believed intractable even for quantum computers (Lesson 6.4). Chemistry is promising because good starting states are often known, which is a property of the molecules and not of the algorithm.
:::

::: lab Where this shows up
Resource estimates for chemistry are phase estimation estimates. In 2021 Joonho Lee, Dominic Berry, Craig Gidney and colleagues estimated that the FeMoCo cluster, the active site of the enzyme that fixes nitrogen, could be simulated with about four million physical qubits in under four days, assuming 0.1% physical error rates and 1 μs error-correction cycles. Phase estimation also appears inside Shor's algorithm (Lesson 2.5), quantum counting, which applies it to the Grover operator (Lesson 2.6), and the linear-systems algorithm (Lesson 2.10).
:::

## Summary

- Phase estimation estimates $\varphi$ in an eigenvalue $e^{2\pi i\varphi}$ of a unitary $U$, given controlled powers $U^{2^k}$ and an eigenstate or a state that overlaps one.
- Kickback writes $2^k\varphi$ onto counting qubit $k$, which makes the counting register a QFT of $2^t\varphi$; the inverse QFT reads it out, exactly when $\varphi$ has $t$ binary digits.
- Otherwise the nearest estimate comes out with probability at least $4/\pi^2$, and $n + \lceil\log_2(2 + 1/(2\epsilon))\rceil$ counting qubits give $n$ bits with probability $1 - \epsilon$.
- Precision $\varepsilon$ costs about $1/\varepsilon$ uses of $U$, the Heisenberg scaling, unless high powers of $U$ are cheap, as in Shor's algorithm. One counting qubit suffices if mid-circuit measurement is available.
- On a superposition of eigenstates, phase estimation measures in the eigenbasis: the overlap with the target eigenstate sets the success probability.

## Exercises

::: exercise 1 · Warm-up
Take $U = T = \mathrm{diag}(1, e^{i\pi/4})$ and $|u\rangle = |1\rangle$. What is $\varphi$, and what does phase estimation with $t = 3$ return?

::: solution
$e^{i\pi/4} = e^{2\pi i \cdot 1/8}$, so $\varphi = 1/8 = 0.001$ in binary. With $t = 3$ the output is $001$ with certainty.
:::
:::

::: exercise 2 · Warm-up
In the Hadamard test, which values of $\varphi$ give outcome 0 with certainty, and which give outcome 1 with certainty? Why can the test not tell $\varphi$ from $1 - \varphi$?

::: solution
$P(0) = (1 + \cos 2\pi\varphi)/2$: certainty of 0 at $\varphi = 0$, of 1 at $\varphi = 1/2$. Since $\cos 2\pi\varphi = \cos 2\pi(1-\varphi)$, the test sees only the cosine. The variant with S† measures the sine and separates the two.
:::
:::

::: exercise 3 · Core
For $t = 2$ and $\varphi = 3/4$, write the counting register after the controlled powers, and check that the inverse QFT gives $11$.

::: solution
Counting qubit 1 controls $U^2$ and gets $2 \cdot 3/4 = 1.5 \to 0.5$ of a turn; qubit 2 controls $U$ and gets $0.75$. The register is $\frac12(|0\rangle - |1\rangle)(|0\rangle - i|1\rangle) = \frac12\sum_j e^{2\pi i\cdot 3j/4}|j\rangle$, which is $\mathrm{QFT}|3\rangle$ on two qubits. The inverse QFT returns $|3\rangle = |11\rangle$.
:::
:::

::: exercise 4 · Core
How many counting qubits are needed to learn $\varphi$ to 10 bits with probability at least 99.9%? How many uses of controlled-$U$ does that take if powers are built by repetition?

::: solution
$t = 10 + \lceil\log_2(2 + 500)\rceil = 10 + 9 = 19$. Uses: $2^{19} - 1 = 524{,}287$.
:::
:::

::: exercise 5 · Core
Let $U$ act on two qubits with eigenstates $|u_1\rangle, |u_2\rangle$ and phases $\varphi_1 = 0.25$, $\varphi_2 = 0.5$. The input is $\sqrt{0.9}\,|u_1\rangle + \sqrt{0.1}\,|u_2\rangle$ and $t = 2$. Give the output distribution and the state of the target after each outcome.

::: solution
Both phases are exact with two bits: $0.25 = 0.01$ and $0.5 = 0.10$. The output is $01$ with probability 0.9, leaving $|u_1\rangle$, and $10$ with probability 0.1, leaving $|u_2\rangle$.
:::
:::

::: exercise 6 · Challenge
Show that when $\varphi = m/2^t + \delta$ with $|\delta| \le 2^{-(t+1)}$, the probability of outcome $m$ is at least $4/\pi^2$.

::: solution
The amplitude is $\frac{1}{2^t}\sum_{j} e^{2\pi i j\delta}$, with size $\frac{|\sin(\pi 2^t\delta)|}{2^t|\sin(\pi\delta)|}$. Let $x = 2^t\delta$, with $|x| \le 1/2$. Use $|\sin \pi\delta| \le \pi|\delta|$ in the denominator and $|\sin\pi x| \ge 2|x|$ for $|x| \le 1/2$ in the numerator: the size is at least $\frac{2|x|}{2^t\pi|\delta|} = \frac{2}{\pi}$. Squaring gives $4/\pi^2$.
:::
:::

::: exercise 7 · Challenge
In iterative phase estimation with one control qubit, the first step uses $U^{2^{t-1}}$ and reveals $\varphi_t$. Describe the second step: which power of $U$ it uses, and which phase correction makes the control's outcome equal $\varphi_{t-1}$ with certainty when $\varphi$ has exactly $t$ bits.

::: solution
The second step uses $U^{2^{t-2}}$, which turns the control by $2^{t-2}\varphi$, with fractional part $0.\varphi_{t-1}\varphi_t$. Apply a phase rotation of $-\varphi_t/4$ of a turn to the control's $|1\rangle$, which leaves $0.\varphi_{t-1}0 = \varphi_{t-1}/2$ of a turn. A Hadamard then gives $\varphi_{t-1}$ with certainty. Each later step subtracts all the digits already measured in the same way; these are the controlled rotations of the inverse QFT, replaced by classically chosen ones.
:::
:::
