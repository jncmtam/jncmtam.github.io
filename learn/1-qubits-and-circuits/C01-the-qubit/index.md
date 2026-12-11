---
id: C01
title: The qubit
slug: the-qubit
headline: ["Two open paths.", "One silent detector."]
dek: "Send single photons through two beam splitters and one detector never clicks, until you block a path. Explaining why takes one new idea, the amplitude. A qubit is a pair of them."
level: L1
minutes: 45
date: 2026-12-08
image: og.png
before: "School algebra. Complex numbers help, and a two-minute refresher is inside the lesson."
prereqs: []
objectives:
  - Explain why adding probabilities fails for the two-path experiment, and why adding amplitudes works
  - Write a qubit state as $\alpha\ket{0} + \beta\ket{1}$ and check that it is normalised
  - Use the Born rule to predict measurement statistics, and estimate how many runs a measurement needs
  - Tell a global phase, which never shows up, from a relative phase, which can decide an outcome
posts: [gpu-in-the-loop]
reading:
  - ref: feynman-iii
    where: "Chapter 1, Quantum Behavior; Chapter 3, Probability Amplitudes"
    why: "The original version of this lesson's argument, told with the two-slit experiment. Chapter 3 states the rules for amplitudes."
  - ref: mit-8370-1x
    where: "Part 1, quantum mechanics and measurement"
    why: "MIT's graduate sequence by Chuang, Harrow and Shor. Its first part covers the same ground with more formalism."
  - ref: watrous-basics
    where: "Lesson 1, Single systems"
    why: "A careful, mathematically clean treatment of states, measurements and operations for a single system."
  - ref: dewolf-notes
    where: "Chapter 1"
    why: "Compact notes from QuSoft in Amsterdam. Chapter 1 introduces superposition, measurement and unitary evolution in a few pages."
  - ref: nielsen-chuang
    where: "Section 1.2, Quantum bits"
    why: "The standard graduate text, and the main reference for courses such as EPFL's CS-308."
  - ref: grangier-1986
    where: "The experiment"
    why: "Single photons that do not split at a beam splitter yet still interfere: the experiment behind this lesson's first paragraph."
quiz:
  - q: "A qubit is in the state $\\frac{1}{\\sqrt2}\\left(\\ket{0} - \\ket{1}\\right)$. Measured directly, what is the probability of getting 1?"
    options: ["$-\\frac12$", "$\\frac12$", "$\\frac{1}{\\sqrt2}$", "0"]
    answer: 1
    why: "The probability is the squared size of the amplitude: $\\left|-\\frac{1}{\\sqrt2}\\right|^2 = \\frac12$. The minus sign is a relative phase. A direct measurement cannot see it; a beam splitter placed before the detector can."
  - q: "Which change to a qubit's state can no measurement ever detect?"
    options: ["Flipping the sign of $\\beta$ only", "Swapping $\\alpha$ and $\\beta$", "Multiplying both $\\alpha$ and $\\beta$ by $e^{i\\gamma}$", "Changing $|\\alpha|$ from 0.6 to 0.8"]
    answer: 2
    why: "A global phase multiplies every amplitude of every outcome by the same unit-size number, and $|e^{i\\gamma}A|^2 = |A|^2$. Flipping the sign of $\\beta$ alone is a relative phase, which interference reveals."
  - q: "Both paths are open, the phase is 0, and every photon reaches D0. You block the upper path. What fraction of the photons you send now reach D0?"
    options: ["All of them", "A quarter", "None", "Half"]
    answer: 1
    why: "Only one way to D0 is left, with amplitude $\\frac12$, so the probability is $\\frac14$. Another quarter reach D1 and half are stopped by the block. With nothing to cancel, D1 is no longer silent."
  - q: "You measure a qubit and get 0. You immediately measure it again in the same way. What do you get?"
    options: ["0 or 1, with equal chance", "0 with probability $|\\alpha|^2$", "0 for certain", "1 for certain"]
    answer: 2
    why: "After a measurement the qubit is in the state it was found in, here $\\ket{0}$, so a repeat gives 0 every time. The original amplitudes are gone."
  - q: "A which-path detector on the upper arm records each photon's path without stopping it. With the phase at 0, how often does D1 click?"
    options: ["For half of the photons", "For a quarter of the photons", "Never", "For every photon"]
    answer: 0
    why: "The record makes the two ways distinguishable, so their probabilities add instead of their amplitudes: $\\frac14 + \\frac14 = \\frac12$. The interference is gone even if nobody reads the record."
---

