---
id: C06
title: Entanglement and Bell states
slug: entanglement-and-bell-states
headline: ["Two coins, each random.", "Always the same face."]
dek: "In 1935 Einstein, Podolsky and Rosen described two particles whose measurements agree perfectly however far apart they are, and concluded that quantum mechanics must be incomplete. The same year Schrödinger named the property entanglement. This lesson builds the four Bell states from one H and one CNOT, shows what each qubit of a pair looks like on its own, and explains why the perfect agreement cannot carry a message."
keywords: ["entanglement", "Bell states", "Bell basis", "EPR", "Einstein-Podolsky-Rosen", "product state", "correlation", "singlet", "GHZ state", "no-signalling", "Bell measurement", "Schrödinger", "spooky action at a distance", "Micius"]
level: L1
minutes: 45
date: 2026-12-08
before: "Lesson 1.5 for CNOT and reading circuits, and Lesson 1.3 for measurements along any axis and the averages ⟨X⟩, ⟨Y⟩, ⟨Z⟩."
prereqs: [C05]
objectives:
  - Build the four Bell states with H and CNOT, and test whether a two-qubit state is entangled
  - Predict the joint results of measuring both qubits of a Bell state along the same or different axes
  - Explain why each qubit of a Bell pair, taken alone, gives a fair coin toss along every axis
  - Show that no choice made at one end of a Bell pair changes the statistics at the other end
posts: []
reading:
  - ref: epr-1935
    where: "The paper, four pages"
    why: "The original argument that a theory allowing such correlations must be incomplete. Read it for its definition of an element of reality, which Lesson 1.9 puts to the test."
  - ref: schrodinger-1935
    where: "The first two pages"
    why: "Schrödinger's reply, in which he introduces the word entanglement and calls it the defining feature of quantum mechanics."
  - ref: nielsen-chuang
    where: "Section 1.3.6, Example: Bell states; Section 2.6, EPR and the Bell inequality"
    why: "The Bell states as circuit outputs, and the physics behind the EPR argument."
  - ref: watrous-basics
    where: "Lesson 2, Multiple systems"
    why: "Product and entangled states defined with care, with the Bell states and the effect of measuring one part of a pair."
  - ref: yin-2017
    where: "The paper"
    why: "Entangled photon pairs sent from the Micius satellite to two ground stations 1,203 km apart, still agreeing when they arrived."
quiz:
  - q: "H is applied to qubit 1 of $\\ket{00}$, then a CNOT from qubit 1 to qubit 2. What is the result?"
    options: ["$\\ket{+}\\ket{0}$", "$\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{11}\\right)$", "$\\frac{1}{\\sqrt2}\\left(\\ket{01} + \\ket{10}\\right)$", "$\\ket{11}$"]
    answer: 1
    why: "H gives $\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{10})$, and the CNOT flips qubit 2 in the second term."
  - q: "Which of these two-qubit states is entangled?"
    options: ["$\\frac12\\left(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11}\\right)$", "$\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{01}\\right)$", "$\\frac{1}{\\sqrt2}\\left(\\ket{01} - \\ket{10}\\right)$", "$\\ket{10}$"]
    answer: 2
    why: "A state is a product exactly when $c_{00}c_{11} = c_{01}c_{10}$. For the third state the left side is 0 and the right side is $-\\frac12$. The others are $\\ket{+}\\ket{+}$, $\\ket{0}\\ket{+}$ and $\\ket{1}\\ket{0}$."
  - q: "Alice measures her qubit of $\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{11}\\right)$ along $x$ and gets $\\ket{-}$. Bob then measures along $x$. What is his chance of $\\ket{-}$?"
    options: ["$\\frac12$", "1", "0", "It depends on the distance"]
    answer: 1
    why: "The state is also $\\frac{1}{\\sqrt2}\\left(\\ket{++} + \\ket{--}\\right)$. Alice's $\\ket{-}$ leaves Bob's qubit in $\\ket{-}$."
  - q: "Alice and Bob share a Bell pair. Can Alice signal to Bob by choosing whether to measure along $z$ or along $x$?"
    options: ["Yes, if Bob measures along $z$", "Yes, but only at the speed of light", "No: Bob's results are a fair coin toss whatever Alice does", "Only if they share more than one pair"]
    answer: 2
    why: "After either choice Bob's qubit is in one of two opposite states with equal chance, and that mixture gives him a 50:50 result along every axis. The correlation appears only when the two lists of results are compared."
  - q: "Where on the Bloch sphere is one qubit of a Bell pair, taken on its own?"
    options: ["At the north pole", "On the equator", "At the centre of the ball", "It has no position because it is not a qubit"]
    answer: 2
    why: "Its averages $\\langle X\\rangle$, $\\langle Y\\rangle$ and $\\langle Z\\rangle$ are all 0, so its arrow has length 0. Lesson 1.2 mentioned that points inside the ball describe mixtures; the centre is the most uncertain one."
