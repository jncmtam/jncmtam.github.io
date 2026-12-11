---
id: C07
title: The no-cloning theorem
slug: the-no-cloning-theorem
headline: ["A faster-than-light phone.", "Undone by one line of algebra."]
dek: "In 1982 a physics journal published a design for sending messages faster than light with entangled photons and a laser amplifier. One of its referees approved it knowing it was wrong. The flaw turned out to be a theorem: no machine can copy an unknown quantum state. This lesson proves it in two lines, measures how close the best copier can get, and shows why the theorem protects quantum cryptography and shapes quantum error correction."
keywords: ["no-cloning theorem", "cloning", "quantum copying", "linearity", "inner product", "FLASH", "superluminal signalling", "universal cloner", "fidelity", "Wootters-Zurek", "Dieks", "Bužek-Hillery", "quantum money"]
level: L1
minutes: 30
date: 2026-12-08
before: "Lesson 1.5 for CNOT, and Lesson 1.6 for Bell pairs and why one end of a pair cannot signal to the other."
prereqs: [C05]
objectives:
  - State the no-cloning theorem and prove it from linearity or from the inner product
  - Explain how a perfect copier would allow faster-than-light signalling with a Bell pair
  - Say which sets of states can be copied, and compute how good the copies of imperfect copiers are
  - Recognise where the theorem matters in cryptography and error correction, and what it leaves allowed
posts: []
reading:
  - ref: peres-2003
    where: "The whole essay, three pages"
    why: "Asher Peres's own account of refereeing Herbert's paper, and how the theorem and its name came about."
  - ref: wootters-zurek-1982
    where: "The paper, one page"
    why: "The proof by linearity, in the paper whose title, suggested by John Wheeler, named the theorem."
  - ref: dieks-1982
    where: "The paper"
    why: "The independent proof published the same year, framed directly as an answer to the signalling proposal."
  - ref: herbert-1982
    where: "The paper"
    why: "The FLASH proposal itself. Read it after this lesson and find the step that fails."
  - ref: buzek-hillery-1996
    where: "Sections I to III"
    why: "The best universal copier, whose copies each have fidelity 5/6."
quiz:
  - q: "What does the no-cloning theorem forbid?"
    options: ["A single machine that copies every state it might be given", "Copying any quantum state at all", "Preparing two qubits in the same known state", "Copying the result of a measurement"]
    answer: 0
    why: "A machine can copy the states of one basis, and anyone who knows a state can prepare it twice. What is impossible is a machine that copies whatever unknown state arrives."
  - q: "A CNOT from an input $\\alpha\\ket{0} + \\beta\\ket{1}$ onto a blank $\\ket{0}$ produces what?"
    options: ["Two copies of the input", "$\\alpha\\ket{00} + \\beta\\ket{11}$", "$\\ket{0}\\ket{0}$", "Two qubits in $\\ket{+}$"]
    answer: 1
    why: "The CNOT copies each basis term, which by linearity gives $\\alpha\\ket{00} + \\beta\\ket{11}$. Two copies would be $(\\alpha\\ket{0} + \\beta\\ket{1})\\otimes(\\alpha\\ket{0} + \\beta\\ket{1})$, which has four terms."
  - q: "Which pair of states can be copied perfectly by one machine?"
    options: ["$\\ket{0}$ and $\\ket{+}$", "$\\ket{0}$ and $\\ket{+i}$", "$\\ket{+}$ and $\\ket{-}$", "Any two states"]
    answer: 2
    why: "A unitary keeps inner products, and cloning squares them, so only states with overlap 0 or 1 can be copied together. $\\ket{+}$ and $\\ket{-}$ are perpendicular."
  - q: "How would a perfect copier let Alice signal to Bob through a Bell pair?"
    options: ["Bob could copy his qubit many times and measure the copies to learn which axis Alice measured along", "It would make the pair's correlations stronger", "It would let Alice copy her qubit and send the copy", "It would not; signalling is impossible anyway"]
    answer: 0
    why: "After Alice measures along $z$, Bob's qubit is $\\ket{0}$ or $\\ket{1}$; after $x$, it is $\\ket{+}$ or $\\ket{-}$. With many copies Bob could tell these cases apart, and so read Alice's choice."
  - q: "The best machine for copying unknown qubits gives copies of fidelity 5/6. What does fidelity mean here?"
    options: ["The fraction of the qubit that was copied", "The length of the original arrow", "The probability that the machine works at all", "The chance that a copy passes a test for the original state"]
    answer: 3
    why: "Fidelity is the chance that the copy gives the answer the original would give with certainty, when measured along the original's own arrow."
