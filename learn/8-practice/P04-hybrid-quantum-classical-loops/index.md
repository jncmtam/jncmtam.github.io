---
id: P04
title: Hybrid quantum-classical loops
slug: hybrid-quantum-classical-loops
headline: ["A classical optimiser asks, a quantum circuit answers,", "and shot noise decides how close the loop can get."]
dek: "Lesson 2.9 described variational algorithms on paper. This lesson builds one as a program: an ansatz with parameters, a Hamiltonian split into measurable groups, an estimator, and an optimiser that calls it hundreds of times. It compares gradient-free and gradient-based optimisers, counts the circuit evaluations each one spends, and works out where shot noise stops the descent."
keywords: ["hybrid quantum-classical algorithm", "variational loop", "VQE", "ansatz", "hardware-efficient ansatz", "Estimator", "observable", "Pauli decomposition", "measurement grouping", "qubit-wise commuting", "COBYLA", "SPSA", "gradient descent", "parameter-shift rule", "learning rate", "shot noise", "noise floor", "chemical accuracy", "barren plateau", "CUDA-Q observe"]
level: L2
minutes: 50
date: 2026-12-11
before: "Lesson 8.1 on circuits in code and Lesson 2.9 on variational algorithms."
prereqs: [P01, A09]
objectives:
  - Write a variational loop with a parameterised circuit, an observable and an optimiser
  - Group the Pauli terms of a Hamiltonian into measurement settings and count the circuits per energy evaluation
  - Compare gradient-free and parameter-shift optimisation by the number of circuit evaluations they use
  - Estimate the shots needed to reach a target precision, and recognise when shot noise or a barren plateau stalls the loop
posts: []
reading:
  - ref: peruzzo-2014
    where: "The introduction and the description of the algorithm"
    why: "The first variational eigensolver, run on a photonic chip."
  - ref: schuld-2019
    where: "Sections on the parameter-shift rule"
    why: "Exact gradients from circuit evaluations, in general form."
  - ref: bharti-2022
    where: "Sections on optimisers and measurement"
    why: "A review of the practical choices in every part of the loop."
  - ref: mcclean-2018
    where: "The main result and its figures"
    why: "Why gradients vanish for deep random circuits on many qubits."
quiz:
  - q: "What does the quantum computer contribute in each iteration of a variational loop?"
    options: ["It updates the parameters", "It estimates the cost, an expectation value, for the parameters it is given", "It stores the optimiser's history", "It chooses the ansatz"]
    answer: 1
    why: "The optimiser runs on a classical computer; the quantum device only evaluates."
  - q: "H = −Z₁Z₂ − X₁ − X₂. How many measurement settings does one energy estimate need?"
    options: ["Three", "Two", "One", "Four"]
    answer: 1
    why: "ZZ needs the Z basis; X₁ and X₂ can both be read from one X-basis measurement of both qubits."
  - q: "How many energy evaluations does one parameter-shift gradient cost for a circuit with 4 parameters?"
    options: ["8", "4", "2", "16"]
    answer: 0
    why: "Two shifted evaluations per parameter."
  - q: "A loop estimates each energy with N shots. Roughly how close to the minimum can it settle?"
    options: ["Exactly to the minimum", "It cannot converge with shot noise", "Within σ·N", "Within about σ/√N, where σ is the single-shot spread of the energy"]
    answer: 3
    why: "Below that level the optimiser is following noise; more shots lower the floor as 1/√N."
  - q: "What is a barren plateau?"
    options: ["A region where the energy is exactly zero", "A landscape whose gradients are exponentially small in the number of qubits, so that shots cannot resolve which way is down", "A step in the compiler", "A flat ansatz"]
    answer: 1
    why: "McClean and colleagues showed this for deep random circuits in 2018."
---

In 2013 Alberto Peruzzo and colleagues ran a small chemistry calculation by splitting it between two machines. A photonic chip prepared trial quantum states and measured them; an ordinary computer read the measurements, computed an energy and chose the next trial. Lesson 2.9 explained why such a loop finds ground states: the variational principle guarantees that every trial energy lies above the true one.
{: .lead-in }

