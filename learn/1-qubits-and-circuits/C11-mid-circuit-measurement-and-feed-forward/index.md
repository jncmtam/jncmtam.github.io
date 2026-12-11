---
id: C11
title: Mid-circuit measurement and feed-forward
slug: mid-circuit-measurement-and-feed-forward
headline: ["Measure halfway.", "Decide before the qubits forget."]
dek: "In 2004 two groups teleported the state of one trapped ion to another, and for the first time it worked on every run: the machine measured two ions partway through and corrected the third while it waited. Measuring in the middle of a circuit and acting on the result is now how teleportation, error correction and T gates work. This lesson gives the rule for measuring part of a register, shows when measurements can be moved to the end and why machines still measure early, and builds a T gate from a magic state and one decision."
keywords: ["mid-circuit measurement", "feed-forward", "dynamic circuits", "classically controlled gate", "partial measurement", "deferred measurement principle", "qubit reset", "magic state injection", "T gate", "Pauli frame", "real-time decoding", "latency", "backlog"]
level: L1
minutes: 40
date: 2026-12-08
before: "Lesson 1.3 for measurement, Lesson 1.8 for teleportation and its corrections, and Lesson 1.10 for the T gate and why it is expensive."
prereqs: [C08, C03]
objectives:
  - Compute the outcome probabilities and the remaining state when one qubit of several is measured
  - Read and write circuits with classically controlled gates, and state and prove the deferred measurement principle
  - Build a T gate from a magic state, a CNOT, a measurement and a conditional S gate
  - Explain why corrections must be decided before the next T gate, and what that demands of the classical hardware
posts: [gpu-in-the-loop]
reading:
  - ref: nielsen-chuang
    where: "Section 4.4, Measurement; Section 10.6, the fault-tolerant pi/8 gate"
    why: "The principles of deferred and implicit measurement, and the fault-tolerant T gate built from a magic state."
  - ref: riebe-2004
    where: "The paper"
    why: "Teleportation between calcium ions with the correction applied during each run."
  - ref: barrett-2004
    where: "The paper"
    why: "The companion experiment with beryllium ions at NIST, printed in the same issue."
  - ref: corcoles-2021
    where: "The paper"
    why: "Dynamic circuits on a superconducting processor: phase estimation run adaptively, each measurement setting a later gate."
  - ref: ryan-anderson-2021
    where: "Sections I and II"
    why: "A logical qubit corrected repeatedly in real time on a trapped-ion machine, with mid-circuit measurements and conditional operations."
  - ref: brown-2026
    where: "The preprint"
    why: "The seven decided T steps of a logical Toffoli gate, decoded on GPUs, described in the GPU-in-the-loop post."
