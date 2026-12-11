---
id: E01
title: Why errors need correcting
slug: why-errors-need-correcting
headline: ["The machine knew it had failed.", "Hamming wanted it to know where."]
dek: "In 1947 a relay computer at Bell Labs ruined Richard Hamming's weekend calculation with a fault early in the run, and he asked why a machine that could detect an error could not find it. Quantum computers face his problem at a far higher error rate, and with three extra obstacles that made correction look impossible until the mid-1990s. This lesson counts how errors pile up, shows how repetition beats them for bits, and shows which parts of that idea survive for qubits."
keywords: ["quantum error correction", "error rate", "repetition code", "majority vote", "logical error", "redundancy", "no-cloning", "bit flip", "phase flip", "continuous errors", "syndrome", "Hamming"]
level: L2
minutes: 35
date: 2026-12-08
before: "Lesson 1.5 for CNOT and states of several qubits, and Lesson 1.7 for the no-cloning theorem. Lesson 3.4 on noise helps but is not required."
prereqs: [C05, I04]
objectives:
  - Estimate how the chance of an error-free run falls with the number of operations, and why physical error rates fall far short of what long algorithms need
  - Compute the failure rate of the repetition code with majority vote, and show it beats a single bit exactly when the flip probability is below one half
  - State the three obstacles that seemed to rule out quantum error correction, and the fourth kind of error that qubits add
  - Explain how encoding into $\alpha\ket{000} + \beta\ket{111}$ and measuring parities avoid copying and avoid reading the encoded state
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 10.1, Introduction"
    why: "The classical repetition code and the three obstacles, then the three-qubit codes of the next lesson."
  - ref: preskill-ch7
    where: "The opening sections"
    why: "A careful introduction to why quantum errors seemed uncorrectable and what changed, free from Caltech."
  - ref: hamming-1950
    where: "The paper"
    why: "The paper that grew out of Hamming's lost weekends: codes that locate an error as well as detect it."
  - ref: unruh-1995
    where: "The abstract and conclusions"
    why: "A 1995 analysis of how coupling to the outside world limits how long a quantum computation can run, written before quantum codes were known."
  - ref: kelly-2015
    where: "The abstract and Figure 1"
    why: "A repetition code on nine superconducting qubits that protected a bit better than any single qubit could."
  - ref: google-2021
    where: "The abstract and Figure 2"
    why: "Repetition codes of up to 21 qubits, with errors falling more than a hundredfold as the code grew."
quiz:
  - q: "Each gate fails with probability $10^{-3}$. Roughly what is the chance that a run of 1,000 gates has no error at all?"
    options: ["About 99.9%", "About 37%", "About 90%", "About 0.1%"]
    answer: 1
    why: "$(1 - 10^{-3})^{1000} \\approx e^{-1} \\approx 0.37$. The expected number of errors is $pN = 1$, so an error-free run is the exception rather than the rule."
  - q: "Three copies of a bit, each flipped with probability $p = 0.1$, are decoded by majority vote. What is the chance the vote is wrong?"
    options: ["0.001", "0.1", "0.3", "0.028"]
    answer: 3
    why: "The vote fails when two or three copies flip: $3p^2(1-p) + p^3 = 3p^2 - 2p^3 = 0.03 - 0.002 = 0.028$."
  - q: "Why can a qubit not be protected by making three copies of it?"
    options: ["Copies would take too long to make", "The no-cloning theorem forbids copying an unknown quantum state", "Three qubits cannot be entangled", "Majority vote does not work on bits"]
    answer: 1
    why: "No unitary can turn $\\ket{\\psi}\\ket{0}\\ket{0}$ into $\\ket{\\psi}\\ket{\\psi}\\ket{\\psi}$ for every $\\ket{\\psi}$ (Lesson 1.7). Quantum codes spread the state over several qubits without copying it."
  - q: "Is the encoding $\\alpha\\ket{0} + \\beta\\ket{1} \\mapsto \\alpha\\ket{000} + \\beta\\ket{111}$ a copy of the state?"
    options: ["No: three copies would be $(\\alpha\\ket{0} + \\beta\\ket{1})^{\\otimes 3}$, which has eight terms", "Yes, but only when $\\alpha = \\beta$", "No, because it changes $\\alpha$ and $\\beta$", "Yes, it is three copies"]
    answer: 0
    why: "Expanding the three copies gives terms such as $\\alpha^2\\beta\\ket{001}$. The encoded state has only two terms: the three qubits are entangled, and none of them holds $\\ket{\\psi}$ on its own."
  - q: "The state $\\alpha\\ket{000} + \\beta\\ket{111}$ suffers a Z error on one qubit. What happens?"
    options: ["Majority vote fixes it", "It becomes $\\alpha\\ket{100} + \\beta\\ket{011}$", "Nothing: Z errors cannot affect this state", "It becomes $\\alpha\\ket{000} - \\beta\\ket{111}$, which no vote on bit values can detect"]
    answer: 3
    why: "Z leaves $\\ket{0}$ alone and flips the sign of $\\ket{1}$, so the relative sign of the two terms changes. The bit values are untouched, so the bit-flip code cannot see it, and three qubits give three places for such an error."
