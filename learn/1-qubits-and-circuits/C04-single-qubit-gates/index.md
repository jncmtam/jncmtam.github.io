---
id: C04
title: Single-qubit gates
slug: single-qubit-gates
headline: ["A hundred gates in a row.", "One turn of the sphere."]
dek: "Turn a book over and over in your hands, as many times as you like, and it ends up where a single turn about a single axis would have put it. Leonhard Euler proved this in 1775. For a qubit it means that any run of one-qubit gates, however long, does what one gate does. This lesson writes the standard gates as matrices, proves that each one turns the Bloch sphere, and shows how to find the one turn a sequence adds up to."
keywords: ["single-qubit gates", "Pauli gates", "Pauli matrices", "X gate", "Y gate", "Z gate", "Hadamard", "S gate", "T gate", "phase gate", "rotation gates", "Rx", "Ry", "Rz", "Euler angles", "ZYZ decomposition", "anticommute", "Clifford", "virtual Z"]
level: L1
minutes: 50
date: 2026-12-08
before: "Lesson 1.2 for the Bloch sphere and the gates as turns, Lesson 1.3 for the averages ⟨X⟩, ⟨Y⟩, ⟨Z⟩, and Lesson 0.3 for multiplying 2×2 matrices and the meaning of unitary."
prereqs: [C02, F03]
objectives:
  - Write the matrices of X, Y, Z, H, S, T and the rotation gates, and say what each does to the six named states
  - Use the products of Pauli matrices, such as $XY = iZ$ and $XZ = -ZX$, to simplify sequences of gates
  - Prove that every one-qubit gate is a turn of the Bloch sphere times a global phase
  - Find the single turn that a sequence of one-qubit gates adds up to, and explain why the order of the gates matters
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 1.3.1, Single qubit gates; Section 4.2, Single qubit operations"
    why: "The standard gates, the rotation operators, and Theorem 4.1: every one-qubit gate is a product of turns about z and y, up to a global phase."
  - ref: watrous-basics
    where: "Lesson 1, Single systems, the section on unitary operations"
    why: "The Pauli, Hadamard and phase gates as unitary matrices, with each claim checked by direct multiplication."
  - ref: feynman-iii-6
    where: "Chapter 6, Spin One-Half, the sections on rotations"
    why: "Feynman derives the amplitudes for turning a spin about each axis and builds every other turn from them, the physical side of this lesson's matrices."
  - ref: mckay-2017
    where: "Sections I and II"
    why: "How turns about z are done in software, at no cost in time, on superconducting processors."
  - ref: dewolf-notes
    where: "Chapter 2, The circuit model"
    why: "A compact list of the one-qubit gates in use and how they enter circuits."
quiz:
  - q: "What is $HZH$?"
    options: ["$Z$", "$X$", "$Y$", "$I$"]
    answer: 1
    why: "H swaps the $x$ and $z$ axes of the sphere. Sandwiched between two H gates, a half turn about $z$ becomes a half turn about $x$, which is X."
  - q: "Which gate turns the Bloch sphere by 90° about the $z$ axis?"
    options: ["T", "Z", "S", "H"]
    answer: 2
    why: "S multiplies the amplitude of $\\ket{1}$ by $i$, a phase of 90°. T is half of that, 45°, and Z is twice, 180°."
  - q: "A run of 100 one-qubit gates acts on a single qubit. Which statement is true?"
    options: ["It needs at least 100 steps on any hardware", "It equals the identity on average", "It can only be simplified if all the gates commute", "It equals one turn about one axis, up to a global phase"]
    answer: 3
    why: "The product of the 100 matrices is one 2×2 unitary, and every 2×2 unitary is a turn of the sphere times a global phase."
  - q: "How do $XZ$ and $ZX$ compare?"
    options: ["They are equal", "$XZ = -ZX$: on a lone qubit they do the same thing", "$XZ = -ZX$: they turn the sphere about different axes", "$XZ$ is not a valid gate"]
    answer: 1
    why: "The Pauli matrices anticommute, so $XZ = -ZX$. The factor $-1$ is a global phase: both products are a half turn about $y$."
  - q: "$R_x(90°)$ is applied to $\\ket{0}$. Where does the arrow point?"
    options: ["Along $+y$", "45° from the north pole", "Along $+x$", "Along $-y$"]
    answer: 3
    why: "$R_x(90°)$ turns the arrow by the full 90° about $x$, carrying the north pole to $-y$. The state is $\\cos 45°\\ket{0} - i\\sin 45°\\ket{1} = \\ket{-i}$. Only the amplitudes turn by half the angle."
