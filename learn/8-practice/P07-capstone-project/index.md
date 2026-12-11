---
id: P07
title: Capstone project
slug: capstone-project
headline: ["One question, one number, one honest error bar.", "The course ends with an experiment of your own."]
dek: "The last lesson is a project: pick a question that a small quantum computer can answer, check that it fits your budget of gates and shots, simulate it, run it on a device model or on hardware, mitigate what you can, and write it up so that someone else could repeat it. A worked example and a menu of seven projects are provided, each tied to a lesson of the course."
keywords: ["capstone project", "quantum computing project", "experiment design", "error budget", "shot budget", "signal attenuation", "GHZ state", "population", "parity oscillation", "fidelity", "CHSH", "Grover search", "VQE", "repetition code", "compiler study", "simulation benchmark", "reproducibility", "lab report", "extrapolation", "error bars"]
level: L2
minutes: 240
date: 2026-12-11
before: "Lessons 8.3 on mitigation, 8.4 on variational loops and 8.5 on running on a real machine."
prereqs: [P03, P04, P05]
objectives:
  - Turn a topic into a question with a single measurable number and a known ideal value
  - Estimate, before running anything, whether the circuit's noise and the shot budget allow a meaningful answer
  - Carry out the experiment in stages, from exact simulation to a device model to hardware, with error bars at every stage
  - Write a short report that someone else could reproduce
posts: []
reading:
  - ref: preskill-2018
    where: "Sections on what noisy machines may do"
    why: "A realistic frame for what a project on today's hardware can show."
  - ref: kim-2023
    where: "The main text and the methods"
    why: "A model of a careful hardware study: calibration, mitigation, classical checks and error bars."
  - ref: cai-2023
    where: "The sections on the methods you use"
    why: "The reference for whatever mitigation your project applies."
  - ref: bharti-2022
    where: "The sections close to your project"
    why: "A map of the algorithms and practical choices for noisy machines."
quiz:
  - q: "Which of these is a well-posed project question?"
    options: ["Is quantum computing useful?", "Test every gate", "Run Shor's algorithm", "How does the measured fidelity of an n-qubit GHZ state on this device fall with n, from 2 to 12 qubits?"]
    answer: 3
    why: "It names one quantity, a range and a device, and has a known ideal value of 1."
  - q: "If noise leaves a fraction F = 0.5 of the signal and you want a precision of 0.01 after rescaling, roughly how many shots do you need?"
    options: ["100", "4,000", "40,000", "4,000,000"]
    answer: 2
    why: "N ≈ 1/(Fδ)² = 1/(0.005)² = 40,000."
  - q: "Why simulate the circuit exactly before running it on a device?"
    options: ["The provider requires it", "Simulators are more accurate than hardware", "To check the circuit and analysis code against a known answer, and to get the ideal value to compare with", "To save shots on the device by reusing simulated counts"]
    answer: 2
    why: "Bugs in circuits and analysis are cheapest to find where the answer is known."
  - q: "P(0…0) + P(1…1) for a noisy GHZ state is:"
    options: ["An upper bound on its fidelity; the coherence between the two strings must also be measured", "A lower bound on its fidelity", "Equal to its fidelity", "Unrelated to its fidelity"]
    answer: 0
    why: "F = (P + C)/2 with C ≤ P, so F ≤ P; a mixture of 0…0 and 1…1 has P = 1 but F = 1/2."
  - q: "Your error budget gives εG ≈ 5. What is the most effective change?"
    options: ["Many more shots", "A different fit for extrapolation", "Probabilistic error cancellation", "Fewer or better two-qubit gates"]
    answer: 3
    why: "The signal is about e⁻⁵ of its ideal size; every mitigation cost grows exponentially with εG."
---

Every lesson in this part ended with a notebook that worked. A project is different: you choose the question, nobody has checked the answer, and the machine will not tell you when your analysis is wrong. The skills are the ones of the last six lessons, applied in order and written down.
{: .lead-in }

Plan for about four hours: one to choose and budget the question, one to build and simulate it, one to run and analyse it, and one to write it up. A project that fits is better than an ambitious one that does not.

