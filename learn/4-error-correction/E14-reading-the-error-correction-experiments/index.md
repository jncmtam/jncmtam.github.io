---
id: E14
title: Reading the error-correction experiments
slug: reading-the-error-correction-experiments
headline: ["A logical error rate is one number.", "The questions around it say what it means."]
dek: "Error-correction results now arrive every few months, with headlines about logical qubits, break-even and errors falling by large factors. Each rests on choices: what was protected, for how long, compared with what, which runs were counted and how they were decoded. This lesson gathers the questions that turn a headline into a result, applies them to the landmark experiments of the last decade, and projects from today's measured numbers to the size of a useful machine."
keywords: ["logical error rate", "error per cycle", "break-even", "suppression factor Lambda", "post-selection", "quantum memory experiment", "logical gate experiment", "error detection", "real-time decoding", "preprint", "peer review", "resource projection", "Google Quantum AI", "Quantinuum", "QuEra"]
level: L3
minutes: 60
date: 2026-12-08
before: "Lesson 4.9 for thresholds and Λ, and Lesson 4.13 for codes beyond the surface code. The rest of Part 4 helps throughout."
prereqs: [E09, E13]
objectives:
  - "Ask the questions that decide what a reported logical error rate means: what was protected, per what, compared with what, and which runs were kept"
  - Tell a memory experiment from a logic experiment, error detection from error correction, and break-even from below threshold
  - Read the landmark experiments of 2021 to 2026 with these questions, and say what each did and did not show
  - Project from a measured Λ to the distance and qubit count needed for a target error, and state the assumptions behind the projection
posts: [gpu-in-the-loop]
reading:
  - ref: acharya-2025
    where: "The abstract and the main results"
    why: "The clearest current example of a memory below threshold: Λ, break-even and real-time decoding reported together."
  - ref: acharya-2023
    where: "The abstract and the main results"
    why: "The first larger surface code to beat a smaller one, by a small margin, with an honest account of error floors."
  - ref: bluvstein-2024
    where: "The abstract and the overview figure"
    why: "Many logical qubits on reconfigurable atoms, with a mix of error correction and error detection."
  - ref: ryan-anderson-2021
    where: "The abstract and introduction"
    why: "Repeated rounds of error correction on trapped ions, with decisions made during the run."
  - ref: rodriguez-2025
    where: "The abstract"
    why: "A logical operation beyond Clifford gates, with results stated after post-selection."
  - ref: brown-2026
    where: "The results and the discussion of limitations"
    why: "A logical Toffoli with real-time GPU decoding, and two numbers that are easy to confuse."
quiz:
  - q: "An experiment keeps a logical qubit idle under repeated error correction and reports its error per cycle. What kind of experiment is it?"
    options: ["A benchmark of physical gates", "A logic experiment", "A magic-state experiment", "A memory experiment"]
    answer: 3
    why: "Memory experiments show that a code protects stored information. They say little on their own about logical gates, which add their own faults."
  - q: "What does post-selection mean in an error-correction result?"
    options: ["Discarding runs in which a check or flag signalled a problem, and reporting results only for the runs kept", "Selecting the decoder after the experiment", "Choosing the best device", "Running the experiment again"]
    answer: 0
    why: "Post-selected numbers are valid for the kept runs. The fraction discarded is part of the result, and it usually falls as circuits grow."
  - q: "Google's 2025 experiment reported $\\Lambda = 2.14$. What does that establish?"
    options: ["That logical gates work", "That its physical qubits have 2.14% error", "That the memory is below threshold: each step of two in distance divided the logical error per cycle by about 2.14", "That the code has distance 2.14"]
    answer: 2
    why: "$\\Lambda > 1$ across distances 3, 5 and 7 means that growing the code helps. It does not by itself say anything about logical gates."
  - q: "What does break-even mean for a logical qubit?"
    options: ["Its error equals the threshold", "It costs as many qubits as it saves", "It keeps information longer, or computes more accurately, than the best physical qubit or operation it is built from", "Half the runs are kept"]
    answer: 2
    why: "A code that loses to its own best physical qubit has not yet helped. The comparison should name which physical qubit and which measure of lifetime or error."
  - q: "IBM's 2024 paper reported a threshold of about 0.8% for the gross code. What kind of result is that?"
    options: ["A hardware experiment", "A numerical simulation under a stated noise model", "A peer-reviewed hardware demonstration", "A press release"]
    answer: 1
    why: "Simulations tell us what a design could do under assumed noise. They are valuable, but they are a different kind of evidence from an experiment."
