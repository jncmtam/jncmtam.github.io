---
id: H04
title: Neutral atoms
slug: neutral-atoms
headline: ["Hundreds of atoms held in beams of light,", "entangled by swelling them a thousandfold."]
dek: "Neutral atoms carry no charge, so they barely feel each other or their surroundings, which makes them excellent memories and poor partners for gates. The fix is to excite them briefly to Rydberg states, so large that two nearby atoms cannot both be excited at once. This lesson explains how atoms are trapped and arranged with optical tweezers, how the Rydberg blockade gives an entangling gate, why the ability to move atoms mid-computation matters, and what limits the platform."
keywords: ["neutral atoms", "optical tweezers", "atom arrays", "rearrangement", "Rydberg atoms", "Rydberg blockade", "blockade radius", "van der Waals interaction", "CZ gate", "atom transport", "reconfigurable connectivity", "atom loss", "erasure errors"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 5.1 for the figures of merit and Lesson 5.3 for trapped ions, which share many techniques."
prereqs: [H01]
objectives:
  - Describe how atoms are loaded, rearranged and imaged in arrays of optical tweezers
  - Explain the Rydberg blockade and the scaling of the interaction and blockade radius with distance
  - Show how a blockade turns a sequence of laser pulses into a controlled-Z gate
  - Weigh the platform's strengths, such as reconfigurable connectivity, against its limits, such as atom loss and slow cycles
posts: []
reading:
  - ref: saffman-2010
    where: "The sections on the blockade mechanism and on gate protocols"
    why: "The standard review of quantum information with Rydberg atoms."
  - ref: jaksch-2000
    where: "The whole paper"
    why: "The proposal of the blockade gate that the field still uses in modified form."
  - ref: evered-2023
    where: "The main results"
    why: "Parallel two-qubit gates with 99.5% fidelity across many pairs of atoms."
  - ref: bluvstein-2024
    where: "The introduction and the description of the architecture"
    why: "A processor that moves entangled atoms to run logical circuits on dozens of encoded qubits."
quiz:
  - q: "What holds neutral atoms in place in these processors?"
    options: ["Static electric fields", "Tightly focused laser beams, called optical tweezers", "Magnetic coils around each atom", "A solid substrate"]
    answer: 1
    why: "A focused beam, tuned away from atomic resonances, attracts the atom to the point of highest intensity."
  - q: "What is the Rydberg blockade?"
    options: ["The loss of atoms from tweezers", "A filter that blocks Rydberg light", "Within a certain distance, the interaction shifts the doubly excited state so far that only one atom can be excited", "The inability to image Rydberg atoms"]
    answer: 2
    why: "The strong van der Waals interaction between Rydberg atoms shifts $|rr\\rangle$ out of resonance, so the laser can create only one excitation."
  - q: "How does the van der Waals interaction between two Rydberg atoms scale with their distance $R$?"
    options: ["$1/R$", "$1/R^3$", "$e^{-R}$", "$1/R^6$"]
    answer: 3
    why: "So halving the distance makes the interaction 64 times stronger, and the blockade switches on sharply."
  - q: "How are defect-free arrays made, given that each tweezer catches an atom only about half the time?"
    options: ["By waiting until every tweezer is filled", "By using more laser power", "By cooling the atoms more", "By imaging which tweezers are full and moving atoms into the empty sites"]
    answer: 3
    why: "A movable tweezer picks atoms up and drops them into the target pattern; the image shows where atoms are."
  - q: "What does the ability to move atoms during a computation provide?"
    options: ["Faster gates", "Connectivity that can be changed during the circuit", "Longer coherence", "Lower temperatures"]
    answer: 1
    why: "Atoms can be carried next to different partners, so a gate can act between qubits that started far apart."
---

In November 2016 the journal *Science* published two papers side by side. One, from a team at Harvard and MIT with Manuel Endres as first author, showed a line of laser traps in which single atoms had been sorted, one by one, into a row with no gaps. The other, from Antoine Browaeys's group at the Institut d'Optique near Paris, did the same in two dimensions, arranging atoms into arbitrary patterns.
{: .lead-in }

Loading single atoms into laser traps had been possible for years, but each trap caught an atom only about half the time, so a large array was always full of holes. Taking a picture, and then moving atoms from where they happened to land to where they were needed, removed the holes. About seven years later, arrays of hundreds of atoms were running error-corrected logical circuits. This lesson explains the ingredients.

## Atoms in tweezers

An **optical tweezer** is a tightly focused laser beam, tuned away from the atom's resonances. The light's electric field polarises the atom, which is pulled towards the brightest point at the focus. Splitting one laser into many beams, with acousto-optic deflectors or spatial light modulators, creates an array of tweezers a few micrometres apart.

A cloud of cold atoms is released around the array. Each tweezer ends up holding either no atom or exactly one, because collisions expel pairs, and each outcome happens with probability close to one half. A camera images the fluorescence of the atoms to see which tweezers are full, and a movable tweezer rearranges them into the desired pattern.

The qubit is stored in two long-lived levels of each atom, such as hyperfine levels of rubidium or nuclear spin levels of alkaline-earth-like atoms such as strontium or ytterbium. Like ions, all atoms of an isotope are identical; unlike ions, they carry no charge, so their interactions with each other and with stray fields are weak, and coherence times of seconds are possible.

## Rydberg atoms and the blockade

Weak interactions make good memories and poor gates. The solution is to switch interactions on briefly by exciting an atom to a **Rydberg state**: a state with one electron in a very high orbit, with principal quantum number around 50 to 100. Such an atom is enormous, and two Rydberg atoms a few micrometres apart interact strongly, with a van der Waals energy
$$V(R) = \frac{C_6}{R^6}.$$

::: result Rydberg blockade
Drive two atoms with a laser of Rabi frequency $\Omega$ towards the Rydberg state $|r\rangle$. If $V(R) \gg \hbar\Omega$, the doubly excited state $|rr\rangle$ is shifted out of resonance and is never populated. The pair can hold at most one excitation, shared between the atoms, and oscillates between $|gg\rangle$ and $\frac{1}{\sqrt2}(|gr\rangle + |rg\rangle)$ at the enhanced Rabi frequency $\sqrt2\,\Omega$. The distance where $V = \hbar\Omega$ defines the **blockade radius** $R_b = (C_6/\hbar\Omega)^{1/6}$, typically several micrometres.
:::

The sixth power makes the blockade switch on sharply: inside $R_b$ it is nearly perfect, and well outside it the atoms are almost independent.

<figure class="wg-fig">
<div class="wg" data-widget="qubits" data-mode="rydberg"><p class="wg-alt">Interactive simulation of two atoms driven to a Rydberg state. A slider sets their distance in units of the blockade radius, and another the time in units of the single-atom Rabi period, with a Play button. A drawing shows the two atoms and a dashed circle of the blockade radius around the first. A chart plots against time the probability that both atoms are in the ground state, that exactly one is excited, in green, and that both are excited, in red. Readouts give the probability that both are excited now and the largest value over the window.</p></div>
<figcaption><b>Try it.</b> Move atom B far away: each atom flips on its own, and both are excited after half a period. Bring it inside the blockade circle: the red curve flattens to almost nothing, and the green curve oscillates √2 times faster. At R = 0.7 R<sub>b</sub> the largest double excitation is under 1%.</figcaption>
</figure>

## A blockade gate

The blockade turns into a controlled-Z gate with three pulses, proposed by Dieter Jaksch and colleagues in 2000. Let $|1\rangle$ be the qubit level coupled to $|r\rangle$:

1. A $\pi$ pulse on the control atom: $|1\rangle \to |r\rangle$.
2. A $2\pi$ pulse on the target atom: $|1\rangle \to |r\rangle \to |1\rangle$, which multiplies the target's $|1\rangle$ by $-1$, unless the control is in $|r\rangle$, in which case the blockade stops the target from being excited at all.
3. A $\pi$ pulse on the control atom, returning $|r\rangle \to |1\rangle$.

The result is a CZ gate up to single-qubit phases (Exercise 4). Modern versions drive both atoms together with shaped pulses, which is faster and less sensitive to errors. In 2023 Simon Evered and colleagues reported two-qubit gates with 99.5% fidelity, applied in parallel to many pairs at once.

## Moving atoms mid-circuit

Because the tweezers can be moved, atoms can be carried to new partners during a computation while keeping their quantum states. A row of atoms can be shifted past another row, and a single global laser pulse then entangles every pair that ends up within the blockade radius. Connectivity is no longer fixed by the chip's wiring: it is whatever the movement plan makes it. In 2024 Dolev Bluvstein and colleagues used this to run circuits on up to 48 logical qubits encoded in a few hundred atoms.

::: pitfall "Neutral atoms are slow because atoms are heavy"
Rydberg gates take well under a microsecond, comparable to many superconducting gates. What is slow is everything around them: moving atoms takes hundreds of microseconds, imaging to read out takes milliseconds, and refilling lost atoms takes longer still. These set the cycle time of error correction, and much current work aims at faster readout and continuous reloading.
:::

::: lab Where this shows up
Atom arrays began as quantum simulators: in 2017 Hannes Bernien and colleagues followed the dynamics of 51 interacting Rydberg atoms and found unexpected, long-lived oscillations. Now several companies and university groups build atom-array processors with hundreds to thousands of trapped atoms. A distinctive design idea is to convert errors into **erasures**: if an error mainly removes an atom or moves it to a level that can be detected, its location is known, and codes correct known-location errors far more efficiently (Exercise 7).
:::

## Summary

- Optical tweezers hold single neutral atoms in reconfigurable arrays. Atoms load randomly, and imaging followed by rearrangement fills the array.
- Qubits live in long-lived ground levels. Atoms are identical, weakly interacting and well isolated.
- Rydberg states interact strongly, with $V = C_6/R^6$. Within the blockade radius only one excitation is possible, and the pair oscillates at $\sqrt2\,\Omega$.
- The blockade gives controlled-Z gates, now near 99.5% fidelity and applied in parallel.
- Atoms can be moved mid-circuit, giving flexible connectivity. Slow readout, atom loss and reloading set the cycle time.

## Exercises

::: exercise 1 · Warm-up
By what factor does the van der Waals interaction change when the distance between two Rydberg atoms is halved? By what factor does the blockade radius change when the laser's Rabi frequency is doubled?

::: solution
$V \propto R^{-6}$, so halving $R$ multiplies $V$ by 64. $R_b \propto \Omega^{-1/6}$, so doubling $\Omega$ shrinks $R_b$ by $2^{1/6} \approx 1.12$, only 11%.
:::
:::

::: exercise 2 · Warm-up
Each of 200 tweezers holds an atom with probability $\frac12$, independently. What is the expected number of atoms? What is the chance that a chosen set of 100 tweezers is all full without rearrangement?

::: solution
Expected 100 atoms. All 100 chosen tweezers full: $2^{-100} \approx 8\times10^{-31}$. Rearrangement is not optional.
:::
:::

::: exercise 3 · Core
In the blockade regime, the pair evolves only between $|gg\rangle$ and $|W\rangle = \frac{1}{\sqrt2}(|gr\rangle + |rg\rangle)$. With each atom driven by $\frac\Omega2(|r\rangle\langle g| + |g\rangle\langle r|)$, compute $\langle W|H|gg\rangle$ and deduce the collective Rabi frequency.

::: solution
$H|gg\rangle = \frac\Omega2(|rg\rangle + |gr\rangle) = \frac{\Omega}{\sqrt2}|W\rangle$, so $\langle W|H|gg\rangle = \frac{\Omega}{\sqrt2} = \frac{\sqrt2\,\Omega}{2}$. A two-level system with coupling $\frac{\Omega'}{2}$ oscillates at Rabi frequency $\Omega'$, so $\Omega' = \sqrt2\,\Omega$.
:::
:::

::: exercise 4 · Core
Follow the three pulses of the blockade gate on $|00\rangle$, $|01\rangle$, $|10\rangle$ and $|11\rangle$ (control first), using the fact that a $\pi$ pulse takes $|1\rangle \to -i|r\rangle$ and back with another $-i$, and a full $2\pi$ pulse multiplies $|1\rangle$ by $-1$. Show the result is $\mathrm{diag}(1, -1, -1, -1)$ and relate it to CZ.

::: solution
$|00\rangle$: nothing happens, $+1$. $|01\rangle$: the target makes a $2\pi$ rotation, $-1$. $|10\rangle$: the control picks up $(-i)^2 = -1$; the target is in $|0\rangle$, unaffected: $-1$. $|11\rangle$: the control picks up $-1$; the target is blockaded, no phase: $-1$. So $U = \mathrm{diag}(1, -1, -1, -1) = (Z\otimes Z)\cdot\mathrm{CZ}$, which is CZ followed by a $Z$ on each qubit.
:::
:::

::: exercise 5 · Core
For $V \gg \Omega$, the largest population of $|rr\rangle$ is about $\Omega^2/(2V^2)$. Evaluate it for $R = 0.5R_b$ and $R = 0.7R_b$, and compare with the widget.

::: solution
$V/\Omega = (R_b/R)^6$: 64 and about 8.5. So $\Omega^2/2V^2 \approx 1.2\times10^{-4}$ and $6.9\times10^{-3}$. The widget gives $1.25\times10^{-4}$ and $8.1\times10^{-3}$; the approximation improves as $V/\Omega$ grows.
:::
:::

::: exercise 6 · Challenge
A round of error correction on an atom array needs gates (about 1 µs in total), atom moves (about 500 µs) and a readout image (about 5 ms). What fraction of the cycle is the readout? If the atoms' $T_2$ is 1 s, what is the idle error per cycle from decoherence alone, using $t/(2T_2)$?

::: solution
Cycle about 5.5 ms, of which readout is about 91%. Idle error about $5.5\times10^{-3}/2 \approx 2.8\times10^{-3}$ per cycle, comparable to gate errors: long coherence is partly spent on slow readout and transport. (These timings are illustrative, not those of a specific machine.)
:::
:::

::: exercise 7 · Challenge
A code of distance $d$ corrects any $\lfloor(d-1)/2\rfloor$ errors at unknown locations, but any $d - 1$ erasures, errors at known locations. Explain why, and why converting errors into erasures is attractive for atoms.

::: solution
Distance $d$ means two codewords differ in at least $d$ positions. With $d - 1$ positions known to be unreliable, the remaining positions still distinguish every pair of codewords, so the logical state can be recovered. Unknown errors must be both found and fixed, which halves the budget. If most physical errors in an atom array, such as loss or decay out of the qubit levels, can be detected as they happen, the same code corrects roughly twice as many of them, and thresholds rise.
:::
:::
