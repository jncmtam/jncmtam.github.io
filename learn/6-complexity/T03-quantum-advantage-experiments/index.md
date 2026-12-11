---
id: T03
title: Quantum advantage experiments
slug: quantum-advantage
headline: ["Ten thousand years or fifteen hours?", "How to test a claim that no computer can check."]
dek: "Since 2019, superconducting and photonic machines have performed sampling tasks that their builders estimated would take classical supercomputers thousands of years. Classical algorithms have answered several of the claims. This lesson explains why sampling was chosen, what the complexity arguments do and do not prove, how cross-entropy benchmarking measures a signal buried in noise, and how to read the contest."
keywords: ["quantum advantage", "quantum supremacy", "random circuit sampling", "boson sampling", "Gaussian boson sampling", "cross-entropy benchmarking", "XEB", "Porter–Thomas distribution", "polynomial hierarchy collapse", "Stockmeyer counting", "spoofing", "tensor networks", "Sycamore", "Jiuzhang", "Borealis"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 6.1 for complexity classes, Lesson 5.8 for benchmarks, and Lesson 1.12 for classical simulation of circuits."
prereqs: [T01, H08]
objectives:
  - Explain why advantage experiments use sampling tasks, and outline the argument that exact classical sampling would collapse the polynomial hierarchy
  - Define linear cross-entropy benchmarking, compute its value for ideal and noisy devices, and estimate how many samples a claim needs
  - Describe the main experiments from 2019 to 2024 and the classical simulations that answered them
  - Judge an advantage claim by asking what the task is, how it was verified and how strong the classical baseline was
posts: []
reading:
  - ref: arute-2019
    where: "The main text and Figure 4"
    why: "The first large random-circuit sampling experiment and its estimate of the classical cost."
  - ref: aaronson-arkhipov-2013
    where: "The introduction and Section 1.1"
    why: "The original case for sampling as a route to quantum advantage."
  - ref: hangleiter-eisert-2023
    where: "Sections I, II and VI"
    why: "A thorough review of the theory, the experiments and the classical counter-attacks."
  - ref: morvan-2024
    where: "The introduction and the discussion of the noise-driven phase transition"
    why: "How noise per cycle decides whether a sampling experiment can be spoofed."
quiz:
  - q: "Why do quantum advantage experiments use sampling problems rather than decision problems such as factoring?"
    options: ["Sampling is easier to verify", "Sampling has more practical applications", "Factoring is not in BQP", "Sampling hardness can be argued from weak complexity assumptions on devices too small to factor useful numbers"]
    answer: 3
    why: "Factoring useful numbers needs error-corrected machines. Sampling tasks are hard classically under plausible conjectures, on devices of about 50 qubits."
  - q: "In linear cross-entropy benchmarking, F = 2ⁿ⟨p(x)⟩ − 1. What value does a device that outputs uniformly random strings get?"
    options: ["0", "1", "−1", "2"]
    answer: 0
    why: "Uniform strings have average ideal probability 2⁻ⁿ, so 2ⁿ⟨p⟩ = 1 and F = 0."
  - q: "A device has true fidelity 0.002. Roughly how many samples are needed to tell its XEB from zero at five standard deviations?"
    options: ["About 2,500", "About 60,000", "About 6 million", "About 600 million"]
    answer: 2
    why: "Each sample contributes variance close to 1, so the standard error is about 1/√M. Five standard errors below 0.002 needs M ≈ 25/0.002² ≈ 6 million."
  - q: "What did Pan, Chen and Zhang show in 2022?"
    options: ["That a GPU cluster could produce a million samples for Sycamore's circuits, at higher fidelity than the device, in about 15 hours", "That Sycamore's samples were fake", "That random circuit sampling is in P", "That XEB cannot be computed"]
    answer: 0
    why: "Their tensor-network method reached XEB fidelity about 0.0037 on 512 GPUs, without changing what the experiment had measured."
  - q: "Why does noise matter for complexity arguments about sampling?"
    options: ["Noise has no effect on hardness", "Noise makes the device faster", "Noise makes all quantum states classical", "At low enough fidelity, classical algorithms can match the noisy output distribution, so the hardness of the ideal task does not transfer"]
    answer: 3
    why: "Hardness proofs concern ideal or nearly ideal distributions. A device with tiny fidelity outputs something close to uniform, which is easy, and the question becomes whether its small signal is still hard to imitate."
---

In November 2010 Scott Aaronson and his student Alex Arkhipov, at MIT, posted a paper asking a modest question. Building a quantum computer large enough to factor useful numbers was decades away. What was the simplest quantum experiment that a classical computer provably, or at least plausibly, could not imitate? Their answer was **boson sampling**: send identical photons through a network of beam splitters and record where they come out.
{: .lead-in }

The machine would not be universal, and it would solve no problem anyone needed solved. But its output distribution is governed by matrix permanents, which are hard to compute, and the authors showed that an efficient classical sampler would have surprising consequences for complexity theory. In 2012 John Preskill called the goal of such experiments "quantum supremacy". This lesson follows the experiments that tried to reach it, and the classical algorithms that tried to catch up.

## Why sampling

Advantage needs a task that a near-term device can do and that classical computers cannot. Factoring meets the second condition, but the first only on error-corrected machines (Lesson 2.12). Sampling tasks meet both, under assumptions:

- **Random circuit sampling (RCS).** Apply a random circuit of $n$ qubits and depth $d$ to $|0\cdots0\rangle$ and measure all qubits. Output a list of bit strings distributed as the ideal $p(x) = |\langle x|C|0\cdots0\rangle|^2$.
- **Boson sampling.** Send $n$ photons into an $m$-mode random linear-optical network and record the output pattern. Each pattern's probability is the squared magnitude of a permanent of an $n \times n$ submatrix.
- **Gaussian boson sampling (GBS).** Send squeezed light instead of single photons. Probabilities are given by hafnians, close relatives of permanents.

## The hardness argument

The argument, given by Aaronson and Arkhipov for boson sampling and by Michael Bremner, Richard Jozsa and Dan Shepherd for commuting circuits, runs as follows.

1. Computing an individual output probability $p(x)$ exactly is #P-hard for these circuits: as hard as counting the solutions of an NP problem.
2. If a classical randomised algorithm could sample exactly from $p$, a result of Larry Stockmeyer on approximate counting would let a machine with an NP oracle estimate $p(x)$ to within a constant factor. That puts a #P-hard problem in the third level of the polynomial hierarchy.
3. By Toda's theorem the whole hierarchy lies inside $\text{P}^{\#\text{P}}$, so the hierarchy would collapse to its third level, which complexity theorists believe does not happen.

::: result Hardness of exact sampling
If a classical polynomial-time algorithm could sample exactly from the output distributions of boson sampling, commuting (IQP) circuits or random circuits, the polynomial hierarchy would collapse to its third level.
:::

Real devices are noisy, and the theorem says nothing about approximate sampling. Extending it requires two further conjectures: that estimating $p(x)$ is hard for typical circuits as well as the worst one, and that the output probabilities are spread out ("anticoncentration"). Adam Bouland, Bill Fefferman, Chinmay Nirkhe and Umesh Vazirani proved an average-case hardness result for computing RCS probabilities exactly in 2019, which supports the first conjecture but does not prove it to the precision needed.

## Cross-entropy benchmarking

How can anyone check that a device sampled from $p$ when $p$ has $2^{53}$ entries? For random circuits, the ideal probabilities follow the **Porter–Thomas distribution**: with $N = 2^n$, the values $N p(x)$ are distributed approximately exponentially, $\Pr(Np = y) \approx e^{-y}$. Most strings are slightly unlikely and a few are much more likely than average.

::: definition Linear cross-entropy benchmarking
Draw $M$ samples $x_1, \ldots, x_M$ from the device and compute their ideal probabilities classically. The **linear XEB fidelity** is
$$F_{\text{XEB}} = \frac{N}{M} \sum_{i=1}^M p(x_i) - 1.$$
:::

A device that outputs uniformly random strings has $\langle Np \rangle = 1$, so $F = 0$. An ideal device lands more often on likely strings: weighting the Porter–Thomas density by $y$ gives $y e^{-y}$, with mean 2, so $F = 1$. A device that is ideal with probability $\phi$ and uniform otherwise scores $F = \phi$ on average (Exercise 6).

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="xeb"><p class="wg-alt">Interactive cross-entropy benchmark on a simulated 12-qubit random circuit with 4,096 outcomes. Sliders set the device's true fidelity φ, from 0.001 to 1 on a logarithmic scale, and the number of samples, from 100 to one million. A histogram shows the values of N times p(x) for the sampled strings, with three curves: the uniform-noise density e to the minus x, the ideal density x e to the minus x, and the mixture for the chosen fidelity. Readouts give the measured XEB with its standard error and the number of samples needed to tell this fidelity from zero at five standard deviations. A button draws a fresh set of samples.</p></div>
<figcaption><b>Try it.</b> At φ = 0.1 and 10,000 samples the XEB is clearly positive. Now set φ near 0.002, the fidelity Google reported for its largest circuits, and push the samples to one million: the standard error is about 0.001, half the signal, so repeated draws scatter between roughly zero and twice the true value. A five-sigma claim needs around six million.</figcaption>
</figure>

Each sample contributes a variance of $1 + 2\phi - \phi^2$, close to 1 for small $\phi$, so the standard error after $M$ samples is about $1/\sqrt M$ (Lesson 0.5). That is why the experiments collect millions of samples. And computing $p(x_i)$ for the largest circuits is itself a large classical simulation, so the experiments verified smaller or simplified circuits directly and extrapolated to the full ones.

Fidelity also falls with circuit size. If each of $G$ operations fails with probability $\varepsilon$, the circuit fidelity is roughly $(1 - \varepsilon)^G$, exponentially small in the number of gates. In 2024 Alexis Morvan and colleagues at Google showed that RCS has a phase transition controlled by the error per cycle: below a critical noise rate the output keeps the global correlations that make it hard to imitate; above it, the processor behaves like weakly linked pieces, which classical algorithms can imitate.

## The experiments

<div class="table-wrap" markdown="1">

| Year | Device and group | Task | Scale | Claimed classical cost |
|---|---|---|---|---|
| 2019 | Sycamore, Google | RCS | 53 qubits, 20 cycles | about 10,000 years on a supercomputer, against about 200 s for a million samples |
| 2020 | Jiuzhang, USTC | GBS | 50 squeezed inputs, 100 modes, up to 76 photon clicks | sampling rate $10^{14}$ times that of supercomputers |
| 2021 | Zuchongzhi, USTC | RCS | 56 qubits, 20 cycles | 2 to 3 orders of magnitude above Sycamore's task |
| 2022 | Borealis, Xanadu | programmable GBS | 216 squeezed modes, up to 219 photons | over 9,000 years per sample, against 36 µs |
| 2024 | Sycamore, Google | RCS | 67 qubits, 32 cycles | beyond existing supercomputers, accounting for noise |

</div>

Every number in the last column is an estimate made by the experimenters, against the best classical method they knew.

## The classical reply

In the same week as Google's paper, a team at IBM argued that the Summit supercomputer could simulate the circuits in a matter of days by storing all $2^{53}$ amplitudes on disk (Lesson 1.12). That calculation was never run. In 2022 Feng Pan, Keyang Chen and Pan Zhang produced a million samples for the same 53-qubit, 20-cycle circuits in about 15 hours on 512 GPUs, by contracting the circuit's tensor network once and reusing the result. Their samples had XEB fidelity about 0.0037, above the device's 0.002.

Two features of the experiments made this possible. The fidelity was small, so a classical sampler needed to reproduce only a faint signal, not the whole distribution. And the circuits had limited depth on a fixed planar layout, which tensor networks exploit. Photonic experiments faced a related attack: the Borealis paper itself notes that earlier photonic demonstrations were vulnerable to **spoofing**, in which classical heuristics produce samples closer to the ideal distribution than the hardware's.

The same pattern appeared outside sampling. In 2023 IBM reported expectation values for a kicked Ising model on 127 qubits that standard classical approximations struggled with (Lesson 2.8). Within weeks, Joseph Tindall and colleagues reproduced them classically, with higher accuracy, with a tensor network adapted to the processor's lattice.

::: pitfall "Quantum advantage has been proved"
What has been shown is that particular devices completed particular tasks faster than the best classical methods their authors knew at the time. Each claim rests on an estimate of classical cost, and several estimates fell by orders of magnitude when new algorithms appeared. The complexity theory supports the belief that the ideal tasks are hard; it does not prove that the noisy experiments are beyond every classical algorithm.
:::

## How to read a claim

Four questions sort most advantage claims:

- **What is the task?** Sampling from a random circuit has no application by itself. A claim about a useful task, such as a molecular energy, needs a different kind of evidence.
- **How was the output verified?** XEB on the largest circuits cannot be computed directly; check what was extrapolated and from what.
- **What is the classical baseline?** Look for tensor networks, Pauli-path methods and approximate samplers matched to the noise level, as well as full state-vector simulation.
- **How much margin is there?** A gap of a few orders of magnitude can close with one algorithmic idea. An exponential gap that grows with the number of qubits is more robust.

::: lab Where this shows up
XEB became a standard benchmark for whole processors (Lesson 5.8), because it measures the combined fidelity of many gates in one number. The tensor-network methods developed to answer the advantage claims now serve as classical baselines for every experiment that reports beyond-classical results, including quantum simulation (Lesson 2.8) and annealing (Lesson 6.6). The open goal is an advantage that is both useful and checkable, which the theory of verifiable computation (Lesson 6.4) and error correction (Part 4) are aimed at.
:::

## Summary

- Advantage experiments use sampling tasks whose exact classical simulation would collapse the polynomial hierarchy. Hardness of the noisy, approximate versions rests on further conjectures.
- Linear XEB, $F = N\langle p(x)\rangle - 1$, is 0 for uniform noise and 1 for an ideal device; with fidelity $\phi$ it needs about $25/\phi^2$ samples for a five-sigma signal.
- Google, USTC and Xanadu ran RCS and GBS experiments from 2019 to 2024, each with an estimated classical cost of thousands of years or more.
- Tensor-network simulations and spoofing algorithms reduced several of these estimates to hours, exploiting low fidelity and limited depth.
- Read each claim by its task, its verification, its classical baseline and its margin.

## Exercises

::: exercise 1 · Warm-up
For a uniform random string, what is the average of $N p(x)$? For an ideal sample from a Porter–Thomas distribution, where the density of $y = Np$ among sampled strings is $y e^{-y}$? Use these to check that linear XEB gives 0 and 1.

::: solution
Uniform: $\langle Np\rangle = N \cdot \frac1N \sum_x p(x) = 1$, so $F = 0$. Ideal: $\int_0^\infty y \cdot y e^{-y}\,dy = 2$, so $F = 2 - 1 = 1$.
:::
:::

::: exercise 2 · Warm-up
A circuit has 400 two-qubit gates, each failing with probability 0.5%, and all other errors are negligible. Estimate the circuit fidelity. How does it change if the number of gates doubles? (Illustrative numbers.)

::: solution
$0.995^{400} = e^{400 \ln 0.995} \approx e^{-2.0} \approx 0.13$. With 800 gates, $e^{-4.0} \approx 0.018$: doubling the circuit squares the fidelity.
:::
:::

::: exercise 3 · Core
Each sample contributes a value of $Np - 1$ with variance $1 + 2\phi - \phi^2$. How many samples are needed for the estimate of $\phi$ to be five standard errors above zero, for $\phi = 1$, $0.1$ and $0.002$?

::: solution
Five standard errors: $5\sqrt{(1+2\phi-\phi^2)/M} \leq \phi$, so $M \geq 25(1 + 2\phi - \phi^2)/\phi^2$. For $\phi = 1$: $M = 50$. For $\phi = 0.1$: $M \approx 2{,}975$. For $\phi = 0.002$: $M \approx 6.3$ million. The widget's readout uses the same formula.
:::
:::

::: exercise 4 · Core
Pan, Chen and Zhang's classical samples had XEB about 0.0037, while Sycamore's estimate was about 0.002. Does this show that the device did nothing quantum? What does it show?

::: solution
No. The device's samples still carried a signal that matches the ideal circuit, which noise alone would not produce. What the classical result shows is that the specific task, producing a million samples with XEB around 0.002 for those circuits, is within reach of a GPU cluster in hours. The claimed advantage was a claim about the classical cost of that task, and that estimate fell.
:::
:::

::: exercise 5 · Core
To compute XEB the experimenters must compute $p(x)$ for every sampled string. Why does this make the largest circuits hard to verify directly, and what did the experiments do instead?

::: solution
Computing $p(x)$ for a 53-qubit, 20-cycle circuit is close to the classical task that the experiment claims is infeasible; even with tensor networks it is expensive for millions of strings. The experiments therefore computed XEB for smaller circuits, and for simplified versions of the full circuits with some gates removed so that they split into easier pieces, then extrapolated the fidelity to the full circuits using the per-gate error model.
:::
:::

::: exercise 6 · Challenge
A device samples from $q = \phi p + (1 - \phi) u$, where $u$ is uniform. Using the Porter–Thomas statistics, show that the expected linear XEB equals $\phi$, and derive the per-sample variance $1 + 2\phi - \phi^2$.

::: solution
Let $y = Np(x)$. For samples from $u$, $y$ has density $e^{-y}$, with mean 1 and second moment 2. For samples from $p$, density $y e^{-y}$, with mean 2 and second moment 6. Under $q$: $E[y] = (1 - \phi)\cdot 1 + \phi \cdot 2 = 1 + \phi$, so $E[F] = E[y] - 1 = \phi$. $E[y^2] = (1 - \phi)\cdot 2 + \phi\cdot 6 = 2 + 4\phi$, so the variance is $2 + 4\phi - (1 + \phi)^2 = 1 + 2\phi - \phi^2$.
:::
:::

::: exercise 7 · Challenge
Stockmeyer's theorem says that, given a randomised algorithm that outputs $x$ with probability $q(x)$, a machine with an NP oracle can estimate $q(x)$ to within a factor $1 + 1/\text{poly}(n)$. Use it to explain why an exact classical sampler for a family of circuits whose output probabilities are #P-hard to approximate would put $\text{P}^{\#\text{P}}$ inside the third level of the polynomial hierarchy. Why does this argument break if the sampler is only close to $p$ in total variation distance?

::: solution
If the sampler is exact, $q = p$, so the NP-oracle machine estimates $p(x)$ to small multiplicative error. That estimation is #P-hard, so every #P problem reduces to it, and $\text{P}^{\#\text{P}} \subseteq \text{BPP}^{\text{NP}}$, which lies in the third level of PH. Toda's theorem gives $\text{PH} \subseteq \text{P}^{\#\text{P}}$, so PH would collapse. If $q$ is only close to $p$ in total variation, the error can concentrate on a few strings, and for those $q(x)$ may be far from $p(x)$ in multiplicative terms. The argument then gives estimates only for most strings, which is why average-case hardness and anticoncentration conjectures are needed.
:::
:::