quiz:
  - q: "The state $\\frac{1}{\\sqrt3}(\\ket{00} + \\ket{01} + \\ket{10})$ has its first qubit measured, with result 0. What is the state afterwards?"
    options: ["$\\ket{0}\\ket{+}$", "$\\ket{00}$", "$\\frac{1}{\\sqrt3}(\\ket{00} + \\ket{01})$", "$\\ket{0}\\ket{1}$"]
    answer: 0
    why: "Keep the terms with first qubit 0, $\\ket{00} + \\ket{01}$, and normalize: $\\ket{0}\\otimes\\frac{1}{\\sqrt2}(\\ket{0} + \\ket{1}) = \\ket{0}\\ket{+}$. The probability of this result was $\\frac23$."
  - q: "By the deferred measurement principle, a measurement followed by a gate controlled by its result can be replaced by what?"
    options: ["A quantum controlled gate, with the measurement moved to the end", "Nothing: the two never agree", "Two measurements", "A SWAP gate"]
    answer: 0
    why: "Both versions give the same outcome probabilities and the same final states, because the controlled gate acts branch by branch exactly as the classical decision does."
  - q: "In the T gate built from a magic state, the measurement gives 1. What must happen next?"
    options: ["Nothing: the output is already $T\\ket{\\psi}$", "Apply X to the data qubit", "Start again with a new magic state", "Apply S to the data qubit, because it holds $T^\\dagger\\ket{\\psi}$ up to phase"]
    answer: 3
    why: "Outcome 1 leaves $T^\\dagger\\ket{\\psi}$, and $S\\,T^\\dagger = T$. Both outcomes occur with probability $\\frac12$, whatever $\\ket{\\psi}$ is."
  - q: "Why must the S correction of one T step be applied before the next T step?"
    options: ["S gates are only allowed at the start of a circuit", "The magic state expires after one step", "Pushed through a later T gate, a Clifford correction turns into a gate outside the Clifford set, which would itself need T gates", "Because S and T do not commute"]
    answer: 2
    why: "Clifford corrections can be rewritten as they pass Clifford gates, but $T C T^\\dagger$ is generally not a Clifford gate. S and T do commute; it is the gates between the T steps that cause the trouble."
  - q: "A decoder takes on average longer to process each round of measurements than the machine takes to produce it. What happens?"
    options: ["Nothing, if the computation is short enough to ignore", "The answers get less accurate", "The machine speeds up to compensate", "The backlog grows without limit, and the computation slows to the decoder's pace or stalls"]
    answer: 3
    why: "Each round adds more work than the decoder removes, so its delay grows with the length of the computation. Throughput has to keep up as well as latency."
---

In June 2004 *Nature* printed two papers side by side with almost the same title. In Innsbruck, Rainer Blatt's group teleported the state of one calcium ion to another, and at NIST in Boulder, David Wineland's group did the same with beryllium ions. Seven years earlier the first teleportation of a photon had worked in only a quarter of runs, with no correction applied (Lesson 1.8). The ion experiments worked on every run. Partway through each one, the machine measured two of the three ions, passed the results to its control system, and applied the matching correction to the third ion while that ion still held the state.
{: .lead-in }

Both teams beat the 2/3 that any method without entanglement can reach: Innsbruck reported a fidelity of 75%, NIST 78%. The algebra was that of Lesson 1.8. The hard part was everything around it. Reading an ion means making it glow, and the ion that holds the state must not be disturbed by that light, nor lose its state while the result is being processed.

Measuring in the middle of a circuit and acting on the result, called **mid-circuit measurement** and **feed-forward**, is now a standard feature of quantum computers, often under the name dynamic circuits. This lesson covers the rule for measuring part of a register, when measurements can be moved to the end, how a T gate is made from a measurement and a decision, and why that decision has a deadline.

## Measuring one qubit of several

Lesson 1.3 measured a single qubit. When a qubit belongs to a larger register, group the terms of the state by the value of that qubit.

::: result Measuring part of a register
Write a state of several qubits as $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes \ket{\beta}$, where $\ket{\alpha}$ and $\ket{\beta}$ are unnormalized states of the other qubits. Measuring the first qubit gives 0 with probability $\langle \alpha | \alpha \rangle$ and leaves $\ket{0} \otimes \ket{\alpha} / \sqrt{\langle \alpha | \alpha \rangle}$, and gives 1 with probability $\langle \beta | \beta \rangle$ and leaves $\ket{1} \otimes \ket{\beta} / \sqrt{\langle \beta | \beta \rangle}$.
:::

The other qubits are not measured. They keep whatever superposition their branch contains, and the computation can go on with them.

::: example Measuring the first of two qubits
Take $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{10})$ and group it as $\ket{0} \otimes \frac{1}{\sqrt3}(\ket{0} + \ket{1}) + \ket{1} \otimes \frac{1}{\sqrt3}\ket{0}$. The result is 0 with probability $\frac13 + \frac13 = \frac23$, leaving $\ket{0}\ket{+}$, and 1 with probability $\frac13$, leaving $\ket{10}$. After the result 0 the second qubit is in a superposition, and a later H would turn it into $\ket{0}$ with certainty.
:::

## Acting on a result

