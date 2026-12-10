---
id: A08
title: Hamiltonian simulation
slug: hamiltonian-simulation
headline: ["Nature evolves by e to the minus iHt.", "A quantum computer can copy it, a slice at a time."]
dek: "Feynman's reason for wanting a quantum computer was to simulate quantum physics, which costs a classical computer exponentially. In 1996 Seth Lloyd showed how: split the Hamiltonian into simple pieces and alternate short evolutions under each, a product formula that converges to the real evolution as the slices get thinner. This lesson builds product formulas from gates, works out their error and cost from commutators, compares them with the newer methods that reach optimal scaling, and looks at what simulation gives you once you have it: dynamics directly, and energies through phase estimation."
keywords: ["Hamiltonian simulation", "time evolution", "product formula", "Trotter", "Lie-Trotter", "Suzuki", "Trotter error", "commutator", "Ising model", "Pauli rotation", "qubitization", "block encoding", "linear combination of unitaries", "no fast-forwarding", "digital quantum simulation"]
level: L2
minutes: 60
date: 2026-12-10
before: "Lesson 2.4 for phase estimation, Lesson 0.3 for Hermitian matrices and the exponential of a matrix, and Lesson 1.10 for building gates from a universal set."
prereqs: [A04, F03]
objectives:
  - State the Hamiltonian simulation problem and explain why local Hamiltonians are the natural input
  - Build the evolution under a Pauli term from CNOTs and one rotation, and assemble first- and second-order product formulas
  - Bound the error of a product formula by commutators, and work out how the number of steps scales with time and precision
  - Compare product formulas with qubitization and explain the no-fast-forwarding limit
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 4.7, Simulation of quantum systems"
    why: "The Trotter formula, the circuit for a Pauli term and the original argument for efficient simulation."
  - ref: lloyd-1996
    where: "The whole paper, which is short"
    why: "The proof that local Hamiltonians can be simulated efficiently, which made Feynman's proposal an algorithm."
  - ref: childs-2021
    where: "Sections 1 and 2"
    why: "The modern theory of Trotter error, with bounds in terms of commutators that are tight in practice."
  - ref: low-chuang-2019
    where: "Section 1"
    why: "Qubitization, the method that reaches the optimal scaling and underlies most chemistry resource estimates."
  - ref: feynman-1982
    where: "Sections 1 to 4"
    why: "The talk that asked whether a quantum system can simulate quantum physics efficiently."
quiz:
  - q: "Why can a classical computer not simply store the state of 100 interacting spins and evolve it?"
    options: ["The Hamiltonian is unknown", "The state has $2^{100}$ amplitudes", "Spins cannot be simulated", "The evolution is not unitary"]
    answer: 1
    why: "A general state of $n$ spins needs $2^n$ complex numbers. Special states, such as weakly entangled ones, can be stored compactly, which is why classical methods work in many cases."
  - q: "Which circuit implements $e^{-i\\theta Z\\otimes Z}$?"
    options: ["A SWAP", "Two Hadamards", "CNOT, then $R_z(2\\theta)$ on the target, then CNOT", "$R_x(\\theta)$ on both qubits"]
    answer: 2
    why: "The first CNOT writes the parity of the two qubits into the target, the rotation applies a phase that depends on that parity, and the second CNOT restores the target."
  - q: "A first-order product formula with $r$ steps has error about $\\frac{t^2}{2r}\\|[A,B]\\|$. How many steps are needed for error $\\varepsilon$?"
    options: ["About $t^2\\|[A,B]\\|/(2\\varepsilon)$", "About $t/\\varepsilon$", "About $\\log(1/\\varepsilon)$", "About $\\sqrt{t/\\varepsilon}$"]
    answer: 0
    why: "Set $\\frac{t^2}{2r}\\|[A,B]\\| = \\varepsilon$ and solve for $r$. Second-order formulas need only about $t^{3/2}/\\varepsilon^{1/2}$ steps."
  - q: "When is a product formula exact for any step size?"
    options: ["When $t < 1$", "When the terms are Pauli operators", "Never", "When all terms commute"]
    answer: 3
    why: "If $AB = BA$ then $e^{-i(A+B)t} = e^{-iAt}e^{-iBt}$ exactly. The error comes entirely from the commutators."
  - q: "What does the no-fast-forwarding theorem say?"
    options: ["Simulation is impossible", "In general, simulating evolution for time $t$ needs a number of steps at least proportional to $t$", "Simulation time is independent of $t$", "Only Trotter formulas work"]
    answer: 1
    why: "Berry, Ahokas, Cleve and Sanders showed that sublinear scaling in $t$ is impossible for general sparse Hamiltonians. Qubitization reaches the linear bound."
