---
id: C12
title: Simulating qubits on a classical computer
slug: simulating-qubits-on-a-classical-computer
headline: ["Ten thousand years, said Google.", "Two and a half days, said IBM."]
dek: "In October 2019 Google and IBM disagreed by a factor of more than a million about how long a supercomputer would need to imitate 53 qubits, and three years later a third group did it in 15 hours. The numbers differ because the methods do. This lesson shows how a classical computer runs a quantum circuit, why the plain method doubles in cost with every qubit, and three ways around the doubling: following paths, contracting tensor networks, and tracking stabilizers."
keywords: ["classical simulation", "state-vector simulation", "Schrödinger simulation", "Feynman path integral", "sum over paths", "tensor networks", "treewidth", "stabilizer formalism", "Gottesman-Knill theorem", "Clifford circuits", "Stim", "quantum advantage", "Sycamore", "memory cost"]
level: L1
minutes: 35
date: 2026-12-08
before: "Lesson 0.4 for the memory count of a state vector, Lesson 1.5 for circuits on several qubits, and Lesson 1.10 for Clifford and T gates."
prereqs: [C05, F04]
objectives:
  - Apply a gate to a state vector by updating pairs of amplitudes, and estimate the memory and time of a simulation
  - Compute an amplitude as a sum over paths, and explain the trade between memory and time it offers
  - Describe what a tensor network simulation exploits, and why some circuits on many qubits are easy to simulate
  - Track a Clifford circuit with stabilizers, and explain why T gates are what make simulation hard
posts: []
reading:
  - ref: arute-2019
    where: "The paper, and the section on classical simulation"
    why: "The 53-qubit experiment and Google's estimate of the classical cost."
  - ref: pednault-2019
    where: "Sections 1 and 2"
    why: "IBM's counter-estimate, which stores the full state vector on disk."
  - ref: pan-chen-zhang-2022
    where: "The paper"
    why: "The tensor-network simulation that produced samples for the 53-qubit circuits on GPUs."
  - ref: markov-shi-2008
    where: "Sections 1 and 2"
    why: "Why the cost of contracting a circuit's tensor network depends on the shape of its wiring."
  - ref: aaronson-gottesman-2004
    where: "Sections 1 to 3"
    why: "Fast simulation of Clifford circuits with a table of Pauli operators, the method in this lesson."
  - ref: nielsen-chuang
    where: "Section 10.5.4, The Gottesman-Knill theorem"
    why: "The theorem stated and proved in the language of stabilizers."
quiz:
  - q: "How much memory does a full state vector of 34 qubits need at 16 bytes per amplitude?"
    options: ["34 × 16 bytes", "16 GiB", "256 GiB", "16 TiB"]
    answer: 2
    why: "$2^{34} \\times 16 = 2^{38}$ bytes, which is 256 GiB."
  - q: "In a state-vector simulation, how does the time for one gate grow with the number of qubits $n$?"
    options: ["It does not grow", "Linearly in $n$", "Like $2^n$, because every amplitude is updated", "Like $n^2$"]
    answer: 2
    why: "A one-qubit gate updates $2^{n-1}$ pairs of amplitudes, so the work doubles with each qubit."
  - q: "What does the sum-over-paths method trade?"
    options: ["Accuracy for speed", "Memory for time: it stores almost nothing, but the number of paths doubles with each branching gate", "Time for memory: it is faster but needs more memory", "Nothing; it is the same as the state-vector method"]
    answer: 1
    why: "Each path needs only a little memory, but a circuit with $h$ Hadamard gates has $2^h$ paths to add up."
  - q: "Which of these circuits can an ordinary laptop simulate exactly on 1,000 qubits?"
    options: ["Any circuit of 1,000 gates", "A circuit of H and CNOT gates that prepares a 1,000-qubit GHZ state", "A random circuit with T gates on every qubit", "None: 1,000 qubits is always too many"]
    answer: 1
    why: "H and CNOT are Clifford gates. Their effect on a table of 1,000 Pauli operators can be tracked in polynomial time, however entangled the state becomes."
  - q: "Why did the estimates for simulating Google's 53-qubit circuits range from 10,000 years to 15 hours?"
    options: ["The circuits were different each time", "Each estimate assumed a different method and machine, and better methods kept appearing", "Supercomputers got a million times faster between 2019 and 2022", "Two of the groups made arithmetic mistakes"]
    answer: 1
    why: "Memory only, memory plus disk, and tensor networks on GPUs have very different costs. A claim of quantum advantage is a claim about the best classical method, including ones not yet found."
