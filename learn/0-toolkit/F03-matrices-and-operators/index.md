---
id: F03
title: "Matrices, unitary and Hermitian operators"
slug: matrices-and-operators
headline: ["Two turns of a book.", "Swap them and it lands differently."]
dek: "Give a book two quarter turns, then try again in the other order, and it ends up facing another way. Quantum gates behave the same because they are matrices, and Heisenberg met the same surprise in 1925. This lesson is the reference for the matrices of quantum computing: how they act and combine, the unitary ones that run a computation, the Hermitian ones that describe what you measure, and the eigenvalues that tie the two together."
keywords: ["matrix", "matrix multiplication", "commutator", "anticommute", "adjoint", "conjugate transpose", "unitary", "Hermitian", "observable", "eigenvalue", "eigenvector", "diagonalisation", "spectral theorem", "matrix exponential", "rotation gate", "Pauli matrices", "trace", "determinant", "projector", "square root of NOT", "Heisenberg", "virtual Z"]
level: L0
minutes: 60
date: 2026-12-08
before: "Lesson 0.2: kets, bras, inner products and outer products. Lesson 0.1 for complex numbers."
prereqs: [F02]
objectives:
  - Read a matrix as the list of where it sends each basis vector, and apply it to a state
  - Multiply matrices in the right order for a circuit, and find the inverse of a circuit
  - Test whether a matrix is unitary or Hermitian, and explain why gates must be unitary and observables Hermitian
  - Find eigenvalues and eigenvectors of a $2 \times 2$ matrix, write a matrix in its eigenbasis, and compute functions such as $e^{-i\theta X/2}$
  - Use the Pauli matrices, commutators, the trace and expectation values $\langle\psi|A|\psi\rangle$
posts: []
reading:
  - ref: nielsen-chuang
    where: "Sections 2.1.2 to 2.1.9, Linear operators to commutators; Section 4.2, Single qubit operations"
    why: "Every definition in this lesson in compact form, followed by the rotation operators and the decomposition of one-qubit gates."
  - ref: axler-ladr
    where: "Chapter 5, Eigenvalues; Chapter 7, Operators on inner product spaces"
    why: "Proofs of the spectral theorem and of the facts about self-adjoint (Hermitian) and unitary operators used here."
  - ref: 3b1b-linear
    where: "Chapters 3, 4 and 14, Linear transformations, Matrix multiplication as composition, Eigenvectors and eigenvalues"
    why: "Animations of what a matrix does to the plane, the picture behind the transform widget in this lesson."
  - ref: mit-1806
    where: "Lectures 21 to 25, Eigenvalues, diagonalisation, symmetric matrices"
    why: "Gilbert Strang's recorded MIT course, the most watched introduction to linear algebra. Complex and Hermitian matrices come in lecture 26."
  - ref: feynman-iii-8
    where: "Chapter 8, The Hamiltonian Matrix"
    why: "How a physical system's energy becomes a Hermitian matrix that generates its time evolution, worked out with two-state examples."
  - ref: born-jordan-1925
    where: "The paper"
    why: "The paper that recast Heisenberg's arrays as matrices and stated the commutation rule for position and momentum."
quiz:
  - q: "A circuit applies H, then S, to a qubit. Which matrix acts on the state?"
    options: ["$HS$", "$SH$", "$H + S$", "$(HS)^\\dagger$"]
    answer: 1
    why: "The first gate acts first, so it stands next to the ket: $S(H\\ket{\\psi}) = SH\\ket{\\psi}$. Circuits read left to right and products of matrices read right to left."
  - q: "Which of these gates is unitary but not Hermitian?"
    options: ["$X$", "$H$", "$S$", "$Z$"]
    answer: 2
    why: "$S = \\mathrm{diag}(1, i)$ has $S^\\dagger = \\mathrm{diag}(1, -i) \\ne S$, so it is not Hermitian, while $S^\\dagger S = I$. The Paulis and H are both Hermitian and unitary, because each is its own inverse."
  - q: "What is the expectation value $\\langle +|Z|+\\rangle$?"
    options: ["1", "$\\frac12$", "0", "$-1$"]
    answer: 2
    why: "$Z\\ket{+} = \\ket{-}$ and $\\langle +|-\\rangle = 0$. Measuring Z on $\\ket{+}$ gives +1 and −1 equally often, so the average is 0, the height of $\\ket{+}$ on the Bloch sphere."
  - q: "Where do the eigenvalues of a unitary matrix lie?"
    options: ["On the unit circle", "On the real line", "At 0 and 1 only", "Anywhere in the complex plane"]
    answer: 0
    why: "If $U\\ket{v} = \\lambda\\ket{v}$ then $\\|U\\ket{v}\\| = |\\lambda|\\,\\|v\\|$, and a unitary preserves length, so $|\\lambda| = 1$. Phase estimation, Lesson 2.4, reads out the angle of such an eigenvalue."
  - q: "How are $XZ$ and $ZX$ related?"
    options: ["They are equal", "$XZ = (ZX)^{-1}$ only up to a factor $i$", "$XZ = -ZX$", "$XZ = ZX + I$"]
    answer: 2
    why: "$XZ = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$ and $ZX = \\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix}$: they anticommute. On one qubit the difference is a global sign, but in error correction the sign is how errors are detected."