---

In May 1981 Richard Feynman gave a talk at a conference on the physics of computation, held at MIT's conference centre at Endicott House. Published the next year as *Simulating physics with computers*, it asked whether a classical computer could simulate quantum physics efficiently, and answered that it could not, because the description of a quantum state grows exponentially with the number of particles. He then proposed building computers out of quantum systems, and conjectured that such a machine could simulate any local quantum system.
{: .lead-in }

Fifteen years later, Seth Lloyd at MIT proved the conjecture in a short paper in *Science*, *Universal quantum simulators*. The method was old: alternate short evolutions under each piece of the Hamiltonian, a formula going back to Sophus Lie and Hale Trotter. What was new was the count. For Hamiltonians made of local interactions, the number of gates grows only polynomially with the number of particles, the time and the precision.

Simulating quantum systems is the application most researchers expect to come first and matter most, because the problems are natural for the hardware and the classical alternatives are often genuinely exponential. Phase estimation (Lesson 2.4) turns simulation into energies; this lesson is about the simulation itself.

## The problem

A closed quantum system evolves by the Schrödinger equation, and over time $t$ its state changes by the unitary $U(t) = e^{-iHt}$, where $H$ is the Hamiltonian (in units with $\hbar = 1$).

::: definition Hamiltonian simulation
Given a Hamiltonian $H$ on $n$ qubits, a time $t$ and a precision $\varepsilon$, build a circuit $V$ with $\|V - e^{-iHt}\| \leq \varepsilon$.
:::

For a general $H$, a $2^n \times 2^n$ Hermitian matrix, this needs exponentially many gates; most unitaries do (Lesson 1.10). Physical Hamiltonians are special. They are sums of **local** terms, each acting on a few particles:
$$H = \sum_{j=1}^{L} H_j,$$
with $L$ growing polynomially in $n$. A chain of spins with nearest-neighbour couplings has $L$ of order $n$; a molecule with $N$ orbitals has of order $N^4$ terms.

A running example is the transverse-field Ising chain,
$$H = -J\sum_i Z_iZ_{i+1} - h\sum_i X_i,$$
in which neighbouring spins prefer to align along $z$ and a field along $x$ flips them. The two sums do not commute, and the competition between them is what makes the model interesting.

## Evolving under one term

Each term can be written as a sum of Pauli strings, products of $I$, $X$, $Y$ and $Z$ on different qubits. The evolution under one string $P$ is a rotation:
$$e^{-i\theta P} = \cos\theta\,I - i\sin\theta\,P.$$

For $P = Z\otimes Z$ the circuit is a CNOT, $R_z(2\theta)$ on the target and another CNOT. The first CNOT puts the parity of the two qubits into the target, where $Z$ reads it, and the second undoes it. For longer strings of $Z$ a ladder of CNOTs collects the parity of all the qubits involved. For $X$ or $Y$ factors, change basis first with $H$ or $S^\dagger H$ and change back afterwards.

So $e^{-i\theta P}$ for a string on $k$ qubits costs about $2(k-1)$ CNOTs and one rotation. If all the terms commuted, $e^{-iHt}$ would be the product of these, and the job would be done.

## Product formulas

They do not commute, but over a short time $\delta$ they nearly do. Expanding the exponentials,
$$e^{-iA\delta}e^{-iB\delta} = e^{-i(A+B)\delta} + O(\delta^2\,\|[A,B]\|),$$
where $[A,B] = AB - BA$. Divide the time into $r$ steps of length $\delta = t/r$ and repeat:

::: definition First-order product formula
$$e^{-i(A+B)t} \approx \Big(e^{-iA t/r}\,e^{-iBt/r}\Big)^r.$$
For $L$ terms, apply each $e^{-iH_jt/r}$ in turn within each step. This is the Lie–Trotter formula, and one step is called a Trotter step.
:::

Each step makes an error of order $(t/r)^2\|[A,B]\|$, and the $r$ errors add at most (Lesson 1.10):

::: result Error of the first-order formula
$$\Big\|\big(e^{-iAt/r}e^{-iBt/r}\big)^r - e^{-i(A+B)t}\Big\| \leq \frac{t^2}{2r}\,\|[A,B]\|.$$
So $r \approx t^2\|[A,B]\|/(2\varepsilon)$ steps give error $\varepsilon$.
:::

Arranging the step symmetrically cancels the leading error:
$$e^{-iA\delta/2}\,e^{-iB\delta}\,e^{-iA\delta/2} = e^{-i(A+B)\delta} + O(\delta^3).$$
This second-order formula has total error of order $t^3/r^2$, so $r$ of order $t^{3/2}/\varepsilon^{1/2}$ steps suffice. Adjacent half-steps of consecutive steps merge, so it costs almost nothing extra. Masuo Suzuki gave a recursive construction of formulas of every even order $2k$, with $r$ of order $t^{1+1/(2k)}/\varepsilon^{1/(2k)}$, at a cost that grows like $5^k$ per step.

<figure class="wg-fig">
<div class="wg" data-widget="trotter"><p class="wg-alt">Interactive Trotter simulation of a transverse-field Ising chain of four spins, starting with all spins up. Buttons choose a first- or second-order product formula; sliders set the number of Trotter steps r (1 to 50), the total time t (1 to 8) and the field strength h. The top chart shows the average magnetisation over time for the exact evolution, as a white curve, and for the product formula, as green points at each step. The bottom chart shows, on logarithmic axes, the error of the final state against the number of steps for both orders, with the current setting circled. Readouts give the error and the number of gates.</p></div>
<figcaption><b>Try it.</b> With first order and t = 3, slide r from 1 upwards: the green points close in on the white curve. On the lower chart the first-order line falls by a factor of 10 for every factor of 10 in r, and the second-order line by a factor of 100. Set h close to 0: the terms nearly commute and both errors collapse.</figcaption>
</figure>

### Commutators, not norms

The bound above uses the size of the commutator, not of the terms. For a lattice of $n$ spins with nearest-neighbour couplings, most pairs of terms commute because they act on different spins, and the total commutator grows like $n$, not $n^2$. In 2021 Andrew Childs, Yuan Su, Minh Tran, Nathan Wiebe and Shuchen Zhu gave a general theory of Trotter error in these terms, and showed that product formulas for local systems are much better than older bounds suggested. For a chain of $n$ spins evolved for time $t$, a high-order formula needs about $(nt)^{1 + o(1)}$ gates, close to linear in the size of the space-time volume being simulated.

::: pitfall "More Trotter steps always help on real hardware"
Each step adds gates, and on a noisy machine each gate adds error. The total error is roughly the Trotter error, which falls with $r$, plus the hardware error, which grows with $r$, so there is a best number of steps and going beyond it makes results worse. On an error-corrected machine the same trade-off appears in cost: more steps mean more T gates for the rotations.
:::

## Beyond product formulas

Product formulas are simple and often the best choice on near-term hardware, but their cost grows faster than linearly in $t$ and polynomially in $1/\varepsilon$. A second family of methods treats $H$ as an operator to be accessed, not a list of exponentials.

The key idea is a **block encoding**: a unitary $U$ on more qubits whose top-left block, in a chosen state of some extra qubits, is $H/\alpha$ for a normalising constant $\alpha$. For $H = \sum_j c_j P_j$, a sum of Pauli strings, the extra qubits prepare a superposition weighted by $\sqrt{|c_j|}$ and select which $P_j$ to apply; then $\alpha = \sum_j|c_j|$, the 1-norm of the coefficients. This is the linear combination of unitaries.

