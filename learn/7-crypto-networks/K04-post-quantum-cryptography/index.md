---
id: K04
title: Post-quantum cryptography
slug: post-quantum-cryptography
headline: ["The classical answer to a quantum threat:", "new mathematics, the same internet."]
dek: "Post-quantum cryptography replaces RSA and elliptic curves with problems that no known quantum algorithm solves efficiently, running on ordinary computers over ordinary networks. This lesson explains the lattice problem behind the new standards, what NIST standardised in 2024 and 2025, why two promising candidates fell to classical attacks, and what the switch costs in bytes."
keywords: ["post-quantum cryptography", "PQC", "learning with errors", "LWE", "module lattices", "ML-KEM", "Kyber", "ML-DSA", "Dilithium", "SLH-DSA", "SPHINCS+", "FN-DSA", "Falcon", "HQC", "FIPS 203", "FIPS 204", "FIPS 205", "key encapsulation", "hybrid key exchange", "SIKE", "Rainbow", "crypto-agility", "hash-based signatures"]
level: L1
minutes: 40
date: 2026-12-11
before: "Lesson 7.3 on what Shor's algorithm breaks and why the migration is urgent."
prereqs: [K03]
objectives:
  - State the learning-with-errors problem and explain why noise makes it hard
  - Name the NIST post-quantum standards, what each is for and which hard problem it rests on
  - Compare key, ciphertext and signature sizes of post-quantum and classical schemes, and explain what larger sizes cost
  - Explain hybrid key exchange and crypto-agility using the breaks of SIKE and Rainbow
posts: []
reading:
  - ref: nist-pqc-2024
    where: "The whole release"
    why: "What was standardised in August 2024, in plain language."
  - ref: fips-203
    where: "Sections 1, 3 and 8"
    why: "The standard itself; Section 8 lists the parameter sets and sizes."
  - ref: regev-2009
    where: "Sections 1 and 5"
    why: "The learning-with-errors problem and the first encryption scheme built on it."
  - ref: castryck-decru-2022
    where: "The abstract and introduction"
    why: "How a fourth-round candidate fell to a classical attack."
quiz:
  - q: "What does FIPS 203 standardise?"
    options: ["A hash-based signature", "ML-KEM, a lattice-based key-encapsulation mechanism", "A quantum key distribution protocol", "A new version of RSA"]
    answer: 1
    why: "FIPS 203 is ML-KEM, derived from CRYSTALS-Kyber. FIPS 204 is ML-DSA and FIPS 205 is SLH-DSA, both signatures."
  - q: "What makes learning with errors hard, when solving the same equations without errors is easy?"
    options: ["The modulus is prime", "The matrix is secret", "Small random errors added to each equation, which Gaussian elimination amplifies until the answer is lost", "The equations are non-linear"]
    answer: 2
    why: "Without errors, elimination finds the secret in polynomial time. With errors, every row operation mixes errors together."
  - q: "SIKE and Rainbow, both late-round NIST candidates, were broken by what?"
    options: ["Classical attacks running on ordinary computers", "Grover's algorithm", "Shor's algorithm", "Side-channel attacks on hardware"]
    answer: 0
    why: "Castryck and Decru broke SIDH, the basis of SIKE, and Beullens broke Rainbow, both with classical mathematics."
  - q: "Why do browsers combine X25519 with ML-KEM instead of using ML-KEM alone?"
    options: ["ML-KEM is too slow alone", "It halves the bytes sent", "X25519 is quantum-safe", "The combined key stays secure as long as either scheme is unbroken"]
    answer: 3
    why: "Hybrid key exchange hedges against an unexpected classical break of the new scheme, while still defending against quantum attacks."
  - q: "Which standard rests only on the security of a hash function?"
    options: ["ML-KEM", "ML-DSA", "FN-DSA", "SLH-DSA"]
    answer: 3
    why: "SLH-DSA, from SPHINCS+, is hash-based: conservative security assumptions, at the price of large signatures."
---

On 13 August 2024 the US National Institute of Standards and Technology released three finished standards for post-quantum cryptography, the end of a process that began with a public call for submissions in 2016. Cryptographers from around the world had proposed schemes, attacked each other's, and watched several promising candidates fall, two of them in the final rounds and both to classical attacks.
{: .lead-in }

The winners run on today's computers and today's networks. They replace RSA and elliptic curves with problems that resist every known quantum algorithm. The main cost is size: keys and signatures grow from tens of bytes to kilobytes.

