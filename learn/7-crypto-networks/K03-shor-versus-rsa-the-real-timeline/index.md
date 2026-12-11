---
id: K03
title: "Shor versus RSA: the real timeline"
slug: shor-vs-rsa
headline: ["The threat arrives before the machine:", "traffic recorded today can be read once the machine exists."]
dek: "Shor's algorithm breaks RSA and elliptic-curve cryptography, the public-key systems that protect almost every connection on the internet. No machine can run it at that scale yet. This lesson separates what is known from what is guessed: what the attack would cost, how the estimates have fallen, what classical computers can do, and why the deadline for changing cryptography depends on how long secrets must last."
keywords: ["RSA", "elliptic-curve cryptography", "Shor's algorithm", "cryptographically relevant quantum computer", "harvest now, decrypt later", "Mosca's inequality", "number field sieve", "RSA-250", "resource estimates", "Gidney–Ekerå", "NIST IR 8547", "Grover's algorithm", "AES", "migration"]
level: L1
minutes: 35
date: 2026-12-11
before: "Lesson 2.5 on Shor's algorithm. Lesson 2.12 on resource estimation helps but is not required."
prereqs: [A05]
objectives:
  - Explain how RSA and elliptic-curve cryptography depend on factoring and discrete logarithms, and why Shor's algorithm breaks both
  - Compare classical factoring records with the published quantum resource estimates for RSA-2048 and for elliptic curves
  - Apply Mosca's inequality to decide when a system must move to quantum-safe cryptography
  - Distinguish the urgency for key exchange from that for signatures, and the effect of Grover's algorithm on symmetric keys
posts: []
reading:
  - ref: rivest-1978
    where: "Sections I to IV"
    why: "The original RSA paper, short and clear."
  - ref: gidney-ekera-2021
    where: "The introduction and the summary table"
    why: "The estimate that set the reference point: 20 million noisy qubits, 8 hours."
  - ref: gidney-2025
    where: "The abstract and introduction"
    why: "The same task with under a million qubits, and where the savings came from."
  - ref: mosca-2018
    where: "The section on the timeline"
    why: "The x + y > z argument in its author's words."
quiz:
  - q: "Which public-key systems does Shor's algorithm break?"
    options: ["Only RSA", "All encryption", "AES and SHA-256", "RSA, Diffie–Hellman and elliptic-curve cryptography"]
    answer: 3
    why: "Factoring and discrete logarithms, in finite fields or on elliptic curves, are both instances of the hidden subgroup problem that Shor's algorithm solves."
  - q: "In Mosca's inequality, what does x stand for?"
    options: ["The number of qubits", "How long the data must stay secret", "The time until a quantum computer exists", "The key length"]
    answer: 1
    why: "x is the shelf life of the secret, y the migration time and z the time until a cryptographically relevant quantum computer."
  - q: "Why is key exchange more urgent than signatures?"
    options: ["Signatures are already quantum-safe", "Key exchange is slower", "Recorded key exchanges can be broken later to decrypt old traffic, while a forged signature only matters while the key is still trusted", "Signatures use AES"]
    answer: 2
    why: "Harvest now, decrypt later threatens confidentiality retroactively; signatures must only be replaced before a quantum computer can forge them."
  - q: "How did the 2025 RSA-2048 estimate compare with the 2019 one?"
    options: ["Fewer qubits, more time: under a million qubits, under a week", "More qubits, less time", "Same qubits, same time", "It showed RSA-2048 is safe"]
    answer: 0
    why: "Gidney traded time for space: 20 times fewer qubits, a runtime of days instead of hours, under the same hardware assumptions."
  - q: "What does Grover's algorithm do to AES-256?"
    options: ["Breaks it in polynomial time", "Nothing at all", "Turns it into RSA", "Reduces brute-force search to about 2¹²⁸ steps, still far out of reach"]
    answer: 3
    why: "Grover gives only a square-root speed-up for key search, and it parallelises poorly."
---

