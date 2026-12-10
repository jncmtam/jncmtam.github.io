---
id: I06
title: Von Neumann entropy
slug: von-neumann-entropy
headline: ["How many qubits does a quantum source really need?", "Its entropy says."]
dek: "Shannon's entropy counts the bits needed to store the output of a random source. Its quantum counterpart, defined by John von Neumann two decades before Shannon's paper, counts the qubits needed to store a quantum source, and measures how mixed a state is and how entangled a pure state of two systems is. This lesson defines the von Neumann entropy, works out its basic properties, proves the compression theorem in outline, and shows the first place quantum information parts ways with classical: a conditional entropy that can be negative."
keywords: ["von Neumann entropy", "Shannon entropy", "quantum data compression", "Schumacher compression", "typical subspace", "entanglement entropy", "subadditivity", "strong subadditivity", "conditional entropy", "quantum mutual information", "relative entropy", "qubit"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 3.1 for density matrices and their eigenvalues, and Lesson 3.2 for reduced states and the Schmidt decomposition. Some familiarity with Shannon entropy helps."
prereqs: [I02]
objectives:
  - Compute the von Neumann entropy from a state's eigenvalues, and state its range and when it is 0 or maximal
  - Explain why the entropy of a mixture of non-orthogonal states is less than the entropy of the labels
  - Describe Schumacher compression and why it needs about S(ρ) qubits per copy
  - Compute conditional entropy and mutual information for two qubits, and interpret a negative conditional entropy
posts: []
reading:
  - ref: nielsen-chuang
    where: "Chapter 11, Entropy and information, Sections 11.3 and 11.4, and Section 12.2 on compression"
    why: "Definitions, properties with proofs, and Schumacher's theorem."
  - ref: preskill-ch5
    where: "The sections on Shannon entropy, von Neumann entropy and quantum data compression"
    why: "A connected derivation of classical and quantum compression, with the typical subspace argument in full."
  - ref: schumacher-1995
    where: "The introduction and the statement of the coding theorem"
    why: "The paper that proved quantum data compression and introduced the word qubit."
  - ref: wilde-2011
    where: "Chapter 11, Quantum information and entropy"
    why: "Entropy inequalities and their uses, at a modern pace."
quiz:
  - q: "The von Neumann entropy of a qubit with Bloch vector of length $r$ is"
    options: ["$H\\big(\\tfrac{1+r}{2}\\big)$, the binary entropy of its larger eigenvalue", "$r$", "$1 - r^2$", "$\\log_2(1 + r)$"]
    answer: 0
    why: "The eigenvalues are $\\frac{1\\pm r}{2}$, and the entropy is the Shannon entropy of the eigenvalues."
  - q: "A source emits $|0\\rangle$ or $|+\\rangle$ with probability $\\frac12$ each. Compared with $H(\\tfrac12) = 1$ bit, the entropy of the source's state is"
    options: ["Equal to 1", "Larger than 1", "Zero", "Smaller than 1, about 0.60"]
    answer: 3
    why: "The average state has Bloch vector of length $\\cos45^\\circ \\approx 0.71$, so $S = H(0.854) \\approx 0.60$. Overlapping states are partly the same, so less needs to be stored."
  - q: "Two qubits are in a Bell state. What is $S(A|B) = S(AB) - S(B)$?"
    options: ["0", "1", "$-1$", "2"]
    answer: 2
    why: "$S(AB) = 0$ for a pure state and $S(B) = 1$ for a maximally mixed qubit. A negative conditional entropy signals entanglement."
  - q: "What is the maximum von Neumann entropy of a state of $n$ qubits?"
    options: ["1 bit", "$2^n$ bits", "$n$ bits, for the maximally mixed state", "$\\log_2 n$ bits"]
    answer: 2
    why: "The dimension is $2^n$ and $S \\leq \\log_2 d$, with equality for $I/d$."
  - q: "Schumacher compression of $n$ copies of $\\rho$ uses about"
    options: ["$n\\,S(\\rho)$ qubits, by keeping only the typical subspace", "$n$ qubits always", "$n\\,H(p)$ qubits for the preparation probabilities $p$", "$\\log_2 n$ qubits"]
    answer: 0
    why: "For large $n$, the state of $n$ copies is almost entirely inside a subspace of dimension about $2^{nS(\\rho)}$, so that many qubits suffice with fidelity approaching 1."
---

In 1995 Benjamin Schumacher published a paper in *Physical Review A* titled simply "Quantum coding". It answered a question nobody had stated precisely before: if a source produces quantum states, how small can its output be squeezed? His answer was a quantity John von Neumann had written down in 1927 for the thermodynamics of quantum ensembles, two decades before Claude Shannon's theory of information.
{: .lead-in }

The paper also needed a name for the unit it counted, and introduced one. Schumacher credited the word **qubit** to a conversation with William Wootters, and it has been the word ever since. This lesson is about the quantity his theorem rests on.

## The definition

::: definition Von Neumann entropy
The **von Neumann entropy** of a density matrix $\rho$ is
$$S(\rho) = -\mathrm{Tr}\,\rho\log_2\rho = -\sum_i\lambda_i\log_2\lambda_i ,$$
where $\lambda_i$ are the eigenvalues of $\rho$, and $0\log0 = 0$. It is measured in bits.
:::

It is the Shannon entropy of the eigenvalues. So it inherits:

- $S(\rho) = 0$ exactly when $\rho$ is pure.
- $S(\rho) \leq \log_2 d$ in dimension $d$, with equality only for $I/d$. For $n$ qubits the maximum is $n$.
- $S(U\rho U^\dagger) = S(\rho)$: unitaries do not change it.
- For a qubit with Bloch vector of length $r$, the eigenvalues are $\frac{1\pm r}{2}$ and $S = H\big(\frac{1+r}{2}\big)$, where $H$ is the binary entropy.

## Mixtures of overlapping states

Suppose a source emits $|\psi_1\rangle$ with probability $p$ and $|\psi_2\rangle$ otherwise. The labels carry $H(p)$ bits of uncertainty. The source's state is $\rho = p|\psi_1\rangle\langle\psi_1| + (1-p)|\psi_2\rangle\langle\psi_2|$.

::: result Entropy of a mixture
For an ensemble $\{p_x, \rho_x\}$,
$$\sum_xp_xS(\rho_x) \;\leq\; S\Big(\sum_xp_x\rho_x\Big) \;\leq\; H(p) + \sum_xp_xS(\rho_x).$$
The first inequality is concavity. The upper bound is reached only when the $\rho_x$ have orthogonal supports. For pure states, $S(\rho) \leq H(p)$.
:::

When the states overlap, they are partly the same state, and there is less to store than the labels suggest.

<figure class="wg-fig">
<div class="wg" data-widget="info" data-mode="entropy"><p class="wg-alt">Interactive picture of a mixture of two pure qubit states. The disc is the x–z slice of the Bloch ball, with the two states as white dots symmetric about the z axis and their mixture as a green dot on the segment between them. Sliders set the angle between the states and the probability of the first. A chart below plots the entropy S against the length of the Bloch vector, with the mixture's point marked and a dashed line at the Shannon entropy H(p) of the labels. Readouts give H(p), S(ρ), and the number of qubits needed to store 1,000 copies.</p></div>
<figcaption><b>Try it.</b> Set the angle to 180°: the states are orthogonal and S(ρ) equals H(p). Close the angle: the green dot moves outward, towards the surface, and S(ρ) drops below the dashed line. At 0° the two states coincide and nothing needs storing, whatever the labels.</figcaption>
</figure>

## Schumacher compression

Take $n$ copies of a qubit source with state $\rho = \sum_i\lambda_i|e_i\rangle\langle e_i|$. In the eigenbasis, $\rho^{\otimes n}$ is a probability distribution over strings of $n$ eigenvectors, the same as $n$ independent coin tosses with probabilities $\lambda_i$. By the law of large numbers, almost all the weight sits on **typical** strings, whose numbers of each outcome are close to $n\lambda_i$. There are about $2^{nS(\rho)}$ of them.

::: result Schumacher's theorem
For large $n$, $n$ copies of $\rho$ can be compressed into about $nS(\rho)$ qubits and decompressed with fidelity approaching 1. Fewer than $n(S(\rho) - \varepsilon)$ qubits cannot achieve high fidelity.
:::

The encoder projects onto the **typical subspace** spanned by typical strings and maps it into $nS(\rho)$ qubits; the decoder maps back. Projection fails with small probability, and the fidelity loss vanishes as $n$ grows. For the source in the quiz, $|0\rangle$ or $|+\rangle$ with equal probability, $S \approx 0.60$, so 1,000 emissions fit into about 601 qubits. No measurement is made of which state was sent: the compression works on unknown states.

## Two systems

For a state $\rho_{AB}$, write $S(A) = S(\rho_A)$, $S(B) = S(\rho_B)$ and $S(AB) = S(\rho_{AB})$.

::: definition Conditional entropy and mutual information
$$S(A|B) = S(AB) - S(B), \qquad I(A{:}B) = S(A) + S(B) - S(AB).$$
:::

For a pure state $|\psi\rangle_{AB}$, the Schmidt decomposition (Lesson 3.2) gives $S(A) = S(B)$, the **entanglement entropy**. Then $S(AB) = 0$, so
$$S(A|B) = -S(B) \leq 0 .$$
Classically, $H(A|B) \geq 0$ always: knowing $B$ cannot leave negative uncertainty about $A$. Quantum mechanically, $S(A|B)$ is negative for every entangled pure state, and $-1$ for a Bell pair, which has $I(A{:}B) = 2$, twice the classical maximum for one bit each.

::: result Entropy inequalities
- **Subadditivity:** $S(AB) \leq S(A) + S(B)$, so $I(A{:}B) \geq 0$.
- **Araki–Lieb:** $|S(A) - S(B)| \leq S(AB)$.
- **Strong subadditivity:** $S(ABC) + S(B) \leq S(AB) + S(BC)$, proved by Elliott Lieb and Mary Beth Ruskai in 1973.
:::

Strong subadditivity is the deepest of the three and underlies most later results, including the Holevo bound of Lesson 3.7.

::: pitfall "Entropy measures the information in a quantum state"
The entropy of a pure state is zero, yet a pure state on $n$ qubits needs $2^n$ amplitudes to describe. Entropy measures uncertainty about which state was prepared from a source, and the cost of storing a source's output. It says nothing about how much classical description a single known state needs, and for a part of an entangled system it measures entanglement, not ignorance.
:::

::: lab Where this shows up
Entanglement entropy is the standard diagnostic for whether a quantum state is hard to simulate classically. Matrix product state methods, such as those used in classical simulation of circuits and in quantum chemistry, need memory that grows exponentially with the entanglement entropy across each cut. Experiments on many-qubit devices have measured the second Rényi entropy, $-\log_2\mathrm{Tr}\rho_A^2$, a cousin of $S$ that can be estimated from randomized measurements, to watch entanglement spread after a quench.
:::

## Summary

- $S(\rho) = -\mathrm{Tr}\rho\log_2\rho$ is the Shannon entropy of the eigenvalues: 0 for pure states, at most $\log_2 d$.
- A mixture of overlapping pure states has entropy below the Shannon entropy of the labels.
- Schumacher: $n$ copies of $\rho$ compress into about $nS(\rho)$ qubits, using the typical subspace, and no fewer.
- For a pure state of two systems, $S(A) = S(B)$ measures entanglement, and $S(A|B) = -S(B)$ is negative.
- Subadditivity, the Araki–Lieb inequality and strong subadditivity constrain the entropies of parts and wholes.

## Exercises

::: exercise 1 · Warm-up
Compute $S$ for $|0\rangle\langle0|$, for $I/2$, and for $\frac34|0\rangle\langle0| + \frac14|1\rangle\langle1|$.

::: solution
0, 1 and $H(\frac14) = -\frac34\log_2\frac34 - \frac14\log_2\frac14 \approx 0.311 + 0.5 = 0.811$ bits.
:::
:::

::: exercise 2 · Warm-up
A source emits $|0\rangle$ or $|+\rangle$ with probability $\frac12$ each. Find the Bloch vector of $\rho$, its eigenvalues and $S(\rho)$.

::: solution
$\mathbf r = \frac12(0,0,1) + \frac12(1,0,0) = (\frac12, 0, \frac12)$, of length $\frac{1}{\sqrt2}$. Eigenvalues $\frac{1\pm0.707}{2} = 0.854, 0.146$. $S = H(0.854) \approx 0.601$ bits.
:::
:::

::: exercise 3 · Core
Two qubits are in $\cos\theta|00\rangle + \sin\theta|11\rangle$. Find $S(A)$, $S(A|B)$ and $I(A{:}B)$ as functions of $\theta$. For which $\theta$ is $I(A{:}B)$ largest?

::: solution
$\rho_A = \mathrm{diag}(\cos^2\theta, \sin^2\theta)$, so $S(A) = H(\cos^2\theta)$. $S(AB) = 0$, so $S(A|B) = -H(\cos^2\theta)$ and $I(A{:}B) = 2H(\cos^2\theta)$, largest, 2 bits, at $\theta = \frac\pi4$.
:::
:::

::: exercise 4 · Core
Compute $S(A)$, $S(B)$, $S(AB)$ and $I(A{:}B)$ for the classically correlated state $\frac12(|00\rangle\langle00| + |11\rangle\langle11|)$. Compare with the Bell state.

::: solution
$S(A) = S(B) = 1$, $S(AB) = 1$, so $I = 1$ and $S(A|B) = 0$. The Bell state has the same marginals but $S(AB) = 0$, so $I = 2$ and $S(A|B) = -1$. The extra bit of mutual information is quantum: it shows up in correlations in more than one basis.
:::
:::

::: exercise 5 · Core
A source emits each of the three states $|0\rangle$, and $\frac12|0\rangle \pm \frac{\sqrt3}{2}|1\rangle$, with probability $\frac13$ (the "trine" states, 120° apart on a great circle of the Bloch sphere). Find $S(\rho)$ and compare it with $H(p)$.

::: solution
The Bloch vectors are three unit vectors at 120° in a plane; their average is 0, so $\rho = I/2$ and $S = 1$ bit, while $H(p) = \log_23 \approx 1.585$ bits. A qubit cannot hold more than one bit of entropy.
:::
:::

::: exercise 6 · Challenge
Using Schumacher's theorem, estimate how many qubits are needed to store 10,000 emissions of a source producing $|0\rangle$ with probability 0.9 and $|1\rangle$ with probability 0.1. Then answer the same question when the second state is $|+\rangle$ instead of $|1\rangle$.

::: solution
First source: $\rho = \mathrm{diag}(0.9, 0.1)$, $S = H(0.1) \approx 0.469$, so about 4,690 qubits. Second: $\mathbf r = 0.9(0,0,1) + 0.1(1,0,0) = (0.1, 0, 0.9)$, of length $\sqrt{0.82} \approx 0.906$. Eigenvalues $0.953$ and $0.047$; $S \approx H(0.047) \approx 0.274$, so about 2,740 qubits.
:::
:::

::: exercise 7 · Challenge
Use subadditivity and the purification trick to prove the Araki–Lieb inequality $S(A) - S(B) \leq S(AB)$. Hint: purify $\rho_{AB}$ with a system $C$.

::: solution
Let $|\psi\rangle_{ABC}$ purify $\rho_{AB}$. For a pure state of $ABC$, the entropy of any part equals that of its complement: $S(AB) = S(C)$ and $S(A) = S(BC)$. Subadditivity for $BC$ gives $S(BC) \leq S(B) + S(C)$, that is $S(A) \leq S(B) + S(AB)$. Swapping $A$ and $B$ gives the other half.
:::
:::