---

Hold a closed book flat in front of you, cover up. Give it a quarter turn about the vertical axis, then a quarter turn about the axis pointing straight ahead of you, and note where the spine ends up. Start again and do the same two turns in the other order. The spine ends up somewhere else. Turns in three dimensions do not commute: the order matters.
{: .lead-in }

In the summer of 1925 Werner Heisenberg, then 23, wrote a paper in which the position and momentum of an electron were no longer single numbers. They were arrays of numbers with a rule for multiplying them, and under that rule position times momentum differed from momentum times position. Max Born recognised the arrays as matrices. Before the year was out, Born and Pascual Jordan had rewritten the theory in matrix form, with the rule $qp - pq = i\hbar$ for position $q$ and momentum $p$.

Quantum gates are matrices too, and [Lesson 1.2](/learn/the-bloch-sphere/) showed that every one-qubit gate turns the Bloch sphere. The book is a fair model: the gates $H$ and $S$ are two turns about different axes, and $H$ then $S$ leaves a qubit somewhere different from $S$ then $H$. This lesson collects what you need to know about matrices to read and reason about any quantum circuit.

## A matrix is a list of where each basis vector goes

A gate takes a state to a state, and quantum mechanics says it does so **linearly**: if a gate sends $\ket{u}$ to $\ket{u'}$ and $\ket{v}$ to $\ket{v'}$, it sends $a\ket{u} + b\ket{v}$ to $a\ket{u'} + b\ket{v'}$. The gate acts on each part of a superposition separately, and the results are added with the same amplitudes. This is the superposition principle, and it is why a gate is completely described by what it does to the basis vectors.

::: definition Matrix of a linear map
The matrix $A$ of a linear map has, as its column $j$, the image of basis vector $\ket{j}$. Applying $A$ to a vector takes the combination of columns with the vector's components as weights:

$$ A\begin{pmatrix}\alpha\\ \beta\end{pmatrix} = \alpha\,(\text{column } 0) + \beta\,(\text{column } 1), \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}\begin{pmatrix}\alpha\\ \beta\end{pmatrix} = \begin{pmatrix}a\alpha + b\beta\\ c\alpha + d\beta\end{pmatrix}. $$
:::

Read the NOT gate this way. $X$ sends $\ket{0}$ to $\ket{1}$ and $\ket{1}$ to $\ket{0}$, so its columns are $\ket{1}$ and $\ket{0}$:

$$ X = \begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}, \qquad X\left(\alpha\ket{0} + \beta\ket{1}\right) = \beta\ket{0} + \alpha\ket{1}. $$

The Hadamard gate sends $\ket{0}$ to $\ket{+}$ and $\ket{1}$ to $\ket{-}$, so its columns are those two states:

$$ H = \frac{1}{\sqrt2}\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix}. $$

In Dirac notation the entry in row $i$ and column $j$ is the **matrix element** $A_{ij} = \langle i|A|j\rangle$, the amplitude that $A$ carries $\ket{j}$ into $\ket{i}$. The whole matrix is a sum of outer products from [Lesson 0.2](/learn/vectors-and-dirac-notation/):

$$ A = \sum_{i,j} A_{ij}\ket{i}\bra{j}, \qquad X = \ket{0}\bra{1} + \ket{1}\bra{0}, \qquad Z = \ket{0}\bra{0} - \ket{1}\bra{1}, \qquad H = \ket{+}\bra{0} + \ket{-}\bra{1}. $$

The last form says in words what each gate does: $H$ takes $\ket{0}$ to $\ket{+}$ and $\ket{1}$ to $\ket{-}$.

<figure class="wg-fig">
<div class="wg" data-widget="transform-2d"><p class="wg-alt">Interactive picture of a 2 by 2 real matrix acting on the plane. The unit circle and the two basis arrows are drawn before and after the matrix acts, and lines mark any directions the matrix only stretches, its eigenvectors, with their eigenvalues. Preset buttons choose X, Z, H, a rotation, a stretch along the diagonal and a shear; sliders edit the four entries. Readouts say whether the matrix is unitary (the circle stays a circle) and whether it is Hermitian (symmetric), and give its trace and determinant.</p></div>
<figcaption><b>Try it.</b> Pick X, then Z, then H: the circle stays a circle and each has two eigenvector lines, with eigenvalues +1 and −1. Pick the rotation and drag its angle: the circle stays put but every real eigenvector disappears. Then pick the stretch and the shear. Which presets keep the circle a circle, and which keep their eigenvector lines at right angles?</figcaption>
</figure>

The widget shows real matrices acting on real vectors, which you can draw. Complex matrices act the same way on complex vectors; they just cannot be drawn in a flat plane.

## Products apply gates, right to left

Applying $B$ and then $A$ gives $A(B\ket{\psi})$. The single matrix that does both is the product $AB$, whose entries are

