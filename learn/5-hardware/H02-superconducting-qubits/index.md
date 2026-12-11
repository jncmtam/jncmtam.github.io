---
id: H02
title: Superconducting qubits
slug: superconducting-qubits
headline: ["An electrical circuit you can hold in your hand,", "behaving like a single atom."]
dek: "Superconducting qubits are circuits of capacitors, inductors and Josephson junctions, cooled to about a hundredth of a kelvin, whose collective electrical state obeys quantum mechanics. They are fast and fabricated like chips, and they hold the records for the largest error-correction experiments. This lesson explains why the Josephson junction is the essential ingredient, how the transmon tamed charge noise, how qubits are read out through microwave resonators, and what still limits them."
keywords: ["superconducting qubit", "Josephson junction", "transmon", "Cooper-pair box", "charge noise", "anharmonicity", "circuit QED", "dispersive readout", "microwave resonator", "dilution refrigerator", "fluxonium", "tunable coupler", "two-level systems", "leakage"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 5.1 for the figures of merit, and Lesson 3.4 for T1 and T2."
prereqs: [H01, I04]
objectives:
  - Explain why a superconducting circuit needs a nonlinear element to act as a qubit, and what the Josephson junction provides
  - Describe the transmon's trade-off between charge noise and anharmonicity, using the ratio EJ/EC
  - Explain dispersive readout through a coupled resonator and why the chip is cooled to millikelvin temperatures
  - Name the main error sources of superconducting processors and the engineering responses to them
posts: []
reading:
  - ref: krantz-2019
    where: "Sections on the transmon, qubit control, readout and two-qubit gates"
    why: "The most practical single introduction, written for people who build these devices."
  - ref: koch-2007
    where: "The introduction and the sections on charge dispersion and anharmonicity"
    why: "The paper that introduced the transmon, with the figure this lesson's widget reproduces."
  - ref: blais-2021
    where: "The sections on the transmon and on dispersive readout"
    why: "A complete review of circuit quantum electrodynamics."
  - ref: acharya-2025
    where: "The main results"
    why: "A recent large superconducting processor running error correction below threshold."
quiz:
  - q: "Why is a plain LC circuit not a usable qubit?"
    options: ["Its levels are equally spaced, so a pulse cannot address just two of them", "It cannot be cooled", "It has no ground state", "It is not quantum"]
    answer: 0
    why: "A harmonic oscillator's transitions all have the same frequency. The Josephson junction adds the nonlinearity that makes the spacings differ."
  - q: "What does increasing $E_J/E_C$ do in a transmon?"
    options: ["Increases charge noise", "Removes all anharmonicity", "Makes the qubit faster", "Suppresses sensitivity to charge noise exponentially, while the anharmonicity falls only slowly"]
    answer: 3
    why: "The charge dispersion falls roughly as $e^{-\\sqrt{8E_J/E_C}}$, while the anharmonicity stays close to $-E_C$."
  - q: "How is a transmon usually measured?"
    options: ["By counting the Cooper pairs on the island", "By probing a coupled microwave resonator whose frequency depends on the qubit's state", "By measuring its temperature", "By detecting a photon it emits"]
    answer: 1
    why: "In the dispersive regime the resonator frequency shifts by an amount that depends on whether the qubit is in $|0\\rangle$ or $|1\\rangle$."
  - q: "A qubit at 5 GHz has $hf/k_B \\approx 0.24$ K. Why are these chips cooled to about 10 mK?"
    options: ["To slow the gates", "To make the metals magnetic", "So that thermal excitation of the qubit and its circuits is negligible", "Because superconductivity needs it"]
    answer: 2
    why: "At 10 mK, $k_BT$ is far below the qubit energy, so thermal populations are tiny. Aluminium superconducts already near 1 K; the extra cooling is for the quantum states."
  - q: "What is leakage in a transmon?"
    options: ["Population moving into $|2\\rangle$ or higher levels, outside the qubit space", "Charge leaving the chip", "Heat entering the fridge", "Loss of photons from the resonator"]
    answer: 0
    why: "The small anharmonicity means pulses can drive $|1\\rangle \\to |2\\rangle$. Leaked population is invisible to ordinary qubit operations and must be removed actively."
---

In 1999 Yasunobu Nakamura, Yuri Pashkin and Jaw-Shen Tsai, at NEC's laboratories in Tsukuba, Japan, reported in *Nature* that they had driven a tiny superconducting island back and forth between two charge states, coherently, under control. The island was a piece of metal large enough to see under a microscope, and the quantum state they controlled was the presence or absence of one extra pair of electrons on it. The oscillations lasted only nanoseconds.
{: .lead-in }

That device, the Cooper-pair box, was the first superconducting qubit. A quarter of a century later, its descendants keep their coherence for hundreds of microseconds, more than a hundred of them sit on a single chip, and they have run a surface-code memory below threshold. This lesson explains how that happened, and what the remaining problems are.

## A circuit that behaves like an atom

An inductor and a capacitor form an oscillator. Cooled until it is superconducting, so that nothing dissipates, and until thermal energy is far below its quantum of energy $hf$, the oscillator's state is quantum mechanical: its energy comes in equally spaced levels, $E_n = (n + \frac12)hf$.

Equal spacing makes it useless as a qubit. A pulse tuned to $|0\rangle \to |1\rangle$ is equally tuned to $|1\rangle \to |2\rangle$ and every higher step (Lesson 5.1). What is needed is a **nonlinear** element.

::: definition Josephson junction
A **Josephson junction** is a thin insulating barrier, typically aluminium oxide about a nanometre thick, between two superconductors. Cooper pairs tunnel through it, giving an energy $-E_J\cos\varphi$, where $\varphi$ is the difference of the superconducting phase across the barrier. It acts as an inductor whose inductance depends on the current: a nonlinear inductor with no dissipation.
:::

Replacing the linear inductor by a junction, with a capacitor of charging energy $E_C = e^2/2C$, gives the Hamiltonian
$$H = 4E_C\,(\hat n - n_g)^2 - E_J\cos\hat\varphi ,$$
where $\hat n$ counts Cooper pairs that have crossed the junction and $n_g$ is an **offset charge** set by the electrostatic environment. The two lowest levels form the qubit.

## From Cooper-pair box to transmon

The ratio $E_J/E_C$ decides everything. The Cooper-pair box of 1999 had $E_J/E_C$ around 1. Its energy levels depend strongly on $n_g$, and $n_g$ wanders as stray charges in the substrate move. The qubit frequency therefore fluctuated, and the coherence was short.

In 2007 Jens Koch and colleagues at Yale proposed adding a large shunting capacitor, which lowers $E_C$ and so raises $E_J/E_C$ to several tens. They called the result the **transmon**.

<figure class="wg-fig">
<div class="wg" data-widget="qubits" data-mode="transmon"><p class="wg-alt">Interactive spectrum of a Cooper-pair box. A slider sets the ratio EJ/EC on a logarithmic scale from 1 to 100. A chart plots the three lowest energy levels against the offset charge ng from −1 to 1, in units of the qubit transition energy, with the first excited level in green. Readouts give the anharmonicity as a percentage of the qubit frequency and the charge dispersion, the spread of the qubit frequency as ng varies.</p></div>
<figcaption><b>Try it.</b> At EJ/EC = 1 the levels swing with the offset charge, and the qubit frequency changes by more than itself. Slide towards 50: the bands go flat, and the charge dispersion falls below one part in a hundred thousand, while the anharmonicity only drops to about −6% of the qubit frequency. This trade is the transmon.</figcaption>
</figure>

::: result Transmon scaling
For $E_J \gg E_C$, the qubit frequency is $hf_{01} \approx \sqrt{8E_JE_C} - E_C$ and the anharmonicity is $\alpha = E_{12} - E_{01} \approx -E_C$. The sensitivity of the frequency to $n_g$ falls exponentially, roughly as $e^{-\sqrt{8E_J/E_C}}$.
:::

Charge noise is exponentially suppressed while the anharmonicity decreases only slowly, so a ratio of several tens removes charge noise almost entirely while keeping $|1\rangle \to |2\rangle$ a few hundred megahertz away from a qubit transition of a few gigahertz. That separation sets a speed limit on single-qubit gates, which are shaped microwave pulses of a few tens of nanoseconds, designed so that they do not excite $|2\rangle$.

Other designs make different trades. The **fluxonium**, introduced in 2009, adds a large inductance made of a chain of junctions, giving a low-frequency qubit with a large anharmonicity and long coherence, at the cost of more complex control.

## Readout and coupling: circuit QED

Each transmon is coupled to a superconducting microwave resonator, an on-chip transmission line with its own frequency. The arrangement, proposed by Alexandre Blais and colleagues and demonstrated by Andreas Wallraff and colleagues in 2004, is called **circuit quantum electrodynamics**, after the physics of atoms in optical cavities.

When the qubit and resonator frequencies are far apart, they do not exchange energy, but each shifts the other's frequency. The resonator's frequency becomes $f_r \pm \chi$, depending on whether the qubit is in $|0\rangle$ or $|1\rangle$. A short microwave pulse sent to the resonator comes back with a phase that depends on the qubit's state; amplified by a nearly noise-free superconducting amplifier and digitised at room temperature, it gives the measurement result. This is **dispersive readout**, and it takes a few hundred nanoseconds to a microsecond.

Two-qubit gates use either a direct capacitive coupling or a **tunable coupler** between neighbouring qubits. Typical schemes bring the states $|11\rangle$ and $|20\rangle$ close to resonance for a precise time, which gives $|11\rangle$ a phase of $-1$: a CZ gate in a few tens of nanoseconds. Each qubit couples only to its nearest neighbours on the chip, usually in a square grid that suits the surface code.

## What limits them

- **Materials.** Defects in the amorphous oxides at surfaces and interfaces behave as tiny two-level systems that absorb energy from the qubit at particular frequencies, limiting $T_1$ and making it drift. Better materials, such as the tantalum films reported by Alexander Place and colleagues in 2020, have pushed coherence past 0.3 ms.
- **Wiring and cooling.** Each qubit needs control and readout lines running from room temperature into a dilution refrigerator at about 10 mK. Heat load and space limit how many lines fit (Lesson 5.9).
- **Correlated errors.** High-energy events, such as cosmic rays or radioactivity, deposit energy in the chip and cause errors on many qubits at once. In the 2024 below-threshold experiment, rare correlated events about once an hour limited the longest repetition codes.
- **Leakage and crosstalk.** The small anharmonicity allows leakage to $|2\rangle$, and fixed couplings let neighbours shift each other's frequencies. Both must be calibrated and actively corrected.

::: pitfall "A circuit large enough to see must behave classically"
What matters is not the number of particles but whether the collective degree of freedom, here the phase across the junction, is isolated from its environment. Superconductivity removes dissipation and the energy gap freezes out other excitations, so the circuit's phase behaves like a single quantum coordinate. Its states are as quantum as those of an atom, and Bell tests have been done with them.
:::

::: lab Where this shows up
Google's Sycamore processor ran the random-circuit sampling experiment of 2019 on 53 qubits (Lesson 6.3). In 2024 the same group reported a distance-7 surface code on 101 qubits with a logical error rate that halved with each increase of the code distance by two (Lesson 4.14), using a cycle time of 1.1 µs and a real-time decoder with an average latency of 63 µs at distance 5. IBM, Rigetti and others build processors on the same principles, with different choices of coupling and layout.
:::

## Summary

- A superconducting qubit is an electrical circuit whose collective state is quantum. The Josephson junction, a nonlinear inductor without loss, makes the levels unequally spaced.
- $H = 4E_C(\hat n - n_g)^2 - E_J\cos\hat\varphi$. The transmon uses $E_J/E_C$ of several tens, suppressing charge noise exponentially while keeping an anharmonicity of about $-E_C$.
- Qubits are measured through coupled microwave resonators whose frequency depends on the qubit state, and coupled to each other directly or through tunable couplers.
- Chips run at about 10 mK, far below the qubit energy of a few gigahertz.
- The main limits are material defects, wiring and cooling, correlated errors from high-energy events, leakage and crosstalk.

## Exercises

::: exercise 1 · Warm-up
A transmon has $E_J/E_C = 50$ and $E_C/h = 250$ MHz. Estimate its qubit frequency and anharmonicity.

::: solution
$hf_{01} \approx \sqrt{8\cdot50}\,E_C - E_C = 19E_C$, so $f_{01} \approx 4.75$ GHz. The anharmonicity is about $-E_C/h = -250$ MHz. (The widget, which solves the full model, gives $18.9E_C$ and $-1.15E_C$.)
:::
:::

::: exercise 2 · Warm-up
Compute $hf/k_B$ for a 5 GHz qubit, and the thermal excited-state population $e^{-hf/k_BT}$ at 10 mK and at 100 mK.

::: solution
$hf/k_B = 6.63\times10^{-34}\times5\times10^9/1.38\times10^{-23} \approx 0.24$ K. At 10 mK: $e^{-24} \approx 4\times10^{-11}$. At 100 mK: $e^{-2.4} \approx 0.09$, far too much. (Measured populations are usually higher than the 10 mK value, because the qubit is not perfectly thermalised to the fridge.)
:::
:::

::: exercise 3 · Core
Using the approximation that charge dispersion scales as $e^{-\sqrt{8E_J/E_C}}$, by what factor does it fall when $E_J/E_C$ is raised from 25 to 50? By what factor does the anharmonicity change?

::: solution
$e^{-\sqrt{400}}/e^{-\sqrt{200}} = e^{-20 + 14.1} \approx e^{-5.9} \approx 3\times10^{-3}$. The anharmonicity stays near $-E_C$; relative to the qubit frequency it falls from about $\frac{1}{13}$ to $\frac{1}{19}$, a modest change.
:::
:::

::: exercise 4 · Core
A Gaussian pulse of duration $\sigma$ has a frequency spread of about $1/(2\pi\sigma)$. With an anharmonicity of 250 MHz, how short can a pulse be before its spread reaches the $|1\rangle\to|2\rangle$ transition? Why do practical gates last tens of nanoseconds?

::: solution
$1/(2\pi\sigma) = 250$ MHz gives $\sigma \approx 0.64$ ns. Gates are made many times longer, a few tens of nanoseconds, so that the spectral weight at the $|1\rangle\to|2\rangle$ frequency is negligible, and pulse shaping removes what remains. Faster gates would leak.
:::
:::

::: exercise 5 · Core
Using the idle-error formula of Lesson 3.4, estimate the error from decoherence alone during a 50 ns gate on a qubit with $T_1 = T_2 = 100\,\mu$s. Compare with a measured two-qubit gate error of $3\times10^{-3}$.

::: solution
$\frac{t}{2T_2} + \frac{t}{4T_1} = \frac{50\times10^{-9}}{2\times10^{-4}} + \frac{50\times10^{-9}}{4\times10^{-4}} = 2.5\times10^{-4} + 1.25\times10^{-4} \approx 3.8\times10^{-4}$ per qubit, so about $7.5\times10^{-4}$ for two qubits. The measured error is about four times larger: control errors, leakage and crosstalk make up the rest.
:::
:::

::: exercise 6 · Challenge
Expand $-E_J\cos\varphi$ to fourth order in $\varphi$. Treating the quartic term as a perturbation of the harmonic oscillator with frequency $\sqrt{8E_JE_C}$, and using $\langle n|\varphi^4|n\rangle = 3\varphi_0^4(2n^2 + 2n + 1)$ with $\varphi_0^4 = 2E_C/E_J$, show that $E_{n+1} - E_n$ decreases by $E_C$ with each step up the ladder.

::: solution
$-E_J\cos\varphi \approx -E_J + \frac{E_J}{2}\varphi^2 - \frac{E_J}{24}\varphi^4$. The first-order shift of level $n$ is $-\frac{E_J}{24}\cdot3\cdot\frac{2E_C}{E_J}(2n^2 + 2n + 1) = -\frac{E_C}{4}(2n^2 + 2n + 1)$. The difference of shifts between $n+1$ and $n$ is $-\frac{E_C}{4}\cdot2\cdot2(n + 1) = -E_C(n+1)$. So $E_{01} = \sqrt{8E_JE_C} - E_C$ and $E_{12} = \sqrt{8E_JE_C} - 2E_C$: the anharmonicity is $-E_C$.
:::
:::

::: exercise 7 · Challenge
In the 2024 experiment the cycle time was 1.1 µs and the average decoder latency at distance 5 was 63 µs. How many cycles is the latency? Why does latency matter more for logical operations than for storing a logical qubit?

::: solution
$63/1.1 \approx 57$ cycles. A memory can decode afterwards, since its only output is the final logical value. Logical operations that use feed-forward, such as T gates by magic-state injection (Lesson 4.11), must know the decoded result before choosing the next operation, so every wait adds idle cycles. Lesson 5.9 shows why the decoder must, on average, keep up with the data.
:::
:::
