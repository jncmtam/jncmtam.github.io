---
id: F01
title: Complex numbers and phase
slug: complex-numbers-and-phase
headline: ["A square root of minus 121.", "An answer of exactly 4."]
dek: "In his Algebra of 1572, Rafael Bombelli pushed a cubic equation through numbers nobody believed in and came out with the plain answer 4. A quantum computer does the same thing every time it runs: its amplitudes are complex numbers, and the answers it prints are real. This lesson is the reference for those numbers, from the first rule to the sums behind Shor's algorithm."
keywords: ["complex number", "imaginary", "polar form", "modulus", "argument", "atan2", "Euler's formula", "conjugate", "global phase", "relative phase", "interference", "roots of unity", "Z gate", "S gate", "T gate", "Ramsey", "virtual Z", "rotating frame", "T2", "Bombelli", "Cardano"]
level: L0
minutes: 45
date: 2026-12-08
before: "School algebra and the basics of sine and cosine. Every other idea is built inside the lesson."
prereqs: []
objectives:
  - Add, multiply, divide and conjugate complex numbers, and switch between the forms $a + ib$ and $re^{i\varphi}$
  - Explain why multiplying by $e^{i\varphi}$ turns an arrow, and why Euler's formula is true
  - Use $|a + b|^2 = |a|^2 + |b|^2 + 2|a||b|\cos\Delta\varphi$ to predict when amplitudes reinforce or cancel
  - Tell a global phase from a relative phase, and say which one a measurement can see
  - Sum roots of unity, the calculation behind the quantum Fourier transform
posts: []
reading:
  - ref: feynman-i-22
    where: "Chapter 22, Algebra"
    why: "Feynman builds the number system from counting up to complex powers, and arrives at Euler's formula by computing it. The best short account of why $e^{i\\varphi}$ has to be what it is."
  - ref: needham-vca
    where: "Chapter 1, Geometry and complex arithmetic"
    why: "A whole book that treats complex numbers as arrows that turn and stretch, the picture used in this lesson."
  - ref: nielsen-chuang
    where: "Section 2.1, Linear algebra (notation table); Section 5.1, The quantum Fourier transform"
    why: "The notation used across this course, and the first place where the sums of roots of unity do real work."
  - ref: ramsey-1950
    where: "The paper"
    why: "Norman Ramsey's method of separated fields, which reads a relative phase through interference. Atomic clocks and qubit calibration still use it."
quiz:
  - q: "You multiply an amplitude by $i$. What happens to its arrow?"
    options: ["It flips to point the opposite way", "It turns a quarter turn anticlockwise and keeps its length", "Its length is multiplied by $i$, so it vanishes from the real axis", "Nothing, because $|i| = 1$"]
    answer: 1
    why: "$i = e^{i\\pi/2}$ has size 1 and angle 90°. Multiplying multiplies sizes and adds angles, so the arrow keeps its length and turns by 90°. The size is unchanged, which is why the probability is too; the direction has changed, which matters as soon as the amplitude meets another one."
  - q: "What is $|3 - 4i|$?"
    options: ["$-1$", "$5$", "$7$", "$25$"]
    answer: 1
    why: "$|a + ib| = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5$. The squared size is 25. The minus sign only sets the direction of the arrow."
  - q: "Two ways to the same outcome have amplitudes of equal size $s$ and a relative phase of 180°. What is the probability of the outcome?"
    options: ["$4s^2$", "$2s^2$", "$s^2$", "0"]
    answer: 3
    why: "$|a + b|^2 = s^2 + s^2 + 2s^2\\cos 180° = 0$. The arrows point in opposite directions and cancel. At 0° they would give $4s^2$, and at 90° the probabilities would simply add to $2s^2$."
  - q: "Which expression gives the probability carried by a complex amplitude $\\alpha$?"
    options: ["$\\alpha^2$", "$2\\,\\mathrm{Re}\\,\\alpha$", "$\\alpha^*\\alpha$", "$\\alpha + \\alpha^*$"]
    answer: 2
    why: "$\\alpha^*\\alpha = |\\alpha|^2$, which is real and never negative. $\\alpha^2$ is a different number: for $\\alpha = i/\\sqrt2$ it is $-\\frac12$, while $|\\alpha|^2 = \\frac12$."
  - q: "What is the sum of the five fifth roots of unity, $1 + \\omega + \\omega^2 + \\omega^3 + \\omega^4$ with $\\omega = e^{2\\pi i/5}$?"
    options: ["5", "1", "0", "$\\omega$"]
    answer: 2
    why: "The five arrows are spread evenly around the circle. Turning the whole set by $\\omega$ gives the same set, so the sum $S$ obeys $\\omega S = S$, and since $\\omega \\ne 1$ that forces $S = 0$. The quantum Fourier transform relies on exactly this cancellation."
