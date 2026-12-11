---
id: P05
title: Running on a real machine
slug: running-on-a-real-machine
headline: ["A job on real hardware returns counts and a calibration date.", "Reporting them honestly takes error bars."]
dek: "This lesson sends a Bell-state experiment through the same path a real job takes: account, backend, compilation, queue, results. It then turns the counts into numbers with error bars, by formula and by bootstrap, estimates the state's fidelity from three measurement settings, and compares the result with the device's own calibration data."
keywords: ["cloud quantum computing", "IBM Quantum Platform", "Qiskit IBM Runtime", "Amazon Braket", "Azure Quantum", "backend", "fake backend", "API token", "job", "queue", "SamplerV2", "shots", "binomial distribution", "standard error", "confidence interval", "Wilson interval", "bootstrap", "Bell state fidelity", "calibration data", "drift", "reproducibility"]
level: L1
minutes: 50
date: 2026-12-11
before: "Lesson 8.2 on compiling and Lesson 0.5 on probability for measurement."
prereqs: [P02, F05]
objectives:
  - Prepare, compile and submit a job to a cloud backend, or to a local model of one, and retrieve its counts
  - Attach a standard error to any probability or correlation estimated from shots, and know when the simple formula fails
  - Estimate the fidelity of a Bell state from three measurement settings, with an error bar
  - Record what makes a hardware result reproducible, and compare a measured error with the device's calibration
posts: []
reading:
  - ref: qiskit-ibm-runtime-repo
    where: "The README and the getting-started guide it links"
    why: "How to save an account, choose a backend and run the primitives on IBM machines."
  - ref: javadi-abhari-2024
    where: "Sections on primitives and on running on hardware"
    why: "Why jobs are built from circuits, observables and parameter values."
  - ref: preskill-2018
    where: "The whole essay"
    why: "What the noisy machines of this era can and cannot be expected to do."
quiz:
  - q: "An outcome appears 2,000 times in 4,000 shots. What is the standard error of its estimated probability?"
    options: ["About 0.05", "About 0.0005", "About 0.008", "About 0.25"]
    answer: 2
    why: "√(0.5 × 0.5 / 4000) ≈ 0.0079."
  - q: "Which three correlations give the fidelity of a two-qubit state with |Φ⁺⟩?"
    options: ["⟨XX⟩, ⟨YY⟩ and ⟨ZZ⟩, as F = (1 + ⟨XX⟩ − ⟨YY⟩ + ⟨ZZ⟩)/4", "⟨ZI⟩, ⟨IZ⟩, ⟨ZZ⟩", "⟨XY⟩, ⟨YZ⟩, ⟨ZX⟩", "Only ⟨ZZ⟩"]
    answer: 0
    why: "The projector onto |Φ⁺⟩ is (II + XX − YY + ZZ)/4."
  - q: "To halve the error bar on an estimate from shots, you need:"
    options: ["Twice the shots", "Half the shots", "Eight times the shots", "Four times the shots"]
    answer: 3
    why: "The standard error falls as 1/√N."
  - q: "Zero errors appear in 100 shots. What is a reasonable 95% upper bound on the error probability?"
    options: ["0", "0.01", "0.3", "About 0.03"]
    answer: 3
    why: "The rule of three: with no events in N trials, the 95% upper bound is about 3/N."
  - q: "Why record the backend name, date and calibration with every hardware result?"
    options: ["The provider requires it", "To claim priority", "Error rates drift and calibrations change, so the same circuit can give a different result next week", "Because shots are not independent"]
    answer: 2
    why: "A number from a machine is a measurement of that machine at that time."
---

A simulator answers at once and the same way every time you fix its seed. A real machine answers later, after your job waits its turn in a queue, and differently each day, as its qubits drift and its operators recalibrate them. What it returns is a table of counts. Everything you then claim about your circuit rests on how carefully you turn those counts into numbers.
{: .lead-in }

This lesson goes through the path once, end to end, with a Bell pair: the simplest experiment that shows entanglement, and one whose ideal answer you know exactly.

::: try The notebook for this lesson
By default the notebook runs on `FakeFez`, a local model with the coupling map and a calibration snapshot of a 156-qubit IBM processor, so it needs no account. Set one flag, with a saved IBM Quantum account, and the same code runs on real hardware.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P05-real-machine.ipynb) [Download the notebook](/assets/learn/notebooks/P05-real-machine.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P05-real-machine.ipynb)
{: .nb-links }
:::

## From account to counts

Several companies offer quantum computers through the cloud. IBM runs its own machines through the IBM Quantum Platform, reached from Python with the `qiskit-ibm-runtime` client. Amazon Braket and Microsoft Azure Quantum offer machines from several hardware companies through one account, and CUDA-Q can target several vendors' devices. Some providers include a small amount of free time; terms change, so check the current plan before you plan an experiment.

The steps are the same everywhere:

1. **Authenticate.** Save your API key once, outside the notebook, and never paste it into code you share. In Qiskit, `QiskitRuntimeService.save_account(token=...)` stores it locally.
2. **Choose a backend.** Look at its number of qubits, its error rates and its queue. `service.least_busy(operational=True, simulator=False)` picks the device with the shortest queue.
3. **Compile to the backend.** As Lesson 8.2 showed, the service accepts only circuits in the device's native gates on its coupled qubits.
4. **Submit and wait.** A job gets an ID as soon as it is accepted. You can close the notebook and fetch the results later by that ID.
5. **Read the results** and save them, with the metadata that will let you or anyone else interpret them.

```python
from qiskit_ibm_runtime import SamplerV2 as Sampler

sampler = Sampler(mode=backend)
job = sampler.run([compiled_x, compiled_y, compiled_z], shots=4000)
print(job.job_id())
counts = [r.data.meas.get_counts() for r in job.result()]
```

One job can carry many circuits. Sending the three measurement settings together means they run close in time, on the same calibration.

## Error bars from shots

Each shot is an independent draw, so counts are binomial. For an outcome seen $k$ times in $N$ shots:

::: result Standard errors from shots
The estimated probability $\hat p = k/N$ has standard error $\sqrt{\hat p(1-\hat p)/N}$. A correlation $\hat E$ estimated from outcomes $\pm1$, such as $\langle ZZ\rangle$, has standard error $\sqrt{(1-\hat E^2)/N}$. Both fall as $1/\sqrt N$: halving an error bar costs four times the shots.
:::

The formula is an approximation that fails at the edges. If an error never appears in 100 shots, $\hat p = 0$ and the formula gives an error bar of zero, which is plainly wrong. Better intervals exist: the Wilson interval, or for zero events the rule of three, which puts the 95% upper bound at about $3/N$.

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="stats"><p class="wg-alt">Interactive picture of error bars. Twenty horizontal bars, one per simulated run, show an estimated correlation plus and minus one standard error; a dashed vertical line marks the true value. Bars that miss the true value are drawn in red. Sliders set the true correlation and the shots per run; a button draws twenty new runs. Readouts count the bars that cover the true value, about 14 expected, and compare the formula's standard error with the observed spread.</p></div><figcaption><b>Try it.</b> About two runs in three cover the true value: a one-standard-error bar is meant to miss a third of the time. Raise the shots and every bar shrinks together. Set the true correlation to 0.98 and the shots to about 50: many runs see no errors at all, and their bars shrink to nothing and miss.</figcaption></figure>

When a quantity is a complicated function of the counts, propagating errors by hand gets tedious. The **bootstrap** avoids the algebra: resample each set of counts many times from its own observed frequencies, recompute the quantity each time, and take the spread of the results as its error.

## The fidelity of a Bell pair

How close is the prepared state $\rho$ to $|\Phi^+\rangle = (|00\rangle + |11\rangle)/\sqrt2$? The projector onto $|\Phi^+\rangle$ expands in Pauli operators as $(II + XX - YY + ZZ)/4$, so
$$\begin{aligned} F &= \langle\Phi^+|\rho|\Phi^+\rangle \\ &= \tfrac14\big(1 + \langle XX\rangle - \langle YY\rangle + \langle ZZ\rangle\big). \end{aligned}$$
Three measurement settings suffice: rotate both qubits into the $X$ basis, the $Y$ basis, or leave them in $Z$, and compute each correlation from the parity of the two bits.

On the 156-qubit model with 4,000 shots per setting, the notebook gets these values:

<div class="table-wrap" markdown="1">

| Quantity | Estimate | Standard error |
|---|---|---|
| $\langle XX\rangle$ | $+0.9810$ | 0.0031 |
| $\langle YY\rangle$ | $-0.9800$ | 0.0031 |
| $\langle ZZ\rangle$ | $+0.9845$ | 0.0028 |
| Fidelity $F$ | 0.9864 | 0.0013 |

</div>

The bootstrap, with 2,000 resamples, gives the same standard error and a 95% interval from 0.9837 to 0.9890. The calibration data for the two qubits used list readout errors of 0.0029 and 0.0024 and a CZ error of 0.0046. Exercise 6 shows that these account for most of the measured infidelity, $1 - F = 0.0136$.

::: pitfall "A model is a snapshot"
A fake backend copies a device's noise as it was on one day, and models it in a simplified way. Real hardware drifts between calibrations, and some of its errors, such as crosstalk between neighbouring qubits or leakage out of the qubit states, are missing from the model. Use the model to debug the pipeline and to estimate what to expect; quote only hardware numbers as results about hardware.
:::

::: lab Where this shows up
A result from a real device is a measurement of that device at that time. Published experiments therefore state the backend, the date, the physical qubits used, the compiled gate counts, the number of shots, the mitigation applied and the error bars. Keeping the same record for your own runs, together with job IDs, lets you rerun an analysis without spending time on the machine again.
:::

## Summary

