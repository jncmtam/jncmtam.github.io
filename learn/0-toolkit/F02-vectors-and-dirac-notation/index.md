---
id: F02
title: Vectors and Dirac notation
slug: vectors-and-dirac-notation
headline: ["Two filters block the light.", "A third one lets it through."]
dek: "Cross two polarising filters and the light goes dark. Slide a third between them, tilted, and some of it comes back. The explanation is one arrow projected onto another, and Paul Dirac's bras and kets are the notation built for exactly that. This lesson is the reference for states as vectors: components, inner products, bases, projectors and the Born rule in its general form."
keywords: ["vector", "ket", "bra", "Dirac notation", "inner product", "norm", "normalisation", "orthogonal", "Born rule", "Malus", "polarising filter", "polarizer", "change of basis", "X basis", "Y basis", "outer product", "projector", "completeness relation", "Cauchy–Schwarz", "global phase", "BB84", "NumPy"]
level: L0
minutes: 50
date: 2026-12-08
before: "Lesson 0.1 for complex numbers, conjugates and $|z|^2 = zz^*$. Nothing else is assumed."
prereqs: [F01]
objectives:
  - Write a state as a column of amplitudes, and turn a ket into its bra by conjugating and transposing
  - Compute inner products and norms, and use them to normalise a state and test whether two states are perpendicular
  - Expand a state in any orthonormal basis and find the probability of each outcome with $P = |\langle e|\psi\rangle|^2$
  - Use outer products, projectors and the completeness relation $\sum_i |e_i\rangle\langle e_i| = I$
  - Read and write the Dirac notation used in papers and in code
posts: []
reading:
  - ref: dirac-1939
    where: "The paper"
    why: "Three pages that introduced bras and kets, with Dirac's reasons for splitting the bracket in two."
  - ref: nielsen-chuang
    where: "Section 2.1.1 to 2.1.4, Vector spaces, bases, inner products"
    why: "The linear algebra used in quantum computing, stated compactly in the same notation as this course."
  - ref: axler-ladr
    where: "Chapters 1 to 3 and 6, Vector spaces, linear maps, inner product spaces"
    why: "A free, careful textbook for readers who want proofs. Chapter 6 covers orthonormal bases and projections."
  - ref: 3b1b-linear
    where: "Chapters 1 to 3 and 9, Vectors, span, linear transformations, dot products"
    why: "Short animated chapters that build geometric intuition for vectors and projections. The pictures carry over to complex vectors with one change, the conjugate."
  - ref: dewolf-notes
    where: "Appendix A, Some useful linear algebra"
    why: "Ten compact pages covering vectors, inner products, unitaries, tensor products and Dirac notation, written for quantum computing."
  - ref: watrous-basics
    where: "Lesson 1, Single systems"
    why: "States as vectors and measurements in the standard basis, with careful notation and many small worked examples."
quiz:
  - q: "What is the bra $\\bra{\\psi}$ for $\\ket{\\psi} = \\frac{1}{\\sqrt2}\\begin{pmatrix}1\\\\ i\\end{pmatrix}$?"
    options: ["$\\frac{1}{\\sqrt2}\\begin{pmatrix}1 & i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}1\\\\ -i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}1 & -i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}-i & 1\\end{pmatrix}$"]
    answer: 2
    why: "A bra is the conjugate transpose of its ket: the column becomes a row and every entry is conjugated. Without the conjugate, $\\langle\\psi|\\psi\\rangle$ would come out as $\\frac{1 + i^2}{2} = 0$ instead of 1."
  - q: "A qubit is in $\\ket{+}$. You measure it in the standard basis $\\{\\ket{0}, \\ket{1}\\}$. What is the probability of 0?"
    options: ["$\\frac12$", "$\\frac{1}{\\sqrt2}$", "0", "1"]
    answer: 0
    why: "$P(0) = |\\langle 0|+\\rangle|^2 = \\left(\\frac{1}{\\sqrt2}\\right)^2 = \\frac12$. The overlap itself is $\\frac{1}{\\sqrt2}$; the probability is its squared size."
  - q: "Two states have $\\langle\\phi|\\psi\\rangle = 0$. What does that mean physically?"
    options: ["They are the same state with a different phase", "One of them is the zero vector", "They give the same probabilities in every measurement", "A suitable measurement tells them apart every time"]
    answer: 3
    why: "Perpendicular states can sit together in one orthonormal basis. Measuring in that basis, a system in $\\ket{\\psi}$ gives the $\\ket{\\phi}$ outcome with probability $|\\langle\\phi|\\psi\\rangle|^2 = 0$, so the two are never confused."
  - q: "For an orthonormal basis $\\{\\ket{e_i}\\}$, what is $\\sum_i \\ket{e_i}\\bra{e_i}$?"
    options: ["The number 1", "It depends on the basis", "The zero matrix", "The identity matrix"]
    answer: 3
    why: "Each term projects onto one basis direction, and together they rebuild any vector: $\\sum_i \\ket{e_i}\\langle e_i|\\psi\\rangle = \\ket{\\psi}$. So the sum is the identity for every orthonormal basis, which is what lets you insert it anywhere to change basis."
  - q: "Is $\\ket{0}$ the zero vector?"
    options: ["Yes, that is what the 0 means", "Only for a single qubit", "No, it is a unit vector; the zero vector is written 0", "Only after measurement"]
    answer: 2
    why: "The label inside a ket is a name. $\\ket{0}$ is the column $\\begin{pmatrix}1\\\\0\\end{pmatrix}$, of length 1. The zero vector, all components 0, is written without a ket and is never a state."
