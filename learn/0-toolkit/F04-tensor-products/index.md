---
id: F04
title: Tensor products
slug: tensor-products
headline: ["Ten bits: ten numbers.", "Ten qubits: 1,024."]
dek: "Writing down ten bits takes ten numbers. Writing down the state of ten qubits takes 1,024 amplitudes, and each qubit added doubles the count. In 1981 Richard Feynman turned that doubling into the case for building quantum computers. The tensor product is the rule behind it, and this lesson is the reference for using it: building states and gates of many qubits, spotting entanglement, and keeping track of which qubit is which."
keywords: ["tensor product", "Kronecker product", "product state", "entanglement", "Bell state", "concurrence", "Pauli string", "CNOT", "Hadamard transform", "partial measurement", "qubit ordering", "Qiskit", "memory", "tensor network", "Feynman"]
level: L0
minutes: 50
date: 2026-12-08
before: "Lessons 0.2 and 0.3: kets, inner products, matrices and unitaries."
prereqs: [F03]
objectives:
  - Build the state of several independent qubits with the tensor product, and write it as a column of $2^n$ amplitudes
  - Use the rules of the tensor product for states, inner products and operators, including $(A \otimes B)(\ket{a} \otimes \ket{b}) = A\ket{a} \otimes B\ket{b}$
  - Decide whether a two-qubit state is a product or entangled, with the test $c_{00}c_{11} = c_{01}c_{10}$
  - Write gates on one qubit of many as $I \otimes U \otimes I$, and two-qubit gates such as CNOT that are not products
  - Use $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$, and convert between qubit orderings
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 2.1.7, Tensor products; Section 1.3.2, Multiple qubit gates"
    why: "The definitions and rules in compact form, and the first circuits that use them."
  - ref: watrous-basics
    where: "Lesson 2, Multiple systems"
    why: "A careful build-up of tensor products from classical probability vectors to quantum states, with the ordering conventions spelled out."
  - ref: dewolf-notes
    where: "Chapter 1, Qubits and quantum memory; Chapter 2, The circuit model"
    why: "Short treatment of multi-qubit states and the Hadamard transform, leading straight into the first algorithms."
  - ref: feynman-1982
    where: "The paper"
    why: "Feynman's argument that a classical computer needs exponentially many numbers to follow a quantum system, and his proposal to simulate quantum physics with quantum machines."
  - ref: arute-2019
    where: "Introduction and Figure 1"
    why: "A 53-qubit processor and a state space of dimension $2^{53}$: the counting of this lesson at the scale of a real experiment."
quiz:
  - q: "What is $\\ket{1} \\otimes \\ket{+}$ as a column of four amplitudes, in the order 00, 01, 10, 11?"
    options: ["$\\frac{1}{\\sqrt2}(0, 0, 1, 1)$", "$\\frac{1}{\\sqrt2}(1, 1, 0, 0)$", "$\\frac{1}{\\sqrt2}(0, 1, 0, 1)$", "$\\frac{1}{\\sqrt2}(1, 0, 1, 0)$"]
    answer: 0
    why: "Each entry of the first column multiplies the whole second column: $0 \\cdot \\ket{+}$ fills the first two slots and $1 \\cdot \\ket{+}$ the last two. In words, the state is $\\frac{1}{\\sqrt2}(\\ket{10} + \\ket{11})$."
  - q: "Which of these two-qubit states is entangled?"
    options: ["$\\frac12(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11})$", "$\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{01})$", "$\\frac{1}{\\sqrt2}(\\ket{01} + \\ket{10})$", "$\\ket{11}$"]
    answer: 2
    why: "For $\\frac{1}{\\sqrt2}(\\ket{01} + \\ket{10})$, $c_{00}c_{11} = 0$ while $c_{01}c_{10} = \\frac12$, so it fails the product test. The first is $\\ket{+}\\ket{+}$, the second is $\\ket{0}\\ket{+}$, and the last is $\\ket{1}\\ket{1}$."
  - q: "How many amplitudes describe the state of 20 qubits?"
    options: ["20", "40", "400", "1,048,576"]
    answer: 3
    why: "$2^{20} = 1{,}048{,}576$. At 16 bytes each that is 16 MiB, easy for a laptop. Every further qubit doubles it, and around 30 qubits a full list needs 16 GiB."
  - q: "A gate $U$ acts on the second of three qubits only. Which matrix describes it?"
    options: ["$I \\otimes U \\otimes I$", "$U \\otimes I \\otimes I$", "$I \\otimes I \\otimes U$", "$U \\otimes U \\otimes U$"]
    answer: 0
    why: "Each slot of the tensor product belongs to one qubit, in order. The identity sits on the qubits the gate does not touch."
  - q: "What is $H^{\\otimes 2}\\ket{00}$?"
    options: ["$\\ket{00}$", "$\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{11})$", "$\\frac12(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11})$", "$\\frac12(\\ket{00} - \\ket{01} - \\ket{10} + \\ket{11})$"]
    answer: 2
    why: "$H\\ket{0} \\otimes H\\ket{0} = \\ket{+}\\ket{+}$, the even superposition of all four strings. Hadamards on separate qubits never entangle them; the Bell state in the second option needs a CNOT."
