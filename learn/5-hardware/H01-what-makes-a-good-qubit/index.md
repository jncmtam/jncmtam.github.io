---
id: H01
title: What makes a good qubit
slug: what-makes-a-good-qubit
headline: ["Five requirements written down in 2000,", "and the numbers that now stand behind them."]
dek: "Almost any two-level quantum system can be called a qubit. Very few make good ones. In 2000 David DiVincenzo listed what a physical system must offer before it can run quantum algorithms, and his list is still how platforms are judged. This lesson goes through the criteria, turns them into the figures of merit that appear on every device's specification sheet, and shows with an error budget why the number of qubits says little on its own."
keywords: ["DiVincenzo criteria", "qubit figures of merit", "gate fidelity", "coherence time", "gate time", "readout fidelity", "initialization", "reset", "leakage", "connectivity", "crosstalk", "scalability", "error budget", "flying qubits"]
level: L2
minutes: 35
date: 2026-12-11
before: "Lesson 1.10 for universal gate sets and Lesson 3.4 for T1 and T2."
prereqs: [C10, I04]
objectives:
  - State DiVincenzo's five criteria for computation and two for communication, and give an example of a system that fails each
  - Translate the criteria into measurable figures of merit, and explain why error per gate matters more than coherence time alone
  - Estimate how deep a circuit a device can run from its gate and readout errors
  - Explain why a larger qubit count does not by itself make a more capable computer
posts: []
reading:
  - ref: divincenzo-2000
    where: "The whole paper"
    why: "The original criteria, each explained with the physics behind it. Short and still current."
  - ref: krantz-2019
    where: "The introduction and the section on qubit figures of merit"
    why: "How the criteria look in practice for superconducting qubits."
  - ref: bruzewicz-2019
    where: "The introduction"
    why: "The same criteria applied to trapped ions, for comparison."
  - ref: proctor-2022
    where: "The introduction and main results"
    why: "Why single numbers summarise a computer poorly, measured on many real devices."
quiz:
  - q: "Which of these is not one of DiVincenzo's five criteria for computation?"
    options: ["A universal set of gates", "Long coherence times compared with gate times", "Room-temperature operation", "Qubit-specific measurement"]
    answer: 2
    why: "Temperature is not a criterion. The five are a scalable system of well-characterised qubits, initialisation, long coherence compared with gate time, a universal gate set, and qubit-specific measurement."
  - q: "A qubit has $T_2 = 100\\,\\mu$s and two-qubit gates of 50 ns. Roughly how many gates fit in one coherence time?"
    options: ["20", "200", "2,000", "2 million"]
    answer: 2
    why: "$100\\,\\mu\\text{s} / 50\\,\\text{ns} = 2{,}000$. The ratio, not either number alone, sets the error from decoherence per gate."
  - q: "A circuit has $\\lambda = 3$ expected errors per run. About what fraction of runs finish with no error?"
    options: ["5%", "33%", "50%", "97%"]
    answer: 0
    why: "With independent errors the chance of none is about $e^{-\\lambda} = e^{-3} \\approx 0.05$."
  - q: "Why does DiVincenzo's list include the ability to initialise qubits quickly, not just once at the start?"
    options: ["It saves energy", "Error correction keeps consuming fresh ancilla qubits in a known state", "It makes gates faster", "It is needed only for photons"]
    answer: 1
    why: "Every round of error correction measures and resets ancillas, so reset speed and quality enter the cycle time and the error rate."
  - q: "Machine A has 1,000 qubits with two-qubit error $10^{-2}$; machine B has 50 qubits with error $10^{-3}$. With no error correction, which can run more gates before an error is likely?"
    options: ["They are equal", "A", "B", "It depends only on the number of qubits"]
    answer: 2
    why: "The number of gates that fit in an error budget scales as one over the error rate. A one-layer circuit on all 1,000 qubits of A already expects several errors."
---

In February 2000 David DiVincenzo, a physicist at IBM's research laboratory in Yorktown Heights, posted a paper with a plain title: "The physical implementation of quantum computation". By then many groups had shown that some quantum system could hold a qubit: nuclear spins in molecules, trapped ions, photons, superconducting circuits, electrons in semiconductors. DiVincenzo asked what it would take for any of them to become a computer.
{: .lead-in }

He answered with a list of five requirements, plus two more for sending quantum information between machines. The list is short, says nothing about any particular technology, and a quarter of a century later is still the frame in which every platform is compared. This lesson starts from it and ends with the numbers that make it concrete.

## DiVincenzo's criteria

::: definition The DiVincenzo criteria
For quantum computation:

1. A **scalable physical system with well-characterised qubits**.
2. The ability to **initialise** the qubits to a simple state, such as $|00\ldots0\rangle$.
3. **Long coherence times**, much longer than the time of a gate.
4. A **universal set of gates**.
5. **Qubit-specific measurement**.

For quantum communication, also:

6. The ability to convert between stationary qubits and **flying qubits**.
7. The ability to transmit flying qubits faithfully between distant locations.
:::

Each criterion rules out systems that look promising at first.

- **Well-characterised** means the qubit's two levels are well separated from any others the system has. A harmonic oscillator has equally spaced levels, so a pulse meant to move $|0\rangle \to |1\rangle$ also moves $|1\rangle \to |2\rangle$, and the qubit **leaks** out of its two-level space. The transmon of Lesson 5.2 is engineered around this.
- **Initialisation** has to be fast and repeatable, because error correction consumes fresh ancilla qubits in every round (Lesson 4.7). Cooling a system to its ground state by waiting several $T_1$ is often too slow, so most platforms reset actively.
- **Coherence much longer than gate time** is a ratio. A slow qubit with long coherence and a fast qubit with short coherence can make the same number of gates before decohering.
- A **universal gate set** needs at least one entangling gate (Lesson 1.10), which needs qubits to interact in a controlled way, and to stop interacting when told to.
- **Qubit-specific measurement** must read one qubit without disturbing its neighbours. Measuring in the middle of a circuit (Lesson 1.11) adds the condition that the measured qubit can be reused.

The last two criteria concern networks: photons travel well but are hard to store, and matter qubits store well but do not travel. Lessons 7.5 and 5.5 return to this.

## From criteria to numbers

Each criterion has become a set of measurable figures of merit that appear on every device's specification sheet:

<div class="table-wrap" markdown="1">

| Criterion | Figures of merit |
|---|---|
| Well-characterised, scalable | Number of qubits, connectivity, leakage rate, crosstalk, uniformity across the chip |
| Initialisation | Reset time, reset error |
| Coherence | $T_1$, $T_2^*$, $T_2$ (Lesson 3.4), compared with gate times |
| Universal gates | One- and two-qubit gate errors and durations |
| Measurement | Readout error, readout time, effect on neighbours |

</div>

Decoherence is only one source of gate error. Control pulses are imperfect, neighbouring qubits respond to pulses meant for others, and the gates themselves can leak population. So the number that matters most is the **error per gate**, measured directly by the methods of Lesson 5.8. For the best two-qubit gates on several platforms, it is now around $10^{-3}$, close to the thresholds of Lesson 4.9.

## An error budget

Without error correction, a circuit works only if it is likely to finish with no error at all. If errors are independent and the circuit has $\lambda$ errors on average, the chance of none is about $e^{-\lambda}$.

::: result Error budget
For $n$ qubits and depth $d$, with each layer applying about $n/2$ two-qubit gates of error $\varepsilon_2$, and with readout error $\varepsilon_r$ per qubit,
$$\lambda \approx d\,\frac{n}{2}\,\varepsilon_2 + n\,\varepsilon_r ,\qquad P(\text{no error}) \approx e^{-\lambda}.$$
To keep $\lambda$ near 1, the number of two-qubit gates $dn/2$ must be at most about $1/\varepsilon_2$.
:::

<figure class="wg-fig">
<div class="wg" data-widget="bench" data-mode="budget"><p class="wg-alt">Interactive error budget. Sliders set the number of qubits, the circuit depth, the two-qubit gate error and the readout error, each on a logarithmic scale. A chart plots the chance that a run has no error against depth, as a green curve, with a dashed curve for gates ten times better and a dot at the chosen depth. Readouts give the expected number of errors per run, the chance of none, and the largest depth at which that chance is still one half.</p></div>
<figcaption><b>Try it.</b> With 20 qubits and a two-qubit error of 3×10⁻³, the chance of a clean run falls below one half at a depth of about 13. Raise the qubits to 50: the usable depth falls to about 2, partly because 50 readouts already use much of the budget. Lower the readout error and the gate error and watch the depth come back.</figcaption>
</figure>

The budget explains why the number of qubits alone says little. A machine with more qubits can run wider circuits, but only if its errors are low enough that a full layer across all of them is unlikely to fail. Beyond a few thousand gates, no realistic physical error rate is enough, and error correction (Part 4) is needed.

::: pitfall "A computer with more qubits can run bigger algorithms"
A device with 1,000 qubits and two-qubit errors of 1% expects about six errors in a single layer of gates across all of its qubits. A device with 50 qubits and errors of 0.1% can run about 30 such layers before expecting one error. Qubit counts are easy to compare and to announce; error rates, connectivity and measurement are what decide what a device can run.
:::

::: lab Where this shows up
Cloud providers publish calibration data for every qubit: $T_1$, $T_2$, readout error, and one- and two-qubit gate errors, often with the median and the worst values across the chip. The numbers drift with time, and compilers use the latest calibration to choose which physical qubits to use (Lesson 8.2). Whole-device benchmarks such as quantum volume and layer fidelity try to fold many figures of merit into one, with the trade-offs discussed in Lesson 5.8.
:::

## Summary