---

On a Monday in 1947, Richard Hamming came back to Bell Labs to collect the results of a calculation he had left running over the weekend on a large relay computer. The machine had run unattended since Friday evening, and it had failed early on: the weekend was lost. The machine could tell that something had gone wrong, and Hamming wondered why it could not also find the fault: "why can't it locate where it is", and then fix it? Within months he had worked out a method, and in April 1950 the *Bell System Technical Journal* printed his paper on codes that detect and correct errors.
{: .lead-in }

Codes descended from Hamming's still protect the memory of servers. Classical errors are rare enough that a few extra bits per word deal with them. The qubits of a quantum computer fail at rates that no classical engineer would accept, and for a while in the 1990s it seemed that no code could help them.

This lesson sets out the problem. It counts how quickly errors accumulate, shows the oldest remedy, repetition with a majority vote, and explains why that remedy seemed to break down for qubits. Lessons 4.2 to 4.14 then build the quantum version piece by piece.

## Errors pile up faster than long computations finish

Suppose each operation fails independently with probability $p$. A run of $N$ operations avoids every failure with probability $(1 - p)^N$.

::: result Errors compound
With error probability $p$ per operation, a run of $N$ operations is error-free with probability $(1 - p)^N \approx e^{-pN}$ when $p$ is small. The run is likely to succeed only while the expected number of errors $pN$ stays well below 1.
:::

A common working figure for good physical qubits is an error rate of 0.1% per operation: IBM's 2024 study of qLDPC codes assumed exactly that rate (Lesson 4.13). At $p = 10^{-3}$, a run of 1,000 gates is clean about 37% of the time. A million gates would meet about a thousand errors.

Useful algorithms need far longer runs. IBM's plan for its Starling machine, due in 2029, targets 100 million gates on 200 logical qubits. A run of $10^8$ gates is likely to succeed only if the error per gate is below about $10^{-8}$, five orders of magnitude below the physical rate. Better hardware narrows this gap. Error correction is how the field plans to close it.

## The classical answer: say it three times

The simplest code sends each bit three times, $0 \to 000$ and $1 \to 111$, and decodes by majority vote. A single flip is outvoted; the vote fails only if two or three copies flip.

::: definition Repetition code and logical error
The $n$-bit **repetition code** encodes a bit as $n$ identical copies and decodes by majority vote, with $n$ odd. The encoded bit is the **logical** bit, and each copy is a **physical** bit. A **logical error** is a wrong result after decoding.
:::

For three copies, each flipped with probability $p$, the logical error is

$$
p_L = 3p^2(1 - p) + p^3 = 3p^2 - 2p^3 .
$$

At $p = 1\%$ this is $2.98 \times 10^{-4}$, about 34 times better than one bit. The improvement comes from the square: a failure needs two independent faults, and two faults are much rarer than one.

::: result When repetition helps
Majority vote over $n$ copies fails when more than half flip. For small $p$ the leading term is $\binom{n}{(n+1)/2}\, p^{(n+1)/2}$, so each two extra copies multiply the error by roughly another factor of $p$. The code beats a single bit exactly when $p < \frac12$.
:::

The last line contains the idea behind every later lesson in this part. Below some error rate, adding redundancy makes things better, and the improvement grows with each step. Above it, redundancy only gives the errors more places to strike. That dividing line is called a **threshold**, and Lesson 4.9 is about it.