---

Early in 1981 the editor of *Foundations of Physics* sent Asher Peres, a physicist at the Technion in Haifa, a manuscript to referee. Its author, Nick Herbert, proposed a way to send messages faster than light and called it FLASH, for First Laser-Amplified Superluminal Hookup. Alice and Bob would share pairs of entangled photons. Alice would measure her photon's polarisation in one of two ways, and Bob would pass his photon through a laser amplifier, which would turn it into many photons with the same polarisation. By measuring the many copies, Bob would learn which way Alice had measured, at once, however far away she was.
{: .lead-in }

Peres was sure the scheme was wrong, since it contradicted relativity. He recommended publication anyway, expecting that the hunt for the error would stir up useful interest, a decision he defended in an essay twenty years later. The other referee, GianCarlo Ghirardi, recommended rejection, and his report contained an argument that settled a special case. The paper appeared in 1982. Within months, William Wootters and Wojciech Zurek, and independently Dennis Dieks, published the general answer. Wootters and Zurek's paper took its title from a suggestion by John Wheeler: "A single quantum cannot be cloned."

The answer is a theorem with a two-line proof. It is one of the strongest constraints in quantum computing, and this lesson shows where it bites and where it does not.

## A perfect copier would be a telephone faster than light

Lesson 1.6 showed why a Bell pair on its own cannot signal. Suppose Alice and Bob share $\ket{\Phi^+}$. If Alice measures along $z$, Bob's qubit is left at $\ket{0}$ or $\ket{1}$; if she measures along $x$, at $\ket{+}$ or $\ket{-}$. With one qubit Bob cannot tell these cases apart: each is an even mixture of two opposite points, and gives him a fair coin along every axis.

Now give Bob a copier. He makes a thousand copies of his qubit and measures them all along $z$. If Alice measured along $z$, his qubit was $\ket{0}$ or $\ket{1}$, and all thousand copies agree. If Alice measured along $x$, his qubit was $\ket{+}$ or $\ket{-}$, and the thousand results look like coin tosses. Bob reads off Alice's choice: one bit, sent instantly. That is FLASH, with the laser amplifier as the copier.

Either the copier is impossible or relativity has a hole. It is the copier.

## No machine copies an unknown state

A copier would take an unknown state $\ket{\psi}$ and a blank qubit in some fixed state, say $\ket{0}$, and turn them into two qubits in $\ket{\psi}$. Allowing it to use any extra equipment, and to be any physical process, the most general form is a unitary acting on the input, the blank and the machine's own parts:

$$ U\,\ket{\psi}\ket{0}\ket{M} = \ket{\psi}\ket{\psi}\ket{M_\psi}, $$

where the machine may end up in a state $\ket{M_\psi}$ that depends on what it copied.

::: result The no-cloning theorem
No such $U$ can work for two states $\ket{\psi}$ and $\ket{\phi}$ unless they are identical or perpendicular. In particular, no machine copies every state of a qubit.
:::

**Proof from the inner product.** Unitaries keep inner products. The inner product of the two inputs is $\langle\phi|\psi\rangle\,\langle 0|0\rangle\,\langle M|M\rangle = \langle\phi|\psi\rangle$. The inner product of the two outputs is $\langle\phi|\psi\rangle^2\,\langle M_\phi|M_\psi\rangle$. Setting them equal and taking sizes,

$$ \abs{\langle\phi|\psi\rangle} = \abs{\langle\phi|\psi\rangle}^2\,\abs{\langle M_\phi|M_\psi\rangle} \le \abs{\langle\phi|\psi\rangle}^2. $$

A number between 0 and 1 that is no bigger than its own square is 0 or 1. So the two states are perpendicular, or the same state up to a phase.

