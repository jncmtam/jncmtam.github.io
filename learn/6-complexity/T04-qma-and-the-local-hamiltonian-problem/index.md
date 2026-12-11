---
id: T04
title: QMA and the local Hamiltonian problem
slug: qma
headline: ["Finding the lowest energy of a quantum system", "is the quantum version of satisfiability."]
dek: "NP collects problems whose solutions can be checked quickly. Its quantum analogue, QMA, allows the proof to be a quantum state and the checker a quantum computer. This lesson defines QMA, shows how a verifier checks a claimed ground state, outlines Kitaev's proof that estimating ground-state energies is QMA-complete, and draws the consequences for physics, chemistry and the hopes placed on quantum computers."
keywords: ["QMA", "quantum Merlin–Arthur", "BQNP", "local Hamiltonian problem", "ground-state energy", "promise gap", "Feynman–Kitaev clock", "history state", "quantum Cook–Levin theorem", "QMA-complete", "quantum k-SAT", "perturbation gadgets", "quantum PCP", "NLTS", "density functional theory"]
level: L3
minutes: 50
date: 2026-12-11
before: "Lesson 6.1 for BQP and NP, and Lesson 2.8 for local Hamiltonians."
prereqs: [T01, A08]
objectives:
  - Define QMA, with its completeness and soundness conditions, and place it relative to NP, MA and BQP
  - Show that the k-local Hamiltonian problem is in QMA by building a verifier that measures random terms
  - Outline the Feynman–Kitaev history-state construction behind the QMA-hardness of the problem
  - Explain what QMA-completeness implies for ground-state methods in physics and chemistry, classical and quantum
posts: []
reading:
  - ref: kitaev-shen-vyalyi-2002
    where: "Chapter 14"
    why: "Kitaev's original proof that the 5-local Hamiltonian problem is complete for the class."
  - ref: kempe-kitaev-regev-2006
    where: "The introduction and the first proof"
    why: "The reduction to 2-local Hamiltonians, using elementary linear algebra."
  - ref: gharibian-2015
    where: "Sections 1 to 3"
    why: "A computer-science introduction to quantum Hamiltonian complexity."
  - ref: lee-2023
    where: "The introduction and the conclusions"
    why: "What QMA-hardness and state preparation mean for quantum chemistry in practice."
quiz:
  - q: "In QMA, what does the verifier receive in addition to the input?"
    options: ["A classical certificate only", "A polynomial-size quantum state from an untrusted prover", "An oracle for NP", "Unlimited time"]
    answer: 1
    why: "Merlin sends a quantum witness; Arthur runs a polynomial-time quantum computation on it."
  - q: "Why must the local Hamiltonian problem include a promise gap b − a ≥ 1/poly(n)?"
    options: ["To make the problem harder", "Because energies are always integers", "Because a polynomial-time verifier can only estimate the energy to inverse-polynomial precision", "Because the ground state is unique"]
    answer: 2
    why: "Measuring random terms estimates ⟨H⟩ with statistical error that shrinks polynomially with repetitions, so energies closer than 1/poly cannot be told apart."
  - q: "Which version of the problem is known to be in P?"
    options: ["1-local Hamiltonians", "2-local Hamiltonians on qubits", "Hamiltonians on a 1D line of 12-state particles", "2-local Hamiltonians on a 2D lattice"]
    answer: 0
    why: "With no interactions, each term can be minimised separately. The other three are QMA-complete."
  - q: "What is the history state in Kitaev's construction?"
    options: ["The ground state of the final Hamiltonian only", "A random state", "A classical record of the measurement outcomes", "A uniform superposition over time steps of the circuit's state at each step, entangled with a clock register"]
    answer: 3
    why: "It is (T+1)^{-1/2} Σ_t |ψ_t⟩|t⟩, where |ψ_t⟩ is the computation after t gates. Penalty terms check that consecutive steps are linked by the right gate."
  - q: "If ground-state energy estimation is QMA-complete, should we expect quantum computers to solve it efficiently for every Hamiltonian?"
    options: ["Yes, since QMA is a quantum class", "No: QMA is believed to be larger than BQP, and phase estimation needs a starting state with large overlap on the ground state", "Yes, using Grover search", "No, because ground states do not exist"]
    answer: 1
    why: "A quantum computer can act as the verifier; it has no way to conjure the prover's witness. Without a good initial state, phase estimation does not help in the worst case."
