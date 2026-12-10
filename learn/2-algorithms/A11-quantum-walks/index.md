---
id: A11
title: Quantum walks
slug: quantum-walks
headline: ["A random walk without the randomness,", "spreading t steps in t steps."]
dek: "Random walks power classical algorithms from sampling to search. Their quantum version replaces the coin flip with a unitary coin and lets the walker's paths interfere. The result spreads quadratically faster on a line, crosses some graphs exponentially faster than any classical algorithm, and gives a design method for search algorithms such as element distinctness. This lesson builds discrete-time and continuous-time quantum walks, shows where the speed-ups come from, and explains why measuring the walker turns it back into a classical one."
keywords: ["quantum walk", "quantum random walk", "coined quantum walk", "Hadamard walk", "continuous-time quantum walk", "ballistic spreading", "glued trees", "element distinctness", "Szegedy walk", "hitting time", "spatial search", "decoherence"]
level: L2
minutes: 45
date: 2026-12-10
before: "Lesson 2.6 for Grover search, Lesson 2.8 for evolution under a Hamiltonian, and Lesson 0.5 for probability distributions and their spread."
prereqs: [A06, A08]
objectives:
  - Define the coined discrete-time quantum walk on a line and compute its first few steps by hand
  - Explain why the quantum walk spreads like t while the classical walk spreads like √t, and why measurement removes the difference
  - Define the continuous-time quantum walk on a graph and relate it to Hamiltonian simulation
  - Describe the glued-trees speed-up and walk-based search, including element distinctness in N^(2/3) queries
posts: []
reading:
  - ref: kempe-2003
    where: "The sections on the walk on the line and on continuous-time walks"
    why: "A clear introduction to discrete and continuous walks, with the line, the hypercube and early algorithms."
  - ref: aharonov-1993
    where: "The whole paper"
    why: "The paper that introduced quantum random walks, as a physical effect of a spin-dependent displacement."
  - ref: nayak-vishwanath-2000
    where: "The introduction and the analysis of the Hadamard walk"
    why: "The exact analysis of the Hadamard walk on the line, including its spread of about t/√2."
  - ref: childs-2003
    where: "The introduction and the construction of the graph"
    why: "The glued-trees graph, where a quantum walk finds the exit exponentially faster than any classical algorithm."
  - ref: ambainis-2007
    where: "The introduction and the description of the algorithm"
    why: "Element distinctness in N^(2/3) queries, the first major search algorithm built from a quantum walk."
quiz:
  - q: "How does the spread (standard deviation) of the Hadamard walk on a line grow with the number of steps $t$?"
    options: ["Like $\\sqrt t$", "It stays constant", "Like $t^2$", "Like $t$"]
    answer: 3
    why: "Interference pushes probability outwards: the spread is about $0.54\\,t$, against $\\sqrt t$ for the classical walk."
  - q: "Why does the discrete-time walk on a line need a coin qubit?"
    options: ["To make the walk random", "Without one, a unitary nearest-neighbour step that is the same at every site can only shift the walker or leave it in place", "To measure the position", "To slow the walk down"]
    answer: 1
    why: "Unitarity forces a coinless, translation-invariant step to have a single nonzero amplitude. The coin gives the walker an internal state to carry the direction."
  - q: "What did Childs and colleagues show with the glued-trees graph?"
    options: ["That quantum walks are universal", "A quadratic speed-up for search", "A quantum walk crosses it in polynomial time, while every classical algorithm needs exponentially many queries", "That quantum walks spread like √t"]
    answer: 2
    why: "The walk moves through the graph's levels like a walk on a line. A classical algorithm gets lost in the exponentially many vertices in the middle."
  - q: "How many queries does Ambainis's quantum walk algorithm need for element distinctness on $N$ items?"
    options: ["About $N^{2/3}$", "About $N^{3/4}$", "About $N$", "About $\\log N$"]
    answer: 0
    why: "It walks on subsets of about $N^{2/3}$ items, and this matches a known lower bound. Classical algorithms need about $N$ queries."
  - q: "What happens if the coin of a discrete-time walk is measured after every step?"
    options: ["The walk speeds up", "The walk stops", "The walker spreads like $t^2$", "It becomes the classical random walk"]
    answer: 3
    why: "Each measurement collapses the walker to a single site with a definite coin. The next step then moves it left or right with probability 1/2, as in the classical walk."