<figure class="wg-fig">
<div class="wg" data-widget="repcode"><p class="wg-alt">Interactive chart of the repetition code: the chance that majority vote fails, against the flip probability per copy, for 1, 3, 5, 7 and 9 copies, with a switch from bit flips to the phase flips of the quantum version.</p></div>
<figcaption><b>Try it.</b> At p = 10%, step from 1 copy to 9 and watch the failure rate fall from 10% to under 0.1%. Then drag p toward 50% and watch the curves bunch together. Finally switch the noise to phase flips: more copies now make things worse.</figcaption>
</figure>

## Three reasons it seemed impossible for qubits

Hamming's codes, and the repetition code, rely on things that bits allow and qubits do not.

**Copying.** A repetition code starts by copying the bit. The no-cloning theorem of Lesson 1.7 forbids copying an unknown quantum state: no circuit turns $\ket{\psi}\ket{0}\ket{0}$ into $\ket{\psi}\ket{\psi}\ket{\psi}$ for every $\ket{\psi}$.

**Continuous errors.** A bit is either flipped or not. A qubit can be turned by any small angle: noise can apply a rotation $e^{-i\epsilon X}$ for any small $\epsilon$, so the set of possible errors is a continuum, as Lesson 3.4 describes. A code that fixes one error of each kind seems to face infinitely many kinds.

**Measurement.** Majority vote reads the copies. Reading a qubit collapses its superposition (Lesson 1.3), destroying the amplitudes the code was meant to protect.

Qubits also suffer an error with no classical counterpart. The phase flip $Z$ leaves $\ket{0}$ alone and turns $\ket{1}$ into $-\ket{1}$, so it changes $\ket{+}$ into $\ket{-}$ while leaving every bit value untouched.

These objections were taken seriously. In a 1995 paper in *Physical Review A*, W. G. Unruh analysed a quantum computer coupled to its surroundings. He found that the coupling had to be small and the calculation had to finish within the thermal time scale $\hbar / k_B T$, and that for longer runs the limit on the coupling became much stricter. In August 1996, *Physics Today* ran an article by Serge Haroche and Jean-Michel Raimond under the title "Quantum computing: dream or nightmare?".

## How the objections fall

The answer came in 1995 and 1996, in Shor's code of Lesson 4.3 and the codes that followed. Each obstacle has a way around it, and the three-qubit code already shows the first two.

**Spread the state without copying it.** Two CNOTs from the first qubit to two fresh qubits in $\ket{0}$ give

$$
\alpha\ket{0} + \beta\ket{1} \;\mapsto\; \alpha\ket{000} + \beta\ket{111}.
$$

This is not three copies. Three copies would be $(\alpha\ket{0} + \beta\ket{1})^{\otimes 3}$, with eight terms such as $\alpha^2\beta\ket{001}$. The encoded state has two terms, and no single qubit holds $\ket{\psi}$: the information sits in the correlations between them.

**Measure parities, not values.** After an X error on the second qubit the state is $\alpha\ket{010} + \beta\ket{101}$. Ask instead whether qubits 1 and 2 agree, and whether qubits 2 and 3 agree. Both terms give the same answers, disagree and disagree, which point at qubit 2. Because the answers are the same for both terms, learning them reveals nothing about $\alpha$ and $\beta$, and the superposition survives.

::: example Parities for each single flip
For the state $\alpha\ket{000} + \beta\ket{111}$, the two parity questions give:

<div class="table-wrap" markdown="1">

| Error | State | Qubits 1, 2 agree? | Qubits 2, 3 agree? |
|---|---|---|---|
| none | $\alpha\ket{000} + \beta\ket{111}$ | yes | yes |
| X on qubit 1 | $\alpha\ket{100} + \beta\ket{011}$ | no | yes |
| X on qubit 2 | $\alpha\ket{010} + \beta\ket{101}$ | no | no |
| X on qubit 3 | $\alpha\ket{001} + \beta\ket{110}$ | yes | no |

</div>

Each single flip gives its own pair of answers, so applying X to the named qubit undoes it.
:::

The pair of answers is called the **syndrome**, after the medical word for a pattern of symptoms. Lesson 4.2 builds the circuit that measures it with helper qubits.

