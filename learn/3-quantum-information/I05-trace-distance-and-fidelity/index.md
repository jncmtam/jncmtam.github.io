---
id: I05
title: Trace distance and fidelity
slug: trace-distance-and-fidelity
headline: ["99% fidelity sounds close.", "How close is it?"]
dek: "Every experiment reports how close a prepared state is to the one intended, and every error bound in quantum computing says how far a noisy computation can drift from the ideal. Both need a way to measure distance between quantum states. This lesson introduces the two standard measures: the trace distance, which answers how well two states can be told apart, and the fidelity, which is easy to estimate and has a beautiful characterisation through purifications. It shows how they bound each other, why no physical process can increase the distance between states, and why a fidelity of 99% can hide an error much larger than 1%."
keywords: ["trace distance", "fidelity", "Uhlmann fidelity", "Helstrom measurement", "state discrimination", "Fuchs–van de Graaf inequalities", "contractivity", "data processing", "Bloch vector distance", "infidelity", "state fidelity"]
level: L2
minutes: 40
date: 2026-12-11
before: "Lesson 3.1 for density matrices and the Bloch ball, Lesson 3.2 for purification, and Lesson 3.3 for channels."
prereqs: [I01, I03]
objectives:
  - Compute the trace distance and fidelity of two states, and evaluate both from Bloch vectors for qubits
  - State the Helstrom bound and construct the measurement that best distinguishes two states
  - Explain why channels cannot increase the trace distance, and what this means for noise
  - Use the Fuchs–van de Graaf inequalities to translate a fidelity into a bound on measurable errors
posts: []
reading:
  - ref: nielsen-chuang
    where: "Chapter 9, Distance measures for quantum information, Sections 9.2 and 9.3"
    why: "Trace distance and fidelity with complete proofs, including Uhlmann's theorem and contractivity."
  - ref: fuchs-vandegraaf-1999
    where: "The introduction and the section relating the measures"
    why: "The inequalities between fidelity and trace distance, and their cryptographic motivation."
  - ref: helstrom-1969
    where: "The section on deciding between two hypotheses"
    why: "The original optimal measurement for telling two states apart."
  - ref: wilde-2011
    where: "Chapter 9, Distance measures"
    why: "A modern treatment with the operational meanings of both measures."
quiz:
  - q: "Two qubit states have Bloch vectors $\\mathbf r$ and $\\mathbf s$. Their trace distance is"
    options: ["$|\\mathbf r - \\mathbf s|$", "$\\mathbf r\\cdot\\mathbf s$", "$\\frac12|\\mathbf r - \\mathbf s|$", "$1 - \\mathbf r\\cdot\\mathbf s$"]
    answer: 2
    why: "$\\rho - \\sigma = \\frac12(\\mathbf r - \\mathbf s)\\cdot\\boldsymbol\\sigma$ has eigenvalues $\\pm\\frac12|\\mathbf r - \\mathbf s|$, and the trace distance is half the sum of their absolute values."
  - q: "With equal prior probabilities, the best chance of correctly guessing whether you were given $\\rho$ or $\\sigma$ is"
    options: ["$\\frac12\\big(1 + D(\\rho, \\sigma)\\big)$", "$F(\\rho, \\sigma)$", "$1 - D$", "$\\frac12$"]
    answer: 0
    why: "This is the Helstrom bound. It is reached by measuring the projector onto the positive eigenspace of $\\rho - \\sigma$."
  - q: "Can a quantum channel make two states easier to tell apart?"
    options: ["Yes, if it is unitary", "Only for mixed states", "Yes, amplitude damping can", "No: $D(\\Phi(\\rho), \\Phi(\\sigma)) \\leq D(\\rho, \\sigma)$ for every channel"]
    answer: 3
    why: "Any distinguishing measurement after the channel could be done before it, as the channel followed by that measurement. Unitaries keep the distance equal."
  - q: "What is the fidelity of two pure states $|\\psi\\rangle$ and $|\\varphi\\rangle$, in the convention used here?"
    options: ["$\\langle\\psi|\\varphi\\rangle$", "$|\\langle\\psi|\\varphi\\rangle|^2$", "$1 - |\\langle\\psi|\\varphi\\rangle|$", "$\\big\\||\\psi\\rangle - |\\varphi\\rangle\\big\\|$"]
    answer: 1
    why: "The squared overlap. Some texts use its square root, so always check the convention when comparing reported numbers."
  - q: "A prepared pure state has fidelity 0.99 with the intended pure state. What is the largest possible difference in the probability of any measurement outcome?"
    options: ["0.01", "0.005", "About 0.1", "0.99"]
    answer: 2
    why: "For pure states $D = \\sqrt{1 - F} = \\sqrt{0.01} = 0.1$, and $D$ bounds the change in any outcome probability."