---

In 1971 Stephen Cook proved that Boolean satisfiability is NP-complete: every problem whose solutions can be checked quickly reduces to deciding whether a formula has a satisfying assignment. Leonid Levin found the same result independently in the Soviet Union. The proof works by writing down a formula that is satisfiable exactly when a computation accepts, with variables for each step of the computation and clauses that check each step locally.
{: .lead-in }

Alexei Kitaev, in the book he wrote with Alexander Shen and Mikhail Vyalyi, published in English in 2002, proved a quantum version. The role of the formula is taken by a Hamiltonian made of local terms, and the role of "satisfiable" by "has low ground-state energy". The quantum computation's history is encoded in a superposition over time, and local energy penalties check each step. Finding the lowest energy of a physical system turned out to be as hard as checking any quantum proof.

## Quantum proofs

In NP a prover, traditionally called Merlin, sends a certificate and a verifier, Arthur, checks it in polynomial time. **MA** lets Arthur flip coins and accept with bounded error. The quantum version lets both the proof and the check be quantum.

::: definition QMA
A promise problem is in **QMA** (quantum Merlin–Arthur) if there is a polynomial-time quantum verifier $V$ that receives the input $x$ and a quantum state $|\xi\rangle$ of polynomially many qubits, such that:

- **Completeness.** If $x$ is a YES instance, some witness $|\xi\rangle$ makes $V$ accept with probability at least $\frac23$.
- **Soundness.** If $x$ is a NO instance, every witness makes $V$ accept with probability at most $\frac13$.
:::

Kitaev's book calls the class BQNP. Since Arthur can ignore the witness, BQP ⊆ QMA; since a classical certificate is a basis state, NP ⊆ MA ⊆ QMA. QMA ⊆ PP, by a counting argument similar to the one for BQP. As for BQP, the constants ⅔ and ⅓ can be pushed towards 1 and 0 by repetition. A cheating Merlin might entangle the copies of the witness, but the majority vote still works. Chris Marriott and John Watrous showed in 2005 that the same amplification can even be done with a single copy of the witness.

## The local Hamiltonian problem

::: definition k-local Hamiltonian problem
The input is a Hamiltonian $H = \sum_{j=1}^m H_j$ on $n$ qubits, where each term acts on at most $k$ qubits, satisfies $0 \preceq H_j \preceq I$, and $m$ is polynomial in $n$. Two numbers $a < b$ with $b - a \geq 1/\text{poly}(n)$ are given. The answer is YES if the smallest eigenvalue $\lambda_0(H) \leq a$, and NO if $\lambda_0(H) \geq b$; the promise is that one of the two holds.
:::

The problem is in QMA, and the verifier is simple. Merlin sends copies of a state $|\psi\rangle$ he claims has low energy. In each round Arthur picks a term $j$ at random and measures the two-outcome measurement $\{H_j, I - H_j\}$ on a fresh copy, counting the first outcome as a rejection. A round rejects with probability $\langle\psi|H|\psi\rangle/m$. In a YES instance Merlin can send the ground state, which is rejected with probability at most $a/m$. In a NO instance every state has energy at least $b$ and is rejected with probability at least $b/m$. The gap $(b - a)/m$ is inverse-polynomial, so polynomially many rounds separate the two cases (Exercise 3).

