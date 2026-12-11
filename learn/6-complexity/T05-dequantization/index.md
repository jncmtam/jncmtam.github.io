---
id: T05
title: Dequantization
slug: dequantization
headline: ["Give a classical computer the same access to the data", "and some quantum speed-ups vanish."]
dek: "Many quantum machine learning algorithms promised exponential speed-ups, assuming the data sit in a structure that loads quantum states quickly. The same structure lets a classical computer sample from the data. This lesson builds the classical toolkit of length-squared sampling, shows how it matches quantum algorithms on low-rank problems, and marks where dequantization stops."
keywords: ["dequantization", "quantum-inspired algorithms", "length-squared sampling", "sample and query access", "QRAM", "binary tree data structure", "low-rank approximation", "Frieze–Kannan–Vempala", "recommendation systems", "rejection sampling", "singular value transformation", "stable rank", "quantum machine learning", "principal component analysis"]
level: L3
minutes: 40
date: 2026-12-11
before: "Lesson 6.1 for complexity classes and Lesson 2.10 for quantum linear algebra and its input assumptions."
prereqs: [T01, A10]
objectives:
  - Define sample-and-query access and show that the data structure behind QRAM-based algorithms provides it classically
  - Estimate inner products and sample from linear combinations using length-squared sampling, with costs independent of the dimension
  - Explain how low-rank approximation by row sampling dequantizes recommendation systems and singular value transformation on low-rank matrices
  - Identify the conditions under which a quantum linear-algebra speed-up survives
posts: []
reading:
  - ref: tang-2019
    where: "Sections 1 and 2"
    why: "The paper that started dequantization, with a clear account of the input model."
  - ref: chia-2022
    where: "The introduction and the overview of results"
    why: "The general framework, which dequantizes singular value transformation on low-rank inputs."
  - ref: tang-2021
    where: "The whole letter"
    why: "A short demonstration that a famous exponential speed-up came from its input assumptions."
  - ref: arrazola-2020
    where: "The introduction and the conclusions"
    why: "What quantum-inspired algorithms do in practice, and when they fail."
quiz:
  - q: "What does sample-and-query access to a vector v provide?"
    options: ["The full vector in constant time", "A quantum state |v⟩", "The ability to read v_i for any i, and to sample i with probability |v_i|²/‖v‖², plus the norm ‖v‖", "Only the norm of v"]
    answer: 2
    why: "This is the classical counterpart of preparing the state |v⟩ and measuring it in the computational basis."
  - q: "Why does the binary-tree data structure used by quantum recommendation systems matter for dequantization?"
    options: ["The same tree gives a classical computer length-squared samples in logarithmic time", "It speeds up the quantum algorithm only", "It stores quantum states", "It removes the need for a low-rank assumption"]
    answer: 0
    why: "Walking down the tree, choosing a child with probability proportional to its stored squared norm, samples an entry in O(log N) steps."
  - q: "The standard error of the sampled estimate of ⟨u, v⟩ after s samples is about ‖u‖‖v‖/√s. How does it depend on the dimension N?"
    options: ["It grows like √N", "It grows like log N", "It shrinks like 1/N", "It does not depend on N"]
    answer: 3
    why: "The variance is ‖u‖²‖v‖² − ⟨u, v⟩², which involves only norms."
  - q: "For which kind of problem is no dequantization expected?"
    options: ["Low-rank recommendation systems", "Inverting sparse, well-conditioned, high-rank matrices given by local rules", "Low-rank linear regression", "Principal component analysis of low-rank data"]
    answer: 1
    why: "That problem is BQP-complete, so dequantizing it would put BQP inside BPP."
  - q: "What did Arrazola and colleagues find when they implemented quantum-inspired algorithms?"
    options: ["They outperformed all classical methods", "They never worked", "They performed well only for low rank, low condition number and very large dimension", "They were slower than the theoretical bounds"]
    answer: 2
    why: "Performance was better than the worst-case bounds suggested, but degraded as rank and condition number grew."
---

In 2016 Iordanis Kerenidis and Anupam Prakash posted a quantum algorithm for recommendation systems: given a matrix of users' ratings of products, recommend products to a user. Their algorithm ran in time polylogarithmic in the matrix dimensions, while every classical algorithm then known that reconstructed the matrix took time polynomial in them. It was widely seen as one of the strongest candidates for an exponential speed-up in machine learning.
{: .lead-in }

