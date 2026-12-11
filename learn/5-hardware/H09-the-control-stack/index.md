---
id: H09
title: The control stack
slug: control-stack
headline: ["A quantum chip is the smallest part of a quantum computer.", "The rest is cables, cold and fast classical logic."]
dek: "Between a line of code and a qubit there are compilers, pulse generators, kilometres of cable, five temperature stages, amplifiers, digitisers and classical processors that must react within microseconds. This lesson follows a gate and a measurement through that stack, explains why wiring and heat limit scaling, why readout and feedback must be fast, and why a decoder that is slightly too slow makes a fault-tolerant computer stall."
keywords: ["control stack", "dilution refrigerator", "cryogenic wiring", "attenuation", "heat load", "arbitrary waveform generator", "frequency multiplexing", "dispersive readout", "parametric amplifier", "HEMT amplifier", "FPGA", "feed-forward", "real-time decoding", "decoder latency", "backlog", "cryo-CMOS", "calibration"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 5.2 for superconducting qubits, Lesson 1.11 for mid-circuit measurement and Lesson 4.8 for decoders."
prereqs: [H02, E08]
objectives:
  - Trace a gate and a measurement through the layers of a control stack, from software to the qubit and back
  - Explain why cryogenic wiring needs attenuation and why heat load limits the number of lines
  - Explain the difference between decoder latency and throughput, and why throughput below the syndrome rate makes waits grow exponentially
  - Describe cryogenic CMOS and other approaches to scaling the control electronics
posts: []
reading:
  - ref: reilly-2015
    where: "The whole paper"
    why: "An overview of the classical side of a quantum computer, and why it becomes the bottleneck."
  - ref: krinner-2019
    where: "The sections on drive, flux and output lines and on heat loads"
    why: "A detailed engineering account of wiring a dilution refrigerator for about a hundred qubits."
  - ref: terhal-2015
    where: "The section on the decoding backlog"
    why: "The argument that a slow decoder makes the computation slow down exponentially."
  - ref: xue-2021
    where: "The main results"
    why: "A cryogenic CMOS chip that controls silicon qubits as well as room-temperature instruments."
quiz:
  - q: "Why are drive lines into a dilution refrigerator heavily attenuated at cold stages?"
    options: ["To save power", "To slow the signals down", "To reduce thermal noise from room temperature reaching the qubits", "To amplify the signal"]
    answer: 2
    why: "A room-temperature line carries about a thousand thermal photons at qubit frequencies; attenuators at cold stages cut that to a tiny fraction."
  - q: "How do superconducting processors read out many qubits without one output line per qubit?"
    options: ["Each qubit's readout resonator has a different frequency, and many share one line", "They measure one qubit at a time", "They use optical fibres", "They do not read out all qubits"]
    answer: 0
    why: "Frequency multiplexing puts several resonators on one feedline, separated in frequency, and the digitiser separates them."
  - q: "A decoder processes each round of syndrome data in 1.2 times the time it takes to measure a round. What happens in a long computation with T gates?"
    options: ["Nothing, latency does not matter", "The decoder catches up", "The logical error rate drops", "The waits before T gates grow exponentially"]
    answer: 3
    why: "Each wait produces more rounds to decode, and the backlog multiplies by the ratio at every T gate."
  - q: "What is the difference between decoder latency and throughput?"
    options: ["They are the same", "Latency is the delay before a result; throughput is the rate at which rounds are processed", "Latency matters only for memory; throughput only for readout", "Latency is the error rate; throughput is speed"]
    answer: 1
    why: "A decoder can have a long latency, for example by pipelining, as long as its throughput keeps up with the syndrome data."
  - q: "What is the main motivation for cryogenic CMOS control electronics?"
    options: ["To replace the qubits", "To make qubits faster", "To reduce the number of cables running from room temperature to the qubits", "To heat the qubits"]
    answer: 2
    why: "Generating signals near the qubits replaces many analogue lines with a few digital ones."
---

In its 2025 experiment below the surface-code threshold, Google's team measured a full round of error-correction syndromes every 1.1 microseconds. In a distance-5 run, a decoder processed those syndromes in real time for up to a million cycles, with an average latency of 63 microseconds from measurement to result.
{: .lead-in }

None of that happens on the quantum chip. It happens in classical electronics, connected to the chip by cables that pass through a refrigerator colder than outer space. As machines grow, this classical part, the **control stack**, sets many of the limits. This lesson follows a gate and a measurement through it.

## From code to pulse

A program passes through several layers before it reaches a qubit:

1. **Compiler.** The circuit is mapped to the device's qubits and connectivity, rewritten into native gates, and optimised (Lesson 8.2).
2. **Pulse layer.** Each native gate becomes a calibrated waveform: for a transmon, a microwave pulse of a few tens of nanoseconds with a shaped envelope, at the qubit's frequency.
3. **Signal generation.** Digital-to-analogue converters and arbitrary waveform generators produce the pulses, which are mixed up to microwave frequencies or synthesised there directly.
4. **Wiring.** Coaxial cables carry each signal through the refrigerator's stages to the chip.

Every gate depends on calibrated numbers, such as frequencies, amplitudes, pulse shapes and phase corrections, for each qubit and each coupler. They drift over time, so machines are recalibrated regularly, much of it by automated routines.

## Cold and wiring

Superconducting and spin qubits sit at the bottom of a **dilution refrigerator**, at about 10 to 20 millikelvin. Above them are stages at roughly 100 mK, 1 K, 4 K and 50 K. The cooling power available falls steeply with temperature: watts at the upper stages, but only microwatts at the coldest.

Every cable is a path for heat. It conducts heat down from warmer stages (the passive load), and signals dissipated in its attenuators deposit more (the active load). Cables must also be heavily attenuated, because a line at room temperature carries about a thousand thermal photons per mode at qubit frequencies, enough to scramble a qubit (Exercise 1). Attenuators at the 4 K, 100 mK and coldest stages absorb this noise and re-emit only the much smaller noise of their own temperature.

Each superconducting qubit typically needs its own drive line and often a flux line for tuning; readout lines are shared. With a few lines per qubit, a thousand qubits need thousands of cables, each with its heat load, connectors and space. In 2019 Sebastian Krinner and colleagues described a refrigerator wired for about a hundred qubits and measured each source of heat. Going much further needs a different design.

## Readout

A superconducting qubit is read out through a resonator whose frequency depends on the qubit's state (dispersive readout). A microwave tone sent past the resonator returns with a phase and amplitude that reveal the state. Resonators for different qubits have slightly different frequencies, so several can share one line, a technique called **frequency multiplexing**.

The returning signal is tiny, a few photons' worth. It is amplified first by a near-quantum-limited parametric amplifier at the coldest stage, then by a transistor amplifier at 4 K, then at room temperature. A fast digitiser records it, and logic in a field-programmable gate array (FPGA) integrates it over a few hundred nanoseconds and decides "0" or "1".

That decision often needs to act within the same run: a conditional gate after a mid-circuit measurement (Lesson 1.11), a correction in teleportation, or a choice of the next gate in error correction. Everything from the end of the measurement to the next pulse is waiting time, during which the other qubits keep decohering.

## Can the decoder keep up?

In error correction, every round of syndrome measurements must eventually be decoded. Two different numbers matter:

- **Latency**: the delay from a round's measurement to its decoded result.
- **Throughput**: how many rounds per second the decoder can process.

For a quantum memory, latency hardly matters: the corrections can be applied in software at the end. Logic is different. Before a $T$ gate applied with a magic state (Lesson 4.11), the decoder must have caught up with every earlier round, because whether a correction is needed depends on it. While the computer waits, it keeps running rounds of error correction, and those rounds join the queue.

::: result The backlog
Let decoding one round take $r$ times as long as measuring it. If $r < 1$, every wait is short and the decoder stays current. If $r > 1$, a wait of $w$ rounds produces $w$ more rounds to decode, and the times before successive $T$ gates grow as $r^j$. A decoder whose throughput is below the syndrome rate makes a long computation stall exponentially, however fast each individual decoding step is.
:::

<figure class="wg-fig">
<div class="wg" data-widget="bench" data-mode="latency"><p class="wg-alt">Interactive model of the decoder backlog. Sliders set the ratio of decoding time per round to the time of one round, from 0.2 to 1.6, and the number of error-correction rounds between successive T gates. A bar chart, with a logarithmic vertical axis, shows the wait before each of 20 T gates, in rounds: green when the decoder keeps up and red when it does not. Readouts give the total time in rounds, compared with the rounds of actual computation, and the wait before the last T gate.</p></div>
<figcaption><b>Try it.</b> With a ratio of 0.8 and 10 rounds between T gates, every wait is under one round and the computation takes 216 rounds. Raise the ratio to 1.05: the last wait is about 17 rounds. At 1.2 it is about 370 rounds, and the total is ten times the computation. At 1.5 the total passes 99,000 rounds.</figcaption>
</figure>

Latency can be traded for throughput by pipelining or by splitting the decoding over many processors working on overlapping windows of rounds. Decoders run on FPGAs, specialised chips, CPUs and GPUs, depending on the speed and accuracy required (Lesson 4.8).

::: pitfall "Scaling a quantum computer means adding qubits"
Each added qubit needs control lines, readout capacity, calibration time and decoding throughput. A thousand-fold increase in qubits with the same stack would need a thousand times the cables, heat budget and room-temperature electronics. Much of the engineering of large machines goes into the stack: multiplexing signals, moving electronics into the refrigerator and making decoders and calibration fast enough.
:::

## Moving electronics into the cold

One solution to the wiring problem is to generate control signals close to the qubits, using CMOS circuits designed to work at cryogenic temperatures. Then a few digital lines from room temperature can replace many analogue ones.

::: result Cryogenic control chips
In 2021 Xiao Xue and colleagues used a CMOS control chip at 3 K to drive silicon spin qubits at 20 mK, and found it achieved the same fidelity as commercial room-temperature instruments. In the same year Sebastian Pauka and colleagues reported a CMOS platform of 100,000 transistors operating near 100 mK, which generated control voltages for a quantum dot device; they estimated that thousands of gate electrodes could be controlled within the cooling power of commercial refrigerators.
:::

The difficulty is power: every milliwatt dissipated at 4 K, or microwatt at the coldest stage, counts against the cooling budget, and the electronics must not inject noise into the qubits.

::: lab Where this shows up
Every hardware company builds or buys a control stack, and several companies sell only that part: control electronics, FPGA firmware and software for pulse-level programming. Classical co-processors, including GPUs, are connected to control systems with low latency so that decoders, calibration routines and hybrid quantum–classical algorithms can run close to the hardware. Trapped-ion and neutral-atom machines face the same questions with different hardware: there, the bottlenecks are lasers, optical modulators and cameras instead of coaxial cables.
:::

## Summary

- A gate passes through a compiler, a calibrated pulse layer, signal generators and cryogenic wiring before reaching the qubit. Calibrations drift and are repeated automatically.
- Dilution refrigerators provide watts at their upper stages and microwatts at the coldest. Lines must be attenuated to remove room-temperature noise, and every line adds heat.
- Readout uses multiplexed resonators, a chain of amplifiers and fast digital discrimination. Feedback must act within a small fraction of the coherence time.
- A decoder needs throughput above the syndrome rate. Below it, the waits before $T$ gates grow exponentially. Latency can be traded for throughput by pipelining and parallel decoding.
- Cryogenic CMOS and multiplexing aim to replace many analogue lines with few digital ones.

## Exercises

::: exercise 1 · Warm-up
The mean thermal photon number of a mode at frequency $f$ is $\bar n = 1/(e^{hf/k_BT} - 1)$. With $h/k_B = 0.048$ K/GHz, find $\bar n$ at 6 GHz for 300 K, 4 K and 20 mK.

::: solution
$hf/k_BT = 0.288\text{ K}/T$. At 300 K: $9.6\times10^{-4}$, so $\bar n \approx 1/9.6\times10^{-4} \approx 1040$. At 4 K: $0.072$, $\bar n \approx 13.4$. At 20 mK: $14.4$, $\bar n \approx e^{-14.4} \approx 5.6\times10^{-7}$.
:::
:::

::: exercise 2 · Warm-up
Google's decoder had an average latency of 63 µs with a cycle time of 1.1 µs. About how many rounds of syndrome data are inside the decoder at any moment? Why does this not stop a memory experiment?

::: solution
$63/1.1 \approx 57$ rounds. In a memory, nothing has to wait for the decoded result, only for the decoder to keep pace, so a long latency is harmless as long as throughput matches one round per 1.1 µs.
:::
:::

::: exercise 3 · Core
An attenuator of $A$ (as a power ratio) at temperature $T$ passes $\bar n_{\text{in}}/A$ of the incoming noise and adds $(1 - 1/A)\,\bar n_T$ of its own. Room-temperature noise of 1040 photons enters a 20 dB attenuator ($A = 100$) at 4 K. What comes out? Why is a single 60 dB attenuator at 4 K not enough, and what does placing further attenuation at colder stages achieve?

::: solution
$1040/100 + 0.99\times13.4 \approx 10.4 + 13.3 \approx 23.7$ photons. A single attenuator at 4 K can never bring the noise below its own $\bar n_{4\text{K}} \approx 13$. Further attenuators at 100 mK and 20 mK divide the incoming noise again and add only their own, much smaller, thermal noise, so the output approaches the cold stage's level.
:::
:::

::: exercise 4 · Core
A 1,000-qubit superconducting processor needs one drive line and one flux line per qubit, plus one readout input and one output line per group of 8 multiplexed qubits. How many lines run into the refrigerator? If each drive line deposits 1 nW of active load at the coldest stage when in use, and the stage can remove 20 µW, what fraction of the budget do the drive lines use? (Illustrative numbers.)

::: solution
$1000 + 1000 + 2\times125 = 2250$ lines. Drive lines: $1000\times1\text{ nW} = 1\,\mu$W, 5% of the budget, before passive loads from all 2,250 cables, which are often larger. Scaling by another factor of 100 would exceed the budget on drive lines alone.
:::
:::

::: exercise 5 · Core
A mid-circuit measurement takes 500 ns, the FPGA decision 200 ns and the conditional pulse 40 ns. During this, 50 other qubits idle with $T_2 = 100\,\mu$s. Using an idle error of $t/(2T_2)$ per qubit, what is the expected number of idle errors? (Illustrative numbers.)

::: solution
$t = 740$ ns, so each qubit gets $0.74/(200) \approx 3.7\times10^{-3}$, and 50 qubits about $0.19$ errors in expectation. Feedback latency is a real cost, which is why techniques such as dynamical decoupling of idle qubits and faster readout matter.
:::
:::

::: exercise 6 · Challenge
In the backlog model, if $r > 1$, the time when the $j$-th $T$ gate can start satisfies $t_{j} = r(t_{j-1} + k)$ with $t_0 = 0$. Show that $t_n = kr\frac{r^n - 1}{r - 1}$ and check the widget's total of about 2,240 rounds for $r = 1.2$, $k = 10$, $n = 20$.

::: solution
Unrolling: $t_1 = rk$, $t_2 = r^2k + rk$, and in general $t_n = k(r + r^2 + \dots + r^n) = kr\frac{r^n - 1}{r - 1}$. With $r = 1.2$: $1.2^{20} \approx 38.3$, so $t_{20} = 10\times1.2\times37.3/0.2 \approx 2240$, against 200 rounds of computation.
:::
:::

::: exercise 7 · Challenge
A decoder has throughput exactly matching the syndrome rate but a latency of 50 rounds. A program has 1,000 $T$ gates in sequence, each needing the decoder to have caught up. Compare the total waiting time with that of a decoder with latency 2 rounds. Suggest one way to reduce the effect of latency without a faster decoder.

::: solution
Each $T$ gate waits about one latency: $1000\times50 = 50{,}000$ rounds against $2{,}000$, a factor of 25 slower. Ways to reduce it: prepare both possible follow-up operations in advance, so that the decoder's result only selects one of two ready options; reorder the circuit so independent $T$ gates wait in parallel; or use a fast, less accurate decoder for the decision and a slower, accurate one in the background.
:::
:::
