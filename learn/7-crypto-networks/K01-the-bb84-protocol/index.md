---
id: K01
title: The BB84 protocol
slug: bb84
headline: ["A key that announces its own theft:", "measuring a qubit in the wrong basis leaves a mark."]
dek: "BB84 lets two people who share no secret grow one, with security that rests on quantum mechanics instead of on the hardness of a mathematical problem. This lesson walks through the protocol step by step, shows why an eavesdropper must create errors, computes how much key survives, and explains what real systems add, and what attacks on real systems have taught."
keywords: ["BB84", "quantum key distribution", "QKD", "conjugate coding", "one-time pad", "sifting", "quantum bit error rate", "QBER", "intercept-resend attack", "information reconciliation", "privacy amplification", "Shor–Preskill bound", "authentication", "decoy states", "photon-number splitting", "detector blinding", "measurement-device-independent QKD"]
level: L1
minutes: 45
date: 2026-12-11
before: "Lesson 1.3 for measurement in different bases and Lesson 1.7 for the no-cloning theorem."
prereqs: [C03, C07]
objectives:
  - Run the BB84 protocol by hand, from random bits and bases to a sifted key
  - Show that an intercept-resend eavesdropper causes an error rate of 25% on the bits she touches
  - Turn a measured error rate into a secret key length using error correction and privacy amplification
  - Explain why authentication is still needed and how attacks on real hardware led to decoy states and measurement-device-independent protocols
posts: []
reading:
  - ref: bennett-brassard-1984
    where: "Sections I to III"
    why: "The original protocol, short and readable."
  - ref: shor-preskill-2000
    where: "The introduction and the final protocol"
    why: "The security proof that gives the 11% threshold."
  - ref: scarani-2009
    where: "Sections I and II"
    why: "A thorough review of what security means for real QKD systems."
  - ref: lydersen-2010
    where: "The whole letter"
    why: "How commercial systems were attacked through their detectors."
quiz:
  - q: "In BB84, Alice and Bob keep a bit only when what happens?"
    options: ["Bob's bit equals Alice's", "Eve did not intercept the photon", "They used the same basis", "The photon arrived on time"]
    answer: 2
    why: "After the transmission they announce their bases, keep their bits secret and discard the positions where the bases differ."
  - q: "An eavesdropper intercepts every photon, measures in a random basis and resends what she saw. What error rate appears in the sifted key?"
    options: ["0%", "50%", "25%", "11%"]
    answer: 2
    why: "Half the time she picks the wrong basis; then Bob's result is random, wrong half the time. ½ × ½ = ¼."
  - q: "Why can Alice and Bob not simply assume that errors come from a noisy channel?"
    options: ["Because channels are never noisy", "Because the no-cloning theorem forbids noise", "Because noise makes the key longer", "Because errors from noise and from an eavesdropper look the same, so all errors must be treated as information Eve may have"]
    answer: 3
    why: "Security proofs give Eve credit for every error; the cost appears as a shorter key."
  - q: "What does privacy amplification do?"
    options: ["Corrects the errors in the key", "Compresses the corrected key with a random hash so that Eve's partial knowledge becomes negligible", "Encrypts the classical messages", "Increases the photon rate"]
    answer: 1
    why: "Hashing to a shorter string removes the information Eve could have, at a rate fixed by the error rate."
  - q: "Which attack exploits the detectors of real QKD systems?"
    options: ["Grover search on the key", "Shor's algorithm", "Bright-light blinding, which makes avalanche photodiodes respond like classical detectors that Eve controls", "Cloning the photons"]
    answer: 2
    why: "Lydersen and colleagues showed in 2010 that commercial systems could be remote-controlled this way, without errors."
---

In December 1984, at a conference in Bangalore, India, Charles Bennett of IBM and Gilles Brassard of the Université de Montréal presented a way for two people to agree on a secret key over a public channel, with security that no advance in mathematics or computing could undo. The idea grew from an older one. Stephen Wiesner had described "conjugate coding", banknotes that could not be counterfeited because they stored information in two incompatible bases. His paper was written years before it was finally published, in 1983.
{: .lead-in }

