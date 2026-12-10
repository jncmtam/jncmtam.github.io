---
id: I04
title: Noise and decoherence
slug: noise-and-decoherence
headline: ["Two numbers on every qubit's spec sheet,", "and what they really measure."]
dek: "Every qubit platform quotes two times, T1 and T2. The first says how long an excited qubit keeps its energy, the second how long a superposition keeps its phase. This lesson derives both from the channels of Lesson 3.3, shows why T2 can never exceed twice T1, and explains the difference between the phase spread that an echo can undo and the decoherence that it cannot. It ends with the simple noise models that turn T1 and T2 into error rates for circuits."
keywords: ["decoherence", "T1", "T2", "T2 star", "energy relaxation", "dephasing", "Bloch equations", "Lindblad master equation", "Ramsey experiment", "spin echo", "Hahn echo", "dynamical decoupling", "Pauli twirling", "coherence time"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 3.3 for amplitude damping and phase flip channels, and Lesson 3.2 for how an environment's records erase coherence."
prereqs: [I03]
objectives:
  - Define T1 and T2 through the evolution of a qubit's Bloch vector, and show that T2 ≤ 2T1
  - Describe the experiments that measure T1, T2* and T2, and what each one is sensitive to
  - Explain why a spin echo removes dephasing from a static spread of frequencies but not true decoherence
  - Turn T1 and T2 into the probabilities of a Pauli noise model for an idle qubit
posts: []
reading:
  - ref: krantz-2019
    where: "The sections on noise, decoherence and their characterisation"
    why: "A practical guide to T1, T2, Ramsey and echo experiments on superconducting qubits."
  - ref: nielsen-chuang
    where: "Sections 8.3.5 and 8.3.6, amplitude damping and phase damping, and Section 8.4.1, master equations"
    why: "The channel view of relaxation and dephasing, and the master equation behind them."
  - ref: hahn-1950
    where: "The introduction and the description of the echo"
    why: "The original spin echo, seen in nuclear spins in liquids."
  - ref: schlosshauer-2019
    where: "The sections on the decoherence mechanism and its time scales"
    why: "A modern review of decoherence, from foundations to qubits."
quiz:
  - q: "What does $T_1$ measure?"
    options: ["How long a superposition keeps its phase", "The time for an excited qubit to relax to the ground state", "The gate time", "The readout time"]
    answer: 1
    why: "$T_1$ is the time constant of the population returning from $|1\\rangle$ to $|0\\rangle$, the amplitude damping of Lesson 3.3 in continuous time."
  - q: "Which inequality always holds?"
    options: ["$T_1 \\leq T_2$", "$T_2 \\leq T_1/2$", "$T_2 \\leq 2T_1$", "$T_1 = T_2$"]
    answer: 2
    why: "Energy relaxation alone shrinks the coherence at rate $1/(2T_1)$, and any extra dephasing adds to it: $1/T_2 = 1/(2T_1) + 1/T_\\varphi$."
  - q: "A Hahn echo removes"
    options: ["Dephasing caused by frequencies that are spread out but constant during the experiment", "Energy relaxation", "Measurement errors", "All decoherence"]
    answer: 0
    why: "The π pulse reverses the sign of each spin's accumulated phase, so static offsets cancel at the echo. Fluctuations faster than the experiment and $T_1$ decay remain."
  - q: "A qubit has $T_1 = 100\\,\\mu$s and no other dephasing. What is $T_2$?"
    options: ["50 μs", "100 μs", "200 μs", "Infinite"]
    answer: 2
    why: "With $1/T_\\varphi = 0$, $1/T_2 = 1/(2T_1)$, so $T_2 = 200\\,\\mu$s, the upper limit."
  - q: "In a Ramsey experiment with a small detuning, the measured probability oscillates. What sets the decay of the oscillation?"
    options: ["$T_1$ only", "$T_2^*$, which includes slow frequency fluctuations", "The gate error", "Nothing; it does not decay"]
    answer: 1
    why: "Ramsey measures free precession, which is sensitive to every frequency offset, including slow drifts between shots. Its decay time is $T_2^*$, usually shorter than the echo $T_2$."
---

In 1950 Erwin Hahn, working on nuclear magnetic resonance at the University of Illinois, reported something strange. He applied two short radio-frequency pulses to a sample of nuclear spins. After the first pulse the spins gave a signal that died away quickly. After the second, at a time equal to the gap between the pulses, a new signal appeared out of nothing. He called it a spin echo.
{: .lead-in }

The echo showed that the quick decay had not destroyed anything. The spins had kept their phases; they had only drifted apart, because each felt a slightly different magnetic field, and the second pulse reversed the drift. A real loss of coherence would not come back. Seventy years later, quantum computing platforms use Hahn's trick routinely, and the distinction it revealed, between phases that are spread out and phases that are lost, sits at the centre of how qubits are characterised.

## Two decay times

Four years before Hahn, Felix Bloch had described the motion of nuclear spins with two time constants, and the same two describe a qubit. Write the Bloch vector as $(x, y, z)$, with $|0\rangle$ the ground state at $z = 1$.

::: definition T1 and T2
In the frame rotating with the qubit's frequency, a qubit left alone evolves as
$$z(t) = 1 - \big(1 - z(0)\big)e^{-t/T_1}, \qquad x(t) + iy(t) = \big(x(0) + iy(0)\big)\,e^{i2\pi\Delta t}\,e^{-t/T_2},$$
where $\Delta$ is the detuning between the qubit and the reference frame. $T_1$ is the **energy relaxation time**; $T_2$ is the **coherence time**.
:::

$T_1$ is amplitude damping (Lesson 3.3) running continuously, with $\gamma(t) = 1 - e^{-t/T_1}$. Amplitude damping also shrinks the coherences, by $\sqrt{1-\gamma} = e^{-t/(2T_1)}$. Any additional process that randomises the phase without exchanging energy, called **pure dephasing** with time $T_\varphi$, adds to the rate:

::: result Relaxation bounds coherence
$$\frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\varphi}, \qquad\text{so}\qquad T_2 \leq 2T_1 .$$
:::