A **classically controlled gate** is applied or not depending on a measured bit. Circuit diagrams draw the measured bit as a double line running from the meter to the gate. Teleportation, Lesson 1.8, is the standard example: Bob applies X if Alice's second bit is 1 and Z if her first bit is 1.

The simplest use is a **reset**. Measure a qubit, and apply X if the result is 1. Whatever the qubit held, it now holds $\ket{0}$, ready to be used again. No unitary gate can do this alone, because a unitary is reversible and a reset sends every state to the same one. The measurement carries the information away into a classical bit, and that is what makes the reset possible.

## Measurements can be moved to the end

A measurement followed by a classically controlled gate looks different from anything in the earlier lessons. It is not, in the following sense.

::: result The deferred measurement principle
Measuring a qubit and then applying $U$ to other qubits if the result is 1 gives the same outcome probabilities and the same final states as applying controlled-$U$, with that qubit as control, and measuring it at the end.
:::

The proof is the rule above. Write the state as $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes \ket{\beta}$. The controlled gate gives $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes U\ket{\beta}$. Measuring the control now gives 0 with probability $\langle \alpha | \alpha \rangle$ and leaves $\ket{0} \otimes \ket{\alpha}$ normalized, and 1 with probability $\langle \beta | \beta \rangle$, since $U$ preserves lengths, and leaves $\ket{1} \otimes U\ket{\beta}$ normalized. Measuring first and then deciding gives exactly the same.

So feed-forward does not let a circuit compute anything new. Machines measure early for other reasons.

- **Distance.** Bob's qubit in teleportation may be far from Alice's. A controlled gate needs the qubits together; a classical bit can travel any distance over an ordinary link.
- **Fewer qubits.** A measured qubit can be reset and used again. Some algorithms, such as an iterative form of phase estimation, the subject of Lesson 2.4, use one helper qubit many times over instead of many helpers once.
- **Classical processing.** Error correction measures helper qubits again and again, and a classical computer works out from the results what went wrong. Doing that work with quantum gates instead would need far more qubits and gates than the computation itself.

::: pitfall "Measuring one qubit collapses the whole register"
It fixes the value of the measured qubit and keeps only the matching branch. The other qubits stay in superposition within that branch, which is what lets a computation continue after a mid-circuit measurement.
:::

## A T gate from a magic state and one decision

Lesson 1.10 said that an error-corrected machine makes its T gates from **magic states**. Here is how. The magic state is

$$ \ket{A} = T\ket{+} = \frac{1}{\sqrt2}\big(\ket{0} + \omega \ket{1}\big), \qquad \omega = e^{i\pi/4}. $$

Take the data qubit $\ket{\psi} = a\ket{0} + b\ket{1}$ and a second qubit in $\ket{A}$. Apply a CNOT with the data qubit as control and the magic qubit as target:

$$ \frac{1}{\sqrt2}\Big( a\ket{0}\big(\ket{0} + \omega\ket{1}\big) + b\ket{1}\big(\ket{1} + \omega\ket{0}\big) \Big). $$

Group by the value of the magic qubit, written second:

$$ \frac{1}{\sqrt2}\Big( \big(a\ket{0} + \omega b\ket{1}\big)\ket{0} + \big(\omega a\ket{0} + b\ket{1}\big)\ket{1} \Big). $$

Now measure the magic qubit. With result 0 the data qubit holds $a\ket{0} + \omega b\ket{1} = T\ket{\psi}$, which is what we wanted. With result 1 it holds $\omega a\ket{0} + b\ket{1} = \omega\,(a\ket{0} + \bar\omega b\ket{1}) = \omega\, T^\dagger\ket{\psi}$, the turn in the wrong direction. Since $S = T^2$, applying S fixes it: $S\,T^\dagger = T$.

::: result T gate by injection
A CNOT from the data qubit to a magic state $T\ket{+}$, a measurement of the magic qubit, and an S gate on the data qubit if the result is 1, together apply $T$ to the data qubit. Each result occurs with probability $\frac12$, whatever the data qubit holds.
:::

