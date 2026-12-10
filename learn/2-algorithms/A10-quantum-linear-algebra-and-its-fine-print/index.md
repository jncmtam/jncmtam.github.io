---
id: A10
title: Quantum linear algebra and its fine print
slug: quantum-linear-algebra-and-its-fine-print
headline: ["Solve a million equations in log time?", "Only if you read the fine print."]
dek: "In 2008 Aram Harrow, Avinatan Hassidim and Seth Lloyd gave a quantum algorithm that solves a system of N linear equations in time that grows only like log N, under conditions. The result launched quantum machine learning and a decade of claims of exponential speed-ups for data analysis. This lesson builds the algorithm from phase estimation and a controlled rotation, then goes through the conditions one by one: how the input is loaded, how sparse and well-conditioned the matrix must be, and what you can learn from an output that is a quantum state. It ends with the classical algorithms that matched several of the claimed speed-ups."
keywords: ["HHL algorithm", "quantum linear systems", "condition number", "sparse matrix", "eigenvalue inversion", "phase estimation", "state preparation", "QRAM", "readout problem", "quantum machine learning", "dequantization", "block encoding", "quantum singular value transformation"]
level: L2
minutes: 50
date: 2026-12-10
before: "Lesson 2.4 for phase estimation, Lesson 2.8 for Hamiltonian simulation, and Lesson 2.6 for amplitude amplification. Lesson 0.3 for eigenvalues of Hermitian matrices."
prereqs: [A04, A08]
objectives:
  - State the quantum linear systems problem precisely, including what the input and output are
  - Build the HHL algorithm from Hamiltonian simulation, phase estimation and an eigenvalue-dependent rotation
  - Explain how the condition number κ enters the success probability and the running time
  - List the four caveats of Aaronson's fine print and test a claimed speed-up against them, including dequantization
posts: []
reading:
  - ref: hhl-2009
    where: "The whole paper, which is short, with its supplementary material"
    why: "The original algorithm, its running time, and the argument that the problem is hard classically."
  - ref: aaronson-2015
    where: "The whole article"
    why: "The four caveats this lesson is organised around, in a few pages."
  - ref: childs-kothari-somma-2017
    where: "The introduction"
    why: "How later algorithms improved the dependence on precision exponentially, using block encodings."
  - ref: tang-2019
    where: "The introduction and the overview of the method"
    why: "The classical algorithm that matched a claimed exponential quantum speed-up for recommendation systems."
  - ref: dalzell-2023
    where: "The chapter on linear algebra and the section on loading classical data"
    why: "End-to-end costs of linear-algebra applications, including input and output."
quiz:
  - q: "What does the HHL algorithm output?"
    options: ["A quantum state $|x\\rangle$ proportional to $A^{-1}|b\\rangle$", "The vector $x$ as a list of $N$ numbers", "The determinant of $A$", "The eigenvalues of $A$"]
    answer: 0
    why: "The answer is $\\log_2 N$ qubits whose amplitudes are the normalised solution. Reading all $N$ entries would take at least about $N$ runs."
  - q: "How does the algorithm divide by an eigenvalue $\\lambda$?"
    options: ["It computes $1/\\lambda$ classically", "It uses Grover search", "It applies $A^{-1}$ directly", "Phase estimation writes $\\lambda$ into a register, and a controlled rotation puts amplitude $C/\\lambda$ on an ancilla's $|1\\rangle$"]
    answer: 3
    why: "Dividing amplitudes is not unitary in general, so the algorithm makes it probabilistic: the ancilla reads 1 with a chance set by $C/\\lambda$, and only then is the division done."
  - q: "Why does a large condition number $\\kappa$ make the algorithm slow?"
    options: ["The matrix becomes dense", "Phase estimation must resolve eigenvalues down to $1/\\kappa$, and the success probability can be as small as about $1/\\kappa^2$", "Large $\\kappa$ makes $A$ non-unitary", "It does not"]
    answer: 1
    why: "With $C$ of order $1/\\kappa$, eigenvalues near 1 give rotation amplitudes near $1/\\kappa$. Amplitude amplification recovers a factor, which is why the best algorithms scale about linearly in $\\kappa$."
  - q: "Which of these is NOT one of the caveats in Aaronson's fine print?"
    options: ["Loading $|b\\rangle$ quickly", "Applying $A$ as a sparse, efficient Hamiltonian evolution", "Needing error correction", "Getting useful information out of $|x\\rangle$"]
    answer: 2
    why: "The four caveats are input, the matrix being sparse and efficiently simulable, the condition number, and output. Error correction is needed too, but it is a separate cost."
  - q: "What did Ewin Tang show in 2018?"
    options: ["A classical algorithm for recommendation systems that matches the quantum one up to polynomial factors, given the same kind of access to the data", "That HHL is wrong", "That QRAM can be built", "That κ can be ignored"]
    answer: 0
    why: "The quantum algorithm assumed a data structure that allows sampling. Given the same structure, classical sampling methods also run in time polylogarithmic in the matrix size."
