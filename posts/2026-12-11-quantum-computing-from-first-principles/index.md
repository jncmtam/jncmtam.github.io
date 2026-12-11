---
title: "It starts with a silent detector. It ends with your own experiment."
dek: "Quantum Computing from First Principles, our free course, is now complete: 81 lessons in nine parts, from a single-photon puzzle through algorithms, error correction and hardware to circuits you run yourself. It is built for self-study, with no account and no certificate."
date: 2026-12-11
topic: Explainers
tags: [QURA Learn, Quantum education]
---

<div class="stats wide">
<div><strong>81 lessons</strong><span>in nine parts, about 68 hours by the lessons' own time estimates</span></div>
<div><strong>573 exercises</strong><span>seven or eight a lesson, from warm-up to challenge, each with a worked solution</span></div>
<div><strong>88 figures</strong><span>interactive: change the experiment and the figure answers</span></div>
<div><strong>347 terms</strong><span>in the glossary, each with its Vietnamese name and the lesson that explains it</span></div>
</div>

## The course opens with a detector that never clicks

In 1986 Philippe Grangier, Gérard Roger and Alain Aspect at the Institut d'Optique in Orsay showed that a single photon sent at a beam splitter makes exactly one of two detectors click, at random. [Lesson 1.1](/learn/the-qubit/) starts there and adds a second beam splitter that brings the two paths back together. With both paths open and their lengths matched, every photon reaches the same detector. The other one never clicks. Block either path and the photons that get through land at random again, half of them at the silent detector.

Opening a second way to reach a detector made it unreachable. Explaining that takes one new idea, the amplitude, and the course builds everything else on it: the qubit, gates and measurement first, then algorithms, noise, error correction, hardware, complexity and cryptography, and at the end, programs that run on real devices.

## Nine parts, with the mathematics first

<div class="table-wrap" markdown="1">

| Part | Lessons | What it covers |
|---|---|---|
| 0. Toolkit | 6 | Complex numbers, vectors and Dirac notation, matrices, tensor products, probability for measurement, reversible computing |
| 1. Qubits and circuits | 12 | What a qubit is, how gates move it, how entanglement links qubits, how circuits are read and simulated |
| 2. Quantum algorithms | 12 | From the first oracle problems to Shor, Grover, Hamiltonian simulation and variational methods, and where the speed-ups stop |
| 3. Quantum information | 9 | Mixed states, noise, channels and entropy |
| 4. Error correction and fault tolerance | 14 | From the three-qubit code to surface codes, decoders, magic states and qLDPC codes, and how to read the experiments |
| 5. Hardware | 9 | What makes a good qubit; transmons, ions, neutral atoms, photons, spins and topological qubits; benchmarking and the control stack |
| 6. Complexity and theory | 6 | BQP, query lower bounds, quantum advantage experiments, QMA, dequantization and other models of computation |
| 7. Cryptography and networks | 6 | Key distribution, the real timeline for breaking RSA, post-quantum cryptography, quantum networks and blind computing |
| 8. Practice | 7 | Writing, compiling and running quantum programs on simulators and real machines |

</div>

Part 0 is there for readers whose linear algebra is rusty. Lessons list the earlier lessons they build on, so you can dip into the toolkit when a lesson points there and skip it otherwise.

## Three routes through the same lessons

Not everyone needs all 81 lessons. The [course page](/learn/) offers three routes and draws each one on a map of the course.

- **Explorer**, 14 lessons, for curious readers with school algebra who want the real ideas.
- **Builder**, 29 lessons, for engineers and students who want to write, run and reason about quantum programs.
- **Researcher**, 30 lessons, for readers heading for papers on algorithms, error correction or hardware.

## Every lesson is built the same way

Each lesson opens with something real, an experiment, a device or a published result, before any definition. An interactive figure lets you run the idea: send photons through the interferometer, put an error on a code and watch the checks light up, or route a circuit onto a chip. Definitions and key results sit in boxes. Pitfall boxes correct common mistakes, and an "In the lab" box shows where the idea turns up in current research.

Seven exercises follow, eight in the toolkit lessons. Two are warm-ups and two are challenges, with core problems between them, and each has a worked solution you open when you are ready. A five-question quiz explains every answer. A reading list points to the same ground in textbooks and other courses, and says what each adds. You can mark lessons complete; the record stays in your browser.

## The last part moves from paper to code

[Lesson 8.1](/learn/first-circuits-in-code/) writes the same circuits in Qiskit, Cirq and CUDA-Q and pins down why they print different bit strings. The lessons after it compile circuits for a model of a 156-qubit IBM processor, reduce the effect of noise with error mitigation, run variational loops, and measure a Bell state with honest error bars.

Each of the seven lessons in Part 8 has a notebook that opens in Google Colab. The notebooks run on local simulators, and where the device matters, on FakeFez, a model of a 156-qubit IBM processor, so no account is needed. In the real-machine lesson, one flag sends the experiment to IBM hardware for readers who have an IBM Quantum account. The [capstone](/learn/capstone-project/) turns all of it into a project of your own: one question, a budget for errors and shots before anything runs, then simulation, a noise model, hardware, and a short report.

## What the course does not give you

- **A certificate.** There are no accounts, grades or certificates.
- **A marker.** The solutions are worked in full, but nobody checks your answers or reads your capstone report.
- **Device numbers that stay current.** Hardware figures are snapshots, and machines change every few months. Lessons name the source of the figures they quote, so you can check them against newer data.
- **Lessons in Vietnamese.** The lessons are in English. The [glossary](/learn/glossary/) gives the Vietnamese name of every term it defines.

## How the course was checked

The order and depth of the course were compared with university syllabi and texts, including MIT 8.370, Stanford CS 259Q and CS 269Q, EPFL CS-308, TU Delft's QuTech courses, John Watrous's course for IBM Quantum, Ronald de Wolf's lecture notes and Nielsen and Chuang. The explanations, figures and exercises are our own.

The circuit simulator behind the interactive figures is tested against known results. The results quoted in Part 8 are the values the notebooks print. Before launch, every DOI and arXiv link in the reading lists was checked, and every lesson was checked on a phone-sized screen.

## Where to start

If complex numbers and matrices feel rusty, begin with [Lesson 0.1](/learn/complex-numbers-and-phase/). Otherwise begin with [Lesson 1.1](/learn/the-qubit/): two open paths, and a detector that stays silent until you block one of them.
