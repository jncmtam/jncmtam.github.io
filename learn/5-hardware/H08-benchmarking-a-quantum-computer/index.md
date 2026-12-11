---
id: H08
title: Benchmarking a quantum computer
slug: benchmarking
headline: ["Every quantum computer has an error rate.", "Measuring it honestly is harder than it sounds."]
dek: "How good is a quantum computer? Tomography answers completely and scales terribly. Randomized benchmarking gives one robust number per gate. Cross-entropy benchmarking, quantum volume and layer fidelity each test the whole machine in a different way. This lesson explains what each method measures, why randomized benchmarking ignores preparation and readout errors, how to read the figures companies publish, and why a good average error rate can still hide errors that break real programs."
keywords: ["benchmarking", "state tomography", "process tomography", "gate set tomography", "randomized benchmarking", "Clifford group", "error per Clifford", "SPAM errors", "interleaved RB", "cross-entropy benchmarking", "XEB", "Porter–Thomas", "quantum volume", "heavy outputs", "layer fidelity", "EPLG", "coherent errors", "randomized compiling"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 5.1 for the figures of merit, Lesson 3.5 for fidelity, and Lesson 4.6 for the Clifford group."
prereqs: [H01, I05]
objectives:
  - Explain why full tomography does not scale and why it is sensitive to preparation and measurement errors
  - Describe randomized benchmarking, fit its decay, and explain why the decay rate is independent of preparation and readout errors
  - Define cross-entropy benchmarking, quantum volume and layer fidelity, and say what each measures about a whole device
  - Explain why coherent errors can make structured circuits fail much earlier than random ones, and what randomized compiling does
posts: []
reading:
  - ref: knill-2008
    where: "The introduction and the description of the method"
    why: "The paper that introduced randomized benchmarking and explained what was wrong with tomography."
  - ref: magesan-2011
    where: "The whole paper"
    why: "The standard form of randomized benchmarking with Clifford gates, and its decay model."
  - ref: cross-2019
    where: "The definition of quantum volume and the protocol"
    why: "The paper that defined quantum volume."
  - ref: proctor-2022
    where: "The main results"
    why: "Evidence, from twelve processors, that random-circuit error rates do not predict structured programs."
quiz:
  - q: "Why does the decay rate in randomized benchmarking not depend on preparation and measurement errors?"
    options: ["Because those errors are corrected", "Because they affect every sequence length the same way, changing only the constants A and B", "Because randomized benchmarking does not measure", "Because preparation is perfect in practice"]
    answer: 1
    why: "Preparation and readout happen once per sequence regardless of its length, so they scale the curve but not its decay."
  - q: "How many real parameters describe a general state of $n$ qubits?"
    options: ["$4^n - 1$", "$2n$", "$n^2$", "$2^n$"]
    answer: 0
    why: "A density matrix of dimension $2^n$ has $4^n$ real entries, less one for the trace."
  - q: "In linear cross-entropy benchmarking, what value does a device that outputs uniformly random bit strings get?"
    options: ["1", "0.5", "0", "−1"]
    answer: 2
    why: "$F = 2^n\\langle p(x)\\rangle - 1$, and uniform sampling gives $\\langle p\\rangle = 2^{-n}$."
  - q: "What does a quantum volume of $2^n$ mean?"
    options: ["The device has $2^n$ qubits", "Its gates have error $2^{-n}$", "It can run circuits of depth $2^n$", "It passes the heavy-output test on random square circuits of width and depth $n$"]
    answer: 3
    why: "Quantum volume is set by the largest square random circuit the device runs well enough."
  - q: "Why can structured circuits fail earlier than random circuits of the same size?"
    options: ["Structured circuits are longer", "Coherent errors can add up in amplitude when the same gates repeat, while random circuits scramble them", "Random circuits use fewer qubits", "Structured circuits are never compiled"]
    answer: 1
    why: "A small over-rotation repeated $N$ times gives an error of order $N^2\\delta^2$ instead of $N\\delta^2$."
---

In 2007 Emanuel Knill and colleagues at the National Institute of Standards and Technology in Boulder described a problem with the standard way of measuring gate errors. Process tomography, which reconstructs a gate from many measurements, depends on preparing states and measuring them accurately, and those steps had errors larger than the gate errors being measured.
{: .lead-in }

Their solution was to stop measuring single gates. They applied long random sequences of gates to a trapped ion and watched how quickly the chance of getting the expected answer fell with sequence length. For their qubit, the error per randomized $\pi/2$ pulse came out at about 0.005. The method, **randomized benchmarking**, became the standard way to quote a gate error on every platform.

## Tomography and its limits

**State tomography** reconstructs a density matrix by measuring many copies in different bases. **Process tomography** does the same for a gate, by preparing a set of input states, applying the gate and doing state tomography on each output. Both are complete: they return everything about the state or process. Both have two problems:

- **Scaling.** An $n$-qubit state has $4^n - 1$ real parameters, and a process about $16^n$. Ten qubits already need over a million parameters for a state.
- **Self-reference.** Tomography assumes the preparations and measurements are known exactly. If they have errors, those errors are attributed to the thing being measured.

**Gate set tomography** solves the second problem by fitting a model of all the operations at once, preparations and measurements included, using long sequences that amplify small errors. It is self-consistent and very precise, and used for one or two qubits.

## Randomized benchmarking

Choose a random sequence of $m$ Clifford gates, then append the single Clifford that undoes the whole sequence, so the ideal result returns to the starting state. Measure whether it does. Average over many random sequences, and repeat for several lengths $m$.

::: result The randomized benchmarking decay
Averaging over random Cliffords turns any error per gate into a depolarizing error with the same average fidelity. The survival probability then follows
$$P(m) = A\,f^m + B,$$
where $A$ and $B$ absorb preparation and measurement errors and $f$ depends only on the gates. The **error per Clifford** is $r = (1 - f)(d - 1)/d$ for dimension $d = 2^n$, so $r = (1 - f)/2$ for one qubit.
:::

Preparation and readout happen once per sequence whatever its length, so they move the curve up or down but do not change its rate of decay. Variants of the method isolate the error of a specific gate (**interleaved RB**, which inserts that gate after every random Clifford) or measure crosstalk by benchmarking many qubits at once.

<figure class="wg-fig">
<div class="wg" data-widget="bench" data-mode="rb"><p class="wg-alt">Interactive randomized benchmarking experiment on one qubit. Sliders set the true error per Clifford, on a logarithmic scale, and the preparation and readout error. Buttons choose 100 or 1,000 shots per sequence, and a button reruns the random sequences. A chart plots survival probability against sequence length on a logarithmic axis: grey dots for 20 random sequences at each length, a green fitted curve and a dashed true curve. Readouts compare the fitted error per Clifford and the fitted amplitude A with their true values.</p></div>
<figcaption><b>Try it.</b> Raise the preparation and readout error to 0.08: the whole curve starts lower, but the fitted error per Clifford stays close to the true one. Switch to 100 shots and press Run again a few times to see how much the fit varies. Lower the true error to 10<sup>−4</sup>: the sequences must grow to thousands of gates before the curve bends.</figcaption>
</figure>

## Testing the whole machine

Single-gate numbers miss crosstalk, idle errors, compilation and connectivity. Three whole-device benchmarks are in common use.

**Cross-entropy benchmarking (XEB).** Run random circuits, sample bit strings $x_i$, and compute their ideal probabilities $p(x_i)$ by classical simulation. The linear XEB fidelity is
$$F_{\text{XEB}} = 2^n\,\langle p(x_i)\rangle - 1 .$$
For a deep random circuit the ideal probabilities follow the Porter–Thomas distribution, and $F_{\text{XEB}}$ is about 1 for a perfect device and 0 for one that outputs uniform noise (Exercise 4). It estimates the fidelity of the whole circuit, and it was the measure used in Google's 2019 random-circuit sampling experiment, which reported a value of about 0.2% for its largest circuits.

**Quantum volume (QV).** Defined by Andrew Cross and colleagues at IBM in 2019. Run random "square" circuits of $n$ qubits and $n$ layers, each layer a random pairing of qubits with random two-qubit gates. An output is **heavy** if its ideal probability is above the median. The device passes at width $n$ if heavy outputs appear more than two-thirds of the time, with statistical confidence, and $\text{QV} = 2^n$ for the largest $n$ that passes. The paper reported values up to 16.

**Layer fidelity.** Proposed by David McKay and colleagues at IBM in 2023 for large devices. It benchmarks a chain of $N$ qubits linked by two-qubit gates, applied in simultaneous layers so crosstalk is included, and multiplies the results into one fidelity for the whole layer. The **error per layered gate** (EPLG) converts it to a number per gate, $\text{EPLG} = 1 - \text{LF}^{1/n_{2q}}$, where $n_{2q}$ is the number of two-qubit gates in the chain.

::: pitfall "A low average error rate means programs will run with that error"
Randomized benchmarks measure average error under random gates, which scramble the direction of each error. Real programs repeat the same gates in structured patterns, so a small systematic over-rotation can add up coherently. In 2022 Timothy Proctor and colleagues tested twelve processors and found that structured programs could fail up to an order of magnitude earlier, by program size, than disordered ones. Error rates from random circuits are a floor on what to expect, not a forecast.
:::

A remedy for coherent errors is **randomized compiling**: insert random Pauli gates around each layer, with corrections chosen so the ideal circuit is unchanged. Averaged over many such versions, coherent errors become stochastic Pauli errors, which add up linearly and match what randomized benchmarks measure.

::: lab Where this shows up
Every hardware paper and data sheet quotes some of these numbers: one- and two-qubit errors from randomized benchmarking, readout error, $T_1$ and $T_2$, and often QV or layer fidelity. When comparing machines, check which qubits were used (the best pair, or the median over the chip), whether gates ran simultaneously, and whether errors were measured with RB, interleaved RB or GST, since each gives a different number for the same device. The error-correction experiments of Lesson 4.14 report logical error per cycle, which is the benchmark that matters most once codes are running.
:::

## Summary

- Tomography is complete but scales as $4^n$ or $16^n$ and confuses preparation and readout errors with gate errors. Gate set tomography fixes the second problem for a few qubits.
- Randomized benchmarking fits $P(m) = Af^m + B$ to random Clifford sequences. The error per Clifford $r = (1 - f)(d - 1)/d$ is independent of preparation and readout errors.
- XEB estimates whole-circuit fidelity from ideal probabilities of sampled bit strings. Quantum volume is the largest square random circuit passing the heavy-output test. Layer fidelity and EPLG measure many simultaneous gates across a large chip.
- Random benchmarks scramble coherent errors; structured programs can fail much earlier. Randomized compiling turns coherent errors into stochastic ones.

## Exercises

::: exercise 1 · Warm-up
How many real parameters describe a general state of 5 qubits? How many describe a general process on 5 qubits, using $16^n - 4^n$?

::: solution
State: $4^5 - 1 = 1023$. Process: $16^5 - 4^5 = 1{,}048{,}576 - 1024 = 1{,}047{,}552$.
:::
:::

::: exercise 2 · Warm-up
A single-qubit RB experiment finds $f = 0.998$. What is the error per Clifford? If each Clifford is built from 2 physical pulses on average, roughly what is the error per pulse?

::: solution
$r = (1 - 0.998)/2 = 10^{-3}$. Per pulse, about $r/2 = 5\times10^{-4}$, assuming errors add and are the same for every pulse.
:::
:::

::: exercise 3 · Core
A single-qubit RB curve has $B = 0.5$. At $m = 0$ the survival is 0.95, and at $m = 100$ it is 0.80. Find $A$, $f$ and $r$. Then suppose the readout got worse, so that $A = 0.40$, with the same gates. What is the survival at $m = 100$, and does the fitted $r$ change?

::: solution
$A = 0.95 - 0.5 = 0.45$. $0.45f^{100} = 0.30$, so $f^{100} = 2/3$, $f = e^{\ln(2/3)/100} \approx 0.99595$, and $r \approx 2.0\times10^{-3}$. With $A = 0.40$, the survival at 100 is $0.5 + 0.40\times\frac23 \approx 0.767$. The ratio of survivals above $B$ at different lengths is unchanged, so the fitted $f$, and $r$, are the same.
:::
:::

::: exercise 4 · Core
For a random circuit on $n$ qubits with $N = 2^n$, the ideal probabilities follow the Porter–Thomas distribution, with $\sum_x p(x)^2 = 2/N$ on average. Show that a perfect sampler gives $F_{\text{XEB}} \approx 1$, a uniform sampler gives 0, and a sampler that outputs the ideal distribution with probability $\phi$ and uniform noise otherwise gives $\phi$.

::: solution
Perfect: $\langle p(x_i)\rangle = \sum_x p(x)\cdot p(x) = 2/N$, so $F = N\cdot2/N - 1 = 1$. Uniform: $\langle p\rangle = \sum_x \frac1N p(x) = 1/N$, so $F = 0$. Mixture: $\langle p\rangle = \phi\frac2N + (1 - \phi)\frac1N$, so $F = 2\phi + 1 - \phi - 1 = \phi$.
:::
:::

::: exercise 5 · Core
For ideal deep random circuits the heavy-output probability is about $(1 + \ln2)/2 \approx 0.85$, and for uniform noise it is $\frac12$. Model the device as the ideal circuit with probability $\phi$ and noise otherwise. What $\phi$ is needed to pass the $\frac23$ threshold? If each random two-qubit block has error $\varepsilon$ and a square circuit has $n^2/2$ blocks, find the largest $n$ for $\varepsilon = 1\%$ and $\varepsilon = 0.5\%$. (Ignore connectivity and statistics.)

::: solution
$0.85\phi + 0.5(1 - \phi) > \frac23$ gives $\phi > 0.48$. Then $(1 - \varepsilon)^{n^2/2} > 0.48$, so $n^2 < 2\ln0.48/\ln(1 - \varepsilon)$. For 1%: $n^2 < 146$, $n = 12$, $\text{QV} = 2^{12}$. For 0.5%: $n^2 < 292$, $n = 17$, $\text{QV} = 2^{17}$. Halving the error adds only five qubits of width, because the circuit size grows as $n^2$.
:::
:::

::: exercise 6 · Challenge
McKay and colleagues measured a layer fidelity of 0.61 over a chain of 80 qubits on a 133-qubit processor. Compute the EPLG, taking $n_{2q} = N - 1$. What would the layer fidelity be over 80 qubits with an EPLG of $10^{-3}$?

::: solution
$\text{EPLG} = 1 - 0.61^{1/79} = 1 - e^{\ln0.61/79} \approx 1 - e^{-0.00626} \approx 6.2\times10^{-3}$, matching the value they reported. With EPLG $= 10^{-3}$: $\text{LF} = 0.999^{79} \approx 0.92$.
:::
:::

::: exercise 7 · Challenge
A gate over-rotates by a small angle $\delta$ about the same axis every time. After $N$ repetitions, the error probability is $\sin^2(N\delta/2)$. With randomized compiling, the direction is effectively random each time and the error probability is about $N\delta^2/4$. Compare the two for $\delta = 0.01$ and $N = 100$, and explain the result of Proctor and colleagues.

::: solution
Coherent: $\sin^2(0.5) \approx 0.23$. Randomized: $100\times10^{-4}/4 = 2.5\times10^{-3}$. Coherent errors grow as $N^2$, randomized ones as $N$, a factor of about $N$ here. Randomized benchmarks measure the second kind, so a structured program that repeats the same gates can fail far earlier than RB numbers predict, unless randomized compiling or better calibration removes the coherent part.
:::
:::
