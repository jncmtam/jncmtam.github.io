---
id: H07
title: "Topological qubits: status and debate"
slug: topological-qubits
headline: ["Store the qubit where no local noise can read it.", "Then prove the hiding place exists."]
dek: "A topological qubit stores information in a global property of a material, shared between distant points, so that local noise cannot disturb it. The idea is clean and the theory is solid; the experiments have been difficult and contested. This lesson explains Majorana modes with the Kitaev chain, why splitting a fermion between two ends protects it, what braiding can and cannot do, and how to read the claims made for topological qubits since 2012."
keywords: ["topological qubits", "topological protection", "Majorana zero modes", "Kitaev chain", "fermion parity", "non-Abelian anyons", "braiding", "Ising anyons", "Fibonacci anyons", "semiconductor–superconductor nanowires", "zero-bias peak", "topological gap protocol", "quasiparticle poisoning", "retraction"]
level: L3
minutes: 35
date: 2026-12-11
before: "Lesson 4.7 for anyons in the toric code, and Lesson 5.1 for the figures of merit."
prereqs: [H01, E07]
objectives:
  - Explain how two Majorana modes share one fermion, and why the shared fermion's parity is protected from local noise
  - Use the Kitaev chain to show how end modes appear in the topological phase and why their energy splitting falls exponentially with length
  - State what braiding Majorana modes provides, and why it is not universal on its own
  - Assess the experimental record, from zero-bias peaks to the 2018 retraction and the 2025 parity measurement
posts: []
reading:
  - ref: kitaev-2001
    where: "The model and the discussion of the end modes"
    why: "The short paper that introduced the chain and its unpaired Majorana modes."
  - ref: nayak-2008
    where: "The introduction and the sections on Ising anyons and Majorana systems"
    why: "The standard review of non-Abelian anyons and topological quantum computing."
  - ref: microsoft-2025
    where: "The abstract, the main results and the discussion of what is and is not shown"
    why: "The most recent major experimental report, and a useful case for reading claims carefully."
  - ref: andersen-2023
    where: "The introduction and the main result"
    why: "Non-Abelian braiding simulated on a superconducting processor, a different route to the same physics."
quiz:
  - q: "Why is the fermion shared by two distant Majorana modes protected from local noise?"
    options: ["Majorana modes are very cold", "It is shielded by the superconductor's magnetic field", "It has no energy", "Its parity is a property of both ends together, so a disturbance at one end alone cannot change it"]
    answer: 3
    why: "Changing the parity requires adding or removing an electron, or an operator acting on both distant modes at once."
  - q: "In the Kitaev chain's topological phase, how does the energy splitting of the two end modes depend on chain length $L$?"
    options: ["It grows linearly", "It falls exponentially, as $e^{-L/\\xi}$", "It is constant", "It falls as $1/L$"]
    answer: 1
    why: "The end modes overlap only through their exponential tails, so the splitting is exponentially small in length."
  - q: "What gates does braiding Majorana modes (Ising anyons) provide?"
    options: ["Only measurements", "A universal gate set", "Only Clifford gates, so a non-Clifford resource such as magic states is still needed", "No gates at all"]
    answer: 2
    why: "Ising braiding generates a subgroup of the Clifford group; universality needs extra ingredients."
  - q: "What happened to the 2018 Nature paper reporting quantized Majorana conductance?"
    options: ["It was retracted in 2021", "It won a Nobel Prize", "It was superseded by a larger study", "It was confirmed by many groups"]
    answer: 0
    why: "The authors retracted it after re-examining the data, and said the quantized conductance could no longer be claimed."
  - q: "Why can a zero-bias conductance peak alone not establish Majorana modes?"
    options: ["It is never seen", "Majorana modes do not conduct", "Peaks only appear at room temperature", "Topologically trivial states caused by disorder or smooth potentials can produce similar peaks"]
    answer: 3
    why: "Several non-topological mechanisms give zero-energy states at one end, which is why stricter protocols and parity measurements were developed."
---

