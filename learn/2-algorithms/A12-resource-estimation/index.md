---
id: A12
title: Resource estimation
slug: resource-estimation
headline: ["How many qubits, for how long?", "Turning an algorithm into a machine."]
dek: "An algorithm's query count says little about the machine that would run it. A resource estimate carries the algorithm down through error correction to physical qubits and wall-clock time, under stated assumptions about the hardware. This lesson shows how such an estimate is built: count logical qubits and non-Clifford gates, choose a code distance from the size of the computation, then add the space for routing and magic-state factories. It ends with the published estimates for breaking RSA and simulating chemistry, and why they keep moving."
keywords: ["resource estimation", "logical qubits", "Toffoli count", "T count", "code distance", "spacetime volume", "surface code", "magic state factory", "reaction time", "cycle time", "physical qubits", "fault-tolerant quantum computing", "RSA-2048", "FeMoCo"]
level: L2
minutes: 45
date: 2026-12-10
before: "Lesson 4.9 for thresholds and how logical error falls with code distance, Lesson 4.11 for magic states, and Lesson 2.5 for Shor's algorithm."
prereqs: [A05, E09]
objectives:
  - Describe the layers of a resource estimate, from algorithm to hardware, and the assumptions each layer needs
  - Choose a surface-code distance from the physical error rate and the spacetime volume of a computation
  - Estimate physical qubits and run time for a given logical cost, and say which inputs matter most
  - Read published estimates for factoring and chemistry, and explain why they have fallen over time
posts: []
reading:
  - ref: gidney-ekera-2021
    where: "Sections 1 and 2, and the summary of costs"
    why: "The model of a careful estimate: every assumption stated, routing and failures counted."
  - ref: gidney-2025
    where: "The introduction and the overview of costs"
    why: "The same target and hardware assumptions six years later, with twenty times fewer qubits."
  - ref: beverland-2022
    where: "The introduction and the description of the estimation framework"
    why: "A framework that separates the layers of an estimate, with three applications worked through."
  - ref: lee-2021
    where: "The introduction and the resource estimates for FeMoCo"
    why: "A full estimate for a chemistry problem, from the algorithm down to a surface-code layout."
  - ref: babbush-2021
    where: "The whole paper"
    why: "How the overheads of error correction decide which speed-ups survive."
quiz:
  - q: "In a surface-code estimate, which gates dominate the cost?"
    options: ["Clifford gates", "Non-Clifford gates such as Toffoli or T", "Single-qubit measurements", "Hadamard gates"]
    answer: 1
    why: "Clifford gates are done cheaply by lattice surgery. Non-Clifford gates each consume a magic state from a factory, so their count sets the time and much of the space."
  - q: "How does the required code distance grow with the spacetime volume of the computation?"
    options: ["Like the square root", "Linearly", "Logarithmically", "Exponentially"]
    answer: 2
    why: "Logical error falls exponentially with distance, so covering a volume a thousand times larger adds only a few steps of distance."
  - q: "Which hardware assumptions did Gidney and Ekerå use for their 2019 RSA-2048 estimate?"
    options: ["Error rate $10^{-3}$, a 1 μs cycle, a 10 μs reaction time and a nearest-neighbour grid", "Error rate $10^{-5}$ and a 1 ms cycle", "Error rate $10^{-2}$ and all-to-all connectivity", "No error at all"]
    answer: 0
    why: "These are typical of plans for large superconducting machines. Gidney kept the same assumptions for the 2025 estimate."
  - q: "In the model of this lesson, if the code cycle time grows from 1 μs to 1 ms with everything else fixed, the run time"
    options: ["Stays the same", "Falls", "Grows tenfold", "Grows a thousandfold"]
    answer: 3
    why: "The number of code cycles is fixed by the algorithm and the distance; the run time is that number times the cycle time."
  - q: "What brought the 2025 RSA-2048 estimate below a million qubits?"
    options: ["A lower physical error rate", "Approximate residue arithmetic, yoked surface codes for idle qubits, and magic state cultivation", "Faster hardware", "Dropping error correction"]
    answer: 1
    why: "The hardware assumptions were unchanged. The gains came from the algorithm, the storage of idle qubits and the production of magic states."
---