- DiVincenzo's criteria: scalable well-characterised qubits, initialisation, coherence long compared with gate time, a universal gate set and qubit-specific measurement; plus conversion to and transmission of flying qubits for networks.
- In practice they become figures of merit: qubit number and connectivity, leakage, reset, $T_1$ and $T_2$, gate errors and durations, readout error and time.
- The error per gate, which includes decoherence and control errors, is the most important single number.
- Without error correction, a circuit runs reliably only while the expected number of errors $\lambda \approx (\text{number of gates})\times\varepsilon$ stays near 1 or below.

## Exercises

::: exercise 1 · Warm-up
For each system, name the DiVincenzo criterion it fails most obviously: (a) a large ensemble of nuclear spins in a liquid, measured only as a total magnetisation; (b) a harmonic oscillator used directly as a qubit; (c) a qubit that can only be reset by waiting ten minutes.

::: solution
(a) Qubit-specific measurement, and with it scalability, since the signal is an average over many molecules. (b) Well-characterised qubits: the levels are equally spaced, so the system leaks out of $\{|0\rangle, |1\rangle\}$. (c) Initialisation: reset is far too slow for repeated error-correction rounds.
:::
:::

::: exercise 2 · Warm-up
A trapped-ion qubit has $T_2 = 1$ s and two-qubit gates lasting $100\,\mu$s. A superconducting qubit has $T_2 = 100\,\mu$s and two-qubit gates lasting 50 ns. Compare the number of gates per coherence time.

::: solution
Ion: $1\,\text{s}/100\,\mu\text{s} = 10^4$. Superconducting: $100\,\mu\text{s}/50\,\text{ns} = 2\times10^3$. The ion fits more gates in its coherence time, but its gates are 2,000 times slower in wall-clock time, which matters for long algorithms.
:::
:::

::: exercise 3 · Core
A circuit on 20 qubits has depth 50. Each layer has 10 two-qubit gates with error $10^{-2}$ and 20 one-qubit gates with error $10^{-3}$, and each qubit is read out with error $2\times10^{-2}$. Find $\lambda$ and the chance of an error-free run.

::: solution
Per layer: $10\times0.01 + 20\times0.001 = 0.12$. Over 50 layers: 6. Readout: $20\times0.02 = 0.4$. $\lambda = 6.4$, and $e^{-6.4} \approx 0.0017$: fewer than one run in 500 is error-free.
:::
:::

::: exercise 4 · Core
With the budget of the widget (one-qubit errors $\varepsilon_2/10$), what two-qubit error is needed to run depth 100 on 100 qubits with $\lambda \leq 1$, ignoring readout?

::: solution
Per layer: $50\varepsilon_2 + 100\times\frac{\varepsilon_2}{10} = 60\varepsilon_2$. Over 100 layers, $6000\varepsilon_2 \leq 1$, so $\varepsilon_2 \leq 1.7\times10^{-4}$, below what any platform offers today. This is the regime where error correction becomes necessary.
:::
:::

::: exercise 5 · Core
Explain why a transmon's third level, $|2\rangle$, matters for gate design even though it is never used to store information. What happens if a gate pulse is too short?

::: solution
The transmon's levels are only slightly unequally spaced (Lesson 5.2), so a pulse at the $|0\rangle \to |1\rangle$ frequency is also close to the $|1\rangle \to |2\rangle$ frequency. A short pulse has a broad frequency spectrum and drives both transitions, leaking population into $|2\rangle$. Gates must be long enough, or shaped, to avoid that; leakage is especially harmful because it falls outside the error models that codes assume.
:::
:::

::: exercise 6 · Challenge
Machine A has 1,000 qubits with two-qubit error $10^{-2}$; machine B has 50 qubits with $10^{-3}$. Using the budget of the widget and ignoring readout, find for each the number of qubit-layers $n\times d$ that fits in $\lambda = 1$, and the depth available when all qubits are used.

::: solution
Per qubit per layer the error is $\frac12\varepsilon_2 + \frac{1}{10}\varepsilon_2 = 0.6\,\varepsilon_2$. A: $n d = 1/(0.006) \approx 167$, so using all 1,000 qubits not even one layer fits ($\lambda = 6$ for one layer). B: $n d \approx 1{,}667$, so all 50 qubits for about 33 layers.
:::
:::

::: exercise 7 · Challenge
Error correction changes the budget: a logical qubit fails far less often than a physical one, but each logical operation needs many physical qubits and many measurement rounds. Which of DiVincenzo's criteria become harder in a fault-tolerant machine than in a small one, and why?

::: solution
Scalability: the qubit count grows by the code overhead (Lesson 4.7), so wiring, control and cooling must scale too (Lesson 5.9). Initialisation and measurement: every round measures and resets ancillas, so readout and reset must be fast, accurate and must not disturb neighbouring data qubits. Coherence relative to gate time now includes the time spent waiting for measurement and decoding. The gate criterion is unchanged in kind but needs errors safely below threshold, uniformly across the chip.
:::
:::