In 1937 the physicist Ettore Majorana showed that the equation for relativistic electrons has solutions describing particles that are their own antiparticles. Seventy-five years later, in 2012, Vincent Mourik, Leo Kouwenhoven and colleagues in Delft reported a small peak in the electrical conductance of a semiconductor nanowire touching a superconductor, at exactly zero voltage, and offered it as a signature of a Majorana mode at the wire's end.
{: .lead-in }

The interest was practical. Majorana modes in a wire would make a qubit protected by its physics, needing far less error correction than any other. Over the following decade the field learned how many other effects can imitate the signature, saw a high-profile paper retracted, and developed stricter tests. This lesson explains what a topological qubit is and how to read the claims.

## Splitting an electron in two

A fermion mode with annihilation operator $c$ can be written in terms of two **Majorana operators**,
$$c = \tfrac12(\gamma_1 + i\gamma_2), \qquad \gamma_j = \gamma_j^\dagger, \quad \gamma_j^2 = 1 .$$
Each $\gamma$ is half of a fermion. The occupation of the mode, its **parity**, is $P = 1 - 2c^\dagger c = -i\gamma_1\gamma_2$, which is $+1$ if the mode is empty and $-1$ if it is filled.

In an ordinary material the two halves sit on the same atom. In a topological superconductor they can be pulled apart, $\gamma_1$ at one end of a wire and $\gamma_2$ at the other. Then no noise acting near one end can change $P$, which depends on both. The only ways to change it are to bring in an electron from outside, or to apply an operator that acts on both ends at once.

## The Kitaev chain

In 2001 Alexei Kitaev wrote down the simplest model where this happens: a chain of $N$ sites with hopping $t$, chemical potential $\mu$ and a superconducting pairing $\Delta$ between neighbours. Write each site's fermion as two Majoranas, $a_j$ and $b_j$.

::: result End modes of the Kitaev chain
At $\mu = 0$ and $\Delta = t$, the Hamiltonian couples $b_j$ only to $a_{j+1}$. The pairs $(b_j, a_{j+1})$ form $N - 1$ fermions with energy $2t$, and $a_1$ and $b_N$ are left uncoupled, at zero energy. Together they form one fermion shared between the two ends.

More generally, whenever $|\mu| < 2t$ and $\Delta \neq 0$, the chain is in a topological phase: two end modes remain, decaying into the bulk over a length $\xi$, and their energy splitting falls as $e^{-N/\xi}$. For $|\mu| > 2t$ the phase is trivial and there are no end modes.
:::

<figure class="wg-fig">
<div class="wg" data-widget="qubits" data-mode="kitaev"><p class="wg-alt">Interactive Kitaev chain. Sliders set the chemical potential μ and the pairing Δ, both in units of the hopping t, and the number of sites N from 4 to 40. An upper chart shows the chain's excitation energies, the lowest in green. A lower chart shows the weight of the lowest mode on each site, split between the two Majorana operators of the site, green above the axis and white below. Readouts give the lowest energy and the gap to the next.</p></div>
<figcaption><b>Try it.</b> Start at μ = 0.5: the lowest mode lives at the two ends, green at one and white at the other, with an energy near 10<sup>−7</sup>. Increase N and watch it fall further. Push μ past 2: the energy jumps to a sizeable fraction of t and the mode spreads into the bulk. Near μ = 2 the gap closes and the end modes become long, so short chains are poorly protected.</figcaption>
</figure>

Two such wires give four Majoranas and two parities. Fixing the total parity leaves one qubit, stored in which of the two wires holds the extra fermion.

## Braiding and its limits

Majorana modes are the simplest example of **non-Abelian anyons**, called Ising anyons. Exchanging two of them, by moving them around each other in a network of wires, applies a unitary to the stored qubits that depends only on the order of the exchanges, not on the exact path. For $\gamma_1$ and $\gamma_2$ the exchange is $U = e^{\pi\gamma_1\gamma_2/4}$, which acts on the parity qubit as a quarter-turn phase gate, $S$ or $S^\dagger$ depending on the direction of the exchange (Exercise 4).

::: result Braiding is Clifford
Braiding Ising anyons generates only Clifford gates. Universal quantum computing needs a non-Clifford ingredient as well, such as magic states prepared without topological protection and then distilled (Lesson 4.11).
:::