In August 1977 Martin Gardner's column in *Scientific American* described a new cipher from three researchers at MIT and printed a 129-digit challenge number for readers to factor. The cipher was RSA, published in full the next year by Ronald Rivest, Adi Shamir and Leonard Adleman. The challenge number held for seventeen years, until a team of volunteers using some 1,600 computers factored it in April 1994. That same year Peter Shor showed that a quantum computer could factor such numbers in polynomial time.
{: .lead-in }

That gap, between what an algorithm can do in principle and what a machine can do this year, is where every argument about quantum cryptanalysis takes place. This lesson lays out what is known about both sides, and why the answer to "when?" matters less than it seems.

## What Shor breaks

**RSA** picks two large primes $p$ and $q$ and publishes $n = pq$ with an exponent $e$. Encryption is $c = m^e \bmod n$. Decryption needs $d$ with $ed \equiv 1 \pmod{(p-1)(q-1)}$, and computing $d$ from $n$ and $e$ is as hard as factoring $n$. **Diffie–Hellman** and **elliptic-curve cryptography** (ECC) rest instead on the discrete logarithm: given $g$ and $g^a$ in a group, find $a$.

Shor's algorithm (Lesson 2.5) solves both problems in polynomial time, because both reduce to finding a period. So a large enough quantum computer breaks every public-key system in wide use: RSA, Diffie–Hellman, elliptic-curve Diffie–Hellman (ECDH) for key exchange, and RSA and ECDSA signatures.

**Symmetric cryptography** fares differently. Block ciphers such as AES and hash functions such as SHA-256 have no hidden period. The best known quantum attack on them is Grover search (Lesson 2.6), which finds a $k$-bit key in about $2^{k/2}$ steps instead of $2^k$. Grover's steps run one after another and parallelise poorly, so the standard response is to use 256-bit keys where secrets must last.

## The classical baseline

The best classical factoring method, the general number field sieve, runs in time that grows like $\exp\!\big(c\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\big)$: faster than exponential in the number of digits, slower than any polynomial. In February 2020 Paul Zimmermann announced, for a team of six, the factorisation of RSA-250, a number of 829 bits, after about 2,700 core-years of computing. In their paper on the previous records, the 795-bit RSA-240 and a discrete logarithm of the same size, Fabrice Boudot and colleagues found that the discrete logarithm was not much harder than the factorisation.

A 2048-bit RSA modulus has 617 decimal digits. The sieve's growth makes it far beyond any classical computer (Exercise 6), which is why it is the standard size today.

## The quantum estimates

How large must a quantum computer be? Lesson 2.12 explains how such estimates are built. The headline numbers for RSA-2048, under the same assumptions about hardware (a square grid of qubits, 0.1% gate error, a 1 µs surface-code cycle and a 10 µs reaction time):

<div class="table-wrap" markdown="1">

| Target | Estimate | Physical qubits | Time |
|---|---|---|---|
| RSA-2048 | Gidney and Ekerå, 2019 | 20 million | 8 hours |
| RSA-2048 | Gidney, 2025 | under 1 million | under a week |

</div>

The algorithm did not change between the two. The arithmetic, the storage of idle qubits and the production of magic states did. For elliptic curves, Martin Roetteler and colleagues showed in 2017 that discrete logarithms on an $n$-bit prime-field curve need at most $9n + 2\lceil \log_2 n\rceil + 10$ logical qubits: 2,330 for the common 256-bit curves, fewer than for RSA at comparable classical security.

Today's experiments are far from these numbers. Small demonstrations of Shor's algorithm have factored numbers like 15, and John Smolin, Graeme Smith and Alex Vargo showed in 2013 that if the circuit is simplified using the known answer, a demonstration of any size proves nothing. A machine that can break RSA-2048 or a 256-bit curve is called a **cryptographically relevant quantum computer** (CRQC). No one knows when one will exist.

::: pitfall "No one can break RSA-2048 today, so there is nothing to do yet"
Encrypted traffic can be recorded today and decrypted later, once a CRQC exists. This is called **harvest now, decrypt later**. A secret that must stay confidential for 20 years is at risk now if a CRQC may arrive within 20 years, even though no such machine exists.
:::

## Mosca's inequality

Michele Mosca reduced the timing question to three numbers:

- $x$: how many years the data must stay secret;
- $y$: how many years it takes to move the system to quantum-safe cryptography;
- $z$: how many years until a CRQC exists.

::: definition Mosca's inequality
If $x + y > z$, some data will still need protection after a quantum computer can read it. The exposure is $x + y - z$ years. Migration must start at least $x + y - z$ years before it otherwise would; if $x + y > z$ already, the migration is late.
:::

The argument needs no forecast of $z$ to be useful. Large organisations take years to replace cryptography: every protocol, device, certificate and contract has to change. Medical, legal, diplomatic and personal data often must stay secret for decades. So $x + y$ is large and known, while $z$ is uncertain. In late 2024 NIST published a draft transition plan, NIST IR 8547, under which RSA and elliptic-curve algorithms at the 112-bit security level would be deprecated after 2030, and all of them disallowed after 2035.

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="mosca"><p class="wg-alt">Interactive timeline of Mosca's inequality. Sliders set how many years data must stay secret, x, from 0 to 30; how many years migration takes, y, from 0 to 20; and how many years until a cryptographically relevant quantum computer, z, from 3 to 40. A horizontal timeline from now to 50 years ahead shows three bars: the migration, the secrecy period of data sent today, and the secrecy period of data sent when the migration ends. A vertical red line marks the arrival of the quantum computer, and any part of a secrecy bar beyond it turns red. Readouts give the years of exposure, x plus y minus z, and the latest year to start migrating.</p></div>
<figcaption><b>Try it.</b> The defaults, $x = 10$, $y = 5$ and $z = 12$, leave three years of exposure: data sent at the switch-over must stay secret until year 15, after the machine arrives in year 12. Push $z$ out to 20 and the red disappears. Then set $x = 25$, about the life of a medical record, and see how far away $z$ must be.</figcaption>
</figure>

## Key exchange first, signatures second

The two uses of public-key cryptography face different threats.

- **Key exchange and encryption** protect confidentiality. A recorded handshake can be broken years later and every message it protected read. Harvest now, decrypt later applies in full.
- **Signatures** protect authenticity at the moment they are checked. A quantum computer built in 2040 cannot go back and forge a signature that was checked in 2026. The risk is forward: once a CRQC exists, anyone holding it can forge signatures under any key still trusted.

That is why web browsers such as Chrome moved key exchange first, by adding a post-quantum algorithm alongside the classical one (Lesson 7.4). Signatures with long lives, such as the root keys in certificate chains, firmware signing keys and legal documents, have their own deadline: they must be replaced before a CRQC exists, and that replacement also takes years.

::: lab Where this shows up
Resource estimates such as those of Gidney and Ekerå are the most-cited numbers in quantum computing outside the field, because they turn a vague threat into hardware targets: a million qubits at 0.1% error. They also show that work on algorithms and architecture moves the target. Between 2019 and 2025 the qubit count for RSA-2048 fell twentyfold with no change in the assumed hardware, so a reader judging the timeline should track the estimates as well as the machines.
:::

## Summary

- RSA rests on factoring, Diffie–Hellman and ECC on discrete logarithms; Shor's algorithm solves both in polynomial time, breaking all widely used public-key cryptography.
- Symmetric ciphers lose only a square root to Grover search; 256-bit keys keep a wide margin.
- Classical factoring reached 829 bits in 2020; RSA-2048 is far beyond it. Quantum estimates for RSA-2048 fell from 20 million noisy qubits in 2019 to under a million in 2025.
- Recorded traffic can be decrypted later, so the deadline is set by Mosca's inequality, $x + y > z$, and not by the arrival of the machine alone.
- Key exchange is the urgent part; signatures must be replaced before a quantum computer exists, including long-lived roots.

## Exercises

::: exercise 1 · Warm-up
A hospital must keep patient records confidential for $x = 25$ years and expects migration to take $y = 6$ years. For which values of $z$ is there no exposure?

::: solution
No exposure requires $x + y \leq z$, so $z \geq 31$ years. If a CRQC could plausibly arrive within 31 years, the hospital is already exposed for traffic sent today.
:::
:::

