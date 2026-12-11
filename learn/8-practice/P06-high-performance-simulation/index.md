---
id: P06
title: High-performance simulation
slug: high-performance-simulation
headline: ["Every simulator bets on a structure in the circuit.", "Choose the one whose bet your circuit pays."]
dek: "Lesson 1.12 explained why simulating qubits is hard in general. This lesson is about doing it anyway, as well as possible: how much memory and time a state vector really takes, when a matrix product state or a stabilizer tableau does the same job for far less, how noise is simulated, and what GPUs and supercomputers add."
keywords: ["quantum circuit simulation", "high-performance computing", "state-vector simulator", "density-matrix simulator", "quantum trajectories", "matrix product state", "MPS", "bond dimension", "Schmidt rank", "entanglement entropy", "truncation", "stabilizer simulator", "tableau", "Stim", "tensor network contraction", "GPU simulation", "cuQuantum", "cuStateVec", "CUDA-Q", "Qiskit Aer", "single precision"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 1.12 on simulating qubits and Lesson 8.1 on circuits in code."
prereqs: [C12, P01]
objectives:
  - Compute the memory a state vector, a density matrix, a matrix product state and a stabilizer tableau need for a given number of qubits
  - Explain how the bond dimension of a matrix product state tracks entanglement, and predict when it stays small
  - Choose a simulation method for a given circuit, with or without noise, and estimate its cost
  - Describe what GPUs and distributed memory change, and what they cannot change
posts: []
reading:
  - ref: vidal-2003
    where: "The whole letter"
    why: "Simulation cost set by entanglement: the idea behind every matrix-product-state simulator."
  - ref: aaronson-gottesman-2004
    where: "Sections on the tableau algorithm"
    why: "The stabilizer simulator with destabilizers that most later codes build on."
  - ref: haner-steiger-2017
    where: "The introduction and the optimisations"
    why: "How a 45-qubit state vector was spread over a supercomputer."
  - ref: bayraktar-2023
    where: "Sections on state vectors and tensor networks"
    why: "The GPU libraries that CUDA-Q and other simulators call."
quiz:
  - q: "How much memory does a 30-qubit state vector need in double precision?"
    options: ["16 GiB", "1 GiB", "30 GiB", "1 TiB"]
    answer: 0
    why: "16 bytes × 2³⁰ = 16 GiB."
  - q: "Why does a GHZ state on 100 qubits fit easily in a matrix product state?"
    options: ["Because it has few amplitudes", "Because it is a Clifford state", "Because it is not entangled", "Because every cut splits it into a sum of only two product terms, so the bond dimension is 2"]
    answer: 3
    why: "The bond dimension tracks the Schmidt rank across each cut, which is 2 for GHZ."
  - q: "A noisy simulation of 20 qubits with a density matrix needs how much memory, compared with a state vector of the same qubits?"
    options: ["The same", "2²⁰ ≈ a million times as much", "Twice as much", "Half as much"]
    answer: 1
    why: "A density matrix has 4ⁿ entries against 2ⁿ for a state vector."
  - q: "Which circuits can a stabilizer simulator run on thousands of qubits?"
    options: ["Any circuit", "Only circuits with T gates", "Circuits of Clifford gates and Pauli measurements, with Pauli noise", "Only circuits without entanglement"]
    answer: 2
    why: "The Gottesman–Knill theorem; a single T gate breaks it."
  - q: "What does moving a state-vector simulation onto a GPU change?"
    options: ["It makes each gate much faster, while the memory still doubles with every qubit", "Nothing", "It removes the exponential memory cost", "It allows any number of qubits"]
    answer: 0
    why: "GPUs have high memory bandwidth, which state-vector updates need; they do not change the scaling."
---

Simulators are the instrument every quantum programmer uses most. They check that a circuit does what you meant before you spend time on a machine, they produce the noiseless reference against which hardware is judged, and at scale they test claims of quantum advantage. Lesson 1.12 showed that no classical method simulates every circuit efficiently. In practice that leaves a choice: each method exploits some structure, and it is fast exactly when the circuit has that structure.
{: .lead-in }

::: try The notebook for this lesson
The notebook times a state-vector simulator as qubits are added, runs a 100-qubit GHZ circuit as a matrix product state, races the two methods on random circuits of growing depth, simulates a 1,000-qubit Clifford circuit, and runs CUDA-Q on a GPU when one is available.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P06-high-performance-simulation.ipynb) [Download the notebook](/assets/learn/notebooks/P06-high-performance-simulation.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P06-high-performance-simulation.ipynb)
{: .nb-links }
:::

## State vectors

A state vector stores all $2^n$ amplitudes. In double precision each is two 8-byte numbers, so the memory is $16 \cdot 2^n$ bytes: 16 MiB at 20 qubits, 16 GiB at 30, 16 TiB at 40. Single precision halves this and costs accuracy in long circuits. A gate on one qubit touches every amplitude once, in pairs, so the time per gate also grows as $2^n$, and is set mostly by how fast memory can be read.