Bennett and Brassard's protocol, now called **BB84**, uses the same two bases for a different purpose. A spy who reads a photon in the wrong basis changes it, and the change shows up as errors that the two honest parties can count. It was the first quantum key distribution protocol, and most later protocols are variations on it.

## Why distribute a key

The **one-time pad** encrypts a message by adding a random key to it bit by bit, modulo 2. If the key is truly random, as long as the message and never reused, the ciphertext reveals nothing: this is proven, not assumed. The difficulty is getting the same random key to both ends. Public-key methods such as RSA solve this by relying on problems believed to be hard, and Shor's algorithm (Lesson 2.5) breaks the ones in use today (Lesson 7.3). **Quantum key distribution** (QKD) solves it with physics.

## The protocol

Alice encodes bits in single photons, using one of two bases (Lesson 1.3):

<div class="table-wrap" markdown="1">

| Basis | Bit 0 | Bit 1 |
|---|---|---|
| $+$ (along $z$) | $\lvert 0\rangle$ | $\lvert 1\rangle$ |
| $\times$ (along $x$) | $\lvert +\rangle$ | $\lvert -\rangle$ |

</div>

1. **Send.** For each photon Alice picks a random bit and a random basis, and sends the matching state.
2. **Measure.** Bob picks a random basis for each photon and measures. If he chose Alice's basis, he gets her bit. If not, his result is random.
3. **Sift.** Over a public channel they announce their bases, keeping their bits secret, and keep only the positions where the bases matched: about half.
4. **Estimate errors.** They reveal a random sample of the kept bits and compare. The fraction that disagree is the **quantum bit error rate** (QBER), $Q$. The revealed bits are discarded.
5. **Correct errors.** They run a classical error-correction protocol over the public channel, revealing some parity information, until their strings agree.
6. **Amplify privacy.** They apply the same randomly chosen hash function to compress the corrected string into a shorter one about which Eve knows essentially nothing.

## Why eavesdropping shows

Eve cannot copy an unknown photon (Lesson 1.7), so to learn anything she must measure it. Suppose she intercepts a photon, measures it in a random basis and sends Bob a new photon in the state she found. Half the time her basis matches Alice's: she learns the bit and Bob notices nothing. The other half, she sends a state of the wrong basis, and on the sifted positions Bob's result is then random, wrong with probability ½. So each intercepted, sifted bit is wrong with probability
$$\tfrac12 \times \tfrac12 = \tfrac14 .$$

If Eve intercepts a fraction $f$ of the photons, she adds about $f/4$ to the error rate, and knows about $f/2$ of the sifted bits. Every bit she learns costs her half an error.

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="bb84"><p class="wg-alt">Interactive BB84 simulation. Sliders set the share of photons that an eavesdropper intercepts and resends, from 0 to 100%, the error rate of the channel, from 0 to 10%, and the number of photons, from 100 to 100,000; a button sends a fresh batch. A table shows the first 12 photons: Alice's bit and basis, the photon's polarisation, Eve's basis where she intercepted, Bob's basis and bit, and whether the bit was kept, with errors marked. A chart plots the error rate in the kept bits against Eve's share: the expected line, the measured point with its error bar, and a shaded region above 11% where no secret key can be distilled. Readouts give the measured error rate and the length of the secret key after privacy amplification, or "abort".</p></div>
<figcaption><b>Try it.</b> With no eavesdropper and a 1% channel, about 82% of the kept bits survive as secret key. Let Eve intercept 20% of the photons: the error rate rises to about 6% and the key shrinks to about a third. At around 40% the error rate reaches 11% and the key vanishes. Look at the table for photons where Eve's basis is marked and Bob's bit turns red.</figcaption>
</figure>

## From error rate to key

