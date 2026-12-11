---
id: H06
title: Spins in semiconductors and diamond
slug: spin-qubits
headline: ["One electron, one spin, one qubit,", "built with the tools that make computer chips."]
dek: "An electron's spin is the most literal qubit there is: up or down in a magnetic field. Trapped in a silicon quantum dot or bound to a donor atom, it can keep its state for milliseconds to seconds, in a device a few tens of nanometres across that could, in principle, be made in a chip factory. This lesson explains how spins are isolated, controlled and read out, why nuclear spins in the host crystal set the coherence, how the exchange interaction gives two-qubit gates, and where the diamond NV centre fits."
keywords: ["spin qubits", "quantum dots", "Loss–DiVincenzo proposal", "donor qubits", "Kane proposal", "silicon-28", "hyperfine interaction", "nuclear spin bath", "T2*", "spin echo", "exchange interaction", "√SWAP", "spin-to-charge conversion", "Pauli spin blockade", "electron spin resonance", "NV centre", "diamond"]
level: L2
minutes: 40
date: 2026-12-11
before: "Lesson 3.4 for T1, T2 and the spin echo, and Lesson 5.1 for the figures of merit."
prereqs: [H01, I04]
objectives:
  - Describe how electron spins are confined in quantum dots and donors, and how they are driven and read out
  - Explain why nuclear spins in the host crystal limit dephasing, and why isotopically purified silicon helps
  - Show how the exchange interaction between neighbouring spins gives SWAP-type and controlled-phase gates
  - Compare silicon spin qubits with NV centres in diamond, and name the main open problems of both
posts: []
reading:
  - ref: burkard-2023
    where: "The introduction and the sections on qubit types, readout and two-qubit gates"
    why: "A complete, recent review of semiconductor spin qubits."
  - ref: loss-divincenzo-1998
    where: "The whole paper"
    why: "The proposal that started the field, short and readable."
  - ref: veldhorst-2014
    where: "The main results"
    why: "The silicon qubit that showed what removing nuclear spins does to coherence."
  - ref: xue-2022
    where: "The main results"
    why: "One of three papers in the same issue of Nature showing two-qubit gates above 99% in silicon."
quiz:
  - q: "What is the main source of dephasing for an electron spin in natural silicon or gallium arsenide?"
    options: ["The magnetic fields of nuclear spins in the host crystal", "Photon emission", "Gravity", "Collisions with gas atoms"]
    answer: 0
    why: "The electron's wavefunction overlaps many nuclei, and their randomly oriented spins add a field that differs from run to run."
  - q: "Why does isotopically purified silicon-28 improve spin qubits?"
    options: ["It is cheaper", "It conducts better", "It makes the electrons heavier", "Silicon-28 has no nuclear spin, so the nuclear magnetic noise largely disappears"]
    answer: 3
    why: "Natural silicon contains about 4.7% silicon-29, which has a nuclear spin. Removing it removes most of the fluctuating field."
  - q: "What interaction gives two-qubit gates between spins in neighbouring quantum dots?"
    options: ["Magnetic dipole coupling alone", "The exchange interaction, switched on by lowering the barrier between the dots", "Coulomb repulsion between nuclei", "Light emitted by the dots"]
    answer: 1
    why: "When the electrons' wavefunctions overlap, the exchange energy J couples their spins, and gate voltages control J."
  - q: "How is a single electron spin usually read out in a quantum dot?"
    options: ["By measuring its magnetic field directly", "By photographing the electron", "By converting spin into charge, then detecting the charge with a nearby sensor", "By measuring its mass"]
    answer: 2
    why: "Spin-dependent tunnelling or Pauli spin blockade makes the charge configuration depend on the spin, and a charge sensor reads it."
  - q: "What is a distinctive advantage of NV centres in diamond?"
    options: ["Their spin can be initialised and read optically, even at room temperature", "They need no magnetic field", "They are easy to place in large regular arrays", "They are the fastest qubits"]
    answer: 0
    why: "Spin-dependent fluorescence allows optical readout without a dilution refrigerator, which makes NV centres useful for sensing and networks."
---

In January 1997 Daniel Loss and David DiVincenzo posted a paper proposing that a quantum computer could be built from the spins of single electrons trapped in quantum dots, tiny islands in a semiconductor defined by voltages on metal gates. Single-qubit gates would come from local magnetic fields, and two-qubit gates from switching on the overlap between neighbouring electrons.
{: .lead-in }