$$ (AB)_{ik} = \sum_j A_{ij}B_{jk}: \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}\begin{pmatrix}e & f\\ g & h\end{pmatrix} = \begin{pmatrix}ae + bg & af + bh\\ ce + dg & cf + dh\end{pmatrix}. $$

Each entry is a sum over the intermediate basis state $j$ of "amplitude to go from $k$ to $j$, times amplitude to go from $j$ to $i$". Matrix multiplication is the rule for amplitudes from [Lesson 1.1](/learn/the-qubit/) again: multiply along each path and add over the paths.

::: result Order of a circuit
A circuit that applies $U_1$, then $U_2$, then $U_3$ performs the matrix $U_3U_2U_1$. Circuits are drawn left to right; products are written right to left, with the first gate next to the ket.
:::

For example, the circuit $H$, then $Z$, then $H$ is the matrix $HZH$, and multiplying out shows $HZH = X$. Likewise $HXH = Z$. The Hadamard swaps the roles of $X$ and $Z$, which is why it turns a measurement in one basis into a measurement in the other.

Order matters because matrix products generally do not commute. The **commutator** $[A, B] = AB - BA$ measures the failure; when it is zero, the two matrices **commute**. The **anticommutator** is $\{A, B\} = AB + BA$. Two examples:

- $HS\ket{0} = H\ket{0} = \ket{+}$, while $SH\ket{0} = S\ket{+} = \ket{+i}$. These are different states, a quarter turn apart around the equator of the Bloch sphere: the book again.
- $XZ = \begin{pmatrix}0&-1\\1&0\end{pmatrix}$ and $ZX = \begin{pmatrix}0&1\\-1&0\end{pmatrix}$, so $XZ = -ZX$. The two **anticommute**. On a lone qubit the difference is a global sign, which no measurement sees. When the same gates are controlled by another qubit, or act on encoded data, the sign becomes a relative phase and decides outcomes. Error-correcting codes detect errors through exactly this sign, in Lesson 4.4.

## Identity, inverse and adjoint

The **identity** $I$ leaves every vector alone. The **inverse** $A^{-1}$, when it exists, undoes $A$: $A^{-1}A = AA^{-1} = I$.

::: definition Adjoint
The **adjoint** (or Hermitian conjugate, or "dagger") of $A$ is its conjugate transpose:

$$ A^\dagger = \left(A^*\right)^T, \qquad \left(A^\dagger\right)_{ij} = A_{ji}^*, \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}^\dagger = \begin{pmatrix}a^* & c^*\\ b^* & d^*\end{pmatrix}. $$
:::

A bra is the adjoint of its ket, $\bra{\psi} = \ket{\psi}^\dagger$, and the same rules hold for both:

$$ (AB)^\dagger = B^\dagger A^\dagger, \qquad \left(A\ket{\psi}\right)^\dagger = \bra{\psi}A^\dagger, \qquad \langle\phi|A|\psi\rangle^* = \langle\psi|A^\dagger|\phi\rangle, \qquad \left(\ket{a}\bra{b}\right)^\dagger = \ket{b}\bra{a}. $$

The first rule reverses the order, like taking off socks and shoes: the last thing put on comes off first.

## Unitary matrices keep lengths, and every gate is one

A state must stay normalised after a gate, whatever state goes in: the probabilities of the outcomes must still add to 1. A gate must therefore preserve the length of every vector. A matrix that preserves every length also preserves every inner product, since inner products can be rebuilt from lengths of sums, and that condition has a compact form.

::: definition Unitary matrix
A square matrix $U$ is **unitary** if

$$ U^\dagger U = I, $$

which means $U^{-1} = U^\dagger$. The following say the same thing in other words:

- $U$ preserves inner products: $\langle U\phi|U\psi\rangle = \langle\phi|U^\dagger U|\psi\rangle = \langle\phi|\psi\rangle$;
- $U$ preserves the length of every vector;
- the columns of $U$ form an orthonormal basis, and so do its rows.
:::

Every quantum gate is unitary, and every unitary is a possible gate. Three consequences run through the course.

- **Every gate can be undone.** Apply $U^\dagger$. A circuit $U_3U_2U_1$ is undone by $U_1^\dagger U_2^\dagger U_3^\dagger$: run it backwards with each gate replaced by its adjoint. Reversibility is the theme of Lesson 0.6.
- **Products of unitaries are unitary**, so a whole circuit is one big unitary.
- **Perpendicular states stay perpendicular.** States a measurement could tell apart before the gate can still be told apart after it. A gate cannot merge two distinguishable states into one, which is the root of the no-cloning theorem, Lesson 1.7.

To check a matrix, test its columns. For $H$, the columns $\frac{1}{\sqrt2}(1, 1)$ and $\frac{1}{\sqrt2}(1, -1)$ each have length 1 and their inner product is $\frac12(1 - 1) = 0$, so $H$ is unitary. For $S = \begin{pmatrix}1&0\\0&i\end{pmatrix}$, $S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$ and $S^\dagger S = I$. Multiplying a unitary by a global phase $e^{i\gamma}$ gives another unitary that acts identically on every physical state, so gates are usually quoted "up to a global phase".