---

Pick up a book from your desk. Tip it forwards, give it a quarter turn, roll it onto its spine, flip it over: as many moves as you like, about any axes you like. However long the sequence, there is a single axis through the book and a single angle that would have taken it straight from where it started to where it is now. Leonhard Euler proved this in 1775, by then almost blind, with nothing but the geometry of the sphere. It is why the attitude of a spacecraft can be stored as one axis and one angle, which is what the quaternions in its flight software encode.
{: .lead-in }

Lesson 1.2 claimed that every gate acting on one qubit turns the Bloch sphere. Put that claim next to Euler's theorem and a strong conclusion follows. A hundred one-qubit gates in a row, H, T, S, X in any tangle you like, do exactly what one gate does. Compilers rely on this every day: before a circuit reaches the hardware, each run of one-qubit gates is merged into one.

This lesson keeps a promise from Lesson 1.2. It writes the standard gates as matrices, proves that every one of them is a turn, and gives a recipe for finding the single turn that a whole sequence adds up to.

## The Pauli gates are three half turns

The three gates named after Wolfgang Pauli are half turns about the three axes. Their matrices, acting on columns of amplitudes $\left(\begin{smallmatrix}\alpha\\\beta\end{smallmatrix}\right)$, are

$$ X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \qquad Y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}, \qquad Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}. $$

$X$ swaps the two amplitudes: it is the quantum NOT, or **bit flip**, taking $\ket{0}$ to $\ket{1}$ and back. $Z$ leaves $\ket{0}$ alone and multiplies $\ket{1}$ by $-1$: it is the **phase flip**, which swaps $\ket{+}$ and $\ket{-}$ and never changes $P(0)$. $Y$ does both, with a factor of $i$: $Y = iXZ$.

The three multiply together in a tidy pattern, which you can check by multiplying the matrices:

::: result Products of Pauli matrices
$$ X^2 = Y^2 = Z^2 = I, \qquad XY = iZ, \quad YZ = iX, \quad ZX = iY, $$

and reversing the order of any two different Pauli matrices flips the sign: $YX = -iZ$, so $XY = -YX$. Different Pauli matrices **anticommute**.
:::

The picture agrees. A half turn done twice is no turn at all, so each square is $I$. Two half turns about perpendicular axes make a half turn about the third axis, which you can check with the book: turn it 180° about a horizontal axis, then 180° about another horizontal axis at right angles to the first, and it ends up as if it had been spun 180° flat on the desk. The factor $i$ and the signs are global phases, which the sphere does not show. They matter later, when gates are controlled by other qubits.

## H, S and T

Three more gates complete the standard set.

<div class="table-wrap" markdown="1">

| Gate | Matrix | Turn of the sphere | Relations |
|---|---|---|---|
| $H$, Hadamard | $\frac{1}{\sqrt2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ | 180° about the axis halfway between $x$ and $z$ | $H = \frac{X + Z}{\sqrt2}$, $H^2 = I$ |
| $S$, phase | $\begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix}$ | 90° about $z$ | $S^2 = Z$ |
| $T$ | $\begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix}$ | 45° about $z$ | $T^2 = S$, $T^8 = I$ |

</div>

$S^\dagger$ and $T^\dagger$, the conjugate transposes, turn by the same angles backwards: $S^\dagger = \left(\begin{smallmatrix}1&0\\0&-i\end{smallmatrix}\right)$, which Lesson 1.3 used to measure along $y$.