---

In 1545 Gerolamo Cardano published a recipe for solving cubic equations. For an equation of the form $x^3 = px + q$ it says to compute
{: .lead-in }

$$ x = \sqrt[3]{\tfrac{q}{2} + \sqrt{\tfrac{q^2}{4} - \tfrac{p^3}{27}}} \; + \; \sqrt[3]{\tfrac{q}{2} - \sqrt{\tfrac{q^2}{4} - \tfrac{p^3}{27}}} . $$

Around 1572 the Bolognese engineer Rafael Bombelli tried it on $x^3 = 15x + 4$. The answer is plainly $x = 4$, since $4^3 = 64 = 15 \cdot 4 + 4$. The recipe, though, asks for the square root of $\frac{16}{4} - \frac{3375}{27} = 4 - 125 = -121$, and no number squares to a negative one. Bombelli kept going anyway. He treated $\sqrt{-1}$ as a new kind of quantity with one rule, $\left(\sqrt{-1}\right)^2 = -1$, and found that $\left(2 + \sqrt{-1}\right)^3 = 2 + \sqrt{-121}$. So the two cube roots in the recipe are $2 + \sqrt{-1}$ and $2 - \sqrt{-1}$. Add them, and the impossible parts cancel: $x = 4$.

A quantum computer runs on the same plan. Its amplitudes are complex numbers. They are multiplied along each path of a computation and added where paths meet, and the parts that should vanish cancel, as Bombelli's did. What reaches the output is a real probability. This lesson builds complex numbers from the ground up, with every rule the rest of the course uses, so that you can come back to it as a reference.

## Multiplying by −1 is a half turn, and i is a quarter turn

Draw the ordinary numbers on a line, with 0 in the middle. Multiplying by 2 stretches every arrow from 0 to twice its length. Multiplying by $-1$ does something else: it swings every arrow round to point the other way. Think of it as a half turn, 180°, about 0.

Now ask for a number $i$ with $i^2 = -1$. Multiplying by $i$ twice must give a half turn, so multiplying by $i$ once should be a quarter turn, 90°. A quarter turn takes the number 1 off the line altogether, to a point one unit straight up. That is all $i$ is: the instruction "turn a quarter turn", written as a number. The line of real numbers becomes a plane, with real numbers along the horizontal axis and multiples of $i$ along the vertical one.

::: definition Complex number
A complex number is $z = a + ib$, where $a$ and $b$ are real and $i^2 = -1$. The number $a$ is its **real part**, $\mathrm{Re}\,z$, and $b$ is its **imaginary part**, $\mathrm{Im}\,z$. Draw $z$ as the point $(a, b)$ in a plane, or as the arrow from the origin to that point. The plane is called the complex plane.
:::

Arithmetic follows the usual rules of algebra, with $i^2 = -1$ wherever it appears.

- **Adding** works one part at a time: $(a + ib) + (c + id) = (a + c) + i(b + d)$. As arrows, place one tip to tail with the other. This is how amplitudes from two paths combine.
- **Multiplying** expands the brackets: $(a + ib)(c + id) = ac + iad + ibc + i^2 bd = (ac - bd) + i(ad + bc)$. This is how amplitudes along one path combine.

For example, $(2 + 3i)(1 - i) = 2 - 2i + 3i - 3i^2 = 5 + i$. Bombelli's step is a multiplication of the same kind: $(2 + i)^2 = 4 + 4i + i^2 = 3 + 4i$, and $(3 + 4i)(2 + i) = 6 + 3i + 8i + 4i^2 = 2 + 11i$, which is $2 + \sqrt{-121}$ because $\sqrt{-121} = 11i$.

## Every complex number is a length and an angle

An arrow can be described by where its tip is, $(a, b)$, or by how long it is and which way it points. The second description is the one quantum mechanics cares about.

::: definition Size and angle
The **size** (also called modulus or absolute value) of $z = a + ib$ is

$$ |z| = \sqrt{a^2 + b^2}. $$

Its **angle** (also called argument or phase), $\arg z$, is the angle from the positive real axis to the arrow, measured anticlockwise. With $r = |z|$ and $\varphi = \arg z$,

$$ a = r\cos\varphi, \qquad b = r\sin\varphi, \qquad z = r\left(\cos\varphi + i\sin\varphi\right). $$
:::

Angles in formulas are measured in **radians**: the length of arc the angle cuts from a circle of radius 1. A full turn is $2\pi$ radians, so $\pi$ radians is 180°, $\frac{\pi}{2}$ is 90° and $\frac{\pi}{4}$ is 45°. To convert, multiply degrees by $\frac{\pi}{180}$. Prose in this course uses degrees where that reads more easily; formulas use radians unless they show a degree sign.

