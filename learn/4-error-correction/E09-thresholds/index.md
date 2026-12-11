---
id: E09
title: Thresholds
slug: thresholds
headline: ["Below one error rate, bigger codes help.", "Above it, they make things worse."]
dek: "In 1996 Peter Shor showed that a quantum computer could correct its own errors as it ran, but only if its gates grew more accurate as computations grew longer. Within a year, several groups removed that condition: below a fixed error rate, the threshold, any computation can be made as reliable as needed at a modest cost. This lesson derives the threshold from concatenated codes, shows how it appears for the surface code as curves that cross, explains why the number depends on the noise model and the decoder, and introduces the factor Λ that experiments now report."
keywords: ["threshold theorem", "fault-tolerance threshold", "concatenated codes", "code capacity", "phenomenological noise", "circuit-level noise", "Lambda", "error suppression factor", "logical error rate", "below threshold", "correlated errors", "finite-size effects", "overhead"]
level: L3
minutes: 50
date: 2026-12-08
before: "Lesson 4.7 for the surface code and its distance, and Lesson 4.8 for decoders and the detection events they work from."
prereqs: [E08]
objectives:
  - State the threshold theorem, and derive a threshold from a concatenated code whose failure probability is about $cp^2$
  - Read a threshold from the crossing of logical error curves for codes of different distance
  - Explain why the threshold depends on the noise model and the decoder, and give typical values for the surface code
  - Use the suppression factor $\Lambda$ to project the distance and qubit count needed for a target logical error rate
posts: []
reading:
  - ref: aharonov-benor-1996
    where: "The abstract and introduction"
    why: "Fault-tolerant computation with a constant error rate, by concatenating codes."
  - ref: klz-1998
    where: "The introduction"
    why: "The same result found independently, with a careful treatment of which error models it covers."
  - ref: whp-2003
    where: "The introduction"
    why: "Surface-code thresholds computed from a mapping to statistical mechanics: about 10.3% with perfect checks and 2.9% with noisy ones."
  - ref: fowler-2012
    where: "The sections on the threshold and logical error rates"
    why: "The surface code's threshold under circuit-level noise, and how logical error rates scale with distance."
  - ref: acharya-2025
    where: "The abstract and the main results"
    why: "The suppression factor Λ measured across distances 3, 5 and 7."
  - ref: gidney-ekera-2021
    where: "The abstract and the list of assumptions"
    why: "What a physical error rate of one in a thousand implies for the size of a machine that factors a 2048-bit number."
quiz:
  - q: "A code fails with probability about $cp^2$ when each component fails with probability $p$. Where is the threshold for concatenating it?"
    options: ["$p = c$", "$p = 1/c$", "$p = c^2$", "There is none"]
    answer: 1
    why: "Concatenation helps when $cp^2 < p$, that is when $p < 1/c$. Below that, each level squares the ratio $cp$ and the failure probability falls doubly exponentially."
  - q: "Curves of logical error against physical error for distances 3, 5 and 7 cross at one point. What happens to the left of it?"
    options: ["The distance-3 code is best", "All codes give the same logical error", "The codes stop working", "Larger codes give lower logical error, and the gap widens as the physical error falls"]
    answer: 3
    why: "Below threshold, each step up in distance divides the logical error by a factor that grows as the physical error falls."
  - q: "Why is the surface code's threshold about 10% in one study and about 1% in another?"
    options: ["They assume different noise: perfect checks in the first, faulty gates and measurements in every part of the circuit in the second", "One of them is wrong", "They use different definitions of distance", "One uses qubits and the other qubits on a torus"]
    answer: 0
    why: "A threshold belongs to a code, a noise model and a decoder together. Each extra source of faults lowers it."
  - q: "Google reported $\\Lambda = 2.14$ for its surface codes. What does that number mean?"
    options: ["The physical error rate is 2.14%", "The logical error per cycle is divided by about 2.14 for each increase of two in the distance", "Distance 7 needs 2.14 times as many qubits as distance 5", "The threshold is 2.14 times the physical error"]
    answer: 1
    why: "$\\Lambda$ is the suppression factor between distances $d$ and $d + 2$. It is roughly the ratio of the threshold to the physical error rate."
  - q: "Which kind of error can defeat the scaling of a surface code even below threshold?"
    options: ["Independent errors on single qubits", "Errors on measure qubits", "Measurement errors", "Correlated errors that hit many qubits at once, such as bursts from high-energy radiation"]
    answer: 3
    why: "The threshold argument assumes faults are mostly independent and local. An event that flips a large region at once is not suppressed by distance, and it sets a floor on the logical error rate."
---

