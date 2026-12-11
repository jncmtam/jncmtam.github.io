---
id: P01
title: Your first circuits in code
slug: first-circuits-in-code
headline: ["The same Bell pair in three frameworks,", "and the bit order that catches everyone once."]
dek: "Every circuit in this course so far lived on paper. This lesson writes them as programs in Qiskit, Cirq and CUDA-Q, shows what each framework returns, and pins down the conventions that make the same circuit print different strings: qubit order, Pauli labels and sampled against exact results."
keywords: ["Qiskit", "Cirq", "CUDA-Q", "quantum programming", "quantum SDK", "QuantumCircuit", "kernel", "Sampler", "Estimator", "primitives", "bit order", "endianness", "little-endian", "Bell state", "GHZ state", "parameterised circuit", "shots", "statevector simulator", "Jupyter", "Colab"]
level: L1
minutes: 45
date: 2026-12-11
before: "Lesson 1.5 on many qubits and CNOT. Some Python helps; the notebook explains each line."
prereqs: [C05]
objectives:
  - Write, simulate and sample a Bell circuit in Qiskit, Cirq and CUDA-Q
  - Convert between the bit orders used by each framework and by this course
  - Tell sampled counts from exact expectation values, and estimate the shot noise in counts
  - Build a parameterised circuit and sweep its parameter
posts: []
reading:
  - ref: javadi-abhari-2024
    where: "Sections on circuits, primitives and the transpiler"
    why: "The design of Qiskit, explained by its developers."
  - ref: cirq-docs
    where: "The guide to circuits, qubits and simulation"
    why: "Cirq's own introduction, with the moment-by-moment circuit model."
  - ref: cudaq-docs
    where: "Quick start and the section on kernels"
    why: "How CUDA-Q compiles Python kernels and chooses a simulator or a device."
quiz:
  - q: "In Qiskit, a two-qubit circuit applies X to qubit 0 only and measures both. Which string is printed?"
    options: ["10", "01", "00", "11"]
    answer: 1
    why: "Qiskit writes qubit 0 as the rightmost character."
  - q: "Cirq's histogram for a Bell circuit on qubits a, b shows keys 0 and 3. What does 3 mean?"
    options: ["Both qubits read 1, with the first qubit as the most significant bit", "Three shots", "Only qubit b read 1", "An error code"]
    answer: 0
    why: "The integer 3 is the binary string 11."
  - q: "You sample a circuit whose ideal probability of 00 is 0.5 with 1,000 shots. What spread in the count of 00 is normal from run to run?"
    options: ["About 1", "About 5", "About 16", "About 160"]
    answer: 2
    why: "The standard deviation of a binomial count is √(Np(1 − p)) = √250 ≈ 16."
  - q: "What is the difference between a Sampler and an Estimator?"
    options: ["A Sampler is faster", "A Sampler returns measured bit strings; an Estimator returns expectation values of observables", "An Estimator only runs on hardware", "There is none"]
    answer: 1
    why: "Both are primitives: one gives counts, the other numbers like ⟨ZZ⟩."
  - q: "In Qiskit, the Pauli label \"ZI\" on two qubits means:"
    options: ["Z on qubit 0 and I on qubit 1", "Z on both", "I on qubit 0 and Z on qubit 1", "It depends on the backend"]
    answer: 2
    why: "Pauli labels follow the same rightmost-is-qubit-0 rule as bit strings."
---

Every circuit in this course has been drawn on paper: a wire per qubit, boxes for gates, a meter at the end. A quantum program is the same drawing written as code. The code is short, often ten lines, and the hard part is elsewhere: knowing what the program hands back, in which order, and how much of what you see is noise from sampling.
{: .lead-in }

Three open-source frameworks cover most of what you will meet. **Qiskit**, started by IBM, connects directly to IBM's cloud machines. **Cirq**, from Google Quantum AI, models a circuit as a sequence of moments, which suits hardware where timing matters. **CUDA-Q**, from NVIDIA, compiles quantum kernels written in Python or C++ and runs them on CPU or GPU simulators or on hardware from several vendors. All three can describe any circuit in this course.

::: try The notebook for this lesson
Every program in this lesson, with its output, runs in your browser on Google Colab or on your own machine. Nothing needs an account.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P01-first-circuits.ipynb) [Download the notebook](/assets/learn/notebooks/P01-first-circuits.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P01-first-circuits.ipynb)
{: .nb-links }
:::

## One Bell pair, three programs

The Bell circuit of Lesson 1.5 is a Hadamard on the first qubit and a CNOT from it to the second. In Qiskit:

```python
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()

result = StatevectorSampler().run([qc], shots=1000).result()
print(result[0].data.meas.get_counts())     # e.g. {'00': 507, '11': 493}
```

In Cirq, qubits are objects and the circuit is built from a list of operations:

```python
import cirq

a, b = cirq.LineQubit.range(2)
circuit = cirq.Circuit(cirq.H(a), cirq.CNOT(a, b), cirq.measure(a, b, key="m"))
result = cirq.Simulator().run(circuit, repetitions=1000)
print(result.histogram(key="m"))            # e.g. Counter({3: 506, 0: 494})
```