In May 2019 Craig Gidney and Martin Ekerå posted a paper with a title that stated its result: *How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits*. They assumed a square grid of qubits with nearest-neighbour connections, a gate error rate of 0.1%, a surface-code cycle of 1 microsecond and a reaction time of 10 microseconds, and they counted everything: the logical qubits, the Toffoli gates, the space to route them, the magic-state factories and the chance of failure. The spacetime volume was a hundred times smaller than earlier estimates for the same task.
{: .lead-in }

In May 2025 Gidney posted a new estimate under the same assumptions: under a million qubits and under a week. Shor's algorithm had not changed. What changed was how its arithmetic was done, how idle qubits were stored and how magic states were made. The machine that would break RSA had shrunk twentyfold on paper, with no new hardware.

Estimates like these are how the field learns what a useful quantum computer has to be. This lesson shows how they are made.

## The layers of an estimate

A resource estimate answers a concrete question: how many physical qubits, running for how long, are needed to complete a given computation with high probability, under stated assumptions about the hardware. It passes through four layers.

<div class="table-wrap" markdown="1">

| Layer | What is counted or chosen | Typical inputs |
|---|---|---|
| Application | The problem instance and the accuracy needed | Key size, molecule, target precision |
| Algorithm | Logical qubits, non-Clifford gates, depth | Circuit constructions, arithmetic, block encodings |
| Fault tolerance | Code, distance, factories, layout | Threshold behaviour, factory designs, routing |
| Hardware | Physical qubits, run time | Error rate, cycle time, reaction time, connectivity |

</div>

Each layer can change the answer by large factors, and every estimate is only as good as its assumptions at every layer.

## Counting at the logical level

In the surface code, Clifford gates are done by lattice surgery (Lesson 4.12) at a cost of about $d$ code cycles each, and many can proceed in parallel. Non-Clifford gates, Toffoli or T, need magic states (Lesson 4.11), produced by factories that take space and time. So the logical cost of an algorithm is summarised by three numbers:

- the number of **logical qubits** $Q$, data and workspace;
- the number of **Toffoli** (or T) gates $N_T$;
- the **depth** of the parts that cannot be parallelised, especially measurements whose results decide what happens next.

The last matters because of **reaction time**: after a measurement, the decoder must finish and the control system must respond before a dependent gate can start (Lesson 5.9). A computation with a long chain of such measurements is limited by reaction time even if its gates are fast.

## Choosing the code distance

Lesson 4.9 gave the rule of thumb for the logical error of a surface-code patch per code cycle,
$$\varepsilon_d \approx A\left(\frac{p}{p_{\text{th}}}\right)^{(d+1)/2},$$
with $A \approx 0.1$ and $p_{\text{th}} \approx 1\%$. A computation that keeps $Q$ patches alive for $T$ code cycles has a **spacetime volume** $V = QT$ patch-cycles, and its total chance of a logical failure is about $V\varepsilon_d$.

::: result Code distance from volume
To keep the total failure below $\delta$, choose the smallest odd $d$ with
$$\frac{d+1}{2} \geq \frac{\log(AV/\delta)}{\log(p_{\text{th}}/p)} .$$
The distance grows only logarithmically with the volume, and inversely with $\log(p_{\text{th}}/p)$.
:::

Logarithmic growth is the good news of error correction: a computation a million times larger needs a distance only modestly larger. The bad news is in the denominator. Near the threshold, $\log(p_{\text{th}}/p)$ is small and the distance explodes; well below it, the distance stays moderate.

## From distance to machine

A rotated surface-code patch of distance $d$ uses about $2d^2$ physical qubits (Lesson 4.7). The full machine also needs space to route lattice-surgery operations between patches and space for factories. A rough model doubles the patch area for these, so
$$\text{physical qubits} \approx 2 \times Q \times 2d^2 .$$
If Toffolis are applied one after another, each taking about $d$ code cycles, then
$$\text{run time} \approx N_T \times d \times t_{\text{cycle}} .$$
Real estimates refine every factor: some patches are stored more compactly, factories are sized to the demand, several Toffolis run at once, and the run time may be set by reaction time instead.