::: try The template notebook
The template contains the worked example below, ready to run, followed by empty sections for your question, method, results and discussion.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P07-capstone.ipynb) [Download the notebook](/assets/learn/notebooks/P07-capstone.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P07-capstone.ipynb)
{: .nb-links }
:::

## Step 1: one question, one number

A good project question names a quantity you will measure, the circuits or settings over which it varies, the device, and the value an ideal machine would give. "How does the GHZ population fall with the number of qubits on this device, from 2 to 12?" qualifies. "Is quantum computing useful?" does not.

::: definition A project question
A question is ready when you can write down (1) the number you will report, (2) its ideal value or a classical reference, (3) the circuits that produce it, and (4) the precision you need for the answer to mean something.
:::

## Step 2: budget before you build

Most projects that fail do so because the circuit is too noisy for the shots available. A crude model, enough for planning, treats the noise as shrinking the signal by a factor
$$F \approx (1-\varepsilon)^{G}\,(1-r)^{n},$$
for $G$ two-qubit gates of error $\varepsilon$ after compilation and $n$ measured qubits of readout error $r$. Rescaling by $1/F$, as mitigation does in effect, removes the bias but multiplies the error bar by $1/F$, so a precision $\delta$ needs about
$$N \approx \frac{1}{(F\delta)^2}$$
shots per estimate. If $N$ exceeds the budget, change the question before you build anything.

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="budget"><p class="wg-alt">Interactive error budget. A chart shows the shots needed, on a logarithmic axis from a hundred to a hundred trillion, against the number of two-qubit gates from 10 to 10,000. A curve shows the shots needed for the chosen error rate, number of measured qubits and target precision; a dashed line shows the shot budget; a dot marks the chosen circuit, green within budget and red over it. Sliders set the gate count, the two-qubit error, the number of qubits measured, the target precision and the budget. Readouts give the signal left and the shots needed.</p></div><figcaption><b>Try it.</b> The curve bends upward sharply once <span class="math">$\varepsilon G$</span> passes 1. Find the largest circuit that fits a budget of a million shots at 0.3% error, then halve the error and see how many more gates you can afford.</figcaption></figure>

::: result The exponential wall
Shots grow as $e^{2\varepsilon G}$ in this model. Halving the error rate doubles the number of gates you can afford; doubling the shots adds only about $0.35/\varepsilon$ gates. When $\varepsilon G$ is well above 1, no budget is large enough, and the only remedies are shorter circuits or better gates.
:::

## Step 3: simulate, then model, then hardware

Run the circuit first on an exact simulator. The answer should equal the ideal value; if it does not, the bug is in your circuit or your analysis, and it is cheap to find there. Next, run on a device model such as `FakeFez` (Lesson 8.5), which predicts what noise will do and tests the whole pipeline: compilation, submission, analysis, mitigation. Only then spend hardware time, and fix every seed and record every setting so that you can repeat the run.

## A worked example

The template notebook asks how the population $P = P(0\cdots0) + P(1\cdots1)$ of a GHZ state falls with its size on the 156-qubit model, with 4,000 shots per circuit:

<div class="table-wrap" markdown="1">

| Qubits $n$ | 2 | 4 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|
| CZ gates | 1 | 3 | 5 | 7 | 9 | 11 |
| Population | 0.992 | 0.973 | 0.951 | 0.930 | 0.901 | 0.896 |
| Readout-corrected | 0.998 | 0.993 | 0.981 | 0.974 | 0.964 | 0.974 |

</div>

Each population has a standard error between 0.001 and 0.005. A straight-line fit to $\log P$ gives a loss of about 1.1% per added qubit, and extrapolates to $P = 0.5$ near $n = 65$. The corrected value at 12 qubits sits slightly above the one at 10, by about 1.4 combined standard errors, which shot noise often produces. A report would note this and repeat each size more than once before claiming any trend.

::: pitfall "Population is not fidelity"
A GHZ state that has decohered into an even mixture of $|0\cdots0\rangle$ and $|1\cdots1\rangle$ has population 1 and fidelity 1/2. The fidelity is $F = (P + C)/2$, where $C$ is the amplitude of the parity oscillation obtained by rotating every qubit by a phase $\phi$ and measuring in the $X$ basis. Reporting $P$ alone overstates the quality of the state; Exercise 7 completes the measurement.
:::