---

Take two sheets of polarising film, the kind in sunglasses and camera filters, and hold them up to a lamp. Turn one until the pair goes dark: the two filters are now crossed, one passing horizontal polarisation and the other vertical. Now slide a third sheet between them, tilted at 45°. Light comes back through all three. Adding a filter, which can only absorb light, has let more of it through.
{: .lead-in }

The light coming back is about an eighth of what fell on the first filter. Dim the lamp until it emits one photon at a time and the same fraction survives, photon by photon, and each photon either passes a filter or is absorbed by it. When Paul Dirac wrote *The Principles of Quantum Mechanics* in 1930, he used a photon meeting a polarising crystal to introduce the superposition of states. Nine years later he published a three-page note with a new notation for this kind of calculation, the bras and kets used in every quantum computing paper since.

This lesson explains the third filter with one operation, the projection of one arrow onto another, and builds the notation around it. Everything here applies to qubits directly: a photon's polarisation is one of the qubits listed in [Lesson 1.1](/learn/the-qubit/).

## A polarisation is an arrow

Describe a photon's polarisation by an angle $\theta$, measured from horizontal, and draw it as an arrow of length 1 at that angle. With $\ket{H}$ for horizontal and $\ket{V}$ for vertical,

$$ \ket{\theta} = \cos\theta\,\ket{H} + \sin\theta\,\ket{V}. $$

A filter at angle $\alpha$ passes the photon with probability $\cos^2(\theta - \alpha)$, and a photon that passes leaves polarised along $\alpha$. For ordinary light this is Malus's law, found by Étienne-Louis Malus in the early 1800s. The number $\cos(\theta - \alpha)$ is how far the arrow $\ket{\theta}$ reaches along the direction $\alpha$: the length of its shadow, or **projection**, on that direction. The probability is the squared length of the shadow.

Now the three filters. Of the light that hits the first, horizontal filter, half passes, all of it now horizontal. The 45° filter passes a fraction $\cos^2 45° = \frac12$ and leaves it at 45°. The vertical filter sees light at 45° from its own direction and passes another $\frac12$. In total, $\frac12 \cdot \frac12 \cdot \frac12 = \frac18$. Without the middle filter the last step is $\cos^2 90° = 0$. The middle filter helps because it re-points the photons: it throws away part of each arrow and leaves the rest pointing in a direction that has a shadow on vertical.

<figure class="wg-fig">
<div class="wg" data-widget="polarizers"><p class="wg-alt">Interactive three-filter experiment. Unpolarised light meets a horizontal filter, an optional middle filter at an adjustable angle, and a vertical filter. Above each filter an arrow shows the polarisation arriving and its projection onto the filter's direction. Readouts give the fraction of light after each filter, and a button sends 1000 photons one at a time and counts how many get through. With the middle filter out, nothing passes; with it at 45 degrees, one eighth passes.</p></div>
<figcaption><b>Try it.</b> Take the middle filter out: what reaches the end? Put it back at 45° and send 1000 photons. Then find the middle angle that lets the most light through, and the two angles at which the middle filter blocks everything again.</figcaption>
</figure>

