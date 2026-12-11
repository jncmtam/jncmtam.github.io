---
id: C08
title: Teleportation and superdense coding
slug: teleportation-and-superdense-coding
headline: ["Two bits move a qubit.", "One qubit moves two bits."]
dek: "In 2017 a team in China teleported the states of photons from a ground station in Tibet to a satellite up to 1,400 km away. The protocol behind it was written down in 1993 and fits in five gates: a shared Bell pair and two ordinary bits carry an unknown qubit from one place to another. Run backwards, the same ingredients let one qubit carry two bits. This lesson derives both, and shows why neither breaks the speed of light or the no-cloning theorem."
keywords: ["teleportation", "quantum teleportation", "superdense coding", "dense coding", "Bell measurement", "classical communication", "Pauli correction", "fidelity", "classical limit", "Holevo bound", "entanglement swapping", "gate teleportation", "Micius"]
level: L1
minutes: 50
date: 2026-12-08
before: "Lesson 1.6 for the four Bell states and the Bell measurement, Lesson 1.7 for no-cloning and fidelity, and Lesson 1.3 for measurement."
prereqs: [C06, C03]
objectives:
  - Derive the teleportation protocol by rewriting three qubits in the Bell basis, and give Bob's correction for each of Alice's results
  - Explain why teleportation needs two classical bits, sends nothing faster than light, and destroys the original
  - Explain the classical limit of 2/3 on average fidelity, and why experiments are judged against it
  - Run superdense coding, and say why one qubit alone can carry only one bit
posts: [gpu-in-the-loop]
reading:
  - ref: bennett-1993
    where: "The paper, four pages"
    why: "The original protocol, with the Bell-basis rewriting this lesson uses and a discussion of why it cannot beat light."
  - ref: bennett-wiesner-1992
    where: "The paper"
    why: "Superdense coding, published a year before teleportation."
  - ref: bouwmeester-1997
    where: "The paper"
    why: "The first teleportation of a photon's polarisation, with the optics needed to identify a Bell state."
  - ref: ren-2017
    where: "The paper and its methods section"
    why: "Teleportation from the ground to the Micius satellite, judged against the classical limit of 2/3."
  - ref: watrous-basics
    where: "Lesson 4, Entanglement in action"
    why: "Teleportation and superdense coding worked through with clean notation, followed by the CHSH game of Lesson 1.9."
quiz:
  - q: "What does teleporting one qubit use up?"
    options: ["Nothing; it is free once set up", "Two Bell pairs and one classical bit", "One Bell pair and two classical bits", "One classical bit and no entanglement"]
    answer: 2
    why: "Alice and Bob must share one Bell pair in advance, and Alice must send Bob the two bits from her measurement."
  - q: "Alice reads 01: her qubit 1 gave 0 and qubit 2 gave 1. What must Bob do?"
    options: ["Nothing", "Apply Z", "Apply X", "Apply X, then Z"]
    answer: 2
    why: "Bob applies X if the second bit is 1 and Z if the first bit is 1. Here only the second is 1."
  - q: "Before Alice's bits arrive, what can Bob learn from his qubit about the state being teleported?"
    options: ["Its height, but not its phase", "Nothing: his qubit alone is a fair coin along every axis", "Everything, if he measures carefully", "Its phase, but not its height"]
    answer: 1
    why: "Without the bits, Bob's qubit is an even mixture of four turned versions of the state, whose arrows average to zero. No measurement on it reveals anything."
  - q: "In superdense coding, how many classical bits does Alice send to Bob per qubit she physically sends?"
    options: ["One", "Two", "Four", "Half a bit"]
    answer: 1
    why: "Alice turns the shared Bell pair into one of four Bell states by acting on her half, sends her half, and Bob's Bell measurement reads two bits. The shared pair, set up in advance, supplies the second bit."
  - q: "Why does teleportation not contradict the no-cloning theorem?"
    options: ["Because Bob's copy is only approximate", "Because the classical bits carry the copy", "Because the theorem does not apply to photons", "Because Alice's original is measured, so the state is never in two places"]
    answer: 3
    why: "Alice's measurement leaves her qubits in $\\ket{0}$ or $\\ket{1}$. When Bob's qubit takes on the state, Alice's no longer has it."
