---
id: E08
title: Decoders and real-time decoding
slug: decoders-and-real-time-decoding
headline: ["The checks only say where chains end.", "Something has to guess the chains, fast."]
dek: "A surface code measures its checks every microsecond or so, and a classical computer has to turn that stream of lit checks into a correction before the next decision depends on it. This lesson describes what a decoder receives, how minimum-weight matching and union-find turn it into a correction, why codes beyond the surface code need other methods such as BP+OSD, and why a decoder that falls behind slows a computation exponentially."
keywords: ["decoder", "minimum-weight perfect matching", "blossom algorithm", "sparse blossom", "PyMatching", "union-find decoder", "BP+OSD", "belief propagation", "neural decoder", "detection events", "detector graph", "real-time decoding", "backlog problem", "sliding window", "decoder latency"]
level: L3
minutes: 60
date: 2026-12-08
before: "Lesson 4.7: error chains in the surface code light checks only at their ends."
prereqs: [E07]
objectives:
  - Describe what a decoder receives across repeated rounds, and why measurement errors make the decoding problem three-dimensional
  - Turn independent error probabilities into edge weights, and decode a small example by minimum-weight matching
  - Describe the union-find decoder and BP+OSD, and the trade each makes between speed and accuracy
  - Explain the backlog problem and why T gates force decoding to keep pace with the machine
posts: [gpu-in-the-loop]
reading:
  - ref: dennis-2002
    where: "The sections on faulty syndrome measurement"
    why: "Repeated noisy measurements, the three-dimensional matching problem, and the threshold it gives."
  - ref: higgott-gidney-2025
    where: "The introduction"
    why: "How minimum-weight matching was made fast enough to keep up with superconducting hardware."
  - ref: delfosse-nickerson-2021
    where: "The abstract and the description of the algorithm"
    why: "The union-find decoder, in almost-linear time, and the threshold it gives up for its speed."
  - ref: roffe-2020
    where: "The introduction and the description of BP+OSD"
    why: "Belief propagation with ordered statistics, the decoder used for most codes that are not surface codes."
  - ref: terhal-2015
    where: "The section on decoding"
    why: "The backlog argument: why a decoder slower than the machine slows the computation exponentially."
  - ref: brown-2026
    where: "The decoding sections"
    why: "BP+OSD on GPUs deciding mid-circuit corrections during a logical Toffoli gate."
quiz:
  - q: "In an experiment with repeated rounds of check measurements, what is a detection event?"
    options: ["A check that reads $-1$", "A data qubit with an error", "A check whose outcome differs from its outcome in the previous round", "A measure qubit that failed"]
    answer: 2
    why: "Decoders work with changes. A data error flips its checks from one round onward, giving detection events in one round; a measurement error flips one outcome once, giving detection events in two consecutive rounds."
  - q: "Why are edge weights set to $\\log\\frac{1-p}{p}$ for an error of probability $p$?"
    options: ["So that the set of edges with the smallest total weight is the most likely set of independent errors", "To make all weights equal", "To keep weights positive for every $p$", "Because matching needs integer weights"]
    answer: 0
    why: "The probability of a set of independent errors is a product. Taking logarithms turns the product into a sum, and maximizing the probability becomes minimizing the total weight."
  - q: "What does the union-find decoder give up compared with minimum-weight matching?"
    options: ["It cannot handle boundaries", "It needs quantum hardware", "A little accuracy: its threshold on the toric code with perfect checks is about 9.9%, against about 10.3% for matching", "It works only for distance 3"]
    answer: 2
    why: "Union-find grows clusters instead of searching for the best pairing. It runs in almost-linear time and loses a small amount of threshold."
  - q: "Why do qLDPC codes such as the gross code need decoders other than matching?"
    options: ["A single error can light more than two checks, so the errors do not form a graph of pairs", "Their checks are not stabilizers", "They have no logical operators", "Their syndromes are not binary"]
    answer: 0
    why: "Matching needs each error to light at most two checks. In qLDPC codes an error can light three or more, which calls for methods such as belief propagation with ordered statistics."
  - q: "A decoder processes syndrome rounds more slowly than the machine produces them. What happens to a computation with many T gates?"
    options: ["Nothing, since decoding can always be done at the end", "The logical error rate rises but the speed is unchanged", "The waiting time before each T gate grows by a constant factor each time, so the run time grows exponentially with the number of sequential T gates", "The machine stops producing syndromes"]
    answer: 2
    why: "Each T gate needs a decoded result before the next step. While the machine waits, it keeps producing rounds that the decoder must also process, and the backlog grows geometrically."