In July 2018 Ewin Tang posted a classical algorithm for the same problem with the same polylogarithmic dependence on the dimensions. The key was to give the classical algorithm the same access to the data that the quantum one assumed. Within months the technique had been applied to low-rank linear systems, regression and principal component analysis, and by 2019 it had a general framework. The word for the process is **dequantization**.

## Comparing like with like

A quantum linear-algebra algorithm needs its input as quantum states. Kerenidis and Prakash stored each row of the matrix $A$ in a **binary tree**: the leaves hold the squared entries $|A_{ij}|^2$ (with their signs), and each internal node holds the sum of its children. With a quantum RAM that can query this tree in superposition, the state $|A_i\rangle \propto \sum_j A_{ij}|j\rangle$ can be prepared in time polylogarithmic in the dimension.

The same tree, read classically, gives something useful: start at the root and walk down, choosing each child with probability proportional to its stored value. After $\log_2 N$ steps the walk ends at entry $j$ with probability $|A_{ij}|^2/\|A_i\|^2$, which is exactly the distribution obtained by measuring $|A_i\rangle$.

::: definition Sample-and-query access
A classical algorithm has **sample-and-query access** to a vector $v \in \mathbb{C}^N$ if it can (1) query any entry $v_i$, (2) draw an index $i$ with probability $|v_i|^2/\|v\|^2$, and (3) read the norm $\|v\|$, each in time polylogarithmic in $N$. For a matrix, it has this access to every row and to the vector of row norms.
:::

A quantum algorithm that assumes efficient state preparation from such a structure should therefore be compared with a classical algorithm that has sample-and-query access. The question becomes: what can be computed from samples alone?

## Estimating with samples

The basic tool is an unbiased estimator. To estimate $\langle u, v\rangle$, draw $i$ with probability $u_i^2/\|u\|^2$ and output $Z = \|u\|^2 v_i/u_i$. Then
$$\mathbb{E}[Z] = \sum_i \frac{u_i^2}{\|u\|^2}\cdot\frac{\|u\|^2 v_i}{u_i} = \langle u, v\rangle,$$
$$\text{Var}[Z] = \|u\|^2\|v\|^2 - \langle u, v\rangle^2 .$$
Neither involves $N$. Averaging $s$ samples gives error about $\|u\|\|v\|/\sqrt s$, and taking the median of a few such averages makes failures exponentially rare (Exercise 3).

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="sample"><p class="wg-alt">Interactive inner-product estimator. Two unit vectors u and v of dimension N, with inner product exactly one half, have entries of very different sizes. Sliders set N, from 100 to one million on a logarithmic scale, and the number of samples s, from 10 to 10,000. A chart shows the running estimate of the inner product against the number of samples on a logarithmic axis, with the true value 0.5 as a dashed line and a shaded band of one standard deviation that narrows like one over the square root of s. Readouts give the current estimate and the expected error. A button draws fresh samples.</p></div>
<figcaption><b>Try it.</b> With 1,000 samples the estimate is typically within 0.03 of the true 0.5, whatever the dimension. Raise N to one million: reading both vectors would take a million steps, but the band does not move. Draw fresh samples to see how much a single run wanders.</figcaption>
</figure>

A second tool samples from vectors that are never written down. If $w = \sum_{j=1}^{k} c_j v_j$ and each $v_j$ has sample-and-query access, **rejection sampling** draws $i$ with probability $|w_i|^2/\|w\|^2$: propose an index from one of the $v_j$, then accept it with a probability computed from $k$ queries. The expected number of proposals depends on how much the $v_j$ cancel, not on $N$ (Exercise 6).

## Low-rank approximation from rows

The third tool is older than quantum machine learning. In 1998 Alan Frieze, Ravi Kannan and Santosh Vempala showed how to find a low-rank approximation of a huge matrix by **length-squared sampling**: pick a few rows with probability proportional to their squared norms, rescale them, sample columns of the result the same way, and compute the singular value decomposition of the small matrix that remains. Its top singular vectors, lifted back, approximate those of $A$ with error a small multiple of the Frobenius norm $\|A\|_F$. The number of samples depends on the rank $k$, the accuracy and the ratio $\|A\|_F/\sigma_k$, not on the dimensions.

::: result Dequantized recommendation systems
Given sample-and-query access to an $m \times n$ preference matrix with a good rank-$k$ approximation, a classical algorithm can sample a recommendation from the low-rank approximation of a user's row in time polynomial in $k$ and the accuracy parameters and polylogarithmic in $mn$. (Tang, 2018)
:::

