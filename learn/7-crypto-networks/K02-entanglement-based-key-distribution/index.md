---
id: K02
title: Entanglement-based key distribution
slug: e91
headline: ["A Bell violation certifies the key:", "even devices built by the eavesdropper cannot fake one."]
dek: "Artur Ekert's 1991 protocol builds a key from entangled pairs and checks for eavesdroppers with a Bell test. With trusted devices it is equivalent to BB84. Without trusted devices, the Bell test still works, and that observation leads to device-independent key distribution, demonstrated for the first time in 2022."
keywords: ["E91", "Ekert protocol", "BBM92", "entanglement-based QKD", "CHSH inequality", "monogamy of entanglement", "device-independent QKD", "DIQKD", "visibility", "detection loophole", "trapped ions", "neutral atoms", "Micius satellite"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 7.1 on BB84 and Lesson 1.9 on the CHSH game."
prereqs: [K01, C09]
objectives:
  - Describe the E91 protocol and how it uses a Bell test to detect eavesdropping
  - Explain why entanglement-based and prepare-and-measure protocols are equivalent when devices are trusted
  - Compute the device-independent key rate from an error rate and a CHSH value
  - Explain why device-independent protocols need high detection efficiency and how recent experiments achieved it
posts: []
reading:
  - ref: ekert-1991
    where: "The whole letter"
    why: "The original idea, in four pages."
  - ref: bbm-1992
    where: "The whole letter"
    why: "The reply showing that, with trusted devices, the Bell test is not needed."
  - ref: acin-2007
    where: "The protocol and the main bound"
    why: "Where the device-independent key rate used in the widget comes from."
  - ref: nadlinger-2022
    where: "The introduction and the results"
    why: "The first complete device-independent key distribution."
quiz:
  - q: "In E91, what do Alice and Bob use the rounds with non-matching settings for?"
    options: ["To estimate the CHSH value, which bounds what an eavesdropper can know", "Nothing: they are discarded", "To correct errors", "To authenticate the channel"]
    answer: 0
    why: "Matching settings give correlated key bits; the other combinations test the Bell inequality."
  - q: "Two devices that read their answers from a table prepared by an eavesdropper can achieve which CHSH value at most?"
    options: ["2√2", "4", "2", "0"]
    answer: 2
    why: "Any local strategy, including a table of predetermined answers, obeys S ≤ 2."
  - q: "What did Bennett, Brassard and Mermin show in 1992?"
    options: ["That E91 is insecure", "That with trusted devices an entanglement-based protocol is equivalent to BB84 and needs no Bell test", "That device-independent QKD is impossible", "That entanglement cannot be distributed over fibre"]
    answer: 1
    why: "If Alice measures her half first, she effectively sends Bob BB84 states. The Bell test matters only when the devices are not trusted."
  - q: "Why is device-independent QKD harder to demonstrate than BB84?"
    options: ["It needs a quantum computer", "It needs satellites", "It needs a high Bell violation with almost no lost rounds, since discarded rounds let local devices fake a violation", "It needs a longer key"]
    answer: 2
    why: "If no-click rounds are thrown away, local devices can choose when to click and fake S above 2."
  - q: "Pairs with visibility V give which CHSH value with the best settings?"
    options: ["2√2·V", "2V", "√2·V", "4V"]
    answer: 0
    why: "Every correlator shrinks by the factor V, so S = 2√2·V. A violation needs V above 1/√2 ≈ 0.707."
---

In 1991 Artur Ekert, then at the University of Oxford, published a different route to a secret key. Instead of sending prepared states, a source distributes entangled pairs, one photon to Alice and one to Bob. If they measure in the same basis, they get the same random bit. To catch an eavesdropper, they use Bell's theorem: some of the measurement settings are chosen to test the CHSH inequality of Lesson 1.9, and a strong violation shows that the pairs are still entangled, so no one else holds a copy.
{: .lead-in }

A year later Charles Bennett, Gilles Brassard and David Mermin pointed out that if the devices are trusted, the Bell test is unnecessary: the entangled version is equivalent to BB84. What Ekert's Bell test really buys became clear later: it allows device independence, the strongest form of security known for key distribution.

## The E91 protocol

A source emits pairs in the state $|\Phi^+\rangle = \frac{1}{\sqrt2}(|00\rangle + |11\rangle)$. Measured in the same basis, the two halves agree (Lesson 1.6).

1. **Measure.** For each pair Alice and Bob each choose a setting at random. One setting on each side is the same, the **key setting**. The others are the angles that maximise the CHSH value (Lesson 1.9).
2. **Announce settings.** Rounds where both used the key setting give raw key bits. The rest are **test rounds**.
3. **Test.** From the test rounds they estimate the CHSH value $S$, and from a sample of key rounds the error rate $Q$.
4. **Distil.** Error correction and privacy amplification as in BB84, with the amount removed set by $Q$ and $S$.

Why the test works: entanglement is **monogamous**. If Alice and Bob share a pure maximally entangled state, their joint state with any third system must be a product, so Eve's system is uncorrelated with their bits (Exercise 5). A CHSH value near $2\sqrt2$ forces the state to be close to this ideal, and any value above 2 limits how much Eve can know.

## The same protocol with trusted devices

Suppose the source sits in Alice's lab. When she measures her half in basis $b$ and gets bit $a$, Bob's half collapses to the state of basis $b$ that encodes $a$. So from Bob's side, Alice has sent him a BB84 state with a random bit in a random basis. This is the observation of Bennett, Brassard and Mermin (**BBM92**), and it explains why the Shor–Preskill proof of Lesson 7.1 covers both protocols: with trusted devices, the key rate is $1 - 2h(Q)$ either way.

Entanglement-based protocols still have a practical advantage. The source can sit between the two parties, even on a satellite, so each photon travels only half the distance. In 2017 Juan Yin and colleagues sent entangled pairs from the Micius satellite to ground stations 1,200 km apart, and in 2020 the same team used the satellite to distribute a secure key between stations 1,120 km apart.

## Device independence

BB84's security proof assumes the devices do what the model says. As Lesson 7.1 recounted, attacks on real detectors broke that assumption. What if Alice and Bob trust nothing about their devices, which could even have been built by Eve?

Here the Bell test does real work. Any devices that produce their outputs from a predetermined table, or from any shared information Eve could keep a copy of, obey $S \leq 2$. A value above 2 cannot come from such devices, whatever is inside them. And the amount of violation bounds Eve's knowledge.

::: result Device-independent key rate
For a protocol with key error rate $Q$ and CHSH value $S > 2$, Antonio Acín and colleagues showed in 2007 that against collective attacks the secret key per raw bit is at least
$$r = 1 - h(Q) - h\!\left(\frac{1 + \sqrt{(S/2)^2 - 1}}{2}\right),$$
using only the observed statistics, with no assumption about the devices' inner workings. Umesh Vazirani and Thomas Vidick proved full device-independent security, against general attacks, in 2014.
:::

The first term pays for error correction, as in BB84. The second replaces the BB84 privacy term: at $S = 2\sqrt2$ it is zero, and at $S = 2$ it equals one, wiping out the key.

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="e91"><p class="wg-alt">Interactive comparison of key rates for entanglement-based key distribution. A slider sets the visibility of the entangled pairs from 0.7 to 1. A chart plots the secret key per kept bit against visibility for two analyses: a dashed curve that trusts the devices, one minus twice the binary entropy of the error rate, and a solid curve for the device-independent bound. Markers show the current visibility. A switch replaces the source with pre-programmed devices that answer from a hidden table. Readouts give the CHSH value and the device-independent key rate, with the trusted rate for comparison.</p></div>
<figcaption><b>Try it.</b> Start at visibility 0.95: the device-independent key is about 0.54 bits per kept bit, against 0.66 when the devices are trusted. Lower the visibility: the device-independent key vanishes near 0.857, where the error rate is about 7%, while the trusted key lasts until about 0.78. Then switch to <i>Pre-programmed</i>: the devices agree perfectly, an analysis that trusts them sees a perfect key, and the Bell test shows there is none.</figcaption>
</figure>

For pairs with visibility $V$, a mixture of $|\Phi^+\rangle$ with white noise, every correlator shrinks by $V$, so $S = 2\sqrt2\, V$ and $Q = (1 - V)/2$. The device-independent key needs $V \gtrsim 0.857$; the trusted key needs only $V \gtrsim 0.78$. The difference is the price of not trusting the hardware.

::: pitfall "Any Bell violation certifies the key"
Only if every round counts. Photons are often lost, and if Alice and Bob discard the rounds where a detector did not click, local devices can choose when to click and fake a violation (Exercise 6). Device-independent protocols must assign an outcome to every round, which requires a high overall detection efficiency. This is the detection loophole of Bell tests, and it is why the 2022 experiments below used atoms and ions, whose entanglement is heralded so that every recorded round counts.
:::

## The 2022 experiments

Two experiments reported device-independent key distribution in 2022, in consecutive papers in the same issue of *Nature*.

- **Trapped ions.** David Nadlinger and colleagues in Oxford entangled two trapped-ion qubits linked by optical fibre, using an event-ready scheme that heralds each successful pair. They produced a complete key, with finite-statistics error correction and privacy amplification, whose secrecy rests only on quantum theory and the observed statistics.
- **Neutral atoms.** Wei Zhang and colleagues in Munich used two rubidium-87 atoms held by users 400 m apart, reaching a key rate of 0.07 per event in the asymptotic limit.

Both rates are far below those of commercial BB84 systems. The experiments matter as proofs of principle: secure keys from devices that need not be trusted.

::: lab Where this shows up
Device-independent ideas spread beyond key distribution. The same Bell-test reasoning certifies randomness, since outputs that violate CHSH cannot have been fixed in advance, and certifies the quantum states and measurements themselves, a property called self-testing. Lesson 7.6 uses it to let a classical client check two quantum servers that cannot talk to each other. Measurement-device-independent QKD (Lesson 7.1) takes a middle road: it trusts the sources but not the detectors, which is enough to close the most damaging attacks at much higher rates.
:::

## Summary

- E91 builds a key from entangled pairs and uses a CHSH test to detect eavesdropping; entanglement is monogamous, so strong correlation between Alice and Bob leaves none for Eve.
- With trusted devices, the entangled version is equivalent to BB84 (BBM92) and has the same key rate $1 - 2h(Q)$.
- Without trusted devices, a CHSH value above 2 still bounds Eve's knowledge, giving the device-independent key rate $1 - h(Q) - h\big((1 + \sqrt{(S/2)^2-1})/2\big)$.
- For noisy pairs with visibility $V$, the device-independent key needs $V \gtrsim 0.857$, against $0.78$ for trusted devices.
- Discarding lost rounds opens the detection loophole; the 2022 device-independent experiments used ions and atoms with heralded entanglement.

## Exercises

::: exercise 1 · Warm-up
Show that $|\Phi^+\rangle$ measured by both parties in the $x$ basis also gives equal bits. (Hint: rewrite $|\Phi^+\rangle$ in the $|\pm\rangle$ basis.)

::: solution
Using $|0\rangle = \frac{1}{\sqrt2}(|+\rangle + |-\rangle)$ and $|1\rangle = \frac{1}{\sqrt2}(|+\rangle - |-\rangle)$,$$\begin{aligned} |00\rangle + |11\rangle &= \tfrac12\big[(|+\rangle + |-\rangle)^{\otimes 2} + (|+\rangle - |-\rangle)^{\otimes 2}\big] \\ &= |{+}{+}\rangle + |{-}{-}\rangle. \end{aligned}$$ So $|\Phi^+\rangle = \frac{1}{\sqrt2}(|{+}{+}\rangle + |{-}{-}\rangle)$, and the $x$ results always agree.
:::
:::

::: exercise 2 · Warm-up
The pairs have visibility $V = 0.9$. Find $S$ and $Q$. Does this violate the CHSH inequality?

::: solution
$S = 2\sqrt2 \times 0.9 \approx 2.546$, above 2. $Q = (1 - 0.9)/2 = 5\%$.
:::
:::

::: exercise 3 · Core
Eve builds Alice's and Bob's devices. Each device holds a copy of a table that lists an output for every setting, and on the key setting both devices output the same bit from the table. What error rate do Alice and Bob see on key rounds? What is the largest CHSH value the devices can produce? Which analysis, BBM92 or device-independent, detects the attack?

::: solution
On key rounds both devices output the same bit, so $Q = 0$, and Eve, who wrote the table, knows every key bit. The devices are a local strategy of the kind studied in Lesson 1.9, so $S \leq 2$. An analysis that trusts the devices sees a perfect key. The device-independent analysis gives $r = 1 - 0 - h(\tfrac12) = 0$: no key, and the attack is caught.
:::
:::

::: exercise 4 · Core
Compute the device-independent key rate at $V = 0.95$ and compare it with $1 - 2h(Q)$.

::: solution
$Q = 0.025$ and $h(0.025) \approx 0.169$. $S = 2.687$, $S/2 = 1.3435$, $(S/2)^2 - 1 \approx 0.805$, whose square root is about $0.897$. Then $(1 + 0.897)/2 \approx 0.949$ and $h(0.949) = h(0.051) \approx 0.292$. So $r \approx 1 - 0.169 - 0.292 = 0.539$. The trusted rate is $1 - 2(0.169) \approx 0.663$.
:::
:::

::: exercise 5 · Core
Suppose the joint state of Alice, Bob and Eve is pure, $|\psi\rangle_{ABE}$, and the reduced state of Alice and Bob is exactly $|\Phi^+\rangle\langle\Phi^+|$. Show that $|\psi\rangle_{ABE} = |\Phi^+\rangle_{AB} \otimes |e\rangle_E$ for some state $|e\rangle$, and conclude that Eve's measurement results are independent of the key.

::: solution
Write the Schmidt decomposition of $|\psi\rangle$ across the cut $AB \mid E$: $|\psi\rangle = \sum_i \sqrt{\lambda_i}\, |u_i\rangle_{AB} |e_i\rangle_E$. The reduced state on $AB$ is $\sum_i \lambda_i |u_i\rangle\langle u_i|$. For this to equal the pure state $|\Phi^+\rangle\langle\Phi^+|$, only one $\lambda_i$ can be non-zero, with $|u_1\rangle = |\Phi^+\rangle$ up to a phase. So $|\psi\rangle = |\Phi^+\rangle |e_1\rangle$, a product. Whatever Eve measures on $|e_1\rangle$, the outcome distribution does not depend on Alice's and Bob's results.
:::
:::

::: exercise 6 · Challenge
Alice's and Bob's devices are local and share a random variable. Each round, the shared variable contains a guess $(x', y')$ of the two settings, uniformly random, and the four answers that win the CHSH game for those settings. Alice's device clicks only if its setting equals $x'$, and Bob's only if its setting equals $y'$. What is each device's detection efficiency? If rounds without two clicks are discarded, what winning probability and CHSH value do the kept rounds show?

::: solution
Each device clicks with probability ½, so each has efficiency 50%, and both click in a quarter of the rounds. In every round where both click, the settings equal the guessed ones, and the answers were chosen to win for those settings. So the kept rounds win with probability 1, which corresponds to $S = 4$, the algebraic maximum and beyond even quantum mechanics. Discarding no-click rounds lets purely local devices fake any violation. A device-independent protocol must count no-clicks as outcomes, which is why it needs efficient detectors.
:::
:::

::: exercise 7 · Challenge
Using the formula for $r$, show that the device-independent key changes sign between $Q = 7.0\%$ and $Q = 7.5\%$ for the visibility model. Explain in one or two sentences why this threshold is lower than BB84's 11%.

::: solution
At $Q = 0.07$: $V = 0.86$, $S \approx 2.432$, $\sqrt{(S/2)^2 - 1} \approx 0.692$, and $h(0.846) \approx 0.620$; with $h(0.07) \approx 0.366$, $r \approx 0.014$. At $Q = 0.075$: $V = 0.85$, $S \approx 2.404$, $\sqrt{(S/2)^2 - 1} \approx 0.667$, $h(0.834) \approx 0.650$, $h(0.075) \approx 0.384$, so $r \approx -0.034$. The sign changes in between, near 7.1%. The device-independent bound must hold for every device consistent with the observed statistics, including devices built by Eve, so it is more pessimistic than a bound that assumes the devices measure exactly the intended qubit observables.
:::
:::