---

In 1965 the mathematician Jack Edmonds published a paper with a botanical title, "Paths, trees, and flowers". It solved a problem that sounds like a party game: given a network of points with links between some of them, pair up as many points as possible along the links. The trouble came from odd cycles of links, which Edmonds called blossoms. His method shrank each blossom to a single point, solved the smaller problem and opened the blossom up again, and it finished in a number of steps bounded by a polynomial in the size of the network. In the same paper he argued that this kind of bound was the right meaning of a good algorithm. Later that year he extended the method to links with costs, finding the pairing of smallest total cost.
{: .lead-in }

Thirty-six years later, in October 2001, Eric Dennis, Alexei Kitaev, Andrew Landahl and John Preskill posted "Topological quantum memory". Lesson 4.7 ended with a decoder that has to join the lit checks of a surface code by chains. Dennis and his co-authors observed that choosing the likeliest chains is exactly Edmonds' problem, with lit checks as the points and the lengths of chains as the costs. Minimum-weight matching has been the standard surface-code decoder ever since.

This lesson is about the classical computer that sits beside a quantum one: what it is given, what it must return, and how fast.

## What a decoder receives

In a memory experiment the checks are measured over and over, in rounds. A single round cannot be trusted, because the measure qubits fail too. So decoders compare each round with the one before.

::: definition Detection event
A **detection event**, or **detector**, fires when a check's outcome differs from its outcome in the previous round. In the first round a check is compared with the value it must have in the prepared state, and in the last round with the value computed from the final measurement of the data qubits.
:::

Each kind of fault leaves its own pattern.

- An X error on a data qubit between two rounds flips its neighbouring Z checks from that round onward. The change appears once, as detection events on two neighbouring checks in the same round: a **space-like** pair.
- A wrong outcome on one measurement flips that check in one round only. It changes going in and changes back going out: detection events on the same check in two consecutive rounds, a **time-like** pair.
- A fault partway through a check circuit can give a pair that is diagonal in space and time.

Stack the rounds and the detection events sit in a three-dimensional lattice, two dimensions of checks and one of time. Each likely fault produces a pair of events, or a single event next to a boundary of the patch. Draw a node for each detector and an edge for each fault, and the decoder's task becomes the one of Lesson 4.7 in one more dimension: join the fired detectors by chains of edges.

::: definition Decoder
A **decoder** takes the detection events of an experiment and returns a correction, or equivalently a prediction of whether each logical observable was flipped. It succeeds if the true errors and its correction together act trivially on the encoded information.
:::

Decoding is a guess. Many error patterns produce the same detection events, and the decoder cannot tell them apart. What it can aim for is the guess most likely to be right.

## Minimum-weight matching

Give each edge a weight from the probability $p$ of its fault:

$$
w = \log\frac{1-p}{p}.
$$

If faults are independent, a set of faults $F$ has probability proportional to $\prod_{e \in F} \frac{p_e}{1 - p_e}$, and its logarithm is minus the sum of the weights. So the set of edges with the smallest total weight that explains the detection events is the single most likely set of faults. Rare faults get heavy edges, and common faults light ones.

::: result Matching decoder
Build a graph on the fired detectors, with an edge between each pair weighted by the lightest path joining them, and an edge from each detector to the nearest boundary. A minimum-weight perfect matching of this graph, found by Edmonds' blossom algorithm, pairs every detector with another or with a boundary. The paths of the matched pairs form the correction.
:::

Matching needs each fault to fire at most two detectors, so that the faults are the edges of a graph. In the surface code that holds for X and Z errors separately, and the two kinds are decoded on two separate graphs. A Y error fires detectors on both, a correlation that plain matching ignores and that improved versions add back.

Matching was long thought to be too slow for hardware, since general implementations grow steeply with the number of detectors. In 2023 Oscar Higgott and Craig Gidney described **sparse blossom**, which works directly on the detector graph and grows regions around detectors only as far as needed. Their paper reports that, at 0.1% circuit noise, it decodes a round of a surface code in under a microsecond on one processor core, up to distance 17. The open-source PyMatching library uses it.

