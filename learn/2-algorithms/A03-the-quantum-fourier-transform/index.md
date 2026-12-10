---
id: A03
title: The quantum Fourier transform
slug: the-quantum-fourier-transform
headline: ["2 to the n amplitudes,", "transformed with about n² gates."]
dek: "Shor's algorithm needs a Fourier transform on a register of thousands of qubits, a transform of a vector with more entries than there are atoms in the universe. In 1994 Don Coppersmith of IBM showed how to do it with a number of gates that grows only like the square of the number of qubits, and that most of those gates can be dropped. This lesson derives the product formula behind the circuit, builds the circuit, counts and trims its gates, and shows what the transform does to a periodic state. It also explains why none of this speeds up the ordinary Fourier transforms that run on classical computers."
keywords: ["quantum Fourier transform", "QFT", "discrete Fourier transform", "fast Fourier transform", "product formula", "controlled phase rotation", "approximate QFT", "inverse QFT", "periodic state", "peaks at multiples of N/r", "semiclassical Fourier transform", "binary fraction", "Draper adder"]
level: L2
minutes: 60
date: 2026-12-10
before: "Lesson 2.2 for the Hadamard transform as a Fourier transform, Lesson 0.1 for complex phases and roots of unity, and Lesson 1.5 for controlled gates."
prereqs: [A02, F01]
objectives:
  - Define the quantum Fourier transform on n qubits and derive its product formula
  - Build the QFT circuit from Hadamards and controlled phase rotations, and count its gates
  - Explain why rotations by tiny angles can be dropped, and what the approximate QFT costs
  - Predict the output of the QFT on a periodic state, and explain why the QFT does not speed up classical Fourier analysis
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 5.1, The quantum Fourier transform, with Box 5.1 for a three-qubit example"
    why: "The derivation of the product formula and the circuit used here, with the gate count."
  - ref: coppersmith-1994
    where: "The whole report, which is short"
    why: "The original efficient circuit and the approximate transform that drops small rotations."
  - ref: griffiths-niu-1996
    where: "The whole paper"
    why: "How a QFT followed by measurement can be done one qubit at a time, with classical signals in place of two-qubit gates."
  - ref: dewolf-notes
    where: "Chapter 4, The quantum Fourier transform"
    why: "A compact second derivation, with the comparison to the classical FFT."
  - ref: cooley-tukey-1965
    where: "The first two pages"
    why: "The classical fast Fourier transform. Its divide-and-conquer structure is the same one the QFT circuit uses."
quiz:
  - q: "In the convention $\\mathrm{QFT}|x\\rangle = \\frac{1}{\\sqrt N}\\sum_y e^{2\\pi i xy/N}|y\\rangle$ with $N = 2^n$, by what fraction of a turn is the phase of the most significant output qubit's $|1\\rangle$ rotated?"
    options: ["$x/N$", "$x/2$", "$x/4$", "$1/2$"]
    answer: 1
    why: "The output bit with weight $2^{n-1}$ contributes $x\\,2^{n-1}/2^n = x/2$ turns. Only the last bit of $x$ matters for it, since whole turns vanish."
  - q: "How many gates does the exact QFT circuit on $n$ qubits use, up to the final swaps?"
    options: ["$n$", "$n(n+1)/2$", "$n\\,2^n$", "$2^n$"]
    answer: 1
    why: "Qubit $j$ gets one Hadamard and $n-j$ controlled rotations, so the total is $n + (n-1) + \\cdots + 1 = n(n+1)/2$."
  - q: "Why can the approximate QFT drop the controlled rotations $R_k$ with large $k$?"
    options: ["They commute with everything", "They are not unitary", "Each turns by only $1/2^k$ of a full turn, so leaving them out changes the state very little", "The hardware cannot do them"]
    answer: 2
    why: "Dropping all rotations with $k > m$ leaves an error of order $n/2^m$. With $m$ around $\\log_2 n$ plus a few, the circuit has $O(n\\log n)$ gates and stays accurate."
  - q: "The QFT on $N = 64$ points acts on the uniform superposition over $x = 3, 11, 19, \\ldots$ (period 8). What is measured?"
    options: ["One of $0, 8, 16, \\ldots, 56$, each with probability 1/8", "One of $0, 8, 16, \\ldots, 56$", "Always 3", "Any $y$ with equal probability"]
    answer: 0
    why: "When $r$ divides $N$ the output is exactly the multiples of $N/r = 8$, equally likely. The offset 3 only changes their phases."
  - q: "Why does the QFT not give an exponentially faster replacement for the classical FFT?"
    options: ["It is slower than the FFT", "It only works for $n \\leq 10$", "It gives the wrong answer", "Loading $2^n$ numbers into amplitudes and reading $2^n$ amplitudes back out each take far more than $n^2$ steps"]
    answer: 3
    why: "The QFT transforms amplitudes in place, and a measurement returns one sample. Its power shows only when the input is prepared by a quantum process and one sample of the output is what you need."