Other anyon types, such as Fibonacci anyons, are universal by braiding alone, but no material is known to host them reliably.

Protection is also only partial. It holds while the temperature is far below the superconducting gap, since thermal excitations or stray quasiparticles can enter and flip the parity (**quasiparticle poisoning**), and while the wire is long compared with $\xi$.

## Reading the experimental record

The main platform is a semiconductor nanowire, indium antimonide or indium arsenide, coated with a superconductor and placed in a magnetic field. The predicted signature in early experiments was a conductance peak at zero voltage.

- **2012**: Mourik and colleagues report zero-bias peaks in InSb nanowires, consistent with Majorana modes.
- **2018**: a paper in *Nature* reports a conductance plateau at the quantized value predicted for Majoranas. It is **retracted in 2021**, after the authors re-examined the data and concluded the quantized conductance could no longer be claimed.
- Through these years, theory and experiment show that **trivial states**, caused by disorder or smooth confining potentials, can produce zero-bias peaks that look the same.
- **2023**: Microsoft researchers publish a **topological gap protocol**, a set of measurements at both ends of a wire meant to screen out trivial states, and report devices that pass it.
- **2025**: Microsoft researchers report in *Nature* a single-shot measurement of the fermion parity in such a device. Physicists outside the team questioned whether the measured signals come from topological modes, and the question was open at the time of writing.

::: pitfall "A topological qubit has been demonstrated"
As of this lesson's writing, no experiment has shown a qubit stored in separated Majorana modes, with coherence and gate operations that clearly beat a non-topological explanation. Parity readout is a necessary step toward that, not the qubit itself. When reading a claim, ask which of the following has been shown: zero-energy modes at both ends, a gap that closes and reopens, parity that lives long and can be read, and braiding that gives the predicted gates.
:::

::: lab Where this shows up
Non-Abelian anyons have been created another way: as states of qubits in existing processors. In 2023 Google Quantum AI and collaborators braided non-Abelian defects on a superconducting processor, and in 2024 Mohsin Iqbal and colleagues prepared non-Abelian topological order on a Quantinuum trapped-ion machine and braided its anyons. These are simulations of the physics, built from ordinary qubits, so they do not inherit hardware-level protection; they test the mathematics of braiding. The toric and surface codes of Lesson 4.7 are also topological, with Abelian anyons, and they are how most platforms plan to reach fault tolerance.
:::

## Summary

- A fermion can be split into two Majorana modes. If they are far apart, the shared parity is protected against local noise.
- The Kitaev chain has a topological phase for $|\mu| < 2t$ with zero-energy end modes, whose splitting falls exponentially with length.
- Braiding Majorana modes gives Clifford gates only; a non-Clifford resource is still needed for universality.
- Protection needs temperatures far below the gap and wires much longer than $\xi$.
- The experimental record includes ambiguous zero-bias peaks, a retracted 2018 paper, a 2023 screening protocol and a 2025 parity measurement whose interpretation is debated. A working topological qubit has not yet been shown.

## Exercises

::: exercise 1 · Warm-up
With $c = \frac12(\gamma_1 + i\gamma_2)$ and $\gamma_j^\dagger = \gamma_j$, $\gamma_j^2 = 1$, $\gamma_1\gamma_2 = -\gamma_2\gamma_1$, show that $c^\dagger c = \frac12(1 + i\gamma_1\gamma_2)$, so that the parity is $P = 1 - 2c^\dagger c = -i\gamma_1\gamma_2$.

::: solution
$c^\dagger c = \frac14(\gamma_1 - i\gamma_2)(\gamma_1 + i\gamma_2) = \frac14(\gamma_1^2 + \gamma_2^2 + i\gamma_1\gamma_2 - i\gamma_2\gamma_1) = \frac14(2 + 2i\gamma_1\gamma_2)$. So $1 - 2c^\dagger c = -i\gamma_1\gamma_2$. The parity of one fermion mode is a product of its two Majorana halves.
:::
:::

::: exercise 2 · Warm-up
The splitting falls as $e^{-N/\xi}$. If it is $10^{-3}t$ for 20 sites and $\xi = 4$ sites, how long must the chain be for $10^{-9}t$?