Alice and Bob cannot tell whether errors come from a noisy fibre or from Eve, so a security proof must assume the worst: every error is a sign of eavesdropping. Peter Shor and John Preskill gave a simple proof in 2000, by relating BB84 to an entanglement-purification protocol built from CSS codes (Lesson 4.5).

::: result Secret key rate of BB84
Against any attack allowed by quantum mechanics, BB84 with error rate $Q$ in both bases yields a secret key of length about
$$r = 1 - 2h(Q)$$
per sifted bit, where $h(Q) = -Q\log_2 Q - (1-Q)\log_2(1-Q)$ is the binary entropy. One $h(Q)$ pays for error correction and one for privacy amplification. The rate is positive only for $Q$ below about 11%.
:::

Above 11% the protocol aborts: Alice and Bob conclude that they cannot produce a key Eve does not know, and they learn this before any message is sent. Eve can always deny them a key by cutting the fibre; what she cannot do is learn a key they then use.

::: pitfall "QKD is unconditionally secure, so a QKD link cannot be broken"
The proofs assume that the devices behave as modelled and that the public channel is **authenticated**. Without authentication, Eve can pretend to be Bob to Alice and Alice to Bob. Authentication needs a short shared secret to start with, so QKD expands an existing key rather than creating one from nothing. And real devices deviate from their models: in 2010 Lars Lydersen and colleagues showed that bright light could blind the detectors of two commercial systems and let an eavesdropper control their outputs without causing errors.
:::

## Real systems

The first demonstration, by Bennett and colleagues, sent photons across a table-top apparatus. Modern systems use attenuated laser pulses in optical fibre and face three practical issues.

**Multi-photon pulses.** A laser pulse sometimes holds two photons. Eve could split one off and keep it, learning the bit once the basis is announced, without causing errors. **Decoy states**, proposed by Won-Young Hwang and developed by Hoi-Kwong Lo, Xiongfeng Ma and Kai Chen, randomly vary the pulse intensity so that this attack shows up in the statistics (Exercise 7).

**Detectors.** **Measurement-device-independent QKD**, proposed by Lo, Marcos Curty and Bing Qi in 2012, has both Alice and Bob send photons to an untrusted relay that performs a Bell measurement, which removes every attack on the detectors.

**Loss.** Fibre absorbs light exponentially with distance, and no amplifier can boost a quantum signal without destroying it. In 2018 Alberto Boaron and colleagues distributed secret keys over 421 km of ultralow-loss fibre, at 6.5 bits per second over 405 km. Going much further needs satellites or quantum repeaters (Lesson 7.5).

::: lab Where this shows up
QKD is deployed in metropolitan networks and on some long-distance trunk links, usually alongside classical encryption. Its role is debated: national security agencies in several countries have recommended post-quantum cryptography (Lesson 7.4) over QKD for most uses, citing the need for special hardware and the gap between security proofs and devices. The ideas of BB84 reach further than key distribution: the same conjugate-basis tests appear in certified randomness, in blind computing (Lesson 7.6) and in the device-independent protocols of Lesson 7.2.
:::

## Summary

- The one-time pad is perfectly secure given a shared random key; QKD distributes such keys with security based on quantum mechanics.
- In BB84 Alice sends random bits in random bases, Bob measures in random bases, and they keep the positions where the bases match.
- An intercept-resend eavesdropper causes errors on a quarter of the sifted bits she touches, and every error is charged to her.
- Error correction and privacy amplification turn a sifted key with error rate $Q$ into $1 - 2h(Q)$ secret bits per bit, positive below about 11%.
- Real systems need authentication, decoy states against multi-photon pulses and care with detectors; loss limits the distance.

## Exercises

::: exercise 1 · Warm-up
Alice sends 10,000 photons and nothing is lost. About how many bits survive sifting? If they reveal 10% of those to estimate the error rate, how many remain?

::: solution
Bob's basis matches Alice's with probability ½, so about 5,000 bits are kept. Revealing 500 leaves about 4,500 for error correction and privacy amplification.
:::
:::

::: exercise 2 · Warm-up
Alice sends $|+\rangle$. Bob measures in the $+$ basis. What does he get, and is this position kept?

