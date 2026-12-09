---
id: E11
title: Magic states and distillation
slug: magic-states-and-distillation
headline: ["Fifteen poor states go in.", "One far better state comes out."]
dek: "Clifford gates are cheap to protect and easy to simulate, and with them alone a quantum computer is no more powerful than a laptop. In 2004 Sergey Bravyi and Alexei Kitaev showed that perfect Clifford gates become universal when given a supply of noisy copies of particular states, which they called magic states, and that those copies can be purified by Clifford circuits and measurement. This lesson explains why the T gate is made from a state, how 15-to-1 distillation turns errors of $\\varepsilon$ into $35\\varepsilon^3$, what it costs, and what recent experiments and newer methods have changed."
keywords: ["magic state", "magic state distillation", "15-to-1 distillation", "Bravyi-Kitaev", "magic state injection", "T gate", "Reed-Muller code", "magic state factory", "magic state cultivation", "post-selection", "twirling", "non-Clifford resources"]
level: L3
minutes: 50
date: 2026-12-08
before: "Lesson 4.10 for why no code offers every gate transversally, and Lesson 1.11 for the T gate built from a magic state."
prereqs: [E10]
objectives:
  - Explain why a fault-tolerant T gate is made by consuming a magic state, and why preparing that state directly is not reliable enough
  - Describe 15-to-1 distillation, and derive why its output error is about $35\varepsilon^3$
  - Compute the error, success rate and number of input states for several rounds, and find the threshold above which distillation fails
  - Describe how factories, smaller code distances and magic-state cultivation have lowered the cost
posts: [gpu-in-the-loop]
reading:
  - ref: bravyi-kitaev-2005
    where: "The introduction and the sections on the two protocols"
    why: "Magic states named and defined, the 15-to-1 and 5-to-1 protocols, and the thresholds for both."
  - ref: litinski-2019-magic
    where: "The introduction"
    why: "Why factories can run most of their qubits at a lower code distance than the rest of the machine."
  - ref: gidney-2024-cultivation
    where: "The abstract and introduction"
    why: "Growing a T state inside a surface-code patch at roughly the cost of a CNOT."
  - ref: rodriguez-2025
    where: "The abstract and the main results"
    why: "Distillation carried out on encoded qubits on a neutral-atom machine."
  - ref: nielsen-chuang
    where: "Section 10.6.2"
    why: "The fault-tolerant π/8 gate from an encoded ancilla state, the textbook version of injection."
quiz:
  - q: "Why is the T gate made by consuming a magic state, rather than applied directly to encoded qubits?"
    options: ["Because T is not unitary", "Because magic states are cheaper than Clifford gates", "Because T gates cannot be measured", "Because the codes in use have no transversal T, and by the Eastin–Knill theorem no code has every gate transversal"]
    answer: 3
    why: "Clifford gates and measurements can be made fault-tolerant on the code. Consuming a magic state with them gives the T gate without any non-Clifford operation on the data."
  - q: "In 15-to-1 distillation, each input carries an error with probability $\\varepsilon$. What is the output error to leading order?"
    options: ["$15\\varepsilon$", "$35\\varepsilon^3$", "$\\varepsilon^2$", "$\\varepsilon/15$"]
    answer: 1
    why: "Patterns of one or two errors are always detected. The smallest undetected harmful patterns have three errors, and there are 35 of them."
  - q: "What happens when one of the checks in a distillation batch fires?"
    options: ["The error is corrected", "The output is used with a warning", "The checks are measured again", "The whole batch is discarded and its states are not used"]
    answer: 3
    why: "Distillation detects and discards. The price is the discarded batches, about $15\\varepsilon$ of them for small $\\varepsilon$."
  - q: "Input states have an error of 20%. What does 15-to-1 distillation do to them?"
    options: ["Improves them a little", "Makes them worse, because 20% is above the protocol's threshold of about 14%", "Makes them perfect", "Leaves them unchanged"]
    answer: 1
    why: "Above the threshold, undetected harmful patterns are common enough that the output is worse than the input."
  - q: "What is magic-state cultivation?"
    options: ["Distillation run on GPUs", "A way to make T gates transversal", "A neutral-atom technique for moving magic states", "A method that grows a T state inside a surface-code patch through repeated checks and post-selection, at roughly the cost of a lattice-surgery CNOT"]
    answer: 3
    why: "Proposed in a 2024 preprint by Gidney, Shutty and Jones, it avoids large factories for many purposes."