---

In May 1935 the *Physical Review* published a four-page paper by Albert Einstein, Boris Podolsky and Nathan Rosen with a question for its title: can the quantum-mechanical description of physical reality be considered complete? They imagined two particles that interact and then fly apart. Quantum mechanics allows a joint state in which measuring the first particle tells you, with certainty, what the same measurement on the second will give, whichever of two incompatible measurements you choose. Measuring the first particle cannot disturb the second if they are far apart. So, the authors argued, the second particle must have carried both answers all along, and since quantum mechanics has no way to write both down, it must be incomplete.
{: .lead-in }

Erwin Schrödinger answered within months. In a paper received in Cambridge that August he gave the joint states a name, entanglement, and called it "the characteristic trait of quantum mechanics". Einstein never accepted it. In a 1947 letter to Max Born he described the effect as spooky action at a distance. The question he raised stayed philosophical for almost thirty years, until John Bell turned it into a number that an experiment could measure, the subject of Lesson 1.9.

The physics was there from the start. Two qubits are enough for all of it, and two gates make the state. This lesson builds it, measures it, and shows what it can and cannot do.

## One H and one CNOT make a Bell state

Start with two qubits in $\ket{00}$. Apply H to qubit 1 and then a CNOT from qubit 1 to qubit 2:

$$ \ket{00} \;\xrightarrow{\;H\;}\; \frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right) \;\xrightarrow{\;\text{CNOT}\;}\; \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right) = \ket{\Phi^+}. $$

Measure both qubits in the standard basis. The result is 00 or 11, each with probability $\frac12$, and never 01 or 10. Each qubit on its own is a fair coin. The two coins always land the same way.

Nothing in that description is strange yet. A pair of gloves in two boxes behaves the same: open one box, find a left glove, and you know the other is a right glove, however far away it is. The surprise comes when you measure along other axes, a few sections from now.

## Entangled means not a product

Lesson 1.5 wrote the state of two independent qubits as a tensor product, $\ket{a}\otimes\ket{b}$. Entanglement is the failure of that description.

::: definition Entangled state
A state of two qubits is a **product state** if it can be written as $\ket{a}\otimes\ket{b}$ for some one-qubit states $\ket{a}$ and $\ket{b}$. Otherwise it is **entangled**.
:::

For two qubits there is a quick test. Multiplying out $(\alpha\ket{0} + \beta\ket{1}) \otimes (\gamma\ket{0} + \delta\ket{1})$ gives $c_{00}c_{11} = \alpha\delta\beta\gamma = c_{01}c_{10}$. Conversely, whenever $c_{00}c_{11} = c_{01}c_{10}$ the state factors. So:

::: result Test for two qubits
$\sum c_{ab}\ket{ab}$ is a product state exactly when $c_{00}c_{11} - c_{01}c_{10} = 0$. Twice the size of this difference, $2\abs{c_{00}c_{11} - c_{01}c_{10}}$, measures how entangled the state is, from 0 for a product to 1 for a Bell state.
:::

For $\ket{\Phi^+}$ the difference is $\frac12 - 0$, as large as it can be. The circuit widget below reports the same number at every column, so you can watch the CNOT create it.

## The four Bell states

Feed the four basis states into the same circuit and four different entangled states come out:

<div class="table-wrap" markdown="1">