---

On 23 October 2019 *Nature* published a paper from a team at Google. Their processor, Sycamore, had run random circuits on 53 working qubits and sampled the output of one circuit a million times in about 200 seconds. The paper estimated that a state-of-the-art supercomputer would need about 10,000 years for the same task. In the same week a team at IBM posted a preprint arguing that the Summit supercomputer could do it in about two and a half days, by keeping the full list of amplitudes on its disks rather than in memory. Nobody ran that calculation. In 2022 Feng Pan, Keyang Chen and Pan Zhang in Beijing produced samples for the same circuits in about 15 hours on 512 GPUs, with a method that never writes the list down.
{: .lead-in }

The three numbers are not three measurements of one thing. Each assumes a method and a machine, and they span a factor of about six million. Lesson 0.4 counted the memory a full list of amplitudes needs. This lesson shows how a simulator uses that list, and the three main ways to avoid storing it.

## The state-vector method

The plain method keeps all $2^n$ amplitudes in memory and updates them gate by gate. A one-qubit gate $U$ on qubit $k$ only mixes amplitudes whose labels differ in the position of qubit $k$. Those amplitudes come in pairs, and each pair $(a, b)$, the amplitudes with 0 and with 1 in that position, is replaced by

$$ \begin{pmatrix} a \\ b \end{pmatrix} \;\to\; U \begin{pmatrix} a \\ b \end{pmatrix}. $$

For example, H on the second of two qubits pairs $\ket{00}$ with $\ket{01}$, and $\ket{10}$ with $\ket{11}$. The simulator behind every widget in this course does exactly this. In its code, positions are counted from the right, as in most simulators (Lesson 0.4 discussed the ordering):

```js
// apply the 2x2 matrix u to the qubit stored at bit position k (complex arithmetic)
const bit = 1 << k;
for (let i = 0; i < amps.length; i++) {
  if (i & bit) continue;              // visit each pair once, from its 0 member
  const a = amps[i], b = amps[i | bit];
  amps[i]       = u[0][0] * a + u[0][1] * b;
  amps[i | bit] = u[1][0] * a + u[1][1] * b;
}
```

A two-qubit gate works the same way with groups of four amplitudes. To measure, add up $\abs{a}^2$ over the amplitudes that agree on the measured qubits; to sample, draw labels with probabilities $\abs{a}^2$.

::: result Cost of state-vector simulation
Simulating a circuit of $g$ gates on $n$ qubits with a full state vector takes $2^n$ complex numbers of memory, 16 bytes each in double precision, and time proportional to $g \cdot 2^n$.
:::

Every gate reads and writes the whole list, so in practice the speed is set by how fast memory can be moved; the arithmetic is cheap by comparison. When the list is too large for one machine it is split across many, using some qubits' positions to choose the machine. Gates on the other qubits run locally; a gate on one of the machine-choosing qubits pairs amplitudes held on different machines, and the halves must be exchanged over the network, which is usually the slowest step.

<figure class="wg-fig">
<div class="wg" data-widget="cost"><p class="wg-alt">Interactive cost of simulation. A slider sets the number of qubits from 1 to 60, and buttons choose 16 or 8 bytes per amplitude. A chart with a logarithmic memory axis, from kibibytes to exbibytes, plots the memory of a full state vector, which climbs steeply, and of a stabilizer table for Clifford-only circuits, which stays tiny. Readouts give the number of amplitudes and both memory sizes. A button times real Hadamard gates on state vectors of 12 to 22 qubits in the browser, lists the time per gate for each size, and uses the measured speed to estimate the time for one gate and for 1,000 gates at the chosen number of qubits.</p></div>
<figcaption><b>Try it.</b> Press <i>Measure this browser</i> and check that two more qubits make each gate about four times slower. Then slide to 30, 40 and 53 qubits and read off the memory and the time per gate. Compare the two lines at 53.</figcaption>
</figure>

::: pitfall "Twice the qubits means twice the work"
One more qubit means twice the work. Going from 30 to 60 qubits multiplies memory and time by $2^{30}$, about a billion, which is why simulator records advance by a few qubits at a time.
:::