---

In March 2004 Sergey Bravyi and Alexei Kitaev posted a paper with a thought experiment in its title: "Universal quantum computation with ideal Clifford gates and noisy ancillas". Suppose, they wrote, that a machine can perform every Clifford gate and every Pauli measurement perfectly, as a good error-correcting code allows. Such a machine is no more powerful than a classical computer, by the Gottesman–Knill theorem of Lesson 4.6. Now give it a supply of extra qubits prepared in some state, each copy noisy. When does the machine become universal?
{: .lead-in }

Their answer named a new resource. For certain states, which they called **magic states**, a supply of noisy copies is enough, provided the noise is below a threshold. The machine purifies the copies using only its Clifford gates and measurements, keeping the good outputs and throwing away the rest, and then spends each purified copy on one non-Clifford gate. They called the purification **distillation**. Two decades later, magic-state distillation is the standard plan for the T gates of a fault-tolerant computer, and its cost has been one of the largest items in many estimates of how big such a computer must be.

## Why the T gate is made from a state

Lesson 4.10 ended with a gap. The codes in use have transversal Clifford gates and no transversal T, and the Eastin–Knill theorem says some gate must always be missing. Lesson 1.11 had already shown how to fill it. The magic state is

$$
\ket{A} = T\ket{+} = \tfrac{1}{\sqrt2}\big(\ket{0} + e^{i\pi/4}\ket{1}\big),
$$

and a CNOT from the data qubit into $\ket{A}$, a measurement, and an S correction when the result is 1, together apply T to the data. Every step except the state itself is a Clifford gate or a measurement, which the code can protect. So the whole problem of a fault-tolerant T gate becomes the problem of making a good encoded copy of $\ket{A}$.

The direct way is **injection**: prepare $\ket{A}$ on one physical qubit and grow a code around it. While the state sits on one or a few unprotected qubits, any fault spoils it, so its error is about the physical error rate, $10^{-3}$ at best on today's machines. An algorithm with $10^9$ T gates needs each one far better than that.

::: pitfall "A magic state is a special kind of qubit"
It is an ordinary qubit in an ordinary state. What makes $\ket{A}$ special is that it is not a stabilizer state: on the Bloch sphere it lies halfway between $+x$ and $+y$, away from the six points that Clifford circuits can reach. That is why Clifford operations cannot make it from scratch, and why it carries what they lack.
:::

## 15-to-1 distillation

Bravyi and Kitaev's best-known protocol takes 15 noisy copies and returns one. It is built on the 15-qubit quantum Reed–Muller code of Lesson 4.10, the code with a transversal T gate. The circuit prepares that code's logical $\ket{+}$, applies T to all 15 qubits by consuming the 15 noisy magic states, measures the code's four X-type checks, and decodes the logical qubit, which now holds a magic state.

A first simplification makes the noise easy to count. By applying random Clifford gates that leave $\ket{A}$ unchanged, any noise on the inputs can be turned into a single kind of error, a Z on the state, occurring with some probability $\varepsilon$. Each consumed input then leaves a Z error on its qubit of the code with probability $\varepsilon$.

Label the 15 qubits by the numbers 1 to 15 written as four bits. The four checks read the parity of the errors over the qubits whose label has a 1 in a given position, so the four outcomes together spell out the bitwise XOR of the labels of the qubits in error.

- **One error** gives the label of that qubit, never zero: detected.
- **Two errors** give the XOR of two different labels, never zero: detected.
- **Three errors** go unseen when their labels XOR to zero, such as 1, 2 and 3. An odd number of Z errors acts as the logical Z, so the output is wrong.

::: result 15-to-1 distillation
If each input has independent error probability $\varepsilon$, the batch is kept with probability about $1 - 15\varepsilon$, and a kept output has error

$$
\varepsilon_\text{out} \approx 35\,\varepsilon^3 ,
$$

the 35 being the number of sets of three labels whose XOR is zero. Undetected patterns with an even number of errors act as checks of the code and do no harm.
:::

At $\varepsilon = 10^{-3}$ one round gives $3.5 \times 10^{-8}$, and a second round, fed with those outputs, gives about $1.5 \times 10^{-21}$, for about 228 input states per final output once discarded batches are counted. The cube makes each round very powerful when the inputs are good, and weak when they are not. Solving $35\varepsilon^3 = \varepsilon$ suggests a threshold of $1/\sqrt{35} \approx 17\%$; the exact rate, which counts all undetected patterns, puts it at about 14.1%. Above it, each round makes things worse.

