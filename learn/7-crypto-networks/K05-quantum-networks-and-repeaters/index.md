---
id: K05
title: Quantum networks and repeaters
slug: quantum-repeaters
headline: ["Light fades exponentially in fibre,", "and a quantum signal cannot simply be amplified."]
dek: "Every quantum link loses photons exponentially with distance, and the no-cloning theorem rules out the amplifiers that classical networks rely on. This lesson derives the limit on any direct link, shows how entanglement swapping and quantum memories break it in principle, and describes the first multi-node networks and what still stands between them and a quantum internet."
keywords: ["quantum network", "quantum internet", "quantum repeater", "fibre loss", "transmittance", "PLOB bound", "repeaterless bound", "twin-field QKD", "entanglement swapping", "entanglement purification", "quantum memory", "heralded entanglement", "BDCZ", "DLCZ", "NV centre", "silicon-vacancy centre", "satellite"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 1.8 on teleportation and Lesson 7.2 on entanglement-based key distribution."
prereqs: [C08, K02]
objectives:
  - Compute fibre transmission over a given distance and the repeaterless bound on any direct link
  - Explain entanglement swapping and derive the state it produces
  - Explain how a chain of repeaters with quantum memories changes the scaling of rate with distance, and why the memories must wait
  - Describe the stages of a quantum network and the experiments that have reached the first of them
posts: []
reading:
  - ref: plob-2017
    where: "The introduction and the results for the lossy channel"
    why: "The proof that no direct link beats −log₂(1 − η)."
  - ref: bdcz-1998
    where: "The whole letter"
    why: "The original quantum repeater: swapping and purification, nested."
  - ref: wehner-2018
    where: "The stages of development"
    why: "A roadmap from key distribution to a full quantum internet."
  - ref: pompili-2021
    where: "The introduction and the protocols"
    why: "The first three-node network with entanglement swapping on demand."
quiz:
  - q: "Standard fibre loses about 0.2 dB per km. What fraction of photons survives 100 km?"
    options: ["1%", "10%", "20%", "0.1%"]
    answer: 0
    why: "100 km × 0.2 dB/km = 20 dB, a factor of 10² = 100."
  - q: "Why can quantum signals not be amplified like classical ones?"
    options: ["An amplifier would copy an unknown quantum state, which the no-cloning theorem forbids", "Amplifiers are too noisy", "Photons are too fast", "Fibre absorbs amplified light"]
    answer: 0
    why: "Classical repeaters measure and resend or amplify; neither preserves an unknown quantum state."
  - q: "What does entanglement swapping do?"
    options: ["Copies an entangled pair", "Swaps two qubits inside a computer", "Converts entanglement into a classical key", "Measures the middle qubits of two pairs in the Bell basis, leaving the outer qubits entangled though they never interacted"]
    answer: 3
    why: "It is teleportation of one half of an entangled pair."
  - q: "Twin-field QKD has a key rate that scales as what function of the transmittance η?"
    options: ["η²", "√η", "η", "Independent of η"]
    answer: 1
    why: "Both parties send light to a middle station, so each signal crosses half the distance: the same scaling as a single repeater node, without memories."
  - q: "Why do repeaters need quantum memories?"
    options: ["To store the key", "To slow down light", "So that a pair created in one segment can wait until the neighbouring segment succeeds, instead of all segments having to succeed at once", "To amplify the signal"]
    answer: 2
    why: "Without memories, all segments must succeed in the same attempt, and the rate falls as fast as for a direct link."
---

Classical networks handle loss with a simple trick. Every few tens of kilometres along an undersea cable, an amplifier boosts the signal, copying noise and all, and the internet runs across oceans. Quantum signals cannot be treated this way: an amplifier that copied an unknown qubit would be a cloning machine, which Lesson 1.7 ruled out. Measure-and-resend fails for the same reason, and it would also destroy the very correlations that make quantum key distribution secure.
{: .lead-in }

So a quantum link loses photons exponentially, and nothing on the link itself can stop it. The way around is the one that teleportation suggests: instead of sending the quantum state across the whole distance, distribute entanglement over short pieces and join the pieces. A device that does this is called a **quantum repeater**.

## Loss in fibre

Telecom fibre at its best wavelength, near 1550 nm, loses about 0.2 dB per km. A loss of $D$ decibels means a transmittance $\eta = 10^{-D/10}$, so over $L$ km
$$\eta = 10^{-0.2L/10} = 10^{-L/50}.$$
Each 50 km cuts the transmitted light by a factor of ten: 1% survives 100 km, and $10^{-10}$ survives 500 km.

How fast can two parties generate secret key, or entanglement, over a lossy channel with any protocol at all, using unlimited classical communication but no intermediate stations? Stefano Pirandola, Riccardo Laurenza, Carlo Ottaviani and Leonardo Banchi answered in 2017.

::: result Repeaterless bound
Over a pure-loss channel of transmittance $\eta$, no protocol can generate more than
$$-\log_2(1 - \eta) \approx 1.44\,\eta \quad (\eta \ll 1)$$
secret bits or entangled bits per use of the channel. This is called the PLOB bound, after the authors' initials.
:::

The rate is proportional to $\eta$ and so falls exponentially with distance. At a clock rate of 1 GHz the bound allows about 0.14 bits per second over 500 km and one bit every few thousand years over 1,000 km (Exercise 3).

## Entanglement swapping

Suppose Alice shares a Bell pair with a middle station C, and C shares another with Bob. C holds two qubits, one from each pair, and measures them in the Bell basis. The outer qubits, held by Alice and Bob, are now entangled, although they never interacted. This is **entanglement swapping**, proposed by Marek Żukowski, Anton Zeilinger, Michael Horne and Artur Ekert in 1993 and demonstrated with photons by Jian-Wei Pan and colleagues in 1998. It is teleportation (Lesson 1.8) applied to half of an entangled pair: C teleports the state of its first qubit, and with it the entanglement with Alice, onto Bob's qubit.

::: result Swapping identity
With qubits $A, C_1$ in one pair and $C_2, B$ in the other,
$$|\Phi^+\rangle_{AC_1}|\Phi^+\rangle_{C_2B} = \tfrac12 \sum_{\beta} |\beta\rangle_{C_1C_2}\, |\beta\rangle_{AB},$$
where the sum runs over the four Bell states. So C's Bell outcome $\beta$ leaves Alice and Bob in the same Bell state $\beta$, which a Pauli correction turns into $|\Phi^+\rangle$ (Exercise 4).
:::

## Repeaters

Divide a link of length $L$ into $n$ segments. Each segment tries to create a pair over distance $L/n$, succeeding with probability $\eta^{1/n}$. The trick is **quantum memory**: a segment that succeeds holds its pair until its neighbours also succeed, then the stations swap. Without memories, every segment would have to succeed in the same attempt, with probability $(\eta^{1/n})^n = \eta$, no better than direct transmission.

Real swaps and memories are imperfect, and errors build up with each swap. Hans Briegel, Wolfgang Dür, Ignacio Cirac and Peter Zoller showed in 1998 how to nest swapping with **entanglement purification**, which distils fewer good pairs from many noisy ones, so that the fidelity stays high while the resources grow only polynomially with distance. Lu-Ming Duan, Mikhail Lukin, Cirac and Zoller proposed in 2001 a version built from atomic ensembles and linear optics; Nicolas Sangouard and colleagues reviewed it and its successors in 2011.

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="repeater"><p class="wg-alt">Interactive chart of rate against distance in fibre, on a logarithmic scale from 1 down to 10 to the minus 22 bits per channel use, for distances from 10 to 1,000 km. A white curve shows the repeaterless bound, minus log base 2 of one minus the transmittance, which falls by a factor of ten every 50 km. Buttons choose 1, 2, 4, 8 or 16 segments; for more than one, a green curve shows a toy repeater chain with ideal memories, whose rate is the transmittance to the power one over n, times the swap success probability for each of the log base 2 of n levels of swapping. Sliders set the distance and the swap success. Readouts give both rates and the time per bit at a 1 GHz clock.</p></div>
<figcaption><b>Try it.</b> At 500 km with no repeater, one bit takes several seconds at 1 GHz. Choose 4 segments: the rate rises by about seven orders of magnitude. Now lower the swap success to 0.6 and go back to 100 km: past a point, more segments cost more in failed swaps than they save in loss. The toy model ignores memory errors and waiting time, which make real repeaters much harder.</figcaption>
</figure>

::: pitfall "A satellite or a twin-field link is a repeater"
Neither stores quantum states. A satellite beats fibre because loss in free space grows with the square of the distance instead of exponentially, and most of the path is vacuum: Juan Yin and colleagues distributed entanglement from the Micius satellite to stations 1,200 km apart in 2017. **Twin-field QKD**, proposed by Marco Lucamarini, Zhiliang Yuan, James Dynes and Andrew Shields in 2018, has both parties send light to a middle station, so each signal crosses half the distance and the rate scales as $\sqrt{\eta}$, beating the PLOB bound without memories. Both are valuable, and both stop there: to go further, or to deliver entanglement for uses other than key, you need memories.
:::

## Toward a quantum internet

Stephanie Wehner, David Elkouss and Ronald Hanson described the development of a quantum internet in stages, from trusted-node key distribution, through networks that deliver entanglement between any two users on demand, to networks of fault-tolerant quantum computers. Recent experiments reach the early stages.

- **Memory-enhanced communication.** In 2020 Mihir Bhaskar and colleagues used a single spin memory in a diamond nanophotonic resonator to perform asynchronous Bell measurements, giving a four-fold increase in the secret key rate of measurement-device-independent QKD over direct transmission with the same loss.
- **A three-node network.** In 2021 Matteo Pompili and colleagues in Delft linked three nodes based on diamond qubits, with a memory qubit and real-time feed-forward, and ran two protocols without post-selection: a genuinely three-party entangled state across all nodes, and entanglement swapping through the middle node.

H. Jeff Kimble's 2008 review set out the idea of a quantum internet built from quantum nodes linked by quantum channels. The hardware problems are the ones of Part 5: efficient interfaces between matter qubits and telecom photons, memories that last longer than the waiting time, and operations good enough to purify.

::: lab Where this shows up
Most deployed QKD networks today join links with **trusted nodes**: each node decrypts and re-encrypts the key, so it must be secure itself. Repeaters would remove that trust. Beyond key distribution, distributed entanglement would let separate quantum processors work together as one, link clocks and telescopes with quantum-enhanced precision, and give clients blind access to remote quantum computers (Lesson 7.6). Each use needs a different rate and fidelity, which is why network designers think in terms of the application first.
:::

## Summary

- Fibre transmits $\eta = 10^{-L/50}$ over $L$ km at 0.2 dB/km; no direct link of any kind beats $-\log_2(1-\eta) \approx 1.44\,\eta$ bits per use.
- Amplifiers and measure-and-resend are ruled out by no-cloning; repeaters instead distribute entanglement over short segments and join them.
- Entanglement swapping, a Bell measurement on the inner qubits of two pairs, leaves the outer qubits in a Bell state.
- With memories that wait for the slowest segment, a chain of $n$ segments replaces $\eta$ by roughly $\eta^{1/n}$, at the cost of swap failures and errors that purification must remove.
- Satellites and twin-field QKD extend range without memories; the first memory-based nodes and a three-node network were demonstrated in 2020 and 2021.

## Exercises

::: exercise 1 · Warm-up
At 0.2 dB/km, what is the transmittance over 50 km, 250 km and 750 km?

::: solution
$\eta = 10^{-L/50}$: $10^{-1} = 0.1$, $10^{-5}$ and $10^{-15}$.
:::
:::

::: exercise 2 · Warm-up
A classical optical repeater could detect each photon's polarisation and send a fresh photon with the same polarisation. Why does this not work for a BB84 photon, even if the repeater is honest?

::: solution
The repeater does not know the basis. Measuring in the wrong basis randomises the bit, so it would add 25% errors to the sifted key, exactly like the intercept-resend eavesdropper of Lesson 7.1. More generally, any device that could reproduce an unknown state would violate the no-cloning theorem.
:::
:::

::: exercise 3 · Core
Use $-\log_2(1-\eta) \approx 1.44\,\eta$ and a clock of $10^9$ channel uses per second. How many bits per second can any direct link deliver over 500 km? How long does one bit take over 1,000 km?

::: solution
At 500 km, $\eta = 10^{-10}$, so at most $1.44 \times 10^{-10} \times 10^9 \approx 0.14$ bits per second, one bit every 7 seconds. At 1,000 km, $\eta = 10^{-20}$, so $1.44 \times 10^{-11}$ bits per second: one bit every $7 \times 10^{10}$ seconds, about 2,200 years.
:::
:::

::: exercise 4 · Core
Verify the swapping identity by writing both sides in the computational basis. Then, if C's outcome is $|\Psi^+\rangle = \frac{1}{\sqrt2}(|01\rangle + |10\rangle)$, which correction must Bob apply to obtain $|\Phi^+\rangle_{AB}$?

::: solution
The left side is $\tfrac12 \sum_{i,j} |i\rangle_A |i\rangle_{C_1} |j\rangle_{C_2} |j\rangle_B$. On the right, writing $C_1C_2$ first and $AB$ second,$$\begin{aligned} |\Phi^+\rangle|\Phi^+\rangle + |\Phi^-\rangle|\Phi^-\rangle &= |00\rangle|00\rangle + |11\rangle|11\rangle, \\ |\Psi^+\rangle|\Psi^+\rangle + |\Psi^-\rangle|\Psi^-\rangle &= |01\rangle|01\rangle + |10\rangle|10\rangle. \end{aligned}$$ So the right side is $\tfrac12 \sum_{i,j} |ij\rangle_{C_1C_2}|ij\rangle_{AB}$, the same as the left. For outcome $\Psi^+$, Alice and Bob hold $|\Psi^+\rangle$; Bob applies $X$, which maps $|01\rangle + |10\rangle$ to $|00\rangle + |11\rangle$.
:::
:::

::: exercise 5 · Core
Twin-field QKD scales as $\sqrt{\eta}$. Over 500 km, compare $\sqrt{\eta}$ with $1.44\,\eta$. At what distance does the twin-field scaling at least match the PLOB bound, ignoring constant factors?

::: solution
At 500 km, $\sqrt{\eta} = 10^{-5}$ against $1.44 \times 10^{-10}$, five orders of magnitude more. Ignoring constants, $\sqrt{\eta} \geq \eta$ for every $\eta \leq 1$; in practice twin-field protocols carry smaller constant factors and extra noise, so their advantage appears only at long distances, which is where the experiments since 2018 have aimed.
:::
:::

::: exercise 6 · Challenge
In the widget's toy model the rate with $n$ segments is $R(n) = \eta^{1/n} p^{\log_2 n}$. With $\eta = 10^{-L/50}$, find the $n$ that maximises $R$ by treating $n$ as continuous. Evaluate it for $L = 500$ km with $p = 0.5$ and with $p = 0.9$.

::: solution
$\ln R = -\frac{L \ln 10}{50 n} + \frac{\ln n}{\ln 2}\ln p$. Setting the derivative to zero: $\frac{L\ln 10}{50 n^2} + \frac{\ln p}{n \ln 2} = 0$, so $n^* = \frac{L \ln 10}{50} \cdot \frac{\ln 2}{-\ln p}$. For $L = 500$, $\frac{L\ln 10}{50} \approx 23.0$. With $p = 0.5$, $n^* \approx 23$; with $p = 0.9$, $\ln 2 / (-\ln 0.9) \approx 6.6$ and $n^* \approx 150$. Better swaps favour more, shorter segments. Real designs face other limits, memory lifetime above all.
:::
:::

::: exercise 7 · Challenge
In a two-segment repeater, each segment succeeds with probability $q$ per attempt, and each attempt takes time $\tau$. Show that the expected number of attempts until both have succeeded, with memory holding the first success, is $\frac{2}{q} - \frac{1}{2q - q^2} \approx \frac{1.5}{q}$ for small $q$. Over 500 km with 250 km segments, $q = \eta^{1/2} = 10^{-5}$, and each attempt needs a signal to travel 250 km in fibre, at about $2 \times 10^5$ km/s. Roughly how long must a memory hold its qubit?

::: solution
Let $T_1, T_2$ be the attempts at which the two segments first succeed, each geometric with mean $1/q$. Then $E[\max] = E[T_1] + E[T_2] - E[\min]$, and $\min(T_1, T_2)$ is geometric with success probability $1 - (1-q)^2 = 2q - q^2$. So $E[\max] = \frac{2}{q} - \frac{1}{2q - q^2} \approx \frac{2}{q} - \frac{1}{2q} = \frac{1.5}{q}$. With $q = 10^{-5}$ that is $1.5 \times 10^5$ attempts. Each attempt takes at least $250 / (2 \times 10^5)$ s $= 1.25$ ms, so the wait is about 190 seconds. The first memory must hold its qubit for minutes, long compared with the coherence of most quantum memories in use, which is why memory lifetime and multiplexing many attempts in parallel are central to repeater research.
:::
:::
