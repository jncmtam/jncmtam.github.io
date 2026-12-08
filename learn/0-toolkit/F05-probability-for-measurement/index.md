---
id: F05
title: Probability for measurement
slug: probability-for-measurement
headline: ["A signal of 0.2 percent.", "Thirty million samples to see it."]
dek: "In 2019 Google's team predicted that its largest test circuits would run with a fidelity of about 0.2 percent, and set out to confirm it from nothing but measured bit strings. For the largest circuits they could still check, that took 30 million samples. Every number a quantum computer reports is an estimate of this kind. This lesson is the reference for the probability behind them: distributions, averages, error bars, how many shots to take, and how to correct for faulty readout."
keywords: ["probability", "union bound", "independence", "fidelity", "Bayes", "conditional probability", "marginal", "expectation value", "variance", "standard error", "binomial", "central limit theorem", "confidence interval", "rule of three", "Hoeffding", "shots", "majority vote", "total variation distance", "readout error", "confusion matrix", "cross-entropy benchmarking", "sigma"]
level: L0
minutes: 45
date: 2026-12-08
before: "School algebra. Lesson 1.1 for the Born rule; the section on expectation values uses Lesson 0.3."
prereqs: []
objectives:
  - Turn measured bit strings into probabilities, marginals, conditional probabilities and correlations
  - Compute expectation values and variances, including $\langle Z\rangle$ and $\langle Z \otimes Z\rangle$ from counts
  - Attach a standard error and a confidence interval to an estimate, and explain the $1/\sqrt N$ rule
  - Decide how many shots an estimate needs, with the normal approximation or with Hoeffding's bound
  - Use repetition and majority voting to boost success probability, and correct averages for readout errors
posts: []
reading:
  - ref: blitzstein-hwang
    where: "Chapters 1 to 4, 7 and 10, Probability, conditional probability, random variables, expectation, joint distributions, inequalities and limit theorems"
    why: "Harvard's Stat 110 textbook, free online. Every result in this lesson with full proofs and many worked problems."
  - ref: nielsen-chuang
    where: "Appendix 1, Notes on basic probability theory; Section 2.2.5, Projective measurements"
    why: "The probability the standard text assumes, and the link between observables and averages of measurement results."
  - ref: arute-2019
    where: "Sections on cross-entropy benchmarking and fidelity estimation"
    why: "The experiment in this lesson's opening, where a tiny average had to be estimated from tens of millions of samples."
  - ref: dewolf-notes
    where: "Appendix B, Some other useful math and CS"
    why: "A few pages of the inequalities and probability facts that analyses of quantum algorithms use again and again."
quiz:
  - q: "You run a circuit 400 times and see 0 in 100 of them. What is the standard error of the estimate $\\hat p = 0.25$?"
    options: ["0.0005", "0.0217", "0.0433", "0.25"]
    answer: 1
    why: "$\\sqrt{\\hat p(1 - \\hat p)/N} = \\sqrt{0.25 \\times 0.75 / 400} = \\sqrt{0.000469} \\approx 0.0217$. A 95% interval is about $0.25 \\pm 0.04$."
  - q: "You want to halve the error bar on an estimated probability. How many more shots do you need?"
    options: ["Twice as many", "Four times as many", "Ten times as many", "One more shot per qubit"]
    answer: 1
    why: "The standard error falls as $1/\\sqrt N$. Halving it needs $N$ to grow by a factor $2^2 = 4$; a tenfold improvement needs a hundredfold more shots."
  - q: "Two qubits give 00 and 11, each in half the shots, and never 01 or 10. Which statement is true?"
    options: ["The qubits' results are independent", "$\\langle Z \\otimes Z\\rangle = 1$", "$\\langle Z\\rangle = 1$ for each qubit", "$P(00) = P(0)P(0)$"]
    answer: 1
    why: "The two results always agree, so the product of the $\\pm 1$ values is always $+1$ and $\\langle Z\\otimes Z\\rangle = 1$. Each qubit alone averages to 0, and $P(00) = \\frac12 \\ne \\frac14$, so they are not independent."
  - q: "A run of 1,000 shots shows no errors at all. With 95% confidence, the true error rate is below about"
    options: ["0", "0.1%", "0.3%", "5%"]
    answer: 2
    why: "The rule of three: when nothing happens in $N$ independent trials, the 95% upper bound on the rate is about $3/N$, here 0.3%. Zero observed errors never proves a zero error rate."
  - q: "An algorithm gives the right answer with probability 2/3 on each run, and you can't check answers. What do you do to be right with probability 0.999?"
    options: ["Run it once and trust it", "Run it many times and take the majority answer", "Average the answers", "Run it until two runs agree"]
    answer: 1
    why: "By Hoeffding's bound the majority of $k$ runs is wrong with probability at most $e^{-k/18}$, which falls below 0.001 at $k \\approx 125$. This is why a success probability of 2/3, as in the definition of BQP, is as good as any probability above $\\frac12$."