<figure class="wg-fig">
<div class="wg" data-widget="distill"><p class="wg-alt">Interactive 15-to-1 distillation. Fifteen input squares, labelled 0001 to 1111, show which inputs carry a Z error in a batch, and four check lamps show which checks fire; the batch is reported as discarded, kept and good, or kept but wrong. Below, a log-log plot shows the exact output error against the input error, the line of no change, the threshold near 14%, and green steps that follow the error through one to three rounds. A slider sets the input error, and the panel reports the output error and the number of inputs used per output.</p></div>
<figcaption><b>Try it.</b> At ε = 1%, run single batches until one is discarded and look at which checks fired. Then run 10,000 batches and compare the kept fraction with the prediction. Switch to two and three rounds and watch the green steps fall off the plot. Finally slide ε past 14% and watch the steps climb instead.</figcaption>
</figure>

::: pitfall "Distillation corrects errors in magic states"
It only detects them. A batch with a detected error is thrown away whole, and the output of a kept batch is good only because the remaining undetected patterns are rare. The cost is paid in discarded inputs and in the time a computation waits for a good state.
:::

## The cost, and how it has fallen

Each round of 15-to-1 needs 15 encoded input states and a sequence of encoded Clifford operations and measurements. Early resource estimates set aside large regions of a machine, called **magic-state factories**, to run it continuously, and those regions were often a large fraction of the whole.

Three ideas have cut the cost.

- **Smaller codes inside factories.** A fault in the first round of distillation is caught by the checks of the later rounds, so those qubits need less protection. Daniel Litinski showed in 2019 that most qubits of a factory can use a smaller code distance than the rest of the machine, which shrinks factories considerably.
- **Better protocols.** Many other distillation schemes exist, with different ratios of inputs to outputs and different powers of $\varepsilon$, and the right choice depends on the starting error and the target.
- **Cultivation.** In a 2024 preprint, Craig Gidney, Noah Shutty and Cody Jones described growing a T state inside a single surface-code patch: inject it, check it repeatedly while the patch grows, and discard it at the first sign of trouble. They reported that it uses roughly as many physical gates as a lattice-surgery CNOT of the same reliability, and reaches a logical error as low as $2 \times 10^{-9}$ at a uniform physical error rate of $10^{-3}$.

::: lab Where this shows up
In a paper published in *Nature* in 2025, a team from QuEra, Harvard and MIT reported distillation carried out on encoded qubits, on a neutral-atom machine. They used the 5-to-1 protocol from Bravyi and Kitaev's paper, which purifies a different kind of magic state, with each input encoded in a colour code. With inputs of fidelity 95.1% in distance-3 codes, the output reached 99.4%; with distance-5 codes, 92.5% became 98.6%. The figures count only runs that passed the paper's post-selection on the checks.

The [GPU-in-the-loop](/posts/gpu-in-the-loop/) experiment on Quantinuum's Helios consumed seven magic states, each prepared in the Steane code, to make the seven T steps of a logical Toffoli gate. Each step was a fork: whether a correction followed depended on a measurement, and all 128 routes through the seven forks appeared in the kept runs. With computational basis states as inputs, 64.6% of outputs were correct, against 12.5% for a random guess among the eight possible answers.
:::

## Summary

- A fault-tolerant T gate consumes a magic state $\ket{A} = T\ket{+}$ through Clifford gates and a measurement. Injection prepares $\ket{A}$ with an error near the physical rate, too high for long algorithms.
- 15-to-1 distillation uses the 15-qubit Reed–Muller code. Its checks detect every pattern of one or two errors; the 35 undetected three-error patterns give $\varepsilon_\text{out} \approx 35\varepsilon^3$.
- Batches are kept with probability about $1 - 15\varepsilon$. Two rounds take $10^{-3}$ to about $10^{-21}$ at a cost of about 228 inputs. The threshold is about 14.1%.
- Factories used to dominate resource estimates. Lower distances inside factories, better protocols, and magic-state cultivation have cut the cost.
- Distillation has been demonstrated on encoded qubits in neutral atoms, and logical T steps fed by magic states have run on trapped ions.

## Exercises

::: exercise 1 · Warm-up
Find the Bloch vector of $\ket{A} = \frac{1}{\sqrt2}(\ket{0} + e^{i\pi/4}\ket{1})$, and explain why it is not a stabilizer state.