---

In 1993 Yakir Aharonov, Luiz Davidovich and Nicim Zagury published a short paper in *Physical Review A* called *Quantum random walks*. They imagined a particle with spin, displaced left or right depending on its spin, and showed that with the right measurements the particle could end up much further from its start than a classical random walker. They were describing a physical effect. Within a decade the idea had become a tool for designing algorithms.
{: .lead-in }

In 1998 Edward Farhi and Sam Gutmann used a continuous-time version to search decision trees. In 2003 Andrew Childs and colleagues found a graph that a quantum walk crosses exponentially faster than any classical algorithm can, and Andris Ambainis used a walk to solve element distinctness with fewer queries than any method based on Grover search. Quantum walks have since become one of the standard ways to design quantum algorithms, alongside the Fourier transform and amplitude amplification.

## The classical walk

A walker on the integers flips a fair coin at each step and moves left on heads, right on tails. After $t$ steps its position is a sum of $t$ independent $\pm1$ steps, with mean 0 and standard deviation $\sqrt t$. To travel a distance $d$ takes about $d^2$ steps. Classical algorithms based on random walks, for sampling, counting and search, are limited by this diffusive spreading and by how quickly the walk mixes.

## The coined quantum walk

A quantum walker on a line needs more than a position. Its state lives in
$$\mathcal H = \mathcal H_{\text{position}} \otimes \mathcal H_{\text{coin}}, \qquad |x\rangle|c\rangle, \quad c \in \{0, 1\}.$$

::: definition Discrete-time quantum walk on a line
Each step applies a **coin** unitary $C$ to the coin qubit, then a **shift** that moves the walker according to the coin:
$$S|x\rangle|0\rangle = |x-1\rangle|0\rangle, \qquad S|x\rangle|1\rangle = |x+1\rangle|1\rangle .$$
After $t$ steps the state is $\big(S(I\otimes C)\big)^t|0\rangle|c_0\rangle$. With $C = H$ this is the **Hadamard walk**.
:::

The evolution is unitary and deterministic. Randomness appears only when the position is measured at the end, with probability $P_t(x) = \sum_c|\langle x, c|\psi_t\rangle|^2$.

For the first two steps, starting from $|0\rangle|0\rangle$, the distribution matches the classical one: probabilities $\frac14, \frac12, \frac14$ on $-2, 0, 2$. At the third step paths begin to cancel. The Hadamard gate has a minus sign for $|1\rangle$, so two paths reaching the same site with the same coin can arrive with opposite signs, and the walker's probability shifts away from the centre.

::: result Ballistic spreading
For the Hadamard walk the probability is spread nearly evenly over $[-t/\sqrt2,\, t/\sqrt2]$, with peaks near the ends, and the standard deviation grows like $t$, about $0.54\,t$ for large $t$.
:::

Ashwin Nayak and Ashvin Vishwanath derived this exactly in 2000. A walker that covers distance $d$ in about $d$ steps instead of $d^2$ is the simplest quadratic speed-up a quantum walk offers.

