---
id: H03
title: Trapped ions
slug: trapped-ions
headline: ["Identical atoms, held in vacuum by electric fields,", "talking through the way they shake."]
dek: "A trapped ion is a single charged atom held still by electric fields in ultra-high vacuum. Every ion of an isotope is identical, its qubit states can live for seconds or longer, and lasers prepare, entangle and read it with the highest fidelities of any platform. This lesson explains how ions are trapped and read out, how their shared vibrations carry two-qubit gates, why the Mølmer–Sørensen gate does not care how hot the ions are, and how the field is tackling its main weakness, speed and scale."
keywords: ["trapped ions", "Paul trap", "hyperfine qubit", "optical qubit", "optical pumping", "fluorescence detection", "motional modes", "phonon bus", "Cirac–Zoller gate", "Mølmer–Sørensen gate", "QCCD architecture", "ion shuttling", "all-to-all connectivity"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 5.1 for the figures of merit. Lesson 1.6 for entangling gates and Bell states."
prereqs: [H01, C06]
objectives:
  - Describe how ions are trapped, how qubits are encoded in their internal states, and how they are initialised and read out
  - Explain how shared motional modes allow entangling gates between any two ions in a chain
  - Explain, using phase space, why the Mølmer–Sørensen gate is insensitive to the ions' temperature, and what errors it is sensitive to
  - Describe the QCCD architecture and the trade-offs of ion-trap processors
posts: []
reading:
  - ref: bruzewicz-2019
    where: "Sections on qubits, gates, readout and architectures"
    why: "A broad review of trapped-ion quantum computing, written for newcomers."
  - ref: cirac-zoller-1995
    where: "The whole paper"
    why: "The proposal that first showed how to make a quantum computer from trapped ions."
  - ref: sorensen-molmer-1999
    where: "The whole paper"
    why: "The gate that most ion-trap machines use, and the argument for its temperature insensitivity."
  - ref: pino-2021
    where: "The introduction and the description of the architecture"
    why: "A working machine built on the quantum CCD idea of moving ions between zones."
quiz:
  - q: "What carries the interaction for a two-qubit gate between two ions in the same trap?"
    options: ["Their magnetic dipoles", "Photons exchanged between them", "Overlap of their electron clouds", "Their shared motional modes, coupled by Coulomb repulsion"]
    answer: 3
    why: "Laser forces push the ions according to their internal states; because the ions repel each other, the push excites collective vibrations shared by the whole chain."
  - q: "How is an ion's qubit usually read out?"
    options: ["By measuring its charge", "Laser light makes one qubit state fluoresce and leaves the other dark", "By a microwave resonator", "By weighing it"]
    answer: 1
    why: "A cycling transition scatters many photons from the bright state, which a camera or photodetector counts."
  - q: "Why is the Mølmer–Sørensen gate insensitive to the temperature of the motion?"
    options: ["It only works on cold ions", "The laser cools the ions during the gate", "The motion is displaced around closed loops and returns to its starting state, leaving only a spin-dependent phase", "The motion is never excited"]
    answer: 2
    why: "When the phase-space loops close, the motional state is unchanged whatever it was, so its temperature drops out."
  - q: "What is the main disadvantage of trapped-ion qubits compared with superconducting qubits?"
    options: ["Much slower gates", "Low gate fidelity", "Short coherence", "Ions are not identical"]
    answer: 0
    why: "Two-qubit gates take tens to hundreds of microseconds, roughly a thousand times longer than in superconducting circuits."
  - q: "In the QCCD architecture, ions"
    options: ["Are cooled to absolute zero", "Are never moved", "Are replaced after each gate", "Are shuttled between separate zones for storage, gates and readout"]
    answer: 3
    why: "Moving small groups of ions avoids the slow, crowded gates of very long chains."
---

In May 1995 Ignacio Cirac and Peter Zoller, at the University of Innsbruck, published a proposal in *Physical Review Letters* for building a quantum computer from a string of ions in a trap. Each ion would hold a qubit, and the ions' shared vibration would carry quantum information between them. It was one of the first concrete designs for a quantum computer that experimenters could try to build.
{: .lead-in }

Later the same year, David Wineland's group at the National Institute of Standards and Technology in Boulder demonstrated a controlled-NOT gate between the internal state of a single beryllium ion and its motion. Wineland shared the 2012 Nobel Prize in Physics with Serge Haroche for methods of measuring and controlling individual quantum systems. Trapped ions have held many of the field's records for fidelity ever since.

## Trapping and encoding

An ion cannot be held by static electric fields alone, but it can be held by an oscillating one: a **Paul trap** combines radio-frequency and static voltages on nearby electrodes so that the ion feels, on average, a restoring force towards the centre. Several ions in the same trap repel each other and settle into a line, a **Coulomb crystal**, a few micrometres apart, in a vacuum so good that collisions with background gas are rare.

The qubit is stored in two internal levels of each ion:

- **Hyperfine qubits** use two ground-state levels split by a few gigahertz, chosen so that, to first order, their spacing does not depend on the magnetic field. They do not decay, and coherence times of seconds to longer are routine.
- **Optical qubits** use a ground level and a metastable excited level with a lifetime of the order of a second, with the qubit transition at an optical frequency.

Every ion of a given isotope is identical, so there is no fabrication spread: all qubits have the same frequency.

**Initialisation** uses optical pumping: a laser drives every state except the target one, so the ion ends up in the target state after a few scattering events. **Readout** uses state-dependent fluorescence. A laser tuned to a cycling transition makes the ion scatter thousands of photons if it is in the bright state and essentially none if it is in the dark state; a camera or photodetector counts the photons that are collected. Readout errors below $10^{-3}$ are common.

## The phonon bus

Laser beams can push an ion with a force that depends on its internal state. Because the ions repel each other, pushing one makes the whole chain vibrate: the chain's **normal modes**, such as the centre-of-mass mode in which all ions move together, are shared by every ion. Coupling two ions' internal states to the same mode lets them interact through it. This works for any pair in the chain, so a chain has **all-to-all connectivity**.

Cirac and Zoller's gate needed the motion cooled to its ground state and used it as a temporary qubit. In 1999 Anders Sørensen and Klaus Mølmer found a gate that does not.

## The Mølmer–Sørensen gate

Two laser frequencies, tuned close to the red and blue motional sidebands but detuned from them by $\delta$, apply a force to both ions that depends on the operator $S = \sigma_x^{(1)} + \sigma_x^{(2)}$. In phase space, the motional state is displaced along a circle whose size depends on $S$, and after a time $2\pi/\delta$ the circle closes.

::: result Phase-space loops
For each eigenvalue $S$, the motion follows a circle in phase space that returns to its starting point after a whole number $K$ of loops. The spin state picks up a phase proportional to $S^2$ times the enclosed area. Since $S^2 = 2 + 2\sigma_x^{(1)}\sigma_x^{(2)}$, the gate applies
$$U = \exp\!\big(-i\tfrac{\pi}{4}\,\sigma_x^{(1)}\sigma_x^{(2)}\big)$$
up to a global phase when the area is chosen correctly, and $U|00\rangle = \frac{1}{\sqrt2}(|00\rangle - i|11\rangle)$.
:::

Because each loop closes, the motion ends exactly where it started, whatever state it started in: thermal, or with any number of phonons. The temperature drops out. What the gate is sensitive to are errors that leave the loops open, such as a wrong detuning or a wrong duration, and these then leave the spins entangled with a motion that is not cold.

<figure class="wg-fig">
<div class="wg" data-widget="qubits" data-mode="ions"><p class="wg-alt">Interactive phase-space picture of a Mølmer–Sørensen gate. Buttons choose the number of loops from 1 to 4. Sliders set a relative detuning error, the mean phonon number of the motion, and the time through the gate, with a Play button. A phase-space diagram shows the motional displacement for the spin components |++⟩, in green, and |−−⟩, in white, tracing circles in opposite directions, while |+−⟩ and |−+⟩ stay at the origin. A chart below plots the accumulated spin phase against time, reaching the target at the end of the gate. Readouts give the left-over displacement at the end and the fidelity of the resulting Bell state.</p></div>
<figcaption><b>Try it.</b> Press Play with no detuning error: both circles close and the fidelity is 1, whatever n̄ is. Add a 2% detuning error: the loops miss their starting point, and the fidelity drops a little with n̄ = 0 and more with n̄ = 5. Try 3 loops: each loop is smaller, but the gap at the end grows.</figcaption>
</figure>

With careful control, the best two-qubit gates on ions reached errors of about $10^{-3}$ in 2016, reported independently by groups in Oxford and at NIST.

## Speed and scale

The phonon bus has costs. Gates must be slow compared with the motional period, so two-qubit gates take tens to hundreds of microseconds, about a thousand times longer than superconducting gates. And as a chain grows, its normal modes crowd together in frequency, making it harder to address one without disturbing the others; gates in long chains become slower and less accurate.

In 2002 David Kielpinski, Christopher Monroe and David Wineland proposed the **quantum charge-coupled device** (QCCD): a trap with many zones, between which small groups of ions are shuttled by changing electrode voltages. Gates happen in small chains, and storage, gates and readout can happen in different zones. A team at Honeywell demonstrated a working QCCD processor in 2021. Shuttling takes time and heats the motion, which is cooled again with a second ion species that can be laser-cooled without disturbing the qubits.

::: pitfall "All-to-all connectivity means any number of qubits can interact directly"
Within one chain, any pair can be entangled by a gate on a shared mode. But chains longer than a few tens of ions become hard to control, so large machines either shuttle ions between zones or link separate traps with photons. Both add time, and in the photonic case, a probabilistic step. Connectivity is all-to-all inside a module, not across a whole machine.
:::

::: lab Where this shows up
Trapped ions ran several of the first error-correction experiments with real-time decoding and fault-tolerant logic, including work on Honeywell and Quantinuum machines in 2021 and on a machine at the University of Maryland and Duke in the same year. Companies such as Quantinuum and IonQ build ion-trap computers. Research groups are integrating optical waveguides into trap chips to deliver laser light to many ions at once, since free-space laser beams are one of the hardest parts to scale.
:::

## Summary

- Ions are held in Paul traps in ultra-high vacuum. Qubits live in hyperfine or optical levels with coherence of seconds or more, and every ion is identical.
- Optical pumping initialises and state-dependent fluorescence reads out, both with high fidelity.
- Shared motional modes act as a bus that allows entangling gates between any two ions in a chain.
- The Mølmer–Sørensen gate drives the motion around closed phase-space loops, leaving a spin phase that entangles the ions and making the gate insensitive to the ions' temperature.
- The main limits are slow gates and the difficulty of long chains; the QCCD architecture shuttles ions between zones to scale.

## Exercises

::: exercise 1 · Warm-up
A bright ion gives on average 20 detected photons in the readout window and a dark ion 0.1 (from background light). Bob declares "bright" when he counts 2 or more. Find both error probabilities, assuming Poisson statistics.

::: solution
Bright called dark: $P(0\text{ or }1 \mid 20) = e^{-20}(1 + 20) \approx 4\times10^{-8}$. Dark called bright: $1 - e^{-0.1}(1 + 0.1) \approx 4.7\times10^{-3}$. Background light, not photon collection, dominates the error here; real readout errors also include the ion changing state during detection.
:::
:::

::: exercise 2 · Warm-up
A Mølmer–Sørensen gate uses $K$ loops, each of duration $2\pi/\delta$. If $\delta/2\pi = 10$ kHz, how long does the gate take for $K = 1$ and $K = 3$?

::: solution
One loop takes $1/(10\text{ kHz}) = 100\,\mu$s, so 100 µs for $K = 1$ and 300 µs for $K = 3$.
:::
:::

::: exercise 3 · Core
Show that $S^2 = 2 + 2\sigma_x^{(1)}\sigma_x^{(2)}$ for $S = \sigma_x^{(1)} + \sigma_x^{(2)}$, and that $\exp(-i\frac{\pi}{4}X\otimes X)|00\rangle = \frac{1}{\sqrt2}(|00\rangle - i|11\rangle)$.

::: solution
$S^2 = (\sigma_x^{(1)})^2 + (\sigma_x^{(2)})^2 + 2\sigma_x^{(1)}\sigma_x^{(2)} = 2 + 2\sigma_x^{(1)}\sigma_x^{(2)}$. Since $(X\otimes X)^2 = I$, $\exp(-i\frac\pi4X\otimes X) = \cos\frac\pi4\,I - i\sin\frac\pi4\,X\otimes X$, and $X\otimes X|00\rangle = |11\rangle$.
:::
:::

::: exercise 4 · Core
In the widget's units the circle for $S = 2$ is $\alpha(t) = -\frac{2F}{\delta}(e^{i\delta t} - 1)$ with $F = \frac{1}{4\sqrt K}$, and the gate lasts $\tau = 2\pi K$ (so $\delta = 1$ is ideal). If $\delta = 1 + \varepsilon$, show that the left-over displacement is about $\pi\sqrt K\,|\varepsilon|$ for small $\varepsilon$.

::: solution
$|\alpha(\tau)| = \frac{2F}{\delta}|e^{i\delta\tau} - 1| = \frac{2F}{\delta}\cdot2|\sin(\delta\tau/2)|$. With $\delta\tau/2 = \pi K(1 + \varepsilon)$, $|\sin| = |\sin(\pi K\varepsilon)| \approx \pi K|\varepsilon|$. So $|\alpha| \approx 4F\pi K|\varepsilon| = \pi\sqrt K|\varepsilon|$. More loops make each circle smaller, by $1/\sqrt K$, but the phase mismatch grows as $K$, so the gap grows as $\sqrt K$.
:::
:::

::: exercise 5 · Core
Eleven qubits sit on a line with nearest-neighbour gates only. How many CNOTs does a CNOT between the two end qubits cost if done with SWAPs (each SWAP is 3 CNOTs)? How many in an ion chain?

::: solution
Move one end qubit next to the other with 9 SWAPs (27 CNOTs), apply the CNOT, and, if the layout must be restored, 9 SWAPs back: 28 CNOTs one way, 55 with restoration. Smarter routings exist, but the cost still grows with distance. In an ion chain it is a single gate on a shared mode.
:::
:::

::: exercise 6 · Challenge
The overlap of two displaced thermal states is $|\langle D(\gamma)\rangle| = e^{-|\gamma|^2(\bar n + \frac12)}$. Explain why, for a small left-over displacement $\gamma$, the gate infidelity grows linearly with $\bar n + \frac12$, and why the ideal gate is unaffected by $\bar n$.

::: solution
The fidelity contains overlaps of the motional states attached to different spin components, each of the form $e^{-|\gamma|^2(\bar n + \frac12)}$. For small $|\gamma|^2$, $1 - e^{-x} \approx x$, so the loss is proportional to $|\gamma|^2(\bar n + \frac12)$: hotter motion makes the same open loop more harmful. When all loops close, every $\gamma = 0$, the overlaps are 1, and $\bar n$ drops out.
:::
:::

::: exercise 7 · Challenge
Why do long ion chains become hard to use, and how does the QCCD architecture avoid this? Name two new costs it introduces.

::: solution
A chain of $N$ ions has $N$ modes in each direction, whose frequencies crowd together as $N$ grows, so a gate tuned to one mode also excites others, and the coupling to each ion weakens, making gates slower. QCCD keeps chains small by shuttling ions between zones. New costs: shuttling, splitting and merging chains take time, often longer than the gates; and transport heats the motion, so ions must be re-cooled, usually by a second species, adding complexity.
:::
:::