H earns its place by swapping axes. It is a half turn about an axis at 45° between $x$ and $z$, so it carries $x$ to $z$ and $z$ to $x$, and reverses $y$. A turn about $z$, sandwiched between two H gates, becomes the same turn about $x$:

$$ HZH = X, \qquad HXH = Z, \qquad HYH = -Y. $$

This is how a circuit measures along $x$ with a readout that only knows $z$, and it is the interferometer of Lesson 1.1 once more: beam splitter, glass plate at 180°, beam splitter.

The gates $H$ and $S$ have a special property. Between them they shuffle the six named points of Lesson 1.2, $\ket{0}, \ket{1}, \ket{\pm}, \ket{\pm i}$, among themselves, like the turns that map a cube onto itself. Gates built from $H$ and $S$ alone, together with the two-qubit CNOT of Lesson 1.5, are called **Clifford gates**. $T$ breaks the pattern: it takes $\ket{+}$ to a point halfway between $\ket{+}$ and $\ket{+i}$, off the six. Lesson 1.10 shows why that one eighth of a turn is what makes a quantum computer universal.

## Rotation gates turn by any angle

The gates above turn by fixed angles. The **rotation gates** turn by any angle $\alpha$ about any axis $\vec n = (n_x, n_y, n_z)$:

::: definition Rotation gates
$$ R_{\vec n}(\alpha) = \cos\frac{\alpha}{2}\,I - i\sin\frac{\alpha}{2}\,\left(n_x X + n_y Y + n_z Z\right). $$

About the three axes this gives

$$ R_x(\alpha) = \begin{pmatrix} \cos\frac{\alpha}{2} & -i\sin\frac{\alpha}{2} \\ -i\sin\frac{\alpha}{2} & \cos\frac{\alpha}{2} \end{pmatrix}, \quad R_y(\alpha) = \begin{pmatrix} \cos\frac{\alpha}{2} & -\sin\frac{\alpha}{2} \\ \sin\frac{\alpha}{2} & \cos\frac{\alpha}{2} \end{pmatrix}, \quad R_z(\alpha) = \begin{pmatrix} e^{-i\alpha/2} & 0 \\ 0 & e^{i\alpha/2} \end{pmatrix}. $$
:::

$R_z$ is the gate of the neutron experiment in Lesson 1.2. Every amplitude carries half the angle, so $R_{\vec n}(360°) = -I$ about every axis, the minus sign the neutrons revealed. The fixed gates are rotation gates times a global phase:

$$ X = i\,R_x(180°), \qquad H = i\,R_{\vec h}(180°) \text{ with } \vec h = \tfrac{1}{\sqrt2}(1, 0, 1), \qquad S = e^{i\pi/4}R_z(90°), \qquad T = e^{i\pi/8}R_z(45°). $$

$R_y$ is the only one with real entries. It moves amplitude between $\ket{0}$ and $\ket{1}$ without any phase, so $R_y(\theta)\ket{0} = \cos\frac{\theta}{2}\ket{0} + \sin\frac{\theta}{2}\ket{1}$, the state at angle $\theta$ from the north pole on the $x$ side of the sphere. Many algorithms load numbers into a qubit this way.

## Why every one of these matrices is a turn

Lesson 1.2 checked that $R_z(\alpha)$ turns every arrow by $\alpha$ about $z$. Here is why $R_{\vec n}(\alpha)$ does the same about any axis $\vec n$. Write $N = n_x X + n_y Y + n_z Z$.

**$N$ squares to the identity.** Multiply out $N^2$. The squares give $(n_x^2 + n_y^2 + n_z^2)I = I$, and the cross terms come in pairs such as $n_x n_y(XY + YX)$, which vanish because the Pauli matrices anticommute. So $N^2 = I$, and its eigenvalues can only be $+1$ and $-1$.