---

In November 2008 Aram Harrow, Avinatan Hassidim and Seth Lloyd posted a paper titled *Quantum algorithm for linear systems of equations*. Solving $Ax = b$ for $N$ unknowns is among the most common tasks in science and engineering, and classical methods take time at least proportional to $N$, just to look at the input. The new algorithm, under conditions, took time proportional to $\log N$.
{: .lead-in }

The conditions were stated in the paper, and the speed-up was real in the sense that the problem the algorithm solves is as hard as any quantum computation. Over the next years, though, the algorithm was proposed for machine learning, finance and data analysis, often without the conditions. In 2015 Scott Aaronson wrote a short commentary in *Nature Physics*, *Read the fine print*, listing what has to hold for the speed-up to survive. Three years later Ewin Tang, an undergraduate at the University of Texas at Austin, showed that one of the most prominent claimed applications had a classical algorithm almost as fast.

This lesson is about the algorithm and the fine print together. Both are needed to judge the many proposals built on it.

## The problem, stated carefully

::: definition Quantum linear systems problem
Given an $N\times N$ Hermitian matrix $A$ with eigenvalues of size between $1/\kappa$ and 1, a way to apply $e^{-iAt}$, and a way to prepare the state $|b\rangle = \sum_i b_i|i\rangle$ on $\log_2 N$ qubits, prepare a state close to
$$|x\rangle = \frac{A^{-1}|b\rangle}{\|A^{-1}|b\rangle\|}.$$
:::

Three things differ from the classical problem. The input $b$ is given as a quantum state, not a list. The matrix is given as something you can exponentiate, typically because it is sparse with entries you can compute. And the output is a quantum state, not the vector $x$. The number $\kappa$, the ratio of the largest to the smallest eigenvalue size, is the **condition number**; it measures how close $A$ is to being singular.

## The algorithm

Write $|b\rangle$ in the eigenbasis of $A$: $|b\rangle = \sum_j \beta_j|u_j\rangle$ with $A|u_j\rangle = \lambda_j|u_j\rangle$. The goal is $\sum_j \frac{\beta_j}{\lambda_j}|u_j\rangle$, up to normalisation. Dividing by $\lambda_j$ needs to know $\lambda_j$, which phase estimation supplies.

1. **Phase estimation** with $U = e^{iAt}$ (Lessons 2.4 and 2.8) writes an estimate of each eigenvalue into a register:
$$\sum_j \beta_j|u_j\rangle|\tilde\lambda_j\rangle .$$
2. **Controlled rotation.** Add an ancilla qubit and rotate it by an angle that depends on the register:
$$\sum_j \beta_j|u_j\rangle|\tilde\lambda_j\rangle\Big(\sqrt{1 - \tfrac{C^2}{\tilde\lambda_j^2}}\,|0\rangle + \tfrac{C}{\tilde\lambda_j}|1\rangle\Big),$$
with a constant $C \leq \min_j|\lambda_j|$, so all amplitudes are valid; $C$ of order $1/\kappa$.
3. **Uncompute** phase estimation, returning the eigenvalue register to $|0\rangle$.
4. **Measure the ancilla.** If it reads 1, the system register holds $\sum_j \frac{C\beta_j}{\lambda_j}|u_j\rangle$, which normalised is $|x\rangle$.