On an error-corrected machine the CNOT, the measurement and the S gate are all comparatively cheap protected operations. The expensive part is preparing a good magic state, which Lesson 4.11 covers. The decision is what turns a random outcome into a reliable gate.

<figure class="wg-fig">
<div class="wg" data-widget="feedforward"><p class="wg-alt">Interactive T gates by magic-state injection. A circuit shows one step: a CNOT from the data qubit to a magic state, a measurement of the magic qubit, an S gate on the data qubit controlled by the result, and then an H gate. A slider sets the number of steps from 1 to 7. Buttons choose when the S correction is applied: at once, at the end, or never. A tree below shows every possible sequence of outcomes, 128 routes for seven steps, with the route of the last run highlighted and the routes reached so far marked. A Bloch sphere shows the output state against the target. Buttons run the protocol once or 1,000 times and report how many routes were seen and the average fidelity with the target.</p></div>
<figcaption><b>Try it.</b> With seven steps, as in a Toffoli gate, run once a few times and follow each route through the forks, then run 1,000 times: every route ends on the target. Switch to <i>At the end</i>, then <i>Never</i>, and compare the average fidelity with 0.5, the score of a random guess.</figcaption>
</figure>

## Why the decision cannot wait

S and T commute, so for a single T step the correction could be applied at any time. In a real circuit other gates stand between the T steps, and a correction that waits has to be pushed through them.

Through a Clifford gate this is possible, at the price of rewriting the correction. Applying S and then H is the same as applying H and then $HSH$, which is again a Clifford gate, so a compiler can carry the correction forward. Through a T gate it fails: moving a Clifford gate $C$ past T turns it into $T C T^\dagger$, which in general is not a Clifford gate. Applying it would need more T gates, each with its own magic state and its own decision. So the correction for each T step must be settled before the next T step it would have to cross. The widget's *At the end* setting shows what happens when the S gates are applied after everything else: they are no longer the right gates.

Error correction adds a second reason. The classical decoder turns the measured error signals into a verdict, which is a Pauli correction such as X on some qubit. Pauli corrections are easy to carry: through Clifford gates they stay Pauli, so the machine can simply note them in software, a record called the **Pauli frame**, instead of applying them. Through a T gate they do not stay Pauli. One can check that

$$ T X T^\dagger = e^{-i\pi/4}\, S X, $$

so an X error that arrives at a T gate turns into one that needs an extra S. Before each T step, the machine must know the decoder's verdict to decide whether that S is needed. This is the kind of fork the GPU-in-the-loop experiment had to resolve seven times.

::: pitfall "The deferred measurement principle makes mid-circuit measurement unnecessary"
It shows that measuring early adds no computing power. It says nothing about distance, the number of qubits, or the classical processing that error correction needs, which is why every error-corrected design measures in the middle.
:::

::: pitfall "Feed-forward is just an if statement, so it costs nothing"
Between the measurement and the corrected gate, the result has to be read out, processed and turned into a control signal, while the other qubits wait and gather errors. The whole loop must fit well inside the time the qubits keep their state, and on superconducting machines that budget is measured in microseconds.
:::

## Two deadlines for the decoder

A classical decoder working beside a quantum computer faces two separate requirements.

**Latency** is the time from a measurement to the decision that depends on it. It must be short enough that the qubits waiting for a decision do not lose their state, and short enough that the next T step is not held up for long.

**Throughput** is the rate at which the decoder clears rounds of measurements. If each round of error correction takes $1\ \mu\text{s}$ and decoding a round takes $1.5\ \mu\text{s}$ on average, the decoder falls behind by $0.5\ \mu\text{s}$ per round, and after a million rounds it is half a second late. A longer computation only makes this worse. Throughput can be raised by running several decoders in parallel, but latency cannot be shortened that way.

The two are different numbers. Google's real-time decoder for its Willow chip reported an average latency of $63\ \mu\text{s}$ over runs of up to a million error-correction cycles of $1.1\ \mu\text{s}$ each. Trapped ions run about a thousand times slower, so their budget is in milliseconds.