**Proof from linearity.** This is Wootters and Zurek's version. Suppose the machine copies $\ket{0}$ and $\ket{1}$. Then, because every gate is linear, on $\ket{+}$ it must give

$$ \frac{1}{\sqrt2}\left(\ket{0}\ket{0} + \ket{1}\ket{1}\right), $$

the Bell state, leaving aside the machine. Two copies of $\ket{+}$ would be

$$ \ket{+}\ket{+} = \frac12\left(\ket{00} + \ket{01} + \ket{10} + \ket{11}\right). $$

The two are different states. A machine that copies the basis states cannot also copy their superpositions.

The proofs use nothing about physics except that quantum evolution is linear and keeps lengths. That is why the theorem holds for photons, ions, superconducting circuits and anything else that carries a qubit, including Herbert's laser amplifier. The amplifier fails for a physical reason that matches the algebra: a medium that copies photons by stimulated emission also emits photons spontaneously, with random polarisations, and that noise is exactly enough to spoil the copies.

## What copiers can do

The theorem leaves a lot allowed, and the exceptions matter as much as the rule.

**Basis states can be copied.** A CNOT onto a blank $\ket{0}$ copies $\ket{0}$ and $\ket{1}$ perfectly. Any pair of perpendicular states can be copied by turning them into $\ket{0}$ and $\ket{1}$ first. Copying basis states is copying classical bits, and quantum computers do it all the time.

**Known states can be prepared again.** If you know a state, you know the gates that make it, and you can make it as often as you like. The theorem is about unknown states.

**Imperfect copies are possible.** A copier can produce two approximate copies. The widget compares three machines. To score them, test each copy for the original: measure it along the original's own arrow, where the original would answer $+$ with certainty. The chance that the copy passes is its **fidelity**. A copy whose arrow $\vec s$ is shorter or tilted has fidelity

$$ F = \frac{1 + \vec r\cdot\vec s}{2}, $$

by the measurement rule of Lesson 1.3, which holds for arrows inside the ball as well.

<figure class="wg-fig">
<div class="wg" data-widget="clone"><p class="wg-alt">Interactive comparison of copying machines. A large Bloch sphere shows the input state; two small spheres show the two outputs, each as an arrow inside its ball, with the input's arrow drawn faintly for comparison. Buttons choose the machine: a CNOT onto a blank qubit, a measurement along z followed by preparing two qubits in the result, or the best possible universal copier. Sliders set the input. Readouts give each copy's fidelity with the input and the machine's average fidelity over all inputs: two thirds for the first two machines and five sixths for the best one.</p></div>
<figcaption><b>Try it.</b> With the CNOT copier, start from |0⟩, then tilt the input to the equator: the copies shrink to the centre. Switch to <i>Measure, then prepare two</i> and compare the numbers. Then switch to <i>Best possible</i> and sweep the input around: the copies stay two thirds long whatever you do.</figcaption>
</figure>

The CNOT copier turns $\alpha\ket{0} + \beta\ket{1}$ into $\alpha\ket{00} + \beta\ket{11}$. Each output alone keeps the height of the original arrow and loses its turn about $z$, so its arrow is $(0, 0, \cos\theta)$ and its fidelity is $\frac{1 + \cos^2\theta}{2}$: 1 at the poles and $\frac12$ on the equator. Averaged over every possible input, that is $\frac23$. Measuring along $z$ and preparing two qubits in the answer gives exactly the same copies, so the CNOT copier is no better than measuring.

The best universal copier was found by Vladimír Bužek and Mark Hillery in 1996. Its copies point in the right direction with arrows shrunk to $\frac23$ of full length, so every copy of every input has fidelity $\frac{1 + 2/3}{2} = \frac56$. Later work proved that no machine does better. The gap between $\frac56$ and 1 is the theorem expressed as a number.

## Why the theorem is useful

**It protects quantum cryptography.** In the key distribution schemes of Part 7, Alice sends qubits prepared along $z$ or along $x$, and an eavesdropper who intercepts them would like to keep a copy and pass the original on. The theorem says she cannot. Any attempt to learn the states disturbs them, and Alice and Bob can detect the disturbance. Stephen Wiesner's idea of quantum banknotes that cannot be forged, written around 1970 and published in 1983, rests on the same fact.