A few arrows are worth knowing by sight:

| Number | Size | Angle | Where the arrow points |
|---|---|---|---|
| $1$ | 1 | 0 | right |
| $i$ | 1 | $\frac{\pi}{2}$ (90°) | up |
| $-1$ | 1 | $\pi$ (180°) | left |
| $-i$ | 1 | $\frac{3\pi}{2}$ or $-\frac{\pi}{2}$ | down |
| $1 + i$ | $\sqrt2$ | $\frac{\pi}{4}$ (45°) | up and right |
| $\frac{1 + i}{\sqrt2}$ | 1 | $\frac{\pi}{4}$ | up and right, on the unit circle |
| $-1 + i\sqrt3$ | 2 | $\frac{2\pi}{3}$ (120°) | up and left |

The angle is only defined up to whole turns: $\varphi$ and $\varphi + 2\pi$ describe the same arrow. The number 0 has size 0 and no angle at all.

::: pitfall Finding the angle with a calculator
The formula $\varphi = \arctan(b/a)$ only works when the arrow points right ($a > 0$). For $-1 - i$ it gives $\arctan 1 = 45°$, but the arrow points down and left, at 225°. Use the two-argument function `atan2(b, a)`, which every programming language provides, or draw the arrow and look.
:::

## Multiplying multiplies the lengths and adds the angles

Here is the fact that makes complex numbers useful for waves, rotations and quantum mechanics. Take two numbers of size 1, at angles $\alpha$ and $\beta$, and multiply them:

$$ (\cos\alpha + i\sin\alpha)(\cos\beta + i\sin\beta) = (\cos\alpha\cos\beta - \sin\alpha\sin\beta) + i(\sin\alpha\cos\beta + \cos\alpha\sin\beta). $$

The two brackets on the right are the addition formulas from trigonometry, $\cos(\alpha + \beta)$ and $\sin(\alpha + \beta)$. So the product is the number of size 1 at angle $\alpha + \beta$. Multiplying by a number of size 1 turns an arrow, and turning by $\alpha$ then by $\beta$ is turning by $\alpha + \beta$. With sizes included:

::: result Multiplication in polar form
$$ \left(r_1 e^{i\varphi_1}\right)\left(r_2 e^{i\varphi_2}\right) = r_1 r_2\, e^{i(\varphi_1 + \varphi_2)}, \qquad \frac{r_1 e^{i\varphi_1}}{r_2 e^{i\varphi_2}} = \frac{r_1}{r_2}\, e^{i(\varphi_1 - \varphi_2)}. $$

Sizes multiply and angles add. In particular $|zw| = |z|\,|w|$, and multiplying by any number of size 1 turns an arrow without changing its length.
:::

The shorthand $e^{i\varphi}$ for $\cos\varphi + i\sin\varphi$ is explained in the next section. For now, read it as "the arrow of length 1 at angle $\varphi$".

This rule is why phases in a quantum circuit simply add up. The **phase gate** $P(\varphi)$ leaves the amplitude of $\ket{0}$ alone and multiplies the amplitude of $\ket{1}$ by $e^{i\varphi}$. Three of them have names:

| Gate | Multiplies the amplitude of $\ket{1}$ by | Angle |
|---|---|---|
| $Z$ | $-1 = e^{i\pi}$ | 180° |
| $S$ | $i = e^{i\pi/2}$ | 90° |
| $T$ | $e^{i\pi/4} = \frac{1 + i}{\sqrt2}$ | 45° |

Applying $T$ twice adds 45° twice, so $T^2 = S$. Likewise $S^2 = Z$, $T^4 = Z$ and $T^8$ does nothing at all. On the Bloch sphere of [Lesson 1.2](/learn/the-bloch-sphere/), each of these turns the arrow about the vertical axis by its angle.

Division follows from the same rule: to divide by $re^{i\varphi}$, divide by $r$ and turn back by $\varphi$. In the $a + ib$ form, multiply top and bottom by the conjugate, introduced below.

## Euler's formula: why the exponential turns

Write $E(\varphi) = \cos\varphi + i\sin\varphi$ for the arrow of length 1 at angle $\varphi$. We have just shown that $E(\alpha)E(\beta) = E(\alpha + \beta)$ and $E(0) = 1$. Those are the defining habits of an exponential, since $e^{\alpha}e^{\beta} = e^{\alpha + \beta}$ and $e^0 = 1$. That suggests $E(\varphi)$ is an exponential of some kind. Leonhard Euler wrote down which one in 1748.

