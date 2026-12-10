---
id: I07
title: The Holevo bound
slug: the-holevo-bound
headline: ["A qubit has infinitely many states.", "It still carries only one bit."]
dek: "A qubit's state is described by two continuous angles, so it might seem able to hold an unlimited amount of classical data. It cannot. In 1973 Alexander Holevo proved an upper limit on how much classical information can be read out of a quantum system, and the limit for a qubit is one bit. This lesson states the bound, proves it from the entropy inequalities of Lesson 3.6, compares it with what single measurements actually achieve, and shows why superdense coding and quantum random access codes do not break it."
keywords: ["Holevo bound", "Holevo quantity", "Holevo information", "accessible information", "classical-quantum state", "mutual information", "HSW theorem", "classical capacity", "superdense coding", "quantum random access code", "data processing inequality", "amplitude encoding"]
level: L2
minutes: 40
date: 2026-12-11
before: "Lesson 3.6 for von Neumann entropy, mutual information and strong subadditivity."
prereqs: [I06]
objectives:
  - Define the Holevo quantity of an ensemble and compute it for qubit examples
  - State the Holevo bound and derive it from the monotonicity of quantum mutual information
  - Distinguish accessible information, achieved by measuring one copy, from the Holevo quantity, achieved by coding over many copies
  - Explain why n qubits carry at most n bits, and how superdense coding gets 2 bits per qubit with help from entanglement
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 12.1, Quantum states as a carrier of classical information"
    why: "The Holevo bound with a full proof, and examples."
  - ref: preskill-ch5
    where: "The sections on accessible information and the Holevo bound"
    why: "Clear treatment of accessible information against the Holevo quantity, with worked qubit ensembles."
  - ref: holevo-1998
    where: "The introduction"
    why: "Holevo's own account of the capacity theorem that makes his bound achievable."
  - ref: bennett-wiesner-1992
    where: "The whole paper"
    why: "Superdense coding: two classical bits per transmitted qubit, using shared entanglement."
quiz:
  - q: "The Holevo quantity of an ensemble $\\{p_x, \\rho_x\\}$ is"
    options: ["$\\sum_xp_xS(\\rho_x)$", "$H(p)$", "$S\\big(\\sum_xp_x\\rho_x\\big) + H(p)$", "$S\\big(\\sum_xp_x\\rho_x\\big) - \\sum_xp_xS(\\rho_x)$"]
    answer: 3
    why: "The entropy of the average state minus the average entropy of the states. For pure states the second term is zero."
  - q: "Without prior entanglement, $n$ qubits can deliver at most how many bits of classical information?"
    options: ["$2^n$", "$n$", "$2n$", "Unlimited"]
    answer: 1
    why: "$\\chi \\leq S(\\rho) \\leq \\log_2 2^n = n$."
  - q: "Superdense coding sends 2 bits by transmitting one qubit. Why does this not contradict Holevo?"
    options: ["The bound does not apply to Bell states", "The bits are not really classical", "Bob measures two qubits, his own half of a shared Bell pair as well as the one sent, and χ for two qubits is 2", "It needs 2 qubits to be sent"]
    answer: 2
    why: "The qubit Alice sends has reduced state $I/2$ whatever she encodes, so alone it carries nothing. The information is in the joint state of both qubits."
  - q: "For two pure states with overlap $|\\langle\\psi_1|\\psi_2\\rangle| = \\cos(45^\\circ)$ sent with probability $\\frac12$ each, the best measurement along an axis learns 0.40 bits and $\\chi \\approx 0.60$. How can a rate of 0.60 bits per copy be reached?"
    options: ["By coding over many copies and measuring them jointly", "By measuring more carefully", "It cannot", "By cloning the states"]
    answer: 0
    why: "The Holevo–Schumacher–Westmoreland theorem: block codes over many uses, with a collective measurement, achieve χ per use."
  - q: "Amplitude encoding stores $2^n$ numbers in the amplitudes of $n$ qubits. How many bits about them can one measurement extract?"
    options: ["All of them, with enough shots of the same state", "About $2^n$", "Exactly one number", "At most $n$"]
    answer: 3
    why: "The Holevo bound caps the readout at $n$ bits per copy. More copies help only by preparing the state again, which takes its own cost each time."
---

In 1973 Alexander Holevo, a mathematician in Moscow, published a short paper in the Soviet journal *Problems of Information Transmission*. Communication engineers in the 1960s had asked how much information a light signal could carry once quantum effects were taken into account. Holevo proved an upper limit that holds whatever measurement the receiver makes.
{: .lead-in }

The limit says that quantum states, despite their continuous parameters, carry no more readable classical information than classical systems of the same size. It was another two decades before Holevo, and independently Benjamin Schumacher and Michael Westmoreland, showed that the limit can be reached by coding. This lesson is about that bound and what it allows.

## The setting