<figure class="wg-fig">
<div class="wg" data-widget="surface" data-mode="decode" data-d="5"><p class="wg-alt">Interactive surface code with a choice of decoder. Errors are placed by clicking data qubits or drawn at random; the decoder then shows its pairing of lit checks, or the clusters it grew, and the correction it chose, and reports whether the encoded qubit survived.</p></div>
<figcaption><b>Try it.</b> Decode the starting pattern with Matching, then with Union-find, and compare the dashed pairings with the grown clusters. Then set p to 6% and press <i>Random errors</i> and <i>Decode</i> a dozen times; repeat at 12%. Note how often the decoder fails at each rate, and how often the two decoders disagree. Checks here are perfect: this is the two-dimensional problem, one round only.</figcaption>
</figure>

## Union-find: faster, slightly worse

In 2017 Nicolas Delfosse and Naomi Nickerson proposed a decoder that avoids searching for an optimal pairing.

::: result Union-find decoder
Start with a cluster around each fired detector. Grow every cluster with an odd number of detectors by half an edge in all directions. When two clusters touch, merge them, keeping track of the merged sets with the union-find data structure that gives the method its name. Stop growing a cluster once it holds an even number of detectors or touches a boundary. Then, inside each cluster, choose any correction that explains its detectors, using a spanning tree of the cluster.
:::

The running time is almost linear in the number of detectors, $O(n\,\alpha(n))$, where $\alpha$ is the inverse Ackermann function, which is below 5 for any $n$ that fits in a computer. The price is accuracy. Delfosse and Nickerson report a threshold of 9.9% for the toric code with perfect checks, where matching gives about 10.3%, and 2.6% with faulty measurements, where matching gives about 2.9%. Lesson 4.9 explains what those thresholds mean.

::: pitfall "The decoder finds the error that happened"
It finds an explanation of the detection events. Many error patterns fit, and the decoder succeeds whenever its explanation differs from the truth by a product of checks. In the widget, the green rings rarely sit exactly on the errors, and the encoded qubit is still safe.
:::

## Beyond matching

Minimum weight is not quite the right target either. Errors that differ by a stabilizer act the same way on the code, so what matters is the total probability of each class of equivalent errors, and a class with many members of equal weight can outweigh a class with one lighter member. Decoders that weigh whole classes, by tensor networks for instance, gain a little accuracy and cost a lot of time.

The codes of Lesson 4.13 break the graph structure. In a qLDPC code one error can light three or more checks, so the faults form a hypergraph, and matching no longer applies.

- **Belief propagation** passes messages between checks and qubits, refining each qubit's chance of being in error. It is fast and parallel, but on quantum codes it often fails to settle, because degenerate errors give it equally good answers to choose between.
- **Ordered statistics decoding** finishes the job: it ranks the qubits by the probabilities belief propagation computed, and solves the check equations exactly on the most suspicious ones. Pavel Panteleev and Gleb Kalachev introduced the combination for quantum codes in 2019, and in 2020 Joschka Roffe and colleagues showed it works across a wide range of codes. **BP+OSD** and its variants are the usual choice for qLDPC codes today.
- **Neural decoders** learn from samples. In 2024 Google DeepMind and Google Quantum AI reported AlphaQubit, a transformer-based network that decoded data from distance-3 and distance-5 surface codes on the Sycamore processor more accurately than the other decoders they compared. It was not run in real time.

## Real-time decoding

For a memory experiment, decoding can wait. The detection events are stored and decoded afterwards, and since corrections are Pauli operators, they never need to be applied: a Pauli frame records them, as Lesson 4.6 described.

A computation cannot wait like this. Lesson 1.11 made a T gate by consuming a magic state, measuring, and applying an S correction only if the measurement gave 1. On encoded qubits, that measurement is a logical measurement, and its value is known only after the decoder has processed every round up to it. The next gate depends on the answer. So at each T gate the machine stops and waits for the decoder.

Two speeds matter. **Throughput** is how many rounds per second the decoder can process, and **latency** is the delay between the last round arriving and the answer leaving. Throughput must at least match the machine.

