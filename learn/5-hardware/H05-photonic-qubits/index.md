---
id: H05
title: Photonic qubits
slug: photonic-qubits
headline: ["Light barely decoheres and barely interacts.", "The first is the gift, the second the problem."]
dek: "Photons are natural carriers of quantum information: they travel at the speed of light, hardly interact with their surroundings, and can be controlled at room temperature with beam splitters and phase shifters. The same weak interaction makes two-qubit gates hard. This lesson explains how photons encode qubits, why two identical photons on a beam splitter always leave together, how measurement and feed-forward replace the missing interaction, and why loss is the central engineering problem of photonic quantum computing."
keywords: ["photonic qubits", "dual-rail encoding", "polarisation qubit", "time-bin", "beam splitter", "Hong–Ou–Mandel effect", "indistinguishable photons", "linear optical quantum computing", "KLM scheme", "measurement-based quantum computing", "fusion-based quantum computing", "photon loss", "single-photon sources", "boson sampling"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 1.1 for the Mach–Zehnder interferometer, and Lesson 5.1 for the figures of merit."
prereqs: [H01, C01]
objectives:
  - Describe the main ways to encode a qubit in light, and how single-qubit gates are built from beam splitters and phase shifters
  - Explain the Hong–Ou–Mandel effect and why it requires indistinguishable photons
  - Explain how the KLM scheme and fusion-based architectures get entangling operations from measurement and feed-forward
  - Explain why photon loss dominates the engineering of photonic machines and how it is countered
posts: []
reading:
  - ref: klm-2001
    where: "The introduction and the outline of the scheme"
    why: "The paper that showed linear optics, measurement and feed-forward are enough for scalable quantum computing."
  - ref: hom-1987
    where: "The whole paper"
    why: "A three-page experiment whose two-photon interference underlies every photonic two-qubit operation."
  - ref: bartolucci-2023
    where: "The introduction and the sections on resource states and fusions"
    why: "A modern photonic architecture designed around probabilistic, heralded operations and loss."
  - ref: raussendorf-briegel-2001
    where: "The whole paper"
    why: "Measurement-based computing, the model that photonic architectures build on."
quiz:
  - q: "What is the main obstacle to two-qubit gates between photons?"
    options: ["Photons decohere quickly", "Photons cannot be measured", "Photons do not interact with each other in ordinary materials", "Photons are not identical"]
    answer: 2
    why: "Without an interaction, a deterministic entangling gate is impossible with linear optics alone; measurement must supply the nonlinearity."
  - q: "Two identical photons enter a 50:50 beam splitter at the same time, one in each input. What happens?"
    options: ["They always leave together by the same port", "They always leave by different ports", "They are absorbed", "Each leaves by a random port independently"]
    answer: 0
    why: "The two ways of getting one photon in each output cancel. This is the Hong–Ou–Mandel effect."
  - q: "What did Knill, Laflamme and Milburn show in 2001?"
    options: ["Photonic gates are deterministic", "Photons can be cloned", "Beam splitters are nonlinear", "Linear optics, single-photon sources, detectors and feed-forward suffice for efficient quantum computing"]
    answer: 3
    why: "Gates succeed with some probability and announce whether they did; teleportation and feed-forward make the overall computation efficient."
  - q: "What is the dominant error in photonic quantum computing?"
    options: ["Dephasing", "Photon loss", "Leakage to higher levels", "Crosstalk"]
    answer: 1
    why: "Every component absorbs or scatters a little light, and losses multiply along a long path."
  - q: "Why does the depth of the Hong–Ou–Mandel dip matter for a photonic computer?"
    options: ["It determines the wavelength", "It sets the speed of light in the chip", "It measures how indistinguishable the photons are, which limits the quality of two-photon operations", "It is not relevant"]
    answer: 2
    why: "The dip is only as deep as the photons' overlap in time, frequency and polarisation. Fusion and Bell measurements rely on the same interference."
---

In 1987 Chung Ki Hong, Zhe-Yu Ou and Leonard Mandel, at the University of Rochester, sent pairs of photons onto the two sides of a beam splitter and counted how often one photon came out of each side. When the photons arrived at slightly different times, the count was what anyone would expect from particles choosing randomly. When they arrived together, the count fell almost to zero.
{: .lead-in }

They had been measuring time differences of less than a picosecond between two photons, and the paper is titled for that. The effect it used, now called the Hong–Ou–Mandel dip, turned out to be the basic interaction available between photons. Photonic quantum computing is built on it, and on a 2001 theorem that showed how measurement can supply what light does not.

## Encoding qubits in light

A photon carries a qubit in any two-dimensional degree of freedom:

- **Polarisation**: $|H\rangle$ and $|V\rangle$.
- **Dual rail** (path): the photon is in one of two waveguides, $|1,0\rangle$ or $|0,1\rangle$.
- **Time bin**: the photon arrives early or late.

Single-qubit gates are easy. For a dual-rail qubit, a beam splitter mixes the two rails, as in the Mach–Zehnder interferometer of Lesson 1.1, and a phase shifter in one rail applies a $Z$ rotation; together they produce any single-qubit unitary (Exercise 6). Integrated photonic chips implement networks of hundreds of such elements, reconfigurable by heaters or electro-optic modulators, at room temperature.

Photons interact so weakly with their surroundings that their quantum states survive long distances in optical fibre or free space. They are the only practical carriers for quantum networks (Lesson 7.5): DiVincenzo's flying qubits.

## Two photons on a beam splitter

A beam splitter with reflectivity $R$ and transmissivity $T = 1 - R$ takes two photons, one in each input, to three possible outcomes: one photon in each output (a coincidence), or both in one output.

::: result Hong–Ou–Mandel effect
For two photons whose quantum states overlap by $M = |\langle\psi_1|\psi_2\rangle|^2$ in every degree of freedom other than the input port,
$$P(\text{coincidence}) = R^2 + T^2 - 2RT\,M .$$
For identical photons ($M = 1$) on a 50:50 beam splitter, $P = 0$: the photons always leave together.
:::

The two ways to get a coincidence, both photons transmitted or both reflected, have amplitudes of opposite sign, and for identical photons they cancel. If the photons can be distinguished, by arrival time, colour or polarisation, there is nothing to cancel and they behave like independent particles.

<figure class="wg-fig">
<div class="wg" data-widget="qubits" data-mode="hom"><p class="wg-alt">Interactive Hong–Ou–Mandel experiment. Sliders set the delay between two photons in units of their coherence time, the angle between their polarisations, and the beam splitter's reflectivity. A sketch shows the two photons approaching the beam splitter from two sides and two detectors, c and d. A chart plots the probability of one photon at each detector against delay, a dip reaching zero at zero delay for identical photons, with a dashed line at the value for distinguishable photons. A button sends 1,000 photon pairs and marks the measured coincidence fraction. Readouts give the coincidence probability now and the depth of the dip.</p></div>
<figcaption><b>Try it.</b> Set the delay to zero: coincidences vanish. Rotate one polarisation by 45°: the dip is only half as deep. Move the reflectivity away from 0.5: even identical photons sometimes leave separately, because the two paths no longer cancel exactly.</figcaption>
</figure>

The dip is the standard test of a photon source. Two-photon operations such as Bell measurements and fusions rely on exactly this interference, so their quality is limited by how indistinguishable successive photons are.

## Measurement instead of interaction

Without an interaction, linear optics alone cannot apply a deterministic CNOT to two dual-rail qubits. In 2001 Emanuel Knill, Raymond Laflamme and Gerard Milburn showed that it does not need to. Adding extra photons, detecting some of them, and choosing later operations based on the results produces entangling gates that succeed with some probability and **announce** whether they succeeded. Using teleportation, a failed attempt can be repeated before the gate is applied to the computation's qubits, and the success probability can be pushed close to 1 with enough resources.

::: result KLM theorem
Single-photon sources, linear optical elements, photon detectors and feed-forward of measurement results are sufficient for efficient universal quantum computing.
:::

The original scheme needed enormous numbers of photons per gate. Modern architectures use measurement-based computing instead (Lesson 6.6): first make a large entangled **cluster state**, then compute by measuring its photons one by one. **Fusion-based** designs, published in 2023 by Sara Bartolucci and colleagues, make small entangled resource states of a few photons and join them by **fusions**, two-photon measurements built on the Hong–Ou–Mandel interference. Fusions fail with a known probability, and the error-correcting code is chosen so that heralded failures are tolerated.

## Loss

Every waveguide, coupler, switch and detector loses a little light, and a lost photon is a lost qubit. A path through many components transmits the product of their efficiencies, which falls exponentially with length. Loss tolerance therefore drives everything: codes and fusion networks are designed to tolerate a few per cent loss per photon, sources and detectors must be extremely efficient, and probabilistic sources are **multiplexed**, with many attempts in parallel and a fast switch to route a successful photon onward.

::: pitfall "Photons do not decohere, so photonic qubits are error-free"
Photons keep their state well while they travel, but they are easily lost, sources sometimes emit zero or two photons, imperfectly identical photons interfere imperfectly, and two-qubit operations are probabilistic. Photonic machines trade decoherence for loss and probabilistic operations, which are different errors, not an absence of them.
:::

::: lab Where this shows up
Photons were used for some of the first quantum advantage experiments: Gaussian boson sampling with the Jiuzhang machine in 2020 and with Xanadu's Borealis processor in 2022 (Lesson 6.3). Companies such as PsiQuantum and Xanadu are building fault-tolerant photonic architectures, and photons are the carriers in every quantum network and in quantum key distribution (Part 7). Superconducting nanowire detectors, which register single photons with high efficiency, are a key enabling technology; they need cryogenic temperatures, though the rest of the chip does not.
:::

## Summary

- Photons encode qubits in polarisation, path or time. Beam splitters and phase shifters give any single-qubit gate, at room temperature.
- Photons barely interact with the environment or with each other: excellent for transmission, difficult for gates.
- Hong–Ou–Mandel: identical photons on a 50:50 beam splitter leave together, $P(\text{coincidence}) = R^2 + T^2 - 2RTM$. The dip measures indistinguishability.
- KLM: linear optics, single photons, detectors and feed-forward suffice. Modern architectures build cluster states from small resource states with heralded fusions.
- Loss is the dominant error, and loss tolerance shapes every part of a photonic machine.

## Exercises

::: exercise 1 · Warm-up
A beam splitter acts on creation operators as $a^\dagger \to \frac{1}{\sqrt2}(c^\dagger + d^\dagger)$ and $b^\dagger \to \frac{1}{\sqrt2}(c^\dagger - d^\dagger)$. Find the output of $a^\dagger b^\dagger|0\rangle$ and show that no term has one photon in each output.

::: solution
$\frac12(c^\dagger + d^\dagger)(c^\dagger - d^\dagger)|0\rangle = \frac12\big((c^\dagger)^2 - (d^\dagger)^2\big)|0\rangle$, since the cross terms $-c^\dagger d^\dagger + d^\dagger c^\dagger$ cancel. With $(c^\dagger)^2|0\rangle = \sqrt2|2\rangle$, the state is $\frac{1}{\sqrt2}(|2,0\rangle - |0,2\rangle)$.
:::
:::

::: exercise 2 · Warm-up
Two fully distinguishable photons enter a 50:50 beam splitter. What is the probability of a coincidence? What if $R = 0.3$?

::: solution
With $M = 0$: $R^2 + T^2 = 0.25 + 0.25 = \frac12$. For $R = 0.3$: $0.09 + 0.49 = 0.58$.
:::
:::

::: exercise 3 · Core
For identical photons ($M = 1$) on a beam splitter with $R = 0.3$, find the coincidence probability. What is the visibility of the dip, $1 - P_{\min}/P_{\text{dist}}$?

::: solution
$P = 0.58 - 2(0.3)(0.7) = 0.58 - 0.42 = 0.16$. Visibility $1 - 0.16/0.58 \approx 0.72$. Only a balanced splitter gives a perfect dip.
:::
:::

::: exercise 4 · Core
A heralded single-photon source succeeds with probability 0.1 per attempt. With 20 attempts in parallel and a perfect switch to pick a success, what is the probability of getting a photon? How many attempts are needed for 0.99?

::: solution
$1 - 0.9^{20} \approx 0.878$. For 0.99: $0.9^N \leq 0.01$, $N \geq \ln0.01/\ln0.9 \approx 43.7$, so 44 attempts. Real switches lose light, which caps the benefit.
:::
:::

::: exercise 5 · Core
A photon passes through 100 components, each transmitting 99% of the light. What fraction survives? What per-component transmission is needed for 90% survival?

::: solution
$0.99^{100} \approx 0.366$. For 0.9: $t^{100} = 0.9$, $t = 0.9^{0.01} \approx 0.99895$, so loss per component must be about 0.1%.
:::
:::

::: exercise 6 · Challenge
For a dual-rail qubit, a 50:50 beam splitter acts as a Hadamard-like matrix $\frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ and a phase shifter on the lower rail as $\mathrm{diag}(1, e^{i\varphi})$. Show that $H\,R_z(\varphi)\,H$ is a rotation about $x$, and explain why phase shifters and beam splitters give every single-qubit gate.

::: solution
$HZH = X$, so $H\,e^{-i\varphi Z/2}\,H = e^{-i\varphi X/2}$, a rotation about $x$ (the phase shifter is $R_z(\varphi)$ up to a global phase). Rotations about $z$ and $x$ by arbitrary angles generate every single-qubit unitary through the Euler decomposition $R_z(\alpha)R_x(\beta)R_z(\gamma)$, up to a global phase.
:::
:::

::: exercise 7 · Challenge
A linear optical network maps each input creation operator to a linear combination of output creation operators. Explain why such a network cannot, by itself, apply a deterministic CNOT to two dual-rail qubits, and what measurement adds.

::: solution
The network acts on each photon independently: the output for two photons is the product of each photon's linear transformation, so the photons' paths do not depend on each other except through interference, which only redistributes amplitudes between symmetric outcomes. A CNOT requires the target photon's path to depend on the control photon's state, a conditional evolution that a linear map of single-photon operators cannot produce with certainty. Detecting some photons projects the rest onto a state that depends on the outcome; conditioning on the outcome supplies an effective nonlinearity, at the price of success being probabilistic and heralded.
:::
:::