In May 1996 Peter Shor posted a paper called "Fault-tolerant quantum computation". It showed for the first time that a quantum computer could keep correcting its own errors while it computed, even though the correcting circuits were themselves faulty. There was a catch. For a computation of $t$ gates, each gate had to be accurate to within about $1/(\log t)^c$ for some constant $c$. A longer computation demanded better hardware, without limit.
{: .lead-in }

Within a year the catch was gone. In November 1996 Dorit Aharonov and Michael Ben-Or posted a proof that a constant error rate suffices, and Emanuel Knill, Raymond Laflamme and Wojciech Zurek, and separately Alexei Kitaev, reached the same conclusion around the same time. Below some fixed error rate, the **threshold**, a quantum computation of any length can be made as reliable as needed. Aharonov and Ben-Or's estimate of that rate was about one in a million. Later work raised it by more than three orders of magnitude, which is why error correction moved from a theorem to an engineering programme.

## Concatenation and the threshold theorem

Take a code of distance 3 that corrects any single fault, and build every gate of a computation from encoded gadgets that never let one fault become two errors in a block. Lesson 4.10 shows how. Then an encoded operation fails only if at least two of its components fail. If there are $A$ places where a fault could occur, and each fails independently with probability $p$, the encoded operation fails with probability at most about

$$
p_1 \approx \binom{A}{2} p^2 = c\,p^2 .
$$

Now treat each encoded operation as a component, and encode again. This is **concatenation**: each level replaces every qubit by a block and every gate by a gadget. The failure probability after $L$ levels is

$$
p_L \approx \frac{(c\,p)^{2^L}}{c}.
$$

If $c\,p < 1$, the ratio $c\,p$ is squared at every level, so the failure probability falls doubly exponentially in $L$. If $c\,p > 1$, it grows. The dividing line $p_\text{th} = 1/c$ is the threshold.

::: result Threshold theorem
If every gate, preparation and measurement fails independently with probability $p$ below a threshold $p_\text{th}$, a circuit of $t$ gates can be simulated with failure probability at most $\varepsilon$ using a number of gates that exceeds $t$ by a factor polynomial in $\log(t/\varepsilon)$.
:::

The overhead is modest because the levels needed grow only like $\log\log(t/\varepsilon)$. A Steane-code construction multiplies the number of data qubits by 7 per level, more once ancillas are counted, so three levels cost a factor of several hundred and four levels several thousand.

::: pitfall "Below threshold, errors disappear"
Below threshold, errors can be made as rare as needed by spending enough qubits and time. Just below it, the cost is enormous, because each level or each step in distance gains very little. Useful machines need to be well below.
:::

## The surface code's threshold

Topological codes are not concatenated, but they have thresholds too. Lesson 4.7 argued that a distance-$d$ surface code fails only when about $(d+1)/2$ faults line up across the patch. Near the threshold this gives the rule of thumb

$$
\varepsilon_d \approx A \left(\frac{p}{p_\text{th}}\right)^{(d+1)/2},
$$

where $\varepsilon_d$ is the logical error rate and $A$ is a constant. At $p = p_\text{th}$ all distances give about the same logical error. Below it, larger $d$ wins; above it, larger $d$ loses, because a bigger patch offers more places for faults to start. Plotting $\varepsilon_d$ against $p$ for several distances gives curves that cross at the threshold.

<figure class="wg-fig">
<div class="wg" data-widget="surface" data-mode="threshold"><p class="wg-alt">Interactive plot of logical error rate against physical error probability, on a logarithmic scale, for surface codes of distance 3, 5 and 7 with bit-flip errors and perfect checks. Samples are run in the browser; a button runs 2,000 more per point and the crossing of the distance-3 and distance-7 curves is reported.</p></div>
<figcaption><b>Try it.</b> Wait for the first thousand samples per point, then press <i>Run 2,000 more</i> a few times until the curves settle. Read off where the distance-7 curve crosses the distance-3 curve. Then switch to Union-find and compare. These are small codes, so the crossing drifts a little from the value for very large codes.</figcaption>
</figure>

## What the threshold depends on

A threshold is not a property of a code alone. It belongs to a code, a noise model and a decoder together.

<div class="table-wrap" markdown="1">

| Noise model | What can fail | Surface-code threshold |
|---|---|---|
| Code capacity | Data qubits only; checks are perfect | about 10.3% with matching, 9.9% with union-find |
| Phenomenological | Data qubits and check outcomes | about 2.9% with matching, 2.6% with union-find |
| Circuit-level | Every gate, preparation, idle step and measurement | about 1% |

</div>

The code-capacity and phenomenological numbers for matching come from a 2003 study by Chenyang Wang, Jim Harrington and John Preskill, who computed them using a link between decoding and models of disordered magnets. The best possible decoder does a little better than matching: about 10.9% in the code-capacity case. The union-find numbers are from Delfosse and Nickerson. The circuit-level figure depends on the details of the circuits and the decoder, and is usually quoted as about 1%.