---

In May 1981 Richard Feynman gave a talk at a conference on the physics of computation, near Boston, published the next year as *Simulating Physics with Computers*. His question was whether an ordinary computer could imitate quantum physics exactly. His answer started from a count. To describe one two-state particle you need two amplitudes. To describe two you need four, one for each combination of their states. To describe $N$ you need $2^N$. A computer that kept them all would need memory doubling with every particle, so Feynman proposed building the simulator itself from quantum parts. The doubling is fast: at 266 particles, $2^N$ passes $10^{80}$, a common estimate of the number of atoms in the visible universe.
{: .lead-in }

The count is simple to state with numbers. A list of ten bits is ten numbers. The state of ten qubits is 1,024 complex amplitudes; of thirty, about a billion; of fifty, about a million billion. The rule that produces this growth is called the tensor product. It says how the states of separate systems combine into the state of the whole, and how gates on parts become gates on the whole. Every multi-qubit formula in this course uses it, so this lesson sets it out in full.

## Two qubits have four amplitudes

Take two qubits, $A$ and $B$. Measured together they give one of four results: 00, 01, 10 or 11, where the first digit is $A$'s and the second is $B$'s. Following [Lesson 1.1](/learn/the-qubit/), the state of the pair assigns an amplitude to each distinguishable result:

$$ \ket{\psi} = c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11} = \begin{pmatrix}c_{00}\\ c_{01}\\ c_{10}\\ c_{11}\end{pmatrix}, \qquad \sum_{ab}|c_{ab}|^2 = 1. $$

Measuring both qubits gives $ab$ with probability $|c_{ab}|^2$. For $n$ qubits there are $2^n$ bit strings and $2^n$ amplitudes. The order of the column is the order of the bit strings read as binary numbers: entry 0 is $\ket{00\dots0}$, entry 1 is $\ket{00\dots01}$, and entry $2^n - 1$ is $\ket{11\dots1}$.

## The tensor product multiplies independent amplitudes

Suppose $A$ is prepared in $\ket{a} = a_0\ket{0} + a_1\ket{1}$ and, separately, $B$ in $\ket{b} = b_0\ket{0} + b_1\ket{1}$, with no interaction between them. What is the amplitude for the pair to be found as $ij$? The first rule for amplitudes in Lesson 1.1 was to multiply along a path, and "A gives $i$, and independently B gives $j$" is a path of two steps. So the amplitude is $a_ib_j$.

::: definition Tensor product of states
The **tensor product** of $\ket{a} \in \mathbb{C}^m$ and $\ket{b} \in \mathbb{C}^n$ is the vector in $\mathbb{C}^{mn}$ whose entries are all products $a_ib_j$:

$$ \ket{a} \otimes \ket{b} = \begin{pmatrix}a_0\\ a_1\end{pmatrix} \otimes \begin{pmatrix}b_0\\ b_1\end{pmatrix} = \begin{pmatrix}a_0\begin{pmatrix}b_0\\ b_1\end{pmatrix}\\ a_1\begin{pmatrix}b_0\\ b_1\end{pmatrix}\end{pmatrix} = \begin{pmatrix}a_0b_0\\ a_0b_1\\ a_1b_0\\ a_1b_1\end{pmatrix}. $$

Each entry of the first vector multiplies the whole second vector, in turn. This is also called the **Kronecker product**. Shorter ways to write it: $\ket{a} \otimes \ket{b} = \ket{a}\ket{b} = \ket{ab}$, and for basis states $\ket{0} \otimes \ket{1} = \ket{01}$.
:::

Probabilities then multiply too, $|a_ib_j|^2 = |a_i|^2|b_j|^2$, which is what independence means in ordinary probability, Lesson 0.5.

::: example A product state written out
$\ket{+} \otimes \ket{0} = \frac{1}{\sqrt2}\begin{pmatrix}1\\1\end{pmatrix} \otimes \begin{pmatrix}1\\0\end{pmatrix} = \frac{1}{\sqrt2}\begin{pmatrix}1\\0\\1\\0\end{pmatrix} = \frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right).$

The first qubit is in an even superposition and the second is certainly 0; the amplitudes for 01 and 11 are zero.
:::

## The rules of the product

Everything about tensor products follows from the definition. The rules used most:

- **It distributes over sums**, in each slot: $\left(\alpha\ket{u} + \beta\ket{v}\right) \otimes \ket{w} = \alpha\ket{u}\otimes\ket{w} + \beta\ket{v}\otimes\ket{w}$. You can expand products of superpositions like products of brackets in algebra, keeping the order of the factors.
- **Numbers move freely**: $(\alpha\ket{u}) \otimes \ket{w} = \ket{u} \otimes (\alpha\ket{w}) = \alpha\left(\ket{u} \otimes \ket{w}\right)$. In particular, global phases of the parts merge into one global phase of the whole.
- **Order matters**: $\ket{a} \otimes \ket{b}$ and $\ket{b} \otimes \ket{a}$ are different vectors in general. The position of a factor says which qubit it describes.
- **Inner products multiply**: $\left(\bra{a} \otimes \bra{b}\right)\left(\ket{c} \otimes \ket{d}\right) = \langle a|c\rangle\,\langle b|d\rangle$. So a product of normalised states is normalised, and a product is perpendicular to another whenever one pair of factors is.
- **Bases multiply**: if $\{\ket{e_i}\}$ and $\{\ket{f_j}\}$ are orthonormal bases, the products $\ket{e_i}\ket{f_j}$ form an orthonormal basis of the pair. Dimensions multiply, $\dim = m \cdot n$, which is where $2^n$ comes from.

Expanding with the first rule shows the standard basis of two qubits is $\ket{0}\ket{0}, \ket{0}\ket{1}, \ket{1}\ket{0}, \ket{1}\ket{1}$, the four strings above.

## Most states are not products: entanglement

A product state has four amplitudes built from four numbers, $a_ib_j$. A general two-qubit state has four amplitudes that can be anything (normalised). Not every column of four is a product, and the difference has a name.

::: definition Entanglement
A state of two systems is a **product state** if it can be written as $\ket{a} \otimes \ket{b}$. Otherwise it is **entangled**.
:::

Arrange the four amplitudes in a square grid, rows for $A$ and columns for $B$:

$$ \begin{pmatrix}c_{00} & c_{01}\\ c_{10} & c_{11}\end{pmatrix}. $$

For a product state this grid is $\begin{pmatrix}a_0b_0 & a_0b_1\\ a_1b_0 & a_1b_1\end{pmatrix}$: every row is a multiple of the same row $(b_0, b_1)$. A $2 \times 2$ grid has proportional rows exactly when its determinant is zero.