- A cloud job follows the same steps on every platform: authenticate, choose a backend, compile, submit, retrieve and save.
- Counts are binomial: a probability has standard error $\sqrt{\hat p(1-\hat p)/N}$, a $\pm1$ correlation $\sqrt{(1-\hat E^2)/N}$.
- Near 0 or 1, use better intervals, such as Wilson's or the rule of three; the bootstrap handles complicated estimators.
- The fidelity with $|\Phi^+\rangle$ is $(1 + \langle XX\rangle - \langle YY\rangle + \langle ZZ\rangle)/4$, from three settings.
- Devices drift: record the backend, date, qubits, gate counts, shots and mitigation with every number.

## Exercises

::: exercise 1 · Warm-up
The string 00 appears 1,950 times in 4,000 shots. Give the estimated probability and its standard error.

::: solution
$\hat p = 0.4875$ and $\sqrt{0.4875 \times 0.5125/4000} \approx 0.0079$.
:::
:::

::: exercise 2 · Warm-up
The $Z$-basis counts are 00: 1,988, 01: 13, 10: 18, 11: 1,981. Compute $\langle ZZ\rangle$ and its standard error.

::: solution
Even parity (00 and 11) counts $+1$ and odd parity $-1$. The signed sum is $1988 + 1981 - 13 - 18 = 3938$, so $\langle ZZ\rangle = 3938/4000 = 0.9845$. The standard error is $\sqrt{(1 - 0.9845^2)/4000} \approx 0.0028$.
:::
:::

::: exercise 3 · Core
Show that $|\Phi^+\rangle\langle\Phi^+| = \tfrac14(II + XX - YY + ZZ)$. (Hint: $|\Phi^+\rangle$ is the joint $+1$ eigenstate of $XX$ and $ZZ$.)

::: solution
The projector onto the $+1$ eigenspace of $XX$ is $(II + XX)/2$, and of $ZZ$ is $(II + ZZ)/2$. The two commute, and their only common $+1$ eigenstate is $|\Phi^+\rangle$, so the product is its projector: $\tfrac14(II + XX + ZZ + XX\cdot ZZ)$. Since $XZ = -iY$,
$$\begin{aligned} XX \cdot ZZ &= (XZ)\otimes(XZ) \\ &= (-iY)\otimes(-iY) \\ &= -YY. \end{aligned}$$
:::
:::

::: exercise 4 · Core
With correlations near $\pm0.98$, how many shots per setting give a standard error of 0.001 on $F$?

::: solution
Each correlation has standard error $\sqrt{(1 - 0.98^2)/N} \approx 0.2/\sqrt N$. Then $\sigma_F = \tfrac14\sqrt{3}\,(0.2/\sqrt N) \approx 0.087/\sqrt N$, and $\sigma_F = 0.001$ needs $N \approx 7{,}500$ per setting. With 4,000 the formula gives 0.0014, close to the notebook's 0.0013.
:::
:::

::: exercise 5 · Core
A run of 100 shots shows no error at all. The simple formula gives an error rate of $0 \pm 0$. Give a 95% upper bound with the rule of three, and explain why the simple formula fails here.

::: solution
About $3/100 = 0.03$. The simple formula estimates the spread from $\hat p$ itself, and with $\hat p = 0$ it predicts no spread. The binomial probability of seeing no errors in 100 shots is still about 5% when the true rate is 0.03, since $0.97^{100} \approx 0.048$.
:::
:::

::: exercise 6 · Challenge
Readout flips with probabilities $e_1 = 0.0029$ and $e_2 = 0.0024$ multiply each measured correlation by about $(1-2e_1)(1-2e_2)$. Estimate how much they lower the measured $F$. Assuming the CZ error 0.0046 lowers $F$ by about the same amount, and that the four single-qubit gates in each circuit add about $2.3\times10^{-4}$ each, compare the total with the measured $1 - F = 0.0136$.

::: solution
The factor is about $1 - 2(0.0029 + 0.0024) = 1 - 0.0106$. Each of the three correlations has magnitude near 1, so $F$ drops by about $\tfrac34 \times 0.0106 \approx 0.0080$. Adding the CZ, 0.0046, and four single-qubit gates, about 0.0009, gives about 0.0135, close to the measured 0.0136. The model's noise is dominated by readout and the one two-qubit gate.
:::
:::

::: exercise 7 · Challenge
The same Bell experiment, run on the same qubits a day apart, gives $F = 0.986 \pm 0.0013$ and $F = 0.979 \pm 0.0014$. Is the difference larger than shot noise explains? What would you check next? (Illustrative numbers.)

::: solution
The difference is 0.007, and its standard error is $\sqrt{0.0013^2 + 0.0014^2} \approx 0.0019$: a difference of 3.7 standard errors, which shot noise alone would rarely produce. Check the calibration data for both dates (readout and CZ errors of the two qubits), whether the compiler chose the same physical qubits, and whether the device was recalibrated between the runs.
:::
:::