---

In 1969 Carl Helstrom published a paper in the first volume of the *Journal of Statistical Physics* that brought a question from radar and communication into quantum mechanics. A receiver gets a signal that is one of two known possibilities and must decide which. Classically the best decision rule was well understood. Helstrom asked what happens when the two possibilities are quantum states that cannot be perfectly distinguished, and found the best measurement and its exact probability of error.
{: .lead-in }

His answer defined what is now called the trace distance. Together with the fidelity, studied by Armin Uhlmann in 1976 and brought into quantum information by Richard Jozsa in 1994, it is how every experiment reports its quality and every theorist bounds an error. This lesson introduces both and the relations between them.

## Trace distance

::: definition Trace distance
The **trace distance** between density matrices $\rho$ and $\sigma$ is
$$D(\rho, \sigma) = \frac12\,\|\rho - \sigma\|_1 = \frac12\sum_i|\lambda_i|,$$
where $\lambda_i$ are the eigenvalues of the Hermitian matrix $\rho - \sigma$.
:::

It is 0 for equal states and 1 for states with orthogonal supports. For qubits, $\rho - \sigma = \frac12(\mathbf r - \mathbf s)\cdot\boldsymbol\sigma$ has eigenvalues $\pm\frac12|\mathbf r - \mathbf s|$, so
$$D(\rho, \sigma) = \tfrac12\,|\mathbf r - \mathbf s| :$$
half the straight-line distance between the Bloch vectors.

::: result Helstrom bound
Given $\rho$ or $\sigma$ with probability $\frac12$ each, the highest possible probability of guessing correctly is
$$P_{\text{success}} = \tfrac12\big(1 + D(\rho, \sigma)\big),$$
reached by measuring the projector $P_+$ onto the eigenvectors of $\rho - \sigma$ with positive eigenvalues, and guessing $\rho$ on that outcome.
:::

Equivalently, $D(\rho, \sigma)$ is the largest possible difference between the probabilities that $\rho$ and $\sigma$ assign to any measurement outcome, or set of outcomes. A computation whose final state is within trace distance $\varepsilon$ of the ideal gives every output probability to within $\varepsilon$, which is why error analyses use $D$.

::: result Contractivity
For every channel $\Phi$, $D\big(\Phi(\rho), \Phi(\sigma)\big) \leq D(\rho, \sigma)$, with equality for unitaries.
:::

The proof is one line: a measurement that distinguishes the outputs, preceded by $\Phi$, is a measurement on the inputs. Noise can only make states harder to tell apart. Errors also add up at most linearly: if each of $L$ gates is within distance $\varepsilon$ of its ideal, as a channel acting on any input, the whole circuit is within $L\varepsilon$.

## Fidelity

::: definition Fidelity
The **fidelity** of $\rho$ and $\sigma$ is
$$F(\rho, \sigma) = \Big(\mathrm{Tr}\sqrt{\sqrt\rho\,\sigma\sqrt\rho}\Big)^2 .$$
For a pure state, $F(|\psi\rangle\langle\psi|, \sigma) = \langle\psi|\sigma|\psi\rangle$, and for two pure states it is $|\langle\psi|\varphi\rangle|^2$.
:::

Some texts call the square root of this quantity the fidelity. This course uses the squared form, which is the one experiments usually report.

The formula looks forbidding, but for the common case, a pure target state $|\psi\rangle$, the fidelity is just the probability that the prepared state passes a test for $|\psi\rangle$. That makes it easy to estimate. For qubits there is a closed form,
$$F(\rho, \sigma) = \tfrac12\Big(1 + \mathbf r\cdot\mathbf s + \sqrt{(1 - |\mathbf r|^2)(1 - |\mathbf s|^2)}\Big).$$