Take a source that emits light one photon at a time and aim it at a beam splitter, a half-silvered mirror that lets half the light through and reflects the rest. Put a detector in each of the two beams. Each photon makes exactly one detector click, and which one is random: over a long run, half the clicks land on each side. In 1986 Philippe Grangier, Gérard Roger and Alain Aspect at the Institut d'Optique in Orsay showed this with a genuine single-photon source. A photon does not split in two.
{: .lead-in }

Now swap the detectors for mirrors that steer the two beams back together at a second beam splitter, and put the detectors after that. The arrangement is called a Mach–Zehnder interferometer, and you can run it below. Block either path and the photons that get through still land at random, half at each detector. Open both paths, with the two path lengths matched, and every photon arrives at the same detector, D0. The other detector, D1, never clicks.

Opening a second way to reach D1 made D1 unreachable. Richard Feynman, introducing the same puzzle in its two-slit form, said it contains "the only mystery" of quantum mechanics. This lesson takes the puzzle apart with one new idea, the amplitude, and ends with the object the rest of this course is built from: the qubit.

## Adding probabilities cannot silence a detector

Try the obvious explanation first. Each photon takes one of the two paths, each with probability $\frac12$. Whichever path it took, the second beam splitter sends it to D1 with probability $\frac12$. So

$$ P(\text{D1}) = \tfrac12\cdot\tfrac12 + \tfrac12\cdot\tfrac12 = \tfrac12 . $$

That reasoning works with one path blocked: half the photons are stopped, and the rest split a quarter and a quarter, which is what the experiment shows. With both paths open it predicts $\frac12$, and the experiment says 0.

The trouble is structural. Probabilities are never negative, so adding a second way for an event to happen can only raise its probability or leave it alone. Here a second way lowers it to zero. Any story in which the photon really travels one path or the other, and we simply don't know which, makes the same wrong prediction.

## Amplitudes add, and they can cancel

Quantum mechanics replaces the rule. Each way an event can happen gets an **amplitude**, a number that, unlike a probability, can be negative or even complex. Three rules then do all the work.

::: result The rules for amplitudes
1. Along a single path, multiply the amplitudes of the steps.
2. When an event can happen in several ways that leave no record of which way was taken, add their amplitudes.
3. The probability of the event is the squared size of the total: $P = |A|^2$.
:::

For our beam splitters we use this convention. Every way through a beam splitter has amplitude $\frac{1}{\sqrt2}$, except one: at the second beam splitter, the step from the lower path to D1 has amplitude $-\frac{1}{\sqrt2}$. Real beam splitters attach fixed phases to reflections; a convention like this one moves those phases around without changing any prediction in this lesson.

Now count the ways to reach D1. Through the upper path the amplitude is $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2} = \frac12$. Through the lower path it is $\frac{1}{\sqrt2}\cdot\left(-\frac{1}{\sqrt2}\right) = -\frac12$. The two ways leave no record, so rule 2 adds them, and the total is $\frac12 - \frac12 = 0$. At D0 both ways contribute $+\frac12$, the total is 1, and every photon arrives there.

Block one path and only one way remains to each detector, with amplitude $\pm\frac12$ and probability $\frac14$. Rule 2 has nothing to add together, so nothing can cancel.

It helps to draw each amplitude as an arrow whose length is its size and whose direction is its phase. Adding amplitudes means placing arrows tip to tail. At D1 the two arrows point in opposite directions, and their sum has no length at all.

<figure class="wg-fig">
<div class="wg" data-widget="mach-zehnder"><p class="wg-alt">Interactive Mach–Zehnder interferometer. A source sends photons to a beam splitter; an upper and a lower path meet again at a second beam splitter, followed by detectors D0 and D1. Controls block either path, set a phase on the lower path, and add a which-path detector. With both paths open and phase 0, D1 never clicks; with a phase of 180 degrees, D0 never clicks; with a path blocked or the which-path detector on, the photons split evenly.</p></div>
<figcaption><b>Try it.</b> Start with both paths open and the phase at 0°. Which detector is silent, and what do its two arrows do? Send 100 photons. Then block a path, and finally switch on the which-path detector. Each arrow panel shows the contribution of the upper path (white), the lower path (grey) and their sum (green).</figcaption>
</figure>

## A phase on one path decides where the photon lands

Put a thin plate of glass in the lower path. It delays the light slightly, which turns the lower amplitude through an angle $\varphi$: the amplitude is multiplied by $e^{i\varphi}$, a complex number of size 1. On its own path the delay is invisible, since $\left|e^{i\varphi}/\sqrt2\right|^2 = \frac12$ whatever $\varphi$ is. At the second beam splitter it decides everything:

$$ A(\text{D0}) = \tfrac12\left(1 + e^{i\varphi}\right), \qquad A(\text{D1}) = \tfrac12\left(1 - e^{i\varphi}\right). $$

Since $\left|1 \pm e^{i\varphi}\right|^2 = 2 \pm 2\cos\varphi$, the probabilities are

$$ P(\text{D0}) = \cos^2\frac{\varphi}{2}, \qquad P(\text{D1}) = \sin^2\frac{\varphi}{2}. $$

At $\varphi = 0$ every photon goes to D0. At $\varphi = 180°$ the arrows cancel at D0 instead and every photon goes to D1. In between, you can set the split to anything you like. This is the move every quantum algorithm makes at scale: arrange the computation so that the amplitudes of wrong answers cancel and the amplitudes of right answers add up.

::: refresher Complex numbers in two minutes
A complex number $z = a + ib$ has a real part $a$, an imaginary part $b$, and $i^2 = -1$. Draw it as an arrow from the origin to the point $(a, b)$. Its size is $|z| = \sqrt{a^2 + b^2}$, so $|z|^2 = a^2 + b^2$.

Euler's formula, $e^{i\varphi} = \cos\varphi + i\sin\varphi$, is the arrow of length 1 at angle $\varphi$. Multiplying any number by $e^{i\varphi}$ rotates its arrow by $\varphi$ and keeps its length, which is why $|e^{i\varphi} z| = |z|$. Two cases worth remembering: $e^{i\pi} = -1$ is a half-turn, and $e^{i\pi/2} = i$ is a quarter-turn.

[Lesson 0.1](/learn/complex-numbers-and-phase/) covers this properly, and [Lesson 0.2](/learn/vectors-and-dirac-notation/) does the same for kets and inner products.
:::

## Recording the path brings the coin back

Rule 2 has a condition: the ways must leave no record of which one was taken. Place a detector on the upper path that notes each passing photon without stopping it. The two ways are now distinguishable, and for distinguishable alternatives the classical rule returns: add probabilities, not amplitudes.

$$ P(\text{D1}) = \left|\tfrac12\right|^2 + \left|-\tfrac12\right|^2 = \tfrac12 . $$

The silence at D1 disappears, and the glass plate stops mattering. Nobody has to read the record. It is enough that the information exists somewhere, in a detector, a stray atom or a vibration of a mirror mount. This is decoherence in miniature, and it is why quantum computers are hard to build: every unwanted record of a qubit's state wears away the interference that the computation depends on. Lesson 3.4 makes this precise, and Part 4 shows how error correction checks qubits for damage without making a record of the information they carry.

## A qubit is a pair of amplitudes

Look at the photon between the two beam splitters. It has two distinguishable possibilities, upper path and lower path, and everything that can be known about it is the pair of amplitudes it has for each. Give the two possibilities labels, $\ket{0}$ and $\ket{1}$. The bracket is Paul Dirac's notation; for now, read $\ket{0}$ as "the system is found in possibility 0".

::: definition Qubit
A qubit is a quantum system with two distinguishable states, written $\ket{0}$ and $\ket{1}$. Its state is

$$ \ket{\psi} = \alpha\ket{0} + \beta\ket{1}, $$

where the amplitudes $\alpha$ and $\beta$ are complex numbers with $|\alpha|^2 + |\beta|^2 = 1$.
:::

After the first beam splitter the photon's state is $\frac{1}{\sqrt2}\ket{0} + \frac{1}{\sqrt2}\ket{1}$. After the glass plate it is $\frac{1}{\sqrt2}\ket{0} + \frac{e^{i\varphi}}{\sqrt2}\ket{1}$. The condition $|\alpha|^2 + |\beta|^2 = 1$ says that the probabilities of the two outcomes add up to 1. It is often handy to write the same state as a column of two numbers,

$$ \ket{\psi} = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}, \qquad \ket{0} = \begin{pmatrix} 1 \\ 0 \end{pmatrix}, \qquad \ket{1} = \begin{pmatrix} 0 \\ 1 \end{pmatrix}, $$

which is how the simulators in this course store it, and how Lesson 1.4 turns beam splitters and glass plates into matrices.

Nothing in the definition mentions photons. The same mathematics describes:

- two internal energy levels of a single trapped ion, the qubits of Quantinuum's Helios;
- the two lowest energy levels of a superconducting circuit, the qubits of Google's Willow and IBM's processors;
- the spin of an electron held in a silicon device, pointing up or down;
- a photon's polarisation, horizontal or vertical.

Part 5 explains how each is built and controlled. Until then, the lessons never need to know which one is in use.

## Measurement gives one bit

::: result The Born rule
Measuring $\alpha\ket{0} + \beta\ket{1}$ gives 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$. Afterwards the qubit is in the state it was found in, $\ket{0}$ or $\ket{1}$, so measuring again at once gives the same answer.
:::

Two consequences shape everything that follows. First, a measurement returns one bit, never the amplitudes themselves. To learn $|\alpha|^2$ you must prepare the same state many times and count, and the count is noisy: after $N$ runs the typical error of the estimate is about $\sqrt{p(1-p)/N}$, where $p = |\alpha|^2$. Halving the error takes four times as many runs. Second, the measurement in the rule sees only sizes. The phase of $\beta$ never appears in it. Seeing the phase takes interference, which is what the second beam splitter provides.

<figure class="wg-fig">
<div class="wg" data-widget="sampler"><p class="wg-alt">Interactive measurement of a qubit. Sliders set the weight on 0 and the phase of beta. Buttons measure the state once, 10, 100 or 1000 times and show the counts against the Born-rule prediction, with the estimate and its standard error. A toggle places a beam splitter before the detector, which makes the phase of beta affect the counts.</p></div>
<figcaption><b>Try it.</b> Measure once, then ten times, then a thousand, and watch the estimate settle. Next, move the phase of β: with nothing before the detector, the bars stay put. Put a beam splitter before the detector and the same slider starts to matter.</figcaption>
</figure>

A qubit's amplitudes are real numbers with unlimited digits, which tempts people to say that a qubit stores an unlimited amount of information. The Born rule is why that information cannot be read out: each measurement yields one bit and leaves the qubit in $\ket{0}$ or $\ket{1}$. Lesson 3.7 proves the general limit, the Holevo bound.

## Only the relative phase is physical

Multiply the whole state by one unit-size number, $e^{i\gamma}\ket{\psi}$. Every amplitude of every outcome, in any experiment, is multiplied by the same $e^{i\gamma}$, and $\left|e^{i\gamma}A\right|^2 = |A|^2$. No measurement can tell the two states apart, so they are the same physical state. The overall factor is called a **global phase**.

A phase on one component is different. The states $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ and $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ give identical statistics when measured directly. In the interferometer, the first sends every photon to D0 and the second sends every photon to D1. That **relative phase** is physical.

Now count what is left. Two complex numbers carry four real parameters; normalisation removes one and the global phase removes another. A qubit's state is described by two real numbers, which can be written as angles:

$$ \ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}. $$

Two angles pick out a point on a sphere. That sphere, the Bloch sphere, is [Lesson 1.2](/learn/the-bloch-sphere/).

::: pitfall "A qubit is 0 and 1 at the same time"
The slogan drops the part that matters. The states $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ and $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ are both "0 and 1 at once" in that sense, yet they send photons to opposite detectors. A qubit has an amplitude for each outcome, and the amplitudes, signs and phases included, decide what interference does.
:::

::: pitfall "Superposition just means we don't know which"
If each photon secretly took one path, D1 would click for half of them, as the probability calculation above showed. It clicks for none. Not knowing which path is a different state, called a mixture, and Lesson 3.1 shows how to write it down.
:::

::: pitfall "Amplitudes are probabilities with extra steps"
Probabilities lie between 0 and 1 and only add up. Amplitudes can be negative or complex, and two of them can cancel. Square the size of an amplitude only at the end, after every way to an outcome has been added.
:::

::: lab Where this shows up
The Orsay experiment of 1986 used the same source for two tests. At a single beam splitter, the photons never registered on both sides at once. In an interferometer, the same photons, sent one at a time, built up clear interference fringes.

Every quantum computer today ends each run with measurements that obey the Born rule, and the classical machines around the qubits only ever see those bits. In the [Helios experiment we analysed](/posts/gpu-in-the-loop/), an NVIDIA GPU decoded 61,428 batches of such measurement bits to steer a computation while it ran.
:::

## Summary

- When the ways to an outcome leave no record, their amplitudes add, and amplitudes can cancel. When they leave a record, their probabilities add.
- The probability of an outcome is the squared size of its total amplitude, $P = |A|^2$.
- A qubit's state is $\alpha\ket{0} + \beta\ket{1}$ with $|\alpha|^2 + |\beta|^2 = 1$.
- The Born rule: measuring gives 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$, and the state becomes the outcome.
- One measurement gives one bit. Estimating a probability takes many runs, with an error near $\sqrt{p(1-p)/N}$.
- A global phase is never observable. A relative phase is physical, and interference reveals it.