| Input | Output | Name | Measured in the standard basis |
|---|---|---|---|
| $\ket{00}$ | $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$ | $\ket{\Phi^+}$ | always agree |
| $\ket{10}$ | $\frac{1}{\sqrt2}\left(\ket{00} - \ket{11}\right)$ | $\ket{\Phi^-}$ | always agree |
| $\ket{01}$ | $\frac{1}{\sqrt2}\left(\ket{01} + \ket{10}\right)$ | $\ket{\Psi^+}$ | always disagree |
| $\ket{11}$ | $\frac{1}{\sqrt2}\left(\ket{01} - \ket{10}\right)$ | $\ket{\Psi^-}$ | always disagree |

</div>

The input bit of qubit 2 decides whether the pair agrees ($\Phi$) or disagrees ($\Psi$); the input bit of qubit 1 decides the sign between the two terms. The four outputs are perpendicular to each other, so they form a basis of the two-qubit space, the **Bell basis**. Running the circuit backwards, CNOT then H, turns each Bell state back into its basis state, and a standard measurement then tells which one it was. That is a **Bell measurement**, and Lesson 1.8 uses it twice.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="H:1 CX:1>2" data-title="The four Bell states" data-presets="Φ+=H:1 CX:1>2;Φ−=X:1 H:1 CX:1>2;Ψ+=X:2 H:1 CX:1>2;Ψ−=X:1 X:2 H:1 CX:1>2;Φ+ read along x=H:1 CX:1>2 H:1 H:2;Bell measurement=X:1 H:1 CX:1>2 CX:1>2 H:1"><p class="wg-alt">Interactive circuit composer for two qubits, loaded with H on qubit 1 and a CNOT from qubit 1 to qubit 2. Bars and phase dials show the four amplitudes after any column; a readout says whether the two qubits are entangled and gives the chance that each reads 1; a button measures the circuit 100 times. Preset buttons load circuits for the four Bell states, for the Bell state measured along x on both qubits, and for a Bell state followed by the reverse circuit, which returns it to a basis state.</p></div>
<figcaption><b>Try it.</b> Step through Φ+ and watch the entanglement readout jump at the CNOT. Press <i>Measure 100 times</i> for each of the four Bell states. Then load <i>Φ+ read along x</i>: the extra H gates measure both qubits along x, and the two still agree. Finally, load <i>Bell measurement</i> and see which basis state comes back.</figcaption>
</figure>

## Agreement along every axis

Here the gloves fail. Rewrite $\ket{\Phi^+}$ in the X basis, using $\ket{0} = \frac{1}{\sqrt2}(\ket{+} + \ket{-})$ and $\ket{1} = \frac{1}{\sqrt2}(\ket{+} - \ket{-})$. The cross terms cancel and

$$ \ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{++} + \ket{--}\right). $$

Measured along $x$ on both sides, the pair still always agrees. A glove is left or right; it has no second property that is also perfectly correlated with its partner's in the same way. The pair of qubits has a whole family of such properties, and which one shows up depends on which axis the two experimenters choose.

To see the whole family, let Alice measure along an axis $\vec a$ and Bob along an axis $\vec b$, both in the $x$-$z$ plane. Suppose Alice's answer is $+$. For $\ket{\Phi^+}$ that leaves Bob's qubit at the point $\vec a$, exactly where Alice's answer points; Exercise 7 shows why. Bob then gets $+$ with probability $\cos^2\frac{\Theta}{2}$, where $\Theta$ is the angle between $\vec a$ and $\vec b$, by the rule of Lesson 1.3. The same holds when Alice gets $-$. So:

::: result Agreement in a Bell pair
For $\ket{\Phi^+}$, with Alice and Bob measuring along axes in the $x$-$z$ plane at an angle $\Theta$ apart,

$$ P(\text{same answer}) = \cos^2\frac{\Theta}{2}. $$

Same axis, $\Theta = 0$: they always agree. Opposite axes: they always disagree. Axes 90° apart: no correlation at all.
:::

For axes with a $y$ component the rule picks up a sign: measured along $y$, $\ket{\Phi^+}$ always disagrees. The singlet $\ket{\Psi^-}$ is the tidiest of the four: along every axis, the same for both, its two qubits always disagree. That is the state David Bohm used in 1951 to restate the EPR argument with spins, and the one in most textbook versions of the story.