<figure class="wg-fig">
<div class="wg" data-widget="resource"><p class="wg-alt">Interactive resource estimator for a surface-code quantum computer. Preset buttons choose an algorithm: RSA-2048 with the logical counts of Gidney and Ekerå 2019 (6,189 logical qubits, about 2.6 billion Toffolis), a mid-size computation (1,000 qubits, a billion Toffolis), or a small one (100 qubits, a million Toffolis). Sliders set the logical qubits, the Toffoli count, the physical error rate from 0.01% to just under 1%, and the code cycle time from 100 ns to 1 ms. A log-log chart plots the physical qubits needed against the physical error rate, with a marker at the current setting and, for the RSA preset, a square at the published figure of 20 million. Readouts give the code distance, the physical qubits and the run time. A note states the model's assumptions.</p></div>
<figcaption><b>Try it.</b> With the RSA preset at 0.1% error and a 1 µs cycle, the toy model gives distance 31, about 24 million qubits and about a day, near the published 20 million and 8 hours. Drag the error rate towards 1% and watch the curve climb steeply. Then set the cycle time to 1 ms: the qubit count does not move, but the run time becomes years.</figcaption>
</figure>

## Published estimates

<div class="table-wrap" markdown="1">

| Task | Estimate | Physical qubits | Run time | Hardware assumed |
|---|---|---|---|---|
| Factor RSA-2048 | Gidney and Ekerå, 2019 | 20 million | 8 hours | 0.1% error, 1 µs cycle |
| Factor RSA-2048 | Gidney, 2025 | under 1 million | under a week | same as 2019 |
| Ground-state energy of FeMoCo | Lee and colleagues, 2021 | about 4 million | under 4 days | 0.1% error, 1 µs cycle |

</div>

In 2022 Michael Beverland and colleagues applied a common framework to three applications and found that hundreds of thousands to millions of physical qubits are needed for practical quantum advantage. They named three properties of qubits as critical at scale: size, speed and controllability.

The trend in these numbers is down, and almost all of the improvement has come from the layers above the hardware. For RSA-2048 Gidney and Ekerå's construction needs $3n + 0.002\,n\lg n \approx 6{,}189$ logical qubits and about $0.3n^3 \approx 2.6$ billion Toffolis for $n = 2048$. The 2025 estimate used approximate residue arithmetic from Chevignard, Fouque and Schrottenloher, which needs far fewer logical qubits, yoked surface codes to store idle qubits more densely, and magic state cultivation to make magic states with less space. It used more Toffolis and fewer factories, which is why it runs longer.

::: pitfall "The number of logical qubits tells you how hard a problem is"
RSA-2048 needs about six thousand logical qubits, a number that sounds within reach. It also needs billions of Toffoli gates, each run under protection strong enough that none of the billions of patch-cycles fails, which pushes the distance to around 30 and each logical qubit to over a thousand physical ones. The gate count, the error rate and the cycle time matter as much as the qubit count, and an estimate that leaves any of them out says little.
:::

::: lab Where this shows up
Resource estimation is now routine in algorithm research: a new algorithm for chemistry or cryptanalysis is expected to come with physical costs, not only asymptotics. Software tools automate parts of it, including the estimator built on Beverland and colleagues' framework and open-source libraries that count Toffolis in large circuits. Estimates also feed policy: Lesson 7.3 uses them to read the timeline for breaking RSA, and Lesson 2.7 shows why quadratic speed-ups rarely survive the overheads counted here.
:::

## Summary

- A resource estimate carries an algorithm through four layers, application, algorithm, fault tolerance and hardware, to physical qubits and run time, under stated assumptions.
- At the logical level the cost is summarised by logical qubits, non-Clifford gate count, and the depth of measurement-dependent steps, which reaction time can limit.
- The code distance is the smallest odd $d$ with $\frac{d+1}{2} \geq \log(AV/\delta)/\log(p_\text{th}/p)$. It grows logarithmically with the spacetime volume and sharply as $p$ approaches the threshold.
- Physical qubits scale like $Qd^2$ with a factor for routing and factories; run time scales like $N_T\,d\,t_\text{cycle}$.
- Published estimates for RSA-2048 fell from 20 million qubits in 2019 to under a million in 2025 with unchanged hardware assumptions. Chemistry estimates sit in the millions.

## Exercises

