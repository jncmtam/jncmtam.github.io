---
id: K06
title: Blind and verifiable quantum computing
slug: blind-quantum-computing
headline: ["Using a quantum computer you do not trust:", "hide the computation, and check the answer."]
dek: "Quantum computers are reached over the internet, run by someone else. This lesson shows how a client with almost no quantum ability can hide its program and data from the server, how hidden traps let it check that the server did the work, and how, with two servers or a cryptographic assumption, a purely classical client can verify a quantum computation."
keywords: ["blind quantum computing", "universal blind quantum computation", "UBQC", "measurement-based quantum computing", "brickwork state", "one-time pad", "verification", "trap qubits", "interactive proofs", "self-testing", "CHSH rigidity", "Reichardt–Unger–Vazirani", "Mahadev protocol", "learning with errors", "certified randomness", "cloud quantum computing"]
level: L2
minutes: 40
date: 2026-12-11
before: "Lesson 1.8 on teleportation and Lesson 6.6 on measurement-based computing."
prereqs: [C08, T06]
objectives:
  - Describe the universal blind quantum computation protocol and the role of the client's random angles
  - Prove that the angles the server sees are uniformly distributed whatever the computation
  - Compute how likely traps are to catch a deviating server, and explain why verification needs more than a few traps
  - Compare the trust assumptions of verification with a quantum client, with two entangled servers, and with a cryptographic assumption
posts: []
reading:
  - ref: bfk-2009
    where: "Sections 1 to 3"
    why: "The protocol and the proof of blindness."
  - ref: fitzsimons-2017
    where: "Sections 1 to 4"
    why: "An accessible review of blind computing and its variants."
  - ref: gheorghiu-2019
    where: "The introduction and the comparison of approaches"
    why: "A map of verification protocols and their assumptions."
  - ref: mahadev-2018
    where: "The introduction"
    why: "How a classical client can verify a quantum computer, assuming LWE."
quiz:
  - q: "In universal blind quantum computation, what must the client be able to do?"
    options: ["Prepare single qubits from a small set of states and do classical computation", "Run a full quantum computer", "Measure in the Bell basis", "Store qubits for hours"]
    answer: 0
    why: "The client sends qubits rotated by secret angles and then only exchanges classical messages."
  - q: "Why does the server learn nothing from the measurement angles δ it is told?"
    options: ["They are encrypted with RSA", "The angles are sent after the measurement", "The server is honest", "Each δ includes a secret uniformly random angle θ, so δ is uniform whatever the client's real angle"]
    answer: 3
    why: "δ = φ′ + θ + rπ acts as a one-time pad on the angle."
  - q: "What is a trap in a verification protocol?"
    options: ["A qubit that stops the server", "A qubit whose correct outcome the client knows, hidden among the computation qubits", "An error-correcting code", "A malicious instruction"]
    answer: 1
    why: "The server cannot tell traps from real qubits, so deviations risk being caught."
  - q: "The Reichardt–Unger–Vazirani protocol lets a classical client verify quantum computation under which assumption?"
    options: ["Learning with errors is hard", "The client prepares single qubits", "Two servers share entanglement but cannot communicate", "The server is honest"]
    answer: 2
    why: "CHSH tests between the two servers force their behaviour, a property called rigidity."
  - q: "Mahadev's 2018 protocol verifies a single quantum server with a classical client. What does its security rest on?"
    options: ["The hardness of learning with errors for quantum computers", "Bell inequalities", "Trusted hardware", "The no-cloning theorem alone"]
    answer: 0
    why: "It uses trapdoor claw-free functions built from LWE, the same family of assumptions as ML-KEM."
---

Most people who run a program on real quantum hardware today send it over the internet to a machine they will never see. The provider sees everything: the circuit, the input and the output. For a company searching for a new material, or a researcher with unpublished work, that may be a problem. And there is a second question. The output of a large quantum computation cannot be checked by classical simulation, which is the whole reason for running it. How does the user know the answer is right?
{: .lead-in }