<figure class="wg-fig">
<div class="wg" data-widget="theory" data-mode="verifier"><p class="wg-alt">Interactive QMA verifier for a ring of eight spins. Each of the eight bonds has a term that is 1 when its two spins form a triplet and 0 when they form a singlet, so the energy counts unhappy bonds. The promise is YES if the lowest energy is at most 2.5 and NO if it is at least 3. Buttons choose the witness Merlin sends: all spins up, alternating Néel order, singlet dimers, or the true ground state. A slider sets the number of rounds R from 1 to 1,000. A picture shows the ring; a chart plots, for every witness, the probability that the verifier accepts against R, with the chosen witness highlighted. Readouts give the witness's energy and the acceptance probability after R rounds.</p></div>
<figcaption><b>Try it.</b> The ground state has energy about 2.35, below 2.5, so this ring is a YES instance. With 50 rounds the verifier accepts it about 81% of the time, and with 1,000 rounds almost always. Send the dimer state instead, energy 3: acceptance falls to about 36% at 50 rounds and 2% at 1,000. A Néel witness, energy 4, is rejected within a few dozen rounds.</figcaption>
</figure>

## Kitaev's theorem

::: result Quantum Cook–Levin theorem
The 5-local Hamiltonian problem is QMA-complete (Kitaev). The 2-local problem is also QMA-complete (Julia Kempe, Kitaev and Oded Regev, 2006), even with qubits on a 2D square lattice (Roberto Oliveira and Barbara Terhal, 2008) or with 12-state particles on a line (Dorit Aharonov, Daniel Gottesman, Sandy Irani and Kempe, 2009).
:::

The hardness proof turns a verifier circuit $U = U_T \cdots U_1$ into a Hamiltonian whose low-energy states encode accepting computations. The idea goes back to Richard Feynman's 1985 design for a quantum computer driven by a Hamiltonian. Add a clock register and consider the **history state**
$$|\eta\rangle = \frac{1}{\sqrt{T+1}} \sum_{t=0}^{T} |\psi_t\rangle \otimes |t\rangle,$$
where $|\psi_t\rangle = U_t \cdots U_1 |\xi, 0\cdots0\rangle$ is the state of the computation after $t$ gates.

The Hamiltonian is a sum of penalty terms:

- $H_{\text{in}}$ penalises, at time 0, ancilla qubits that are not $|0\rangle$.
- $H_{\text{prop}}$ penalises any pair of consecutive times whose states are not related by the right gate; each of its terms acts on the qubits of one gate and on the clock.
- $H_{\text{out}}$ penalises, at time $T$, an output qubit that says "reject".
- $H_{\text{clock}}$ penalises clock states that are not valid encodings of a time.

A history state that starts from a good witness has energy close to $\varepsilon_{\text{rej}}/(T+1)$, where $\varepsilon_{\text{rej}}$ is the verifier's rejection probability. If every witness is rejected with probability at least ⅔, every state has energy at least about $c/T^3$ for a constant $c$, set by the spectral gap of $H_{\text{prop}}$, which shrinks as $1/T^2$. The promise gap is therefore inverse-polynomial, as the definition allows. With a unary clock, each term touches at most five qubits.

The boundary of hardness is sharp. 1-local Hamiltonians are in P: each term can be minimised on its own (Exercise 4). Sergey Bravyi showed in 2006 that **quantum 2-SAT**, deciding whether a 2-local Hamiltonian of projectors has energy exactly zero, is in P, as classical 2-SAT is; quantum 4-SAT is complete for a one-sided-error version of QMA.

::: pitfall "QMA-hard means no one can find ground states"
Completeness is a worst-case statement. It says that some families of local Hamiltonians encode arbitrary quantum verifiers. Typical physical systems need not be among them. Chemists and physicists find ground-state energies of many molecules and materials to high accuracy every day. What QMA-hardness rules out is a method that works for every local Hamiltonian, classical or quantum, unless QMA collapses to BQP or lower.
:::

## Consequences for physics and chemistry

**Density functional theory.** Norbert Schuch and Frank Verstraete showed in 2009 that an efficient description of the universal functional at the heart of density functional theory would allow any problem in QMA to be solved. Approximations to the functional are therefore not a shortcut to the general problem.