## States are columns of complex numbers

A **vector** here means a column of numbers. A qubit's state has two entries, the amplitudes of [Lesson 1.1](/learn/the-qubit/):

$$ \ket{\psi} = \alpha\ket{0} + \beta\ket{1} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix}, \qquad \ket{0} = \begin{pmatrix}1\\0\end{pmatrix}, \quad \ket{1} = \begin{pmatrix}0\\1\end{pmatrix}. $$

For polarisation, $\ket{H}$ plays the part of $\ket{0}$ and $\ket{V}$ the part of $\ket{1}$. A system with $d$ distinguishable outcomes has a state with $d$ complex entries; the set of all such columns is written $\mathbb{C}^d$. Two qubits have four outcomes, 00, 01, 10 and 11, so their states live in $\mathbb{C}^4$, and $n$ qubits need $\mathbb{C}^{2^n}$. Lesson 0.4 shows how those longer columns are built.

Vectors can be added entry by entry and multiplied by a number, and the result is again a vector. A sum like $\alpha\ket{0} + \beta\ket{1}$ is called a **linear combination**, and in quantum mechanics a **superposition**. A set of vectors is a **basis** if every vector can be written as a linear combination of them in exactly one way. The vectors $\ket{0}$ and $\ket{1}$ form the **standard** or **computational basis** of a qubit.

::: pitfall The label is a name
$\ket{0}$ is a unit vector, the column with a 1 on top. It is not the zero vector, which has every entry 0, is written plainly as 0, and is never a physical state. Kets can carry any label: $\ket{H}$, $\ket{+}$, $\ket{\uparrow}$, $\ket{\text{dead}}$. The label only says which vector is meant.
:::

## Kets, bras and the inner product

To compare two arrows we need a number that measures how much they overlap. For real arrows in a plane this is the dot product, $\vec u \cdot \vec v = u_1v_1 + u_2v_2$, which equals the product of the lengths times the cosine of the angle between them. Complex entries need one change.

::: definition Bra
The **bra** $\bra{\psi}$ is the **conjugate transpose** of the ket $\ket{\psi}$: the column turned into a row, with every entry conjugated.

$$ \ket{\psi} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix} \quad\Longrightarrow\quad \bra{\psi} = \begin{pmatrix}\alpha^* & \beta^*\end{pmatrix}. $$
:::

::: definition Inner product
The **inner product** of $\ket{\phi}$ and $\ket{\psi}$ is the row $\bra{\phi}$ times the column $\ket{\psi}$:

$$ \langle\phi|\psi\rangle = \sum_i \phi_i^*\,\psi_i \;=\; \phi_1^*\psi_1 + \phi_2^*\psi_2 + \dots $$

Dirac's name for the pair is the **bracket**: a bra and a ket, $\langle\phi|$ and $|\psi\rangle$, joined into $\langle\phi|\psi\rangle$. The result is a single complex number.
:::

The conjugate is there so that a vector's overlap with itself is its squared length, a real number that is never negative:

$$ \langle\psi|\psi\rangle = |\alpha|^2 + |\beta|^2 \ge 0. $$

The **norm**, or length, is $\|\psi\| = \sqrt{\langle\psi|\psi\rangle}$. A state is **normalised** when its norm is 1, which for a qubit is the familiar $|\alpha|^2 + |\beta|^2 = 1$: the probabilities add to 1. Any nonzero vector can be normalised by dividing it by its norm.

The inner product has three rules, all following from the definition:

- **Swapping conjugates**: $\langle\psi|\phi\rangle = \langle\phi|\psi\rangle^*$.
- **Linear in the ket**: $\bra{\phi}\left(a\ket{u} + b\ket{v}\right) = a\langle\phi|u\rangle + b\langle\phi|v\rangle$.
- **Conjugate-linear in the bra**: the bra of $a\ket{u}$ is $a^*\bra{u}$, so numbers pulled out of the left side get conjugated.

::: aside A convention to watch
Physics, and this course, make the inner product conjugate-linear in the first slot. Many mathematics books conjugate the second slot instead and write $\langle u, v\rangle = \sum u_i v_i^*$. The two conventions give complex conjugate answers, and the same probabilities. When a formula from a maths text seems to have its conjugates on the wrong side, this is usually why.
:::