::: result Euler's formula
$$ e^{i\varphi} = \cos\varphi + i\sin\varphi. $$

Special values: $e^{i0} = 1$, $e^{i\pi/2} = i$, $e^{i\pi} = -1$, $e^{3i\pi/2} = -i$, $e^{2\pi i} = 1$.
:::

There is a way to see it without any series. For a real constant $k$, the function $e^{kt}$ is the one whose rate of change is $k$ times itself and whose value at $t = 0$ is 1. Ask the same of $z(t) = e^{it}$: its velocity is $i$ times its position, $\frac{dz}{dt} = iz$, and it starts at $z(0) = 1$. Multiplying by $i$ turns an arrow 90°, so the velocity always points at right angles to the line from the origin. A point that always moves at right angles to its radius goes round a circle without getting closer or further. Its speed is $|iz| = |z| = 1$, so after time $t$ it has travelled an arc of length $t$ around the unit circle, and is at angle $t$. That is the point $\cos t + i\sin t$.

You can also check the formula with the power series $e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \dots$. Put $x = i\varphi$; the powers of $i$ cycle through $1, i, -1, -i$, and the real terms collect into the series for $\cos\varphi$ while the imaginary ones collect into $\sin\varphi$.

Two consequences come up all the time. Adding and subtracting the formula for $\varphi$ and for $-\varphi$ gives

$$ \cos\varphi = \frac{e^{i\varphi} + e^{-i\varphi}}{2}, \qquad \sin\varphi = \frac{e^{i\varphi} - e^{-i\varphi}}{2i}. $$

And every complex number can be written as $z = re^{i\varphi}$, its **polar form**. Use $a + ib$ for adding and $re^{i\varphi}$ for multiplying.

<figure class="wg-fig">
<div class="wg" data-widget="phase-circle"><p class="wg-alt">Interactive complex plane. Two arrows, z and w, can be dragged anywhere in the plane, and a readout gives each one as a + ib and as a size and angle. In Add mode a third arrow shows z + w placed tip to tail, with the squared size of the sum compared against the squared sizes of z and w. In Multiply mode it shows z times w, whose length is the product of the lengths and whose angle is the sum of the angles. In Roots mode a slider chooses N and the plane shows the N roots of unity and their sum, which is zero.</p></div>
<figcaption><b>Try it.</b> In Add mode, give z and w the same length and turn w until the sum vanishes: what angle separates them? In Multiply mode, put w on the unit circle and drag it around, and watch z·w turn without growing. In Roots mode, step N from 2 upwards and watch the sum.</figcaption>
</figure>

## The conjugate and the squared size

::: definition Complex conjugate
The conjugate of $z = a + ib$ is $z^* = a - ib$: the mirror image of $z$ in the real axis. In polar form, $\left(re^{i\varphi}\right)^* = re^{-i\varphi}$. Mathematicians often write $\bar z$; physics and this course write $z^*$.
:::

The conjugate is how a complex number gives up a real one:

$$ z z^* = (a + ib)(a - ib) = a^2 + b^2 = |z|^2. $$

This is the formula behind every probability in quantum mechanics. The Born rule of [Lesson 1.1](/learn/the-qubit/) says that an amplitude $\alpha$ gives probability $|\alpha|^2 = \alpha^*\alpha$. Conjugation also behaves well with arithmetic:

$$ (z + w)^* = z^* + w^*, \qquad (zw)^* = z^* w^*, \qquad \left(z^*\right)^* = z, \qquad z + z^* = 2\,\mathrm{Re}\,z, \qquad z - z^* = 2i\,\mathrm{Im}\,z. $$

Division uses it to clear the bottom of a fraction: $\frac{1}{z} = \frac{z^*}{|z|^2}$. For example, $\frac{1}{1 + i} = \frac{1 - i}{2}$.

::: pitfall Squaring is different from squared size
For a real number, $x^2 = |x|^2$. For a complex number they differ. Take $\alpha = \frac{i}{\sqrt2}$: then $\alpha^2 = -\frac12$, while $|\alpha|^2 = \alpha^*\alpha = \frac12$. A probability is always $|\alpha|^2$. If a calculation hands you a negative or complex "probability", a conjugate has gone missing.
:::

## Phase: the part a probability cannot see

Write an amplitude in polar form, $\alpha = |\alpha|e^{i\varphi}$. Its probability is $|\alpha|^2$, and the angle $\varphi$ has dropped out, because $|e^{i\varphi}| = 1$. On its own, the phase of an amplitude is invisible.

It becomes visible when two amplitudes are added. Expand the squared size of a sum with the conjugate:

$$ |a + b|^2 = (a + b)(a + b)^* = |a|^2 + |b|^2 + ab^* + a^*b = |a|^2 + |b|^2 + 2\,\mathrm{Re}\left(a^*b\right). $$