::: result The backlog problem
Let the machine produce syndrome rounds at rate $r_\text{gen}$ and the decoder process them at rate $r_\text{proc}$, with $f = r_\text{gen}/r_\text{proc} > 1$. At each T gate the machine must wait for the decoder to clear its backlog, and while it waits it produces more rounds for the decoder to clear. The waiting time grows by a factor of about $f$ at every T gate, so a computation with $k$ sequential T gates takes time that grows like $f^k$.
:::

Barbara Terhal set out this argument in her 2015 review. Decoding in **sliding windows** keeps the work bounded: the decoder handles a block of recent rounds, commits to the corrections in the older part of the block, and moves on. Several windows can be decoded in parallel, which lets slow decoders keep up with fast machines at the cost of more hardware.

::: pitfall "Decoding speed only matters for superconducting qubits"
It matters wherever a computation contains T gates, which is every useful one. Machines differ in the time they allow. A superconducting surface code produces a round about every microsecond; trapped ions are much slower, which gives their decoders milliseconds instead.
:::

::: lab Where this shows up
In the experiment published in *Nature* in 2025, Google ran a real-time decoder beside its distance-5 surface code for up to a million cycles of 1.1 microseconds each. The average latency was 63 microseconds, and the logical qubit stayed below threshold.

In a preprint posted in October 2025, IBM researchers reported decoding the memory circuits of the gross code on FPGAs, with a variant of belief propagation completing each cycle in under a microsecond for circuit error rates below $3 \times 10^{-3}$.

The [GPU-in-the-loop](/posts/gpu-in-the-loop/) experiment ran BP+OSD on Grace Hopper GPUs during a logical Toffoli gate on Quantinuum's Helios. Over 61,428 decoding calls the median time was 1.17 milliseconds, against about 40 milliseconds for one layer of operations on the machine, so the corrections were ready long before they were needed.
:::

## Summary

- Decoders work from detection events, changes in check outcomes between rounds. Data errors give space-like pairs, measurement errors time-like pairs, and the problem is three-dimensional.
- With edge weights $\log\frac{1-p}{p}$, the lightest explanation is the most likely set of independent faults. Minimum-weight matching finds it with Edmonds' blossom algorithm; sparse blossom does so in under a microsecond per round at distance 17 and 0.1% noise.
- Union-find grows and merges clusters in almost-linear time and gives up a little threshold: 9.9% against about 10.3% on the toric code with perfect checks.
- When one error lights more than two checks, as in qLDPC codes, decoders use belief propagation with ordered statistics. Neural decoders can be more accurate but are not yet fast enough for real time.
- T gates need decoded results before the next step. A decoder slower than the machine creates a backlog that slows the computation exponentially in the number of sequential T gates.

## Exercises

::: exercise 1 · Warm-up
A repetition code has seven qubits and checks $Z_1Z_2, Z_2Z_3, \ldots, Z_6Z_7$. Checks $Z_2Z_3$ and $Z_5Z_6$ read $-1$ and the rest $+1$. Give the two lightest error patterns consistent with this, and say which one minimum-weight matching chooses.

::: solution
The lit checks can be joined to each other: errors on qubits 3, 4 and 5, weight 3. Or each can be joined to the nearer end: errors on qubits 1 and 2 for the first and on qubits 6 and 7 for the second, weight 4. Matching chooses the weight-3 pattern. The two patterns differ by $X$ on all seven qubits, the logical operator, so choosing wrongly flips the encoded bit.
:::
:::

::: exercise 2 · Warm-up
A repetition code is measured for five rounds. Check $Z_1Z_2$ reads $+1, +1, -1, +1, +1$. Checks $Z_3Z_4$ and $Z_4Z_5$ both read $+1, +1, -1, -1, -1$. Find the detection events, and give the most likely fault behind each pair.

::: solution
$Z_1Z_2$ changes between rounds 2 and 3 and back between rounds 3 and 4: detection events in rounds 3 and 4 on the same check, a time-like pair, most likely one wrong measurement in round 3. $Z_3Z_4$ and $Z_4Z_5$ each change once, in round 3, and stay changed: two detection events in round 3 on neighbouring checks, a space-like pair, most likely an X error on qubit 4, which the two checks share, between rounds 2 and 3.
:::
:::