::: exercise 1 · Warm-up
How many physical qubits does one distance-25 patch use, with $2d^2$ qubits per patch? How many does a machine of 1,000 logical qubits need if routing and factories double the area?

::: solution
$2 \times 625 = 1{,}250$ per patch. $2 \times 1{,}000 \times 1{,}250 = 2.5$ million.
:::
:::

::: exercise 2 · Warm-up
A computation has $10^9$ Toffolis, applied one after another at distance 25, $d$ cycles each. Find the run time with a 1 µs cycle and with a 100 µs cycle.

::: solution
$10^9 \times 25 = 2.5\times10^{10}$ cycles. At 1 µs: $2.5\times10^4$ s, about 7 hours. At 100 µs: $2.5\times10^6$ s, about 29 days.
:::
:::

::: exercise 3 · Core
Derive the rule for the code distance from $V\varepsilon_d \leq \delta$. Then find $d$ for $V = 10^{15}$ patch-cycles, $A = 0.1$, $\delta = 0.01$ and $p/p_\text{th} = 0.1$.

::: solution
$VA(p/p_\text{th})^{(d+1)/2} \leq \delta$ gives $(p_\text{th}/p)^{(d+1)/2} \geq AV/\delta$; take logarithms. Here $AV/\delta = 10^{16}$ and $\log_{10}(p_\text{th}/p) = 1$, so $(d+1)/2 \geq 16$ and $d = 31$.
:::
:::

::: exercise 4 · Core
With $p/p_\text{th} = 0.1$, by how much must $d$ grow if the volume grows a thousandfold? By what factor does the number of physical qubits per patch grow, starting from $d = 25$?

::: solution
$\log_{10}(AV/\delta)$ grows by 3, so $(d+1)/2$ grows by 3 and $d$ by 6. Qubits per patch grow from $2\cdot25^2 = 1{,}250$ to $2\cdot31^2 = 1{,}922$, a factor of about 1.5, for a computation a thousand times larger.
:::
:::

::: exercise 5 · Core
Gidney and Ekerå give the measurement depth of their factoring circuit as about $500n^2 + n^2\lg n$. Evaluate it for $n = 2048$ and multiply by a reaction time of 10 µs. Compare with their run time of 8 hours.

::: solution
$n^2 = 4{,}194{,}304$, so $500n^2 \approx 2.10\times10^9$ and $n^2\lg n = 11n^2 \approx 4.6\times10^7$, total about $2.14\times10^9$. Times 10 µs gives about $2.1\times10^4$ s, roughly 6 hours, about three quarters of the reported 8 hours. Faster gates alone would not shorten the run much; decoding and control would have to react faster too.
:::
:::

::: exercise 6 · Challenge
Compare two machines on the RSA-2048 counts, using the model in the widget. Machine A has 0.1% error and a 1 µs cycle; machine B has 0.01% error and a 1 ms cycle. Which needs fewer qubits, and which finishes first? What does this say about the importance of speed?

::: solution
For A the model gives $d = 31$, about 24 million qubits and about 23 hours. For B, $p/p_\text{th} = 0.01$ halves the distance to $d = 15$, about 5.6 million qubits, but the run time is $2.62\times10^9 \times 15 \times 1$ ms $\approx 3.9\times10^7$ s, about 1.2 years. B is about four times smaller and nearly 500 times slower. A computation that takes over a year is impractical, so a slow platform needs other ways to parallelise, and speed is as much a requirement as fidelity.
:::
:::

::: exercise 7 · Challenge
A Grover search over $N = 2^{40}$ items uses an oracle costing $10^4$ Toffolis. Estimate the Toffoli count and the run time at distance 31 with a 1 µs cycle, Toffolis one after another. Compare with a classical computer that checks $10^9$ items per second.

::: solution
About $\frac\pi4\sqrt N = \frac\pi4 2^{20} \approx 8.2\times10^5$ iterations, so about $8.2\times10^9$ Toffolis. At 31 µs each the run time is about $2.5\times10^5$ s, about 3 days. The classical computer checks all $2^{40} \approx 1.1\times10^{12}$ items in about 1,100 s, under 20 minutes. The quadratic speed-up loses by a factor of over 200, the conclusion of Lesson 2.7 in resource terms.
:::
:::
