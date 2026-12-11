---
id: P03
title: Error mitigation
slug: error-mitigation
headline: ["Noisy machines can still give accurate averages,", "if you pay for them in shots."]
dek: "Error correction needs many physical qubits per logical one. Error mitigation asks for less: it runs the noisy circuit many times, in deliberately varied forms, and combines the results so that the noise cancels in the average. This lesson works through readout correction, zero-noise extrapolation and probabilistic error cancellation, and the price each one charges in shots."
keywords: ["error mitigation", "quantum error mitigation", "readout error", "measurement error mitigation", "confusion matrix", "M3", "zero-noise extrapolation", "ZNE", "gate folding", "unitary folding", "Richardson extrapolation", "probabilistic error cancellation", "PEC", "quasi-probability", "sampling overhead", "Pauli twirling", "sparse Pauli-Lindblad model", "resilience level", "bias and variance", "utility experiment"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 8.2 on compiling and Lesson 3.4 on noise and decoherence."
prereqs: [P02, I04]
objectives:
  - Correct measured expectation values for readout errors with a calibration or a confusion matrix
  - Carry out zero-noise extrapolation by gate folding, and compare linear, Richardson and exponential fits
  - Write the inverse of a depolarizing channel as a quasi-probability mixture and compute its sampling cost
  - Explain why every mitigation method trades bias for variance, and why the cost grows exponentially with circuit size
posts: []
reading:
  - ref: temme-2017
    where: "The whole letter"
    why: "The paper that introduced both zero-noise extrapolation and probabilistic error cancellation."
  - ref: cai-2023
    where: "Sections on ZNE, PEC and the limits of mitigation"
    why: "The standard review: every method, its assumptions and its cost."
  - ref: giurgica-tiron-2020
    where: "Section on unitary folding"
    why: "How to amplify noise with gates alone, as the notebook does."
  - ref: kim-2023
    where: "The methods: noise learning and extrapolation"
    why: "Mitigation at the scale of 127 qubits, and the experiment that Lesson 6.3 discusses."
quiz:
  - q: "What does error mitigation correct?"
    options: ["Each individual shot", "The physical qubits", "Only measurement errors", "Estimates of expectation values, averaged over many shots"]
    answer: 3
    why: "Single outputs stay noisy; the average is corrected, at a cost in shots."
  - q: "Each of four qubits flips its readout with probability 0.03. By what factor does readout shrink a measured ⟨ZZZZ⟩?"
    options: ["0.88", "0.94⁴ ≈ 0.78", "0.97⁴ ≈ 0.885", "0.94"]
    answer: 1
    why: "Each qubit's Z is multiplied by 1 − 2e = 0.94, and the four factors multiply."
  - q: "In gate folding, a CNOT is replaced by CNOT·CNOT·CNOT. What does this do?"
    options: ["Nothing at all", "Reverses the gate", "Leaves the ideal operation unchanged and triples that gate's noise", "Removes the gate's noise"]
    answer: 2
    why: "CNOT is its own inverse, so the product is a CNOT with three gates' worth of error."
  - q: "Probabilistic error cancellation has overhead γ per gate. How do the shots needed for a fixed precision scale with G gates?"
    options: ["As γ^(2G), exponentially in G", "As γG", "As γ²", "They do not change"]
    answer: 0
    why: "The variance grows as the square of the total γ, which is a product over gates."
  - q: "Why can a mitigated estimate be worse than the raw one?"
    options: ["Mitigation adds gates", "Mitigation only works on simulators", "It cannot", "Mitigation removes bias but enlarges the variance, and with too few shots the larger scatter outweighs the bias removed"]
    answer: 3
    why: "Every method trades bias for variance, and the trade is worth it only with enough shots."
---

Part 4 showed how to protect a computation completely: encode each logical qubit in many physical ones and correct errors as they happen. That needs hundreds or thousands of physical qubits per logical one at today's error rates. Until such machines exist, most experiments run circuits with no protection at all, on qubits whose two-qubit gates fail a few times in a thousand.
{: .lead-in }

Such a circuit returns a noisy answer on every shot. Many algorithms, though, need only an average: an energy, a correlation, an expectation value $\langle O\rangle$. If you understand how the noise biases that average, you can undo the bias by running more circuits, or varied ones, and combining the results. This is **error mitigation**. Kristan Temme, Sergey Bravyi and Jay Gambetta introduced two of its main methods in 2017, and Ying Li and Simon Benjamin proposed extrapolation independently the same year.

::: try The notebook for this lesson
A noisy simulator with 2% error on each CNOT, 0.2% on each Hadamard and 3% on each readout prepares a four-qubit GHZ state. The notebook measures its parity $\langle ZZZZ\rangle$, ideally 1, and mitigates it three ways.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P03-error-mitigation.ipynb) [Download the notebook](/assets/learn/notebooks/P03-error-mitigation.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P03-error-mitigation.ipynb)
{: .nb-links }
:::