**Continuous errors become discrete.** Measuring the syndrome forces a small rotation to choose: either no error happened or a whole X did. Lesson 4.2 works this out, and Lesson 4.3 shows why fixing X and Z on each qubit is enough to fix every error on it.

**Phase flips need their own protection.** The widget's last setting shows the problem: under phase flips the state $\alpha\ket{000} + \beta\ket{111}$ fails whenever an odd number of qubits suffer a Z, which for small $p$ is about $3p$, three times worse than a bare qubit. Lesson 4.2 protects against phase flips instead, and Lesson 4.3 combines the two.

::: pitfall "The code makes three copies of the qubit"
It spreads one qubit's worth of information over three qubits by entangling them. None of the three is in the state $\ket{\psi}$, and measuring any one of them would collapse the whole encoded state. The no-cloning theorem is never broken.
:::

::: pitfall "More qubits always means fewer errors"
Redundancy helps only below the threshold, and only against the errors the code was built for. The repetition code fails more often when copies are added if $p > \frac12$, and it fails more often under phase flips at any $p$. Every code has errors it cannot see, and the art is to make those rare.
:::

::: lab Where this shows up
Repetition codes were among the first codes to run on superconducting chips, because they need only a line of qubits. In 2015 Julian Kelly and colleagues ran one on a linear array of nine qubits: after eight rounds of checks, the encoded bit failed 2.7 times less often than a single qubit with five qubits in the code, and 8.5 times less often with nine.

In 2021 Google ran repetition codes from 5 to 21 qubits and reported that the logical error per round fell by more than a factor of 100 across that range, stable over 50 rounds of correction. The title of the paper is precise about the limit: the codes suppressed bit flips or phase flips, one kind at a time.

In 2023 the same group ran a distance-25 repetition code and found an error floor of $1.7 \times 10^{-6}$ per round, set by a single high-energy event that disturbed many qubits at once. Without that one event the rate was $1.6 \times 10^{-7}$. Correlated errors of this kind break the assumption of independent faults on which the counting above rests.
:::

## Summary

- With error probability $p$ per operation, a run of $N$ operations is clean with probability about $e^{-pN}$. Physical rates near $10^{-3}$ fall many orders of magnitude short of what runs of $10^8$ gates need.
- The repetition code with majority vote fails with probability $3p^2 - 2p^3$ for three copies, and in general about $\binom{n}{(n+1)/2} p^{(n+1)/2}$. It helps exactly when $p < \frac12$, the first example of a threshold.
- Qubits seemed to rule out correction: they cannot be copied, their errors are continuous, measurement collapses them, and they suffer phase flips as well as bit flips.
- Encoding $\alpha\ket{0} + \beta\ket{1}$ as $\alpha\ket{000} + \beta\ket{111}$ spreads the state without copying it, and measuring parities locates a flip without revealing $\alpha$ or $\beta$.
- The bit-flip code is three times worse than a bare qubit against phase flips. The next two lessons deal with that.

## Exercises

::: exercise 1 · Warm-up
Each gate fails with probability $10^{-3}$. Compute the probability that a run of 1,000 gates is error-free, exactly and with the approximation $e^{-pN}$. What is the expected number of errors in a run of a million gates?

::: solution
Exactly, $0.999^{1000} \approx 0.3677$; the approximation gives $e^{-1} \approx 0.3679$. A million gates have $pN = 1000$ expected errors, and the chance of none is about $e^{-1000}$, which is zero for every practical purpose.
:::
:::

::: exercise 2 · Warm-up
Compute the logical error of the three-bit repetition code for $p = 0.1$ and $p = 0.01$. By what factor does the code improve on a single bit in each case?

::: solution
$3p^2 - 2p^3$ gives $0.03 - 0.002 = 0.028$ at $p = 0.1$, a factor of about 3.6, and $3 \times 10^{-4} - 2 \times 10^{-6} = 2.98 \times 10^{-4}$ at $p = 0.01$, a factor of about 34. The smaller $p$ is, the more the square helps.
:::
:::

::: exercise 3 · Core
Show that $3p^2 - 2p^3 < p$ exactly when $0 < p < \frac12$. What happens at $p = \frac12$, and why is that obvious without algebra?