## Step 4: write it up

A report of two pages is enough. It should let a reader repeat your experiment and judge your conclusion:

1. **Question**: one sentence, with the number and its ideal value.
2. **Method**: circuits, device or model with the date, physical qubits, compiled gate counts, shots, mitigation, seeds.
3. **Results**: every number with its error bar, and a plot if it helps.
4. **Discussion**: what limits the result, what you checked, what you would do with more shots or better gates.

## A menu of projects

<div class="table-wrap" markdown="1">

| Project | Number to report | Ideal value | Lessons |
|---|---|---|---|
| GHZ scaling | fidelity $F(n)$ from population and parity oscillation | 1 | 1.5, 8.5 |
| Bell test | CHSH value $S$ with error bar | $2\sqrt2 \approx 2.83$ | 1.9 |
| Grover on 3 qubits | success probability after 2 iterations | 0.945 | 2.6 |
| VQE with mitigation | energy error of the two-qubit Ising model, raw and with ZNE | 0 | 8.3, 8.4 |
| Compiler study | predicted against measured success for several layouts | prediction | 8.2 |
| Repetition code | logical error rate against code distance | falls with distance | 4.1, 4.2 |
| Simulation limits | depth at which an MPS becomes slower than a state vector, on your machine | none; a measured crossover | 8.6 |

</div>

::: lab Where this shows up
This is the shape of every experimental paper in the field, at a larger scale: a question, a budget, a staged method, numbers with error bars, and a discussion of what limits them. The 127-qubit study of Youngseok Kim and colleagues, read with this list in mind, shows each step, including the classical simulations that others then used to test its conclusions.
:::

## Summary

- A project question names one number, its ideal value, the circuits and the precision needed.
- Before building, estimate the signal $F \approx (1-\varepsilon)^G(1-r)^n$ and the shots $N \approx 1/(F\delta)^2$; shots grow as $e^{2\varepsilon G}$.
- Work in stages: exact simulation, device model, hardware, with fixed seeds and recorded settings.
- Report every number with its error bar, and state what was measured: a GHZ population bounds the fidelity from above.
- A two-page report with question, method, results and discussion lets others repeat the work.

## Exercises

::: exercise 1 · Warm-up
A circuit compiles to 50 CZ gates of error 0.004 and measures 10 qubits with readout error 0.01. Estimate the signal left and the shots needed for a precision of 0.01.

::: solution
$$\begin{aligned} F &\approx 0.996^{50} \times 0.99^{10} \\ &\approx 0.818 \times 0.904 \approx 0.74, \end{aligned}$$
and $N \approx 1/(0.74 \times 0.01)^2 \approx 18{,}000$ shots.
:::
:::

::: exercise 2 · Warm-up
Show that Grover search over 8 items succeeds with probability about 0.945 after two iterations.

::: solution
With $\sin\theta = 1/\sqrt8$, $\theta \approx 0.3614$, and after $k$ iterations the success probability is $\sin^2((2k+1)\theta)$ (Lesson 2.6). For $k = 2$, $\sin^2(1.807) \approx 0.945$.
:::
:::

::: exercise 3 · Core
In a Bell test, noise multiplies every correlation by a visibility $V$, so $S = 2\sqrt2\,V$. What visibility is needed to violate $S \le 2$? At $V = 0.98$, with 1,000 shots per setting, estimate the standard error of $S$ and the number of standard errors by which it exceeds 2.

::: solution
$V > 1/\sqrt2 \approx 0.707$. Each correlation has magnitude $V/\sqrt2 \approx 0.69$ and standard error $\sqrt{(1 - 0.48)/1000} \approx 0.023$; $S$ sums four of them, so its standard error is $2 \times 0.023 \approx 0.046$. $S \approx 2.77$ exceeds 2 by about 17 standard errors.
:::
:::

::: exercise 4 · Core
The worked example's fit says each qubit keeps a fraction 0.989 of the population, and predicts $P = 0.5$ near $n = 65$. Give three reasons to distrust this extrapolation.