## Exercises

::: exercise 1 · Warm-up
Is $\frac35\ket{0} + \frac45\ket{1}$ a valid qubit state? If so, what are the probabilities of measuring 0 and 1?

::: solution
Yes: $\left(\frac35\right)^2 + \left(\frac45\right)^2 = \frac{9}{25} + \frac{16}{25} = 1$. The probabilities are $P(0) = \frac{9}{25} = 0.36$ and $P(1) = \frac{16}{25} = 0.64$.
:::
:::

::: exercise 2 · Warm-up
Normalise $\ket{0} + 2i\ket{1}$, then find the probability of measuring 1.

::: solution
The squared sizes are $|1|^2 = 1$ and $|2i|^2 = 4$, which sum to 5. Divide by $\sqrt5$: the state is $\frac{1}{\sqrt5}\left(\ket{0} + 2i\ket{1}\right)$, and $P(1) = \frac45$. The factor $i$ is a phase; it does not change the probability.
:::
:::

::: exercise 3 · Core
In the interferometer, find $P(\text{D0})$ and $P(\text{D1})$ for $\varphi = 90°$ and for $\varphi = 60°$. Which phase makes D0 click three times as often as D1?

::: solution
At $90°$: $\cos^2 45° = \frac12$, so the split is even. At $60°$: $\cos^2 30° = \frac34$ and $\sin^2 30° = \frac14$, so D0 clicks three times as often. $\varphi = 300°$ works too, since $\cos^2 150° = \frac34$. Check both in the widget above.
:::
:::

::: exercise 4 · Core
Show that $\ket{\psi}$ and $e^{i\gamma}\ket{\psi}$ give the same probabilities for every outcome of the interferometer, for any $\gamma$.

::: solution
Every step multiplies or adds amplitudes, so each final amplitude $A$ of $\ket{\psi}$ becomes $e^{i\gamma}A$ for $e^{i\gamma}\ket{\psi}$. Its probability is $\left|e^{i\gamma}A\right|^2 = \left|e^{i\gamma}\right|^2 |A|^2 = |A|^2$. The same argument holds for any experiment, which is why a global phase is unobservable.
:::
:::

::: exercise 5 · Core
Take $\ket{+} = \frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ and $\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$. (a) What are their probabilities when measured directly? (b) Send each through one beam splitter, using this lesson's convention, then measure. What happens?

::: solution
(a) Both give $\frac12$ and $\frac12$: a direct measurement cannot tell them apart.

(b) With our convention a beam splitter sends $\alpha\ket{0} + \beta\ket{1}$ to amplitude $\frac{\alpha + \beta}{\sqrt2}$ for 0 and $\frac{\alpha - \beta}{\sqrt2}$ for 1. For $\ket{+}$ that is 1 and 0, so the result is always 0. For $\ket{-}$ it is 0 and 1, so the result is always 1. One beam splitter turns a difference of phase into a perfectly reliable answer.
:::
:::

::: exercise 6 · Challenge
You prepare the same state 1,000 times and get 540 zeros. Estimate $|\alpha|^2$ with its standard error. Is the result consistent with $\ket{+}$?

::: solution
The estimate is $\hat p = 0.54$, with standard error $\sqrt{0.54 \times 0.46 / 1000} \approx 0.016$. For $\ket{+}$ the expected value is 0.5, with standard error $\sqrt{0.25/1000} \approx 0.0158$, so 0.54 lies about 2.5 standard errors away. A deviation that large happens by chance only about 1% of the time: suspicious, but not proof. With 10,000 runs, a true value of 0.54 would sit 8 standard errors from 0.5.
:::
:::

::: exercise 7 · Challenge
How many runs do you need to pin $|\alpha|^2$ down to within $\pm 0.01$ with 95% confidence, in the worst case?

::: solution
95% confidence corresponds to about 1.96 standard errors, so we need $1.96\sqrt{p(1-p)/N} \le 0.01$. The worst case is $p = \frac12$, which gives $N \ge \left(\frac{1.96 \times 0.5}{0.01}\right)^2 = 98^2 = 9604$. About ten thousand runs for two decimal places. This is why hardware results are quoted from thousands of shots, and why measurement time is a real cost on quantum computers.
:::
:::