Two vectors are **orthogonal**, or perpendicular, when $\langle\phi|\psi\rangle = 0$. A few inner products worth knowing, using the six states of [Lesson 1.2](/learn/the-bloch-sphere/), $\ket{\pm} = \frac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right)$ and $\ket{\pm i} = \frac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right)$:

| | $\ket{0}$ | $\ket{1}$ | $\ket{+}$ | $\ket{-}$ | $\ket{+i}$ |
|---|---|---|---|---|---|
| $\bra{0}$ | 1 | 0 | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ |
| $\bra{+}$ | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ | 1 | 0 | $\frac{1 + i}{2}$ |
| $\bra{+i}$ | $\frac{1}{\sqrt2}$ | $\frac{-i}{\sqrt2}$ | $\frac{1 - i}{2}$ | $\frac{1 + i}{2}$ | 1 |

Notice that $\langle +i|1\rangle = \frac{-i}{\sqrt2}$ while $\langle 1|{+i}\rangle = \frac{i}{\sqrt2}$: swapping the order conjugates the answer.

::: result Cauchy–Schwarz inequality
For any two vectors, $|\langle\phi|\psi\rangle|^2 \le \langle\phi|\phi\rangle\,\langle\psi|\psi\rangle$, with equality only when one is a multiple of the other. For two normalised states, $0 \le |\langle\phi|\psi\rangle|^2 \le 1$.
:::

That last line is what lets the squared overlap of two states serve as a probability.

## The Born rule is a squared overlap

[Lesson 1.1](/learn/the-qubit/) stated the Born rule for one measurement: $\alpha\ket{0} + \beta\ket{1}$ gives 0 with probability $|\alpha|^2$. Notice that $\alpha = \langle 0|\psi\rangle$: the amplitude of an outcome is the overlap of the state with that outcome's vector. Written that way, the rule extends to every measurement.

::: result The Born rule, general form
A measurement in an orthonormal basis $\{\ket{e_1}, \dots, \ket{e_d}\}$ on a system in state $\ket{\psi}$ gives outcome $i$ with probability

$$ P(i) = |\langle e_i|\psi\rangle|^2, $$

and leaves the system in the state $\ket{e_i}$.
:::

The polarising filter is a measurement in the basis $\{\ket{\alpha}, \ket{\alpha + 90°}\}$ that absorbs the photon on the second outcome. Its rule, $\cos^2(\theta - \alpha)$, is $|\langle\alpha|\theta\rangle|^2$, since $\langle\alpha|\theta\rangle = \cos\alpha\cos\theta + \sin\alpha\sin\theta = \cos(\theta - \alpha)$.

## Orthonormal bases and how to change between them

::: definition Orthonormal basis
A basis $\{\ket{e_1}, \dots, \ket{e_d}\}$ is **orthonormal** if every vector in it has length 1 and every pair is perpendicular:

$$ \langle e_i|e_j\rangle = \delta_{ij} = \begin{cases} 1 & i = j \\ 0 & i \ne j. \end{cases} $$
:::

In an orthonormal basis, finding the components of a vector takes one inner product each. Write $\ket{\psi} = \sum_j c_j\ket{e_j}$ and take the inner product with $\ket{e_i}$: every term with $j \ne i$ vanishes and the one with $j = i$ gives $c_i$.

$$ c_i = \langle e_i|\psi\rangle, \qquad \ket{\psi} = \sum_i \langle e_i|\psi\rangle\,\ket{e_i}, \qquad \sum_i |c_i|^2 = \langle\psi|\psi\rangle. $$

The last formula says that the probabilities of the outcomes in any orthonormal basis add up to the squared length of the state: to 1, for a normalised state. Three bases of a qubit appear constantly:

| Basis | Vectors | Bloch axis | Expansion of $\ket{0}$ and $\ket{1}$ |
|---|---|---|---|
| $Z$ (standard) | $\ket{0}$, $\ket{1}$ | $z$ | |
| $X$ | $\ket{\pm} = \frac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right)$ | $x$ | $\ket{0} = \frac{\ket{+} + \ket{-}}{\sqrt2}$, $\ \ket{1} = \frac{\ket{+} - \ket{-}}{\sqrt2}$ |
| $Y$ | $\ket{\pm i} = \frac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right)$ | $y$ | $\ket{0} = \frac{\ket{+i} + \ket{-i}}{\sqrt2}$, $\ \ket{1} = \frac{-i\left(\ket{+i} - \ket{-i}\right)}{\sqrt2}$ |