With $a = |a|e^{i\varphi_a}$ and $b = |b|e^{i\varphi_b}$, the last term is $2|a||b|\cos(\varphi_b - \varphi_a)$.

::: result The interference formula
$$ |a + b|^2 = |a|^2 + |b|^2 + 2|a|\,|b|\cos\Delta\varphi, \qquad \Delta\varphi = \varphi_b - \varphi_a . $$

- $\Delta\varphi = 0$: the arrows line up and the result is $\left(|a| + |b|\right)^2$, more than the two probabilities added.
- $\Delta\varphi = 180°$: the arrows oppose and the result is $\left(|a| - |b|\right)^2$, zero when the sizes match.
- $\Delta\varphi = 90°$: the cross term vanishes and probabilities simply add, as they would for a coin.
:::

The first term pair is what classical probability would predict. The cross term, $2|a||b|\cos\Delta\varphi$, is interference, and it depends only on the difference of the two phases. That is the whole story of global and relative phase in one line:

- A **global phase** multiplies every amplitude by the same $e^{i\gamma}$. Every $\varphi$ shifts by $\gamma$, every difference $\Delta\varphi$ stays the same, and no probability anywhere changes. States that differ by a global phase are the same physical state.
- A **relative phase** changes the angle of one amplitude against another. The moment those amplitudes meet, $\cos\Delta\varphi$ changes and so do the probabilities.

The interferometer of Lesson 1.1 is this formula with $|a| = |b| = \frac12$: $P = \frac14 + \frac14 + \frac12\cos\varphi = \cos^2\frac{\varphi}{2}$.

## Roots of unity: the circle cut into equal slices

Some arrows come back to 1 after a whole number of steps. Take $\omega = e^{2\pi i/N}$, the arrow of length 1 at angle $\frac{1}{N}$ of a full turn. Its powers $1, \omega, \omega^2, \dots, \omega^{N-1}$ sit evenly around the unit circle, and $\omega^N = e^{2\pi i} = 1$.

::: definition Roots of unity
The $N$ numbers $\omega^k = e^{2\pi i k/N}$, for $k = 0, 1, \dots, N - 1$, are the **$N$-th roots of unity**: the solutions of $z^N = 1$. For $N = 2$ they are $1$ and $-1$. For $N = 4$ they are $1, i, -1, -i$.
:::

Their sum is zero. Turning every arrow by one slice, which is multiplying the sum $S$ by $\omega$, maps the set onto itself, so $\omega S = S$. Since $\omega \ne 1$, $S$ must be 0. The general version is the single most used sum in quantum algorithms.

::: result Sums of roots of unity
$$ \sum_{k=0}^{N-1} \omega^{jk} = \begin{cases} N & \text{if } j \text{ is a multiple of } N, \\ 0 & \text{otherwise.} \end{cases} $$

Proof: if $j$ is a multiple of $N$, every term is 1. Otherwise $r = \omega^j \ne 1$, and the geometric series gives $\sum_k r^k = \frac{1 - r^N}{1 - r} = 0$, because $r^N = \left(\omega^N\right)^j = 1$.
:::

For $N = 2$ the sum reads $1 + (-1)^j$: it is 2 for even $j$ and 0 for odd $j$. That is the beam splitter of Lesson 1.1, also called the Hadamard gate, adding or cancelling two paths. The quantum Fourier transform of Lesson 2.3 does the same with $N$ paths at once, and the cancellation sends nearly all the probability onto outcomes that carry the period of a function. Shor's factoring algorithm, Lesson 2.5, reads that period off.

::: example Four arrows that cancel
With $N = 4$ and $j = 1$, the sum is $1 + i + (-1) + (-i) = 0$. With $j = 2$, it is $1 + (-1) + 1 + (-1) = 0$. With $j = 4$, every term is $i^{4k} = 1$ and the sum is 4. If these four terms were the amplitudes for one outcome, arriving by four paths, the outcome would be impossible for $j = 1, 2, 3$, while for $j = 0$ or 4 all four arrows would line up and reinforce.
:::

## Phases turn in time: why a qubit is a clock

Every energy level of an isolated quantum system turns its amplitude at a steady rate. An amplitude attached to energy $E$ picks up a factor $e^{-iEt/\hbar}$ after time $t$, where $\hbar$ is the reduced Planck constant. A qubit has two levels, $E_0$ and $E_1$, so after time $t$

$$ \alpha\ket{0} + \beta\ket{1} \;\longrightarrow\; \alpha e^{-iE_0t/\hbar}\ket{0} + \beta e^{-iE_1t/\hbar}\ket{1} = e^{-iE_0t/\hbar}\left(\alpha\ket{0} + \beta e^{-i\omega t}\ket{1}\right), \qquad \omega = \frac{E_1 - E_0}{\hbar}. $$