In 2009 Anne Broadbent, Joseph Fitzsimons and Elham Kashefi answered the first question with a protocol that hides any computation while asking the user only to prepare single qubits. Their protocol, **universal blind quantum computation** (UBQC), hides the program, the input and the output, and with a small change it also catches a cheating server.

## Blindness through measurement-based computing

UBQC uses the measurement-based model of Lesson 6.6. A computation is a graph state of many qubits, each prepared in $|+\rangle$ and entangled by CZ gates, followed by single-qubit measurements in the $x$–$y$ plane at angles $\phi$. Each angle is adjusted by earlier outcomes, giving $\phi'$, and the pattern of angles is the program.

The client hides the angles with a one-time pad.

1. **Prepare.** For each qubit the client picks a secret angle $\theta \in \{0, \frac{\pi}{4}, \ldots, \frac{7\pi}{4}\}$ at random and sends the server $|+_\theta\rangle = \frac{1}{\sqrt2}(|0\rangle + e^{i\theta}|1\rangle)$.
2. **Entangle.** The server applies CZ gates to build a fixed, universal graph, the **brickwork state**, the same for every computation of a given size.
3. **Instruct.** For each qubit in turn, the client computes the adjusted angle $\phi'$ and a secret random bit $r$, and sends
$$\delta = \phi' + \theta + r\pi.$$
4. **Measure.** The server measures at angle $\delta$ and returns the outcome $b$. The client corrects it to $b \oplus r$ and uses it for later angles.

The rotation by $\theta$ commutes with the CZ gates, so measuring the rotated qubit at $\delta$ has the same effect as measuring an unrotated one at $\delta - \theta = \phi' + r\pi$ (Exercise 3). The extra $r\pi$ flips the outcome, which the client undoes.

::: result Blindness
Because $\theta$ is uniform over eight angles and secret, $\delta$ is uniform over the same eight angles whatever $\phi'$ is. Because $r$ is uniform and secret, the outcomes $b$ are uniform too. The server learns the size of the brickwork state and nothing else about the computation, its input or its output.
:::

In 2012 Stefanie Barz and colleagues in Vienna demonstrated blind computation with photons, running small instances of Deutsch's algorithm and Grover's search on a server that could not see them.

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="blind"><p class="wg-alt">Interactive demonstration of blind computation and traps. A slider sets the client's intended angle φ, from 0 to 7π/4 in steps of π/4. A switch turns hiding with the secret angle θ and bit r on or off. A histogram shows how often each of the eight angles δ appears as the instruction the server receives over 1,000 rounds, with a dashed line at one eighth. A second chart shows the chance that a server tampering with a number of positions, from 1 to 20, avoids every trap, for a chosen number of traps among 100 positions. Readouts give the share of the most common angle and the chance of escaping the traps.</p></div>
<figcaption><b>Try it.</b> With hiding on, move $\phi$: the histogram stays flat, so the server's view does not depend on the computation. Switch hiding off and the server sees $\phi$ every time. Then set 20 traps among 100 positions: a server that tampers with 3 positions escapes about half the time, and one that tampers with 10 escapes less than one time in ten.</figcaption>
</figure>

## From blind to verifiable

Blindness does not stop a server from returning garbage. It does make cheating risky. Since the server cannot tell which qubits do what, the client can hide **traps**: qubits whose measurement outcome it can predict, such as isolated qubits measured in a basis the client chose. If a trap's outcome comes back wrong, the client knows the server deviated.

::: pitfall "A few traps make a computation verified"
A server that changes a single qubit is caught only if that qubit happens to be a trap. With $T$ traps among $N$ positions, a deviation on $c$ positions escapes with probability $\binom{N-T}{c}\big/\binom{N}{c}$, which is large for small $c$ (Exercise 4). The fix in the protocol of Joseph Fitzsimons and Elham Kashefi is to encode the computation in an error-correcting code, so that any deviation able to change the answer must touch many positions, and then the traps catch it with high probability. That makes the failure probability exponentially small in the protocol's size.
:::

## Verification with a classical client

UBQC needs a client that prepares single qubits. Can a purely classical client verify a quantum computer? Two routes are known.