::: example A matrix that is not a gate
The shear $A = \begin{pmatrix}1&1\\0&1\end{pmatrix}$ sends $\ket{1}$ to $\ket{0} + \ket{1}$, of length $\sqrt2$. If it were a gate, a qubit prepared in $\ket{1}$ would afterwards give outcomes with total probability 2. Its columns $(1, 0)$ and $(1, 1)$ are not perpendicular, which is the quick test. In the widget, the shear turns the circle into a tilted ellipse.
:::

## Eigenvectors: directions a matrix only stretches

Most vectors are turned by a matrix. A few are only stretched, or flipped, or multiplied by a phase.

::: definition Eigenvector and eigenvalue
A nonzero vector $\ket{v}$ is an **eigenvector** of $A$ with **eigenvalue** $\lambda$ if

$$ A\ket{v} = \lambda\ket{v}. $$
:::

For a qubit, an eigenvector of a gate is a state the gate leaves physically unchanged, multiplying it only by the number $\lambda$. On the Bloch sphere, the eigenvectors of a turn are the two points on its axis. Some eigenvectors to know:

| Matrix | Eigenvalue $+1$ | Eigenvalue $-1$ |
|---|---|---|
| $Z$ | $\ket{0}$ | $\ket{1}$ |
| $X$ | $\ket{+}$ | $\ket{-}$ |
| $Y$ | $\ket{+i}$ | $\ket{-i}$ |
| $H$ | $\cos\frac{\pi}{8}\ket{0} + \sin\frac{\pi}{8}\ket{1}$ | $-\sin\frac{\pi}{8}\ket{0} + \cos\frac{\pi}{8}\ket{1}$ |

To find eigenvalues, ask when $(A - \lambda I)\ket{v} = 0$ has a nonzero solution: when $A - \lambda I$ squashes some direction to nothing, which happens exactly when its determinant is zero. For a $2 \times 2$ matrix this is a quadratic.

::: result Eigenvalues of a 2 × 2 matrix
$$ \det(A - \lambda I) = \lambda^2 - (\operatorname{tr}A)\,\lambda + \det A = 0, $$

where $\operatorname{tr}A = a + d$ and $\det A = ad - bc$ for $A = \begin{pmatrix}a&b\\c&d\end{pmatrix}$. The two roots add to the trace and multiply to the determinant. For each root, solve $(A - \lambda I)\ket{v} = 0$ for $\ket{v}$.
:::

::: example A worked case
$A = \begin{pmatrix}2&1\\1&2\end{pmatrix}$ has trace 4 and determinant 3, so $\lambda^2 - 4\lambda + 3 = 0$ and $\lambda = 3$ or 1. For $\lambda = 3$, $(A - 3I)\ket{v} = 0$ gives $-v_1 + v_2 = 0$, so $\ket{v} \propto \ket{+}$. For $\lambda = 1$ it gives $v_1 + v_2 = 0$, so $\ket{v} \propto \ket{-}$. In the widget this is the "stretch" preset: it triples the diagonal direction and leaves the other alone.
:::

For a unitary, every eigenvalue has size 1, because $\|U\ket{v}\| = |\lambda|\,\|v\|$ must equal $\|v\|$. So unitary eigenvalues are phases, $\lambda = e^{i\phi}$. Finding that phase is the task of phase estimation, Lesson 2.4, and Shor's algorithm, Lesson 2.5, is phase estimation applied to the unitary "multiply by $a$ modulo $N$".

## Hermitian matrices describe what you measure

::: definition Hermitian matrix
A square matrix $A$ is **Hermitian** (or self-adjoint) if $A^\dagger = A$: its diagonal entries are real, and each entry below the diagonal is the conjugate of its mirror image above.
:::

Hermitian matrices have two properties that make them the right description of measurable quantities.

- **Their eigenvalues are real.** If $A\ket{v} = \lambda\ket{v}$, then $\langle v|A|v\rangle = \lambda\langle v|v\rangle$. But $\langle v|A|v\rangle^* = \langle v|A^\dagger|v\rangle = \langle v|A|v\rangle$, so it is real, and so is $\lambda$.
- **Eigenvectors with different eigenvalues are perpendicular.** So a Hermitian matrix comes with an orthonormal basis of eigenvectors, which is a measurement.

::: definition Observable
An **observable** is a Hermitian matrix $A = \sum_i \lambda_i\ket{e_i}\bra{e_i}$. Measuring it means measuring in its eigenbasis; outcome $i$, which occurs with probability $|\langle e_i|\psi\rangle|^2$, is reported as the value $\lambda_i$. The average value over many runs is the **expectation value**

$$ \langle A\rangle = \langle\psi|A|\psi\rangle = \sum_i \lambda_i\,|\langle e_i|\psi\rangle|^2. $$
:::

The Pauli matrices are the observables of one qubit. Measuring $Z$ is the standard measurement with outcomes reported as $+1$ for 0 and $-1$ for 1, and

$$ \langle Z\rangle = P(0) - P(1) = z, \qquad \langle X\rangle = x, \qquad \langle Y\rangle = y, $$