The factor in front is a global phase and can be dropped. What is left is a relative phase that turns steadily at angular frequency $\omega$: on the Bloch sphere, the arrow circles the vertical axis $\frac{\omega}{2\pi}$ times per second. For superconducting qubits that is a few billion times a second.

The states written in this course do not turn between gates, because they are written in a **rotating frame**, one that turns along with the qubit, the way a photo of a carousel taken from the carousel shows the horses standing still. The control electronics keep track of the frame. A gate that only shifts the relative phase, such as $Z$, $S$ or $T$, can then be carried out by shifting the frame instead of touching the qubit, the "virtual Z" gate of Lesson 1.2.

## Identities used across the course

Every one of these follows from Euler's formula and the rules above.

| Identity | Where it shows up |
|---|---|
| $\cos^2\frac{\theta}{2} = \frac{1 + \cos\theta}{2}$, $\ \sin^2\frac{\theta}{2} = \frac{1 - \cos\theta}{2}$ | Probabilities on the Bloch sphere |
| $\cos\theta = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2}$, $\ \sin\theta = 2\sin\frac{\theta}{2}\cos\frac{\theta}{2}$ | Bloch vector from amplitudes |
| $1 + e^{i\varphi} = 2\cos\frac{\varphi}{2}\,e^{i\varphi/2}$ | Interferometers, phase kickback |
| $1 - e^{i\varphi} = -2i\sin\frac{\varphi}{2}\,e^{i\varphi/2}$ | The other output port |
| $\left|1 \pm e^{i\varphi}\right|^2 = 2 \pm 2\cos\varphi$ | Two-path probabilities |
| $e^{i\varepsilon} \approx 1 + i\varepsilon$, $\ \cos\varepsilon \approx 1 - \frac{\varepsilon^2}{2}$, $\ \sin\varepsilon \approx \varepsilon$ for small $\varepsilon$ | Small control errors |
| $\left|e^{i\varphi}\right| = 1$, $\ \left(e^{i\varphi}\right)^* = e^{-i\varphi}$, $\ e^{i(\varphi + 2\pi)} = e^{i\varphi}$ | Everywhere |

The factoring trick in the third row is worth learning: to add two arrows of length 1, pull out the half-way angle, and the sum becomes a real number times a phase. It turns most interference calculations into one line.

The small-angle row explains a fact about real hardware. If a gate overshoots its intended angle by a small $\varepsilon$, the chance of a wrong answer grows like $\sin^2\frac{\varepsilon}{2} \approx \frac{\varepsilon^2}{4}$: a tenth of the control error gives a hundredth of the failure rate. Errors of this kind, called coherent errors, are studied in Lesson 3.4.

## Complex numbers in code

Every quantum software package stores amplitudes as pairs of floating-point numbers. In Python:

| Maths | Python | NumPy |
|---|---|---|
| $3 + 4i$ | `3 + 4j` | `np.complex128(3 + 4j)` |
| $\lvert z \rvert$ | `abs(z)` | `np.abs(z)` |
| $\arg z$ | `cmath.phase(z)` | `np.angle(z)` |
| $z^*$ | `z.conjugate()` | `np.conj(z)` |
| $e^{i\varphi}$ | `cmath.exp(1j * phi)` | `np.exp(1j * phi)` |
| $\lvert z \rvert^2$ | `abs(z)**2` | `np.abs(z)**2` |

A complex number in double precision takes 16 bytes. That small number becomes a large one in Lesson 0.4, where a state of $n$ qubits needs $2^n$ of them.

::: pitfall "Imaginary numbers are not physical"
The name is an accident of history. No detector reads out an amplitude, but relative phases are measured every day, by every interferometer and every atomic clock, and a phase gate on a real machine changes real outcomes. Complex numbers are the cheapest bookkeeping for quantities that have both a size and a direction of turning.
:::

::: pitfall "The phase of an amplitude can be measured"
Only differences of phase can. Multiply every amplitude by the same $e^{i\gamma}$ and nothing observable changes. When a lesson says "the phase of $\beta$", it means the phase of $\beta$ relative to $\alpha$, with $\alpha$ chosen real.
:::

::: pitfall Mixing degrees and radians
$e^{i\pi/4}$ is the 45° arrow. Typing `exp(1j*45)` into a program gives the arrow at 45 radians, about 2578°, which is a different number. Convert first.
:::