::: solution
Each factor of $e$ needs 4 more sites. A factor $10^{6}$ is $e^{13.8}$, so about 55 more sites: around 75 sites.
:::
:::

::: exercise 3 · Core
Count the Majorana operators and fermion modes in two separate Kitaev chains at the sweet spot. How many states have zero energy? Why does fixing the total parity leave exactly one qubit?

::: solution
Two chains have four end Majoranas, forming two zero-energy fermions, so $2^2 = 4$ ground states. Local processes cannot change the total parity, so the system stays in the two states with even total parity (or the two with odd). These two, "both modes empty" and "both filled", or "one or the other filled", form the qubit.
:::
:::

::: exercise 4 · Core
Let $U = e^{\pi\gamma_1\gamma_2/4}$. Using $(\gamma_1\gamma_2)^2 = -1$, show $U = \frac{1}{\sqrt2}(1 + \gamma_1\gamma_2)$. On a state with parity $P = -i\gamma_1\gamma_2 = +1$ (empty) or $-1$ (filled), what phase does $U$ apply, and what gate is this on the parity qubit?

::: solution
Since $(\gamma_1\gamma_2)^2 = -1$, $e^{\theta\gamma_1\gamma_2} = \cos\theta + \gamma_1\gamma_2\sin\theta$, and at $\theta = \pi/4$ this is $\frac{1}{\sqrt2}(1 + \gamma_1\gamma_2)$. On a parity eigenstate, $\gamma_1\gamma_2 = iP$, so $U = \frac{1}{\sqrt2}(1 + iP) = e^{iP\pi/4}$: $e^{i\pi/4}$ on the empty state and $e^{-i\pi/4}$ on the filled one. Up to a global phase this is $\mathrm{diag}(1, -i) = S^\dagger$, a Clifford gate; the opposite exchange gives $S$. Braiding twice gives $U^2 = \gamma_1\gamma_2 = iP$, which is $Z$ up to a phase.
:::
:::

::: exercise 5 · Core
In the widget, set $\Delta = 0.5$, $N = 12$, and compare $\mu = 1$ with $\mu = 2.5$. Then set $\mu = 1.8$ and compare $N = 12$ with $N = 24$. What do the numbers say about operating near the phase boundary?

::: solution
At $\mu = 1$ the lowest energy is about $2.5\times10^{-4}t$, at $\mu = 2.5$ about $0.6t$: the trivial phase has no zero mode. At $\mu = 1.8$, the energy is $2.4\times10^{-2}t$ for 12 sites and $9\times10^{-4}t$ for 24, and the gap to the next state is small (0.37 and 0.24). Close to the boundary the decay length grows and the gap shrinks, so much longer wires are needed and thermal excitations are easier.
:::
:::

::: exercise 6 · Challenge
Explain why a zero-bias peak at one end of a wire is weaker evidence than the same peak appearing at both ends together with a closing and reopening of the bulk gap. Which trivial explanation does each extra test rule out?

::: solution
A single zero-energy state at one end can come from a local effect, such as a bound state created by a smooth potential near the contact or by disorder. A genuine topological phase requires modes at both ends at once, which local effects at one end do not produce together. A topological phase transition also requires the bulk gap to close and reopen as the field is increased; a trivial end state can appear without any change in the bulk. Neither test is a proof, but each removes a class of local explanations, which was the aim of the 2023 protocol.
:::
:::

::: exercise 7 · Challenge
Suppose a topological qubit has a parity lifetime of 1 ms, limited by quasiparticle poisoning, and braiding and measurement operations take 1 µs each. Compare this with a surface-code logical qubit built from physical qubits with 0.1% error. What would make the topological qubit attractive, and what still must be added?

::: solution
Per 1 µs operation, a 1 ms lifetime gives about $10^{-3}$ error from poisoning, comparable to good physical qubits, so the protection would not yet reduce overhead. The attraction would come from much longer parity lifetimes and very low error for Clifford operations, which would cut the number of physical components per logical qubit. Even then, non-Clifford gates still need magic states and distillation, and some error correction is still needed for the residual errors. (These numbers are illustrative.)
:::
:::