**Quantum computers.** A quantum computer can play Arthur, but nothing lets it play Merlin. Phase estimation (Lesson 2.4) measures the energy of a state it is given, and returns the ground energy with probability equal to that state's overlap with the ground state. If a good initial state can be prepared, the problem is in BQP; QMA-hardness says that preparing one is the hard part in the worst case. In 2023 Seunghoon Lee and colleagues reviewed the evidence for exponential quantum advantage in ground-state chemistry and concluded that it had yet to be found across chemical space: in the systems they examined, the cases where a good initial state is easy to prepare also tended to be ones that classical methods handled well.

**Quantum PCP.** The classical PCP theorem says that NP remains hard even when the promise gap is a constant fraction of the number of clauses. Whether the same holds for QMA, the **quantum PCP conjecture**, is open. A necessary consequence, the existence of Hamiltonians all of whose low-energy states are complex ("no low-energy trivial states", NLTS), was proved in 2023 by Anurag Anshu, Nikolas Breuckmann and Chinmay Nirkhe, using the good quantum LDPC codes of Lesson 4.13.

::: lab Where this shows up
The local Hamiltonian problem frames what to expect from variational algorithms (Lesson 2.9), from quantum chemistry and from annealers (Lesson 6.6): each can succeed on structured instances, none is expected to succeed on all. The history-state construction is also the bridge between circuits and Hamiltonians used to prove that adiabatic quantum computing is universal (Lesson 6.6). And the verifier in this lesson, measuring random terms of a Hamiltonian, is how variational experiments estimate energies in practice.
:::

## Summary

- QMA is the class of problems whose YES instances have quantum proofs that a polynomial-time quantum verifier accepts with probability ⅔, while NO instances have no proof accepted with probability above ⅓.
- The k-local Hamiltonian problem asks whether the ground energy is below $a$ or above $b$, with an inverse-polynomial gap. Measuring random terms puts it in QMA.
- Kitaev's history-state construction shows it is QMA-complete for $k = 5$; later work brought this down to 2-local qubits on a 2D lattice and to particles on a line. 1-local Hamiltonians and quantum 2-SAT are in P.
- QMA-hardness is a worst-case statement. It limits universal methods, including density functional theory and quantum phase estimation without a good initial state.
- The quantum PCP conjecture is open; its NLTS consequence was proved in 2023.

## Exercises

::: exercise 1 · Warm-up
For a single bond, the term $h = P_{\text{triplet}}$ is 1 on the three triplet states and 0 on the singlet. Show that $\langle\uparrow\downarrow|h|\uparrow\downarrow\rangle = \frac12$ and $\langle\uparrow\uparrow|h|\uparrow\uparrow\rangle = 1$. Use this to check the widget's energies 8 and 4 for the all-up and Néel witnesses on an 8-spin ring.

::: solution
$|\uparrow\downarrow\rangle = \frac{1}{\sqrt2}(|T_0\rangle + |S\rangle)$ with $|T_0\rangle = \frac{1}{\sqrt2}(|\uparrow\downarrow\rangle + |\downarrow\uparrow\rangle)$, so its triplet weight is $\frac12$. $|\uparrow\uparrow\rangle$ is a triplet state, weight 1. All up: 8 bonds × 1 = 8. Néel: every bond is antiparallel, 8 × ½ = 4.
:::
:::

::: exercise 2 · Warm-up
Explain why NP ⊆ QMA and BQP ⊆ QMA.

::: solution
For NP, Merlin sends the certificate as a basis state; Arthur measures it in the computational basis and runs the classical checker, which accepts with probability 1 or 0. For BQP, Arthur ignores the witness and runs the BQP algorithm.
:::
:::

::: exercise 3 · Core
In the verifier, a round rejects with probability $q = \langle\psi|H|\psi\rangle/m$. In a YES instance Merlin can achieve $q \leq a/m$; in a NO instance $q \geq b/m$. Using the Hoeffding bound, how many rounds $R$ suffice to tell the two cases apart with error at most ⅓, if the threshold is set halfway? Is it polynomial?