The equality $T_2 = 2T_1$ is the **$T_1$ limit**: a qubit whose only noise is energy loss. Well-isolated qubits approach it.

These equations come from a master equation of the form found by Göran Lindblad and, independently, by Vittorio Gorini, Andrzej Kossakowski and George Sudarshan in 1976,
$$\frac{d\rho}{dt} = -i[H, \rho] + \sum_k\Big(L_k\rho L_k^\dagger - \tfrac12\{L_k^\dagger L_k, \rho\}\Big),$$
with $L_1 = \frac{1}{\sqrt{T_1}}|0\rangle\langle1|$ for relaxation and $L_2 = \frac{1}{\sqrt{2T_\varphi}}Z$ for dephasing (Exercise 7). It is the most general form of memoryless evolution that is a channel at every time.

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="decay"><p class="wg-alt">Interactive simulation of a qubit relaxing and dephasing. A Bloch sphere shows the state's arrow and its trail as time runs. Buttons choose the starting state, |+⟩ to see dephasing or |1⟩ to see relaxation. Sliders set T1 and T2 on logarithmic scales, with T2 held at or below 2T1, the detuning, a spread of detunings across an ensemble of spins, and the time, with a Play button. A checkbox adds a spin echo, a π pulse about x halfway through. A chart below plots ⟨X⟩ in green and −⟨Z⟩ in white against time, with a dashed envelope e^(−t/T2). Readouts give the coherence and the excited population.</p></div>
<figcaption><b>Try it.</b> Press Play from |+⟩: the arrow spirals inward and drifts towards |0⟩, and ⟨X⟩ oscillates inside the dashed envelope. Add a spread of detunings of 0.01: the oscillation dies long before the envelope. Tick the echo and play again: the signal comes back at the end, up to the envelope and no further. Start from |1⟩ to watch the population decay with T1.</figcaption>
</figure>

## Measuring the times

Three standard experiments, each a short circuit repeated for a range of waiting times $t$:

- **$T_1$, inversion recovery.** Prepare $|1\rangle$ with an $X$ gate, wait $t$, measure. The probability of 1 falls as $e^{-t/T_1}$.
- **$T_2^*$, Ramsey.** Apply a $\frac\pi2$ rotation to make $|+\rangle$, wait $t$, apply another $\frac\pi2$ rotation, measure. With a small deliberate detuning the probability oscillates, and the oscillation decays.
- **$T_2$, Hahn echo.** As Ramsey, with a $\pi$ pulse at $t/2$.