**It shapes error correction.** Classical computers protect a bit by copying it three times and taking a vote. A qubit cannot be copied, so quantum codes do something subtler. The three-qubit code of Part 4 turns $\alpha\ket{0} + \beta\ket{1}$ into $\alpha\ket{000} + \beta\ket{111}$, which is the CNOT copier's entangled output with one more qubit. It is not three copies, and its protection comes from checking the parity of pairs of qubits without ever reading $\alpha$ or $\beta$.

**It forces teleportation to destroy the original.** Lesson 1.8 moves an unknown state from Alice to Bob. When it is over, Alice's qubit has been measured and no longer holds the state. If both kept it, that would be a copy.

::: pitfall "Quantum information can never be copied"
Basis states can be copied, and so can any set of perpendicular states. Known states can be prepared as often as you like. The theorem forbids one machine that copies every unknown state.
:::

::: pitfall "The CNOT copier fails only because real gates are noisy"
A perfect CNOT gives $\alpha\ket{00} + \beta\ket{11}$, an entangled pair, by linearity. No improvement in hardware changes that.
:::

::: pitfall "Teleportation is a way around the theorem"
Teleportation moves a state. The original is consumed by a measurement before the state appears at the other end, so at no time do two copies exist.
:::

::: lab Where this shows up
Every quantum key distribution system on the market depends on the theorem for its security argument: an eavesdropper cannot keep copies of the qubits she intercepts, so her listening leaves a trace in the error rate that Alice and Bob measure.

In quantum computers the theorem changes how programs are written. A classical program copies variables freely; a quantum program cannot copy an intermediate state to inspect it, to reuse it, or to keep a backup. Debugging is harder for the same reason: printing a qubit's value means measuring it, which destroys what is being debugged. Error correction, Part 4, is the long answer to the question of how to protect information that cannot be backed up.
:::

## Summary

- No machine can take an unknown state $\ket{\psi}$ and a blank qubit and produce $\ket{\psi}\ket{\psi}$ for every $\ket{\psi}$.
- Proof from inner products: cloning would require $\abs{\langle\phi|\psi\rangle} \le \abs{\langle\phi|\psi\rangle}^2$, so the states must be perpendicular or identical. Proof from linearity: a copier of $\ket{0}$ and $\ket{1}$ turns $\ket{+}$ into a Bell state.
- A perfect copier would let one end of a Bell pair signal to the other faster than light, which is what Herbert's FLASH proposal assumed.
- Basis states and known states can be copied. The CNOT copier and measure-and-prepare give copies of average fidelity $\frac23$; the best universal copier gives $\frac56$.
- The theorem underpins quantum cryptography, forces error correction to avoid copying, and forces teleportation to consume the original.

## Exercises

::: exercise 1 · Warm-up
Apply the CNOT copier to $\ket{+}$ and a blank $\ket{0}$. What is the chance that the output, measured with a test for $\ket{+}\ket{+}$, passes? Use $\abs{\langle ++|\Phi^+\rangle}^2$.

::: solution
The output is $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$. With $\ket{++} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$, $\langle ++|\Phi^+\rangle = \frac{1}{2\sqrt2}(1 + 1) = \frac{1}{\sqrt2}$, and the chance is $\frac12$.
:::
:::

::: exercise 2 · Warm-up
Which of these sets can be copied perfectly by one machine? (a) $\{\ket{0}, \ket{1}\}$; (b) $\{\ket{+i}, \ket{-i}\}$; (c) $\{\ket{0}, \ket{+}\}$; (d) $\{\ket{1}, -\ket{1}\}$.

::: solution
(a) Yes, perpendicular. (b) Yes, perpendicular. (c) No: $\abs{\langle 0|+\rangle} = \frac{1}{\sqrt2}$, neither 0 nor 1. (d) Yes: these are the same physical state, overlap of size 1, and a copier of $\ket{1}$ copies it.
:::
:::