## Two routes to quantum-safe keys

Lessons 7.1 and 7.2 described **quantum key distribution**, which uses physics and needs special hardware on a dedicated link. **Post-quantum cryptography** (PQC) is the other route: classical algorithms whose security rests on mathematical problems that, as far as anyone knows, quantum computers cannot solve efficiently. It runs as software, so it can replace RSA and ECC in every protocol where they appear. Its security, like RSA's, is a conjecture about hardness.

## Learning with errors

Most of the new standards rest on lattices, and the central problem is Oded Regev's **learning with errors** (LWE).

::: definition Learning with errors
Fix a modulus $q$ and a secret vector $s \in \mathbb{Z}_q^n$. Each sample is a random vector $a \in \mathbb{Z}_q^n$ and the number
$$b = \langle a, s\rangle + e \bmod q,$$
where $e$ is a small random error. The problem: given many samples $(a, b)$, find $s$.
:::

Without the errors this is linear algebra: $n$ samples give $n$ equations, and Gaussian elimination finds $s$ in polynomial time. With the errors, each elimination step adds rows together and their errors with them, and after a few steps the errors fill the whole range of $\mathbb{Z}_q$ (Exercise 3). Regev showed that solving LWE on average is at least as hard as solving certain lattice problems in the worst case with a quantum computer. No quantum algorithm is known to do better than classical ones on these problems by more than modest factors: they have no hidden period for Shor's method to find.

Encryption follows directly (Exercise 4). The public key is a batch of samples $(A, b = As + e)$, which looks random to anyone without $s$. To send a bit, combine a random subset of the samples and add the bit times $q/2$. The holder of $s$ cancels the large part and is left with a small error plus either 0 or about $q/2$, which tells the bit.

The standards use **module lattices**, which arrange the vectors as polynomials so that keys are shorter and arithmetic faster, without changing the idea.

## The NIST standards

<div class="table-wrap" markdown="1">

| Standard | Name | Origin | Purpose | Hard problem |
|---|---|---|---|---|
| FIPS 203 (2024) | ML-KEM | CRYSTALS-Kyber | Key encapsulation | Module lattices |
| FIPS 204 (2024) | ML-DSA | CRYSTALS-Dilithium | Signatures | Module lattices |
| FIPS 205 (2024) | SLH-DSA | SPHINCS+ | Signatures | Hash functions only |
| draft FIPS 206 | FN-DSA | Falcon | Signatures | NTRU lattices |
| planned | HQC | HQC | Key encapsulation | Error-correcting codes |

</div>

A **key-encapsulation mechanism** (KEM) does the job of key exchange: Bob uses Alice's public key to produce a ciphertext and a shared secret, and only Alice can recover the secret from the ciphertext. ML-KEM is meant for general use. SLH-DSA is the conservative choice, because hash functions are among the best-studied objects in cryptography, and NIST described it as a backup in case ML-DSA proves vulnerable. In March 2025 NIST chose HQC, based on codes instead of lattices, as a backup for ML-KEM for the same reason, with a final standard expected in 2027.

## The cost in bytes

<figure class="wg-fig">
<div class="wg" data-widget="crypto" data-mode="sizes"><p class="wg-alt">Interactive bar chart of bytes sent. A switch chooses key exchange or signatures. For key exchange the bars compare X25519 and RSA-2048 with ML-KEM-512, 768 and 1024, counting public key plus ciphertext. For signatures they compare ECDSA P-256 and RSA-2048 with ML-DSA-44, 65 and 87 and three SLH-DSA parameter sets, counting public key plus signature. A slider multiplies the totals by the number of keys and signatures one handshake carries. The bar lengths use a logarithmic scale; classical schemes are grey. Readouts give the smallest post-quantum total and how many times larger it is than the smallest classical one, and the largest total shown.</p></div>
<figcaption><b>Try it.</b> In key exchange, ML-KEM-768, the common choice, sends 2,272 bytes against 64 for X25519. Switch to signatures: ML-DSA-44 needs 3,732 bytes for a key and a signature, and SLH-DSA-128s 7,888, mostly signature. Raise the copies to four, as for a short certificate chain, and watch SLH-DSA pass 30 kB.</figcaption>
</figure>

Sizes in bytes, from the standards:

<div class="table-wrap" markdown="1">