In 2016 Guang Hao Low and Isaac Chuang showed how to turn a block encoding into $e^{-iHt}$ with a number of uses of order $\alpha t + \log(1/\varepsilon)$, a method called **qubitization**. That is optimal: linear in $\alpha t$ and only logarithmic in the precision.

::: result No fast-forwarding
For general sparse Hamiltonians, no method simulates time $t$ with a number of steps that grows more slowly than $t$. Berry, Ahokas, Cleve and Sanders proved this in 2007, so qubitization's linear scaling is the best possible.
:::

Some Hamiltonians can be fast-forwarded, for example those whose eigenbasis is known and easy to rotate into. These are exactly the cases where a classical computer can usually do the simulation too.

## What simulation gives you

Simulation produces the state $e^{-iHt}|\psi_0\rangle$. Three uses are common.

- **Dynamics.** Measure an observable, such as magnetisation or a correlation function, after a quench or a drive. Each estimate needs many runs, about $1/\varepsilon^2$ for precision $\varepsilon$, or fewer with amplitude estimation (Lesson 2.6).
- **Energies.** Use $e^{-iHt}$ as the unitary in phase estimation (Lesson 2.4) to measure energies, given a starting state with a good overlap with the state of interest. Most chemistry estimates do this, with qubitization supplying the unitary.
- **Thermal and ground-state properties.** Combined with state preparation methods, simulation gives properties at low temperature, which matter for materials and chemistry.

::: lab Where this shows up
In 2023 IBM ran Trotter steps of a kicked Ising model on 127 superconducting qubits, with up to 60 layers of two-qubit gates and error mitigation (Lesson 8.3), and reported accurate expectation values in a regime where some standard classical approximations broke down. Within weeks several groups reproduced the results classically, for example with tensor networks shaped like the processor's heavy-hexagon lattice, by Joseph Tindall and colleagues. The exchange is typical of near-term simulation: real progress in hardware, and a classical frontier that moves when challenged. Error-corrected estimates for chemistry, such as the FeMoCo estimate in Lesson 2.4, use qubitization.
:::

## Summary

- Hamiltonian simulation implements $e^{-iHt}$ to precision $\varepsilon$. Physical Hamiltonians are sums of local terms, which makes it efficient.
- Evolution under a Pauli string on $k$ qubits takes about $2(k-1)$ CNOTs and one rotation.
- The first-order product formula $(e^{-iAt/r}e^{-iBt/r})^r$ has error at most $\frac{t^2}{2r}\|[A,B]\|$. The symmetric second-order formula has error of order $t^3/r^2$, and Suzuki's formulas of order $2k$ need about $t^{1+1/(2k)}/\varepsilon^{1/(2k)}$ steps.
- Errors depend on commutators, so local Hamiltonians, where most terms commute, are cheaper than norm bounds suggest.
- Block encodings and qubitization reach $O(\alpha t + \log(1/\varepsilon))$, which is optimal: no method beats linear scaling in $t$ in general.

## Exercises

::: exercise 1 · Warm-up
Check that $e^{-i\theta Z} = \cos\theta\,I - i\sin\theta\,Z$ and that this equals $R_z(2\theta)$ as defined in Lesson 1.4.

::: solution
$Z^2 = I$, so the exponential series splits into even and odd powers: $\sum_k \frac{(-i\theta)^{2k}}{(2k)!}I + \sum_k\frac{(-i\theta)^{2k+1}}{(2k+1)!}Z = \cos\theta\,I - i\sin\theta\,Z = \mathrm{diag}(e^{-i\theta}, e^{i\theta})$, which is $R_z(2\theta)$.
:::
:::

::: exercise 2 · Warm-up
Show that the circuit CNOT, $R_z(2\theta)$ on the target, CNOT applies $e^{-i\theta Z\otimes Z}$, by checking its action on the four basis states.

::: solution
On $|ab\rangle$ the first CNOT gives $|a, a\oplus b\rangle$. The rotation multiplies by $e^{-i\theta}$ if $a \oplus b = 0$ and $e^{i\theta}$ if $a\oplus b = 1$. The second CNOT restores $|ab\rangle$. So the phase is $e^{-i\theta (-1)^{a\oplus b}} = e^{-i\theta z_az_b}$ with $z = \pm1$, which is $e^{-i\theta Z\otimes Z}$ on $|ab\rangle$.
:::
:::