## Sum over paths: little memory, more time

There is a way to compute a single amplitude without storing the list. Insert a sum over basis states between every pair of gates:

$$ \langle x | U_g \cdots U_2 U_1 | 0 \rangle \;=\; \sum_{y_1, \dots, y_{g-1}} \langle x | U_g | y_{g-1} \rangle \cdots \langle y_2 | U_2 | y_1 \rangle \langle y_1 | U_1 | 0 \rangle. $$

Each choice of intermediate labels is a **path**, and its contribution is a product of matrix entries. Most gates send a basis state to a single basis state times a phase: X, Z, S, T, CNOT and CZ all do. For those, only one path continues and nothing branches. A gate like H sends a basis state to two, so each H doubles the number of paths.

::: example Interference as cancelling paths
Compute $\langle 0 | H T H | 0 \rangle$. The first H sends $\ket{0}$ to $\ket{0}$ and to $\ket{1}$, each with amplitude $\frac{1}{\sqrt2}$. T keeps each label, multiplying the $\ket{1}$ path by $\omega = e^{i\pi/4}$. The second H takes both back to $\ket{0}$ with amplitude $\frac{1}{\sqrt2}$. Two paths, so

$$ \langle 0 | HTH | 0 \rangle = \tfrac12 + \tfrac12\,\omega = \tfrac12(1 + \omega), \qquad \abs{\tfrac12(1 + \omega)}^2 = \tfrac{1 + \cos 45°}{2} \approx 0.854. $$
:::

::: result Cost of the sum over paths
An amplitude of a circuit with $h$ branching gates is a sum of at most $2^h$ terms, each computed with memory proportional to $n + g$.
:::

The method trades memory for time. For a circuit with many qubits and few branching gates it is the better choice; for deep circuits with many H gates the number of paths grows far beyond $2^n$. Practical simulators mix the two: split the qubits into groups, keep a state vector for each group, and sum over paths only for the gates that connect the groups.

## Tensor networks: let the circuit's shape decide

The sum over paths can be organised much better. Treat each gate as a small table of numbers, a **tensor**, with one index for each wire going in and out: four entries for a one-qubit gate, sixteen for a two-qubit gate. An amplitude is the result of multiplying all these tables together and summing over every internal wire, and the sums can be done in any order. Doing them wire by wire through time is the state-vector method. Doing none until the end is the sum over paths. A good order, chosen for the particular circuit, keeps the intermediate tables small.

Igor Markov and Yaoyun Shi showed in 2008 that the cost of the best order grows exponentially in a measure of how tangled the circuit's wiring is, its **treewidth**, rather than in the number of qubits. Shallow circuits and circuits whose qubits interact mostly with nearby neighbours on a line can be simulated on many more qubits than a state vector could hold. A related family of methods, matrix product states, stores the state as a chain of tensors whose size grows with the entanglement between the left and right parts of the chain. Low entanglement means small tensors.

This is what Pan, Chen and Zhang did with Google's circuits. They never formed the list of $2^{53}$ amplitudes; they contracted the circuit's tensor network in a carefully chosen order, on GPUs, to compute the probabilities of many output strings at once.

## Clifford circuits: easy at any size

One class of circuits is easy however many qubits it uses and however entangled its states become. Instead of the amplitudes, track the Pauli operators that leave the state unchanged. The starting state $\ket{0\cdots0}$ is left unchanged by $Z_1, Z_2, \dots, Z_n$, where $Z_k$ is Z on qubit $k$; these $n$ operators pin it down completely, and they are called its **stabilizers**. When a gate $U$ acts, each stabilizer $P$ becomes $U P U^\dagger$. For the Clifford gates of Lesson 1.10 the result is always another Pauli string, given by simple rules:

<div class="table-wrap" markdown="1">

| Gate | Rules |
|---|---|
| H | $X \to Z$, $\;Z \to X$ |
| S | $X \to Y$, $\;Z \to Z$ |
| CNOT, control $c$, target $t$ | $X_c \to X_c X_t$, $\;Z_t \to Z_c Z_t$, $\;X_t$ and $Z_c$ unchanged |

</div>