the three coordinates of the Bloch vector of [Lesson 1.2](/learn/the-bloch-sphere/). For $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$, $\langle X\rangle = 2\,\mathrm{Re}(\alpha^*\beta)$ and $\langle Y\rangle = 2\,\mathrm{Im}(\alpha^*\beta)$. The energy of a system is an observable called its **Hamiltonian**, and Lesson 0.5 shows how expectation values are estimated from finitely many runs.

Some matrices are both unitary and Hermitian: $X$, $Y$, $Z$ and $H$. Each squares to the identity, so it is its own inverse, and its eigenvalues can only be $+1$ and $-1$. Others are one without the other. $S$ and $T$ are unitary and not Hermitian. A typical Hamiltonian is Hermitian and not unitary.

## The spectral theorem: every observable is diagonal somewhere

::: result Spectral theorem
If $A$ is Hermitian, or unitary, or more generally **normal** ($AA^\dagger = A^\dagger A$), it has an orthonormal basis of eigenvectors $\ket{e_i}$, and

$$ A = \sum_i \lambda_i\,\ket{e_i}\bra{e_i}. $$

Equivalently $A = VDV^\dagger$, where $D$ is diagonal with the eigenvalues and the columns of the unitary $V$ are the eigenvectors.
:::

In its own eigenbasis, such a matrix just multiplies each component by a number. That makes it easy to apply any function to it:

$$ f(A) = \sum_i f(\lambda_i)\,\ket{e_i}\bra{e_i}. $$

::: example The square root of NOT
$X = \ket{+}\bra{+} - \ket{-}\bra{-}$. Take square roots of the eigenvalues, choosing $\sqrt{-1} = i$:

$$ \sqrt{X} = \ket{+}\bra{+} + i\,\ket{-}\bra{-} = \frac12\begin{pmatrix}1 + i & 1 - i\\ 1 - i & 1 + i\end{pmatrix}. $$

Applying it twice gives $X$. No classical gate on one bit does this: there is no operation on a bit that, done twice, flips it. The random circuits of Google's 2019 experiment used $\sqrt{X}$, with two similar gates, as their one-qubit steps.
:::

## Exponentials turn Hermitian matrices into gates

The most important function is the exponential. If $H$ is Hermitian with real eigenvalues $E_i$, then

$$ U = e^{-iHt} = \sum_i e^{-iE_it}\,\ket{e_i}\bra{e_i} $$

is unitary, because each $e^{-iE_it}$ is a phase. This is how physics produces gates. A system whose energy is described by the Hamiltonian $H$ evolves for time $t$ by the unitary $e^{-iHt}$, in units where $\hbar = 1$: each energy level turns its amplitude at a rate set by its energy, as in the clock section of [Lesson 0.1](/learn/complex-numbers-and-phase/). Every gate on real hardware is a pulse that switches on a Hamiltonian for a chosen time.

For a matrix that squares to the identity, such as a Pauli, the exponential has a closed form. With eigenvalues $\pm 1$, the two eigenspaces pick up $e^{-i\theta/2}$ and $e^{i\theta/2}$, and adding the two projectors back together gives

::: result Rotation gates
If $P^2 = I$ (for example $P = X$, $Y$, $Z$ or any $n_xX + n_yY + n_zZ$ with $n_x^2 + n_y^2 + n_z^2 = 1$), then

$$ e^{-i\theta P/2} = \cos\frac{\theta}{2}\,I - i\sin\frac{\theta}{2}\,P. $$

These are the rotations of Lesson 1.2: $R_x(\theta)$, $R_y(\theta)$ and $R_z(\theta) = \begin{pmatrix}e^{-i\theta/2} & 0\\ 0 & e^{i\theta/2}\end{pmatrix}$. At $\theta = 2\pi$ each equals $-I$, the sign the neutrons showed.
:::

At $\theta = \pi$ the formula gives $R_x(\pi) = -iX$: the NOT gate, up to a global phase. That is the "$\pi$ pulse" of hardware papers.

::: pitfall Exponents of matrices do not simply add
For numbers $e^{a + b} = e^ae^b$. For matrices this holds only when $A$ and $B$ commute. In general $e^{A + B} \ne e^Ae^B$, which is why simulating a Hamiltonian made of non-commuting parts needs many small alternating steps, the Trotter method of Lesson 2.8.
:::

## The Pauli matrices

$$ I = \begin{pmatrix}1&0\\0&1\end{pmatrix}, \quad X = \begin{pmatrix}0&1\\1&0\end{pmatrix}, \quad Y = \begin{pmatrix}0&-i\\i&0\end{pmatrix}, \quad Z = \begin{pmatrix}1&0\\0&-1\end{pmatrix}. $$

They are worth knowing by heart, because much of quantum computing is written in them: noise models, error-correcting codes, Hamiltonians for chemistry and the measurements of every variational algorithm.

- Each is Hermitian, unitary, traceless, with eigenvalues $\pm 1$, and squares to $I$.
- They multiply cyclically: $XY = iZ$, $YZ = iX$, $ZX = iY$, and reversing the order flips the sign: $YX = -iZ$.
- Any two different ones anticommute: $XY = -YX$, so $[X, Y] = 2iZ$ and its cyclic versions.
- Together with $I$ they form a basis: every $2 \times 2$ matrix is $A = a_0I + a_xX + a_yY + a_zZ$ with $a_k = \frac12\operatorname{tr}(\sigma_kA)$, and $A$ is Hermitian exactly when all four coefficients are real.