---

In 2017 a team from the University of Science and Technology of China, led by Jian-Wei Pan, sent photons up from a ground station at Ngari in Tibet to the satellite Micius, which had been launched the year before into an orbit about 500 km high. For each photon they prepared a polarisation on the ground and made it appear on a photon in orbit, at distances of up to about 1,400 km. Over six test states, the state that arrived matched the state that was sent with an average fidelity of 0.80. Any method that sends only ordinary information, with no entanglement, can reach at most 2/3.
{: .lead-in }

Nothing moved from the ground to the satellite except entangled photons shared beforehand and an ordinary radio message. The recipe was written down in 1993 by Charles Bennett, Gilles Brassard, Claude Crépeau, Richard Jozsa, Asher Peres and William Wootters, the last two of whom had helped settle the no-cloning question of Lesson 1.7. They called it teleportation. It uses one Bell pair, five gates and two bits, and it is the subject of this lesson, along with its mirror image.

## What teleportation does, and what it needs

Alice holds a qubit in a state $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$ that she does not know. She wants Bob, somewhere else, to have a qubit in that state. She cannot measure it to find $\alpha$ and $\beta$, since one copy gives one bit, Lesson 1.3. She cannot copy it, Lesson 1.7. And she may not be able to send the qubit itself, because qubits are fragile over long distances.

What she can do is use a Bell pair she shares with Bob, prepared in advance:

::: result Teleportation
One shared Bell pair plus two classical bits sent from Alice to Bob move one unknown qubit from Alice to Bob. Alice's original is destroyed in the process.
:::

Both resources are needed. Without the Bell pair, two bits cannot describe a state with two continuous angles. Without the bits, Bob's half of the pair carries no information at all, as Lesson 1.6 showed.

## The protocol, written out

Label Alice's unknown qubit as qubit 1, her half of the Bell pair as qubit 2 and Bob's half as qubit 3. The pair is $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$, so the three qubits start in

$$ \ket{\psi}\ket{\Phi^+} = \frac{1}{\sqrt2}\Big[\alpha\ket{0}\left(\ket{00} + \ket{11}\right) + \beta\ket{1}\left(\ket{00} + \ket{11}\right)\Big]. $$

Alice now runs the reverse of the Bell circuit on her two qubits: a CNOT from qubit 1 to qubit 2, then H on qubit 1. The CNOT flips qubit 2 in the terms where qubit 1 is 1:

$$ \frac{1}{\sqrt2}\Big[\alpha\ket{0}\left(\ket{00} + \ket{11}\right) + \beta\ket{1}\left(\ket{10} + \ket{01}\right)\Big]. $$

The H turns $\ket{0}$ into $\frac{1}{\sqrt2}(\ket{0} + \ket{1})$ and $\ket{1}$ into $\frac{1}{\sqrt2}(\ket{0} - \ket{1})$ on qubit 1:

$$ \frac12\Big[\alpha\left(\ket{0} + \ket{1}\right)\left(\ket{00} + \ket{11}\right) + \beta\left(\ket{0} - \ket{1}\right)\left(\ket{10} + \ket{01}\right)\Big]. $$

Multiply out and group the eight terms by the values of Alice's two qubits:

$$ \frac12\Big[\ket{00}\left(\alpha\ket{0} + \beta\ket{1}\right) + \ket{01}\left(\alpha\ket{1} + \beta\ket{0}\right) + \ket{10}\left(\alpha\ket{0} - \beta\ket{1}\right) + \ket{11}\left(\alpha\ket{1} - \beta\ket{0}\right)\Big]. $$

