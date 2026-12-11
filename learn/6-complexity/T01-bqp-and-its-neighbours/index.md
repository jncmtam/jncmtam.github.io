---
id: T01
title: BQP and its neighbours
slug: bqp
headline: ["Which problems does a quantum computer make easy?", "Complexity theory gives a precise, partial answer."]
dek: "BQP is the class of decision problems a quantum computer can solve in polynomial time with bounded error. This lesson defines it carefully, shows why the definition is robust, places it among the classical classes P, BPP, NP, PP and PSPACE, and explains what is proved, what is believed and why the central questions are still open."
keywords: ["BQP", "complexity classes", "P", "BPP", "NP", "PP", "PSPACE", "polynomial hierarchy", "error reduction", "Chernoff bound", "uniform circuit families", "path integral", "oracle separation", "relativization", "Bernstein–Vazirani"]
level: L2
minutes: 45
date: 2026-12-11
before: "Lesson 2.1 for oracles, Lesson 1.12 for classical simulation, and Lesson 2.7 for the limits of quantum speed-ups."
prereqs: [A01, C12]
objectives:
  - Define BQP using uniform families of quantum circuits and bounded error
  - Show, with the Chernoff bound, that the error threshold in the definition can be any constant above one half
  - Place BQP between BPP and PP, and prove the containment in PSPACE by a sum over paths
  - Explain what oracle separations show, and why separating BQP from BPP would settle a famous classical question
posts: []
reading:
  - ref: bernstein-vazirani-1997
    where: "The introduction and the definition of BQP"
    why: "The paper that founded quantum complexity theory."
  - ref: watrous-2008
    where: "The sections on BQP and its relationship to classical classes"
    why: "A clear survey of quantum complexity classes by one of the field's leading researchers."
  - ref: dewolf-notes
    where: "The chapter on quantum complexity theory"
    why: "Short, rigorous lecture notes with exercises."
  - ref: raz-tal-2022
    where: "The introduction"
    why: "The oracle separation of BQP from the polynomial hierarchy, and what it means."
quiz:
  - q: "In the definition of BQP, the circuit must answer correctly with probability at least 2/3. What happens if 2/3 is replaced by 0.51?"
    options: ["The class shrinks", "The class becomes PP", "Nothing: repeating and taking the majority boosts any constant above ½", "The class becomes P"]
    answer: 2
    why: "The Chernoff bound shows the error falls exponentially with the number of repetitions, so any constant gap above ½ gives the same class."
  - q: "Which containment is known to hold?"
    options: ["BQP ⊆ PSPACE", "BQP ⊆ NP", "BQP ⊆ BPP", "NP ⊆ BQP"]
    answer: 0
    why: "Amplitudes can be computed as sums over paths using polynomial space. The relationship between BQP and NP is unknown in both directions."
  - q: "Why would a proof that BQP ≠ BPP be a major result in classical complexity theory?"
    options: ["It would show factoring is NP-complete", "It would prove P = NP", "It would show quantum computers are useless", "It would prove P ≠ PSPACE"]
    answer: 3
    why: "BQP ⊆ PSPACE, so a problem in BQP outside BPP would also be in PSPACE outside P."
  - q: "What does an oracle separation, such as BQP ⊄ PH relative to an oracle, establish?"
    options: ["That BQP ⊄ PH unconditionally", "That any proof of BQP ⊆ PH must use techniques that do not relativize", "That BQP = PH", "Nothing at all"]
    answer: 1
    why: "Techniques that work for every oracle cannot prove BQP ⊆ PH, so the separation is evidence for BQP ⊄ PH without settling it."
  - q: "Which problem is in BQP but not known to be in BPP?"
    options: ["Sorting", "Boolean satisfiability", "Integer factoring", "Matrix multiplication"]
    answer: 2
    why: "Shor's algorithm puts factoring in BQP; no efficient classical algorithm is known. Satisfiability is NP-complete and not believed to be in BQP."
---