Alice chooses a message $x$ with probability $p_x$ and sends Bob the state $\rho_x$. Bob makes a measurement and gets an outcome $Y$. How much can $Y$ tell him about $X$? The answer for a given measurement is the mutual information $I(X{:}Y)$, and the best over all measurements is the **accessible information**.

::: definition Holevo quantity
For an ensemble $\{p_x, \rho_x\}$ with average $\rho = \sum_xp_x\rho_x$,
$$\chi = S(\rho) - \sum_xp_xS(\rho_x).$$
For pure states, $\chi = S(\rho)$.
:::

::: result Holevo bound
For every measurement Bob can make,
$$I(X{:}Y) \;\leq\; \chi \;\leq\; H(X).$$
Also $\chi \leq S(\rho) \leq \log_2 d$. So a system of $n$ qubits delivers at most $n$ bits.
:::

The second inequality, $\chi \leq H(X)$, is the mixture bound of Lesson 3.6: equality needs orthogonal states. Only orthogonal states can carry their labels in full.

## Why it holds

Put the message into a classical register and form the **classical-quantum state**
$$\rho_{XQ} = \sum_xp_x|x\rangle\langle x|\otimes\rho_x .$$
Its mutual information is $I(X{:}Q) = S(X) + S(Q) - S(XQ) = H(p) + S(\rho) - \big(H(p) + \sum_xp_xS(\rho_x)\big) = \chi$ (Exercise 7). Bob's measurement is a channel on $Q$ that outputs the classical $Y$. Quantum mutual information cannot increase when a channel acts on one side, a consequence of strong subadditivity. So $I(X{:}Y) \leq I(X{:}Q) = \chi$.

## Single copies against many

The bound is not always reached by a measurement on one copy.

<figure class="wg-fig">
<div class="wg" data-widget="info" data-mode="holevo"><p class="wg-alt">Interactive comparison of the information a measurement gains about which of two pure qubit states was sent. The disc is the x–z slice of the Bloch ball with the two states as white dots and their average as a green dot; a dashed green line is the measurement axis. Sliders set the angle between the states, the probability of the first, and the measurement axis; a button finds the best axis. A chart plots the mutual information against the axis angle as a green curve, below a dashed line at the Holevo quantity χ, with H(X) shown when it is larger. Readouts give the information gained and χ.</p></div>
<figcaption><b>Try it.</b> At 90° with equal probabilities, find the best axis: it learns 0.40 bits, while χ is 0.60. Open the angle to 180°: the states become orthogonal and the best axis reaches χ = 1 bit. Close it towards 0°: everything goes to zero together.</figcaption>
</figure>

For two pure states the best single-copy measurement falls strictly below $\chi$ unless the states are orthogonal. The gap is closed by coding.

::: result Holevo–Schumacher–Westmoreland theorem
Using long block codes of product states $\rho_{x_1}\otimes\cdots\otimes\rho_{x_n}$ and a collective measurement on all $n$ systems, Alice can send information reliably at any rate below $\chi$ bits per system, and at no higher rate with this ensemble.
:::

This makes $\chi$ the classical capacity per use for a fixed ensemble, with the measurement entangled across many uses. It is Schumacher compression run in reverse: there, $S(\rho)$ qubits per copy were needed to store the source; here, $S(\rho)$ bits per copy can be sent.

## Superdense coding

Alice and Bob share a Bell pair. Alice applies $I$, $X$, $Z$ or $XZ$ to her half, encoding 2 bits, and sends it to Bob, who measures both qubits in the Bell basis and reads the 2 bits. One qubit sent, two bits received.

This respects Holevo. The four messages produce the four Bell states, orthogonal states of two qubits, with $\chi = 2 = \log_24$. The qubit Alice sends has reduced state $I/2$ in all four cases, so on its own it carries $\chi = 0$. The second qubit was delivered in advance, before Alice chose her message. Entanglement shared beforehand doubles the capacity of a noiseless qubit channel, and no more.

::: pitfall "Quantum states store exponentially much data"
The state of $n$ qubits has $2^n$ amplitudes, and **amplitude encoding** puts $2^n$ numbers into them. But Holevo limits what comes out to $n$ bits per copy. Algorithms that use amplitude encoding must either need only a few bits of output, such as an estimate of one global property, or pay to prepare the state many times. This is one reason the input and output steps dominate the cost of many proposed quantum machine-learning algorithms (Lesson 6.5).
:::

::: lab Where this shows up
Security proofs of quantum key distribution bound an eavesdropper's knowledge of the key by a Holevo quantity: the secret key rate is at least Alice and Bob's mutual information minus the Holevo information that Eve's quantum system holds about Alice's bits (Lesson 7.1). Communication complexity, which asks how many bits or qubits two parties must exchange to compute a function, uses Holevo-type arguments to show where qubits help and where they cannot. Quantum random access codes (Exercise 6) are a test case used to certify quantum devices.
:::

## Summary