| Scheme | Public key | Ciphertext or signature | Security category |
|---|---|---|---|
| ML-KEM-512 | 800 | 768 | 1 |
| ML-KEM-768 | 1,184 | 1,088 | 3 |
| ML-KEM-1024 | 1,568 | 1,568 | 5 |
| ML-DSA-44 | 1,312 | 2,420 | 2 |
| ML-DSA-65 | 1,952 | 3,309 | 3 |
| ML-DSA-87 | 2,592 | 4,627 | 5 |
| SLH-DSA-128s | 32 | 7,856 | 1 |
| SLH-DSA-128f | 32 | 17,088 | 1 |

</div>

Category 1 means at least as hard to break as a key search on a 128-bit block cipher, category 2 as finding a collision in SHA-256, category 3 as a 192-bit key search and category 5 as a 256-bit one. Larger messages cost more than bandwidth: a handshake that no longer fits in a single network packet, or in the first round of packets a connection may send, adds round trips and exposes bugs in equipment that assumed small handshakes.

## Deployment and hedging

Key exchange went first, for the reasons of Lesson 7.3. Browsers adopted **hybrid** key exchange, which runs X25519 and a lattice KEM side by side and derives the session key from both secrets. The result is secure if either component is. In 2024 Google announced that Chrome 131 would switch its hybrid from the pre-standard Kyber to ML-KEM.

::: pitfall "A scheme that survived years of public analysis is safe"
SIKE reached the fourth round of the NIST process, and Rainbow was one of three finalist signature schemes. In 2022 Wouter Castryck and Thomas Decru published an efficient classical key-recovery attack on SIDH, the protocol behind SIKE. Earlier that year Ward Beullens showed that the lowest-security Rainbow parameters could be broken in about a weekend on a laptop. Both breaks used classical mathematics. Hybrids, backups based on different problems, and systems designed so that algorithms can be swapped, called **crypto-agility**, exist because of breaks like these.
:::

::: lab Where this shows up
For most organisations "becoming quantum-safe" means post-quantum cryptography: finding every place RSA and ECC are used, in protocols, certificates, hardware security modules, smart cards and firmware, and replacing them. The inventory is often harder than the cryptography. Quantum key distribution and PQC address the same threat, and several national security agencies favour PQC for most uses because it needs no new hardware. Lattice mathematics also reappears elsewhere in this course: the classical verification protocol of Lesson 7.6 relies on the assumption that LWE is hard for quantum computers.
:::

## Summary

- Post-quantum cryptography replaces RSA and ECC with classical schemes whose hard problems have no known efficient quantum algorithm.
- Learning with errors adds small noise to linear equations mod $q$; elimination amplifies the noise, and the problem is believed hard for quantum computers too.
- NIST released FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) in August 2024, with FN-DSA in draft and HQC chosen in 2025 as a backup KEM.
- Post-quantum keys and signatures are tens to hundreds of times larger than elliptic-curve ones, which costs bandwidth and round trips.
- SIKE and Rainbow fell to classical attacks late in the process, which is why deployments use hybrids and keep algorithms replaceable.

## Exercises

::: exercise 1 · Warm-up
How many bytes does a key exchange with ML-KEM-768 send in total, counting the public key and the ciphertext? How many times more than X25519, which sends a 32-byte public key each way?

::: solution
$1{,}184 + 1{,}088 = 2{,}272$ bytes, against $32 + 32 = 64$ for X25519: about 35 times more. A hybrid sends both, $2{,}336$ bytes.
:::
:::

::: exercise 2 · Warm-up
For each task, name the standard you would choose and say why: (a) setting up TLS session keys; (b) signing a firmware image that must be trusted for 20 years, where signature size does not matter; (c) signing many small messages where signature size does matter.

::: solution
(a) ML-KEM (FIPS 203), usually in a hybrid with X25519. (b) SLH-DSA (FIPS 205): it relies only on hash functions, the most conservative assumption, and its large signatures do not matter here. (c) ML-DSA (FIPS 204), or FN-DSA once standardised, whose signatures are smaller still.
:::
:::

::: exercise 3 · Core
Work mod 13 with $s = (3, 5)$. Two samples without errors are $a_1 = (1, 2)$, $b_1 = 0$ and $a_2 = (4, 1)$, $b_2 = 4$. Check them and solve for $s$ by elimination. Now add errors $e_1 = 1$ and $e_2 = -1$, so $b_1 = 1$ and $b_2 = 3$, and solve the same way. How far is the answer from $s$?