In the notebook, a random circuit of depth 10 takes about half a second at 22 qubits on one laptop, and roughly four times longer for every two qubits more. That is the $2^n$ law at work.

Two kinds of hardware push the limit up. A **GPU** reads its memory many times faster than a CPU, which suits exactly this workload; NVIDIA's cuStateVec library, part of cuQuantum, is what CUDA-Q's `nvidia` target uses. A GPU with 80 GB of memory holds a 32-qubit state vector in double precision. Beyond one device, the vector is split across many nodes, and gates on the qubits that index the split need communication between them. In 2017 Thomas Häner and Damian Steiger simulated a 45-qubit circuit this way, using half a petabyte of memory.

::: result The memory wall
A state vector of $n$ qubits needs $16 \cdot 2^n$ bytes. Every extra qubit doubles the memory and the time per gate. Faster hardware moves the limit by a few qubits; around 50 qubits no computer can hold a general state, and simulation must exploit structure.
:::

## Matrix product states

Most states that circuits produce early on are only lightly entangled. A **matrix product state** (MPS) stores one small tensor per qubit, linked in a chain. Across each cut of the chain, the state is written as a sum of products,
$$|\psi\rangle = \sum_{a=1}^{\chi} \lambda_a\, |L_a\rangle \otimes |R_a\rangle,$$
its Schmidt decomposition (Lesson 3.2). The number of terms kept, the **bond dimension** $\chi$, sets the cost: memory about $16 \cdot 2n\chi^2$ bytes, and time per two-qubit gate about $\chi^3$. Guifré Vidal showed in 2003 that a circuit whose states keep a small Schmidt rank across every cut can be simulated efficiently in this way.

::: definition Bond dimension and entanglement
The **bond dimension** of an MPS is the largest number of Schmidt terms it keeps across any cut. A product state has $\chi = 1$; a GHZ state has $\chi = 2$ across every cut; a typical random state needs $\chi = 2^{n/2}$ at the middle cut. The entanglement entropy across a cut is at most $\log_2\chi$. Keeping only the $\chi$ largest Schmidt coefficients gives an approximate MPS with a controlled error.
:::

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="sim"><p class="wg-alt">Interactive chart of simulation memory. On a logarithmic memory axis from kilobytes to zettabytes, against the number of qubits from 10 to 100, four curves show a density matrix, a state vector, a matrix product state of a chosen bond dimension, and a stabilizer tableau. Dashed lines mark a 16 GB laptop and the 0.5 PB used for 45 qubits in 2017. Sliders set the number of qubits and the bond dimension. Readouts give the memory of the state vector and of the matrix product state, and the bond dimension at which the MPS would be exact.</p></div><figcaption><b>Try it.</b> At 50 qubits the state vector needs 16 PiB (binary units: 1 PiB is 2<sup>50</sup> bytes) while an MPS with <span class="math">$\chi = 16$</span> needs under a megabyte. Raise <span class="math">$\chi$</span> to <span class="math">$2^{12}$</span> and watch the MPS cost climb; an exact MPS of 50 qubits would need <span class="math">$\chi = 2^{25}$</span>.</figcaption></figure>

The bet is visible in the notebook. A 100-qubit GHZ circuit runs as an MPS in a fraction of a second. On 24 qubits, random circuits race as follows:

<div class="table-wrap" markdown="1">

| Depth | 4 | 8 | 12 | 14 | 16 |
|---|---|---|---|---|---|
| MPS (s) | 0.006 | 0.011 | 0.094 | 0.60 | 3.6 |
| State vector (s) | 0.62 | 1.37 | 2.17 | 2.72 | 3.01 |

</div>

The state-vector time grows only in proportion to the number of gates. The MPS time grows with $\chi^3$, and in a random circuit $\chi$ can double with every second layer; in a separate run, depth 20 took the MPS over two minutes. Times are for one run on one laptop and will differ on yours.

::: pitfall "Silent truncation"
Many MPS simulators cap the bond dimension, by default or by a setting, and discard the smallest Schmidt coefficients without stopping. The result is then approximate, and its error can grow without warning as the circuit deepens. Check the truncation error the simulator reports, or rerun with a larger cap and compare.
:::

## Stabilizer circuits

Circuits made of Clifford gates and Pauli measurements are tracked by their stabilizers (Lessons 1.12 and 4.6). Scott Aaronson and Daniel Gottesman's tableau, which also stores the destabilizers, needs about $4n^2$ bits and updates one or two columns per gate. The notebook simulates a 1,000-qubit GHZ circuit in under a second. Error-correction research relies on such simulators, because its circuits are Clifford circuits with Pauli noise; Craig Gidney's Stim samples them at very high speed.

## Noise