**Two servers.** In 2013 Ben Reichardt, Falk Unger and Umesh Vazirani showed that a classical client can command two quantum servers that share entanglement but cannot communicate. The client interleaves CHSH games (Lesson 1.9) with the computation. A near-maximal CHSH score forces the servers to hold Bell pairs and to measure the expected observables, up to small errors. This property is called **rigidity**, and it is the same certification idea as in device-independent key distribution (Lesson 7.2).

**One server and a cryptographic assumption.** In 2018 Urmila Mahadev gave the first protocol in which a classical client verifies a single quantum server. The server commits to a quantum state using a function that is easy to compute and hard to invert without a trapdoor, built from learning with errors. Its security therefore assumes that LWE is hard for quantum computers, the same assumption that underlies ML-KEM (Lesson 7.4).

<div class="table-wrap" markdown="1">

| Approach | Client | Servers | Security rests on |
|---|---|---|---|
| UBQC with traps | Prepares single qubits | One | Quantum mechanics |
| Reichardt–Unger–Vazirani | Classical | Two, with no communication | Quantum mechanics |
| Mahadev | Classical | One | LWE hard for quantum computers |

</div>

::: lab Where this shows up
Cloud access is how most people use quantum computers, and verification is becoming practical. In 2025 Minzhao Liu and colleagues used the 56-qubit Quantinuum H2-1 processor, reached over the internet, to generate randomness whose freshness a classical client certified with the help of classical supercomputers, under complexity-theoretic assumptions related to the sampling arguments of Lesson 6.3. Blind protocols are also a design goal for quantum networks (Lesson 7.5): a client with a simple photonic link to a server could keep its computation private, and protocols to do so with weaker clients, or fewer rounds of communication, are an active field.
:::

## Summary

- Universal blind quantum computation hides a measurement-based computation by sending qubits rotated by secret random angles $\theta$ and instructions $\delta = \phi' + \theta + r\pi$.
- $\delta$ is uniform whatever $\phi'$ is, and the outcomes are padded by $r$, so the server learns only the size of the computation.
- Hidden traps catch deviations; with an error-correcting encoding, any harmful deviation is caught except with exponentially small probability.
- A purely classical client can verify a quantum computation with two non-communicating entangled servers, using CHSH rigidity, or with one server under the assumption that LWE is hard for quantum computers.

## Exercises

::: exercise 1 · Warm-up
Write $|+_\theta\rangle$ for $\theta = 0$, $\pi/2$ and $\pi$, and name each state.

::: solution
$\theta = 0$: $\frac{1}{\sqrt2}(|0\rangle + |1\rangle) = |+\rangle$. $\theta = \pi/2$: $\frac{1}{\sqrt2}(|0\rangle + i|1\rangle)$, the $+1$ eigenstate of $Y$, often written $|{+i}\rangle$. $\theta = \pi$: $\frac{1}{\sqrt2}(|0\rangle - |1\rangle) = |-\rangle$.
:::
:::

::: exercise 2 · Warm-up
The client's angle is $\phi' = 3\pi/4$, and $\theta$ is uniform over the eight multiples of $\pi/4$. Ignoring $r$, what is the probability that the server receives $\delta = 0$? Does the answer depend on $\phi'$?

::: solution
$\delta = 0$ requires $\theta = -3\pi/4 \equiv 5\pi/4$, one of eight equally likely values: probability $1/8$. For any $\phi'$ in the set, exactly one $\theta$ gives each $\delta$, so the distribution of $\delta$ is uniform and does not depend on $\phi'$.
:::
:::

::: exercise 3 · Core
Measuring at angle $\delta$ means measuring in the basis $|\pm_\delta\rangle = \frac{1}{\sqrt2}(|0\rangle \pm e^{i\delta}|1\rangle)$. Let $R(\theta) = \mathrm{diag}(1, e^{i\theta})$, so that $|+_\theta\rangle = R(\theta)|+\rangle$. Show that $\langle \pm_\delta| R(\theta) = \langle \pm_{\delta - \theta}|$. Since $R(\theta)$ is diagonal it commutes with CZ. Conclude that the server's measurement at $\delta$ on the rotated qubit acts as a measurement at $\delta - \theta$ on the unrotated graph state.