::: example A state in two bases
Take $\ket{\psi} = \frac35\ket{0} + \frac45\ket{1}$. In the standard basis, $P(0) = \frac{9}{25}$ and $P(1) = \frac{16}{25}$. In the $X$ basis the components are

$$ \langle\pm|\psi\rangle = \frac{1}{\sqrt2}\left(\frac35 \pm \frac45\right), \qquad P(+) = \frac{(7/5)^2}{2} = \frac{49}{50}, \qquad P(-) = \frac{(1/5)^2}{2} = \frac{1}{50}. $$

The same state is a near coin toss in one basis and almost certain in the other. Which basis you measure in is a choice, and it decides what you learn.
:::

Quantum hardware measures natively in one basis, the standard one. To measure in another, a circuit first applies the gate that turns the wanted basis into the standard one, then measures. For the $X$ basis that gate is the Hadamard, the beam splitter of Lesson 1.1. Lesson 1.3 builds measurements in every basis this way.

Every qubit state has exactly one perpendicular partner, up to phase. For $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$,

$$ \ket{\psi^\perp} = -\beta^*\ket{0} + \alpha^*\ket{1}, \qquad \langle\psi|\psi^\perp\rangle = -\alpha^*\beta^* + \beta^*\alpha^* = 0. $$

On the Bloch sphere the partner is the opposite point. The pair $\{\ket{\psi}, \ket{\psi^\perp}\}$ is an orthonormal basis, so every qubit state belongs to a measurement that identifies it with certainty.

## Outer products and projectors

A bra times a ket, row times column, is a number. A ket times a bra, column times row, is a matrix.

::: definition Outer product
$$ \ket{a}\bra{b} = \begin{pmatrix}a_1\\ a_2\end{pmatrix}\begin{pmatrix}b_1^* & b_2^*\end{pmatrix} = \begin{pmatrix}a_1b_1^* & a_1b_2^*\\ a_2b_1^* & a_2b_2^*\end{pmatrix}. $$

It acts on a vector by $\left(\ket{a}\bra{b}\right)\ket{\psi} = \ket{a}\,\langle b|\psi\rangle$: measure the overlap with $\ket{b}$, and produce that multiple of $\ket{a}$.
:::

Examples: $\ket{0}\bra{0} = \begin{pmatrix}1&0\\0&0\end{pmatrix}$, $\ket{0}\bra{1} = \begin{pmatrix}0&1\\0&0\end{pmatrix}$, and $\ket{+}\bra{+} = \frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$. Lesson 0.3 writes every gate as a sum of terms like these.

When $\ket{a} = \ket{b} = \ket{e}$ is a unit vector, the outer product $P_e = \ket{e}\bra{e}$ is a **projector**. It keeps the part of a vector along $\ket{e}$ and discards the rest: $P_e\ket{\psi} = \langle e|\psi\rangle\ket{e}$, the shadow of the previous section. Projecting twice changes nothing more, so $P_e^2 = P_e$. A polarising filter is a projector followed by a renormalisation:

$$ \ket{\psi} \;\longrightarrow\; \frac{P_e\ket{\psi}}{\|P_e\ket{\psi}\|}, \qquad \text{with probability } \|P_e\ket{\psi}\|^2 = \langle\psi|P_e|\psi\rangle = |\langle e|\psi\rangle|^2. $$

::: result Completeness relation
For any orthonormal basis $\{\ket{e_i}\}$,

$$ \sum_i \ket{e_i}\bra{e_i} = I, $$

the identity matrix. Apply both sides to $\ket{\psi}$ and this is the expansion $\ket{\psi} = \sum_i \ket{e_i}\langle e_i|\psi\rangle$.
:::

The completeness relation is the most useful trick in Dirac notation: an identity can be inserted anywhere. Insert it inside an inner product and

$$ \langle\phi|\psi\rangle = \sum_i \langle\phi|e_i\rangle\langle e_i|\psi\rangle. $$