The formula $\cos^2\frac{\Theta}{2}$ looks innocent. Lesson 1.9 shows that no pair of gloves, and no list of answers prepared in advance, can reproduce it for three or four different angles at once.

## Each qubit alone is a fair coin

Look at Alice's qubit alone, ignoring Bob's. Whatever axis she measures along, she gets $+$ and $-$ equally often: the probabilities above add to $\frac12$ for each of her answers. Her averages $\langle X\rangle$, $\langle Y\rangle$ and $\langle Z\rangle$ are all 0, so by Lesson 1.3 her qubit's arrow has length 0. It sits at the centre of the Bloch ball.

Lesson 1.2 said that points inside the ball describe mixtures, qubits whose state is uncertain in the ordinary sense. The centre is the most uncertain of all, a qubit about which nothing can be predicted along any axis. Each half of a Bell pair is in that condition. The pair as a whole is in a definite state, with nothing uncertain about it, and yet neither part has a state of its own. All of the information is in the relation between the two. Lesson 3.2 gives the tool for describing one part of a larger system, the partial trace.

## No message travels

Suppose Alice and Bob each hold one qubit of $\ket{\Phi^+}$, in different cities. Alice measures and gets a result; Bob's qubit is instantly left at a definite point. Can Alice use this to send Bob a message?

She cannot. Suppose she measures along $z$. Then Bob's qubit is $\ket{0}$ or $\ket{1}$, each with probability $\frac12$. Suppose instead she measures along $x$. Then Bob's qubit is $\ket{+}$ or $\ket{-}$, each with probability $\frac12$. Bob does not know Alice's result, so what he holds is an even mixture in both cases, and an even mixture of two opposite points gives a fair coin along every axis. Whatever he measures, his statistics are the same whether Alice measured along $z$, along $x$, or not at all.

The general reason is that Alice's actions are gates and measurements on her qubit alone, operations of the form $U \otimes I$, and these never change the probabilities of Bob's results. Exercise 6 checks one case. The correlations are real, but they only appear when Alice's list of results is set beside Bob's, and bringing the lists together takes an ordinary message, no faster than light. Einstein's spooky action is there in the correlations and absent from anything that could be used to signal.

## More than two qubits

Add a third qubit and a second CNOT, from qubit 2 to qubit 3, and $\ket{\Phi^+}$ grows into

$$ \ket{\text{GHZ}} = \frac{1}{\sqrt2}\left(\ket{000} + \ket{111}\right), $$

named after Daniel Greenberger, Michael Horne and Anton Zeilinger, who studied it in 1989. Its three qubits always agree in the standard basis, and any one of them, alone, is a fair coin. A chain of CNOTs extends the pattern to any number of qubits, and laboratories use the resulting "cat states" as a stress test: a GHZ state of $n$ qubits is fragile, and measuring how much of it survives is a quick check of a whole processor.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="3" data-preset="H:1 CX:1>2 CX:2>3" data-title="A three-qubit GHZ state"><p class="wg-alt">Interactive circuit composer for three qubits, loaded with H on qubit 1, a CNOT from qubit 1 to qubit 2 and a CNOT from qubit 2 to qubit 3. Bars and phase dials show the eight amplitudes after any column, and a button measures the circuit 100 times.</p></div>
<figcaption><b>Try it.</b> Measure 100 times: only 000 and 111 appear. Step back to column 2 and look at the state of the first two qubits. Then add H to all three qubits at the end and measure again: now only strings with an even number of 1s appear.</figcaption>
</figure>

::: pitfall "Measuring one qubit sends a signal to the other"
It changes what Alice can predict about Bob's results. It changes nothing that Bob can see. His statistics are a fair coin before and after, along every axis, and the correlation shows up only when the two records are compared.
:::

::: pitfall "Each qubit of a Bell pair is secretly in a definite state"
Then each qubit would have an arrow somewhere on the sphere, and a measurement along that arrow would give a certain answer. Every axis gives a fair coin. Lesson 1.9 rules out the subtler version of this idea, in which the qubits carry a hidden list of answers.
:::