---

In 1994 Peter Shor's factoring algorithm needed a step that looked impossible. After computing a periodic function on a huge superposition, it had to apply a Fourier transform to a register of hundreds or thousands of qubits, a vector of $2^n$ amplitudes. Don Coppersmith, a mathematician at IBM Research, wrote down how to do it.
{: .lead-in }

His internal report, *An approximate Fourier transform useful in quantum factoring*, gave a circuit with about $n^2/2$ gates and showed that most of them can be thrown away: rotations by tiny angles barely change the result, so keeping only the largest few for each qubit is enough. The report is dated 1994 and names Shor's work on factoring as the application. It was posted on the arXiv only in 2002, by which time the circuit was in every textbook.

The transform is the bridge between the Hadamard trick of the last two lessons and the algorithms that follow. Phase estimation (Lesson 2.4) and Shor's algorithm (Lesson 2.5) are both a QFT applied to a well-prepared state.

## From signs to phases

In Lesson 2.2 the Hadamard layer measured "frequencies" for bit strings under xor, using signs $\pm 1$. For integers under addition mod $N$, the waves are the $N$-th roots of unity of Lesson 0.1: the wave with frequency $y$ has value $\omega^{xy}$ at position $x$, with $\omega = e^{2\pi i/N}$. As $x$ steps forward, its phase turns by $y/N$ of a full turn.

::: definition Quantum Fourier transform
For $N = 2^n$, the QFT is the unitary on $n$ qubits with
$$\mathrm{QFT}\,|x\rangle = \frac{1}{\sqrt N}\sum_{y=0}^{N-1} e^{2\pi i\,xy/N}\,|y\rangle .$$
On a general state it maps the amplitudes $\alpha_x$ to $\beta_y = \frac{1}{\sqrt N}\sum_x e^{2\pi i xy/N}\alpha_x$, which is the discrete Fourier transform of the vector $\alpha$, up to the sign convention in the exponent.
:::