::: definition Error mitigation
A method that estimates the noiseless expectation value $\langle O\rangle_0$ of a circuit from runs on noisy hardware, by post-processing the results of many circuit executions. It needs no extra qubits and no feedback during the circuit. It does not make individual shots correct, and its cost in shots grows with the amount of noise it removes.
:::

## Readout correction

Measurement is often the noisiest step: a qubit in $|1\rangle$ is read as 0, or the reverse, with probability of a few per cent. If each qubit $q$ flips independently with probability $e_q$ in either direction, a measured $\langle Z_q\rangle$ shrinks by the factor $1 - 2e_q$, and a product of $Z$'s shrinks by the product of the factors. Dividing by them undoes the bias:
$$\langle Z_1 \cdots Z_n\rangle_{\text{corrected}} = \frac{\langle Z_1 \cdots Z_n\rangle_{\text{measured}}}{\prod_q (1-2e_q)}.$$
The flip probabilities come from calibration circuits that prepare known states and measure them. In the notebook the GHZ parity reads 0.737; the calibrated factors, about $0.94^4 \approx 0.78$, raise it to 0.943.

When flips are asymmetric or correlated between qubits, the general tool is the **confusion matrix** $A_{ij} = P(\text{read } i \mid \text{prepared } j)$: measured probabilities are $p_{\text{meas}} = A\,p_{\text{true}}$, and you solve for $p_{\text{true}}$. For $n$ qubits $A$ has $4^n$ entries, so scalable methods restrict it. Sergey Bravyi and colleagues built it from small, local pieces; the M3 method of Paul Nation and colleagues solves the system only on the bit strings that were actually observed.

## Zero-noise extrapolation

Suppose the noise in a circuit can be turned up by a known factor $\lambda \ge 1$. Measure $\langle O\rangle$ at several values of $\lambda$, fit a curve, and read off its value at $\lambda = 0$. That is **zero-noise extrapolation** (ZNE). Abhinav Kandala and colleagues demonstrated it in 2019 on a superconducting processor by stretching the control pulses, which scales the noise of each gate.

Without pulse control, you can scale noise with gates alone. **Gate folding** replaces a gate $G$ by $G\,G^\dagger G$: the ideal operation is unchanged, and the gate's noise roughly triples. For a CNOT, which is its own inverse, the fold is simply three CNOTs.

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="zne"><p class="wg-alt">Interactive zero-noise extrapolation. A plot shows a measured expectation value against the noise scale lambda. A dashed curve is the true signal, decaying exponentially from 1 at lambda zero. Points with error bars are measurements at lambda 1, 3 and 5, optionally 7, with shot noise. A fitted curve, linear, quadratic (Richardson) or exponential, runs back to lambda zero, where a dot marks the extrapolated value. Sliders set the noise per unit of scale and the number of shots per point. Readouts give the extrapolated and unmitigated values with their bias and spread over 200 repeats.</p></div><figcaption><b>Try it.</b> With the exponential fit the bias almost vanishes, but the spread is larger than that of the raw value at <span class="math">$\lambda = 1$</span>; Richardson pays more spread still. Switch to the linear fit and raise the noise: part of the bias returns. Press "Measure again" to see how much the extrapolated point jumps.</figcaption></figure>

In the notebook, folding every CNOT gives these parities (after readout correction):

<div class="table-wrap" markdown="1">

| Noise scale $\lambda$ | 1 | 3 | 5 | Extrapolated to 0 |
|---|---|---|---|---|
| Measured $\langle ZZZZ\rangle$ | 0.937 | 0.831 | 0.735 | |
| Linear fit | | | | 0.986 |
| Quadratic (Richardson) | | | | 0.993 |
| Exponential fit | | | | 0.996 |