::: solution
(1) A chain GHZ circuit has depth growing with $n$, from 7 layers at $n = 2$ to 37 at $n = 12$ after compilation, so idle errors grow faster than the gate count, and the decay per qubit should increase. (2) Larger states use more physical qubits, whose errors differ: in this model the mean readout error of the qubits used rises from 0.003 at $n = 2$ to 0.007 at $n = 12$. (3) Population overstates fidelity, and the gap grows with $n$ as coherence decays. Six points from 2 to 12 qubits cannot support a prediction at 65.
:::
:::

::: exercise 5 · Core
A VQE project needs energies to 0.01, with a single-shot spread $\sigma = 1.5$, and uses Richardson ZNE at three noise scales, which multiplies the variance by about 5.2 (Lesson 8.3). How many shots does one mitigated energy need, and how many does an optimisation of 100 evaluations need? (Illustrative numbers.)

::: solution
Without mitigation $N = (1.5/0.01)^2 = 22{,}500$. With Richardson, about $5.2 \times 22{,}500 \approx 117{,}000$ shots per energy, split over three scales, and $1.2\times10^7$ for 100 evaluations. Mitigating only the final energy, and optimising on raw values, cuts this by a large factor.
:::
:::

::: exercise 6 · Challenge
You have $10^6$ shots. Project A prepares a 20-qubit GHZ state that compiles to 40 CZs; project B runs a circuit with 1,000 CZs on 8 qubits. Take $\varepsilon = 0.004$, $r = 0.01$ and a precision of 0.01. Which fits the budget? What would you change about the other? (Illustrative numbers.)

::: solution
A: $$\begin{aligned} F &\approx 0.996^{40} \times 0.99^{20} \\ &\approx 0.852 \times 0.818 \approx 0.70, \end{aligned}$$ so $N \approx 1/(0.0070)^2 \approx 2\times10^4$ per estimate; it fits many times over. B: $$\begin{aligned} F &\approx 0.996^{1000} \times 0.99^{8} \\ &\approx 0.018 \times 0.92 \approx 0.017, \end{aligned}$$ so $N \approx 1/(0.00017)^2 \approx 3.6\times10^7$, over budget. Loosening B's precision to 0.05 still needs $1.4\times10^6$. B needs a shorter circuit: here $\varepsilon G = 4$.
:::
:::

::: exercise 7 · Challenge
For an $n$-qubit GHZ state, the fidelity is
$$\begin{aligned} F = {}&\tfrac12(\rho_{0\cdots0,0\cdots0} + \rho_{1\cdots1,1\cdots1}) \\ &+ |\rho_{0\cdots0,1\cdots1}|. \end{aligned}$$ Applying $R_z(\phi)$ to every qubit and measuring every qubit in the $X$ basis gives a parity $\langle X^{\otimes n}\rangle(\phi) = C\cos(n\phi + \phi_0)$. Show that $C = 2|\rho_{0\cdots0,1\cdots1}|$, so that $F = (P + C)/2$, and evaluate $F$ for $P = 0.93$ and $C = 0.85$.

::: solution
$X^{\otimes n}$ maps each string $x$ to its complement $\bar x$, so $\langle X^{\otimes n}\rangle = \sum_x \rho_{x,\bar x}$. The rotations multiply $\rho_{x,\bar x}$ by a phase $e^{-i(n - 2|x|)\phi}$, where $|x|$ counts the ones in $x$. Only $x = 0\cdots0$ and $x = 1\cdots1$ oscillate at the full frequency $n\phi$, and together they contribute
$$\begin{aligned} &2\,\mathrm{Re}\big(\rho_{0\cdots0,1\cdots1}e^{-in\phi}\big) \\ &= 2|\rho_{0\cdots0,1\cdots1}|\cos(n\phi + \phi_0). \end{aligned}$$ Fitting the frequency-$n$ component therefore gives $C = 2|\rho_{0\cdots0,1\cdots1}|$. Then $F = P/2 + C/2$. For $P = 0.93$ and $C = 0.85$, $F = 0.89$.
:::
:::