::: solution
Check: $1 \cdot 3 + 2 \cdot 5 = 13 \equiv 0$ and $4 \cdot 3 + 5 = 17 \equiv 4$. Elimination: subtract 4 times the first equation from the second, $(4,1) - 4(1,2) = (0, -7) \equiv (0, 6)$ and $4 - 0 = 4$, so $6 s_2 = 4$. The inverse of 6 mod 13 is 11, so $s_2 = 44 \bmod 13 = 5$, then $s_1 = 0 - 2 \cdot 5 \equiv 3$. With errors, $6 s_2 = 3 - 4 = -1 \equiv 12$, so $s_2 = 132 \bmod 13 = 2$, and $s_1 = 1 - 4 = -3 \equiv 10$. The answer $(10, 2)$ is far from $(3, 5)$: two errors of size 1 became errors of 7 and 3 out of 13.
:::
:::

::: exercise 4 · Core
In Regev-style encryption with $q = 101$, a ciphertext for bit $\mu$ is $(u, v)$ with $v = \langle u, s\rangle + E + \mu \cdot 50$, where $E$ is the sum of the errors of the samples combined. To decrypt, compute $v - \langle u, s\rangle \bmod 101$ and output 0 if the result is closer to 0 than to 50, else 1. If $\langle u, s\rangle \equiv 37$ and $v = 85$, what is the bit? How large can $|E|$ be before decryption can fail?

::: solution
$85 - 37 = 48$, which is close to 50, so $\mu = 1$ and $E = -2$. Decryption works while the result stays nearer the right value, so $|E|$ must stay below about $q/4 \approx 25$. Parameters are chosen so that the error, a sum of many small terms, stays below this bound except with negligible probability.
:::
:::

::: exercise 5 · Core
A hybrid key exchange derives the session key as $K = \mathrm{KDF}(k_1 \| k_2)$, where $k_1$ comes from X25519 and $k_2$ from ML-KEM. Explain why an attacker must break both to learn $K$. What would go wrong with $K = k_1 \oplus k_2$ if one component were broken and the attacker could choose the other party's messages? (A qualitative answer is enough.)

::: solution
The KDF is a hash-based key derivation: without both inputs, its output looks random. An attacker who breaks X25519 with a quantum computer learns $k_1$ but not $k_2$, and one who finds a flaw in ML-KEM learns $k_2$ but not $k_1$. A plain XOR is fragile: an active attacker who has broken one component may be able to influence its secret, and if the two secrets are not independent the XOR can cancel or leak structure. Hashing both secrets together with the handshake messages gives a key that looks random unless both secrets are known, which is why hybrid designs use a KDF.
:::
:::

::: exercise 6 · Challenge
Lamport's one-time signature, the simplest hash-based scheme, signs a 256-bit message digest. The private key is 256 pairs of random 32-byte strings; the public key is the hashes of all 512 strings. To sign, reveal one string from each pair according to the digest's bits. Compute the sizes of the public key and the signature. Explain why a key must never sign two different messages, and how SLH-DSA turns many one-time keys into a single small public key.

::: solution
The public key is $512 \times 32 = 16{,}384$ bytes and a signature $256 \times 32 = 8{,}192$ bytes. After signing two digests that differ in many bits, both strings of those pairs are public, and an attacker can sign any digest that uses, at each position, a revealed string: often enough to forge. SLH-DSA hashes many one-time and few-time public keys into a Merkle tree, and trees of trees, so that the public key is a single root of 32 to 64 bytes; each signature carries the one-time signature plus the path of hashes up to the root. That is why its public keys are tiny and its signatures large.
:::
:::

::: exercise 7 · Challenge
A server sends a certificate chain of two certificates, each holding one public key and one signature, plus one signature over the handshake. (Illustrative numbers.) Compute the bytes for ECDSA P-256 (64-byte keys and signatures), ML-DSA-44 and SLH-DSA-128s. A common initial TCP window is ten packets of about 1,460 bytes. Which choices fit?

::: solution
Each chain sends two keys and three signatures. ECDSA: $2 \times 64 + 3 \times 64 = 320$ bytes. ML-DSA-44: $2 \times 1{,}312 + 3 \times 2{,}420 = 9{,}884$ bytes. SLH-DSA-128s: $2 \times 32 + 3 \times 7{,}856 = 23{,}632$ bytes. The window is about 14,600 bytes, so ECDSA and ML-DSA-44 fit, with ML-DSA leaving little room for the rest of the certificates, and SLH-DSA does not, costing an extra round trip. This is one reason smaller lattice signatures and new ways of compressing certificate chains are active topics.
:::
:::