This line is the whole protocol. In every one of the four branches, Bob's qubit already holds $\alpha$ and $\beta$, turned by a Pauli gate: $\ket{\psi}$ itself, $X\ket{\psi}$, $Z\ket{\psi}$ or $XZ\ket{\psi}$. Nothing has happened at Bob's end; the rewriting only made visible what the shared pair already implied.

Alice measures qubits 1 and 2 and gets one of the four strings, each with probability $\frac14$. That leaves Bob's qubit in the matching branch. Alice sends Bob her two bits, $m_1m_2$. Bob applies X if $m_2 = 1$, then Z if $m_1 = 1$:

<div class="table-wrap" markdown="1">

| Alice reads | Bob's qubit | Bob applies | Result |
|---|---|---|---|
| 00 | $\alpha\ket{0} + \beta\ket{1}$ | nothing | $\ket{\psi}$ |
| 01 | $\alpha\ket{1} + \beta\ket{0}$ | X | $\ket{\psi}$ |
| 10 | $\alpha\ket{0} - \beta\ket{1}$ | Z | $\ket{\psi}$ |
| 11 | $\alpha\ket{1} - \beta\ket{0}$ | X, then Z | $\ket{\psi}$ |

</div>

Bob now holds $\ket{\psi}$, exactly, whatever it was. Alice holds two qubits in $\ket{m_1}\ket{m_2}$, with no trace of $\alpha$ or $\beta$.

<figure class="wg-fig">
<div class="wg" data-widget="teleport"><p class="wg-alt">Interactive teleportation in five steps. A circuit diagram on three wires, Alice's qubits 1 and 2 and Bob's qubit 3, lights up step by step: a Bell pair is made on qubits 2 and 3, Alice applies a CNOT and an H, measures her two qubits, and sends two bits that control an X and a Z on Bob's qubit. Two Bloch spheres show Alice's qubit 1 and Bob's qubit 3 on their own, with the original state drawn faintly; an arrow shorter than full length means the qubit has no state of its own. A panel lists the four branches with Bob's state in each. Controls choose the state to teleport, step through the protocol, switch Bob's correction off, and run the protocol 1,000 times to count Alice's results and average Bob's fidelity.</p></div>
<figcaption><b>Try it.</b> Press <i>Next step</i> five times and watch Bob's arrow: it has length 0 until Alice measures, then jumps to a turned version of the state, then to the original. Read the four branches after step 3. Then press <i>Teleport 1,000 times</i>, untick the correction and run it again.</figcaption>
</figure>

## Why nothing travels faster than light

Alice's measurement leaves Bob's qubit in one of the four branches at once, wherever Bob is. But Bob does not know which. Each branch has probability $\frac14$, so until the bits arrive his qubit is an even mixture of $\ket{\psi}$, $X\ket{\psi}$, $Z\ket{\psi}$ and $XZ\ket{\psi}$. On the Bloch sphere, if $\ket{\psi}$ has the arrow $(x, y, z)$, these four have the arrows $(x, y, z)$, $(x, -y, -z)$, $(-x, -y, z)$ and $(-x, y, -z)$. They average to zero. Bob's qubit is at the centre of the ball, a fair coin along every axis, and nothing he does with it reveals anything about $\ket{\psi}$. The state arrives only when the bits do, and bits travel no faster than light.

The bits themselves carry no information about $\ket{\psi}$ either. Each of the four strings has probability $\frac14$ for every state. An eavesdropper who reads them learns nothing. All of the information about $\alpha$ and $\beta$ goes through the entanglement, and none of it can be read until the bits say how to undo the turn.

And no copy is made. Alice's qubit 1 is measured in the process, so the state exists at Bob's end only after it has been erased at Alice's. That is what the no-cloning theorem requires, and what the name "teleportation" suggests: the original disappears from one place and appears in another. What moves is the state, not the particle. Bob's photon or ion was there all along.

## The number to beat: two thirds