A year later Bruce Kane proposed a different version in silicon, using the nuclear spins of phosphorus atoms placed in a precise pattern. Both ideas aimed at the same prize: qubits built with the materials and fabrication methods of the chip industry. It took until 2022 for spin qubits in silicon to show two-qubit gates above 99% fidelity, in three papers published together in *Nature*.

## A spin in a box

In a magnetic field $B$, an electron spin has two energy levels separated by the Zeeman energy $g\mu_B B$. With $g \approx 2$, the qubit frequency is about 28 GHz per tesla, so a field of a fraction of a tesla gives a qubit in the microwave range.

The electron must be held in place. Two kinds of host are used:

- **Quantum dots**: metal gates on top of a silicon or germanium heterostructure, or a silicon-oxide stack, shape the electric potential so that a single electron is trapped in a region tens of nanometres across. The number of electrons and the coupling between dots are set by gate voltages.
- **Donors**: a phosphorus atom in silicon has one more electron than its neighbours, which stays loosely bound to it. Both the electron spin and the phosphorus nuclear spin can serve as qubits.

**Single-qubit gates** use electron spin resonance: an oscillating magnetic field at the qubit frequency, from a microwave line on the chip. Alternatively, a small magnet next to the dots creates a field gradient, and moving the electron back and forth in the gradient with an oscillating gate voltage produces an effective oscillating field (electric-dipole spin resonance). The gradient also gives each qubit a different frequency, so qubits can be addressed one at a time.

**Readout** converts spin into charge. In one method, the dot is tuned so that only the higher-energy spin state can tunnel out to a nearby reservoir. In another, **Pauli spin blockade**, an electron can move into a neighbouring occupied dot only if the two spins form a singlet. Either way, a charge sensor next to the dots sees whether an electron moved, and that reveals the spin.

## The nuclear spin bath

The electron's wavefunction overlaps many atomic nuclei. If those nuclei have spins, each adds a small magnetic field through the hyperfine interaction, and the total, called the Overhauser field, is random and drifts slowly. Every repetition of an experiment sees a slightly different qubit frequency, and averaged over repetitions the coherence decays on a timescale $T_2^*$.

In gallium arsenide, where many early spin qubits were made, every nucleus carries a spin. In natural silicon, only the isotope silicon-29 does, about 4.7% of the atoms, and it can be removed: crystals enriched in silicon-28 have almost no nuclear spins.

::: result Coherence in purified silicon
In 2012 Alexei Tyryshkin and colleagues measured electron spins of donors in silicon-28 with less than 50 parts per million of silicon-29, and found coherence times $T_2$ of up to two seconds. In 2014 Menno Veldhorst and colleagues reported a quantum dot qubit in enriched silicon with $T_2^* = 120\,\mu$s and $T_2 = 28$ ms, and a single-qubit control fidelity of 99.6%.
:::

The gap between $T_2^*$ and $T_2$ is the gap between free evolution and evolution with refocusing pulses. A spin echo, a $\pi$ pulse halfway through (Lesson 3.4), undoes any detuning that stays constant during one run, so it removes most of the slow Overhauser drift.

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="decay" data-t1="1000" data-t2="1000" data-det="0.002" data-sig="0.002" data-unit="µs" data-funit="MHz"><p class="wg-alt">Interactive simulation of an ensemble of spin qubits dephasing. A Bloch sphere shows the average state and its trail as time runs. Sliders set T1 and T2 on logarithmic scales, the detuning, the spread of detunings caused by the nuclear field, and the time, with a Play button. A checkbox adds a spin echo, a π pulse halfway through. A chart plots ⟨X⟩ in green and −⟨Z⟩ in white against time, with a dashed envelope e^(−t/T2). The settings start with T2 of 1 ms and a spread of 2 kHz, which gives a T2* near 110 µs.</p></div>
<figcaption><b>Try it.</b> Press Play: the green signal dies within about 0.2 ms, because each run sees a different nuclear field. Tick the spin echo and play again: at 2 ms the signal comes back to e<sup>−2</sup> ≈ 0.14, the loss due to true T2 alone. Set the spread to zero to see what a perfectly purified crystal would give.</figcaption>
</figure>

## Two qubits through exchange