::: solution
$|+\rangle = \frac{1}{\sqrt2}(|0\rangle + |1\rangle)$, so he gets 0 or 1 with probability ½ each. Alice used the $\times$ basis and Bob the $+$ basis, so the position is discarded at sifting.
:::
:::

::: exercise 3 · Core
Eve intercepts every photon but always measures in the $+$ basis. What error rate does she cause on the sifted bits, and what fraction of them does she know?

::: solution
On positions where Alice used $+$ (half of the sifted ones), Eve gets the bit and resends it correctly: no error, full knowledge. Where Alice used $\times$, Eve's $+$ result is random and she resends a $+$ state; Bob, measuring in $\times$, gets a random result, wrong half the time. So the error rate is $\frac12 \times \frac12 = 25\%$ and she knows half the sifted bits, the same as with random bases. Fixing her basis does not help her.
:::
:::

::: exercise 4 · Core
The measured error rate is 3%. Compute $h(0.03)$ and the secret fraction $1 - 2h(Q)$. How many secret bits do 100,000 sifted bits give?

::: solution
The two terms of $h(0.03)$ are $-0.03\log_2 0.03 \approx 0.152$ and $-0.97\log_2 0.97 \approx 0.043$, so $h(0.03) \approx 0.194$. Then $r \approx 1 - 0.389 = 0.611$, and 100,000 sifted bits give about 61,000 secret bits. (Finite-size effects reduce this further in practice.)
:::
:::

::: exercise 5 · Core
Why must Alice and Bob announce bases only after Bob has measured? What could Eve do if Alice announced her bases before sending?

::: solution
If Eve knew each photon's basis in advance, she could measure in the right basis every time, learn every bit and resend the exact state, causing no errors. Announcing afterwards means Eve must commit to a measurement while still ignorant of the basis, which is what forces the disturbance.
:::
:::

::: exercise 6 · Challenge
Eve intercepts a fraction $f$ of the photons with random bases. Show that she knows about $f/2$ of the sifted bits while the error rate rises by $f/4$. With a 1% channel error, find the $f$ at which the expected error rate reaches 11%.

::: solution
On a sifted position Eve intercepted (probability $f$), she guessed Alice's basis with probability ½ and then knows the bit: $f/2$. She causes an error with probability ¼ on intercepted positions: $f/4$. With channel error $e$, the total is $Q = q(1-e) + (1-q)e$ with $q = f/4$. Setting $Q = 0.11$ and $e = 0.01$: $0.99q + 0.01(1-q) = 0.11$, so $0.98q = 0.10$, $q \approx 0.102$, and $f \approx 0.41$. The widget's key vanishes at about this value.
:::
:::

::: exercise 7 · Challenge
A laser pulse with mean photon number $\mu$ holds $n$ photons with Poisson probability $e^{-\mu}\mu^n/n!$. For $\mu = 0.1$, what fraction of non-empty pulses hold two or more photons? Suppose the channel transmits only 1% of single photons. Explain why Eve, who can replace the channel with a perfect one, could then make every detected pulse a multi-photon pulse, and how varying $\mu$ at random (decoy states) exposes her.

::: solution
$P(n \geq 1) = 1 - e^{-0.1} \approx 0.0952$; $P(n \geq 2) = 1 - 1.1\,e^{-0.1} \approx 0.00468$. So about 4.9% of non-empty pulses are multi-photon. Bob expects about 1% of single-photon pulses to arrive. Eve can block single-photon pulses, split one photon off each multi-photon pulse, and send the rest to Bob over her lossless line; the 4.9% of multi-photon pulses she forwards exceed the 1% detection rate Bob expects, so he sees the right count and no errors, while Eve holds a copy of every detected bit. Decoy pulses with different $\mu$ have different multi-photon fractions. Eve cannot tell a decoy from a signal pulse with the same photon number, so her strategy changes the detection rates of the decoy and signal classes differently, and Alice and Bob detect the mismatch.
:::
:::