::: result Success probability
The ancilla reads 1 with probability
$$p = \sum_j |\beta_j|^2 \frac{C^2}{\lambda_j^2}.$$
With $C \approx 1/\kappa$, this is at least about $1/\kappa^2$, and close to 1 if $|b\rangle$ lies along the smallest eigenvalues.
:::

Amplitude amplification (Lesson 2.6) raises the success probability to near 1 with about $1/\sqrt p$ rounds, so of order $\kappa$ rounds in the worst case. The original analysis gave a running time of order $\log N\, s^2\kappa^2/\varepsilon$ for $s$-sparse matrices and precision $\varepsilon$. Later work by Andris Ambainis, by Andrew Childs, Robin Kothari and Rolando Somma, and others brought this to about $\kappa\log(1/\varepsilon)$ times the cost of applying $A$, which is optimal in $\kappa$.

<figure class="wg-fig">
<div class="wg" data-widget="hhl"><p class="wg-alt">Interactive picture of the linear-systems algorithm for a 2 × 2 symmetric matrix with eigenvalues 1 and 1/κ. Sliders set κ from 1 to 100 on a logarithmic scale, the direction of the vector b, and the angle of the eigenvectors. A drawing shows the unit circle, the dashed ellipse that A makes of it, the two eigenvector directions, the vector |b⟩ in white and the normalised solution |x⟩ in green. Readouts give the probability that the eigenvalue inversion succeeds, the expected number of tries with and without amplitude amplification, and the entries of |x⟩.</p></div>
<figcaption><b>Try it.</b> Set κ = 100 and turn b to lie along the λ = 1 direction: the inversion succeeds about once in 10,000 tries, and amplitude amplification needs about 80 rounds. Turn b towards the λ = 1/κ direction and the success probability rises to 1. In every case |x⟩ leans towards the small eigenvalue, because inversion enlarges it.</figcaption>
</figure>

## The fine print

Aaronson's commentary listed four conditions. Each can erase the speed-up on its own.

### 1. Loading the input

The algorithm needs $|b\rangle$ prepared in time polylogarithmic in $N$. If $b$ is a list of $N$ numbers in classical memory, writing them into amplitudes takes at least about $N$ operations, unless a quantum RAM exists that answers superposition queries quickly. QRAM has been proposed in several designs; none exists at useful scale, and each needs of order $N$ physical components that must all work reliably. If $b$ is instead produced by another quantum process, or is a simple formula, loading is cheap.

### 2. A sparse, simulable matrix

Phase estimation needs $e^{iAt}$ for times up to about $\kappa/\varepsilon$. This is efficient when $A$ is sparse with entries computable on demand, or more generally has an efficient block encoding (Lesson 2.8). A dense matrix of data stored classically runs into the loading problem again.

### 3. The condition number

The running time grows about linearly with $\kappa$. Many matrices from discretised physics have $\kappa$ growing polynomially with $N$; for a finite-difference grid in $d$ dimensions, $\kappa$ grows like $N^{2/d}$. A polynomial $\kappa$ makes the "log $N$" time polynomial, and the comparison with classical solvers such as conjugate gradient, which also depend on $\kappa$, comes down to powers.

### 4. Reading the output

The algorithm produces $|x\rangle$, not $x$. Measuring gives one index $i$ with probability $|x_i|^2$. Estimating all $N$ entries to precision $\varepsilon$ takes about $N/\varepsilon^2$ runs, which is far worse than classical. The algorithm is useful only when you need a global property of $x$, such as an expectation value $\langle x|M|x\rangle$ for some observable $M$, or samples from its distribution.