The theorem also leans on assumptions about the noise.

- **Independence.** Faults far apart must be close to independent. Correlations over short distances are tolerated; a single event that flips a large region at once is not.
- **Locality in time.** Errors must not build up coherently from round to round in a way the code cannot see.
- **Staying in the qubit space.** A qubit that leaks to a third level of its physical system can spread errors until it is reset, and must be handled separately.

::: pitfall "A threshold of 1% means hardware at 0.9% is ready"
The rule of thumb above shows why not. At $p = 0.9\%$ with $p_\text{th} = 1\%$, each step of two in distance divides the logical error by about $1.1$. Six steps of distance, which gain a factor of a million at $p = 0.1\%$, gain a factor of about 2 here.
:::

## The suppression factor Λ

Experiments now report the ratio by which the logical error falls between distances $d$ and $d+2$:

$$
\Lambda = \frac{\varepsilon_d}{\varepsilon_{d+2}} \approx \frac{p_\text{th}}{p}.
$$

$\Lambda > 1$ means the device is below threshold for the noise it actually has, whatever a model predicts. The larger $\Lambda$, the fewer qubits a target needs: $\varepsilon_d \approx \varepsilon_3 / \Lambda^{(d-3)/2}$. With $\Lambda = 2$ the error halves with each step; with $\Lambda = 10$ each step gains a factor of ten, and the patch needed for a given target is several times smaller in width.

Resource estimates for useful algorithms rest on such numbers. Craig Gidney and Martin Ekerå's 2021 estimate of 20 million noisy qubits for factoring a 2048-bit number in eight hours assumed physical errors of $10^{-3}$, well below the surface code's circuit-level threshold. In May 2025 Gidney revised the figure to under a million qubits running for under a week, with the same error rate. Lesson 2.12 looks at those estimates in detail.

::: lab Where this shows up
Google's experiments trace the path below threshold. In 2021 repetition codes of 5 to 21 qubits reduced the logical error per round by more than a factor of 100 as they grew. In 2023 a distance-5 surface code beat distance 3, but only just: 2.914% error per cycle against 3.028%, a $\Lambda$ of about 1.04. In the experiment published in 2025, $\Lambda$ was $2.14 \pm 0.02$, the distance-7 code reached 0.143% per cycle, and its logical qubit outlived the best physical qubit on the chip by a factor of 2.4.

The same 2023 paper ran a distance-25 repetition code and found its logical error leveled off near $1.7 \times 10^{-6}$ per round, a floor set by a single high-energy event that disturbed many qubits at once. Without that event the rate fell to $1.6 \times 10^{-7}$. Correlated events of this kind sit outside the threshold theorem's assumptions and have to be engineered away.

For qLDPC codes, IBM's 2024 study of the gross code reported a circuit-level threshold of about 0.8%, close to the surface code's, which Lesson 4.13 discusses.
:::

## Summary

- Shor's 1996 construction required gates to improve as computations grew. The threshold theorem of 1996 and 1997 removed this: below a constant error rate $p_\text{th}$, any computation can be made reliable with polylogarithmic overhead.
- For a concatenated code failing with probability $cp^2$, the threshold is $1/c$, and $L$ levels give $(cp)^{2^L}/c$.
- For the surface code, $\varepsilon_d \approx A (p/p_\text{th})^{(d+1)/2}$, and curves for different distances cross at the threshold.
- Thresholds depend on the noise model and decoder: about 10.3% with perfect checks, 2.9% with noisy checks, and about 1% with faulty circuits, for matching.
- Experiments report $\Lambda = \varepsilon_d / \varepsilon_{d+2}$. Google measured $\Lambda = 2.14$. Correlated events, such as radiation bursts, are not suppressed by distance and set floors.

## Exercises

::: exercise 1 · Warm-up
A concatenated code has $c = 100$, so $p_\text{th} = 1\%$. Compute $p_1$, $p_2$ and $p_3$ for $p = 0.1\%$, and for $p = 0.5\%$.

::: solution
With $p_L = (cp)^{2^L}/c$. For $p = 0.001$, $cp = 0.1$: $p_1 = 10^{-4}$, $p_2 = 10^{-6}$, $p_3 = 10^{-10}$. For $p = 0.005$, $cp = 0.5$: $p_1 = 0.25/100 = 2.5 \times 10^{-3}$, $p_2 = 0.0625/100 = 6.3 \times 10^{-4}$, $p_3 = 0.0039/100 = 3.9 \times 10^{-5}$. Halfway to the threshold, three levels gain less than a factor of 200.
:::
:::

::: exercise 2 · Warm-up
A team simulates its surface code with perfect check measurements and reports a threshold of 10%. Its hardware has 0.5% error per two-qubit gate. Is the hardware ten times below threshold? What should the team simulate instead?