::: exercise 3 · Core
All data errors have probability $p = 0.01$ and all measurement errors $q = 0.001$. Compute the edge weights. Two detection events on the same check in consecutive rounds could be explained by one measurement error, or by two data errors on either side of the check. Which does the decoder prefer?

::: solution
Data edges: $\log(0.99/0.01) \approx 4.60$. Measurement edges: $\log(0.999/0.001) \approx 6.91$. One measurement error costs 6.91; two data errors cost 9.19. The decoder prefers the measurement error. If $q$ were 0.02, the measurement edge would weigh $\log 49 \approx 3.89$ and the choice would be even clearer; the weights let the decoder trust each kind of fault as much as the hardware deserves.
:::
:::

::: exercise 4 · Core
Explain why the most likely single error pattern need not belong to the most likely class of equivalent errors. Give an example in terms of counts: one class contains one pattern of weight 3, another contains six patterns of weight 4. For which values of $p$ is the second class more likely?

::: solution
Errors that differ by a stabilizer have the same effect, so the probability that matters is the sum over a class. With independent errors of probability $p$ on $n$ qubits, a weight-$w$ pattern has probability $p^w(1-p)^{n-w}$. The first class has $p^3(1-p)^{n-3}$, the second $6p^4(1-p)^{n-4}$. The second is larger when $6p/(1-p) > 1$, that is when $p > 1/7 \approx 0.14$. At low noise the lightest error usually decides, which is why minimum-weight decoding works so well there.
:::
:::

::: exercise 5 · Core
In the union-find decoder, two fired detectors are 4 edges apart and far from any boundary, and every other detector is far away. How many growth steps of half an edge pass before their clusters merge? What happens to the merged cluster afterwards?

::: solution
Each cluster grows half an edge per step, so the gap closes by one edge per step and the clusters meet after 4 steps. The merged cluster holds two detectors, an even number, so it stops growing. The decoder then picks a correction inside it that joins the two detectors, here a path of 4 edges.
:::
:::

::: exercise 6 · Challenge
A machine produces rounds at rate $r_\text{gen}$, and a decoder processes them at rate $r_\text{proc} = r_\text{gen}/f$ with $f > 1$. Between T gates the computation runs for a time $t_0$. Let $B_k$ be the number of rounds not yet decoded when the $k$-th T gate is reached. Show that $B_{k+1} = f B_k + (r_\text{gen} - r_\text{proc}) t_0$, and conclude that the wait grows like $f^k$. Start from $B_1 = (r_\text{gen} - r_\text{proc})\, t_0$, the backlog left by the first segment, and take $f = 1.2$: at which T gate does the wait first exceed a thousand times the wait at the first one?

::: solution
At the $k$-th gate the machine waits $D_k = B_k / r_\text{proc}$ while the decoder clears the backlog. During the wait and the next segment it produces $r_\text{gen}(D_k + t_0)$ new rounds, while the decoder, once clear, processes $r_\text{proc}\, t_0$ of them. So $B_{k+1} = r_\text{gen} B_k / r_\text{proc} + (r_\text{gen} - r_\text{proc}) t_0 = f B_k + (r_\text{gen} - r_\text{proc}) t_0$. Unrolling from $B_1$ gives $B_k = B_1 (f^k - 1)/(f - 1)$, which grows like $f^k$, and so does $D_k = B_k / r_\text{proc}$. With $f = 1.2$, $D_k / D_1 = (1.2^k - 1)/0.2$ exceeds 1000 when $1.2^k > 201$. Since $1.2^{29} \approx 198$ and $1.2^{30} \approx 237$, that happens at the 30th T gate. Useful algorithms have millions of them.
:::
:::

::: exercise 7 · Challenge
Suppose a computation has $10^8$ T gates, of which a tenth must be done one after another, and each waits for a decoder latency of 63 microseconds. Estimate the total waiting time. What does this suggest about the value of reducing latency, apart from keeping up?

::: solution
$10^7 \times 63 \times 10^{-6}\ \text{s} = 630\ \text{s}$, about ten and a half minutes of waiting, on top of the computation itself. Keeping up with the machine prevents the exponential backlog, but latency still adds a fixed delay at each sequential T gate, and with millions of them it adds up. Shorter latency, or arranging the computation so that corrections can be applied later, directly shortens the run.
:::
:::