::: pitfall "Entangled means correlated"
Two qubits prepared as $\ket{00}$ or $\ket{11}$ by a coin toss are perfectly correlated along $z$. Measure that pair along $x$ and the correlation vanishes. $\ket{\Phi^+}$ is correlated along $z$ and along $x$, which no coin toss of product states can arrange. Correlation alone is common; entanglement is correlation that no preparation of separate states can produce.
:::

::: lab Where this shows up
On a quantum processor, a Bell state is the first thing anyone makes with a new two-qubit gate, and the fraction of it that survives, the **Bell state fidelity**, is a standard summary of how good the gate is.

For long distances, laboratories entangle photons, usually by sending laser light through a crystal that occasionally splits one photon into a pair with linked polarisations. In 2017 the Chinese satellite Micius did this in orbit and sent the two photons of each pair down to ground stations at Delingha and Lijiang, 1,203 km apart. Over the run, 1,167 pairs were received and measured, and their correlations still matched an entangled state. The 2022 Nobel Prize in Physics went to Alain Aspect, John Clauser and Anton Zeilinger for experiments with entangled photons, the subject of Lesson 1.9. Bell pairs shared between distant nodes are the raw material of quantum networks, Part 7.
:::

## Summary

- A two-qubit state is entangled when it is not a product $\ket{a}\otimes\ket{b}$. For two qubits, it is a product exactly when $c_{00}c_{11} = c_{01}c_{10}$.
- H on qubit 1 and a CNOT turn $\ket{00}, \ket{10}, \ket{01}, \ket{11}$ into the four Bell states $\Phi^\pm$, $\Psi^\pm$, which form the Bell basis. The reverse circuit is a Bell measurement.
- $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11}) = \frac{1}{\sqrt2}(\ket{++} + \ket{--})$ agrees along $z$ and along $x$. For axes in the $x$-$z$ plane an angle $\Theta$ apart, $P(\text{same}) = \cos^2\frac{\Theta}{2}$.
- Each qubit of a Bell pair, alone, is a fair coin along every axis: its arrow has length 0. The information lives in the correlations.
- Nothing Alice does to her qubit changes Bob's statistics. Entanglement cannot carry a message on its own.
- CNOT chains extend the construction to the GHZ states of many qubits.

## Exercises

::: exercise 1 · Warm-up
Follow $\ket{01}$ and $\ket{11}$ through H on qubit 1 and a CNOT from qubit 1 to qubit 2, and confirm the last two rows of the table.

::: solution
$\ket{01} \to \frac{1}{\sqrt2}(\ket{01} + \ket{11}) \to \frac{1}{\sqrt2}(\ket{01} + \ket{10}) = \ket{\Psi^+}$. $\ket{11} \to \frac{1}{\sqrt2}(\ket{01} - \ket{11}) \to \frac{1}{\sqrt2}(\ket{01} - \ket{10}) = \ket{\Psi^-}$. The minus sign comes from $H\ket{1} = \ket{-}$.
:::
:::

::: exercise 2 · Warm-up
Which of these states are entangled? (a) $\frac12(\ket{00} - \ket{01} + \ket{10} - \ket{11})$; (b) $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{10})$; (c) $\frac{1}{\sqrt2}(\ket{00} + i\ket{11})$.

::: solution
(a) $c_{00}c_{11} = -\frac14$ and $c_{01}c_{10} = -\frac14$: a product, in fact $\ket{+}\ket{-}$. (b) $c_{00}c_{11} = 0$ and $c_{01}c_{10} = \frac13$: entangled. (c) $c_{00}c_{11} = \frac{i}{2}$ and $c_{01}c_{10} = 0$: entangled, as strongly as a Bell state, since $2\abs{\frac{i}{2}} = 1$.
:::
:::

::: exercise 3 · Core
Show that $\ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{++} + \ket{--}\right)$ by expanding the right-hand side.

::: solution
$\ket{++} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$ and $\ket{--} = \frac12(\ket{00} - \ket{01} - \ket{10} + \ket{11})$. Their sum is $\ket{00} + \ket{11}$, and dividing by $\sqrt2$ gives $\ket{\Phi^+}$.
:::
:::