::: result Product test for two qubits
$c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11}$ is a product state if and only if

$$ c_{00}\,c_{11} = c_{01}\,c_{10}. $$

The size $C = 2\,|c_{00}c_{11} - c_{01}c_{10}|$, called the **concurrence**, runs from 0 for product states to 1 for the most entangled ones.
:::

The Bell state $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$ has $c_{00}c_{11} = \frac12$ and $c_{01}c_{10} = 0$, so it is entangled, with concurrence 1. No assignment of states to the two qubits separately reproduces it. Measured in the standard basis it gives 00 or 11, each half the time, never 01 or 10: the two results are perfectly correlated, although each alone is a fair coin. Lessons 1.6 and 1.9 explore what that correlation can and cannot do.

Counting shows how rare products are. A product of $n$ qubits is fixed by $2n$ real numbers, two Bloch angles per qubit. A general state of $n$ qubits needs $2^{n + 1} - 2$. For ten qubits that is 20 against 2,046. Almost every state of many qubits is entangled, and the exponential count of amplitudes is carried entirely by entangled states.

<figure class="wg-fig">
<div class="wg" data-widget="tensor"><p class="wg-alt">Interactive two-qubit state. Two sliders set each qubit's state, cosine of an angle times zero plus sine of the angle times one, drawn as an arrow. Four bars show the amplitudes of 00, 01, 10 and 11, built as products. A CNOT button applies a controlled-NOT with qubit A as control, after which the bars no longer factor. A readout shows c00 times c11 minus c01 times c10 and says whether the state is a product or entangled. Two more dials show the state left on qubit B if A reads 0 and if A reads 1, and a button measures A once.</p></div>
<figcaption><b>Try it.</b> Set A and B to any angles: the readout stays at zero, and measuring A never changes B. Now put A at 45° and B at 0°, the state |+⟩|0⟩, and apply CNOT. The bars show the Bell state; the product test fails, and measuring A now decides B.</figcaption>
</figure>

## Operators on parts: A ⊗ B

Gates also combine by the tensor product. If $A$ acts on the first system and $B$ on the second, the gate on the pair is $A \otimes B$, defined so that it acts on each factor of a product:

$$ (A \otimes B)\left(\ket{a} \otimes \ket{b}\right) = A\ket{a} \otimes B\ket{b}, $$

and on any other state by linearity. Its matrix is built like the tensor product of vectors: each entry of $A$ multiplies the whole of $B$.

::: definition Tensor product of matrices
$$ A \otimes B = \begin{pmatrix}a_{00}B & a_{01}B\\ a_{10}B & a_{11}B\end{pmatrix}. $$
:::

A gate on just one qubit puts the identity on the others. For two qubits:

$$ X \otimes I = \begin{pmatrix}0&0&1&0\\0&0&0&1\\1&0&0&0\\0&1&0&0\end{pmatrix}, \qquad I \otimes X = \begin{pmatrix}0&1&0&0\\1&0&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}. $$

The first swaps the top half of the column with the bottom half, flipping qubit $A$; the second swaps neighbours within each half, flipping qubit $B$. On $n$ qubits, a gate $U$ on qubit $k$ is $I \otimes \dots \otimes U \otimes \dots \otimes I$ with $U$ in slot $k$, a matrix of size $2^n \times 2^n$.

::: result Rules for operators
$$ (A \otimes B)(C \otimes D) = AC \otimes BD, \qquad (A \otimes B)^\dagger = A^\dagger \otimes B^\dagger, \qquad \operatorname{tr}(A \otimes B) = \operatorname{tr}A\,\operatorname{tr}B. $$

If $A$ and $B$ are unitary, so is $A \otimes B$. If $A$ has eigenvalues $\lambda_i$ and $B$ has $\mu_j$, then $A \otimes B$ has eigenvalues $\lambda_i\mu_j$.
:::