The last point gives a one-line formula for any one-qubit observable: $a_0I + \vec a\cdot\vec\sigma$ has eigenvalues $a_0 \pm |\vec a|$. Lesson 3.1 uses the same decomposition to write any one-qubit state as $\frac12\left(I + xX + yY + zZ\right)$.

## Trace and determinant

The **trace** of a square matrix is the sum of its diagonal entries, $\operatorname{tr}A = \sum_i A_{ii}$. It equals the sum of the eigenvalues, and it does not care about cyclic reordering:

$$ \operatorname{tr}(AB) = \operatorname{tr}(BA), \qquad \operatorname{tr}\left(\ket{a}\bra{b}\right) = \langle b|a\rangle, \qquad \langle\psi|A|\psi\rangle = \operatorname{tr}\left(A\,\ket{\psi}\bra{\psi}\right). $$

The last identity looks like a curiosity. It is the doorway to density matrices, Lesson 3.1, where the outer product $\ket{\psi}\bra{\psi}$ replaces the ket as the description of a state.

The **determinant** is the product of the eigenvalues, the factor by which the matrix scales areas (in the widget, the area of the ellipse divided by the area of the circle). It is multiplicative, $\det(AB) = \det A\det B$, and zero exactly when the matrix squashes some direction to nothing and so has no inverse. A unitary has $|\det U| = 1$. Dividing a $2 \times 2$ unitary by a square root of its determinant gives one with determinant exactly 1; the set of those is called $SU(2)$, and differs from the full set of one-qubit gates only by global phases.

## Projectors and the measurement that cannot be undone

A **projector** is a Hermitian matrix with $P^2 = P$, such as $\ket{0}\bra{0}$ or $\ket{+}\bra{+}$. Its eigenvalues are 0 and 1. A measurement in a basis is a set of projectors $P_i = \ket{e_i}\bra{e_i}$ that add to $I$; outcome $i$ has probability $\langle\psi|P_i|\psi\rangle$ and leaves the state $P_i\ket{\psi}$, renormalised.

A projector other than $I$ is not unitary: it throws away the part of the state perpendicular to it, and nothing can recover that part. This is the formal difference between a gate and a measurement. Gates are unitary and reversible; measurement is neither. Lesson 3.8 extends measurements beyond projectors.

## Gates as matrices: a reference table

| Gate | Matrix | Unitary | Hermitian | Eigenvalues | On the Bloch sphere |
|---|---|---|---|---|---|
| $X$ | $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ | yes | yes | $\pm 1$ | half turn about $x$ |
| $Y$ | $\begin{pmatrix}0&-i\\i&0\end{pmatrix}$ | yes | yes | $\pm 1$ | half turn about $y$ |
| $Z$ | $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ | yes | yes | $\pm 1$ | half turn about $z$ |
| $H$ | $\frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ | yes | yes | $\pm 1$ | half turn about $\frac{x + z}{\sqrt2}$ |
| $S$ | $\begin{pmatrix}1&0\\0&i\end{pmatrix}$ | yes | no | $1, i$ | quarter turn about $z$ |
| $T$ | $\begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}$ | yes | no | $1, e^{i\pi/4}$ | eighth turn about $z$ |
| $R_z(\theta)$ | $\begin{pmatrix}e^{-i\theta/2}&0\\0&e^{i\theta/2}\end{pmatrix}$ | yes | no | $e^{\mp i\theta/2}$ | turn by $\theta$ about $z$ |
| $\sqrt{X}$ | $\frac12\begin{pmatrix}1+i&1-i\\1-i&1+i\end{pmatrix}$ | yes | no | $1, i$ | quarter turn about $x$ |
| $\ket{0}\bra{0}$ | $\begin{pmatrix}1&0\\0&0\end{pmatrix}$ | no | yes | $1, 0$ | a projector, not a gate |

::: pitfall Reading a circuit in the wrong direction
The circuit "$A$, then $B$" is the matrix $BA$. Writing $AB$ gives the right answer only when the two commute. When a calculation by hand disagrees with a simulator, check the order first.
:::

::: pitfall "Hermitian means the entries are what you measure"
The possible results of measuring an observable are its eigenvalues, and the entries of the matrix are something else. $X$ has zeros on its diagonal, yet measuring it gives $+1$ or $-1$, never 0.
:::

::: pitfall "Unitary means a real rotation"
Unitaries are complex in general. $S$ has no real version that does the same job, and among real matrices, the unitary ones (rotations and reflections) form a small part. On the Bloch sphere every one-qubit unitary is a rotation, but the matrix doing it is complex.
:::

::: lab Gates are Hamiltonians switched on for a while
On a superconducting chip, a gate is a microwave pulse a few tens of nanoseconds long. While it is on, the qubit's Hamiltonian includes a term proportional to $X$ or $Y$, and the qubit evolves by $e^{-iHt}$: it turns about an axis on the equator of the Bloch sphere through an angle set by the pulse's strength times its duration. A pulse tuned to turn it by $\pi$ is the NOT gate. Trapped ions and neutral atoms do the same with laser pulses.