The Ramsey decay time is written $T_2^*$ because it includes something the echo removes. Over the many repetitions of an experiment, the qubit's frequency is not perfectly constant: it drifts slightly from shot to shot, or differs between spins in an ensemble. Averaging precession at slightly different frequencies makes the signal decay even if no single run loses coherence. The $\pi$ pulse halfway through reverses the sign of each run's accumulated phase, so a frequency offset that is constant during one run cancels at the end.

::: result Echo
A frequency offset $\delta$ that is constant during a run gives phase $2\pi\delta\frac t2$ before the $\pi$ pulse and $-2\pi\delta\frac t2$ after it: zero at the echo. Static spreads are removed, and the echo signal decays with $T_2$. Noise that changes during the run, and $T_1$, are not removed.
:::

So $T_2^* \leq T_2 \leq 2T_1$. Longer sequences of $\pi$ pulses, called **dynamical decoupling**, filter out noise that changes more slowly than the pulse spacing and extend coherence further, at the cost of more pulses.

::: pitfall "Decoherence is the qubit losing energy"
Energy loss is one cause, the $T_1$ part. A qubit can lose its phase without exchanging any energy, through fluctuations of its frequency or through an environment that records whether it is 0 or 1 (Lesson 3.2). Many qubits are limited by this pure dephasing, so quoting $T_1$ alone overstates how long they keep a superposition.
:::

## From times to error rates

Circuits need error probabilities per gate, not decay times. The standard approximation replaces the combined relaxation and dephasing during an idle period $t$ by the **Pauli channel** with the same average effect, obtained by averaging over random Pauli frames (Pauli twirling):
$$p_X = p_Y = \frac{1 - e^{-t/T_1}}{4}, \qquad p_Z = \frac{1 - e^{-t/T_2}}{2} - \frac{1 - e^{-t/T_1}}{4}.$$
For $t \ll T_1, T_2$ the total error is about $\frac{t}{2T_2} + \frac{t}{4T_1}$, roughly the gate time divided by the coherence time. A gate of 50 ns on a qubit with $T_1 = T_2 = 100\,\mu$s has an error from decoherence of about $4\times10^{-4}$, and real gates add control errors on top.

::: lab Where this shows up
Coherence times have grown by orders of magnitude on every platform and remain the first number quoted for a qubit. For superconducting transmons, Alexander Place and colleagues reported in 2020 coherence times exceeding 0.3 milliseconds by building the qubits from tantalum, and materials research continues to push $T_1$ up. Trapped ions and neutral atoms store qubits in states with much longer lifetimes, but their gates are slower (Lessons 5.2 to 5.4). Device reports list $T_1$, $T_2^*$ and $T_2$ (echo) for every qubit, and these numbers can drift over hours, as defects in the materials come into and out of resonance with the qubit.
:::

## Summary

- $T_1$ is the time constant of energy relaxation, amplitude damping in continuous time. $T_2$ is the time constant of the coherences.
- $1/T_2 = 1/(2T_1) + 1/T_\varphi$, so $T_2 \leq 2T_1$, with equality when relaxation is the only noise.
- Inversion recovery measures $T_1$; Ramsey measures $T_2^*$, which includes slow frequency spreads; a Hahn echo cancels static spreads and measures $T_2$.
- The Lindblad master equation, with jump operators for relaxation and dephasing, generates these dynamics.
- A Pauli twirl turns $T_1$ and $T_2$ into error probabilities for an idle qubit, roughly the time divided by the coherence time.

## Exercises

::: exercise 1 · Warm-up
A qubit with $T_1 = 100\,\mu$s is prepared in $|1\rangle$. What is the probability it is still in $|1\rangle$ after $50\,\mu$s, and after $300\,\mu$s?

::: solution
$e^{-0.5} \approx 0.61$ and $e^{-3} \approx 0.05$.
:::
:::

::: exercise 2 · Warm-up
A qubit has $T_1 = 80\,\mu$s and pure dephasing time $T_\varphi = 120\,\mu$s. Find $T_2$. What would $T_2$ be with no pure dephasing?

::: solution
$1/T_2 = 1/160 + 1/120 = 0.00625 + 0.00833 = 0.01458\,\mu\text{s}^{-1}$, so $T_2 \approx 69\,\mu$s. Without pure dephasing, $T_2 = 2T_1 = 160\,\mu$s.
:::
:::