<figure class="wg-fig">
<div class="wg" data-widget="walk"><p class="wg-alt">Interactive comparison of a quantum walk and a classical random walk on a line of 201 sites. A slider sets the number of steps from 0 to 100. The top chart shows the position distribution of the Hadamard walk in green, with dashed lines at plus and minus t over root 2; the bottom chart shows the binomial distribution of the classical walk in grey. A segmented control chooses the starting coin, either the symmetric (|0⟩ + i|1⟩)/√2 or |0⟩. A second slider sets a chance of measuring the coin at each step, from 0 to 1, and then the top chart shows an average over 100 runs. Readouts give the standard deviation of both distributions.</p></div>
<figcaption><b>Try it.</b> Move the steps to 100: the classical walker spreads about 10 sites, the quantum one about 54, with most of its probability near the edges. Switch the coin to |0⟩ and the walk leans to one side. Then raise the chance of measuring the coin towards 1 and watch the green distribution collapse into the grey bell shape.</figcaption>
</figure>

### Why the coin

Without a coin, a step that is the same at every site could send $|x\rangle$ to $a|x-1\rangle + b|x\rangle + c|x+1\rangle$. Unitarity requires the images of different sites to be orthogonal, and this forces two of $a, b, c$ to vanish (Exercise 6). The only coinless walks are a fixed shift or doing nothing. The coin gives the walker an internal state that remembers which way it is going.

### Decoherence

If the coin is measured after every step, the walker collapses to a single site with a definite coin. The next step sends it left or right with probability $\frac12$ each, and the walk is exactly the classical one. Partial measurement, or noise that acts like it, interpolates between the two. The speed-up comes from coherence across many paths, and it disappears as quickly as the coherence does.

## Continuous-time walks

Farhi and Gutmann's version has no coin. For a graph with adjacency matrix $A$, it uses $A$ as a Hamiltonian.

::: definition Continuous-time quantum walk
The state of a walker on the vertices of a graph evolves as
$$|\psi(t)\rangle = e^{-iAt}|\psi(0)\rangle .$$
Some versions use the graph Laplacian $A - D$, where $D$ is the diagonal matrix of degrees. For a regular graph $D$ is a multiple of the identity, and the two versions differ only by a global phase.
:::

This is Hamiltonian evolution, so for a sparse graph whose edges can be computed it can be run with the methods of Lesson 2.8. The classical analogue is the continuous-time random walk $p(t) = e^{(A - D)t}p(0)$, which spreads diffusively and converges to a stationary distribution. The quantum walk never converges: it is unitary, so its distribution keeps oscillating, and only its time average settles.

## An exponential speed-up

Take two complete binary trees of depth $n$. Glue their leaves together through a random cycle that alternates between the two sets of leaves, so every leaf has degree 3. Start at the root of one tree, labelled ENTRANCE; the goal is to find the root of the other, EXIT. Vertex names are random, and the graph is given as an oracle that returns the neighbours of a named vertex.

::: result Glued trees
A continuous-time quantum walk started at ENTRANCE reaches EXIT with probability at least an inverse polynomial in $n$ after time polynomial in $n$. Every classical algorithm needs a number of queries exponential in $n$ to find EXIT with non-negligible probability.
:::

The reason is symmetry. Group vertices by their distance from ENTRANCE: the walk, started at a symmetric state, stays in the span of the uniform superpositions over each level, and on those $2n + 2$ states it behaves like a walk on a line. It moves through the levels ballistically. A classical walker, or any classical algorithm, is drawn into the middle, where there are about $2^n$ vertices and nothing distinguishes the way forward from the way back.

This is an oracle separation, like Simon's problem (Lesson 2.2): it shows what quantum walks can do, without a practical problem attached.

## Walks for search

Classical search by random walk works like this: walk on a graph whose vertices are candidate solutions, and check each vertex visited. The cost is set by the **hitting time**, the expected time to reach a marked vertex. Two results turned this into a quantum method.

**Element distinctness.** Given $N$ items, decide whether two are equal. Classically this needs about $N$ queries. Grover search over pairs gives no gain, since there are $N^2$ pairs. Ambainis walked on subsets of the items, of size $r$, keeping the queried values of the current subset in memory. A step swaps one item in and one out, at the cost of one query; a subset is marked if it contains a colliding pair. Choosing $r \approx N^{2/3}$ gives an algorithm with about $N^{2/3}$ queries, which matches a known lower bound.