The first rule explains a habit of circuit diagrams. Gates on different qubits commute, $(A \otimes I)(I \otimes B) = A \otimes B = (I \otimes B)(A \otimes I)$, so they can slide past each other along their wires, and a column of one-qubit gates is a single tensor product.

Tensor products of Pauli matrices are called **Pauli strings**, written compactly: $X \otimes Z \otimes I$ is $XZI$, or $X_1Z_2$ with qubit labels. There are $4^n$ of them on $n$ qubits, and they form a basis for all $2^n \times 2^n$ matrices, as the four Paulis do for one qubit. The Hamiltonians of chemistry in Lesson 2.9 and the checks of error-correcting codes in Lesson 4.4 are written as Pauli strings.

## Gates that are not products: CNOT

Some two-qubit gates cannot be written as $A \otimes B$, and these are the ones that create entanglement. The most used is the controlled-NOT, which flips the second qubit when the first is 1:

$$ \text{CNOT} = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes X = \begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}, \qquad \text{CNOT}\ket{ab} = \ket{a}\ket{a \oplus b}, $$

where $\oplus$ is addition modulo 2. Applied after a Hadamard on the first qubit, it turns a product into a Bell state:

$$ \text{CNOT}\,(H \otimes I)\ket{00} = \text{CNOT}\,\frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right) = \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right). $$

The same pattern gives every **controlled gate**: $\text{C-}U = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes U$ applies $U$ to the target when the control is 1. One-qubit gates together with CNOT can build any unitary on any number of qubits, Lesson 1.10. Lesson 1.5 turns these matrices into the language of circuits.

## Hadamards on every qubit

Applying $H$ to each of $n$ qubits gives the gate $H^{\otimes n} = H \otimes H \otimes \dots \otimes H$. On $\ket{0}^{\otimes n} = \ket{00\dots0}$ it produces the even superposition of every bit string:

$$ H^{\otimes n}\ket{0\dots0} = \ket{+}^{\otimes n} = \frac{1}{\sqrt{2^n}}\sum_{x \in \{0,1\}^n}\ket{x}. $$

Most algorithms start this way. On any other basis state the signs vary. One qubit gives $H\ket{b} = \frac{1}{\sqrt2}\left(\ket{0} + (-1)^b\ket{1}\right) = \frac{1}{\sqrt2}\sum_{y\in\{0,1\}}(-1)^{by}\ket{y}$, and taking the product over all $n$ qubits multiplies the signs:

::: result The Hadamard transform
$$ H^{\otimes n}\ket{x} = \frac{1}{\sqrt{2^n}}\sum_{y \in \{0,1\}^n}(-1)^{x\cdot y}\ket{y}, \qquad x \cdot y = x_1y_1 \oplus x_2y_2 \oplus \dots \oplus x_ny_n. $$

The exponent $x \cdot y$ is the bitwise inner product modulo 2: the parity of the number of positions where both strings have a 1.
:::

This formula is the engine of the first quantum algorithms. Deutsch–Jozsa, Bernstein–Vazirani and Simon (Lessons 2.1 and 2.2) put a string's information into signs, then apply $H^{\otimes n}$ so that the signs interfere and the answer lands on a single $\ket{y}$. Since $H^{\otimes n}$ is its own inverse, applying it to the sum on the right returns $\ket{x}$: the $2^n$ signs add up to $2^n$ on $\ket{x}$ and cancel everywhere else, the same cancellation as the roots of unity in [Lesson 0.1](/learn/complex-numbers-and-phase/), with $N = 2$ on each qubit.

## Measuring one qubit of many

Measure only qubit $A$ of a two-qubit state. The probability of result $a$ adds the probabilities of every string that starts with $a$, and the state that remains keeps only those terms, renormalised:

$$ P(A = a) = \sum_b |c_{ab}|^2, \qquad \ket{\psi} \;\longrightarrow\; \frac{1}{\sqrt{P(A = a)}}\sum_b c_{ab}\ket{a}\ket{b}. $$