::: lab Reading a phase with two pulses
In 1949 Norman Ramsey, at Harvard, found a way to measure the frequency of atoms very precisely: give the atoms a short pulse, let them evolve freely, then give a second pulse and count. The first pulse puts each atom into an even superposition, the free evolution lets the relative phase turn at the atom's own rate, and the second pulse makes the two amplitudes interfere, exactly as the second beam splitter does in Lesson 1.1. The count oscillates as $\cos^2\frac{\Delta t}{2}$, where $\Delta$ is the gap between the atom's frequency and the frequency of the pulses. Ramsey published the method in 1950 and shared the 1989 Nobel Prize in Physics for it.

Atomic clocks still work this way. Since 1967 the second has been defined by a frequency of the caesium-133 atom, 9,192,631,770 cycles per second, and the best caesium clocks read that frequency with Ramsey's two pulses. Every quantum computer runs the same experiment on its own qubits to calibrate them: a Ramsey sequence finds each qubit's frequency, and the way its fringes fade measures how long the qubit keeps its phase, the quantity called $T_2^*$ in Lesson 3.4.
:::

## Summary

- A complex number $z = a + ib$ is an arrow in a plane. Its size is $|z| = \sqrt{a^2 + b^2}$ and its angle is $\arg z$; together, $z = |z|e^{i\arg z}$.
- Adding places arrows tip to tail. Multiplying multiplies sizes and adds angles, so multiplying by $e^{i\varphi}$ turns an arrow by $\varphi$.
- Euler's formula, $e^{i\varphi} = \cos\varphi + i\sin\varphi$, follows from asking for a motion whose velocity is always at right angles to its position.
- The conjugate $z^* = a - ib$ gives the squared size, $zz^* = |z|^2$, which is how amplitudes become probabilities.
- $|a + b|^2 = |a|^2 + |b|^2 + 2|a||b|\cos\Delta\varphi$: only the difference of phases matters, which is why a global phase is unobservable and a relative phase is physical.
- The $N$-th roots of unity sum to zero, and $\sum_k \omega^{jk}$ is $N$ or 0. Quantum Fourier sampling is built on this.

## Quick reference

| Concept | Formula |
|---|---|
| Complex number | $z = a + ib = re^{i\varphi}$, $\ i^2 = -1$ |
| Size, angle | $r = \lvert z\rvert = \sqrt{a^2 + b^2}$, $\ \varphi = \operatorname{atan2}(b, a)$ |
| Back to parts | $a = r\cos\varphi$, $\ b = r\sin\varphi$ |
| Euler | $e^{i\varphi} = \cos\varphi + i\sin\varphi$ |
| Product, quotient | $r_1e^{i\varphi_1}\cdot r_2e^{i\varphi_2} = r_1r_2e^{i(\varphi_1+\varphi_2)}$ |
| Conjugate | $z^* = a - ib = re^{-i\varphi}$ |
| Squared size | $\lvert z\rvert^2 = zz^*$ |
| Inverse | $1/z = z^*/\lvert z\rvert^2$ |
| Interference | $\lvert a + b\rvert^2 = \lvert a\rvert^2 + \lvert b\rvert^2 + 2\,\mathrm{Re}(a^*b)$ |
| Roots of unity | $\omega = e^{2\pi i/N}$, $\ \sum_{k=0}^{N-1}\omega^{jk} = N$ if $N \mid j$, else 0 |
| Phase gates | $Z$: $e^{i\pi}$, $\ S$: $e^{i\pi/2}$, $\ T$: $e^{i\pi/4}$ on $\ket{1}$ |
| Free evolution | $\beta \to \beta e^{-i\omega t}$, $\ \omega = (E_1 - E_0)/\hbar$ |

## Exercises

::: exercise 1 · Warm-up
For $z = 2 + 3i$ and $w = 1 - i$, compute $z + w$, $zw$, $z^*$, $|z|^2$ and $z/w$.

::: solution
$z + w = 3 + 2i$. $zw = 2 - 2i + 3i - 3i^2 = 5 + i$. $z^* = 2 - 3i$. $|z|^2 = 4 + 9 = 13$. For the quotient multiply top and bottom by $w^* = 1 + i$: $\frac{(2 + 3i)(1 + i)}{|1 - i|^2} = \frac{2 + 2i + 3i - 3}{2} = \frac{-1 + 5i}{2}$.
:::
:::

::: exercise 2 · Warm-up
Write $-1 + i\sqrt3$ in polar form, then compute $\left(-1 + i\sqrt3\right)^3$ without expanding brackets.

::: solution
Its size is $\sqrt{1 + 3} = 2$ and it points up and to the left at 120°, so $-1 + i\sqrt3 = 2e^{2\pi i/3}$. Cubing cubes the size and triples the angle: $8e^{2\pi i} = 8$.
:::
:::