---

On 1 December 2026, a team from Quantinuum and NVIDIA posted a preprint describing a logical Toffoli gate on Quantinuum's Helios machine, with GPUs deciding corrections during the run. One figure in it is easy to quote on its own: errors 15 times lower. That factor is real. It comes from a separate benchmark built only from Clifford layers, in which the error per layer fell from 10.79% to 0.719%, with corrections applied after readout.
{: .lead-in }

The Toffoli gate itself is a different measurement with different numbers. Tested on computational-basis inputs, it gave the right output in 64.6% of runs, against 12.5% for guessing among eight answers, and those runs were the 1,205 kept out of 1,600; the rest were discarded for leakage or a flagged magic-state preparation. Neither figure is wrong. They answer different questions, and the [GPU-in-the-loop](/posts/gpu-in-the-loop/) post on this site sets them side by side. This lesson is about asking those questions of every result.

## The questions to ask

<div class="table-wrap" markdown="1">

| Question | Why it matters |
|---|---|
| What was protected: stored information, or a computation? | A memory shows the code works. Logical gates add faults of their own and are harder. |
| Per what is the error reported: per round, per gate, per run? Over how many? | An error per cycle of 0.1% means something different from 0.1% for a whole run. |
| Compared with what? | The best physical qubit, the average one, the same circuit without encoding, or a smaller code each answer a different question. |
| Was the code correcting errors or only detecting them? | A code that only detects must discard runs. Its kept runs can look very good. |
| What fraction of runs was kept? | Post-selected results hold for kept runs only. The kept fraction usually shrinks as circuits grow. |
| How were the checks decoded, and when? | Decoding after the run with the whole record is easier than deciding during it, which T gates require. |
| Does the error fall as the code grows? | One distance shows a code can work. Several distances with $\Lambda > 1$ show that growing it helps. |
| Is it an experiment or a simulation? A preprint or a reviewed paper? | Simulations rest on assumed noise. Preprints have not yet been checked by referees. |

</div>

Two terms in the table recur. A logical qubit reaches **break-even** when it does better than the best physical component it is made from: keeps information longer than the best physical qubit, or performs an operation more accurately than the same operation done without encoding. A memory is **below threshold** when larger codes give lower logical error, $\Lambda > 1$ in Lesson 4.9's terms. The two are different: a device can be below threshold and still lose to its best physical qubit, if the code is too small.

::: pitfall "A logical qubit is a qubit that has no errors"
A logical qubit is an encoded qubit whose errors are rarer than its components' errors, by an amount that depends on the code, the noise, the decoder and the time. Every experiment reports a logical error rate, and the number of logical qubits a machine has says little until that rate is given.
:::

## Memory experiments

Google Quantum AI's experiments are the clearest sequence of memory results, and Lessons 4.1, 4.7 and 4.9 have used them already. Read with the table:

- **2021, repetition codes.** Protected: one bit against one kind of error. Compared: codes of 5 to 21 qubits, with the logical error per round falling by more than 100 times across them. It showed exponential suppression with size, for a code that protects against only bit flips or only phase flips.
- **2023, surface code.** Protected: one logical qubit, for 25 cycles. Compared: distance 5 against the average of four distance-3 codes on the same chip: 2.914% against 3.028% per cycle, a ratio of about 1.04. It showed a larger surface code winning, by a margin the authors described as close to threshold. A distance-25 repetition code in the same paper hit a floor near $1.7 \times 10^{-6}$ per round, set by one high-energy event.
- **2025, surface code below threshold.** Compared: distances 3, 5 and 7, with $\Lambda = 2.14 \pm 0.02$, and the distance-7 code at 0.143% per cycle. The logical qubit's lifetime exceeded the best physical qubit's by a factor of 2.4, break-even for memory. A real-time decoder kept up for a million cycles with an average latency of 63 microseconds at distance 5.

These are memory results. None of them performed a logical gate between two encoded qubits, and they were not designed to.