**Its eigenvectors are the two ends of the axis.** By Lesson 1.3 the averages $\langle X\rangle$, $\langle Y\rangle$, $\langle Z\rangle$ are the components of the arrow, so for any state $\langle\psi|N|\psi\rangle = \vec n\cdot\vec r$. This reaches $+1$ only when the arrow $\vec r$ points along $\vec n$. The eigenvector for $+1$ is therefore the state $\ket{n_+}$ at the point $\vec n$, and the eigenvector for $-1$ is the state $\ket{n_-}$ at the opposite point.

**So the rotation gate is $R_z$ in disguise.** On $\ket{n_+}$, $R_{\vec n}(\alpha)$ multiplies by $\cos\frac{\alpha}{2} - i\sin\frac{\alpha}{2} = e^{-i\alpha/2}$, and on $\ket{n_-}$ by $e^{i\alpha/2}$. Written in the basis $\ket{n_+}, \ket{n_-}$ its matrix is exactly the matrix of $R_z(\alpha)$ in the basis $\ket{0}, \ket{1}$. The geometry cannot tell which pair of opposite points we called the poles, so the turn by $\alpha$ about $z$ becomes a turn by $\alpha$ about $\vec n$.

That shows every rotation gate is a turn. The converse is the claim of Lesson 1.2, that every gate is one:

::: result Every one-qubit gate is one turn
For every 2×2 unitary $U$ there are a unit axis $\vec n$, an angle $\alpha$ and a phase $\gamma$ with

$$ U = e^{i\gamma}R_{\vec n}(\alpha). $$

On the Bloch sphere, $U$ turns every arrow by $\alpha$ about $\vec n$.
:::

The proof is a matter of matching entries. Take out a phase so that the determinant is 1. A 2×2 unitary with determinant 1 always has the form $\left(\begin{smallmatrix} a & -\bar b \\ b & \bar a \end{smallmatrix}\right)$ with $\abs{a}^2 + \abs{b}^2 = 1$: its first column is a unit vector, its second column is a unit vector perpendicular to the first, which leaves only a phase to choose, and the determinant fixes that phase. Multiplying out the definition, $R_{\vec n}(\alpha)$ has exactly this form with

$$ a = \cos\frac{\alpha}{2} - i n_z\sin\frac{\alpha}{2}, \qquad b = \sin\frac{\alpha}{2}\left(n_y - i n_x\right). $$

Given any $a$ and $b$, choose $\alpha$ so that $\cos\frac{\alpha}{2}$ is the real part of $a$. The three remaining numbers, the imaginary part of $a$ and the two parts of $b$, then fix $n_x, n_y, n_z$, and the condition $\abs{a}^2 + \abs{b}^2 = 1$ makes $\vec n$ a unit vector.

## A hundred gates make one turn

The product of two unitaries is unitary, so a sequence of gates multiplies out to a single 2×2 unitary, and by the result above that is a single turn. Euler's theorem about books, proved again for qubits.

The proof also gives a recipe for finding the turn:

1. Multiply the matrices, the last gate on the left: a sequence "first $A$, then $B$" is the matrix $BA$.
2. Divide by a phase $e^{i\gamma}$ so that the determinant becomes 1, and by $-1$ if needed so that the top-left entry $a$ has a real part of at least 0.
3. Read off $\cos\frac{\alpha}{2} = \operatorname{Re} a$, and $\vec n\sin\frac{\alpha}{2} = \left(-\operatorname{Im} b,\ \operatorname{Re} b,\ -\operatorname{Im} a\right)$, where $b$ is the bottom-left entry.

::: example H, then S
The sequence "first $H$, then $S$" is the matrix

$$ SH = \frac{1}{\sqrt2}\begin{pmatrix} 1 & 1 \\ i & -i \end{pmatrix}, \qquad \det(SH) = \frac{-i - i}{2} = -i = e^{-i\,90°}. $$