In 1993 Ethan Bernstein and Umesh Vazirani, at the University of California, Berkeley, set out to do for quantum computers what Turing machines had done for ordinary ones: define precisely what they can compute efficiently. Their paper introduced the quantum Turing machine, defined the class now called BQP, and showed that, relative to an oracle, it contains problems outside its classical counterpart.
{: .lead-in }

Four years later their paper appeared in the *SIAM Journal on Computing*, in the same issue as Peter Shor's factoring algorithm and a paper by Charles Bennett and colleagues showing what quantum computers cannot do. Together they set the questions that this part of the course follows: which problems quantum computers make easy, which they do not, and how we can tell.

## Classes of problems

Complexity theory sorts **decision problems**, questions with a yes-or-no answer about an input of $n$ bits, by the resources needed to answer them as $n$ grows. The classes this lesson uses:

<div class="table-wrap" markdown="1">

| Class | Solved by | Error allowed |
|---|---|---|
| P | a deterministic algorithm in polynomial time | none |
| BPP | a randomised algorithm in polynomial time | at most ⅓ on every input |
| NP | polynomial time, given a certificate that can be checked | none for the checker |
| BQP | a uniform family of quantum circuits of polynomial size | at most ⅓ on every input |
| PP | a randomised algorithm in polynomial time | anything below ½ |
| PSPACE | any algorithm using polynomial memory | none |

</div>

::: definition BQP
A decision problem is in **BQP** (bounded-error quantum polynomial time) if there is a classical algorithm that, given $n$, outputs in polynomial time a quantum circuit $C_n$ of polynomial size such that, for every input $x$ of length $n$, running $C_n$ on $|x\rangle|0\cdots0\rangle$ and measuring the first qubit gives the right answer with probability at least $\frac23$.
:::

The classical algorithm that writes down the circuits is what makes the family **uniform**: it stops the definition from hiding the answers to hard problems inside the circuit design.

## Why the definition is robust

Three choices in the definition look arbitrary, and none of them matters.

**The error bound.** Run the circuit $k$ times and take the majority answer. If each run is right with probability $p > \frac12$, the majority is wrong with probability at most $e^{-2k(p - 1/2)^2}$ (the Chernoff bound). A fixed number of repetitions turns $\frac23$ into $0.99$, and polynomially many turn it into $1 - 2^{-n}$.

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="amplify"><p class="wg-alt">Interactive chart of majority voting. Sliders set the probability p that one run is right, from 0.5 to 0.95, and the odd number of runs k, from 1 to 101. A chart with a logarithmic vertical axis plots the chance that the majority is wrong against k: the exact value in green and the Chernoff bound dashed. Readouts give the error after k runs and the number of runs needed for an error of one in a million.</p></div>
<figcaption><b>Try it.</b> At p = 0.67 and 15 runs the majority is wrong about 8% of the time; at 101 runs, about 2 in 10,000, and 185 runs reach one in a million. Lower p to 0.55: the curve still falls, only more slowly. At exactly 0.5 it stays flat.</figcaption>
</figure>

**The gate set.** Any universal gate set approximates any other with only polylogarithmic overhead (the Solovay–Kitaev theorem, Lesson 1.10), so the class does not depend on which gates are allowed.

**Intermediate measurements and classical control.** Measurements in the middle of a circuit can be deferred to the end, so allowing them, or allowing classical computation between quantum steps, does not change the class.

## Where BQP sits

::: result Known containments
$$\text{P} \subseteq \text{BPP} \subseteq \text{BQP} \subseteq \text{PP} \subseteq \text{PSPACE}.$$
:::

The first two inclusions say a quantum computer can do anything a classical one can, including flip coins: reversible classical circuits run on qubits (Lesson 0.6), and a Hadamard followed by a measurement is a fair coin. The upper bounds come from computing the acceptance probability classically.

**BQP ⊆ PSPACE.** The amplitude of an output is a sum over all sequences of intermediate basis states, one term per "path" through the circuit, as in Feynman's path integral. There are exponentially many paths, but they can be summed one at a time, reusing memory, so polynomial space suffices (Exercise 3). Leonard Adleman, Jonathan DeMarrais and Ming-Deh Huang sharpened this to **BQP ⊆ PP** in 1997, and in 1999 Lance Fortnow and John Rogers showed that a PP machine gains nothing from a BQP subroutine.