In CUDA-Q, the circuit is a function marked as a kernel, which the framework compiles before it runs:

```python
import cudaq

@cudaq.kernel
def bell():
    q = cudaq.qvector(2)
    h(q[0])
    x.ctrl(q[0], q[1])
    mz(q)

print(cudaq.sample(bell, shots_count=1000))  # e.g. { 00:518 11:482 }
```

The three outputs agree once you read them correctly: only 00 and 11 appear, each about half the time. Cirq reports the outcome as an integer, so 3 is the string 11.

::: definition Circuit, kernel and shot
A **circuit** (Qiskit, Cirq) is a data structure listing gates on numbered qubits; you can print it, transform it and send it to a simulator or device. A **kernel** (CUDA-Q) is a function that the framework compiles into such a circuit. One **shot** is one run of the circuit ending in measurement: it yields one bit string. A job with $N$ shots returns **counts**, the number of times each string appeared.
:::

## Sampled and exact

A simulator can return two kinds of answer. It can sample shots, as hardware does, giving counts that fluctuate from run to run. Or it can hand back the exact state vector and exact expectation values, which hardware never can.

Qiskit names the two jobs. A **Sampler** returns counts. An **Estimator** returns expectation values $\langle O\rangle$ of observables $O$ written as sums of Pauli strings. On a simulator the Estimator can be exact; on hardware it estimates $\langle O\rangle$ from shots in the bases that $O$ needs. Cirq and CUDA-Q offer the same pair: `run` and `simulate` in Cirq, `sample` and `observe` in CUDA-Q.

How large is the noise from sampling alone? If an outcome has probability $p$, its count in $N$ shots is binomial, with mean $Np$ and standard deviation $\sqrt{Np(1-p)}$. For the Bell pair with 1,000 shots that is $\sqrt{250} \approx 16$: counts like 507 and 493 are exactly what an ideal machine produces. Lesson 8.5 turns this into error bars.

## Bit order

The three frameworks print the same Bell outcomes, because 00 and 11 read the same in both directions. Apply X to the first qubit only, though, and they disagree.

<div class="table-wrap" markdown="1">

| Framework | Circuit: X on the first qubit of two | Printed | Rule |
|---|---|---|---|
| This course | X on qubit 1 | 10 | first qubit on the left |
| Cirq | `cirq.X(a)` | 2 (binary 10) | first qubit is the most significant bit |
| CUDA-Q | `x(q[0])` | 10 | first qubit on the left |
| Qiskit | `qc.x(0)` | 01 | qubit 0 on the **right** |

</div>

::: pitfall "Reversed strings and reversed Paulis"
Qiskit numbers qubits from 0 and writes qubit 0 as the rightmost character of every bit string. The same rule applies to Pauli labels: `SparsePauliOp("ZI")` puts Z on qubit 1 and I on qubit 0. A result copied from Qiskit into a formula written in this course's order must be reversed, and so must an observable copied the other way. When in doubt, apply X to one qubit and look where the 1 appears.
:::

<figure class="wg-fig"><div class="wg" data-widget="circuit" data-qubits="3" data-preset="H:1 CX:1>2" data-title="Bell and GHZ, in course order" data-presets="Bell pair=H:1 CX:1>2;GHZ on three=H:1 CX:1>2 CX:2>3;X on qubit 1 only=X:1;Psi plus=H:1 CX:1>2 X:2"><p class="wg-alt">Interactive circuit composer for three qubits. A diagram shows three wires, q1 on top. Buttons add single-qubit gates or CNOTs; preset buttons load a Bell pair, a three-qubit GHZ state, a single X on qubit 1, and the Bell state Psi plus. Bars show the probability and dials the phase of each of the eight amplitudes, labelled with qubit 1 on the left, and a button samples 100 shots.</p></div><figcaption><b>Try it.</b> Load "X on qubit 1 only" and note that the string reads 100, with qubit 1 on the left. Qiskit would print 001 for the same circuit. Then build the GHZ state and sample it: only 000 and 111 appear.</figcaption></figure>

## Parameters

Many algorithms run one circuit with many settings of its rotation angles: the variational loops of Lessons 2.9 and 8.4 do nothing else. Rebuilding the circuit for each angle wastes time, so each framework lets a gate carry a symbol that is bound to a number at run time.

```python
from qiskit.circuit import Parameter

theta = Parameter("θ")
qc = QuantumCircuit(1)
qc.ry(theta, 0)
qc.measure_all()
jobs = [(qc, [t]) for t in (0.0, 0.8, 1.6, 2.4, 3.2)]   # five angles, one circuit
```

For $R_y(\theta)|0\rangle$ the probability of reading 1 is $\sin^2(\theta/2)$; the notebook sweeps $\theta$ and plots the sampled curve over the exact one. Cirq uses symbols from the SymPy library for the same purpose, and a CUDA-Q kernel takes the angle as an ordinary function argument.