Suppose Alice and Bob share no entanglement. The best Alice can do is measure her qubit and tell Bob the result, and Bob prepares a state to match. Lesson 1.7 computed how well this works: measuring along an axis and preparing the answer gives copies of average fidelity $\frac23$ over all possible states. With more cleverness, such as choosing the axis at random, the average still cannot exceed $\frac23$; Serge Massar and Sandu Popescu proved in 1995 that this is the best any measure-and-send method can do with one copy.

So $\frac23$ is the line that separates teleportation from a phone call. An experiment that reports an average fidelity above it has done something no classical channel can do. The Micius result, $0.80 \pm 0.01$, clears it by thirteen standard errors. The first teleportation, by Dik Bouwmeester, Jian-Wei Pan and colleagues in Anton Zeilinger's group at Innsbruck in 1997, moved the polarisation of photons across a laboratory table. Their optics could recognise only one of the four Bell states, so they teleported successfully in a quarter of the runs and knew from their detectors which runs those were.

## Superdense coding: the same parts, reversed

Teleportation spends two bits and one Bell pair to send one qubit. Charles Bennett and Stephen Wiesner had shown a year earlier, in 1992, that the trade also runs the other way: one Bell pair and one qubit sent can carry two bits.

Alice and Bob share $\ket{\Phi^+}$ as before. Alice wants to send two bits $b_1b_2$. She acts on her half only: X if $b_2 = 1$, then Z if $b_1 = 1$. The four choices turn the pair into the four Bell states:

$$ \ket{\Phi^+} \xrightarrow{\;I\;} \ket{\Phi^+}, \qquad \xrightarrow{\;X\;} \ket{\Psi^+}, \qquad \xrightarrow{\;Z\;} \ket{\Phi^-}, \qquad \xrightarrow{\;ZX\;} \ket{\Psi^-}. $$

She sends her qubit to Bob. Bob now holds both halves and makes a Bell measurement, the reverse circuit of Lesson 1.6: a CNOT and an H, then reading both qubits. The four Bell states are perpendicular, so he reads $b_1b_2$ with certainty.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="H:1 CX:1>2 Z:1 X:1 CX:1>2 H:1" data-title="Superdense coding" data-presets="Send 00=H:1 CX:1>2 CX:1>2 H:1;Send 01=H:1 CX:1>2 X:1 CX:1>2 H:1;Send 10=H:1 CX:1>2 Z:1 CX:1>2 H:1;Send 11=H:1 CX:1>2 X:1 Z:1 CX:1>2 H:1"><p class="wg-alt">Interactive circuit composer for two qubits, set up for superdense coding. Qubit 1 is Alice's half of a Bell pair and qubit 2 is Bob's. The first two columns make the pair; then Alice applies X, Z, both or neither to her qubit; the last two columns are Bob's Bell measurement, a CNOT and an H. Bars show the amplitudes after any column, and a button measures 100 times. Presets load the circuit for each of the four two-bit messages.</p></div>
<figcaption><b>Try it.</b> Load each of <i>Send 00</i> to <i>Send 11</i> and measure 100 times: Bob reads the message every time. Step to the column just after Alice's gates and check that the state is a Bell state. The loaded circuit has Alice's two gates in the other order: what does Bob read, and why does the order not matter?</figcaption>
</figure>

One qubit on its own cannot do this. Alexander Holevo proved in 1973 that a qubit sent with nothing shared in advance can carry at most one bit of information, however it is prepared and measured. The second bit in superdense coding was paid for in advance, by the Bell pair. Teleportation and superdense coding are two exchange rates between the same three resources:

$$ \text{1 Bell pair} + \text{2 bits} \;\ge\; \text{1 qubit}, \qquad \text{1 Bell pair} + \text{1 qubit} \;\ge\; \text{2 bits}. $$

Klaus Mattle, Harald Weinfurter, Paul Kwiat and Anton Zeilinger demonstrated dense coding with photons at Innsbruck in 1996. As with teleportation a year later, their optics could not separate all four Bell states, so each photon carried one of three messages rather than four.

::: pitfall "Teleportation moves the particle"
Bob's particle was with Bob from the start, as half of the Bell pair. What moves is the state: the amplitudes $\alpha$ and $\beta$. Nothing material crosses the distance except the classical message.
:::