::: exercise 3 · Core
Build a circuit that copies $\ket{+}$ and $\ket{-}$ perfectly onto a blank $\ket{0}$. Check it on both inputs.

::: solution
Turn the X basis into the Z basis, copy, and turn both qubits back: H on the input, CNOT from the input to the blank, then H on both. For $\ket{+}\ket{0}$: H gives $\ket{0}\ket{0}$, the CNOT leaves $\ket{00}$, and the H gates give $\ket{+}\ket{+}$. For $\ket{-}\ket{0}$: H gives $\ket{1}\ket{0}$, the CNOT gives $\ket{11}$, and the H gates give $\ket{-}\ket{-}$.
:::
:::

::: exercise 4 · Core
Show that each output of the CNOT copier, for input $\cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$, has the arrow $(0, 0, \cos\theta)$, and that its fidelity with the input is $\frac{1 + \cos^2\theta}{2}$.

::: solution
The output is $\cos\frac{\theta}{2}\ket{00} + e^{i\varphi}\sin\frac{\theta}{2}\ket{11}$. For either qubit, $\langle Z\rangle = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2} = \cos\theta$. Measuring either qubit along $x$ or $y$ gives a fair coin, because the other qubit's value records which term each run came from and the two terms cannot interfere; so $\langle X\rangle = \langle Y\rangle = 0$. The arrow is $(0, 0, \cos\theta)$. The input's arrow has $z$ component $\cos\theta$, so $\vec r\cdot\vec s = \cos^2\theta$ and $F = \frac{1 + \cos^2\theta}{2}$.
:::
:::

::: exercise 5 · Core
Averaged over inputs spread evenly over the sphere, $\cos^2\theta$ averages to $\frac13$. Use this to find the average fidelity of the CNOT copier. Why does the best copier give the same fidelity, $\frac56$, for every input?

::: solution
The average is $\frac{1 + 1/3}{2} = \frac23$. The best copier treats every direction alike: it shrinks every arrow by the same factor $\frac23$ and keeps its direction, so $\vec r\cdot\vec s = \frac23$ for every input and $F = \frac{1 + 2/3}{2} = \frac56$ always.
:::
:::

::: exercise 6 · Challenge
In FLASH with a perfect copier, Bob makes $N$ copies and measures them all along $z$. He decides "Alice measured along $z$" if all $N$ results agree, and "along $x$" otherwise. If Alice in fact measured along $x$, how likely is Bob to be wrong? How many copies make the error smaller than one in a million?

::: solution
If Alice measured along $x$, Bob's copies are all $\ket{+}$ or all $\ket{-}$, and each gives a fair coin along $z$. All $N$ results agree with probability $2\cdot 2^{-N} = 2^{1-N}$. For this to be below $10^{-6}$ needs $N - 1 \ge 20$, so 21 copies. If Alice measured along $z$, Bob is never wrong. So a perfect copier would make FLASH almost error-free, which is why the copier must be impossible.
:::
:::

::: exercise 7 · Challenge
A copier could be allowed to fail sometimes, as long as it announces when it has failed. Use the inner-product argument to show that even such a machine, if it copies both $\ket{0}$ and $\ket{+}$ perfectly whenever it succeeds, must fail with positive probability.

::: solution
Write the machine as $U\ket{\psi}\ket{0}\ket{M} = \sqrt{p}\,\ket{\psi}\ket{\psi}\ket{M_s} + \sqrt{1-p}\,\ket{F_\psi}$, where $\ket{M_s}$ marks success and $\ket{F_\psi}$ is a failure state perpendicular to every success state. Taking inner products for $\ket{\psi} = \ket{0}$ and $\ket{\phi} = \ket{+}$: the inputs give $\langle +|0\rangle = \frac{1}{\sqrt2}$; the outputs give $p\,\langle +|0\rangle^2 + (1-p)\langle F_+|F_0\rangle$, whose size is at most $\frac{p}{2} + (1 - p)$. So $\frac{1}{\sqrt2} \le 1 - \frac{p}{2}$, which gives $p \le 2 - \sqrt2 \approx 0.59$. The machine fails at least 41% of the time. Such probabilistic copiers exist, and for two states this bound can be reached exactly.
:::
:::