A noisy circuit produces a mixed state. A **density matrix** describes it exactly, at $16 \cdot 4^n$ bytes: 16 GiB at 15 qubits, the same as a pure state of 30. The alternative is **quantum trajectories**: for each shot, sample which error happens after each gate and simulate the resulting pure state. Averages over many trajectories converge to the density-matrix result. Trajectories cost one state vector of memory and one run per shot, so they win once the density matrix no longer fits in memory, and often sooner. Qiskit Aer and CUDA-Q offer both.

::: lab Where this shows up
Simulator benchmarks are part of every claim of quantum advantage, as Lesson 6.3 described: tensor-network contraction on GPUs answered the first one. Day to day, simulation runs inside the workflows of this part: a state-vector or MPS run gives the reference value for mitigation (Lesson 8.3), a noisy trajectory simulation predicts what a device will return (Lesson 8.5), and stabilizer sampling estimates the logical error rates of error-correcting codes.
:::

## Summary

- A state vector costs $16 \cdot 2^n$ bytes and $2^n$ time per gate; GPUs and supercomputers add a few qubits at a time.
- A matrix product state costs about $2n\chi^2$ numbers; it is efficient while the entanglement across every cut stays small, and approximate when $\chi$ is capped.
- Clifford circuits with Pauli noise run on thousands of qubits with stabilizer tableaux of about $4n^2$ bits.
- Noise is simulated with a density matrix ($4^n$ entries) or with trajectories (one state vector per shot).
- Choose the method whose structure matches the circuit, and check approximate methods for convergence.

## Exercises

::: exercise 1 · Warm-up
How much memory does a state vector of 30 qubits need in double precision? In single precision? Of 34 qubits in double precision?

::: solution
$16 \times 2^{30}$ bytes $= 16$ GiB; 8 GiB in single precision. 34 qubits: $16 \times 2^{34}$ bytes $= 256$ GiB.
:::
:::

::: exercise 2 · Warm-up
What is the largest state vector, in double precision, that fits in a GPU with 80 GB of memory? In single precision?

::: solution
$16 \cdot 2^n \le 8\times10^{10}$ gives $2^n \le 5\times10^9$, so $n = 32$ (using 64 GiB, about 69 GB). In single precision, $8 \cdot 2^{33} \approx 69$ GB, so $n = 33$.
:::
:::

::: exercise 3 · Core
How much memory does an MPS of 100 qubits with $\chi = 64$ need? What bond dimension would make it exact, and how much memory would that need?

::: solution
$16 \times 2 \times 100 \times 64^2 \approx 1.3\times10^7$ bytes, about 13 MB. An exact MPS needs $\chi = 2^{50}$ at the middle cut, and the middle tensors alone would need $16 \times 2 \times 2^{100}$ bytes, far beyond any computer.
:::
:::

::: exercise 4 · Core
Write the Schmidt decomposition of the GHZ state $(|0\cdots0\rangle + |1\cdots1\rangle)/\sqrt2$ across a cut after the first $k$ qubits, and explain why its MPS has $\chi = 2$.

::: solution
$\tfrac{1}{\sqrt2}|0^k\rangle|0^{n-k}\rangle + \tfrac{1}{\sqrt2}|1^k\rangle|1^{n-k}\rangle$: two orthonormal product terms with coefficients $1/\sqrt2$. Every cut has Schmidt rank 2, so two terms per bond suffice and the MPS is exact with $\chi = 2$.
:::
:::

::: exercise 5 · Core
A noisy simulation of 16 qubits needs 10,000 shots. Compare the memory of a density matrix with that of trajectories, and the number of state-vector-sized runs the trajectories need.

::: solution
Density matrix: $16 \times 4^{16} = 16 \times 2^{32}$ bytes $= 64$ GiB. Trajectories: one state vector of $16 \times 2^{16}$ bytes $= 1$ MiB at a time, run 10,000 times. Each run is cheap, so trajectories are far lighter here; the density matrix gives exact probabilities, which trajectories only estimate.
:::
:::

::: exercise 6 · Challenge
In the table above, the MPS time grows by about a factor of 6 for each two extra layers between depths 12 and 16. If $\chi$ doubles every second layer and the cost per gate grows as $\chi^3$, what factor would you expect? Why might the observed factor be smaller?

::: solution
Doubling $\chi$ multiplies $\chi^3$ by 8. The observed factor is smaller because $\chi$ grows only at the cuts reached by the new layers' entanglement, the edges of the chain saturate at smaller $\chi$ (a cut after $k$ qubits needs at most $2^{\min(k, n-k)}$), and fixed overheads matter at small sizes.
:::
:::

::: exercise 7 · Challenge
A dense stabilizer tableau uses about $4n^2$ bits. How much memory does it need for $10^4$ and for $10^6$ qubits? What does this suggest about simulating very large error-correction experiments?

::: solution
$4 \times 10^8$ bits $= 50$ MB for $10^4$ qubits; $4\times10^{12}$ bits $= 500$ GB for $10^6$. Polynomial does not mean free: at a million qubits a dense tableau is heavy, so large error-correction simulations use sparse or specialised representations, such as Stim's approach of tracking how Pauli errors propagate through the circuit.
:::
:::