::: exercise 2 · Warm-up
How many decimal digits does a 2048-bit number have? How many bits are in the 250-digit number RSA-250?

::: solution
$2048 \log_{10} 2 \approx 616.5$, so 617 digits. RSA-250 has 250 digits, and $250 / \log_{10} 2 \approx 830.5$, so about 830 bits; its exact length is 829 bits.
:::
:::

::: exercise 3 · Core
Compare the 2019 and 2025 RSA-2048 estimates in qubit-hours, the product of physical qubits and runtime. Use 20 million qubits for 8 hours, and treat "under a million qubits, under a week" as 1 million qubits for 168 hours. What does the comparison suggest about where the savings came from?

::: solution
2019: $2 \times 10^7 \times 8 = 1.6 \times 10^8$ qubit-hours. 2025: $10^6 \times 168 = 1.68 \times 10^8$ qubit-hours, an upper bound. The total volume is about the same. The 2025 estimate traded time for space: fewer qubits working longer, with fewer magic-state factories, which is cheaper to build if the time is available.
:::
:::

::: exercise 4 · Core
Use Roetteler and colleagues' bound to compute the logical qubits for the 256-bit and 384-bit curves. Gidney and Ekerå's RSA-2048 construction needs about 6,189 logical qubits. Which target needs fewer?

::: solution
$n = 256$: $9 \times 256 + 2 \times 8 + 10 = 2{,}330$. $n = 384$: $\lceil \log_2 384\rceil = 9$, so $3{,}456 + 18 + 10 = 3{,}484$. Both are below 6,189, so the 256-bit curve, which gives about the same classical security as RSA-3072, needs far fewer logical qubits than RSA-2048.
:::
:::

::: exercise 5 · Core
A company signs software updates with ECDSA. An attacker records every signed update today. Explain why harvest now, decrypt later does not apply to the recorded signatures, and what the real deadline is.

::: solution
A signature has nothing secret to decrypt: the update and the signature are public. What a CRQC could do later is compute the private key from the public key and forge new signatures. Devices that still trust that key would then accept malicious updates. So the deadline is to have devices trusting a quantum-safe key, and to stop trusting the ECDSA key, before a CRQC exists. Because devices in the field may run for years, that switch must ship well in advance.
:::
:::

::: exercise 6 · Challenge
Take the number field sieve cost as $\exp\!\big(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\big)$ and ignore lower-order terms. Estimate how much harder factoring a 2048-bit number is than an 829-bit one. Starting from about 2,700 core-years for RSA-250, roughly how many core-years would RSA-2048 take? Treat the result as an order of magnitude only.

::: solution
For 829 bits, $\ln n \approx 574.6$, $(\ln n)^{1/3} \approx 8.31$, $\ln\ln n \approx 6.35$ and $(\ln\ln n)^{2/3} \approx 3.43$, so the exponent is about $1.923 \times 28.5 \approx 54.8$. For 2048 bits, $\ln n \approx 1419.6$, $(\ln n)^{1/3} \approx 11.24$, $\ln\ln n \approx 7.26$ and $(\ln\ln n)^{2/3} \approx 3.75$, giving about $81.0$. The ratio is $e^{26.2} \approx 2.5 \times 10^{11}$. So RSA-2048 would need about $7 \times 10^{14}$ core-years, far beyond any classical computer.
:::
:::

::: exercise 7 · Challenge
A bank needs $x = 7$ years of confidentiality and $y = 6$ years to migrate. It decides to wait three years before starting. Show that this has the same effect as raising $y$ by 3. If the bank believes $z$ could be as short as 15 years, how much exposure does waiting create? What does this say about the value of starting early?

::: solution
Data sent during the three years of waiting, and then during the six years of migration, still uses vulnerable cryptography; the last such data is sent 9 years from now and must stay secret until year 16. That is the inequality with $y' = 3 + 6 = 9$. With $z = 15$: $7 + 9 - 15 = 1$ year of exposure, against $7 + 6 - 15 = -2$, no exposure, if the bank starts now. Every year of delay adds a year to the left side of the inequality, while $z$ is not under the bank's control.
:::
:::