On paper the loop is three lines. As a program it is a series of practical choices, each of which costs circuit evaluations: how to measure the energy, which optimiser to use, how many shots each estimate gets, and when to stop. This lesson makes those choices on a two-qubit example, small enough to check exactly.

::: try The notebook for this lesson
The notebook minimises $H = -Z_1Z_2 - (X_1 + X_2)$ with a four-parameter circuit, first with the gradient-free optimiser COBYLA, then with parameter-shift gradient descent under shot noise, and cross-checks the result in CUDA-Q.

[Open in Colab](https://colab.research.google.com/github/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P04-hybrid-loops.ipynb) [Download the notebook](/assets/learn/notebooks/P04-hybrid-loops.ipynb) [View on GitHub](https://github.com/jncmtam/jncmtam.github.io/blob/main/static/learn/notebooks/P04-hybrid-loops.ipynb)
{: .nb-links }
:::

## The pieces

::: definition Variational loop
A **variational loop** has four parts. An **ansatz** $U(\boldsymbol\theta)$, a circuit with adjustable angles. An **observable** $H = \sum_k c_k P_k$, a weighted sum of Pauli strings. An **estimator** that returns $E(\boldsymbol\theta) = \langle 0|U^\dagger(\boldsymbol\theta)\,H\,U(\boldsymbol\theta)|0\rangle$, exactly on a simulator or from shots on hardware. An **optimiser** that proposes new angles from past values of $E$ and stops by some rule.
:::

In Qiskit the four parts map onto four objects:

```python
from qiskit import QuantumCircuit
from qiskit.circuit import ParameterVector
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator
from scipy.optimize import minimize

theta = ParameterVector("θ", 4)
ansatz = QuantumCircuit(2)
ansatz.ry(theta[0], 0); ansatz.ry(theta[1], 1)
ansatz.cx(0, 1)
ansatz.ry(theta[2], 0); ansatz.ry(theta[3], 1)

H = SparsePauliOp(["ZZ", "IX", "XI"], coeffs=[-1, -1, -1])
estimator = StatevectorEstimator()

def energy(x):
    return estimator.run([(ansatz, H, x)]).result()[0].data.evs

result = minimize(energy, x0=[0.1] * 4, method="COBYLA")
```

The ground energy of this $H$ is $-\sqrt5 \approx -2.236068$. COBYLA, which builds linear models of the cost from its past values and needs no gradients, reaches it to six decimals after 86 calls to `energy`.

## Measuring the energy

A device measures in one basis at a time, so the terms of $H$ must be gathered into groups that can be read from the same shots. Terms that act with the same Pauli, or with $I$, on every qubit, called **qubit-wise commuting**, share a measurement setting. Here $Z_1Z_2$ needs both qubits measured in the $Z$ basis; $X_1$ and $X_2$ can both be read from one measurement of both qubits in the $X$ basis. One energy estimate needs two settings.

For molecules the count matters. A Hamiltonian of a few dozen qubits can have thousands of Pauli terms, and grouping them well can cut the number of settings many times over. Estimators built for hardware do this grouping for you, and can apply the mitigation of Lesson 8.3 as well.

## Choosing an optimiser

Three families are common:

<div class="table-wrap" markdown="1">

| Optimiser | Uses | Evaluations per step | Behaviour under shot noise |
|---|---|---|---|
| COBYLA, Nelder–Mead | values only | about 1 | fast on exact values; can stall on noisy ones |
| SPSA | values only | 2, for any number of parameters | built for noisy values; many steps |
| Gradient descent with parameter shift | exact gradients | $2m$ for $m$ parameters | robust; cost grows with $m$ |

</div>

The parameter-shift rule of Lesson 2.9 gives each partial derivative from two shifted energies,
$$\frac{\partial E}{\partial \theta_j} = \frac{E(\boldsymbol\theta + \tfrac\pi2\mathbf{e}_j) - E(\boldsymbol\theta - \tfrac\pi2\mathbf{e}_j)}{2},$$
for gates of the form $e^{-i\theta_j P/2}$. In the notebook, with each energy estimated to a standard error of 0.02 and a learning rate of 0.2, gradient descent takes 61 steps and 488 energy evaluations ($61 \times 4 \times 2$) to come within 0.0002 of the minimum.

<figure class="wg-fig"><div class="wg" data-widget="practice" data-mode="vqe"><p class="wg-alt">Interactive variational loop for one qubit. A curve shows the energy E of theta equal to minus cos theta minus 2 sin theta, for the state Ry of theta applied to zero and the Hamiltonian minus Z minus 2X; a dashed line marks the minimum, minus root 5. Dots trace the last 30 parameter values. Sliders set the learning rate and the shots per energy estimate. Buttons take one step, take 20 steps or reset. Each step estimates the energy at theta plus and minus pi over 2 with shot noise and moves theta against the gradient. Readouts give the energy above the minimum and the number of energy estimates and shots used.</p></div><figcaption><b>Try it.</b> Press "20 steps" with the default settings and the point rolls into the minimum. Raise the learning rate above 1 and it overshoots back and forth; drop the shots to about 30 and it jitters around the minimum without settling.</figcaption></figure>

::: result The noise floor
If each energy estimate uses $N$ shots and a single shot of the energy has standard deviation $\sigma$, the estimate has standard error $\sigma/\sqrt N$. An optimiser cannot locate the minimum more precisely than this: near the bottom, the true changes in $E$ are smaller than the noise. Halving the floor costs four times the shots per evaluation.
:::

::: pitfall "Counting iterations instead of shots"
Papers and tutorials often report how many iterations an optimiser took. On hardware the cost is the total number of shots, iterations × evaluations per iteration × settings per evaluation × shots per setting, plus the time each job waits in a queue. An optimiser that needs fewer iterations but more evaluations per iteration may be the slower one.
:::

## When the loop gets stuck

Two problems grow with the size of the problem. The first is local minima: the energy landscape of an expressive ansatz has many, and the optimiser finds whichever is nearest its starting point. The second is the **barren plateau**: Jarrod McClean and colleagues showed in 2018 that for deep, randomly initialised circuits the gradients shrink exponentially with the number of qubits. A gradient of size $2^{-n/2}$ needs about $2^n$ shots to resolve, so on 50 qubits the loop cannot tell which way is down. Shallow circuits, ansätze built from the problem's structure, and starting points chosen from a classical approximation all help.

::: lab Where this shows up
Abhinav Kandala and colleagues ran this loop in 2017 on a superconducting processor with a hardware-efficient ansatz, finding ground energies of small molecules and magnets on up to six qubits. The same loop, with a different cost function, is QAOA (Lesson 2.9) and the training of quantum machine-learning models. Cloud services let a loop keep its place on a device between iterations, because waiting in the queue for each of hundreds of evaluations would otherwise dominate the run time.
:::

## Summary

- A variational loop combines an ansatz, an observable, an estimator and a classical optimiser; the quantum device only evaluates $E(\boldsymbol\theta)$.
- Pauli terms are grouped into measurement settings; each energy estimate costs one circuit per setting.
- Gradient-free optimisers use few evaluations per step; parameter-shift gradients cost $2m$ evaluations but are exact on average.
- Shot noise sets a floor of about $\sigma/\sqrt N$ on how well the minimum can be located.
- Local minima and barren plateaus limit the method as circuits and qubit counts grow.

## Exercises

::: exercise 1 · Warm-up
An ansatz has 10 parameters, and the Hamiltonian needs 3 measurement settings. How many circuits does one parameter-shift gradient cost? With 2,000 shots per circuit, how many shots per gradient?

::: solution
$2 \times 10 = 20$ energy evaluations, each with 3 settings: 60 circuits, and $60 \times 2{,}000 = 120{,}000$ shots.
:::
:::

::: exercise 2 · Warm-up
Group the terms of $H = Z_1Z_2 + Z_2Z_3 + X_1 + X_2 + X_3$ into qubit-wise commuting sets. How many settings are needed?

::: solution
Two: $\{Z_1Z_2, Z_2Z_3\}$, read from a $Z$-basis measurement of all three qubits, and $\{X_1, X_2, X_3\}$, read from an $X$-basis measurement.
:::
:::

::: exercise 3 · Core
The widget uses $|\psi(\theta)\rangle = R_y(\theta)|0\rangle$ and $H = -Z - 2X$. Show that $E(\theta) = -\cos\theta - 2\sin\theta$, find its minimum, and check that it equals the lowest eigenvalue of $H$.

::: solution
$\langle Z\rangle = \cos\theta$ and $\langle X\rangle = \sin\theta$ for $R_y(\theta)|0\rangle$, which gives $E$. Setting $E'(\theta) = \sin\theta - 2\cos\theta = 0$ gives $\tan\theta = 2$, $\theta \approx 1.107$, where $\cos\theta = 1/\sqrt5$, $\sin\theta = 2/\sqrt5$ and $E = -5/\sqrt5 = -\sqrt5$. The eigenvalues of $-Z - 2X$ are $\pm\sqrt{1^2 + 2^2} = \pm\sqrt5$, so the ansatz reaches the ground state.
:::
:::

::: exercise 4 · Core
For $E(\theta) = A\cos\theta + B\sin\theta + C$, verify the parameter-shift rule $E'(\theta) = [E(\theta + \tfrac\pi2) - E(\theta - \tfrac\pi2)]/2$ directly.

::: solution
$\cos(\theta \pm \tfrac\pi2) = \mp\sin\theta$ and $\sin(\theta \pm \tfrac\pi2) = \pm\cos\theta$. So
$$\begin{aligned} &E(\theta + \tfrac\pi2) - E(\theta - \tfrac\pi2) \\ &= -2A\sin\theta + 2B\cos\theta \\ &= 2E'(\theta). \end{aligned}$$
:::
:::

::: exercise 5 · Core
Chemists aim for an energy error of about $1.6\times10^{-3}$ hartree, called chemical accuracy. If a single shot of the energy estimator has a standard deviation of 1 hartree, how many shots does one energy estimate need? How many does a run of 200 evaluations need? (Illustrative numbers.)

::: solution
$N = (\sigma/\delta)^2$, here $(1/0.0016)^2 \approx 3.9\times10^5$ shots per estimate, and about $7.8\times10^7$ for 200 evaluations. Precise energies are expensive in shots even before any noise from the hardware.
:::
:::

::: exercise 6 · Challenge
Compare the parameter-shift rule with a central finite difference $[E(\theta + h) - E(\theta - h)]/(2h)$ at $h = 0.01$, when each energy carries independent noise of variance $\sigma^2/N$. By what factor do the variances of the two gradient estimates differ?

::: solution
Parameter shift: $\mathrm{Var} = \tfrac14 \cdot 2\sigma^2/N = \sigma^2/(2N)$. Finite difference: $\mathrm{Var} = \tfrac{1}{4h^2}\cdot 2\sigma^2/N = \sigma^2/(2h^2N)$. The ratio is $1/h^2 = 10^4$: the finite difference needs ten thousand times more shots for the same precision, which is why the parameter shift uses a large step.
:::
:::

::: exercise 7 · Challenge
In a barren plateau the typical gradient component has size about $2^{-n/2}$. With energy estimates of single-shot spread $\sigma = 1$, how many shots per evaluation are needed for a parameter-shift gradient component to exceed its own standard error, for $n = 10$, 20 and 50 qubits?

::: solution
The standard error of a parameter-shift component is $\sigma/\sqrt{2N}$. Requiring $1/\sqrt{2N} < 2^{-n/2}$ gives $N > 2^{n-1}$: about 500 shots for $n = 10$, $5\times10^5$ for $n = 20$ and $6\times10^{14}$ for $n = 50$. Beyond a few dozen qubits a random deep ansatz cannot be trained by any optimiser that relies on shots.
:::
:::