::: pitfall "HHL solves linear systems exponentially faster than classical computers"
It produces a quantum state proportional to the solution of a sparse, well-conditioned system whose right-hand side can be prepared quickly, and it is fast only if you then need one number or a few samples from that state. A fair classical comparison must be given the same access and asked the same question. When it is, the gap can shrink to polynomial or vanish.
:::

## Dequantization

The fine print has a classical counterpart. Many quantum machine-learning algorithms assume that data sits in a structure that lets the quantum computer prepare states such as $|b\rangle$ quickly. The same structure also lets a classical computer **sample** entries of $b$ with probability $|b_i|^2/\|b\|^2$.

In 2018 Ewin Tang used exactly this access to give a classical algorithm for recommendation systems, the problem of suggesting products from a matrix of user preferences, that runs in time polylogarithmic in the matrix size, like the quantum algorithm of Iordanis Kerenidis and Anupam Prakash it was compared with. The classical running time had large polynomial factors, so the quantum algorithm was still faster in a polynomial sense, but the exponential separation was gone. Similar classical algorithms followed for low-rank linear systems, principal component analysis and other tasks (Lesson 6.5).

The lesson is not that quantum linear algebra is useless. When the matrix is sparse and high-rank, the input is generated by a quantum process, and the output needed is a single expectation value, no dequantization is known, and the problem is as hard as general quantum computation. That is the regime to look for.

::: lab Where this shows up
The methods behind modern linear-systems algorithms, block encodings and the quantum singular value transformation, unify phase estimation, Hamiltonian simulation and amplitude amplification into one framework, and they power the most efficient chemistry algorithms (Lesson 2.4). Applications of linear systems to differential equations, finance and machine learning are active research areas; the survey by Dalzell and colleagues tracks which of them still show an end-to-end advantage once loading and readout are counted.
:::

## Summary

- The quantum linear systems problem takes $|b\rangle$ and a simulable Hermitian $A$ with condition number $\kappa$, and outputs the state $|x\rangle \propto A^{-1}|b\rangle$.
- HHL uses phase estimation to write eigenvalues into a register, a controlled rotation to put amplitude $C/\lambda_j$ on an ancilla, and post-selection on the ancilla. The success probability is at least about $1/\kappa^2$; amplitude amplification brings the cost to about $\kappa$ rounds.
- The best algorithms run in time about $\kappa\log(1/\varepsilon)$ times the cost of applying $A$, and polylogarithmic in $N$.
- Four caveats decide whether this is a speed-up: fast input, a sparse or block-encoded matrix, small $\kappa$, and a question about $|x\rangle$ answered by a few measurements.
- With the same sampling access, classical algorithms match several claimed exponential speed-ups for low-rank problems. Sparse, high-rank problems with quantum inputs remain hard classically.

## Exercises

::: exercise 1 · Warm-up
For $A = \mathrm{diag}(1, 1/4)$ and $|b\rangle = \frac{1}{\sqrt2}(|0\rangle + |1\rangle)$, find $|x\rangle$ and $\kappa$.

::: solution
$A^{-1}|b\rangle = \frac{1}{\sqrt2}(|0\rangle + 4|1\rangle)$, normalised $|x\rangle = \frac{1}{\sqrt{17}}(|0\rangle + 4|1\rangle)$. $\kappa = 4$.
:::
:::

::: exercise 2 · Warm-up
In Exercise 1, with $C = 1/4$, what is the probability that the ancilla reads 1?

::: solution
$p = \frac12\cdot\frac{(1/4)^2}{1^2} + \frac12\cdot\frac{(1/4)^2}{(1/4)^2} = \frac{1}{32} + \frac12 = \frac{17}{32} \approx 0.53$.
:::
:::

::: exercise 3 · Core
Show that $p \geq C^2$ for any $|b\rangle$ when all $|\lambda_j| \leq 1$, and that $p = C^2$ when $|b\rangle$ is an eigenvector with eigenvalue 1. With $C = 1/\kappa$, how many amplitude-amplification rounds does the worst case need for $\kappa = 1000$?