</div>

The ideal value is 1. The exponential fit does best here because depolarizing noise multiplies the signal by the same factor for every gate, so $\langle O\rangle(\lambda) = \langle O\rangle_0\, e^{-k\lambda}$ exactly. Real noise follows no formula, and the choice of fit is a modelling assumption.

::: result Extrapolation trades bias for variance
An extrapolated value is a linear combination $\sum_i c_i \langle O\rangle(\lambda_i)$ with coefficients summing to 1 and of mixed sign. Its variance is $\sum_i c_i^2\,\sigma_i^2$, larger than that of any single point. Richardson extrapolation through $\lambda = 1, 3, 5$ uses $c = (\tfrac{15}{8}, -\tfrac54, \tfrac38)$: with equal shots per point the standard error grows by a factor of about 2.3, so matching the raw precision costs about five times the shots.
:::

## Probabilistic error cancellation

**Probabilistic error cancellation** (PEC) removes the noise of each gate by applying its inverse, on average. The inverse of a noise channel is not itself a physical operation, but it can be written as a combination of physical ones with some negative weights, a quasi-probability distribution.

Take a single-qubit depolarizing channel that shrinks every Pauli expectation by $f = 1 - p$. Its inverse is
$$\mathcal{E}^{-1}(\rho) = q_I\,\rho + q\,(X\rho X + Y\rho Y + Z\rho Z),$$
$$q_I = \frac{1 + 3/f}{4},\qquad q = \frac{1 - 1/f}{4} < 0.$$
To apply it on average, after each noisy gate insert $I$, $X$, $Y$ or $Z$ at random with probabilities $|q_i|/\gamma$, where $\gamma = |q_I| + 3|q|$, and multiply each shot's result by $\gamma\,\mathrm{sign}(q_i)$. The average of these weighted results is the noiseless value. In the notebook, with $p = 0.1$, a noisy $\langle Z\rangle = -0.900$ becomes $-1.001$ against the ideal $-1$, with $\gamma = 1.167$.

::: pitfall "A mitigated number without an error bar"
The weights $\pm\gamma$ make every shot noisier: the variance grows by $\gamma^2$ per mitigated gate, so a circuit with $G$ gates needs about $\gamma^{2G}$ times more shots for the same precision. ZNE and readout correction carry similar, smaller costs. A mitigated estimate reported without its statistical error, or computed with too few shots, can be further from the truth than the raw value.
:::

PEC needs an accurate model of each gate's noise. Ewout van den Berg and colleagues showed in 2023 how to learn such a model on a real processor, assuming the noise of each layer of gates is a sparse combination of Pauli errors on neighbouring qubits; **Pauli twirling**, inserting random Paulis around each layer and undoing them in software, makes the noise take that form. In the 127-qubit experiment of Youngseok Kim and colleagues, the same learned model was used to amplify the noise in controlled steps for ZNE.

::: lab Where this shows up
IBM's cloud Estimator exposes mitigation as a setting: at its default level it corrects readout errors, and at the next it adds zero-noise extrapolation with twirling, while PEC can be switched on explicitly. The 2023 utility experiment rested on such methods, and Lesson 6.3 told how tensor-network simulations then matched its results. Mitigation also sets a limit: as $\gamma^{2G}$ shows, its cost grows exponentially with the amount of noise in the circuit, so it bridges the period before error correction without replacing it.
:::

## Summary

- Error mitigation corrects estimated expectation values by combining many noisy runs; individual shots stay noisy.
- Readout correction divides each $\langle Z\rangle$ by $1 - 2e$, or inverts a confusion matrix; scalable versions restrict the matrix.
- ZNE measures at amplified noise, for example by folding $G \to GG^\dagger G$, and extrapolates to zero; the fit is a modelling choice.
- PEC applies the inverse noise as a quasi-probability mixture of Pauli corrections, at a sampling cost of $\gamma^2$ per gate.
- Every method trades bias for variance, and the shot cost grows exponentially with the total noise.

## Exercises

::: exercise 1 · Warm-up
Each of three qubits has a readout flip probability of 0.02. A measured $\langle ZZZ\rangle$ is 0.80. What is the corrected value?