::: solution
No. The 10% figure assumes perfect checks and faultless syndrome circuits. Real check circuits use gates and measurements that fail, and with every part of the circuit noisy the threshold is about 1%. The team should simulate circuit-level noise matched to its own gate, measurement and idle errors. At 0.5% against about 1%, it is roughly a factor of two below.
:::
:::

::: exercise 3 · Core
Starting from Google's distance-7 result of $1.43 \times 10^{-3}$ per cycle and assuming $\Lambda = 2.14$ holds for larger codes, find the smallest distance that reaches $10^{-6}$ per cycle, and the number of physical qubits for one such logical qubit with $2d^2 - 1$ qubits per patch.

::: solution
Each step of two in distance divides the error by 2.14. The factor needed is $1430$, and $\log 1430 / \log 2.14 \approx 9.55$, so 10 steps: $d = 7 + 20 = 27$, with $\varepsilon_{27} \approx 7.1 \times 10^{-7}$. That patch needs $2 \times 27^2 - 1 = 1457$ qubits for one logical qubit.
:::
:::

::: exercise 4 · Core
Show from $\varepsilon_d \approx A (p/p_\text{th})^{(d+1)/2}$ that all distances give the same logical error at $p = p_\text{th}$, and that $\Lambda \approx p_\text{th}/p$. If a device improves its physical error from $0.5\%$ to $0.25\%$ with $p_\text{th} = 1\%$, what happens to $\Lambda$?

::: solution
At $p = p_\text{th}$ the bracket is 1 and $\varepsilon_d \approx A$ for every $d$. In general $\varepsilon_d / \varepsilon_{d+2} = (p/p_\text{th})^{(d+1)/2 - (d+3)/2} = p_\text{th}/p$. Halving $p$ from $0.5\%$ to $0.25\%$ doubles $\Lambda$, from about 2 to about 4. Every step in distance then gains twice as much.
:::
:::

::: exercise 5 · Core
A machine needs a logical error of $10^{-12}$ per cycle. Assume $\varepsilon_d = 0.1 \times \Lambda^{-(d+1)/2}$. Find the smallest odd distance, and the qubits per logical qubit, for $\Lambda = 2$ and for $\Lambda = 10$.

::: solution
We need $\Lambda^{(d+1)/2} \geq 10^{11}$. For $\Lambda = 2$, $(d+1)/2 \geq 11 \log 10 / \log 2 \approx 36.5$, so $(d+1)/2 = 37$ and $d = 73$, with $2 \times 73^2 - 1 = 10{,}657$ qubits. For $\Lambda = 10$, $(d+1)/2 = 11$ and $d = 21$, with 881 qubits. Improving $\Lambda$ from 2 to 10 cuts the cost per logical qubit by a factor of about 12.
:::
:::

::: exercise 6 · Challenge
Concatenate the Steane code, using about 7 physical qubits per qubit of the level below, at $p = p_\text{th}/10$. Find how many levels give a failure probability of $10^{-15}$ per operation when $p_\text{th} = 10^{-4}$, and the qubit overhead. Show in general that the overhead grows like $(\log 1/\varepsilon)^{\log_2 7}$.

::: solution
With $cp = 0.1$ and $c = 10^4$, $p_L = 0.1^{2^L} / 10^4$. We need $0.1^{2^L} \leq 10^{-11}$, so $2^L \geq 11$ and $L = 4$, giving $p_4 = 10^{-20}$. The overhead is $7^4 = 2401$ qubits per logical qubit. In general $L \approx \log_2 \log(1/\varepsilon)$ up to constants, so $7^L = (2^L)^{\log_2 7} \approx (\log 1/\varepsilon)^{2.81}$: polylogarithmic, as the theorem says.
:::
:::

::: exercise 7 · Challenge
A burst of radiation disturbs a whole surface-code patch and causes a logical error with probability $\frac12$. Bursts arrive once every 10 seconds on average, and a cycle takes $1\ \mu$s. What floor does this set on the logical error per cycle, whatever the distance? At what distance does a code with $\Lambda = 2$ and $\varepsilon_3 = 10^{-2}$ reach this floor?

::: solution
The chance of a burst in one cycle is $10^{-6}/10 = 10^{-7}$, so the floor is $\frac12 \times 10^{-7} = 5 \times 10^{-8}$ per cycle. With $\varepsilon_d = 10^{-2} / 2^{(d-3)/2}$, the floor is reached when $2^{(d-3)/2} = 2 \times 10^5$, that is $(d-3)/2 \approx 17.6$, so near $d = 39$. Beyond that, extra distance buys nothing until the bursts are dealt with, by shielding, by chip designs that limit their spread, or by detecting them and discarding the affected rounds.
:::
:::