::: result Uhlmann's theorem
$F(\rho, \sigma) = \max|\langle\psi_\rho|\psi_\sigma\rangle|^2$, the maximum over purifications $|\psi_\rho\rangle$ of $\rho$ and $|\psi_\sigma\rangle$ of $\sigma$ on the same larger system.
:::

Uhlmann's theorem shows that the fidelity is symmetric, which the formula hides, and that it also can only increase under channels.

## How they bound each other

::: result Fuchs–van de Graaf inequalities
$$1 - \sqrt{F(\rho, \sigma)} \;\leq\; D(\rho, \sigma) \;\leq\; \sqrt{1 - F(\rho, \sigma)} .$$
For two pure states the upper bound is an equality: $D = \sqrt{1 - F}$.
:::

<figure class="wg-fig">
<div class="wg" data-widget="noise" data-mode="distance"><p class="wg-alt">Interactive comparison of two qubit states in the x–z plane of the Bloch ball. Sliders set the tilt and length of each state's Bloch vector, and a fifth slider applies a depolarizing channel of strength p to both. The sphere shows state 1 in green and state 2 in white, joined by a dashed segment, with the original positions marked when depolarizing is on. Readouts give the trace distance, the best probability of guessing which state was given, the fidelity, and the Fuchs–van de Graaf bounds 1 − √F ≤ D ≤ √(1 − F).</p></div>
<figcaption><b>Try it.</b> With both vectors of length 1, the trace distance always equals √(1 − F), the upper bound. Shorten one vector to 0.5: the fidelity and the distance move apart, and the bounds open up. Raise the depolarizing strength and watch the distance shrink in proportion to the vectors, while the best guessing probability falls towards one half.</figcaption>
</figure>

::: pitfall "A fidelity of 99% means the state is wrong 1% of the time"
For pure states with $F = 0.99$, the trace distance is $\sqrt{0.01} = 0.1$. Some measurement then gives an outcome with probability differing by 0.1 from the ideal: ten times the infidelity. Infidelity, $1 - F$, is roughly the square of the worst-case error for nearly pure states. When comparing an error rate quoted as an infidelity with one quoted as a distance, convert first.
:::

::: lab Where this shows up
Experiments report state fidelities ("a Bell state with fidelity 0.98"), usually estimated by measuring the target state's stabilizers or by tomography. Gate quality is reported as an average gate fidelity, the fidelity between the ideal and actual output averaged over pure inputs, which randomized benchmarking estimates efficiently (Lesson 5.8). Proofs of fault tolerance use a worst-case distance between channels, the diamond norm, because only worst-case errors add up safely through a long computation. The gap between average and worst-case measures, like the gap between $1 - F$ and $D$, is often a square root.
:::

## Summary

- The trace distance $D(\rho, \sigma) = \frac12\|\rho - \sigma\|_1$ is the largest difference in any outcome probability. For qubits it is half the distance between Bloch vectors.
- Helstrom: the best probability of telling $\rho$ from $\sigma$, with equal priors, is $\frac12(1 + D)$.
- No channel increases the trace distance, and errors along a circuit add at most linearly.
- The fidelity $F = (\mathrm{Tr}\sqrt{\sqrt\rho\sigma\sqrt\rho})^2$ is $\langle\psi|\sigma|\psi\rangle$ for a pure target, and by Uhlmann's theorem the best overlap of purifications.
- $1 - \sqrt F \leq D \leq \sqrt{1 - F}$. For pure states $D = \sqrt{1 - F}$, so an infidelity of $10^{-2}$ allows errors of $10^{-1}$ in measured probabilities.

## Exercises

::: exercise 1 · Warm-up
Compute $D$ and $F$ for $|0\rangle$ and $|+\rangle$. Check that $D = \sqrt{1 - F}$.

::: solution
Bloch vectors $(0, 0, 1)$ and $(1, 0, 0)$: $D = \frac12\sqrt2 \approx 0.707$. $F = |\langle0|+\rangle|^2 = \frac12$, and $\sqrt{1 - \frac12} \approx 0.707$.
:::
:::

::: exercise 2 · Warm-up
Compute $D$ and $F$ for $|0\rangle\langle0|$ and $I/2$, and check the Fuchs–van de Graaf inequalities.