- The Holevo quantity $\chi = S(\rho) - \sum_xp_xS(\rho_x)$ bounds the classical information any measurement extracts: $I(X{:}Y) \leq \chi \leq H(X)$.
- The bound follows from writing $\chi$ as the mutual information of a classical-quantum state and using monotonicity under channels.
- $n$ qubits deliver at most $n$ bits without prior entanglement, despite their $2^n$ amplitudes.
- Single-copy measurements can fall short of $\chi$; block codes with collective measurements reach it (HSW).
- Superdense coding sends 2 bits per qubit using shared entanglement, consistent with the bound applied to both qubits.

## Exercises

::: exercise 1 · Warm-up
Compute $\chi$ for the ensembles $\{|0\rangle, |1\rangle\}$ and $\{|0\rangle, |+\rangle\}$, each with probabilities $\frac12$.

::: solution
First: $\rho = I/2$, $\chi = S(\rho) = 1$. Second: $\rho$ has Bloch length $\frac{1}{\sqrt2}$, so $\chi = H(0.854) \approx 0.601$ bits.
:::
:::

::: exercise 2 · Warm-up
Compute $\chi$ for the ensemble $\{|0\rangle\langle0|, I/2\}$ with probabilities $\frac12$ each.

::: solution
$\rho = \frac12|0\rangle\langle0| + \frac14I = \mathrm{diag}(\frac34, \frac14)$, $S(\rho) \approx 0.811$. Average entropy $\frac12\cdot0 + \frac12\cdot1 = 0.5$. $\chi \approx 0.311$ bits.
:::
:::

::: exercise 3 · Core
For the ensemble $\{|0\rangle, |+\rangle\}$ with equal probabilities, compute $I(X{:}Y)$ when Bob measures in the computational basis, and compare with $\chi$ and with the 0.40 bits of the best axis.

::: solution
Given $|0\rangle$, $Y = 0$ always; given $|+\rangle$, $Y$ is uniform. $P(Y{=}0) = \frac34$, so $H(Y) \approx 0.811$ and $H(Y|X) = \frac12\cdot0 + \frac12\cdot1 = 0.5$. $I \approx 0.311$, less than the 0.399 of the symmetric axis and the 0.601 of $\chi$.
:::
:::

::: exercise 4 · Core
In superdense coding, compute $\chi$ for the ensemble of the four Bell states with equal probabilities, and for the ensemble of the reduced states of the qubit Alice sends.

::: solution
The Bell states are orthogonal and pure, and their average is $I/4$: $\chi = S(I/4) = 2$. Each reduced state of Alice's qubit is $I/2$, so the average is $I/2$ with entropy 1 and the average entropy is 1: $\chi = 0$.
:::
:::

::: exercise 5 · Core
Alice sends one of the three trine states, at 120° from each other on a great circle of the Bloch sphere, with probability $\frac13$ each. Compute $\chi$ and compare it with $H(X)$. What does the bound say about how well Bob can identify the message?

::: solution
The average state is $I/2$, so $\chi = 1$ while $H(X) = \log_23 \approx 1.585$. Bob learns at most 1 bit, so at least $0.585$ bits of uncertainty about the message always remain.
:::
:::

::: exercise 6 · Challenge
Encode two bits $b_1b_2$ into one qubit with Bloch vector $\frac{1}{\sqrt2}\big((-1)^{b_1}, 0, (-1)^{b_2}\big)$. Show that Bob can recover either bit of his choice, by measuring $X$ or $Z$, with probability $\frac12\big(1 + \frac{1}{\sqrt2}\big) \approx 0.854$. Compute $\chi$ for the four states and explain why Bob cannot recover both bits.

::: solution
Measuring $Z$ gives outcome $(-1)^{b_2}$ with probability $\frac12(1 + \frac{1}{\sqrt2})$, since the $z$ component has that sign and size $\frac{1}{\sqrt2}$; likewise $X$ for $b_1$. The four Bloch vectors average to 0, so $\rho = I/2$ and $\chi = 1$: at most one bit about the pair $b_1b_2$ can be extracted, so Bob cannot learn both bits reliably. The code trades certainty for the choice of which bit to read.
:::
:::

::: exercise 7 · Challenge
For $\rho_{XQ} = \sum_xp_x|x\rangle\langle x|\otimes\rho_x$, show that $S(XQ) = H(p) + \sum_xp_xS(\rho_x)$, and deduce $I(X{:}Q) = \chi$.

::: solution
$\rho_{XQ}$ is block diagonal with blocks $p_x\rho_x$. If $\rho_x$ has eigenvalues $\lambda_{x,i}$, the eigenvalues of $\rho_{XQ}$ are $p_x\lambda_{x,i}$, so $S(XQ) = -\sum_{x,i}p_x\lambda_{x,i}\log(p_x\lambda_{x,i}) = H(p) + \sum_xp_xS(\rho_x)$. With $S(X) = H(p)$ and $S(Q) = S(\rho)$, $I(X{:}Q) = S(\rho) - \sum_xp_xS(\rho_x) = \chi$.
:::
:::