Dividing by $e^{-i\,45°}$ makes the determinant 1, leaving $a = \frac{e^{i\,45°}}{\sqrt2} = \frac{1 + i}{2}$ and $b = \frac{i\,e^{i\,45°}}{\sqrt2} = \frac{-1 + i}{2}$. Then $\cos\frac{\alpha}{2} = \frac12$, so $\alpha = 120°$, and $\vec n\sin 60° = \left(-\frac12, -\frac12, -\frac12\right)$, so $\vec n = -\frac{1}{\sqrt3}(1, 1, 1)$.

The picture confirms it. $H$ swaps $x$ and $z$ and reverses $y$; $S$ turns $x$ to $y$ and $y$ to $-x$. Together they carry $x$ to $z$, $z$ to $y$, and $y$ to $x$: the three axes chase each other around the diagonal, a third of a turn at a time. Three copies of $SH$ make no turn at all.
:::

<figure class="wg-fig">
<div class="wg" data-widget="gates" data-preset="H S"><p class="wg-alt">Interactive gate sequence on the Bloch sphere. Buttons add the gates X, Y, Z, H, S, S dagger, T, T dagger, or a rotation about x, y or z by an angle chosen with a slider, to a sequence applied left to right. The sphere shows the path of a starting state through the sequence, gate by gate, and the single turn that does the same, with its axis drawn as a dashed line. Panels show the 2 by 2 matrix of the whole sequence and the equivalent turn: its angle, its axis and any global phase. The sequence H then S is loaded at the start; it equals a turn of 120 degrees about minus the diagonal axis.</p></div>
<figcaption><b>Try it.</b> H then S is loaded: press both <i>Play</i> buttons and compare the routes. Clear, then build X then Z, and note the global phase; clear again and build Z then X. Finally press <i>+20 random</i> a few times: the panel always names one turn.</figcaption>
</figure>

Hardware uses a variant of this recipe. Any turn can be written with three angles as a turn about $z$, then one about $y$, then another about $z$, the **Euler angles** of mechanics:

$$ U = e^{i\gamma}R_z(\beta)\,R_y(\theta)\,R_z(\delta). $$

A compiler merges each run of one-qubit gates into one matrix, finds its three angles, and sends the hardware a single instruction. IBM's Qiskit, for instance, writes a general one-qubit gate as $U(\theta, \phi, \lambda)$, three angles in exactly this spirit.

## Order matters

Numbers can be multiplied in any order. Turns cannot. Turn the book 90° about a horizontal axis pointing away from you, then 90° about a vertical axis; reset it and do the same two turns in the other order. The book ends up in two different positions. Exercise 7 finds both.

Gates inherit this. $SH$ and $HS$ are different turns, and $XZ$ and $ZX$ differ by a sign. Two gates commute when they turn about the same axis: $S$, $T$, $Z$ and every $R_z(\alpha)$ commute with each other, which is why runs of them can be added up as angles. When you rewrite a circuit, check every swap of two gates.

::: pitfall "R_x(90°) turns the arrow by 45°"
The arrow turns by the full angle: $R_x(90°)$ carries the north pole a quarter of the way around the sphere, to $-y$. It is the amplitudes that carry half the angle, $\cos 45°$ and $\sin 45°$.
:::

::: pitfall "One-qubit gates can be reordered freely"
Only gates that turn about the same axis commute. $HS$ and $SH$ are different turns; $XZ = -ZX$ differ by a phase that is invisible on its own and visible as soon as the gates are controlled by another qubit.
:::

::: pitfall "T is just a smaller S, so it adds nothing new"
On its own, $T$ is an eighth of a turn about $z$. Next to $H$ it does something $S$ cannot: it moves arrows off the six named points, and combined with $H$ it reaches every turn to any accuracy. Lesson 1.10 explains why that makes it the most expensive gate in error-corrected machines.
:::

::: lab Where this shows up
On superconducting processors, a turn about an axis on the equator is a microwave pulse: its duration and strength set the angle, and its phase sets the axis. Turns about $z$ need no pulse at all. Since every later pulse is timed against a reference phase, shifting that reference by $\alpha$ has the same effect as turning the qubit by $\alpha$ about $z$. David McKay and colleagues at IBM described these "virtual Z gates" in 2017; they take no time and add essentially no error, so compilers rewrite circuits to push as much of the work as possible into turns about $z$.