::: exercise 4 · Core
Alice and Bob share $\ket{\Phi^+}$. Alice measures along $z$ and gets 1. What is Bob's state? Bob then measures along $x$. What are his probabilities, and has the correlation helped him?

::: solution
Only the $\ket{11}$ term is consistent with Alice's 1, so Bob's qubit is $\ket{1}$. Measured along $x$, $\ket{1}$ gives $\ket{+}$ and $\ket{-}$ with probability $\frac12$ each. The axes are 90° apart, so $\cos^2 45° = \frac12$: Alice's $z$ result tells Bob nothing about his $x$ result.
:::
:::

::: exercise 5 · Core
Show that the singlet $\ket{\Psi^-} = \frac{1}{\sqrt2}(\ket{01} - \ket{10})$ also equals $\frac{1}{\sqrt2}(\ket{-+} - \ket{+-})$. What does this say about measuring both qubits along $x$?

::: solution
$\ket{-+} = \frac12(\ket{00} + \ket{01} - \ket{10} - \ket{11})$ and $\ket{+-} = \frac12(\ket{00} - \ket{01} + \ket{10} - \ket{11})$. Their difference is $\ket{01} - \ket{10}$, so $\frac{1}{\sqrt2}(\ket{-+} - \ket{+-}) = \ket{\Psi^-}$. Measured along $x$, only $-+$ and $+-$ occur: the two qubits always disagree, as they do along $z$.
:::
:::

::: exercise 6 · Challenge
Alice and Bob share $\ket{\Phi^+}$. Show that Bob's probability of reading 0 along $z$ is $\frac12$ in each case: (a) Alice does nothing; (b) Alice measures along $z$; (c) Alice measures along $x$. Why can't Alice signal by choosing between (b) and (c)?

::: solution
(a) $P(\text{Bob } 0) = \abs{c_{00}}^2 + \abs{c_{10}}^2 = \frac12 + 0 = \frac12$. (b) Alice gets 0 with chance $\frac12$, leaving Bob $\ket{0}$, or 1 with chance $\frac12$, leaving him $\ket{1}$: $P = \frac12\cdot 1 + \frac12\cdot 0 = \frac12$. (c) Using $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{++} + \ket{--})$, Alice leaves Bob $\ket{+}$ or $\ket{-}$ with chance $\frac12$ each, and both give 0 with probability $\frac12$: $P = \frac12$. Bob's statistics are identical in all three cases, so nothing he can measure reveals Alice's choice.
:::
:::

::: exercise 7 · Challenge
Let $\ket{a_+} = \cos\frac{\alpha}{2}\ket{0} + \sin\frac{\alpha}{2}\ket{1}$ and $\ket{a_-} = -\sin\frac{\alpha}{2}\ket{0} + \cos\frac{\alpha}{2}\ket{1}$, the two ends of an axis at angle $\alpha$ from $z$ in the $x$-$z$ plane. (a) Show that $\ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{a_+}\ket{a_+} + \ket{a_-}\ket{a_-}\right)$. (b) Deduce that if Alice measures along this axis and gets $+$, Bob's qubit is at the same point. (c) Derive $P(\text{same}) = \cos^2\frac{\Theta}{2}$ for Bob's axis at angle $\beta$, with $\Theta = \alpha - \beta$.

::: solution
(a) Write $c = \cos\frac{\alpha}{2}$, $s = \sin\frac{\alpha}{2}$. Then $\ket{a_+}\ket{a_+} + \ket{a_-}\ket{a_-} = (c^2 + s^2)\ket{00} + (cs - sc)\ket{01} + (sc - cs)\ket{10} + (s^2 + c^2)\ket{11} = \ket{00} + \ket{11}$. (b) In this form, the only term consistent with Alice's answer $+$ is $\ket{a_+}\ket{a_+}$, so Bob is left in $\ket{a_+}$. (c) Bob measures along his axis, at angle $\Theta$ from Alice's on the sphere, so he gets $+$ with probability $\cos^2\frac{\Theta}{2}$. By the same argument, after Alice's $-$ Bob is at $\ket{a_-}$, the opposite point, and gets $-$ with probability $\cos^2\frac{\Theta}{2}$. Either way the answers agree with probability $\cos^2\frac{\Theta}{2}$.
:::
:::