The columns are orthonormal because $\sum_x \omega^{x(y - y')}$ is $N$ when $y = y'$ and 0 otherwise: the roots of unity sum to zero, as you checked in Lesson 0.1. So the QFT is unitary, and its inverse has $-2\pi i$ in the exponent.

## The product formula

Write $y$ in binary, $y = y_1 2^{n-1} + y_2 2^{n-2} + \cdots + y_n$, with $y_1$ the most significant bit on the top wire. Then
$$\frac{xy}{N} = \sum_{l=1}^{n} \frac{x\,y_l}{2^l},$$
and the exponential of a sum is a product of exponentials. The sum over all $y$ splits into a product of independent sums over each bit:

::: result Product formula
$$\mathrm{QFT}\,|x\rangle = \bigotimes_{l=1}^{n} \frac{|0\rangle + e^{2\pi i\, x/2^l}\,|1\rangle}{\sqrt2}.$$
The QFT of a basis state is a product state. Output qubit $l$ is an equal superposition whose relative phase is $x/2^l$ of a full turn.
:::

Only the fractional part of $x/2^l$ matters, since whole turns do nothing. In binary, that fractional part uses only the last $l$ bits of $x$: $x/2^l$ has fractional part $0.x_{n-l+1}\ldots x_n$. Qubit 1 turns by $0.x_n$, half a turn or none. Qubit $n$ turns by $0.x_1x_2\ldots x_n$, which depends on every bit.

<figure class="wg-fig">
<div class="wg" data-widget="fourier" data-mode="qft"><p class="wg-alt">Interactive picture of the QFT of a basis state on 3, 4 or 5 qubits. A slider chooses the input x. A row of dials shows each output qubit's relative phase, x/2, x/4 and so on of a full turn. Below, a grid of dials shows the phase of every output amplitude |y⟩, which is x·y/N of a turn; all have the same size.</p></div>
<figcaption><b>Try it.</b> Step x from 0 upwards. Qubit 1 flips between 0 and half a turn with the last bit of x, and the last qubit moves by 1/N of a turn each step. In the grid below, x sets how fast the phase advances from one |y⟩ to the next.</figcaption>
</figure>

## The circuit

The product formula says what each output qubit must become. The circuit builds them one at a time, using two kinds of gates: the Hadamard and the controlled phase rotation
$$R_k = \begin{pmatrix} 1 & 0 \\ 0 & e^{2\pi i/2^k}\end{pmatrix},$$
controlled by another qubit. $R_1 = Z$, $R_2 = S$ and $R_3 = T$.

Start with input qubit 1, which holds the most significant bit $x_1$.

1. A Hadamard gives $\frac{1}{\sqrt2}(|0\rangle + e^{2\pi i\,0.x_1}|1\rangle)$, since $(-1)^{x_1} = e^{2\pi i\,x_1/2}$.
2. A controlled $R_2$ from qubit 2 adds $x_2/4$ of a turn, a controlled $R_3$ from qubit 3 adds $x_3/8$, and so on up to $R_n$ from qubit $n$.

Qubit 1 now holds phase $0.x_1x_2\ldots x_n$, which is what output qubit $n$ needs. Repeat for qubit 2 with rotations controlled by qubits 3 to $n$, and so on. The last qubit gets only a Hadamard and holds $0.x_n$, which output qubit 1 needs. The outputs come out in reverse order, which a row of swaps at the end fixes. In practice the swaps are usually skipped and the later steps relabel the wires.

::: result Gate count
The exact QFT on $n$ qubits uses $n$ Hadamards and $n(n-1)/2$ controlled rotations, plus $\lfloor n/2\rfloor$ swaps if the order matters. That is $O(n^2)$ gates for a transform of $2^n$ amplitudes.
:::

A classical fast Fourier transform of $N$ numbers takes about $N\log_2 N = n\,2^n$ operations. The QFT circuit uses the same divide-and-conquer structure as the FFT of Cooley and Tukey, but each step acts on all $2^n$ amplitudes at once.

### Dropping small rotations

$R_k$ turns by $1/2^k$ of a turn. For $k = 20$ that is about a millionth of a turn. Coppersmith's observation was that leaving out every rotation with $k > m$ changes each phase by less than $n/2^m$ of a turn, so the whole state changes by an amount of order $n\,2^{-m}$. Choosing $m \approx \log_2 n + \log_2(1/\varepsilon)$ keeps the error below $\varepsilon$ and cuts the gate count to $O(n\log n)$.

The approximate QFT is also the better choice on a noisy or error-corrected machine. On a noisy one, a nearly-identity gate adds noise and almost no signal. On an error-corrected one, each small rotation must itself be built from T gates (Lesson 1.10), so dropping them saves real cost.

## What the QFT does to a periodic state

The use of the QFT in algorithms is to find periods. Suppose a register holds the uniform superposition over $x_0, x_0 + r, x_0 + 2r, \ldots$, all below $N$. If $r$ divides $N$ there are $M = N/r$ terms, and the amplitude of output $y$ is
$$\frac{1}{\sqrt{NM}}\sum_{j=0}^{M-1} e^{2\pi i (x_0 + jr)y/N} = \frac{e^{2\pi i x_0 y/N}}{\sqrt{NM}}\sum_{j=0}^{M-1} e^{2\pi i\, j\, ry/N}.$$
The sum is a sum of roots of unity. It is $M$ when $ry/N$ is a whole number and 0 otherwise.

::: result Periodic input
If $r$ divides $N$, the QFT of a state with period $r$ gives one of the $r$ multiples of $N/r$, each with probability $1/r$. The offset $x_0$ appears only in phases. If $r$ does not divide $N$, the output is concentrated near the multiples of $N/r$ and spreads a little around them.
:::

This is the hidden subgroup recipe of Lesson 2.2 for the integers mod $N$. The period becomes a spacing between peaks, and the offset, which is random in the algorithms, drops out. Lesson 2.5 uses continued fractions to turn one peak into $r$ even when $r$ does not divide $N$.

<figure class="wg-fig">
<div class="wg" data-widget="fourier" data-mode="period"><p class="wg-alt">Interactive QFT of a periodic state. Controls choose the register size N (32, 64 or 128), the period r and the offset x0. The top histogram shows the input, equal weight on x0, x0 + r, and so on; the bottom histogram shows the output probabilities after the QFT, with dotted lines at the multiples of N/r. Readouts give N/r and the probability of landing on the nearest whole number to a multiple of N/r. A button samples one outcome and turns y/N into a fraction with a small denominator.</p></div>
<figcaption><b>Try it.</b> With N = 64, set r = 8: eight equal peaks. Change the offset and nothing visible moves. Now set r = 6 or 10, which do not divide 64: the peaks blur, but most of the weight stays on the nearest whole numbers. Measure a few times and see how often the fraction's denominator is r.</figcaption>
</figure>

::: pitfall "The QFT computes Fourier transforms exponentially faster than the FFT"
It transforms amplitudes, not a list of numbers you hold. Putting $2^n$ arbitrary numbers into amplitudes generally takes about $2^n$ operations, and learning the $2^n$ output amplitudes takes far more, since each run gives one sample. The QFT helps only inside algorithms whose input state is made by a quantum computation and whose answer is in a few samples of the output, as in phase estimation and Shor's algorithm.
:::

## Doing it one qubit at a time

In most algorithms the QFT is followed immediately by measurement. Robert Griffiths and Chi-Sheng Niu observed in 1995 that this allows a shortcut. Measure the qubit that is finished first; then, instead of a controlled rotation from that qubit, apply a plain rotation to the next qubit if the outcome was 1. Every two-qubit gate becomes a one-qubit gate chosen by a classical bit, and the qubits can be measured one by one.

This semiclassical QFT is what makes the one-control-qubit versions of phase estimation possible (Lesson 2.4), and it is why small factoring experiments could recycle a single qubit for the whole counting register. It needs fast mid-circuit measurement and feed-forward, the subject of Lesson 1.11 and, on real hardware, Lesson 5.9.

::: lab Where this shows up
The inverse QFT is the last step of phase estimation, and so of Shor's algorithm and of many chemistry algorithms. The QFT also does arithmetic: Thomas Draper showed in 2000 that adding a number to a register is a set of phase rotations in the Fourier basis, an adder with no carry qubits. In resource estimates for factoring the QFT itself is a small cost, since the approximate version needs few gates; the modular arithmetic dominates (Lesson 2.12).
:::

## Summary

- The QFT on $n$ qubits maps $|x\rangle$ to $\frac{1}{\sqrt N}\sum_y e^{2\pi i xy/N}|y\rangle$, the discrete Fourier transform of the amplitude vector.
- Product formula: the QFT of a basis state is a product state, with output qubit $l$ carrying the phase $x/2^l$ of a turn, which depends only on the last $l$ bits of $x$.
- The circuit uses $n$ Hadamards and $n(n-1)/2$ controlled rotations $R_k$, then swaps. Dropping rotations with $k$ beyond about $\log_2 n$ gives the approximate QFT with $O(n \log n)$ gates and small error.
- On a state with period $r$, the QFT gives peaks at multiples of $N/r$, exactly when $r$ divides $N$ and approximately otherwise. The offset only changes phases.
- The QFT does not speed up classical Fourier analysis, because loading and reading amplitudes is expensive. Followed by measurement it can be done one qubit at a time with classical control.

## Exercises

::: exercise 1 · Warm-up
Write the QFT on one qubit and on two qubits as matrices. Which familiar gate is the one-qubit QFT?

::: solution
For $N = 2$: $\frac{1}{\sqrt2}\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix} = H$. For $N = 4$, with $\omega = i$: $\frac12\begin{pmatrix}1&1&1&1\\1&i&-1&-i\\1&-1&1&-1\\1&-i&-1&i\end{pmatrix}$, where the entry in row $y$, column $x$ is $i^{xy}$.
:::
:::

::: exercise 2 · Warm-up
Use the product formula to write $\mathrm{QFT}|5\rangle$ on three qubits as a product of three one-qubit states.

::: solution
$x = 5 = 101$. Qubit 1 turns by $5/2 \to 0.5$; qubit 2 by $5/4 \to 0.25$; qubit 3 by $5/8 = 0.625$. So $\frac{1}{2\sqrt2}(|0\rangle - |1\rangle)(|0\rangle + i|1\rangle)(|0\rangle + e^{2\pi i\cdot 0.625}|1\rangle)$, and $e^{2\pi i \cdot 0.625} = e^{5\pi i/4} = -\frac{1+i}{\sqrt2}$.
:::
:::

::: exercise 3 · Core
Draw the QFT circuit on three qubits, labelling each gate, and check that it produces the state of Exercise 2 from $|101\rangle$, including the final swap.

::: solution
Qubit 1: H, controlled-$R_2$ from qubit 2, controlled-$R_3$ from qubit 3. Qubit 2: H, controlled-$R_2$ from qubit 3. Qubit 3: H. Then swap qubits 1 and 3. From $|101\rangle$: qubit 1 gets $0.x_1x_2x_3 = 0.101 = 0.625$; qubit 2 gets $0.x_2x_3 = 0.01 = 0.25$; qubit 3 gets $0.x_3 = 0.5$. After the swap the order is $0.5, 0.25, 0.625$, matching Exercise 2.
:::
:::

::: exercise 4 · Core
How many controlled rotations does the exact QFT on 2048 qubits use? How many remain if every rotation with $k > 20$ is dropped?

::: solution
Exact: $2048 \cdot 2047/2 = 2{,}096{,}128$. With $k \le 20$, qubit $j$ keeps $\min(n - j, 19)$ rotations ($R_2$ to $R_{20}$), so the total is about $19 \times 2048 - 190 = 38{,}722$, roughly fifty times fewer.
:::
:::

::: exercise 5 · Core
The QFT on $N = 16$ acts on the uniform superposition over $\{1, 5, 9, 13\}$. Find the output distribution, and the phase of each output amplitude.

::: solution
The period is $r = 4$, which divides 16, so the outputs are $0, 4, 8, 12$, each with probability $1/4$. The amplitude of $y$ is $\frac12 e^{2\pi i \cdot 1 \cdot y/16}$: phases of $0$, $1/4$, $1/2$ and $3/4$ of a turn for $y = 0, 4, 8, 12$.
:::
:::

::: exercise 6 · Challenge
Show that dropping a single controlled-$R_k$ from the QFT circuit changes the output state by at most $\pi/2^{k-1}$ in norm, whatever the input. Use this to bound the error of the approximate QFT that drops every rotation with $k > m$.

::: solution
The missing gate differs from the identity by $\mathrm{diag}(1,1,1,e^{2\pi i/2^k}) - I$, whose largest entry has size $|e^{2\pi i/2^k} - 1| = 2\sin(\pi/2^k) \le 2\pi/2^k = \pi/2^{k-1}$. Errors from different gates add at most (Lesson 1.10). Each qubit misses rotations $R_{m+1}, R_{m+2}, \ldots$, whose errors sum to less than $\pi/2^{m-1}$, so the total is below $n\pi/2^{m-1}$. Taking $m = \log_2 n + \log_2(1/\varepsilon) + 2$ makes it at most $\pi\varepsilon/2$.
:::
:::

::: exercise 7 · Challenge
Let $r$ not divide $N$. For a periodic state with $M$ terms, show that the probability of the outcome $y$ depends only on how far $ry/N$ is from the nearest whole number, and explain why that makes the outcomes cluster near the multiples of $N/r$.

::: solution
The amplitude is $\frac{e^{2\pi i x_0y/N}}{\sqrt{NM}}\sum_{j=0}^{M-1} e^{2\pi i j\theta}$ with $\theta = ry/N$. Only the fractional part of $\theta$ matters; write $\delta$ for its distance to the nearest integer. The geometric sum has size $|\sin(\pi M\delta)/\sin(\pi\delta)|$, which equals $M$ at $\delta = 0$ and falls off roughly like $1/(\pi\delta)$. So the probability is large only when $ry/N$ is near a whole number $k$, that is when $y$ is near $kN/r$. For $y$ the nearest whole number to $kN/r$, $\delta \le r/(2N)$, so $M\delta$ is at most about $1/2$. The bound $\sin(\pi M\delta) \ge 2M\delta$ then gives each of the $r$ peaks a probability of at least about $4/(\pi^2 r)$, so at least $4/\pi^2$ in total. Lesson 2.5 uses this bound.
:::
:::