::: pitfall "Alice's two bits describe the state"
Each of the four results has probability $\frac14$ for every state, so the bits are pure noise to anyone without Bob's qubit. They say which turn to undo, nothing about $\alpha$ or $\beta$.
:::

::: pitfall "Teleportation is instantaneous"
Bob's qubit changes when Alice measures, but into an even mixture that he cannot use. The state is usable only after the bits arrive.
:::

::: lab Where this shows up
Teleportation is a working tool inside quantum computers. A circuit can teleport a qubit from one end of a chip to the other, or between two modules, instead of moving it with long chains of SWAPs. Error-corrected machines use a version called **gate teleportation** to perform their hardest gates: a specially prepared state, a "magic state", is consumed in a teleportation-like circuit, and the measured bits decide a correction that has to be applied before the computation can continue. The lab's report [GPU in the Loop](/posts/gpu-in-the-loop/) describes seven such corrections, each decided in real time by a GPU; Lesson 1.11 looks at what that decision involves.

Over long distances, teleporting half of one Bell pair through another Bell pair entangles two particles that have never met. This **entanglement swapping** is the core of the quantum repeaters of Part 7, which are meant to stretch entanglement across a continent link by link.
:::

## Summary

- Teleportation moves an unknown qubit from Alice to Bob using one shared Bell pair and two classical bits.
- Rewriting $\ket{\psi}\ket{\Phi^+}$ after Alice's CNOT and H gives four branches $\frac12\ket{m_1m_2}\otimes X^{m_2}Z^{m_1}\ket{\psi}$. Alice measures to pick a branch; Bob applies X if $m_2 = 1$, then Z if $m_1 = 1$.
- Before the bits arrive Bob's qubit is at the centre of the Bloch ball, and the bits themselves are uniformly random. Nothing usable travels faster than light, and Alice's original is destroyed, so no copy exists.
- Without entanglement the best average fidelity is $\frac23$. Experiments beat it to prove teleportation; Micius reached 0.80.
- Superdense coding reverses the trade: Alice applies I, X, Z or ZX to her half of a Bell pair and sends it, and Bob's Bell measurement reads two bits. Without the pair, one qubit carries at most one bit.

## Exercises

::: exercise 1 · Warm-up
Teleport $\ket{\psi} = \ket{1}$. Write Bob's qubit in each of the four branches, and check that the corrections give $\ket{1}$.

::: solution
With $\alpha = 0$, $\beta = 1$, the branches are: 00, $\ket{1}$; 01, $\ket{0}$; 10, $-\ket{1}$; 11, $-\ket{0}$. The corrections: nothing; X takes $\ket{0}$ to $\ket{1}$; Z takes $-\ket{1}$ to $\ket{1}$; X takes $-\ket{0}$ to $-\ket{1}$, and Z takes that to $\ket{1}$.
:::
:::

::: exercise 2 · Warm-up
Bob, in the branch 11, applies Z first and then X, the wrong order. Does he still end up with $\ket{\psi}$?

::: solution
In branch 11 Bob has $XZ\ket{\psi}$. The right order gives $ZX\cdot XZ\ket{\psi} = \ket{\psi}$. The wrong order gives $XZ\cdot XZ\ket{\psi}$. Since $ZX = -XZ$, $XZXZ = -XXZZ = -I$, so he has $-\ket{\psi}$: the same physical state, with a global phase. For a lone qubit the order does not matter.
:::
:::

::: exercise 3 · Core
Check the branch for Alice's result 10 directly: start from the line after the H gate in the text, keep only the terms where qubit 1 is 1 and qubit 2 is 0, and find Bob's state.