::: solution
The factor is $(1 - 0.04)^3 = 0.96^3 \approx 0.885$, so the corrected value is $0.80/0.885 \approx 0.904$.
:::
:::

::: exercise 2 · Warm-up
A circuit has 12 CNOTs. How many CNOTs do the folded circuits at $\lambda = 3$ and $\lambda = 5$ contain, if every CNOT is folded?

::: solution
Folding to $\lambda = 3$ replaces each CNOT by three: 36. To $\lambda = 5$, by five ($G\,G^\dagger G\,G^\dagger G$): 60.
:::
:::

::: exercise 3 · Core
Using only the notebook's values at $\lambda = 1$ and $\lambda = 3$ (0.937 and 0.831), extrapolate to zero with a straight line and with an exponential. Compare with the ideal value 1.

::: solution
Line: the slope is $(0.831 - 0.937)/2 = -0.053$, so the value at 0 is $0.937 + 0.053 = 0.990$. Exponential: the decay per unit of $\lambda$ is $(0.831/0.937)^{1/2} \approx 0.942$, so the value at 0 is $0.937/0.942 \approx 0.995$. The exponential is closer because it matches the depolarizing noise model.
:::
:::

::: exercise 4 · Core
Show that the quasi-probability inverse above has $\gamma = (3/f - 1)/2$, and check that $p = 0.1$ gives $\gamma \approx 1.167$.

::: solution
$|q_I| = (1 + 3/f)/4$ and $3|q| = 3(1/f - 1)/4$, since $1/f > 1$. Their sum is
$$\begin{aligned} \gamma &= \frac{1 + 3/f + 3/f - 3}{4} \\ &= \frac{3/f - 1}{2}. \end{aligned}$$ With $f = 0.9$: $(3.333 - 1)/2 = 1.167$.
:::
:::

::: exercise 5 · Core
A circuit has 100 gates, each with depolarizing parameter $p = 0.01$, mitigated by PEC. By what factor does the number of shots grow for the same precision?

::: solution
$\gamma = (3/0.99 - 1)/2 \approx 1.0152$ per gate, so $\gamma_{\text{total}} = 1.0152^{100} \approx e^{1.50} \approx 4.5$, and the shots grow by $\gamma_{\text{total}}^2 \approx 20$.
:::
:::

::: exercise 6 · Challenge
Derive the Richardson coefficients for $\lambda = 1, 3, 5$ (the quadratic through three points, evaluated at 0) and the resulting growth of the standard error with equal shots per point. Do the same for two points, $\lambda = 1, 3$.

::: solution
The Lagrange weights at 0 are $c_1 = \frac{(0-3)(0-5)}{(1-3)(1-5)} = \frac{15}{8}$, $c_3 = \frac{(0-1)(0-5)}{(3-1)(3-5)} = -\frac54$, $c_5 = \frac{(0-1)(0-3)}{(5-1)(5-3)} = \frac38$. With equal $\sigma$, the variance is $\sigma^2(225 + 100 + 9)/64 \approx 5.2\,\sigma^2$, a standard error 2.3 times larger. For two points, $c = (\tfrac32, -\tfrac12)$, variance $2.5\,\sigma^2$, a factor of 1.6. More points remove more bias and cost more variance.
:::
:::

::: exercise 7 · Challenge
Suppose PEC costs about $e^{3pG}$ in shots for $G$ gates of small depolarizing parameter $p$ (show this from $\gamma \approx 1 + 3p/2$). With $p = 0.004$, compare $G = 500$, $1{,}000$ and $2{,}000$. If a run of $10^5$ shots takes a minute, which circuits can be mitigated in a day? (Illustrative numbers.)

::: solution
$\gamma = 1 + 3p/(2(1-p)) \approx 1 + 3p/2$, so $\gamma^{2G} \approx e^{3pG}$. The overheads are $e^{6} \approx 400$, $e^{12} \approx 1.6\times10^5$ and $e^{24} \approx 2.6\times10^{10}$. A day holds 1,440 minutes, so overheads up to about 1,400 fit: $G = 500$ is easy, $G = 1{,}000$ needs about 110 days, and $G = 2{,}000$ is out of reach. Doubling the circuit squares the cost.
:::
:::