For a product state $\ket{a}\ket{b}$, what remains on $B$ is $\ket{b}$ whatever the result on $A$. For an entangled state it depends on the result. Measuring the first qubit of the Bell state gives 0 or 1 equally often, and leaves the pair in $\ket{00}$ or $\ket{11}$: the second qubit's state is now fixed by the first's result. Lesson 3.2 shows how to describe $B$ alone when $A$ has not been measured, with the partial trace.

## Which qubit is which

A tensor product has an order, and the convention for mapping qubits to that order differs between textbooks and software. This course follows Nielsen and Chuang:

- In $\ket{x_1x_2\dots x_n}$, the leftmost label belongs to qubit 1, the top wire of a circuit diagram.
- The column index of $\ket{x_1\dots x_n}$ is the binary number $x_1x_2\dots x_n$ with $x_1$ as its most significant bit.

Qiskit numbers qubits from 0 and puts qubit 0 on the right: it prints the string $q_{n-1}\dots q_1q_0$. A circuit that applies $X$ to the top wire of two qubits produces $\ket{10}$ in this course and the count `01` in Qiskit. Neither is wrong. When results from two sources disagree by a reversal of bit strings, the ordering is the first suspect.

## Why the count grows, and what it does not mean

A full list of amplitudes for $n$ qubits takes $2^n$ complex numbers, 16 bytes each in double precision:

| Qubits | Amplitudes | Memory for the full state |
|---|---|---|
| 10 | 1,024 | 16 KiB |
| 20 | about $10^6$ | 16 MiB |
| 30 | about $10^9$ | 16 GiB |
| 40 | about $10^{12}$ | 16 TiB |
| 50 | about $10^{15}$ | 16 PiB |

Applying a single one-qubit gate to such a list touches every entry, so time grows the same way. Around 30 qubits fit in a laptop's memory and the largest supercomputers stop in the forties. Lesson 1.12 covers the ways simulators push further by never storing the full list, which works when the state has limited entanglement.

::: pitfall "Exponentially many amplitudes means exponentially many answers"
A measurement of $n$ qubits returns one string of $n$ bits. The $2^n$ amplitudes cannot be read out; they can only be made to interfere so that useful strings become likely, which is what an algorithm has to arrange. Lesson 2.7 shows the limits this places on speed-ups.
:::

::: pitfall "Only quantum states need exponentially many numbers"
A probability distribution over $n$ bits also has $2^n$ entries. The difference is that a classical machine can sample from a probabilistic process without ever storing the distribution: it flips coins as it goes. Amplitudes can be negative or complex and cancel, and no comparable shortcut is known for following them in general. Feynman's argument rests on that difference, not on the count alone.
:::

::: pitfall Reading a pair of kets as a product of numbers
$\ket{0}\ket{1}$ is a vector in $\mathbb{C}^4$, the basis state $\ket{01}$. It is not $0 \times 1$, and it is not zero.
:::

::: lab 2 to the 53
Google's 2019 experiment ran random circuits on 53 superconducting qubits. Its paper describes the result as a quantum state in a space of dimension $2^{53}$, about $10^{16}$, and that number set the terms of the debate that followed. A full list of the amplitudes takes about 144 petabytes at 16 bytes each, more than any computer's memory. IBM researchers argued that the list would fit on the disk storage of the Summit supercomputer. The classical simulations that were later actually run took another route, computing the needed quantities with tensor networks that exploit the structure of the circuits, without ever forming the full list. Lesson 6.3 follows that contest. Every side of it was arguing about how much of the exponential could be avoided.
:::

## Summary