The Euler-angle form above is what makes this work. Any one-qubit gate becomes a virtual turn about $z$, a fixed physical pulse, another virtual turn, and so on, and the hardware only ever has to calibrate a few pulses well. Trapped-ion machines do the same with laser pulses, whose phase also sets the axis.
:::

## Summary

- The Pauli gates $X$, $Y$, $Z$ are half turns about the three axes: bit flip, both flips, phase flip. They square to $I$, multiply as $XY = iZ$, $YZ = iX$, $ZX = iY$, and anticommute.
- $H = \frac{X + Z}{\sqrt2}$ swaps the $x$ and $z$ axes, so $HZH = X$. $S$ and $T$ turn 90° and 45° about $z$, with $T^2 = S$ and $S^2 = Z$.
- $R_{\vec n}(\alpha) = \cos\frac{\alpha}{2}I - i\sin\frac{\alpha}{2}(n_xX + n_yY + n_zZ)$ turns every arrow by $\alpha$ about $\vec n$, because its eigenvectors are the states at the two ends of $\vec n$.
- Every one-qubit gate is $e^{i\gamma}R_{\vec n}(\alpha)$ for some axis, angle and global phase. A sequence of gates multiplies out to one gate, so it is one turn.
- The single turn can be read off the matrix, or written as Euler angles, $R_z R_y R_z$. Compilers merge runs of one-qubit gates this way, and hardware does turns about $z$ in software.
- Gates commute only when they turn about the same axis.

## Exercises

::: exercise 1 · Warm-up
Multiply the matrices to find $XZ$ and $ZX$. Show that $XZ = -ZX$ and that $Y = iXZ$.

::: solution
$XZ = \left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right)\left(\begin{smallmatrix}1&0\\0&-1\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&-1\\1&0\end{smallmatrix}\right)$ and $ZX = \left(\begin{smallmatrix}1&0\\0&-1\end{smallmatrix}\right)\left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&1\\-1&0\end{smallmatrix}\right)$, so $XZ = -ZX$. Then $iXZ = \left(\begin{smallmatrix}0&-i\\i&0\end{smallmatrix}\right) = Y$.
:::
:::

::: exercise 2 · Warm-up
Check $HZH = X$ by multiplying matrices. Then use the picture of H as a swap of the $x$ and $z$ axes to predict $HYH$.

::: solution
$ZH = \frac{1}{\sqrt2}\left(\begin{smallmatrix}1&1\\-1&1\end{smallmatrix}\right)$, and $H(ZH) = \frac12\left(\begin{smallmatrix}1-1 & 1+1\\ 1+1 & 1-1\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right) = X$. H is a half turn about an axis perpendicular to $y$, so it reverses the $y$ axis. A half turn about $y$ seen through H becomes a half turn about $-y$, which is $-Y$: $HYH = -Y$.
:::
:::

::: exercise 3 · Core
Show that $T^2 = S$, $T^4 = Z$ and $T^8 = I$. Can any sequence of $T$ gates alone produce $H$? Why or why not?

::: solution
$T^k = \left(\begin{smallmatrix}1&0\\0&e^{ik\pi/4}\end{smallmatrix}\right)$, which is $S$ for $k = 2$, $Z$ for $k = 4$ and $I$ for $k = 8$. Every power of $T$ is a turn about $z$, and turns about $z$ never move the poles. H moves the north pole to $\ket{+}$ on the equator, so no sequence of $T$ gates can produce it.
:::
:::

::: exercise 4 · Core
Show that $H = i\,R_y(90°)R_z(180°)$, that is: first a half turn about $z$, then a quarter turn about $y$, times a phase. Check it on the sphere by following the $x$ and $z$ axes.