::: result What a framework does for you
Given a circuit, a framework can (1) draw it, (2) simulate it exactly or by sampling, (3) compile it to the gates and connections of a particular device (Lesson 8.2), and (4) send it to that device and collect the counts (Lesson 8.5). The physics is in the circuit; the conventions, such as bit order, belong to the framework.
:::

::: lab Where this shows up
Code that accompanies a paper or a benchmark is written in frameworks like these, and reading it needs the conventions of this lesson: which qubit sits on the left, whether a number was sampled or computed exactly, and how many shots stand behind it. CUDA-Q is aimed at GPU simulation and at hybrid programs that mix GPU computing with quantum kernels. Fixed seeds and recorded shot counts are what make any of this code reproducible.
:::

## Summary

- A quantum program builds a circuit (or a kernel), runs it for $N$ shots and returns counts; simulators can also return exact states and expectation values.
- A Sampler returns counts; an Estimator returns $\langle O\rangle$ for Pauli observables.
- Counts fluctuate binomially: the standard deviation of a count is $\sqrt{Np(1-p)}$.
- Qiskit writes qubit 0 on the right of bit strings and Pauli labels; Cirq and CUDA-Q, like this course, put the first qubit on the left.
- Parameterised gates let one circuit run at many angles without being rebuilt.

## Exercises

::: exercise 1 · Warm-up
A three-qubit circuit applies X to the qubit numbered 0 in Qiskit (the first qubit, `q[0]`, in CUDA-Q). What string does each framework print, and what is it in this course's notation?

::: solution
Qiskit prints 001; CUDA-Q prints 100; in this course the state is $|100\rangle$, with qubit 1 (the first) on the left.
:::
:::

::: exercise 2 · Warm-up
Write the Qiskit circuit that prepares $|\Psi^+\rangle = (|01\rangle + |10\rangle)/\sqrt2$ from $|00\rangle$, and say which strings appear in its counts.

::: solution
`qc.h(0); qc.cx(0, 1); qc.x(1)`. The counts contain only 01 and 10, each about half the time. Reversing 01 gives 10 and the other way round, so the pair of strings is the same in either bit order.
:::
:::

::: exercise 3 · Core
A Qiskit job on four qubits returns the string 0011 most often. Which qubits read 1? Write the outcome in this course's notation, and give the integer Cirq would report for the same outcome on qubits listed in order 0, 1, 2, 3.

::: solution
Reading from the right, qubits 0 and 1 read 1 and qubits 2 and 3 read 0. In course order (first qubit on the left) the string is 1100. Cirq, with qubit 0 as the most significant bit, reports binary 1100 = 12.
:::
:::

::: exercise 4 · Core
You sample $R_y(\theta)|0\rangle$ at $\theta = \pi/2$ with 1,000 shots. What count of 1 do you expect, and within what range would you expect about 95% of repeated runs to fall?

::: solution
$p = \sin^2(\pi/4) = 1/2$, so the mean count is 500 with standard deviation $\sqrt{1000 \cdot 0.25} \approx 15.8$. About 95% of runs fall within two standard deviations: roughly 468 to 532.
:::
:::

::: exercise 5 · Core
For the Bell state $|\Phi^+\rangle$, what does an exact Estimator return for the observables $ZZ$, $XX$, $ZI$ and $YY$? Does bit order matter for any of these four?

::: solution
$\langle ZZ\rangle = 1$, $\langle XX\rangle = 1$, $\langle ZI\rangle = 0$ and $\langle YY\rangle = -1$. The state is symmetric under swapping the qubits and $ZZ$, $XX$, $YY$ are symmetric labels, so order does not matter for them; $ZI$ and $IZ$ both give 0 here. For a state without that symmetry, $ZI$ and $IZ$ can differ, and Qiskit's label order then matters.
:::
:::

::: exercise 6 · Challenge
How many shots do you need before sampling can tell a probability of 0.50 from one of 0.51, in the sense that the two differ by at least two standard errors? What does this say about using a sampler to check a simulator to three decimal places?

::: solution
The standard error of an estimated probability near 0.5 is $\sqrt{0.25/N}$. Requiring $2\sqrt{0.25/N} \le 0.01$ gives $\sqrt N \ge 100$, so $N \ge 10{,}000$. Each extra decimal place costs a factor of 100 in shots, so checks to three decimals ($10^{-3}$) need about a million shots. For exact checks, compare state vectors or exact expectation values instead.
:::
:::

::: exercise 7 · Challenge
Write a short Python function that converts a Qiskit counts dictionary into this course's order, and say how you would test it with a one-gate circuit.

::: solution
```python
def to_course_order(counts):
    return {key[::-1]: n for key, n in counts.items()}
```
Reversing each key puts qubit 0 on the left. Test: on three qubits apply X to qubit 0 only; Qiskit returns `{'001': N}`, and the function must give `{'100': N}`. An identity function fails this test.
:::
:::