::: solution
A state $\frac{1}{\sqrt2}(\ket{0} + e^{i\phi}\ket{1})$ has Bloch vector $(\cos\phi, \sin\phi, 0)$. With $\phi = \pi/4$ that is $(\frac{1}{\sqrt2}, \frac{1}{\sqrt2}, 0)$, halfway between $+x$ and $+y$. The one-qubit stabilizer states are the six points $\pm x, \pm y, \pm z$, and this is not one of them.
:::
:::

::: exercise 2 · Warm-up
Inputs have $\varepsilon = 0.01$. Estimate the output error and the fraction of batches kept in one round of 15-to-1, using the leading-order formulas.

::: solution
$35 \times 10^{-6} = 3.5 \times 10^{-5}$; the exact rate is $3.6 \times 10^{-5}$. Kept fraction about $1 - 15 \times 0.01 = 0.85$; the exact value, $(1 + 15(1 - 2\varepsilon)^8)/16$, is 0.86.
:::
:::

::: exercise 3 · Core
Starting from $\varepsilon = 10^{-3}$, compute the output error after one and two rounds, and the number of input states per final output, taking the kept fraction of the first round as $0.985$ and of the second as 1.

::: solution
One round: $35 \times 10^{-9} = 3.5 \times 10^{-8}$. Two rounds: $35 \times (3.5 \times 10^{-8})^3 \approx 1.5 \times 10^{-21}$. Each second-round batch uses 15 first-round outputs, each of which costs $15/0.985 \approx 15.2$ inputs: about $15 \times 15.2 \approx 228$ inputs per final output.
:::
:::

::: exercise 4 · Core
Count the sets of three distinct labels from 1 to 15 whose bitwise XOR is zero, and confirm the 35 in $35\varepsilon^3$.

::: solution
Choose the first label in 15 ways and the second in 14. The third must equal their XOR, which is nonzero and different from both, so it is determined. Each set has been counted $3! = 6$ times: $15 \times 14 / 6 = 35$.
:::
:::

::: exercise 5 · Core
Solve $35\varepsilon^3 = \varepsilon$ for the leading-order threshold. The exact threshold is about 0.141. Why is it lower?

::: solution
$\varepsilon^2 = 1/35$, so $\varepsilon \approx 0.169$. The leading-order formula counts only the 35 three-error patterns. Near the threshold, undetected patterns with five, seven or more errors are no longer rare, and they make the output worse than $35\varepsilon^3$ suggests. In the widget, compare the exact curve with $35\varepsilon^3$ at $\varepsilon = 0.1$: about 0.048 against 0.035.
:::
:::

::: exercise 6 · Challenge
Using the labels, show that every pattern of one or two errors is detected, that some patterns of four errors are not, and that undetected patterns with an even number of errors leave the output correct.

::: solution
One error with label $a$ gives syndrome $a \neq 0$. Two errors give $a \oplus b$, which is zero only if $a = b$. Four labels such as 1, 2, 4 and 7 have XOR zero, so that pattern is undetected. Undetected patterns are exactly the words of the [15, 11] Hamming code. The Z-type checks of the 15-qubit code are its even-weight words, and the logical Z is $Z^{\otimes 15}$, of odd weight. An undetected pattern of even weight is a check and does nothing; one of odd weight differs from $Z^{\otimes 15}$ by a check and flips the output.
:::
:::

::: exercise 7 · Challenge
A target of $10^{-12}$ must be reached from $\varepsilon = 10^{-3}$. Compare 15-to-1 with a protocol that takes 5 inputs to 1 output with $\varepsilon \to 5\varepsilon^2$, counting rounds and inputs per output and ignoring discarded batches. Then name two costs this count leaves out.

::: solution
15-to-1: one round gives $3.5 \times 10^{-8}$, two give $1.5 \times 10^{-21}$; two rounds, $15^2 = 225$ inputs. The 5-to-1 protocol: $5 \times 10^{-6}$, then $1.25 \times 10^{-10}$, then $7.8 \times 10^{-20}$; three rounds, $5^3 = 125$ inputs. The second uses fewer inputs but more rounds. The count leaves out the time each round takes, which delays every T gate, and the size and distance of the encoded qubits each round needs, which set the physical qubit count. It also ignores that the real 5-to-1 protocol of Bravyi and Kitaev purifies a different kind of magic state from the one a T gate consumes.
:::
:::