What is in BQP but not believed to be in BPP? Integer factoring and discrete logarithms (Lesson 2.5), and simulating the dynamics of quantum systems (Lesson 2.8), whose general form is BQP-complete: every problem in BQP reduces to it.

What is believed to be outside BQP? NP-complete problems such as satisfiability. No efficient quantum algorithm is known for them, and the lower bound of Bennett and colleagues (Lesson 2.7) shows that any algorithm treating the problem as a black box needs exponential time. The relationship between BQP and NP is unknown in both directions.

## What cannot be proved, yet

Since BQP ⊆ PSPACE, a proof that some problem is in BQP but not in BPP would also show P ≠ PSPACE, a question open since the 1970s. So the belief that quantum computers are more powerful rests on three kinds of evidence:

- **Hard problems with quantum algorithms.** Factoring has resisted classical attack for decades.
- **Oracle separations.** Relative to oracles, black boxes that the algorithm can query, BQP provably exceeds BPP; Simon's problem (Lesson 2.2) is an example. In 2018 Ran Raz and Avishay Tal found an oracle relative to which BQP is not even contained in the polynomial hierarchy PH, which includes NP and much more.
- **Sampling arguments.** If certain quantum sampling tasks were classically easy, the polynomial hierarchy would collapse (Lesson 6.3).

An oracle separation proves that any technique that works the same for every oracle cannot prove the opposite inclusion. It does not settle the unrelativized question: there are classical examples where oracle results and the true answer differ.

::: pitfall "A quantum computer tries every answer at once, so it solves NP-complete problems"
A quantum state can hold a superposition of all candidate answers, but measuring it gives one at random. Useful algorithms arrange interference so that wrong answers cancel, which needs structure in the problem. For unstructured search the best possible speed-up is quadratic (Lesson 2.7), so for an NP-complete problem with no exploitable structure a quantum computer still needs exponential time.
:::

::: lab Where this shows up
These classes set expectations for applications. Cryptography takes the BQP membership of factoring seriously enough to replace RSA (Part 7). Claims of exponential speed-up for optimisation, which would put NP-hard problems in BQP, should be read with suspicion. And the gap between "in BQP" and "useful" is large: a problem in BQP may still need millions of physical qubits (Lesson 2.12), and a problem believed to be outside BPP may have classical heuristics good enough in practice.
:::

## Summary

- BQP is the class of decision problems solved by uniform families of polynomial-size quantum circuits with error at most ⅓ on every input.
- The definition is robust: the error bound can be any constant above ½, the gate set any universal one, and intermediate measurements are allowed.
- $\text{P} \subseteq \text{BPP} \subseteq \text{BQP} \subseteq \text{PP} \subseteq \text{PSPACE}$. The relationship with NP is unknown.
- Factoring and quantum simulation are in BQP and believed not to be in BPP. NP-complete problems are believed not to be in BQP.
- Proving BQP ≠ BPP would prove P ≠ PSPACE. The evidence comes from hard problems, oracle separations and sampling arguments.

## Exercises

::: exercise 1 · Warm-up
Using the Chernoff bound $e^{-2k(p - 1/2)^2}$, how many runs make the error at most $10^{-6}$ when $p = \frac23$? Compare with the exact value from the widget.

::: solution
$2k/36 \geq \ln10^6 \approx 13.8$, so $k \geq 249$. The exact binomial tail needs 193 runs at $p = \frac23$ (185 at $p = 0.67$): the bound is loose by a constant factor, but it has the right exponential form.
:::
:::

::: exercise 2 · Warm-up
Explain why BPP ⊆ BQP: how can a quantum circuit simulate a randomised classical algorithm?