<figure class="wg-fig">
<div class="wg" data-widget="lambda"><p class="wg-alt">Interactive projection of surface-code memory. A log plot of logical error per cycle against code distance shows Google's measured points for distances 3 and 5 from 2023 and distance 7 from 2025, a dashed projection from the distance-7 point with an adjustable suppression factor Λ, and a target line at 10⁻⁶, 10⁻⁹ or 10⁻¹². The panel reports the distance needed and the physical qubits per logical qubit.</p></div>
<figcaption><b>Try it.</b> With the measured Λ = 2.14, read off the distance and qubit count for each target. Then set Λ to 4, roughly what halving the physical error rate would give, and compare. Finally note how far the projection runs beyond the last measured point: every number it gives assumes Λ stays the same up to distance 30, 40 or 60.</figcaption>
</figure>

## Logic experiments

Logic is harder to measure, and its results come in more varied forms.

- **Lattice surgery on ions, 2021.** The Innsbruck team of Lesson 4.12 entangled two four-qubit surface codes, which can detect but not correct an error, with a logical Bell-state fidelity of 58.0% before post-selection and 75.3% after it. Protected: a two-qubit logical operation. Kept fraction: part of the result.
- **Real-time correction on ions, 2021.** Ryan-Anderson and colleagues at Honeywell, now Quantinuum, ran repeated rounds of correction on the Steane code with decisions made during the run. It showed the control loop that later experiments rely on: measure, decode and act while the qubits wait.
- **Reconfigurable atoms, 2023.** A Harvard-led team working with QuEra ran circuits on up to 48 logical qubits using up to 280 atoms. Its surface codes of distance 3 to 7 corrected errors; its largest circuits used small codes that detect errors, with runs discarded when a check fired. The number of logical qubits and the level of protection come from different parts of the paper.
- **Magic-state distillation on atoms, 2025.** Lesson 4.11's experiment raised the fidelity of encoded magic states from 95.1% to 99.4% in distance-3 codes, counting runs that passed post-selection.
- **Logical Toffoli with GPU decoding, 2026.** The preprint above: a non-Clifford logical gate with real-time decisions at seven forks, 64.6% correct on basis inputs, on the 1,205 of 1,600 runs kept.

Each of these is a step that the memory experiments do not take: a logical operation, real-time feedback, a non-Clifford resource, many logical qubits. Each also carries a qualifier from the table.

::: pitfall "Post-selection is cheating"
It is a legitimate tool, and it is how error detection works. The questions are whether it is reported, what fraction of runs survives, and how that fraction would scale. A scheme that keeps 75% of runs for one gate would keep $0.75^{100}$, about $3 \times 10^{-13}$, of runs for a hundred such gates in sequence.
:::

## Projecting forward

A projection like the widget's turns a measured $\Lambda$ into a machine size. With $\Lambda = 2.14$, a logical error of $10^{-9}$ per cycle needs distance 45, about 4,000 physical qubits per logical qubit; $10^{-12}$ needs distance 63, about 7,900. With $\Lambda = 4$, the same targets need distances 29 and 39.

Every such projection assumes three things that no experiment has yet shown at scale: that $\Lambda$ stays the same as codes grow far beyond distance 7, that rare correlated events such as radiation bursts are suppressed or removed, and that decoders keep pace at the larger size. Resource estimates for useful algorithms, such as those of Lesson 2.12, add further layers: magic-state production, routing by lattice surgery, and the time each T gate waits for its decoder.

::: lab Where this shows up
Every lesson in Part 4 has ended with an experiment, and this one gathers them. The habit worth keeping is to write down, for each new result, a line for each row of the table: what was protected, per what, against what, with what kept, decoded when, at how many sizes, and by what kind of evidence. The [GPU-in-the-loop](/posts/gpu-in-the-loop/) post on this site is written that way: its list of limits is as long as its list of results.
:::

## Summary

- A logical error rate means little without its context: what was protected, per what unit, compared with what, how it was decoded, and which runs were kept.
- Memory experiments show a code protects stored information; logic experiments show encoded operations. Detection with post-selection is not correction, and the kept fraction belongs to the result.
- Below threshold means $\Lambda > 1$ across several distances. Break-even means beating the best physical component. Google's 2025 memory showed both, with $\Lambda = 2.14$ and a lifetime 2.4 times its best physical qubit.
- Logic experiments from 2021 to 2026 have shown lattice surgery, real-time feedback, many logical qubits, distillation and a logical Toffoli, each with qualifiers.
- Projections from a measured $\Lambda$ give distances of 45 to 63 and thousands of qubits per logical qubit for useful targets, assuming $\Lambda$, decoding and error floors behave at scale.

## Exercises