The classical algorithm is polynomially slower than the quantum one, with large exponents, but the exponential gap is gone. The quantum algorithm still uses fewer resources; its advantage is now polynomial.

Nai-Hui Chia, András Gilyén, Tongyang Li, Han-Hsuan Lin, Tang and Chunhao Wang extended the approach to the **quantum singular value transformation** (Lesson 2.10), the framework that unifies most quantum linear-algebra algorithms. For matrices with small Frobenius norm relative to the singular values of interest, every such transformation has a classical counterpart whose running time is independent of the dimension. In 2021 Tang applied the same model to quantum principal component analysis and showed that its exponential speed-up came from its state-preparation assumptions.

::: pitfall "Dequantization shows that quantum machine learning gives no advantage"
It shows something narrower. When the input is a classical, low-rank dataset loaded through a sampling data structure and the output is a sample or an estimate, the exponential speed-up disappears. Polynomial speed-ups can remain, and they may be large. Problems with high-rank sparse matrices, data produced by quantum processes, or outputs that are single expectation values are outside the reach of these classical techniques.
:::

## Where the boundary lies

Dequantization needs three things together: classical data in a structure that supports length-squared sampling, a matrix that is close to low-rank (small $\|A\|_F$ compared with the singular values used), and an output that is a sample or a few numbers rather than a full vector.

When the matrix is sparse and high-rank, such as a discretised differential operator, $\|A\|_F^2$ grows with the dimension and the classical bounds become polynomial in $N$. Quantum algorithms for that case, given sparse access rather than sampling access, solve a BQP-complete problem (Lesson 2.10), so a classical algorithm matching them would put BQP inside BPP. Quantum simulation and Shor's algorithm do not use classical data at all.

Practice matters too. Juan Miguel Arrazola and colleagues implemented quantum-inspired algorithms in 2020 and found that they performed better than their worst-case bounds, but only when the rank and condition number were low and the dimension very large, while many practical datasets are sparse and high-rank.

::: lab Where this shows up
Dequantization is now a standard test for proposed quantum machine learning algorithms. Papers claiming an exponential advantage on classical data are expected to explain why sample-and-query access does not give a classical algorithm of similar cost. The same sampling techniques have also become useful classical tools in their own right, for randomised numerical linear algebra on matrices too large to read. The resource estimates of Lesson 2.12 and the practical lessons of Part 8 apply the same discipline: state the input model, then compare with the best classical method under that model.
:::

## Summary

- Quantum linear-algebra algorithms on classical data assume a data structure that loads states quickly. The same structure gives a classical computer length-squared samples in logarithmic time.
- With sample-and-query access, inner products can be estimated with error about $\|u\|\|v\|/\sqrt s$, independent of the dimension, and linear combinations can be sampled by rejection.
- Length-squared row sampling finds low-rank approximations, which dequantizes recommendation systems, low-rank regression, principal component analysis and singular value transformation on low-rank inputs.
- The quantum advantage that remains in these settings is polynomial.
- Speed-ups survive for sparse high-rank problems, quantum data and other settings outside the sampling model.

## Exercises

::: exercise 1 · Warm-up
A vector $v$ of length 8 is stored in a binary tree whose leaves hold $v_i^2$ and whose internal nodes hold sums. Describe how to draw $i$ with probability $v_i^2/\|v\|^2$, and how many node reads it takes. How much work does changing one entry cost?

::: solution
Start at the root, which holds $\|v\|^2$. At each node, read the two children and go left with probability (left value)/(node value). After 3 steps you reach leaf $i$ with probability $\prod$ of the ratios, which telescopes to $v_i^2/\|v\|^2$. It reads 2 children at each of 3 levels, $O(\log N)$ in general. Changing $v_i$ updates the leaf and its $\log_2 N$ ancestors.
:::
:::

::: exercise 2 · Warm-up
Show that the estimator $Z = \|u\|^2 v_i/u_i$ has variance $\|u\|^2\|v\|^2 - \langle u, v\rangle^2$. What is the variance when $v = u$?

::: solution
$\mathbb{E}[Z^2] = \sum_i \frac{u_i^2}{\|u\|^2}\cdot\frac{\|u\|^4 v_i^2}{u_i^2} = \|u\|^2\|v\|^2$. Subtracting $\mathbb{E}[Z]^2 = \langle u, v\rangle^2$ gives the result. When $v = u$, every sample returns $\|u\|^2$ exactly, so the variance is 0.
:::
:::