::: solution
$D = \frac12|(0,0,1)| = \frac12$. $F = \langle0|\frac I2|0\rangle = \frac12$. Then $1 - \sqrt{0.5} \approx 0.29 \leq 0.5 \leq \sqrt{0.5} \approx 0.71$.
:::
:::

::: exercise 3 · Core
You are given $|0\rangle$ or $|+\rangle$ with equal probability. Find the best probability of guessing correctly, and the measurement that achieves it.

::: solution
$P = \frac12(1 + 0.707) \approx 0.854$. The Bloch vector of $\rho - \sigma$ points along $(0,0,1) - (1,0,0)$, that is along $(-1, 0, 1)/\sqrt2$. Measure along this axis: the outcome $+1$ means "guess $|0\rangle$". The measurement basis lies halfway between the two states' axes, tilted to separate them equally.
:::
:::

::: exercise 4 · Core
Show that $D = \frac12|\mathbf r - \mathbf s|$ for qubits, and use it to show that the depolarizing channel with parameter $p$ multiplies the trace distance between any two states by $1 - p$.

::: solution
$\rho - \sigma = \frac12(\mathbf r - \mathbf s)\cdot\boldsymbol\sigma$, and $(\mathbf v\cdot\boldsymbol\sigma)$ has eigenvalues $\pm|\mathbf v|$, so $\rho - \sigma$ has eigenvalues $\pm\frac12|\mathbf r - \mathbf s|$ and $D = \frac12|\mathbf r - \mathbf s|$. Depolarizing maps $\mathbf r \mapsto (1-p)\mathbf r$ and $\mathbf s \mapsto (1-p)\mathbf s$, so the difference shrinks by $1 - p$.
:::
:::

::: exercise 5 · Core
A circuit of 200 gates has each gate within trace distance $10^{-3}$ of ideal, in the worst case. Bound the error in any output probability. If instead each gate has average infidelity $10^{-3}$ and errors behave like pure-state rotations, what could the worst-case distance per gate be?

::: solution
Errors add at most linearly in trace distance: at most $200 \times 10^{-3} = 0.2$. For pure-state-like errors $D \approx \sqrt{1 - F} = \sqrt{10^{-3}} \approx 0.03$ per gate, which would give a bound of 6, useless. Coherent errors can add up much faster than incoherent ones, which is why average infidelity alone is not enough for worst-case guarantees.
:::
:::

::: exercise 6 · Challenge
Show that for any two-outcome measurement $\{P, I - P\}$, the difference between the probabilities of outcome $P$ under $\rho$ and under $\sigma$ is at most $D(\rho, \sigma)$, and that the bound is reached by $P = P_+$.

::: solution
Write $\rho - \sigma = Q_+ - Q_-$ with $Q_\pm \geq 0$ supported on the positive and negative eigenspaces, and $\mathrm{Tr}\,Q_+ = \mathrm{Tr}\,Q_- = D$ since $\mathrm{Tr}(\rho - \sigma) = 0$. Then $\mathrm{Tr}\,P(\rho - \sigma) = \mathrm{Tr}\,PQ_+ - \mathrm{Tr}\,PQ_- \leq \mathrm{Tr}\,PQ_+ \leq \mathrm{Tr}\,Q_+ = D$, using $0 \leq P \leq I$. For $P = P_+$, $\mathrm{Tr}\,P_+Q_+ = D$ and $\mathrm{Tr}\,P_+Q_- = 0$.
:::
:::

::: exercise 7 · Challenge
Prove that $D = \sqrt{1 - |\langle\psi|\varphi\rangle|^2}$ for pure states.

::: solution
$\rho - \sigma = |\psi\rangle\langle\psi| - |\varphi\rangle\langle\varphi|$ acts within the span of the two vectors, has trace 0 and so eigenvalues $\pm\lambda$. Then $2\lambda^2 = \mathrm{Tr}(\rho - \sigma)^2 = 1 + 1 - 2|\langle\psi|\varphi\rangle|^2$, so $\lambda = \sqrt{1 - |\langle\psi|\varphi\rangle|^2}$, and $D = \frac12(\lambda + \lambda) = \lambda$.
:::
:::