::: exercise 1 · Warm-up
From Google's 2023 numbers, 3.028% per cycle at distance 3 and 2.914% at distance 5, compute $\Lambda$. Why does a value this close to 1 mean the device was close to threshold?

::: solution
$\Lambda = 3.028 / 2.914 \approx 1.04$. Since $\Lambda \approx p_\text{th}/p$, a value near 1 means the physical error rate was only slightly below the threshold. Each step of two in distance gained 4%, so a much larger code would have been needed for any useful improvement.
:::
:::

::: exercise 2 · Warm-up
The GPU-in-the-loop preprint kept 1,205 of 1,600 Toffoli runs. What fraction is that, and what two reasons for discarding does the post give?

::: solution
$1205/1600 \approx 75.3\%$. The rest were discarded for leakage or for a flagged magic-state preparation. The 64.6% success rate applies to the kept runs.
:::
:::

::: exercise 3 · Core
With $\Lambda = 2.14$ and 0.143% per cycle at distance 7, find the distance and physical qubits per logical qubit for $10^{-9}$ per cycle, assuming $2d^2 - 1$ qubits per patch. Repeat with $\Lambda = 4$.

::: solution
We need $2.14^{s} \geq 1.43 \times 10^6$: $s \geq 14.17 / 0.761 = 18.6$, so 19 steps and $d = 7 + 38 = 45$, with $2 \times 2025 - 1 = 4049$ qubits. With $\Lambda = 4$: $s \geq 14.17 / 1.386 = 10.2$, so 11 steps, $d = 29$, 1,681 qubits. Doubling $\Lambda$ cuts the qubit count by more than half.
:::
:::

::: exercise 4 · Core
A headline says a new experiment cut errors by 15 times. Using the GPU-in-the-loop preprint as the example, list what you would need to know before deciding what the factor means, and give the preprint's answers where you can.

::: solution
Which operation: a Clifford-only benchmark, not the Toffoli. Per what: per layer, from 10.79% to 0.719%. Compared with what: the same benchmark under two conditions, with correction applied after readout. Kept runs and decoding: the benchmark's details must be read in the preprint itself. Evidence: a preprint, not yet peer-reviewed. The factor of 15 is correct for that benchmark and should not be read as the Toffoli's improvement, which is reported separately as 64.6% correct on basis inputs.
:::
:::

::: exercise 5 · Core
A scheme keeps 95% of runs per round of a circuit, and among kept runs the logical error is $10^{-3}$ per round. What fraction of all runs of a 100-round circuit are both kept and correct? What does this say about reporting only the kept-run error?

::: solution
Kept: $0.95^{100} \approx 0.0059$. Correct among kept: $(1 - 10^{-3})^{100} \approx 0.905$. Kept and correct: about 0.54% of runs. The kept-run error, about 10% over the circuit, looks moderate, but the machine must be run about 190 times per good result, and the cost grows exponentially with the length of the circuit.
:::
:::

::: exercise 6 · Challenge
A logical qubit has an error of 0.143% per cycle, with cycles of 1.1 microseconds. Estimate its lifetime, the time over which the chance of an error reaches about $1 - 1/e$, in cycles and in time. What must you compare it with to claim break-even, and why must the two lifetimes be defined the same way?

::: solution
About $1/0.00143 \approx 700$ cycles, or $700 \times 1.1\ \mu\text{s} \approx 0.77$ ms. To claim break-even, compare it with the best physical qubit on the same device, with lifetimes measured in the same way, for instance the time for the chance of an error in a stored state to reach the same level. Comparing a logical lifetime defined one way with a physical $T_1$ defined another, or with an average rather than the best qubit, can make the result look better or worse than it is.
:::
:::

::: exercise 7 · Challenge
A press release announces "48 logical qubits at 99.9% fidelity". Write down the questions from the table you would ask, and say for each what kind of answer would make the claim strong and what kind would make it weak.

::: solution
Protected: strong if the 48 logical qubits ran a computation together; weak if each was tested alone. Per what: strong if 99.9% is per logical operation over a long circuit; weak if it is for a single short run. Compared with what: strong if it beats the same circuit without encoding; weak with no comparison. Detection or correction: strong if errors were corrected; weak if a small detecting code discarded most runs. Kept fraction: strong if most runs were kept; weak if a small fraction was. Scaling: strong if larger codes did better. Evidence: strong if peer-reviewed with data available; weak if only announced. A real result can be weak on some of these and still be a genuine step, provided it says so.
:::
:::