Read it with the rules for amplitudes from Lesson 1.1. The amplitude to go from $\ket{\psi}$ to $\ket{\phi}$ is a sum over intermediate states $\ket{e_i}$, each term a product of the amplitude to reach $\ket{e_i}$ and the amplitude to continue to $\ket{\phi}$. Multiply along a path, add over paths: the completeness relation is that rule in symbols.

## A state is a direction, and only up to phase

Multiplying a state by $e^{i\gamma}$ changes no inner product's size: $|\langle\phi|e^{i\gamma}\psi\rangle|^2 = |\langle\phi|\psi\rangle|^2$ for every $\ket{\phi}$. So, as in Lesson 1.1, $\ket{\psi}$ and $e^{i\gamma}\ket{\psi}$ are the same physical state. A physical state is a unit vector with its overall phase forgotten.

Counting real numbers: a vector in $\mathbb{C}^d$ has $2d$ of them. Normalisation removes one and the free phase removes another, leaving $2d - 2$. For a qubit, $d = 2$ gives the two angles of the Bloch sphere. For ten qubits, $d = 1024$ gives 2046, and the count doubles with every qubit added.

## Dirac notation at a glance, and in code

| Dirac | Meaning | NumPy |
|---|---|---|
| $\ket{\psi}$ | column vector of amplitudes | `psi = np.array([a, b])` |
| $\bra{\psi}$ | conjugate transpose, a row | `psi.conj()` |
| $\langle\phi\vert\psi\rangle$ | inner product, a complex number | `np.vdot(phi, psi)` |
| $\Vert\psi\Vert$ | length | `np.linalg.norm(psi)` |
| $\ket{a}\bra{b}$ | outer product, a matrix | `np.outer(a, b.conj())` |
| $\vert\langle e\vert\psi\rangle\vert^2$ | probability of outcome $e$ | `abs(np.vdot(e, psi))**2` |
| $\langle\phi\vert A\vert\psi\rangle$ | matrix element | `np.vdot(phi, A @ psi)` |

`np.vdot` conjugates its first argument, which matches the physics convention. The plain `np.dot` does not, and is a common source of wrong answers with complex states.

::: pitfall Forgetting the conjugate
Compute $\langle +i|+i\rangle$ without conjugating and you get $\frac{1 \cdot 1 + i \cdot i}{2} = 0$, which would make a state perpendicular to itself. With the conjugate it is $\frac{1 + (-i)(i)}{2} = 1$. Any time a state seems to have zero or negative length, check the bra.
:::

::: pitfall "Perpendicular states are 90° apart on the sphere"
On the Bloch sphere, $\ket{0}$ and $\ket{1}$ are at opposite poles, 180° apart, while as vectors they are at 90°. Every angle on the sphere is twice the angle between kets. The polarisation picture shows the same thing: horizontal and vertical are 90° apart as directions of light, and opposite on the sphere.
:::

::: pitfall Adding kets is different from adding probabilities
$\ket{0} + \ket{1}$ is a vector of length $\sqrt2$, not a state until it is divided by $\sqrt2$. And $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ and $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ are perpendicular, although both give 0 and 1 with equal chance in the standard basis. A superposition records amplitudes, signs included.
:::

::: lab Two bases and a spy
In 1984 Charles Bennett and Gilles Brassard proposed a way to share a secret key using single photons, the protocol now called BB84. The sender encodes each bit in one of two bases of polarisation, horizontal and vertical or the two diagonals, chosen at random. The two bases are related as the $Z$ and $X$ bases are: every state of one has squared overlap exactly $\frac12$ with both states of the other. An eavesdropper who measures in the wrong basis gets a random answer and, by the Born rule above, leaves the photon in a state of the wrong basis, which shows up later as errors. Lesson 7.1 works through the protocol and its security.

Every quantum computer applies the same idea to its own measurements. Superconducting, trapped-ion and neutral-atom machines all read out in one fixed basis, and reach any other by a rotation just before readout.
:::

## Summary