::: solution
$p = \sum_j|\beta_j|^2C^2/\lambda_j^2 \geq C^2\sum_j|\beta_j|^2 = C^2$ since $\lambda_j^2 \le 1$; equality needs all weight on $|\lambda_j| = 1$. For $\kappa = 1000$, $p = 10^{-6}$, and amplitude amplification needs about $\frac{\pi}{4}\cdot 1000 \approx 785$ rounds.
:::
:::

::: exercise 4 · Core
The output $|x\rangle$ has $N = 2^{30}$ entries. How many runs, roughly, are needed to estimate every $|x_i|^2$ to within $\pm 10^{-12}$? What kind of question about $x$ avoids this cost?

::: solution
An average entry has $|x_i|^2 \approx 2^{-30} \approx 10^{-9}$. Estimating each to $\pm10^{-12}$ needs relative precision $10^{-3}$, so about $10^6$ samples landing on each entry, or about $10^{15}$ runs in total. A question answered by an expectation value $\langle x|M|x\rangle$ to fixed precision needs only of order $1/\varepsilon^2$ runs, independent of $N$.
:::
:::

::: exercise 5 · Core
A finite-difference Laplacian on a grid of $N$ points in $d$ dimensions has condition number of order $N^{2/d}$. For $d = 3$ and $N = 10^9$, what is $\kappa$, and what does that do to the "log $N$" running time?

::: solution
$\kappa \approx (10^9)^{2/3} = 10^6$. The running time is at least of order $\kappa$ times the cost of applying $A$, so about a million rounds of Hamiltonian simulation, each with many gates: polynomial in $N$, not logarithmic. Classical solvers with good preconditioners compete well in this regime.
:::
:::

::: exercise 6 · Challenge
Explain why the controlled rotation cannot simply multiply each amplitude by $1/\lambda_j$ with a unitary. Then show that if the eigenvalue register were left entangled (step 3 skipped), measuring the ancilla would still succeed with the same probability, but the system register would not be in $|x\rangle$.

::: solution
Multiplying by $1/\lambda_j$ changes the norm of the state unless all $|\lambda_j| = 1$, and unitaries preserve norms. Placing $C/\lambda_j$ on one branch of an ancilla keeps the total norm, at the price of post-selection. If the register is not uncomputed, the post-selected state is $\sum_j \frac{C\beta_j}{\lambda_j}|u_j\rangle|\tilde\lambda_j\rangle$, normalised. The success probability is the same sum $\sum_j|\beta_j|^2C^2/\lambda_j^2$, but tracing out the register leaves a mixture of the $|u_j\rangle$ with weights $\propto|\beta_j|^2/\lambda_j^2$, with no coherence between them: the relative phases that make $|x\rangle$ are lost.
:::
:::

::: exercise 7 · Challenge
Given sampling access to a vector $v$ (you can sample $i$ with probability $|v_i|^2/\|v\|^2$ and query $v_i$), show that you can estimate $\langle v, w\rangle$ for any vector $w$ you can query, with additive error $\varepsilon\|v\|\|w\|$, using about $1/\varepsilon^2$ samples. Why is this the key step in dequantization?

::: solution
Sample $i$ from $|v_i|^2/\|v\|^2$ and output $Z = \frac{w_i\|v\|^2}{v_i}$. Then $\mathbb E[Z] = \sum_i \frac{|v_i|^2}{\|v\|^2}\cdot\frac{w_i\|v\|^2}{v_i} = \sum_i \bar v_i w_i$ for real $v$, and $\mathbb E[|Z|^2] = \|v\|^2\|w\|^2$. Averaging $1/\varepsilon^2$ samples gives standard deviation $\varepsilon\|v\|\|w\|$. Inner products like this are what quantum algorithms extract from states such as $|x\rangle$; when the inputs are low-rank, a classical computer with the same sampling access can estimate them with cost independent of $N$, which is the core of Tang's method.
:::
:::