**Szegedy's quantisation.** In 2004 Mario Szegedy gave a general way to turn a symmetric classical Markov chain into a quantum walk that detects a marked vertex in about the square root of the classical hitting time. Later work combined the two ideas into a framework that lets you read off the cost of a walk-based search from three numbers: the cost of setting up the walk, the cost of one step, and the fraction of marked vertices (Exercise 7).

::: pitfall "A quantum walk is a random walk driven by quantum randomness"
A quantum walk has no randomness until the final measurement. Its evolution is unitary, its paths interfere, and it does not converge to a stationary distribution the way a classical walk does. Calling it random suggests a faster coin; the speed-ups come from interference between paths, and measuring along the way destroys them.
:::

::: lab Where this shows up
Quantum walks are a universal model: Andrew Childs showed in 2009 that any quantum computation can be encoded as a continuous-time walk on a sparse graph of bounded degree. Walks have been demonstrated in many platforms, including single neutral atoms moved through a spin-dependent optical lattice by Michał Karski and colleagues in 2009, photons in waveguide arrays, and trapped ions. In algorithm design, walk-based search remains the standard route to polynomial speed-ups for problems with structure that Grover search ignores, such as finding collisions, triangles in graphs and marked vertices on grids.
:::

## Summary

- A coined quantum walk evolves a walker with a coin qubit by alternating a coin unitary and a coin-dependent shift. Its evolution is unitary; randomness enters only at measurement.
- The Hadamard walk spreads like $t$, about $0.54\,t$, against $\sqrt t$ classically, because paths interfere. Measuring the coin each step gives back the classical walk.
- A continuous-time quantum walk evolves under the adjacency matrix of a graph, which makes it a Hamiltonian simulation problem.
- On the glued-trees graph a quantum walk finds the exit in polynomial time, while classical algorithms need exponentially many queries.
- Walk-based search solves element distinctness in about $N^{2/3}$ queries, and Szegedy's construction gives a square-root speed-up over classical hitting times for detecting marked vertices.

## Exercises

::: exercise 1 · Warm-up
Start the Hadamard walk at $|0\rangle|0\rangle$. Compute the state after one and two steps, and the position probabilities after two steps. Compare with the classical walk.

::: solution
One step: $H|0\rangle = \frac{1}{\sqrt2}(|0\rangle + |1\rangle)$, then shift: $\frac{1}{\sqrt2}(|{-1}\rangle|0\rangle + |1\rangle|1\rangle)$. Two steps: $\frac12\big(|{-2}\rangle|0\rangle + |0\rangle|1\rangle + |0\rangle|0\rangle - |2\rangle|1\rangle\big)$. Probabilities $\frac14, \frac12, \frac14$ at $-2, 0, 2$, the same as the classical walk.
:::
:::

::: exercise 2 · Warm-up
After 10,000 steps, about how far has a classical walker typically moved? About how far has a Hadamard walker? How many steps would each need to have a spread of 1,000 sites?

::: solution
Classical spread $\sqrt{10^4} = 100$; quantum about $0.54\times10^4 \approx 5{,}400$. A spread of 1,000 needs $10^6$ classical steps and about $1{,}000/0.54 \approx 1{,}850$ quantum steps.
:::
:::

::: exercise 3 · Core
Continue Exercise 1 for a third step. Show that the amplitude of $|1\rangle|1\rangle$ is zero, and find the position probabilities. Which way does the walk lean, and why?