- A state is a column of complex amplitudes, a ket $\ket{\psi}$. Its bra $\bra{\psi}$ is the conjugate transpose.
- The inner product $\langle\phi|\psi\rangle = \sum_i \phi_i^*\psi_i$ measures overlap. $\langle\psi|\psi\rangle$ is the squared length, 1 for a state.
- Orthogonal means $\langle\phi|\psi\rangle = 0$; such states can be told apart with certainty.
- In an orthonormal basis the components are $c_i = \langle e_i|\psi\rangle$, and the Born rule says outcome $i$ has probability $|\langle e_i|\psi\rangle|^2$.
- The outer product $\ket{a}\bra{b}$ is a matrix. $\ket{e}\bra{e}$ projects onto $\ket{e}$, and $\sum_i\ket{e_i}\bra{e_i} = I$ for any orthonormal basis.
- A physical state is a direction: a unit vector with its global phase forgotten, described by $2d - 2$ real numbers.

## Quick reference

| Concept | Formula |
|---|---|
| Ket and bra | $\ket{\psi} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix}$, $\ \bra{\psi} = \begin{pmatrix}\alpha^* & \beta^*\end{pmatrix}$ |
| Inner product | $\langle\phi\vert\psi\rangle = \sum_i\phi_i^*\psi_i$, $\ \langle\psi\vert\phi\rangle = \langle\phi\vert\psi\rangle^*$ |
| Norm, normalised | $\Vert\psi\Vert = \sqrt{\langle\psi\vert\psi\rangle}$, $\ \langle\psi\vert\psi\rangle = 1$ |
| Orthonormal basis | $\langle e_i\vert e_j\rangle = \delta_{ij}$ |
| Components | $c_i = \langle e_i\vert\psi\rangle$ |
| Born rule | $P(i) = \vert\langle e_i\vert\psi\rangle\vert^2$, state becomes $\ket{e_i}$ |
| Outer product | $(\ket{a}\bra{b})\ket{\psi} = \ket{a}\langle b\vert\psi\rangle$ |
| Projector | $P = \ket{e}\bra{e}$, $\ P^2 = P$ |
| Completeness | $\sum_i\ket{e_i}\bra{e_i} = I$ |
| Cauchy–Schwarz | $\vert\langle\phi\vert\psi\rangle\vert^2 \le \langle\phi\vert\phi\rangle\langle\psi\vert\psi\rangle$ |
| Perpendicular partner | $\alpha\ket{0} + \beta\ket{1} \perp -\beta^*\ket{0} + \alpha^*\ket{1}$ |
| Polarisation | $\ket{\theta} = \cos\theta\ket{H} + \sin\theta\ket{V}$, $\ P = \cos^2(\theta - \alpha)$ |

## Exercises

::: exercise 1 · Warm-up
Compute $\langle +|-\rangle$, $\langle +|0\rangle$ and $\langle -i|+\rangle$.

::: solution
$\langle +|-\rangle = \frac12(1 \cdot 1 + 1 \cdot (-1)) = 0$. $\langle +|0\rangle = \frac{1}{\sqrt2}$. For the last, $\bra{-i} = \frac{1}{\sqrt2}\begin{pmatrix}1 & i\end{pmatrix}$, since conjugating $-i$ gives $i$, so $\langle -i|+\rangle = \frac12(1 + i)$, of squared size $\frac12$.
:::
:::

::: exercise 2 · Warm-up
Normalise $(1 + i)\ket{0} + \ket{1}$ and find the probability of measuring 1.

::: solution
The squared length is $|1 + i|^2 + 1 = 2 + 1 = 3$. The normalised state is $\frac{1}{\sqrt3}\left((1 + i)\ket{0} + \ket{1}\right)$, and $P(1) = \frac13$.
:::
:::

::: exercise 3 · Core
The middle filter of the three-filter experiment is set at 30° instead of 45°. What fraction of the light that reaches the first filter gets through all three? What angle lets the most through, and how much?

::: solution
The fraction is $\frac12 \cos^2 30° \cos^2 60° = \frac12 \cdot \frac34 \cdot \frac14 = \frac{3}{32} \approx 0.094$. In general it is $\frac12\cos^2\theta\sin^2\theta = \frac18\sin^2 2\theta$, largest at $\theta = 45°$ where it equals $\frac18$. It is zero at $0°$ and $90°$, when the middle filter lines up with one of the others.
:::
:::

::: exercise 4 · Core
Show that $\ket{\psi^\perp} = -\beta^*\ket{0} + \alpha^*\ket{1}$ is normalised whenever $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$ is. Find the partner of $\ket{\psi} = \frac35\ket{0} + \frac{4i}{5}\ket{1}$ and check that the two are perpendicular.