::: solution
Since $\langle \pm_\delta| = \frac{1}{\sqrt2}(\langle 0| \pm e^{-i\delta}\langle 1|)$,$$\langle \pm_\delta| R(\theta) = \tfrac{1}{\sqrt2}\big(\langle 0| \pm e^{-i(\delta-\theta)}\langle 1|\big) = \langle \pm_{\delta-\theta}|.$$ Both $R(\theta)$ and CZ are diagonal in the computational basis, so they commute, and the rotation can be moved past every CZ to the measurement. There it turns a measurement at $\delta$ into one at $\delta - \theta$ on the unrotated state.
:::
:::

::: exercise 4 · Core
There are $T = 20$ traps among $N = 100$ positions, placed at random. Compute the probability that a server tampering with $c$ positions hits no trap, for $c = 1$, $3$ and $10$. What does this say about a server that changes only one qubit?

::: solution
$P = \frac{(N-T)(N-T-1)\cdots(N-T-c+1)}{N(N-1)\cdots(N-c+1)}$. For $c = 1$: $80/100 = 0.8$. For $c = 3$: $\frac{80 \cdot 79 \cdot 78}{100 \cdot 99 \cdot 98} \approx 0.508$. For $c = 10$: about $0.095$. A server that changes one qubit escapes 80% of the time, which is why the computation must be encoded so that changing a few qubits cannot change the answer.
:::
:::

::: exercise 5 · Core
In the Reichardt–Unger–Vazirani protocol the two servers must not communicate. Explain, using the CHSH game, what a single server, or two servers that can talk, could do to pass the tests without behaving as instructed.

::: solution
The CHSH bound $S \leq 2$ for classical strategies, and the quantum bound $2\sqrt2$, assume that each player answers without knowing the other's question. A server that sees both questions, or two that exchange them, can choose answers that win every round, reaching $S = 4$ with no entanglement at all (compare Exercise 6 of Lesson 7.2). The tests would then certify nothing, and the client could not force the servers to perform the intended measurements.
:::
:::

::: exercise 6 · Challenge
Show that the random bit $r$ is essential. Suppose $r = 0$ always and the client's angle is either $\phi' = 0$ or $\phi' = \pi$. The server knows $\delta$ and holds the qubit $|+_\theta\rangle$ with $\theta = \delta - \phi'$. Show that it can learn $\phi'$ with certainty. Then show that with $r$ uniform the qubit's state given $\delta$ is $I/2$ for either $\phi'$.

::: solution
With $r = 0$, $\theta = \delta$ when $\phi' = 0$ and $\theta = \delta - \pi$ when $\phi' = \pi$. The qubit is $|+_\delta\rangle$ or $|-_\delta\rangle$, two orthogonal states, so measuring in the basis $\{|\pm_\delta\rangle\}$ reveals $\phi'$ every time. With $r$ uniform, $\theta = \delta - \phi' - r\pi$ and the qubit is $|+_{\delta-\phi'}\rangle$ or $|-_{\delta-\phi'}\rangle$ with probability ½ each. Their mixture is $\frac12(|+_\alpha\rangle\langle +_\alpha| + |-_\alpha\rangle\langle -_\alpha|) = I/2$ for any $\alpha$, so the server's qubit carries no information about $\phi'$.
:::
:::

::: exercise 7 · Challenge
A user has a laptop and an account with one cloud quantum provider, and wants an answer it can trust. Which row of the table applies, and what must the user believe for the answer to be trusted? How does this assumption relate to the user's other cryptography after the migration of Lesson 7.4?

::: solution
Only Mahadev's approach fits: a classical client and a single server. The user must believe that learning with errors is hard for quantum computers, including the provider's machine. After migrating to ML-KEM and ML-DSA, the same user already relies on module-lattice problems for confidentiality and authenticity, so verification adds no new kind of assumption, though it does tie more of the user's security to lattices, one more reason for backups such as HQC and SLH-DSA.
:::
:::