::: solution
In $\frac12\big[\alpha(\ket{0} + \ket{1})(\ket{00} + \ket{11}) + \beta(\ket{0} - \ket{1})(\ket{10} + \ket{01})\big]$, the terms with qubit 1 equal to 1 are $\frac12\big[\alpha\ket{1}(\ket{00} + \ket{11}) - \beta\ket{1}(\ket{10} + \ket{01})\big]$. Of these, the ones with qubit 2 equal to 0 are $\frac12\big[\alpha\ket{1}\ket{0}\ket{0} - \beta\ket{1}\ket{0}\ket{1}\big] = \frac12\ket{10}(\alpha\ket{0} - \beta\ket{1})$. Bob holds $Z\ket{\psi}$.
:::
:::

::: exercise 4 · Core
In superdense coding Alice wants to send 11. Follow $\ket{\Phi^+}$ through X and then Z on qubit 1, then through Bob's CNOT and H, and confirm that he reads 11.

::: solution
X on qubit 1 gives $\frac{1}{\sqrt2}(\ket{10} + \ket{01})$. Z on qubit 1 gives $\frac{1}{\sqrt2}(-\ket{10} + \ket{01})$. The CNOT flips qubit 2 where qubit 1 is 1: $\frac{1}{\sqrt2}(-\ket{11} + \ket{01}) = \frac{1}{\sqrt2}(\ket{0} - \ket{1})\ket{1} = \ket{-}\ket{1}$. H on qubit 1 gives $\ket{1}\ket{1}$.
:::
:::

::: exercise 5 · Core
Show that the arrows of $\ket{\psi}$, $X\ket{\psi}$, $Z\ket{\psi}$ and $XZ\ket{\psi}$ add up to zero, so that Bob, without the bits, holds a qubit at the centre of the ball.

::: solution
X is a half turn about $x$: it keeps the $x$ component and flips $y$ and $z$, so $(x, y, z) \to (x, -y, -z)$. Z is a half turn about $z$: $(x, y, z) \to (-x, -y, z)$. XZ applies Z then X: $(x, y, z) \to (-x, -y, z) \to (-x, y, -z)$. The four arrows add to $(0, 0, 0)$, and with equal weights their average is the centre.
:::
:::

::: exercise 6 · Challenge
Alice and Bob share no entanglement. Alice measures her qubit along $z$ and sends one bit; Bob prepares $\ket{0}$ or $\ket{1}$ to match. Show that for an input with arrow $(x, y, z)$ the fidelity is $\frac{1 + z^2}{2}$, and that its average over all inputs is $\frac23$. Why does an experiment need to beat this number?

::: solution
Alice gets 0 with probability $\frac{1+z}{2}$, and Bob's $\ket{0}$ then passes a test for the input with probability $\frac{1+z}{2}$. Likewise for 1, with $\frac{1-z}{2}$ twice. The fidelity is $\left(\frac{1+z}{2}\right)^2 + \left(\frac{1-z}{2}\right)^2 = \frac{1 + z^2}{2}$. Over the sphere, $z^2$ averages to $\frac13$, giving $\frac23$. No method without entanglement does better on average, so a measured fidelity above $\frac23$, with error bars, shows that the experiment used entanglement and not just a classical message.
:::
:::

::: exercise 7 · Challenge
Qubits 1 and 2 share a Bell pair, and so do qubits 3 and 4. Alice holds qubits 2 and 3 and teleports qubit 2 to qubit 4, using the pair 3 and 4. What state do qubits 1 and 4 end up in? Use only the fact that teleportation, with the correction, acts on qubit 2's state like a wire from qubit 2 to qubit 4.

::: solution
Teleportation is a fixed sequence of linear operations followed by a correction, and it carries every state of qubit 2 to qubit 4 unchanged. By linearity it does the same for each term of a superposition, including terms entangled with qubit 1. Write the first pair as $\frac{1}{\sqrt2}(\ket{0}_1\ket{0}_2 + \ket{1}_1\ket{1}_2)$: teleporting qubit 2 turns this into $\frac{1}{\sqrt2}(\ket{0}_1\ket{0}_4 + \ket{1}_1\ket{1}_4)$. Qubits 1 and 4, which never interacted, now share a Bell pair. This is entanglement swapping.
:::
:::