::: solution
$\langle\psi^\perp|\psi^\perp\rangle = |\beta|^2 + |\alpha|^2 = 1$. For the example, $\alpha = \frac35$ and $\beta = \frac{4i}{5}$, so $\ket{\psi^\perp} = \frac{4i}{5}\ket{0} + \frac35\ket{1}$. Then $\langle\psi^\perp|\psi\rangle = \left(\frac{4i}{5}\right)^*\frac35 + \frac35\cdot\frac{4i}{5} = -\frac{12i}{25} + \frac{12i}{25} = 0$.
:::
:::

::: exercise 5 · Core
Write the projector $P = \ket{+}\bra{+}$ as a matrix, check that $P^2 = P$, and use it to find the probability that $\ket{0}$ passes a "$\ket{+}$ filter" and the state it leaves in.

::: solution
$P = \frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$, and $P^2 = \frac14\begin{pmatrix}2&2\\2&2\end{pmatrix} = P$. $P\ket{0} = \frac12\begin{pmatrix}1\\1\end{pmatrix} = \frac{1}{\sqrt2}\ket{+}$. Its squared length, $\frac12$, is the probability of passing, and after normalising, the state is $\ket{+}$.
:::
:::

::: exercise 6 · Core
Use the completeness relation for the $X$ basis to compute $\langle 0|1\rangle$ as a sum over the intermediate states $\ket{+}$ and $\ket{-}$. Interpret each term as an amplitude for a path.

::: solution
$\langle 0|1\rangle = \langle 0|+\rangle\langle +|1\rangle + \langle 0|-\rangle\langle -|1\rangle = \frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2} + \frac{1}{\sqrt2}\cdot\left(-\frac{1}{\sqrt2}\right) = \frac12 - \frac12 = 0$. There are two ways from $\ket{1}$ to $\ket{0}$, through $\ket{+}$ and through $\ket{-}$, with amplitudes $+\frac12$ and $-\frac12$. They cancel, as the two paths to D1 cancelled in Lesson 1.1.
:::
:::

::: exercise 7 · Challenge
Horizontally polarised light passes through $N$ filters at angles $\frac{90°}{N}, \frac{2 \cdot 90°}{N}, \dots, 90°$. Show that the fraction emerging, polarised vertically, is $\cos^{2N}\frac{90°}{N}$. Evaluate it for $N = 1, 2, 10$ and 100. What happens as $N$ grows?

::: solution
Each filter sits $\frac{90°}{N}$ from the polarisation arriving at it, so each passes $\cos^2\frac{90°}{N}$ and re-points the light by that step. The product of $N$ such factors is $\cos^{2N}\frac{90°}{N}$. For $N = 1$ it is 0, for $N = 2$ it is $\frac14$, for $N = 10$ about 0.78 and for $N = 100$ about 0.976. As $N$ grows the fraction tends to 1: many small projections turn the polarisation through 90° with almost no loss, while one big projection blocks everything. Repeated measurement steering a state is related to the quantum Zeno effect.
:::
:::

::: exercise 8 · Challenge
For $\ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$, show that a measurement in the $Y$ basis gives $\ket{+i}$ with probability $\frac{1 + \sin\theta\sin\varphi}{2}$. Which coordinate of the Bloch vector does this measurement reveal?

::: solution
$\bra{+i} = \frac{1}{\sqrt2}\begin{pmatrix}1 & -i\end{pmatrix}$, so $\langle +i|\psi\rangle = \frac{1}{\sqrt2}\left(c - ie^{i\varphi}s\right)$ with $c = \cos\frac{\theta}{2}$ and $s = \sin\frac{\theta}{2}$. By the interference formula of Lesson 0.1 its squared size is $\frac12\left(c^2 + s^2 + 2cs\,\mathrm{Re}\left(-ie^{i\varphi}\right)\right) = \frac12\left(1 + 2cs\sin\varphi\right) = \frac{1 + \sin\theta\sin\varphi}{2}$. Since $P(+i) - P(-i) = \sin\theta\sin\varphi$, this measurement reads out the $y$ coordinate of the Bloch vector, as the $Z$ basis reads out $z$.
:::
:::