::: lab Where this shows up
Dynamic circuits are now available on several commercial machines. In 2021 an IBM team ran the iterative form of phase estimation on a superconducting processor, with each measurement result setting a later gate. The same year a team at Honeywell, now part of Quantinuum, stored one logical qubit in a seven-qubit code on a ten-qubit trapped-ion machine and corrected it repeatedly in real time, using mid-circuit measurements of helper qubits and conditional operations.

In the [GPU-in-the-loop experiment](/posts/gpu-in-the-loop/) these pieces came together. A logical Toffoli gate on Quantinuum's Helios ran seven T steps by injection, each with a magic state and a fork where the machine decided whether to apply an extra correction. The decisions came from an NVIDIA GPU decoding the error signals during the run. Across the paper's experiments, 61,428 decoding calls took a median of 1.17 ms, against about 40 ms for one layer of operations on Helios; the slowest, 34.17 ms after the fifth T step, still came in under a layer. The 2⁷ = 128 possible routes through the seven forks were all taken among the kept runs. Lesson 4.8 covers decoders, and Lesson 5.9 the control systems that close the loop.
:::

## Summary

- Measuring one qubit of a register keeps the matching branch: write the state as $\ket{0}\ket{\alpha} + \ket{1}\ket{\beta}$, and the probabilities are $\langle\alpha|\alpha\rangle$ and $\langle\beta|\beta\rangle$. The other qubits stay in superposition.
- A classically controlled gate acts on a measured bit. With it, a qubit can be reset and reused.
- By the deferred measurement principle, measurement plus classical control equals a quantum controlled gate with the measurement at the end. Machines measure early for distance, for fewer qubits, and for classical processing.
- A CNOT into a magic state $T\ket{+}$, a measurement, and an S if the result is 1 make a T gate. Each result has probability $\frac12$.
- Corrections must be decided before the next T step, because Clifford and Pauli corrections pushed through a T gate stop being cheap. Decoders must meet a latency deadline and keep up in throughput.

## Exercises

::: exercise 1 · Warm-up
Measure the first qubit of $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ and of $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{11})$. Give the probabilities and the remaining states.

::: solution
For the Bell state: 0 with probability $\frac12$, leaving $\ket{00}$; 1 with probability $\frac12$, leaving $\ket{11}$. For the second: group as $\ket{0}\otimes\frac{1}{\sqrt3}(\ket{0} + \ket{1}) + \ket{1}\otimes\frac{1}{\sqrt3}\ket{1}$. Result 0 with probability $\frac23$, leaving $\ket{0}\ket{+}$; result 1 with probability $\frac13$, leaving $\ket{11}$.
:::
:::

::: exercise 2 · Warm-up
A qubit is in $\frac35\ket{0} + \frac45\ket{1}$. It is measured, and X is applied if the result is 1. What state does it end in, and with what probability did each branch occur? Why can no single unitary gate do the same for every input?

::: solution
Result 0 with probability $\frac{9}{25}$, leaving $\ket{0}$; result 1 with probability $\frac{16}{25}$, leaving $\ket{1}$, which X turns into $\ket{0}$. Either way the qubit ends in $\ket{0}$. A unitary is invertible, so it cannot send two different states, say $\ket{0}$ and $\ket{1}$, to the same state.
:::
:::

::: exercise 3 · Core
Check the injection circuit for $\ket{\psi} = \ket{+}$. Write the two-qubit state after the CNOT, find the data qubit's state for each result, and confirm that after the S correction it is $T\ket{+}$ in both cases.

::: solution
With $a = b = \frac{1}{\sqrt2}$, the state after the CNOT is $\frac12\big((\ket{0} + \omega\ket{1})\ket{0} + (\omega\ket{0} + \ket{1})\ket{1}\big)$. Result 0: the data qubit is $\frac{1}{\sqrt2}(\ket{0} + \omega\ket{1}) = T\ket{+}$. Result 1: it is $\frac{1}{\sqrt2}(\omega\ket{0} + \ket{1}) = \frac{\omega}{\sqrt2}(\ket{0} + \bar\omega\ket{1})$, and S multiplies the $\ket{1}$ part by $i = \omega^2$, giving $\frac{\omega}{\sqrt2}(\ket{0} + \omega\ket{1}) = \omega\,T\ket{+}$, the same state up to a global phase.
:::
:::