- The state of several systems is a tensor product of their spaces; dimensions multiply, so $n$ qubits have $2^n$ amplitudes.
- For independent systems, amplitudes multiply: $\ket{a} \otimes \ket{b}$ has entries $a_ib_j$.
- The product distributes over sums, multiplies inner products, and keeps its order: the slot says which system.
- A two-qubit state is a product exactly when $c_{00}c_{11} = c_{01}c_{10}$. Other states are entangled, and almost all states are.
- Gates on parts combine as $A \otimes B$, with $(A \otimes B)(\ket{a}\ket{b}) = A\ket{a}\,B\ket{b}$. Gates on different qubits commute.
- CNOT is not a product and creates entanglement: $\text{CNOT}(H \otimes I)\ket{00}$ is a Bell state.
- $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$.

## Quick reference

| Concept | Formula |
|---|---|
| Product of states | $\ket{a}\otimes\ket{b}$, entries $a_ib_j$; $\ \ket{a}\ket{b} = \ket{ab}$ |
| Two-qubit basis order | $\ket{00}, \ket{01}, \ket{10}, \ket{11}$ = entries 0, 1, 2, 3 |
| Inner product | $\langle ab\vert cd\rangle = \langle a\vert c\rangle\langle b\vert d\rangle$ |
| Dimension | $\dim(\mathcal{H}_A\otimes\mathcal{H}_B) = d_Ad_B$; $n$ qubits: $2^n$ |
| Product test | $c_{00}c_{11} = c_{01}c_{10}$; concurrence $2\vert c_{00}c_{11} - c_{01}c_{10}\vert$ |
| Product of matrices | $A \otimes B = \begin{pmatrix}a_{00}B & a_{01}B\\ a_{10}B & a_{11}B\end{pmatrix}$ |
| Action | $(A\otimes B)(\ket{a}\otimes\ket{b}) = A\ket{a}\otimes B\ket{b}$ |
| Mixed product | $(A\otimes B)(C\otimes D) = AC\otimes BD$ |
| CNOT | $\ket{0}\bra{0}\otimes I + \ket{1}\bra{1}\otimes X$; $\ \ket{a}\ket{b}\mapsto\ket{a}\ket{a\oplus b}$ |
| Bell state | $\text{CNOT}(H\otimes I)\ket{00} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$ |
| Hadamard transform | $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$ |
| Partial measurement | $P(A = a) = \sum_b\vert c_{ab}\vert^2$ |
| Memory | $2^n \times 16$ bytes for a full state vector |

## Exercises

::: exercise 1 · Warm-up
Write $\ket{1} \otimes \ket{+}$ and $\ket{+} \otimes \ket{1}$ as columns of four amplitudes. Are they the same?

::: solution
$\ket{1}\otimes\ket{+} = \frac{1}{\sqrt2}(0, 0, 1, 1)$, which is $\frac{1}{\sqrt2}(\ket{10} + \ket{11})$. $\ket{+}\otimes\ket{1} = \frac{1}{\sqrt2}(0, 1, 0, 1)$, which is $\frac{1}{\sqrt2}(\ket{01} + \ket{11})$. They differ: in the first, qubit 1 is certainly 1; in the second, qubit 2 is.
:::
:::

::: exercise 2 · Warm-up
Is $\frac12\left(\ket{00} + \ket{01} + \ket{10} + \ket{11}\right)$ a product state? If so, find the factors.

::: solution
$c_{00}c_{11} = \frac14 = c_{01}c_{10}$, so yes. Every row of the grid is $\frac12(1, 1)$, which suggests $\ket{+}\otimes\ket{+}$, and indeed $\frac{1}{\sqrt2}(1,1)\otimes\frac{1}{\sqrt2}(1,1) = \frac12(1,1,1,1)$.
:::
:::

::: exercise 3 · Core
Is $\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$ a product state? Show that it equals $\text{CZ}\ket{+}\ket{+}$, where CZ multiplies the amplitude of $\ket{11}$ by $-1$.

::: solution
$c_{00}c_{11} = -\frac14$ and $c_{01}c_{10} = \frac14$, so it is entangled, with concurrence $2 \cdot \frac12 = 1$. Starting from $\ket{+}\ket{+} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$, CZ flips only the sign of $\ket{11}$, giving the state. A single sign on one of four amplitudes is enough to entangle.
:::
:::