When the barrier between two neighbouring dots is lowered, the electrons' wavefunctions overlap and the spins feel the **exchange interaction**
$$H = J\,\mathbf{S}_1\cdot\mathbf{S}_2,$$
which gives the singlet a different energy from the three triplets. Because the singlet is antisymmetric under swapping the spins and the triplets are symmetric, letting the exchange act for a time $t$ with $Jt/\hbar = \pi$ swaps the two spins, and half that time gives $\sqrt{\text{SWAP}}$, an entangling gate (Exercise 4). Gate voltages switch $J$ on and off in nanoseconds.

When the two qubits have different frequencies, larger than $J$, the same pulse of exchange instead gives a controlled-phase gate. In January 2022, groups at QuTech in Delft and at RIKEN in Japan reported two-qubit gates in silicon quantum dots with fidelities of 99.5%, and a group at the University of New South Wales reported 99.37% for a gate between two phosphorus nuclear spins.

::: pitfall "Spin qubits are tiny, so packing millions on a chip only needs better fabrication"
The qubits are small, but each needs several gate electrodes and its own tuning, since no two dots are exactly alike. Bringing control lines to a dense two-dimensional array, through the fridge and onto the chip, is a central unsolved problem, and the same density that makes the qubits small leaves little room for wiring. One response is to operate spin qubits at higher temperatures, where more cooling power is available for control electronics next to them; in 2020 two groups ran silicon spin qubits above one kelvin.
:::

## The NV centre in diamond

A **nitrogen-vacancy (NV) centre** is a nitrogen atom next to a missing carbon atom in the diamond lattice. Its electrons form a spin with a special property: under green laser light, it fluoresces more brightly in one spin state than the others, and the light also pumps it into that state. So the spin can be initialised and read out optically, at room temperature. In 2004 Fedor Jelezko and colleagues observed coherent oscillations of a single NV electron spin.

Nearby carbon-13 nuclei (1.1% of natural carbon) act as long-lived memory qubits, controlled through the electron. NV centres are not easy to arrange into large regular arrays, and only a small fraction of their light can be collected. They have found their roles elsewhere: in sensing, where the spin is a nanoscale magnetometer, and in networks, where the optical interface links distant spins.

::: lab Where this shows up
In 2015 Bas Hensen and colleagues in Delft used NV spins 1.3 kilometres apart, entangled by photons, for one of the first loophole-free Bell tests (Lesson 1.9). Silicon spin qubits are now made by several groups and companies on wafers in semiconductor fabs, and the field's goal is to show that qubit uniformity and yield improve the way transistors once did. Donor and dot spins are also studied as quantum memories, since their coherence times exceed those of superconducting qubits by orders of magnitude.
:::

## Summary

- An electron spin in a magnetic field is a qubit at about 28 GHz per tesla. It is trapped in a gate-defined quantum dot or bound to a donor atom.
- Single-qubit gates use electron spin resonance or electric driving in a magnetic gradient. Readout converts spin to charge, through spin-dependent tunnelling or Pauli spin blockade.
- Nuclear spins in the crystal cause dephasing. Silicon-28 removes them, giving $T_2^*$ of order 100 µs in dots and $T_2$ up to seconds for donors.
- Exchange between neighbouring electrons gives SWAP-type and controlled-phase gates, now above 99% fidelity.
- NV centres in diamond offer optical initialisation and readout at room temperature, and are used for sensing and quantum networks.

## Exercises

::: exercise 1 · Warm-up
Using $f = g\mu_B B/h$ with $g = 2$ and $\mu_B/h = 14.0$ GHz/T, find the qubit frequency at $B = 0.5$ T. Compare it with $k_BT/h$ at 100 mK ($k_B/h = 20.8$ GHz/K). What fraction of spins is in the excited state at thermal equilibrium?

::: solution
$f = 2\times14.0\times0.5 = 14.0$ GHz. $k_BT/h = 2.08$ GHz, so $hf/k_BT \approx 6.7$ and the excited fraction is $e^{-6.7}/(1 + e^{-6.7}) \approx 1.2\times10^{-3}$. The spin starts almost polarised, but this alone is not good enough for error correction, so initialisation usually uses the readout mechanism.
:::
:::