::: solution
The third step gives $\frac{1}{2\sqrt2}\big(|{-3}\rangle|0\rangle + |{-1}\rangle|1\rangle + 2|{-1}\rangle|0\rangle - |1\rangle|0\rangle + |3\rangle|1\rangle\big)$; the two paths into $|1\rangle|1\rangle$ arrive with amplitudes $-\frac{1}{2\sqrt2}$ and $+\frac{1}{2\sqrt2}$ and cancel. Probabilities: $\frac18, \frac58, \frac18, \frac18$ at $-3, -1, 1, 3$, against $\frac18, \frac38, \frac38, \frac18$ classically. The walk leans left because the Hadamard gives a minus sign only to the coin-1 (right-moving) component, which causes destructive interference on that side. Starting with the coin $(|0\rangle + i|1\rangle)/\sqrt2$ makes the walk symmetric.
:::
:::

::: exercise 4 · Core
Show that measuring the coin after every step of the Hadamard walk, starting from $|0\rangle|0\rangle$, gives exactly the classical random walk.

::: solution
By induction, before each step the state is $|x\rangle|c\rangle$ for a definite site and coin. The coin step gives $|x\rangle\frac{1}{\sqrt2}(|0\rangle \pm |1\rangle)$, the shift gives $\frac{1}{\sqrt2}(|x-1\rangle|0\rangle \pm |x+1\rangle|1\rangle)$, and measuring the coin gives $|x-1\rangle|0\rangle$ or $|x+1\rangle|1\rangle$ with probability $\frac12$ each. So the walker moves $\pm1$ with equal probability, independently at each step.
:::
:::

::: exercise 5 · Core
Run the continuous-time quantum walk on the graph with two vertices and one edge, starting at vertex 0. Find the probability of being at vertex 1 at time $t$. Compare with the classical continuous-time walk.

::: solution
$A = X$, so $e^{-iXt}|0\rangle = \cos t|0\rangle - i\sin t|1\rangle$ and $P_1(t) = \sin^2 t$, which oscillates forever and reaches 1 at $t = \pi/2$. The classical walk has generator $A - D = X - I$ and gives $P_1(t) = \frac12(1 - e^{-2t})$, which rises steadily to $\frac12$ and never exceeds it.
:::
:::

::: exercise 6 · Challenge
Suppose a step on the integers acts as $U|x\rangle = a|x-1\rangle + b|x\rangle + c|x+1\rangle$ for every $x$, with the same $a, b, c$. Show that if $U$ is unitary then exactly one of $a, b, c$ is nonzero.

::: solution
Images of different sites must be orthogonal. $U|x\rangle$ and $U|x+2\rangle$ overlap only at $x+1$, giving $\bar a c = 0$. $U|x\rangle$ and $U|x+1\rangle$ overlap at $x$ and $x+1$, giving $\bar a b + \bar b c = 0$. If $a = 0$, then $\bar bc = 0$, so $b = 0$ or $c = 0$. If $a \neq 0$, then $c = 0$ and $\bar ab = 0$ forces $b = 0$. Either way at most one coefficient is nonzero, and normalisation makes exactly one nonzero, with modulus 1. The step is a phase times a shift by $-1$, $0$ or $+1$.
:::
:::

::: exercise 7 · Challenge
The framework for walk-based search gives a cost of about $S + \frac{1}{\sqrt\varepsilon}\Big(\frac{U}{\sqrt\delta} + C\Big)$ queries, where $S$ is the set-up cost, $U$ the cost of one step, $C$ the cost of checking whether a vertex is marked, $\varepsilon$ the fraction of marked vertices and $\delta$ the spectral gap of the walk. For element distinctness on subsets of size $r$, take $S = r$, $U = 1$, $C = 0$, $\varepsilon \approx (r/N)^2$ and $\delta \approx 1/r$. Find the best $r$ and the total cost.

::: solution
The cost is $r + \frac{N}{r}\sqrt r = r + \frac{N}{\sqrt r}$. Setting the derivative $1 - \frac{N}{2r^{3/2}}$ to zero gives $r \approx N^{2/3}$, up to a constant, and then both terms are about $N^{2/3}$. Checking is free because the subset's values are stored as the walk moves, so a collision inside the subset can be seen without new queries.
:::
:::