::: exercise 3 · Core
Show from the amplitude-damping channel with $\gamma = 1 - e^{-t/T_1}$ that relaxation alone gives coherence decay $e^{-t/(2T_1)}$.

::: solution
Amplitude damping scales $x$ and $y$ by $\sqrt{1-\gamma} = \sqrt{e^{-t/T_1}} = e^{-t/(2T_1)}$ (Lesson 3.3, Exercise 3). So the coherence time due to relaxation alone is $2T_1$.
:::
:::

::: exercise 4 · Core
In a Ramsey experiment, start in $|0\rangle$, rotate by $\frac\pi2$ about $y$ to reach $|+\rangle$, evolve for time $t$ with detuning $\Delta$ and coherence time $T_2$, rotate by $-\frac\pi2$ about $y$ and measure. Ignoring $T_1$, show that $P(0) = \frac12\big(1 + e^{-t/T_2}\cos(2\pi\Delta t)\big)$.

::: solution
After the first rotation, $\mathbf r = (1, 0, 0)$. After the wait, $\mathbf r = e^{-t/T_2}(\cos2\pi\Delta t, \sin2\pi\Delta t, 0)$. The rotation by $-\frac\pi2$ about $y$ maps $x$ to $z$, so $z = e^{-t/T_2}\cos(2\pi\Delta t)$, and $P(0) = \frac12(1 + z)$.
:::
:::

::: exercise 5 · Core
Using the Pauli-twirl formulas, compute $p_X$, $p_Y$, $p_Z$ for an idle time of $1\,\mu$s on a qubit with $T_1 = 100\,\mu$s and $T_2 = 80\,\mu$s. What is the total error probability?

::: solution
$1 - e^{-0.01} \approx 0.00995$, so $p_X = p_Y \approx 0.00249$. $1 - e^{-0.0125} \approx 0.01242$, so $p_Z \approx 0.00621 - 0.00249 = 0.00372$. Total about $0.0087$, close to the estimate $\frac{1}{160} + \frac{1}{400} \approx 0.0088$.
:::
:::

::: exercise 6 · Challenge
An ensemble of spins has detunings with a Gaussian spread of standard deviation $\sigma$ (in Hz) around $\Delta$, and no other noise. Show that the ensemble's coherence after a Ramsey wait $t$ is $e^{-(2\pi\sigma t)^2/2}$ in magnitude, and that a $\pi$ pulse about $x$ at $\tau$ restores full coherence at $2\tau$.

::: solution
Each spin's coherence is $e^{i2\pi\delta t}$. Averaging over a Gaussian $\delta$ gives the characteristic function $e^{i2\pi\Delta t}e^{-(2\pi\sigma t)^2/2}$. With the $\pi$ pulse about $x$, $y \mapsto -y$, so the phase $\varphi$ becomes $-\varphi$; after a further $\tau$ each spin's phase is $-2\pi\delta\tau + 2\pi\delta\tau = 0$. All spins align along $x$ at $2\tau$, whatever their $\delta$, and the average has magnitude 1.
:::
:::

::: exercise 7 · Challenge
For the Lindblad equation with $L_1 = \frac{1}{\sqrt{T_1}}|0\rangle\langle1|$, $L_2 = \frac{1}{\sqrt{2T_\varphi}}Z$ and $H = 0$, derive $\frac{d\rho_{11}}{dt}$ and $\frac{d\rho_{01}}{dt}$, and recover $1/T_2 = 1/(2T_1) + 1/T_\varphi$.

::: solution
For $L_1$: $L_1\rho L_1^\dagger = \frac{\rho_{11}}{T_1}|0\rangle\langle0|$ and $L_1^\dagger L_1 = \frac{1}{T_1}|1\rangle\langle1|$, so $\frac{d\rho_{11}}{dt} = -\frac{\rho_{11}}{T_1}$ and the anticommutator gives $\frac{d\rho_{01}}{dt} \ni -\frac{1}{2T_1}\rho_{01}$. For $L_2$: $L_2\rho L_2^\dagger - \frac12\{L_2^\dagger L_2, \rho\} = \frac{1}{2T_\varphi}(Z\rho Z - \rho)$, which leaves populations alone and gives $-\frac{1}{T_\varphi}\rho_{01}$. In total $\frac{d\rho_{01}}{dt} = -\big(\frac{1}{2T_1} + \frac{1}{T_\varphi}\big)\rho_{01}$.
:::
:::