::: exercise 3 · Warm-up
Check Bombelli's claim that $(2 + i)^3 = 2 + 11i$, and that $(2 - i)^3 = 2 - 11i$. Why do the two cube roots in Cardano's recipe add to a real number?

::: solution
$(2 + i)^2 = 3 + 4i$ and $(3 + 4i)(2 + i) = 6 + 3i + 8i - 4 = 2 + 11i$. The second follows by conjugating the first, since $(z^3)^* = (z^*)^3$. The two cube roots are conjugates of each other, $2 + i$ and $2 - i$, and $z + z^* = 2\,\mathrm{Re}\,z$ is always real: here, 4.
:::
:::

::: exercise 4 · Core
Let $\alpha = \frac{1 + i}{2}$. Find $|\alpha|^2$ and $\alpha^2$. Could $\alpha$ be the amplitude of $\ket{0}$ in a qubit state, and if so, what is the largest possible size of the amplitude of $\ket{1}$?

::: solution
$|\alpha|^2 = \frac{1 + 1}{4} = \frac12$, while $\alpha^2 = \frac{(1 + i)^2}{4} = \frac{2i}{4} = \frac{i}{2}$. Yes: any amplitude with $|\alpha|^2 \le 1$ will do. Normalisation needs $|\beta|^2 = 1 - \frac12 = \frac12$, so $|\beta| = \frac{1}{\sqrt2}$ exactly, with any phase.
:::
:::

::: exercise 5 · Core
Two paths reach a detector with amplitudes $\frac12$ and $\frac12 e^{i\varphi}$. Find the probability as a function of $\varphi$. For which $\varphi$ does the detector click a quarter of the time?

::: solution
By the interference formula, $P = \frac14 + \frac14 + \frac12\cos\varphi = \frac{1 + \cos\varphi}{2} = \cos^2\frac{\varphi}{2}$. Setting $P = \frac14$ gives $\cos\varphi = -\frac12$, so $\varphi = 120°$ or $240°$.
:::
:::

::: exercise 6 · Core
Use the angle-adding rule to show that $T^2 = S$, $S^2 = Z$ and $T^8 = I$, where each gate multiplies the amplitude of $\ket{1}$ by the number in the table above. What single phase gate is $S\,T$?

::: solution
Each gate adds its angle to the phase of the $\ket{1}$ amplitude. $T^2$ adds $2 \times 45° = 90°$, which is $S$. $S^2$ adds $180°$, which is $Z$. $T^8$ adds $360°$, a full turn, so it multiplies by $e^{2\pi i} = 1$ and does nothing. $ST$ adds $90° + 45° = 135°$: it is $P\left(\frac{3\pi}{4}\right)$.
:::
:::

::: exercise 7 · Challenge
Let $\omega = e^{2\pi i/8}$. Evaluate $\sum_{k=0}^{7}\omega^{jk}$ for $j = 0, 1, 4, 8$ and 12. Then explain, in one sentence each, why the sum for $j = 4$ vanishes even though every term is real.

::: solution
For $j = 0$ and $j = 8$ every term is 1, so the sum is 8. For $j = 1$, $j = 4$ and $j = 12$ the sum is 0, because none of them is a multiple of 8. For $j = 4$ the terms are $\omega^{4k} = e^{i\pi k} = (-1)^k$, so the sum is $1 - 1 + 1 - 1 + \dots = 0$: four $+1$ arrows and four $-1$ arrows cancel in pairs. For $j = 12$ the terms are $(-1)^{3k} = (-1)^k$ again.
:::
:::

::: exercise 8 · Challenge
A qubit should sit in $\ket{+} = \frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$, but a stray field adds a small phase $\varepsilon$ to its $\ket{1}$ amplitude. A Hadamard gate and a measurement then check it, with outcome 0 meaning "still $\ket{+}$". Show that the chance of outcome 1 is $\sin^2\frac{\varepsilon}{2}$, and estimate it for $\varepsilon = 0.01$ and $\varepsilon = 0.1$ radians.

::: solution
After the Hadamard the amplitude for 1 is $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}\left(1 - e^{i\varepsilon}\right) = \frac{1 - e^{i\varepsilon}}{2}$. Its squared size is $\frac{2 - 2\cos\varepsilon}{4} = \frac{1 - \cos\varepsilon}{2} = \sin^2\frac{\varepsilon}{2}$. For small $\varepsilon$ this is about $\frac{\varepsilon^2}{4}$: $2.5 \times 10^{-5}$ for $\varepsilon = 0.01$ and $2.5 \times 10^{-3}$ for $\varepsilon = 0.1$. Ten times the phase error gives a hundred times the failure rate.
:::
:::