Turns about $z$ are cheaper still. Because a $Z$ rotation only shifts the relative phase, the control system can apply it by shifting the phase of every later pulse, with no pulse at all. David McKay and colleagues at IBM described this "virtual Z" gate in 2017, and it is why $S$ and $T$ often cost nothing on such machines before error correction. After error correction the accounting reverses, and $T$ becomes the most expensive gate, Lesson 4.11.
:::

## Summary

- Gates are linear, so a gate is its matrix: column $j$ is the image of $\ket{j}$, and $A_{ij} = \langle i|A|j\rangle$.
- A circuit applying $U_1$ then $U_2$ is the matrix $U_2U_1$. Matrices do not commute in general; $[A, B] = AB - BA$.
- The adjoint $A^\dagger$ is the conjugate transpose, and $(AB)^\dagger = B^\dagger A^\dagger$.
- Gates are unitary, $U^\dagger U = I$: they preserve inner products and can always be undone with $U^\dagger$.
- Observables are Hermitian, $A^\dagger = A$: real eigenvalues, perpendicular eigenvectors, expectation value $\langle\psi|A|\psi\rangle$.
- Normal matrices are diagonal in an orthonormal eigenbasis, $A = \sum_i\lambda_i\ket{e_i}\bra{e_i}$, and $f(A) = \sum_i f(\lambda_i)\ket{e_i}\bra{e_i}$.
- $e^{-iHt}$ is unitary when $H$ is Hermitian. For $P^2 = I$, $e^{-i\theta P/2} = \cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}P$.

## Quick reference

| Concept | Formula |
|---|---|
| Matrix element | $A_{ij} = \langle i\vert A\vert j\rangle$, $\ A = \sum_{ij}A_{ij}\ket{i}\bra{j}$ |
| Product | $(AB)_{ik} = \sum_j A_{ij}B_{jk}$; circuit $U_1, U_2, U_3$ is $U_3U_2U_1$ |
| Adjoint | $(A^\dagger)_{ij} = A_{ji}^*$, $\ (AB)^\dagger = B^\dagger A^\dagger$ |
| Unitary | $U^\dagger U = I$; columns orthonormal; $\vert\lambda\vert = 1$ |
| Hermitian | $A^\dagger = A$; real eigenvalues; orthonormal eigenvectors |
| Eigenvalues ($2\times2$) | $\lambda^2 - (\operatorname{tr}A)\lambda + \det A = 0$ |
| Spectral form | $A = \sum_i\lambda_i\ket{e_i}\bra{e_i}$, $\ f(A) = \sum_i f(\lambda_i)\ket{e_i}\bra{e_i}$ |
| Expectation | $\langle A\rangle = \langle\psi\vert A\vert\psi\rangle = \operatorname{tr}(A\ket{\psi}\bra{\psi})$ |
| Evolution | $U = e^{-iHt}$ ($\hbar = 1$) |
| Rotation | $e^{-i\theta P/2} = \cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}P$ if $P^2 = I$ |
| Paulis | $XY = iZ$, $YZ = iX$, $ZX = iY$; distinct Paulis anticommute |
| Pauli expansion | $A = \frac12\sum_{k}\operatorname{tr}(\sigma_kA)\,\sigma_k$, $\ \sigma_k \in \{I, X, Y, Z\}$ |
| Trace, determinant | $\operatorname{tr}A = \sum\lambda_i$, $\ \det A = \prod\lambda_i$, $\ \operatorname{tr}(AB) = \operatorname{tr}(BA)$ |
| Commutator | $[A, B] = AB - BA$, $\ \{A, B\} = AB + BA$ |

## Exercises

::: exercise 1 · Warm-up
Multiply out $HZH$ and $HXH$. What does each equal?

::: solution
$ZH = \frac{1}{\sqrt2}\begin{pmatrix}1&1\\-1&1\end{pmatrix}$, and $H(ZH) = \frac12\begin{pmatrix}0&2\\2&0\end{pmatrix} = X$. In the same way $HXH = Z$. Conjugating by $H$ swaps $X$ and $Z$, the algebraic form of "H swaps the $x$ and $z$ axes of the Bloch sphere".
:::
:::

::: exercise 2 · Warm-up
Show that $S$ is unitary and that $S^2 = Z$. What is $S^\dagger$, and what does it do on the Bloch sphere?

::: solution
$S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$ and $S^\dagger S = \begin{pmatrix}1&0\\0&-i\cdot i\end{pmatrix} = I$. $S^2 = \begin{pmatrix}1&0\\0&i^2\end{pmatrix} = Z$. $S^\dagger$ turns the sphere a quarter turn about $z$ in the opposite direction, undoing $S$.
:::
:::

::: exercise 3 · Core
Compute $HS\ket{0}$ and $SH\ket{0}$, and say where each lies on the Bloch sphere. Then compute $XZ\ket{+}$ and $ZX\ket{+}$, and explain why these two do describe the same physical state.