::: solution
The observed rejection fraction deviates from $q$ by more than $\delta = (b - a)/(2m)$ with probability at most $2e^{-2R\delta^2}$. Setting this to ⅓ gives $R \geq \ln 6/(2\delta^2) = 2\ln6 \cdot m^2/(b-a)^2$. Since $m$ is polynomial and $b - a \geq 1/\text{poly}$, $R$ is polynomial. (The argument assumes independent rounds; Kitaev's analysis shows a cheating Merlin gains nothing by entangling the copies.)
:::
:::

::: exercise 4 · Core
Show that the 1-local Hamiltonian problem is in P.

::: solution
Group the terms by the qubit they act on: $H = \sum_i K_i$ with $K_i$ a $2\times2$ Hermitian matrix acting on qubit $i$. The terms commute and act on separate qubits, so $\lambda_0(H) = \sum_i \lambda_0(K_i)$, achieved by a product state. Each $\lambda_0(K_i)$ is computed from a $2\times2$ matrix in constant time, and the sum is compared with $a$ and $b$.
:::
:::

::: exercise 5 · Core
The widget's dimer state puts singlets on four alternating bonds. Show that its energy is 3: each of the other four bonds connects two spins from different singlets. What is the triplet weight of such a bond?

::: solution
A spin in a singlet has reduced state $I/2$, and two spins from different singlets are uncorrelated, so the pair's state is $I/4$. Its triplet weight is $\text{tr}(P_{\text{triplet}} I/4) = 3/4$. Four bonds at 0 and four at ¾ give energy 3.
:::
:::

::: exercise 6 · Challenge
Take a one-gate circuit, $T = 1$, with a clock qubit, and let
$$H_{\text{prop}} = \tfrac12\left(I - U \otimes |1\rangle\langle0| - U^\dagger \otimes |0\rangle\langle1|\right).$$
Show that $H_{\text{prop}}$ annihilates the history state $\frac{1}{\sqrt2}(|\psi\rangle|0\rangle + U|\psi\rangle|1\rangle)$ and gives energy 1 to $\frac{1}{\sqrt2}(|\psi\rangle|0\rangle - U|\psi\rangle|1\rangle)$.

::: solution
The identity term returns $|\eta_\pm\rangle$. The term $U \otimes |1\rangle\langle0|$ maps the time-0 part to $\frac{1}{\sqrt2}U|\psi\rangle|1\rangle$, and $U^\dagger \otimes |0\rangle\langle1|$ maps the time-1 part to $\pm\frac{1}{\sqrt2}|\psi\rangle|0\rangle$. Their sum is $\frac{1}{\sqrt2}(U|\psi\rangle|1\rangle \pm |\psi\rangle|0\rangle)$, which is $|\eta_+\rangle$ for the plus sign and $-|\eta_-\rangle$ for the minus sign. So $H_{\text{prop}}|\eta_+\rangle = \frac12(|\eta_+\rangle - |\eta_+\rangle) = 0$ and $H_{\text{prop}}|\eta_-\rangle = \frac12(|\eta_-\rangle + |\eta_-\rangle) = |\eta_-\rangle$. In general, $H_{\text{prop}}$ is unitarily equivalent to a path-graph Laplacian on the clock, whose gap shrinks as $1/T^2$.
:::
:::

::: exercise 7 · Challenge
Quantum chemists routinely compute ground-state energies of molecules, and the local Hamiltonian problem is QMA-complete. Give two reasons why these facts do not conflict, and explain what a quantum computer running phase estimation needs in order to help.

::: solution
First, QMA-completeness concerns the worst case over all local Hamiltonians; molecular Hamiltonians are a special family, and many have structure, such as weak correlation, that classical methods exploit. Second, the hardness needs a promise gap that is only inverse-polynomial; practical chemistry often asks for a fixed accuracy, and the hard instances are built from encoded verifier circuits, not from molecules. A quantum computer helps when it can prepare a state with overlap at least inverse-polynomial on the ground state, so that phase estimation finds the ground energy with a polynomial number of repetitions, and when classical methods fail on that same molecule. Lee and colleagues argue that these two conditions have not yet been shown to hold together in an exponentially growing family.
:::
:::