::: exercise 3 · Core
Compute $[X, Z]$ and $\|[X, Z]\|$. Use the first-order bound to find how many steps simulate $H = X + Z$ for $t = 10$ with error $10^{-3}$.

::: solution
$XZ - ZX = -2iY$, with norm 2. The bound $\frac{t^2}{2r}\cdot 2 = \frac{100}{r} \le 10^{-3}$ needs $r \geq 10^5$. A second-order formula needs far fewer: error of order $t^3/r^2$ gives $r$ of order a few thousand. (For one qubit, of course, you would just apply the rotation directly.)
:::
:::

::: exercise 4 · Core
For the Ising chain on $n$ spins with open ends, how many CNOTs and rotations does one first-order Trotter step take? How many in total for $r$ steps?

::: solution
There are $n - 1$ terms $Z_iZ_{i+1}$, each needing 2 CNOTs and one $R_z$, and $n$ terms $X_i$, each one $R_x$. One step: $2(n-1)$ CNOTs and $2n - 1$ rotations. For $r$ steps: $2r(n-1)$ CNOTs and $r(2n-1)$ rotations. The $ZZ$ terms all commute, as do the $X$ terms, so each group is applied in any order, two layers deep.
:::
:::

::: exercise 5 · Core
Expand $e^{-iA\delta}e^{-iB\delta}$ and $e^{-i(A+B)\delta}$ to second order in $\delta$ and show that their difference is $-\frac{\delta^2}{2}[A,B] + O(\delta^3)$.

::: solution
$e^{-iA\delta}e^{-iB\delta} = I - i(A+B)\delta - \frac{\delta^2}{2}(A^2 + 2AB + B^2) + O(\delta^3)$. And $e^{-i(A+B)\delta} = I - i(A+B)\delta - \frac{\delta^2}{2}(A^2 + AB + BA + B^2) + O(\delta^3)$. The difference is $-\frac{\delta^2}{2}(AB - BA)$.
:::
:::

::: exercise 6 · Challenge
Show that the symmetric step $e^{-iA\delta/2}e^{-iB\delta}e^{-iA\delta/2}$ agrees with $e^{-i(A+B)\delta}$ to second order, so its error per step is $O(\delta^3)$.

::: solution
Write $a = -iA\delta$ and $b = -iB\delta$, and expand each factor to second order: $(1 + \frac a2 + \frac{a^2}{8})(1 + b + \frac{b^2}{2})(1 + \frac a2 + \frac{a^2}{8})$. The first-order terms are $a + b$. The second-order terms are $\frac{a^2}{8} + \frac{a^2}{8} + \frac{a^2}{4}$ from the two outer factors, $\frac{b^2}{2}$ from the middle, and $\frac{ab}{2} + \frac{ba}{2}$ from the cross terms: in total $\frac12(a^2 + ab + ba + b^2) = \frac12(a+b)^2$. That matches $e^{a+b} = 1 + (a+b) + \frac12(a+b)^2 + \ldots$, so the first difference is at third order.
:::
:::

::: exercise 7 · Challenge
On a noisy machine, suppose the Trotter error is $c_1/r$ and each step adds hardware error $c_2$, so the total is $c_1/r + c_2 r$. Find the best $r$ and the smallest achievable error. What changes for a second-order formula with Trotter error $c_1'/r^2$?

::: solution
Minimise $c_1/r + c_2r$: $r^* = \sqrt{c_1/c_2}$, with total error $2\sqrt{c_1c_2}$. For second order, minimise $c_1'/r^2 + c_2 r$: $r^* = (2c_1'/c_2)^{1/3}$ and total error $\frac{3}{2^{2/3}}c_1'^{1/3}c_2^{2/3}$, which falls faster as the hardware improves ($c_2^{2/3}$ against $c_2^{1/2}$). Higher-order formulas pay off as hardware error drops.
:::
:::