::: solution
$HS\ket{0} = H\ket{0} = \ket{+}$, on the $+x$ axis. $SH\ket{0} = S\ket{+} = \frac{1}{\sqrt2}(\ket{0} + i\ket{1}) = \ket{+i}$, on the $+y$ axis. For the second pair, $Z\ket{+} = \ket{-}$ and $X\ket{-} = -\ket{-}$, so $XZ\ket{+} = -\ket{-}$; while $X\ket{+} = \ket{+}$ and $Z\ket{+} = \ket{-}$, so $ZX\ket{+} = \ket{-}$. The two results differ by the global factor $-1$, which no measurement can see.
:::
:::

::: exercise 4 · Core
Find the eigenvalues and eigenvectors of $X$, and write $X$ in spectral form. Use it to compute $e^{-i\theta X/2}$ and check that you get the rotation formula.

::: solution
$\operatorname{tr}X = 0$ and $\det X = -1$, so $\lambda^2 - 1 = 0$ and $\lambda = \pm 1$, with eigenvectors $\ket{\pm}$. So $X = \ket{+}\bra{+} - \ket{-}\bra{-}$. Then $e^{-i\theta X/2} = e^{-i\theta/2}\ket{+}\bra{+} + e^{i\theta/2}\ket{-}\bra{-}$. Using $\ket{+}\bra{+} = \frac{I + X}{2}$ and $\ket{-}\bra{-} = \frac{I - X}{2}$, this is $\cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}X$.
:::
:::

::: exercise 5 · Core
For $\ket{\psi} = \frac35\ket{0} + \frac45\ket{1}$, compute $\langle Z\rangle$ and $\langle X\rangle$. Compare $\langle X\rangle$ with the $X$-basis probabilities $\frac{49}{50}$ and $\frac{1}{50}$ found in Lesson 0.2.

::: solution
$\langle Z\rangle = \frac{9}{25} - \frac{16}{25} = -\frac{7}{25}$. $\langle X\rangle = 2\,\mathrm{Re}(\alpha^*\beta) = 2 \cdot \frac35 \cdot \frac45 = \frac{24}{25}$. From the probabilities, $\langle X\rangle = (+1)\frac{49}{50} + (-1)\frac{1}{50} = \frac{48}{50} = \frac{24}{25}$, the same.
:::
:::

::: exercise 6 · Core
Show that the inverse of the circuit "$H$, then $T$, then $S$" is "$S^\dagger$, then $T^\dagger$, then $H$", and write the matrices $T^\dagger$ and $S^\dagger$.

::: solution
The circuit is the matrix $STH$. Its inverse is $(STH)^\dagger = H^\dagger T^\dagger S^\dagger = HT^\dagger S^\dagger$, which as a circuit applies $S^\dagger$ first, then $T^\dagger$, then $H$ (using $H^\dagger = H$). $T^\dagger = \begin{pmatrix}1&0\\0&e^{-i\pi/4}\end{pmatrix}$ and $S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$.
:::
:::

::: exercise 7 · Challenge
Write $M = \begin{pmatrix}3 & 1 - i\\ 1 + i & -1\end{pmatrix}$ as a combination of $I$, $X$, $Y$ and $Z$. Is it Hermitian? Find its eigenvalues without solving a quadratic.

::: solution
$a_0 = \frac12\operatorname{tr}M = 1$ and $a_z = \frac12\operatorname{tr}(ZM) = \frac12(3 + 1) = 2$. The off-diagonal entries are $a_x \mp ia_y$, so $a_x - ia_y = 1 - i$ gives $a_x = 1$ and $a_y = 1$. So $M = I + X + Y + 2Z$. All coefficients are real, so $M$ is Hermitian. Its eigenvalues are $a_0 \pm |\vec a| = 1 \pm \sqrt{1 + 1 + 4} = 1 \pm \sqrt6$. Check: they add to 2, the trace, and multiply to $1 - 6 = -5$, the determinant $-3 - |1 - i|^2 = -5$.
:::
:::

::: exercise 8 · Challenge
Show that a matrix with orthonormal columns preserves the length of every vector. Then show that if the columns of a $2 \times 2$ matrix are normalised but not perpendicular, some normalised input comes out with length different from 1.

::: solution
If the columns $\ket{c_j}$ are orthonormal, $U\ket{\psi} = \sum_j\psi_j\ket{c_j}$ and $\|U\psi\|^2 = \sum_{j,k}\psi_j^*\psi_k\langle c_j|c_k\rangle = \sum_j|\psi_j|^2 = \|\psi\|^2$. If instead $\langle c_0|c_1\rangle = s \ne 0$, take $\ket{\psi} = \frac{1}{\sqrt2}\left(\ket{0} + e^{i\gamma}\ket{1}\right)$: then $\|U\psi\|^2 = \frac12\left(1 + 1 + 2\,\mathrm{Re}\left(e^{i\gamma}s\right)\right) = 1 + \mathrm{Re}\left(e^{i\gamma}s\right)$, and choosing $\gamma$ so that $e^{i\gamma}s$ is real and positive makes it larger than 1. A matrix that is not unitary always creates or destroys probability for some input.
:::
:::