::: example A Bell pair in two lines
Start with stabilizers $Z_1$ and $Z_2$. After H on qubit 1 they are $X_1$ and $Z_2$. After CNOT from qubit 1 to qubit 2 they are $X_1 X_2$ and $Z_1 Z_2$. Those are the stabilizers of $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$: it is unchanged by flipping both qubits, and by a Z on both. Measuring qubit 1 is random, because $Z_1$ does not commute with $X_1 X_2$, and once it is done qubit 2 agrees, because $Z_1 Z_2$ is still there.
:::

Each of the $n$ stabilizers is a string of $n$ Pauli letters, so the table takes about $2n^2$ bits, two for each Pauli letter, and each gate updates the letters of one or two qubits.

::: result The Gottesman–Knill theorem
Circuits that start in a basis state and use only Clifford gates, Pauli measurements, and gates controlled by measurement results can be simulated on a classical computer in time polynomial in the number of qubits.
:::

That includes Bell pairs, GHZ states, the teleportation circuit, and most of the circuits of error correction. Entanglement alone is therefore not what makes quantum computers hard to imitate. The hard ingredient is the T gate: $T X T^\dagger = \frac{1}{\sqrt2}(X + Y)$ is a sum of two Pauli strings, so each T gate can double the number of terms the table needs. Simulators built on this idea run in time exponential in the number of T gates but only polynomial in the number of qubits. Lesson 1.10 showed that T gates are the expensive resource of an error-corrected machine; they are also the resource a classical simulator cannot cheaply imitate.

::: pitfall "Entanglement is what makes quantum circuits hard to simulate"
A GHZ state on a million qubits is maximally entangled across every cut and is trivial to simulate with stabilizers. Entanglement is necessary for a hard circuit, but it is not enough. Hard circuits combine entanglement with gates outside the Clifford set, in a wiring that defeats tensor networks.
:::

::: pitfall "A simulator that handles 50 qubits can run any 50-qubit circuit"
Records for large simulations are set on particular circuits, by methods that exploit their structure. A state-vector simulator of $n$ qubits runs any $n$-qubit circuit; a tensor-network or stabilizer simulator of many more qubits runs only circuits of the right shape or gate set.
:::

::: lab Where this shows up
Every widget in this course runs a state-vector simulator in your browser, a short file checked by an automated test suite, with the loop shown above. Research software ships the same method at scale: Qiskit, Cirq and CUDA-Q all include state-vector simulators, and most frameworks also offer stabilizer and tensor-network methods. GPUs suit the state-vector loop well, because it is a long, regular pass over memory.

Error-correction research leans on stabilizer simulation. Since error-correction circuits are made of Clifford gates and Pauli measurements, with errors modelled as random Pauli operators, they can be sampled with thousands of qubits. Craig Gidney's Stim, published in 2021, is a widely used simulator of this kind. Lesson 6.3 follows the contest between quantum experiments and classical simulators that began with the Sycamore paper.
:::

## Summary

- A state-vector simulator stores $2^n$ amplitudes and applies a gate by updating pairs (or groups of four) of them. Memory is $16 \cdot 2^n$ bytes and time grows like $g \cdot 2^n$.
- The sum over paths computes an amplitude with little memory, at a cost of up to $2^h$ terms for $h$ branching gates. Hybrids split the difference.
- Tensor networks contract the circuit's gates in a clever order; the cost depends on the circuit's wiring, its treewidth, rather than on the number of qubits.
- Clifford circuits are tracked with a table of $n$ stabilizers in polynomial time (Gottesman–Knill), however entangled the state. T gates are what break this.
- The 2019–2022 estimates for 53 qubits differ because the methods differ. A claim of quantum advantage is a claim about the best classical method.

## Exercises

::: exercise 1 · Warm-up
List the pairs of basis states that a gate on the first of three qubits updates together. How many pairs are there, and how many complex multiplications does the update take?

::: solution
The pairs differ only in the first position: $(\ket{000}, \ket{100})$, $(\ket{001}, \ket{101})$, $(\ket{010}, \ket{110})$, $(\ket{011}, \ket{111})$. That is $2^{3-1} = 4$ pairs, and each needs 4 multiplications for the $2 \times 2$ matrix, so 16 in all.
:::
:::

::: exercise 2 · Warm-up
How much memory does a state vector of 40 qubits take in double precision, and in single precision? How many qubits fit in 64 GiB in double precision?