::: exercise 3 · Core
To estimate $\langle u, v\rangle$ with error $\varepsilon\|u\|\|v\|$ and failure probability $\delta$, split the samples into $g$ groups of $s$ each, average each group, and take the median of the averages. Choose $s$ and $g$.

::: solution
By Chebyshev's inequality, a group average with $s = 4/\varepsilon^2$ samples misses by more than $\varepsilon\|u\|\|v\|$ with probability at most $\frac14$. The median fails only if at least half the groups fail; by the Chernoff bound that has probability $e^{-cg}$ for a constant $c$, so $g = O(\log(1/\delta))$ groups suffice. The total is $O(\varepsilon^{-2}\log(1/\delta))$ samples, still independent of $N$.
:::
:::

::: exercise 4 · Core
Suppose the data arrive as a plain list of $N$ numbers in memory, with no tree. How long does each side take to get started? What does this say about claims of exponential speed-up for machine learning on classical data?

::: solution
The quantum algorithm must load the data into a QRAM or prepare the state some other way, which takes at least about $N$ operations (Lesson 2.10). The classical algorithm builds the tree in $O(N)$ time. Both start with a linear cost, after which the quantum algorithm runs in polylog time, and in the low-rank case so does the classical one. An exponential speed-up on classical data therefore needs either data that are already in such a structure, which then helps both, or a problem outside the low-rank sampling setting.
:::
:::

::: exercise 5 · Core
For the $N \times N$ identity matrix, compute $\|A\|_F^2$ and the ratio $\|A\|_F^2/\sigma_{\max}^2$, called the stable rank. Why do dequantized algorithms, whose cost grows with $\|A\|_F/\sigma$, fail to be efficient here?

::: solution
$\|I\|_F^2 = N$ and $\sigma_{\max} = 1$, so the stable rank is $N$. A cost polynomial in $\|A\|_F/\sigma = \sqrt N$ is polynomial in the dimension. Length-squared sampling of rows of the identity picks rows uniformly, and a few samples say almost nothing about the whole matrix. Quantum algorithms with sparse access do not depend on $\|A\|_F$, which is why high-rank sparse problems resist dequantization.
:::
:::

::: exercise 6 · Challenge
Let $w = \sum_{j=1}^k c_j v_j$, with sample-and-query access to each $v_j$. Propose $i$ by first choosing $j$ with probability $|c_j|^2\|v_j\|^2/S$, where $S = \sum_j |c_j|^2\|v_j\|^2$, then $i$ from $v_j$'s length-squared distribution. Accept with probability $|w_i|^2 / (k \sum_j |c_j v_{j,i}|^2)$. Show that an accepted $i$ has distribution $|w_i|^2/\|w\|^2$, and that the expected number of proposals is $kS/\|w\|^2$.

::: solution
The proposal probability of $i$ is $\sum_j \frac{|c_j|^2\|v_j\|^2}{S}\cdot\frac{|v_{j,i}|^2}{\|v_j\|^2} = \frac{\sum_j |c_j v_{j,i}|^2}{S}$. The acceptance probability is at most 1 by the Cauchy–Schwarz inequality, $|w_i|^2 \leq k\sum_j |c_jv_{j,i}|^2$. So $i$ is proposed and accepted with probability $\frac{|w_i|^2}{kS}$, proportional to $|w_i|^2$, as required. Summing over $i$, one proposal is accepted with probability $\|w\|^2/(kS)$, so the expected number of proposals is $kS/\|w\|^2$. Each proposal costs $O(k)$ queries. Nothing depends on $N$; the cost grows when the $v_j$ cancel, so that $\|w\|^2 \ll S$.
:::
:::

::: exercise 7 · Challenge
A paper proposes a quantum algorithm that loads a dataset of $N$ points from QRAM, prepares a state proportional to its top principal component, and claims an exponential speed-up. List the questions you would ask, using this lesson and Lesson 2.10, to test whether the claim survives.

::: solution
How is the data loaded, and does the classical comparison get the same sampling structure? Is the data matrix close to low-rank, and how does the cost depend on $\|A\|_F$ and on the gap between the top singular values? What is the output: a quantum state that must be measured many times, a sample, or a single number? How many repetitions does extracting the answer take? Does an existing dequantized algorithm, such as those of Tang or Chia and colleagues, already solve the same task with polylogarithmic dependence on $N$? What are the polynomial exponents on both sides, and at what $N$ does the quantum algorithm actually win? If the answers are "a sampling structure, low-rank, a sample", the exponential speed-up is unlikely to survive.
:::
:::