::: exercise 4 · Core
Write the matrix $X \otimes Z$ and apply it to $\ket{01}$, both with the matrix and with the rule $(A\otimes B)(\ket{a}\ket{b}) = A\ket{a}\,B\ket{b}$.

::: solution
$X\otimes Z = \begin{pmatrix}0\cdot Z & 1\cdot Z\\ 1\cdot Z & 0 \cdot Z\end{pmatrix} = \begin{pmatrix}0&0&1&0\\0&0&0&-1\\1&0&0&0\\0&-1&0&0\end{pmatrix}$. $\ket{01}$ is the column $(0,1,0,0)$; the matrix sends it to column 1 of the matrix, $(0, 0, 0, -1)$, which is $-\ket{11}$. By the rule, $X\ket{0}\otimes Z\ket{1} = \ket{1}\otimes(-\ket{1}) = -\ket{11}$.
:::
:::

::: exercise 5 · Core
Show that $\text{CNOT}\,(H\otimes I)\ket{10} = \frac{1}{\sqrt2}\left(\ket{00} - \ket{11}\right)$. Then find which input of the form $\ket{ab}$ gives $\frac{1}{\sqrt2}\left(\ket{01} + \ket{10}\right)$.

::: solution
$(H\otimes I)\ket{10} = \frac{1}{\sqrt2}(\ket{0} - \ket{1})\ket{0} = \frac{1}{\sqrt2}(\ket{00} - \ket{10})$, and CNOT sends $\ket{10}$ to $\ket{11}$, giving $\frac{1}{\sqrt2}(\ket{00} - \ket{11})$. For the other state, start from $\ket{01}$: $(H\otimes I)\ket{01} = \frac{1}{\sqrt2}(\ket{01} + \ket{11})$, and CNOT gives $\frac{1}{\sqrt2}(\ket{01} + \ket{10})$. The four inputs $\ket{00}, \ket{01}, \ket{10}, \ket{11}$ give the four Bell states.
:::
:::

::: exercise 6 · Core
Use the Hadamard transform to write $H^{\otimes 3}\ket{101}$, listing the sign of each of the eight strings. Check your answer by writing it as a product of three one-qubit states.

::: solution
With $x = 101$, $x\cdot y = y_1 \oplus y_3$. The signs are $+$ for 000, 010, 101, 111 and $-$ for 001, 011, 100, 110:
$\frac{1}{\sqrt8}\left(\ket{000} - \ket{001} + \ket{010} - \ket{011} - \ket{100} + \ket{101} - \ket{110} + \ket{111}\right)$. As a product it is $H\ket{1}\otimes H\ket{0}\otimes H\ket{1} = \ket{-}\ket{+}\ket{-}$, and expanding gives the same signs.
:::
:::

::: exercise 7 · Challenge
Measure the first qubit of $\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$. Give the probability of each result and the state left on the second qubit. What would a measurement of the second qubit in the $X$ basis then show?

::: solution
Result 0 keeps $\frac12(\ket{00} + \ket{01})$, of squared length $\frac12$, leaving $\ket{0}\ket{+}$. Result 1 keeps $\frac12(\ket{10} - \ket{11})$, also with probability $\frac12$, leaving $\ket{1}\ket{-}$. An $X$-basis measurement of the second qubit then gives $+$ whenever the first gave 0 and $-$ whenever it gave 1: the results are perfectly correlated across bases, which a product state cannot do.
:::
:::

::: exercise 8 · Challenge
A workstation has 1 TiB ($2^{40}$ bytes) of memory. How many qubits can it hold as a full state vector in double precision? In single precision (8 bytes per amplitude)? How many qubits fit in 1 PiB?

::: solution
$2^n \times 16 \le 2^{40}$ gives $n \le 36$. At 8 bytes, $n \le 37$: halving the precision buys one qubit. One PiB is $2^{50}$ bytes, so $n \le 46$ in double precision. A thousandfold increase in memory buys ten qubits.
:::
:::