::: solution
$2^{40} \times 16 = 2^{44}$ bytes $= 16$ TiB, and half that, 8 TiB, in single precision. For 64 GiB $= 2^{36}$ bytes we need $2^n \times 2^4 \le 2^{36}$, so $n \le 32$.
:::
:::

::: exercise 3 · Core
Compute $\langle 1 | H T H | 0 \rangle$ as a sum over paths, and check that the two probabilities, for 0 and for 1, add up to 1.

::: solution
The paths are the same as in the example, but the second H takes $\ket{1}$ to $\ket{1}$ with amplitude $-\frac{1}{\sqrt2}$. So $\langle 1 | HTH | 0 \rangle = \frac12 - \frac12\omega = \frac12(1 - \omega)$, with probability $\frac{\abs{1 - \omega}^2}{4} = \frac{2 - 2\cos 45°}{4} = \frac{1 - \cos 45°}{2} \approx 0.146$. Together with $0.854$ this gives 1.
:::
:::

::: exercise 4 · Core
Track the stabilizers through the GHZ circuit of Lesson 1.6: H on qubit 1, then CNOT from 1 to 2, then CNOT from 2 to 3. What do the final stabilizers say about measuring all three qubits?

::: solution
Start: $Z_1, Z_2, Z_3$. After H on 1: $X_1, Z_2, Z_3$. After CNOT 1→2: $X_1 X_2,\; Z_1 Z_2,\; Z_3$. After CNOT 2→3: $X_1 X_2 X_3,\; Z_1 Z_2,\; Z_2 Z_3$. The last two say that qubits 1 and 2 agree and qubits 2 and 3 agree, so all three results are equal. No single $Z_k$ is among the stabilizers, and each anticommutes with $X_1 X_2 X_3$, so the common value is random: 000 or 111, each with probability $\frac12$.
:::
:::

::: exercise 5 · Core
A 45-qubit state vector in double precision is split evenly over $2^{10} = 1{,}024$ machines. How much memory does each machine hold? Which gates need communication between machines?

::: solution
The whole list is $2^{45} \times 16 = 2^{49}$ bytes, 512 TiB. Each machine holds $2^{49} / 2^{10} = 2^{39}$ bytes, 512 GiB. Ten of the 45 qubit positions choose the machine. A gate on any of the other 35 qubits pairs amplitudes on the same machine. A gate on one of those ten pairs amplitudes on two different machines, which must exchange data.
:::
:::

::: exercise 6 · Challenge
A simulator spends 2 ns per amplitude for each gate. Estimate the time for a circuit of 1,000 gates on 30 qubits, and on 40 qubits. How many more qubits does a computer 1,000 times faster allow, at the same running time?

::: solution
At 30 qubits each gate takes $2^{30} \times 2$ ns $\approx 2.1$ s, so 1,000 gates take about 2,100 s, roughly 36 minutes. At 40 qubits multiply by $2^{10} = 1{,}024$: about 25 days. A thousandfold speed-up is about $2^{10}$, so it buys 10 qubits, the same answer Lesson 0.4 found for memory.
:::
:::

::: exercise 7 · Challenge
Show that $T X T^\dagger = \frac{1}{\sqrt2}(X + Y)$. Starting from the stabilizer $X_1$ of $\ket{+}$, what does one T gate turn it into? Why does a circuit with $t$ T gates need, in this approach, up to $2^t$ Pauli strings per stabilizer?

::: solution
$T X T^\dagger = \begin{pmatrix} 0 & \bar\omega \\ \omega & 0 \end{pmatrix}$, and $\frac{1}{\sqrt2}(X + Y) = \frac{1}{\sqrt2}\begin{pmatrix} 0 & 1 - i \\ 1 + i & 0 \end{pmatrix}$, which is the same since $\omega = \frac{1 + i}{\sqrt2}$. So the stabilizer $X_1$ of $\ket{+}$ becomes $\frac{1}{\sqrt2}(X_1 + Y_1)$, a sum of two Pauli strings. Clifford gates map each string in a sum to one string, but every T gate that acts on an X or Y letter can split a string into two, so after $t$ T gates there can be $2^t$ strings. The cost grows exponentially with the number of T gates and only polynomially with the number of qubits.
:::
:::