::: solution
Divide by $p > 0$: the condition is $3p - 2p^2 < 1$, that is $2p^2 - 3p + 1 > 0$, or $(2p - 1)(p - 1) > 0$. For $p < 1$ the second factor is negative, so the first must be too: $p < \frac12$. At $p = \frac12$ the two sides are equal. Each copy is then a fair coin toss carrying no information about the bit, so no way of combining copies can recover it.
:::
:::

::: exercise 4 · Core
Expand $(\alpha\ket{0} + \beta\ket{1})^{\otimes 3}$ and compare it with $\alpha\ket{000} + \beta\ket{111}$. For which states $\alpha\ket{0} + \beta\ket{1}$ do the two agree? Explain why this does not contradict the no-cloning theorem.

::: solution
The product is $\alpha^3\ket{000} + \alpha^2\beta(\ket{001} + \ket{010} + \ket{100}) + \alpha\beta^2(\ket{011} + \ket{101} + \ket{110}) + \beta^3\ket{111}$. It equals the encoded state only if the middle terms vanish, so $\alpha\beta = 0$, and then $\alpha^3 = \alpha$ and $\beta^3 = \beta$ up to phase: the states $\ket{0}$ and $\ket{1}$. The encoding circuit does copy those two basis states, which no-cloning allows because they are orthogonal. For every other state it produces an entangled state, not copies.
:::
:::

::: exercise 5 · Core
The encoded state $\alpha\ket{000} + \beta\ket{111}$ suffers an X error on qubit 3. Write the new state, and give the answers to the two parity questions for each of its two terms. Then suppose instead that X errors hit qubits 1 and 2 together. Which correction does the table in the example choose, and what is the final state?

::: solution
The state becomes $\alpha\ket{001} + \beta\ket{110}$. In both terms qubits 1 and 2 agree and qubits 2 and 3 disagree, which points to qubit 3. With X on qubits 1 and 2 the state is $\alpha\ket{110} + \beta\ket{001}$: qubits 1 and 2 agree, and 2 and 3 disagree, the same answers as an X on qubit 3. The correction applies X to qubit 3, giving $\alpha\ket{111} + \beta\ket{000}$. That is the encoded state with $\alpha$ and $\beta$ swapped, a logical X error. Two flips beat the code, just as two flips beat a majority vote.
:::
:::

::: exercise 6 · Challenge
Under phase flips, each of $n$ qubits in $\alpha\ket{0\cdots0} + \beta\ket{1\cdots1}$ independently suffers a Z with probability $p$. Show that the encoded state ends with the wrong sign with probability $\frac12\big(1 - (1 - 2p)^n\big)$, and compare it with $p$ for $n = 3$ and small $p$.

::: solution
A Z on any qubit multiplies the $\ket{1\cdots1}$ term by $-1$, so the sign is wrong exactly when an odd number of Z errors occur. Let $P_{\text{even}}$ and $P_{\text{odd}}$ be the chances of an even and an odd number. Their sum is $\big((1 - p) + p\big)^n = 1$, and their difference is $\big((1 - p) - p\big)^n = (1 - 2p)^n$, by the binomial theorem with $p$ replaced by $-p$. So $P_{\text{odd}} = \frac12\big(1 - (1 - 2p)^n\big)$. For $n = 3$ this is $3p - 6p^2 + 4p^3 \approx 3p$, three times worse than a bare qubit.
:::
:::

::: exercise 7 · Challenge
Bits are flipped with probability $p = 0.01$. Using the leading term $\binom{n}{(n+1)/2} p^{(n+1)/2}$, find the smallest odd $n$ for which the repetition code's error falls below $10^{-12}$. How many physical bits does each logical bit cost, and how does that cost grow as the target falls?

::: solution
$n = 11$ gives $462 \times 10^{-12} \approx 4.6 \times 10^{-10}$, $n = 13$ gives $1716 \times 10^{-14} \approx 1.7 \times 10^{-11}$, and $n = 15$ gives $6435 \times 10^{-16} \approx 6.4 \times 10^{-13}$, so $n = 15$. The exact sum gives $6.0 \times 10^{-13}$, which agrees. Each logical bit costs 15 physical bits. Each two extra copies buy another factor of about 30, so the cost grows only like the logarithm of the target accuracy. That slow growth is what makes error correction affordable.
:::
:::