::: exercise 4 · Core
Use the deferred measurement principle to rewrite teleportation, Lesson 1.8, so that every measurement comes at the end. Which gates replace Bob's corrections? Why is this version no use when Alice and Bob are far apart?

::: solution
Bob's X, controlled by Alice's second bit, becomes a CNOT from Alice's second qubit to Bob's qubit, and his Z, controlled by her first bit, becomes a CZ from her first qubit to his. Alice's two measurements move to the end, and Bob's qubit holds $\ket{\psi}$ after the controlled gates. But these are two-qubit gates between Alice's qubits and Bob's, which need the qubits in the same place or a quantum link between them, which is what teleportation was meant to avoid.
:::
:::

::: exercise 5 · Core
Show that $T X T^\dagger = e^{-i\pi/4}\, S X$ by multiplying the matrices. Then compute $T Z T^\dagger$. Which Pauli errors stay Pauli when pushed through a T gate?

::: solution
$T X T^\dagger = \begin{pmatrix} 1 & 0 \\ 0 & \omega \end{pmatrix}\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 0 & \bar\omega \end{pmatrix} = \begin{pmatrix} 0 & \bar\omega \\ \omega & 0 \end{pmatrix}$. And $S X = \begin{pmatrix} 0 & 1 \\ i & 0 \end{pmatrix}$, so $e^{-i\pi/4} S X = \begin{pmatrix} 0 & \bar\omega \\ \bar\omega i & 0 \end{pmatrix}$, and $\bar\omega i = \omega$ because $i = \omega^2$. The two agree. Since T and Z are both diagonal they commute, so $T Z T^\dagger = Z$. Z errors stay Z; X and Y errors pick up an S.
:::
:::

::: exercise 6 · Challenge
Rounds of error correction run every $1\ \mu\text{s}$, and decoding one round takes $1.2\ \mu\text{s}$. How far behind is the decoder after one second? Now use two identical decoders that take alternate rounds. Does the backlog still grow, and what is the latency of each decision?

::: solution
Each round adds $0.2\ \mu\text{s}$ of delay, and a second holds a million rounds, so the decoder is $0.2$ s behind after one second, and the delay keeps growing. With two decoders, each receives a round every $2\ \mu\text{s}$ and needs $1.2\ \mu\text{s}$ for it, so both keep up and no backlog builds. Each decision still arrives $1.2\ \mu\text{s}$ after its round: parallel decoders fix throughput and leave latency unchanged.
:::
:::

::: exercise 7 · Challenge
Replace the magic state by $\frac{1}{\sqrt2}(\ket{0} + e^{i\theta}\ket{1})$ for an arbitrary angle $\theta$. Show that the same circuit applies $P(\theta) = \mathrm{diag}(1, e^{i\theta})$ when the result is 0 and $P(-\theta)$ when it is 1. What correction is needed after result 1, and what happens if it is applied by the same method?

::: solution
Repeating the calculation with $\omega$ replaced by $e^{i\theta}$: result 0 leaves $a\ket{0} + e^{i\theta} b\ket{1} = P(\theta)\ket{\psi}$, and result 1 leaves $e^{i\theta} a\ket{0} + b\ket{1}$, which is $P(-\theta)\ket{\psi}$ up to a global phase. The correction is $P(2\theta)$. For $\theta = 45°$ this is S, a cheap gate. In general it is another rotation, which can be injected the same way with a state for angle $2\theta$, succeeding with probability $\frac12$ and otherwise needing $P(4\theta)$, and so on. The expected number of rounds is $1 + \frac12 + \frac14 + \dots = 2$, each with its own measurement and decision.
:::
:::