::: solution
Each random bit can be produced by preparing $|0\rangle$, applying $H$ and measuring, or, without measuring, by leaving the qubit in $|+\rangle$ and using it as a control. The deterministic part runs as a reversible circuit of Toffoli and NOT gates with polynomial overhead (Lesson 0.6). The output distribution is the same as the classical algorithm's.
:::
:::

::: exercise 3 · Core
A circuit of $T$ gates acts on $n$ qubits. Write the amplitude $\langle y|U_T\cdots U_1|x\rangle$ as a sum over intermediate basis states. How many terms are there, and how much memory does a depth-first evaluation need? Conclude that BQP ⊆ PSPACE.

::: solution
Inserting $\sum_z |z\rangle\langle z|$ between gates gives $\sum_{z_1,\ldots,z_{T-1}} \prod_t \langle z_t|U_t|z_{t-1}\rangle$, with up to $2^{n(T-1)}$ terms; since each gate touches at most two qubits, only $4^{T}$ are non-zero. A recursive evaluation stores the current path, $T$ basis states of $n$ bits, plus a running sum: $O(nT)$ memory, polynomial. The acceptance probability is a sum of $|{\rm amplitude}|^2$ over outputs, which can also be accumulated one output at a time. So a polynomial-space machine computes the acceptance probability to enough precision and decides whether it is above ½.
:::
:::

::: exercise 4 · Core
Suppose someone proves that factoring is not in BPP. Which open problem in classical complexity is solved as a side effect, and why?

::: solution
Factoring (as a decision problem) is in BQP, and BQP ⊆ PSPACE, so factoring would be in PSPACE but not in BPP, hence not in P. That proves P ≠ PSPACE. It would also prove P ≠ NP, since the decision version of factoring is in NP.
:::
:::

::: exercise 5 · Core
A quantum algorithm answers correctly with probability $\frac12 + \frac1n$ on inputs of size $n$. Is the problem in BQP? What if the probability were $\frac12 + 2^{-n}$?

::: solution
With gap $\frac1n$, the Chernoff bound needs $k \geq \ln(3)\,n^2/2$ repetitions for error $\frac13$, a polynomial number, so the problem is in BQP. With gap $2^{-n}$, the same argument needs about $4^n$ repetitions, so it does not show membership in BQP. Unbounded gaps of this kind define PP, which is believed to be much larger.
:::
:::

::: exercise 6 · Challenge
The Hadamard and Toffoli gates together are universal for BQP. In a circuit with $h$ Hadamards and any number of Toffolis, show that every path has amplitude $\pm 2^{-h/2}$, so each output amplitude is $(N_+ - N_-)/2^{h/2}$, where $N_\pm$ count paths of each sign. Why does this suggest that acceptance probabilities can be expressed with counting functions, the idea behind BQP ⊆ PP?

::: solution
Toffoli is a permutation of basis states, so it contributes a factor 1 and does not branch. Each Hadamard branches into two paths with factors $\pm\frac{1}{\sqrt2}$. A path through all $h$ Hadamards therefore has amplitude $\pm2^{-h/2}$, and the amplitude of an output is the signed count divided by $2^{h/2}$. Whether a given path exists and what its sign is can be checked in polynomial time, so $N_+$ and $N_-$ are counting functions of polynomial-time predicates. The acceptance probability is a sum of squares of such differences, which a PP machine can compare with ½ using its own counting.
:::
:::

::: exercise 7 · Challenge
Explain the difference between "there is an oracle $O$ such that $\text{BQP}^O \not\subseteq \text{PH}^O$" and "BQP ⊄ PH". Why do researchers still treat such oracle results as evidence?

::: solution
The first statement is about machines that may query a fixed black box; it is proved. The second is about ordinary machines and is open. An oracle result shows that any proof of $\text{BQP} \subseteq \text{PH}$ must use a technique that behaves differently with and without oracles, since a relativising proof would also give $\text{BQP}^O \subseteq \text{PH}^O$. Such techniques exist but are rare, so oracle results rule out the most common proof methods and indicate which way the answer probably goes. They are evidence because the quantum algorithm in the oracle setting usually reflects a real structural advantage, as Simon's problem did for Shor's.
:::
:::