---

In October 2019 Google's quantum team published the result of an experiment on its 53-qubit Sycamore processor. It ran random circuits and measured all 53 qubits at the end of each run, and its processor took about 200 seconds to sample one circuit a million times. The point was to show that the samples came from the right distribution. That distribution is spread over $2^{53}$, about $10^{16}$, possible bit strings, so in a million samples almost no string turns up twice. No one could check it by counting how often each string appears.
{: .lead-in }

The team estimated one number instead, a fidelity that measures how often the circuit ran without error. From the error rates of the individual gates they predicted about 0.2% for the largest circuits. Their paper notes that the statistical uncertainty on this estimate falls as $1/\sqrt{N}$ for $N$ samples, so the signal should be resolvable with a few million of them. For simplified versions of the largest circuits, whose ideal output could still be computed, they collected 30 million samples and measured $(2.24 \pm 0.21) \times 10^{-3}$: about 0.22%, with an error bar ten times smaller than the value.

Every result a quantum computer gives is a set of samples, and every number reported from one is an estimate with an error bar. This lesson collects the probability you need to read such numbers and produce your own: what a distribution is, how to get averages and correlations out of bit strings, why error bars shrink as $1/\sqrt{N}$, how many shots to take, and how to correct for readout that lies.

## Outcomes, events and probabilities

A measurement of $n$ qubits returns one bit string $x$ out of $2^n$. The set of possible outcomes is the **sample space**; a **probability distribution** gives each outcome a number $p(x) \ge 0$ with $\sum_x p(x) = 1$. For a quantum circuit the Born rule supplies the distribution: $p(x) = |\langle x|\psi\rangle|^2$, as in [Lesson 0.2](/learn/vectors-and-dirac-notation/).

An **event** is a set of outcomes, such as "the first qubit reads 1" or "the string has even parity". Its probability is the sum over the outcomes it contains. A few rules follow at once:

- **Complement**: $P(\text{not } E) = 1 - P(E)$.
- **Either of two events**: $P(E \cup F) = P(E) + P(F) - P(E \cap F)$.
- **Union bound**: $P(E_1 \cup E_2 \cup \dots) \le P(E_1) + P(E_2) + \dots$, whether or not the events overlap.

The union bound is the workhorse of error analysis. If each of $G$ gates fails with probability at most $\varepsilon$, the chance that any of them fails is at most $G\varepsilon$, without knowing anything about how the failures are related.

## Independence and the product of fidelities

Two events are **independent** when $P(E \cap F) = P(E)\,P(F)$: knowing one happened tells you nothing about the other. If gate failures are independent, the probability that none of $G$ gates fails is the product of their success probabilities:

$$ P(\text{no failure}) = \prod_g (1 - \varepsilon_g) \approx e^{-\sum_g\varepsilon_g}. $$

The approximation uses $1 - \varepsilon \approx e^{-\varepsilon}$ for small $\varepsilon$. A thousand gates that each fail one time in a thousand leave $0.999^{1000} \approx e^{-1} \approx 0.37$: a circuit is far more fragile than any of its parts.

This is exactly how Google predicted its 0.2%. The largest circuits had 1,113 one-qubit gates, 430 two-qubit gates and 53 measurements, and the team modelled the circuit's fidelity as the product of the error-free probabilities of all of them. The 430 two-qubit gates alone, at the average error of 0.62% the team measured with all pairs running together, give $(1 - 0.0062)^{430} \approx 0.07$ (our arithmetic); the one-qubit gates and the readouts brought the product down to the predicted 0.2%.

## Joint, marginal and conditional probabilities

Measure two qubits and you get a **joint distribution** $p(a, b)$ over the four pairs. From it:

- The **marginal** distribution of one qubit sums over the other: $p(a) = \sum_b p(a, b)$. This is how software reports a single qubit's statistics from full bit strings.
- The **conditional** probability of $b$ given $a$ is $p(b \mid a) = \frac{p(a, b)}{p(a)}$: restrict to the shots where the first qubit read $a$, and renormalise.
- The two qubits are **independent** if $p(a, b) = p(a)\,p(b)$ for all $a, b$, equivalently if $p(b \mid a)$ does not depend on $a$.

A product state measured in the standard basis gives independent results. An entangled state can give correlated ones. The Bell state $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ gives $p(00) = p(11) = \frac12$: each marginal is a fair coin, yet $p(1 \mid 1) = 1$.

::: result Bayes' rule
$$ p(a \mid b) = \frac{p(b \mid a)\,p(a)}{p(b)}, \qquad p(b) = \sum_{a'} p(b \mid a')\,p(a'). $$

It turns "how likely is this reading, given the true state" into "how likely is this true state, given the reading".
:::

::: example Trusting a rare alarm
A qubit is checked for an error that happens in 10% of runs. The readout catches a real error 97% of the time and raises a false alarm in 1% of good runs (illustrative numbers). The readout says "error". How likely is it that there was one?

$$ p(\text{error} \mid \text{alarm}) = \frac{0.97 \times 0.10}{0.97 \times 0.10 + 0.01 \times 0.90} = \frac{0.097}{0.106} \approx 0.92. $$

About one alarm in twelve is false. If the error happened in 1% of runs instead, half the alarms would be false. The rarer the event, the more a small false-alarm rate matters, which is why decoders in error correction, Lesson 4.8, weigh every reading by how likely each kind of fault is.
:::

## Random variables, averages and spread

A **random variable** attaches a number to each outcome: the value of a bit, the parity of a string, the energy assigned to a measurement result. Its **expectation**, or mean, is the probability-weighted average,

$$ \mathbb{E}[X] = \sum_x X(x)\,p(x), $$

and its **variance** measures the spread around the mean:

$$ \operatorname{Var}X = \mathbb{E}\left[(X - \mu)^2\right] = \mathbb{E}[X^2] - \mu^2, \qquad \sigma = \sqrt{\operatorname{Var}X}, $$

where $\mu = \mathbb{E}[X]$ and $\sigma$ is the **standard deviation**. Two rules carry most calculations:

- **Expectation is linear**, always: $\mathbb{E}[aX + bY] = a\,\mathbb{E}[X] + b\,\mathbb{E}[Y]$, even if $X$ and $Y$ are dependent.
- **Variances add for independent variables**: $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y$. For dependent ones, a covariance term appears.

Two random variables matter more than any others here.

| Variable | Values | Mean | Variance |
|---|---|---|---|
| A bit, $B$ | 1 with probability $p$, else 0 | $p$ | $p(1 - p)$ |
| A Pauli result, $Z$ | $+1$ for 0, $-1$ for 1 | $\langle Z\rangle = P(0) - P(1)$ | $1 - \langle Z\rangle^2$ |

The second row is where quantum expectation values meet ordinary averages. [Lesson 0.3](/learn/matrices-and-operators/) defined $\langle A\rangle = \langle\psi|A|\psi\rangle = \sum_i\lambda_i\,p_i$ for an observable with eigenvalues $\lambda_i$: it is the mean of the random variable "the eigenvalue you measured". For a product of Paulis on several qubits, the value is $\pm 1$ according to the parity of the bits involved:

$$ \langle Z \otimes Z\rangle = P(\text{even parity}) - P(\text{odd parity}) = \mathbb{E}\left[(-1)^{b_1 \oplus b_2}\right]. $$

Variational algorithms (Lesson 2.9) estimate energies as sums of many such Pauli averages, and error-correcting codes (Lesson 4.4) check parities of exactly this kind.

## Averages of many shots: the 1/√N rule

Repeat a measurement $N$ times and average the results. Let $X_1, \dots, X_N$ be independent copies of $X$ with mean $\mu$ and variance $\sigma^2$, and $\bar X = \frac{1}{N}\sum_k X_k$. By linearity $\mathbb{E}[\bar X] = \mu$: the average is right on average. Its variance, because variances of independent variables add,

$$ \operatorname{Var}\bar X = \frac{1}{N^2}\sum_k\operatorname{Var}X_k = \frac{\sigma^2}{N}, \qquad \text{so the spread of } \bar X \text{ is } \frac{\sigma}{\sqrt N}. $$

::: result Standard error
The **standard error** of an average of $N$ independent shots is $\sigma/\sqrt N$. For the two common cases:

$$ \text{probability } \hat p: \ \sqrt{\frac{p(1 - p)}{N}}, \qquad \text{Pauli average } \widehat{\langle Z\rangle}: \ \sqrt{\frac{1 - \langle Z\rangle^2}{N}}. $$

In practice the unknown $p$ is replaced by the estimate $\hat p$. Four times the shots halve the error; a hundred times the shots divide it by ten.
:::

This is the $1/\sqrt{N}$ in Google's paper. A fidelity of 0.002 with an uncertainty of roughly $1/\sqrt N$ needs $N$ in the millions before the error bar is clearly smaller than the value. Thirty million samples gave an uncertainty near $1/\sqrt{3 \times 10^7} \approx 0.0002$.

The number of 1s in $N$ shots, $K = \sum_k B_k$, follows the **binomial distribution**

$$ P(K = k) = \binom{N}{k}p^k(1 - p)^{N - k}, \qquad \mathbb{E}[K] = Np, \qquad \operatorname{Var}K = Np(1 - p), $$

where $\binom{N}{k} = \frac{N!}{k!(N - k)!}$ counts the ways to choose which $k$ shots gave 1. The sampler in [Lesson 1.1](/learn/the-qubit/) draws exactly this distribution.

## The bell curve and confidence intervals

Add up many independent random variables and the total is very nearly a **normal distribution**, the bell curve, whatever the individual variables look like. This is the **central limit theorem**, and it is why averages of shots behave so predictably. For a normal distribution with standard deviation $\sigma$, about 68% of values fall within $1\sigma$ of the mean, 95% within $1.96\sigma$, and 99.7% within $3\sigma$.

::: result 95% confidence interval
For an estimate with standard error $\mathrm{SE}$, the interval

$$ \hat p \pm 1.96\,\mathrm{SE} $$

is a 95% confidence interval: the procedure that builds it captures the true value in about 95% of experiments. A $5\sigma$ claim, common in physics, corresponds to roughly a one-in-3.5-million chance of a fluctuation that large in one direction.
:::

<figure class="wg-fig">
<div class="wg" data-widget="intervals"><p class="wg-alt">Interactive confidence intervals. A slider sets the true probability p of measuring 0, and buttons choose the number of shots per experiment, 10, 100, 1000 or 10000. Each press of Run 50 experiments draws 50 horizontal error bars, each the 95 percent interval from one simulated experiment, against a vertical line at the true p. Intervals that miss the true value are highlighted, and a counter reports how many of all intervals so far contained it, which settles near 95 percent. A histogram of the estimates narrows as the number of shots grows.</p></div>
<figcaption><b>Try it.</b> Run 50 experiments at 100 shots: about two or three intervals should miss. Switch to 10,000 shots: the bars shrink tenfold, and the same fraction still misses. Then set p close to 0 with 10 shots and watch the simple interval fail more often than it should.</figcaption>
</figure>

The normal approximation fails for small $N$, or when $p$ is near 0 or 1: with 10 shots and $p = 0.02$, the usual formula often gives an interval of zero width. Better intervals exist for those cases (the Wilson interval is a standard choice), and one shortcut is worth remembering.

::: result Rule of three
If an event never happens in $N$ independent trials, a 95% upper bound on its probability is about $3/N$.
:::

It comes from asking which $p$ makes "no events in $N$ trials" a 5% occurrence: $(1 - p)^N = 0.05$ gives $p \approx \frac{-\ln 0.05}{N} \approx \frac{3}{N}$. A thousand error-free shots bound the error rate below 0.3%, and no number of error-free shots proves it is zero.

## How many shots: Hoeffding's bound

The normal approximation tells you the typical error. Sometimes you need a guarantee instead, for any distribution and any $N$. Hoeffding's inequality gives one for variables confined to an interval $[a, b]$:

$$ P\left(\left|\bar X - \mu\right| \ge \varepsilon\right) \le 2\exp\left(-\frac{2N\varepsilon^2}{(b - a)^2}\right). $$

Set the right side to a failure probability $\delta$ and solve for $N$.

::: result Shots for a guaranteed accuracy
To estimate a probability within $\pm\varepsilon$ with confidence $1 - \delta$, it suffices to take

$$ N \ge \frac{\ln(2/\delta)}{2\varepsilon^2}. $$

For a Pauli average with values $\pm 1$, the range is 2 and $N \ge \frac{2\ln(2/\delta)}{\varepsilon^2}$.
:::

For $\varepsilon = 0.01$ and $\delta = 0.05$ this gives 18,445 shots, against the 9,604 that the normal approximation suggests in the worst case ([Lesson 1.1](/learn/the-qubit/), exercise 7). The bound is cautious, but it holds without assumptions, and the dependence it shows is the important part: $N$ grows as $1/\varepsilon^2$ and only as $\ln(1/\delta)$. Asking for ten times the accuracy costs a hundredfold; asking for a thousand times the confidence costs only a few times more. To estimate $M$ quantities at once, give each a failure probability $\delta/M$, and the union bound covers them all at a cost of $\ln M$.

## Repeating to be sure

Many quantum algorithms succeed with some probability $p$ per run. When an answer can be checked, as a claimed factor of a number can be checked by dividing, repetition is straightforward.

- The chance of at least one success in $k$ runs is $1 - (1 - p)^k \ge 1 - e^{-pk}$.
- The number of runs until the first success has a **geometric distribution**, with mean $1/p$.

When an answer cannot be checked, run the algorithm $k$ times and take the most common answer. If each run is right with probability $p > \frac12$, Hoeffding's bound applied to the fraction of right answers gives

$$ P(\text{majority wrong}) \le \exp\left(-2k\left(p - \tfrac12\right)^2\right). $$

With $p = \frac23$ this is $e^{-k/18}$: about 125 runs bring the failure chance below one in a thousand. This is why complexity theory can define efficient quantum computation, the class BQP of Lesson 6.1, with a success probability of $\frac23$: any fixed probability above $\frac12$ can be boosted as close to 1 as you like at modest cost.

## Comparing distributions

To say how far a machine's output is from the ideal, compare the two distributions. The **total variation distance**

$$ d_{TV}(p, q) = \frac12\sum_x\left|p(x) - q(x)\right| $$

is the largest difference, over all events, between the probability $p$ gives an event and the probability $q$ gives it. It is 0 for identical distributions and 1 for distributions with no outcome in common. Lesson 3.5 extends it to quantum states as the trace distance, with the same meaning: the best possible advantage in telling the two apart from one sample.

## Readout that lies: the confusion matrix

Real detectors make mistakes. Write $e_0 = P(\text{read } 1 \mid \text{true } 0)$ and $e_1 = P(\text{read } 0 \mid \text{true } 1)$. The measured distribution is the true one passed through a **confusion matrix**:

$$ \begin{pmatrix}p^{\text{meas}}_0\\ p^{\text{meas}}_1\end{pmatrix} = \begin{pmatrix}1 - e_0 & e_1\\ e_0 & 1 - e_1\end{pmatrix}\begin{pmatrix}p_0\\ p_1\end{pmatrix}. $$

For the Pauli average this works out to

$$ \langle Z\rangle_{\text{meas}} = (1 - e_0 - e_1)\,\langle Z\rangle + (e_1 - e_0), $$

a shrink towards zero plus a shift. If $e_0$ and $e_1$ are known from calibration runs (prepare $\ket{0}$ many times, then $\ket{1}$), the formula can be inverted to recover $\langle Z\rangle$. This is the simplest form of **readout error mitigation**, Lesson 8.3. The price is a larger error bar: dividing by $1 - e_0 - e_1$ magnifies the statistical noise along with the signal.

::: pitfall "Zero errors in my run means zero error rate"
By the rule of three, $N$ clean shots only bound the rate below about $3/N$. Ten clean shots say almost nothing.
:::

::: pitfall Adding error bars
Errors of independent estimates add in quadrature: the standard error of $A + B$ is $\sqrt{\mathrm{SE}_A^2 + \mathrm{SE}_B^2}$, smaller than $\mathrm{SE}_A + \mathrm{SE}_B$. Adding them directly overstates the uncertainty; ignoring correlated errors understates it.
:::

::: pitfall Treating drift as noise
The $1/\sqrt N$ rule assumes every shot comes from the same distribution. Real qubits drift as their calibration ages, and shots taken an hour apart may not be identical. If the estimate keeps moving as you add shots, the spread is not statistical, and more shots will not shrink it.
:::

::: pitfall "The expectation value is a result you can get"
$\langle Z\rangle = 0.3$ never appears on a single shot, which always gives $+1$ or $-1$. An expectation value is a property of the distribution, reachable only through many shots.
:::

::: lab What a fidelity of 0.002 means
The Google paper did not stop at the estimate. Its quoted value was $(2.24 \pm 0.21) \times 10^{-3}$ for simplified versions of its largest circuits, and the authors concluded with $5\sigma$ confidence that the average fidelity of running these circuits was above 0.1%. Read it with this lesson's tools: the error bar is the $1/\sqrt N$ of 30 million samples; $2.24 - 5 \times 0.21 \approx 1.2$, comfortably above 1; and the predicted 0.2% came from multiplying hundreds of gate fidelities, which only works if errors on different gates are close to independent. That last assumption was itself one of the experiment's findings. Whether classical computers could produce samples of the same quality turned out to be a separate question, taken up in Lesson 6.3.
:::

## Summary

- A measurement gives one sample from a distribution $p(x)$; an event's probability is the sum of its outcomes'.
- Union bound: the chance any of several things fails is at most the sum of their chances. Independent successes multiply.
- Marginals sum out a variable, conditionals restrict and renormalise, and Bayes' rule reverses a conditional.
- Expectation is linear; variances of independent variables add. A bit has variance $p(1 - p)$; a $\pm 1$ Pauli result has variance $1 - \langle Z\rangle^2$.
- The average of $N$ shots has standard error $\sigma/\sqrt N$. A 95% interval is the estimate $\pm 1.96$ standard errors.
- Hoeffding: $N \ge \ln(2/\delta)/(2\varepsilon^2)$ shots guarantee accuracy $\varepsilon$ with confidence $1 - \delta$ for a probability.
- Majority voting turns any success probability above $\frac12$ into one as close to 1 as needed.
- Readout errors act as a confusion matrix; known rates can be inverted, at the cost of larger error bars.

## Quick reference

| Concept | Formula |
|---|---|
| Born distribution | $p(x) = \vert\langle x\vert\psi\rangle\vert^2$ |
| Union bound | $P(\cup_iE_i) \le \sum_iP(E_i)$ |
| Independent successes | $\prod_g(1 - \varepsilon_g) \approx e^{-\sum\varepsilon_g}$ |
| Marginal, conditional | $p(a) = \sum_bp(a, b)$, $\ p(b\mid a) = p(a, b)/p(a)$ |
| Bayes | $p(a\mid b) = p(b\mid a)p(a)/p(b)$ |
| Mean, variance | $\mathbb{E}X = \sum xp(x)$, $\ \operatorname{Var}X = \mathbb{E}X^2 - (\mathbb{E}X)^2$ |
| Pauli average | $\langle Z\rangle = P(0) - P(1)$, $\ \langle Z\otimes Z\rangle = P(\text{even}) - P(\text{odd})$ |
| Standard error | $\sqrt{p(1-p)/N}$; $\ \sqrt{(1 - \langle Z\rangle^2)/N}$ |
| Binomial | $P(k) = \binom{N}{k}p^k(1-p)^{N-k}$, mean $Np$, variance $Np(1-p)$ |
| 95% interval | $\hat p \pm 1.96\,\mathrm{SE}$ |
| Rule of three | no events in $N$ trials: rate $< 3/N$ at 95% |
| Hoeffding shots | $N \ge \ln(2/\delta)/(2\varepsilon^2)$ for a probability |
| Repetition | $P(\ge 1 \text{ success in } k) = 1 - (1-p)^k$; mean runs $1/p$ |
| Majority vote | $P(\text{wrong}) \le e^{-2k(p - 1/2)^2}$ |
| Total variation | $d_{TV} = \frac12\sum_x\vert p(x) - q(x)\vert$ |
| Readout | $\langle Z\rangle_{\text{meas}} = (1 - e_0 - e_1)\langle Z\rangle + (e_1 - e_0)$ |

## Exercises

::: exercise 1 · Warm-up
A two-qubit circuit is run 1,000 times, giving 00 in 480 shots, 01 in 20, 10 in 30 and 11 in 470. Estimate $P(\text{first qubit} = 0)$, $P(\text{second} = 0 \mid \text{first} = 0)$, $\langle Z\otimes Z\rangle$ and $\langle Z\rangle$ of each qubit.

::: solution
$P(\text{first} = 0) = \frac{480 + 20}{1000} = 0.50$. $P(\text{second} = 0 \mid \text{first} = 0) = \frac{480}{500} = 0.96$. $\langle Z\otimes Z\rangle = \frac{480 + 470 - 20 - 30}{1000} = 0.90$. $\langle Z_1\rangle = \frac{500 - 500}{1000} = 0$ and $\langle Z_2\rangle = \frac{510 - 490}{1000} = 0.02$. Each qubit alone looks like a fair coin, while their parity is strongly fixed: a noisy Bell state.
:::
:::

::: exercise 2 · Warm-up
You estimate $\hat p = 0.9$ from 400 shots. Give the standard error and a 95% interval. How many shots would make the interval $\pm 0.01$?

::: solution
$\mathrm{SE} = \sqrt{0.9 \times 0.1/400} = 0.015$, so the interval is $0.9 \pm 0.029$. For $1.96\sqrt{0.09/N} \le 0.01$ you need $N \ge 0.09 \times 196^2 \approx 3{,}458$.
:::
:::

::: exercise 3 · Core
In 1,000 shots a qubit reads 0 in 620 of them. Estimate $\langle Z\rangle$ and its standard error.

::: solution
$\widehat{\langle Z\rangle} = \frac{620 - 380}{1000} = 0.24$. The standard error is $\sqrt{(1 - 0.24^2)/1000} = \sqrt{0.000942} \approx 0.031$. Equivalently, $\langle Z\rangle = 2\hat p - 1$, whose error is twice that of $\hat p$: $2\sqrt{0.62 \times 0.38/1000} \approx 0.031$.
:::
:::

::: exercise 4 · Core
A circuit has 200 two-qubit gates with error 0.5% each and 400 one-qubit gates with error 0.05% each. Assuming independent errors, estimate the probability that it runs with no error. Compare with the union bound.

::: solution
$0.995^{200} \times 0.9995^{400} \approx e^{-1.0025} \times e^{-0.2001} \approx 0.367 \times 0.819 \approx 0.30$. The union bound says the chance of at least one error is at most $200 \times 0.005 + 400 \times 0.0005 = 1.2$, which is true and useless here. The union bound helps when the sum is small; the product is the better estimate when errors are independent.
:::
:::

::: exercise 5 · Core
A test of 2,000 shots shows no readout errors. What can you say about the error rate? How many clean shots would you need to claim a rate below $10^{-4}$ at 95% confidence?

::: solution
By the rule of three, the rate is below $3/2000 = 0.15\%$ with 95% confidence. To reach $10^{-4}$ you would need about $3/10^{-4} = 30{,}000$ clean shots.
:::
:::

::: exercise 6 · Core
Use Hoeffding's bound to find how many shots guarantee a probability estimate within $\pm 0.005$ with confidence 99%. How many for a $\pm 1$ Pauli average with the same accuracy and confidence?

::: solution
$N \ge \frac{\ln(2/0.01)}{2 \times 0.005^2} = \frac{5.298}{5 \times 10^{-5}} \approx 105{,}966$. For a Pauli average the range is 2, so $N \ge \frac{2\ln 200}{0.005^2} \approx 423{,}865$, four times as many, since an error of 0.005 in $\langle Z\rangle$ is an error of 0.0025 in the underlying probability.
:::
:::

::: exercise 7 · Challenge
An algorithm finds the right answer with probability 0.3 per run, and answers can be checked. How many runs guarantee success with probability at least 99%? What is the expected number of runs to the first success?

::: solution
Need $1 - 0.7^k \ge 0.99$, so $k \ge \frac{\ln 0.01}{\ln 0.7} \approx 12.9$: 13 runs. The expected number of runs to the first success is $1/0.3 \approx 3.3$. Most of the 13 are insurance against bad luck.
:::
:::

::: exercise 8 · Challenge
Calibration gives $e_0 = 0.02$ and $e_1 = 0.05$. An experiment measures $\langle Z\rangle_{\text{meas}} = 0.80$ from 10,000 shots. Estimate the true $\langle Z\rangle$ and its standard error.

::: solution
Invert the readout formula: $\langle Z\rangle = \frac{0.80 - (0.05 - 0.02)}{1 - 0.02 - 0.05} = \frac{0.77}{0.93} \approx 0.828$. The raw standard error is $\sqrt{(1 - 0.64)/10{,}000} = 0.006$, and dividing by 0.93 enlarges it to about 0.0065 (ignoring the uncertainty in $e_0$ and $e_1$ themselves, which adds more). Mitigation removes the bias and pays for it in variance.
:::
:::