::: exercise 2 · Warm-up
Each run sees a random detuning, Gaussian with standard deviation $\sigma$ (in Hz). The averaged coherence is $e^{-(2\pi\sigma t)^2/2}$. Find $T_2^*$, defined as the time when it reaches $1/e$, for $\sigma = 2$ kHz.

::: solution
$(2\pi\sigma T_2^*)^2/2 = 1$, so $T_2^* = \sqrt2/(2\pi\sigma) \approx 1.41/(1.26\times10^4\,\text{s}^{-1}) \approx 113\,\mu$s. This is the value in the widget, close to the 120 µs measured by Veldhorst and colleagues.
:::
:::

::: exercise 3 · Core
Suppose the electron overlaps $10^5$ silicon atoms and each spin-carrying nucleus contributes a random $\pm$ field of the same size. The total spread grows as the square root of the number of such nuclei. By what factor does $T_2^*$ improve when the silicon-29 fraction falls from 4.7% to 50 parts per million?

::: solution
Number of nuclear spins: $4700$ versus $5$. The spread scales as $\sqrt N$, and $T_2^* \propto 1/\sigma$, so the improvement is $\sqrt{4700/5} \approx 31$. With only a handful of nuclei left, other noise, such as charge noise acting through the magnet gradient, often takes over.
:::
:::

::: exercise 4 · Core
With $H = J\,\mathbf S_1\cdot\mathbf S_2$, the triplets have energy $J/4$ and the singlet $-3J/4$ (with $\hbar = 1$). Show that after time $t = \pi/J$ the evolution is SWAP up to a global phase. If $J/h = 10$ MHz, how long does $\sqrt{\text{SWAP}}$ take?

::: solution
SWAP acts as $+1$ on triplets and $-1$ on the singlet. The evolution multiplies triplets by $e^{-iJt/4}$ and the singlet by $e^{3iJt/4}$, a relative factor $e^{iJt}$. At $Jt = \pi$ this is $-1$, so $U = e^{-i\pi/4}\,\text{SWAP}$. $\sqrt{\text{SWAP}}$ needs $Jt = \pi/2$: with $J = 2\pi\times10$ MHz, $t = 1/(4\times10\text{ MHz}) = 25$ ns.
:::
:::

::: exercise 5 · Core
For the qubit of Veldhorst and colleagues, $T_2^* = 120\,\mu$s and $T_2 = 28$ ms. What does the ratio say about the noise? Estimate the dephasing error during a 1 µs gate without any echo, taking the coherence as $e^{-(t/T_2^*)^2}$.

::: solution
The ratio is over 200: most of the noise is slow enough to be refocused, so it is nearly constant within a run and varies between runs. During 1 µs, $1 - e^{-(1/120)^2} \approx 7\times10^{-5}$, small next to the control errors of about $4\times10^{-3}$ implied by 99.6% fidelity.
:::
:::

::: exercise 6 · Challenge
An NV centre is read out at room temperature by counting photons in a short window. Suppose the bright state gives 0.030 detected photons on average per shot and the dark state 30% fewer. Using Poisson statistics, roughly how many repetitions are needed for the difference in mean counts to equal one standard deviation of the count? (These are illustrative numbers.)

::: solution
Difference per shot $\Delta = 0.009$. After $N$ shots, the difference is $N\Delta$ and the noise about $\sqrt{N\bar c}$ with $\bar c \approx 0.0255$. Setting $N\Delta = \sqrt{N\bar c}$ gives $N = \bar c/\Delta^2 \approx 315$. So room-temperature readout needs hundreds of repetitions; single-shot readout of NV centres uses resonant lasers at cryogenic temperatures.
:::
:::

::: exercise 7 · Challenge
At 1.5 K, $k_BT/h \approx 31$ GHz. What is the thermal excited-state fraction for a 10 GHz spin qubit? Explain why spin qubits operated above one kelvin cannot be initialised by waiting, and why Pauli spin blockade still works.

::: solution
$hf/k_BT \approx 0.32$, so the excited fraction is $e^{-0.32}/(1 + e^{-0.32}) \approx 0.42$: the spin is almost completely mixed. Waiting gives no useful initial state. Pauli spin blockade relies on the energy gap between the singlet and the triplets when both electrons share one dot, which can be much larger than the Zeeman energy and than $k_BT$, so the singlet can still be prepared and detected selectively. The 2020 experiments used this approach.
:::
:::