::: solution
$R_z(180°) = \left(\begin{smallmatrix}-i&0\\0&i\end{smallmatrix}\right)$ and $R_y(90°) = \frac{1}{\sqrt2}\left(\begin{smallmatrix}1&-1\\1&1\end{smallmatrix}\right)$. Their product is $\frac{1}{\sqrt2}\left(\begin{smallmatrix}-i&-i\\-i&i\end{smallmatrix}\right) = -iH$, so $i\,R_y(90°)R_z(180°) = H$. On the sphere: the half turn about $z$ sends $x$ to $-x$ and leaves $z$ alone; the quarter turn about $y$ sends $-x$ to $z$ and $z$ to $x$. Together $x$ goes to $z$ and $z$ to $x$, which is what H does.
:::
:::

::: exercise 5 · Core
Track the three axes through the sequence "first $S$, then $H$" (the matrix $HS$) to find its single turn. Compare with the example "first $H$, then $S$". Check both in the widget.

::: solution
$S$ sends $x \to y$, $y \to -x$, $z \to z$. Then $H$ sends $x \to z$, $y \to -y$, $z \to x$. Together: $x \to y \to -y$, $y \to -x \to -z$, $z \to z \to x$. So $x \to -y$, $y \to -z$, $z \to x$. The vector $(1, -1, 1)$ is left unchanged: $x - y + z \to -y + z + x$. The axes $x$, $-y$, $z$ make equal angles with it and are carried round in a cycle, so the gate is a third of a turn, 120°, about the axis $\pm\frac{1}{\sqrt3}(1, -1, 1)$; the widget shows which sign. "First $H$, then $S$" was 120° about $-\frac{1}{\sqrt3}(1, 1, 1)$: same angle, different axis.
:::
:::

::: exercise 6 · Challenge
For a unit vector $\vec n$, let $N = n_xX + n_yY + n_zZ$. Show that $N^2 = I$. Use it to prove that $R_{\vec n}(\alpha)R_{\vec n}(\beta) = R_{\vec n}(\alpha + \beta)$: two turns about the same axis add.

::: solution
$N^2 = \sum_{j} n_j^2\sigma_j^2 + \sum_{j < k} n_jn_k\left(\sigma_j\sigma_k + \sigma_k\sigma_j\right) = (n_x^2 + n_y^2 + n_z^2)I + 0 = I$, where $\sigma_j$ runs over $X, Y, Z$. Write $c_\alpha = \cos\frac{\alpha}{2}$ and $s_\alpha = \sin\frac{\alpha}{2}$. Then

$$ (c_\alpha I - is_\alpha N)(c_\beta I - is_\beta N) = (c_\alpha c_\beta - s_\alpha s_\beta)I - i(s_\alpha c_\beta + c_\alpha s_\beta)N, $$

using $N^2 = I$. The angle-sum formulas turn this into $\cos\frac{\alpha+\beta}{2}I - i\sin\frac{\alpha+\beta}{2}N = R_{\vec n}(\alpha + \beta)$.
:::
:::

::: exercise 7 · Challenge
Turn the sphere 90° about $x$, then 90° about $y$. Find where the axes $x$, $y$, $z$ end up, and from that the single axis and angle. Then do the two turns in the other order. Check both with $R_x(90°)$ and $R_y(90°)$ in the widget.

::: solution
A turn of 90° about $x$ sends $y \to z$ and $z \to -y$; 90° about $y$ sends $z \to x$ and $x \to -z$. In the order $x$ then $y$: $x \to x \to -z$, $y \to z \to x$, $z \to -y \to -y$. The vector $(1, 1, -1)$ is fixed, and the three axes $x$, $y$, $-z$ are carried around it in a cycle, so the result is a 120° turn about $\frac{1}{\sqrt3}(1, 1, -1)$. In the order $y$ then $x$: $x \to -z \to y$, $y \to y \to z$, $z \to x \to x$. Now $x \to y \to z \to x$: a 120° turn about $\frac{1}{\sqrt3}(1, 1, 1)$. Same two turns, different order, different result.
:::
:::
