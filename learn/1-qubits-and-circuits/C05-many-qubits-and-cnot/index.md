---
id: C05
title: Many qubits and CNOT
slug: many-qubits-and-cnot
headline: ["One ion, two qubits.", "One gate between them."]
dek: "In 1995 a team at NIST in Boulder stored two qubits in a single beryllium ion and made one flip only when the other was 1. That controlled-NOT is the gate every quantum computer uses to make qubits act on each other. This lesson writes states of several qubits, teaches you to read a circuit diagram one column at a time, and shows that a CNOT can change its own control."
keywords: ["two-qubit gates", "CNOT", "controlled-NOT", "controlled gates", "CZ", "SWAP", "circuit diagram", "reading a circuit", "computational basis", "qubit ordering", "phase kickback", "Cirac-Zoller", "trapped ions", "native gates"]
level: L1
minutes: 50
date: 2026-12-08
before: "Lesson 1.4 for the one-qubit gates, and Lesson 0.4 for tensor products and the order of qubits in a ket."
prereqs: [C04, F04]
objectives:
  - Write the state of two or three qubits in the standard basis and follow it through a circuit diagram, column by column
  - Apply CNOT, CZ and SWAP to any state, and build SWAP and CZ from CNOT and one-qubit gates
  - Explain why a CNOT can change its control qubit, and why a global phase on a gate becomes visible once the gate is controlled
  - Describe how real machines make two-qubit gates, and why compilers rewrite CNOT into each machine's native gate
posts: []
reading:
  - ref: nielsen-chuang
    where: "Section 1.3.2, Multiple qubit gates; Section 4.3, Controlled operations"
    why: "CNOT and the controlled-U gates, with the circuit identities this lesson uses and many more."
  - ref: monroe-1995
    where: "The paper"
    why: "The NIST experiment: a CNOT between the internal state and the motion of one beryllium ion, with its truth table measured."
  - ref: cirac-zoller-1995
    where: "The paper"
    why: "The proposal that showed how ions in a trap could share their motion and so act on each other, the plan the NIST team followed."
  - ref: watrous-basics
    where: "Lesson 3, Quantum circuits"
    why: "Circuit diagrams, controlled gates and the ordering conventions, set out with care."
  - ref: dewolf-notes
    where: "Chapter 2, The circuit model"
    why: "A short and precise account of circuits, controlled gates and why one-qubit gates plus CNOT suffice."
quiz:
  - q: "What does CNOT, with the first qubit as control, do to $\\ket{10}$?"
    options: ["$\\ket{10}$", "$\\ket{11}$", "$\\ket{01}$", "$\\ket{00}$"]
    answer: 1
    why: "The control is 1, so the target is flipped from 0 to 1."
  - q: "A diagram shows H and then X on the same wire. Which matrix does the pair apply?"
    options: ["$HX$", "$H \\otimes X$", "$H + X$", "$XH$"]
    answer: 3
    why: "Diagrams run left to right in time, and the gate applied first stands on the right of a matrix product: first H, then X, is $XH$."
  - q: "What is $\\text{CNOT}\\,\\ket{+}\\ket{-}$, with the first qubit as control?"
    options: ["$\\ket{-}\\ket{-}$", "$\\ket{+}\\ket{-}$", "$\\ket{+}\\ket{+}$", "An entangled state"]
    answer: 0
    why: "X leaves $\\ket{-}$ unchanged up to the sign $-1$. That sign attaches to the $\\ket{1}$ part of the control, turning $\\ket{+}$ into $\\ket{-}$. The target is untouched and the control has changed."
  - q: "Which gate is symmetric, so that it makes no difference which qubit is called the control?"
    options: ["CNOT", "CZ", "Controlled-H", "None of them"]
    answer: 1
    why: "CZ multiplies the amplitude of $\\ket{11}$ by $-1$ and leaves the others alone. That rule does not mention which qubit controls."
  - q: "A one-qubit gate is $e^{i\\gamma}V$. How does the controlled version of it differ from controlled-$V$?"
    options: ["Not at all, since global phases are invisible", "By a phase gate on the target qubit", "By a phase gate on the control qubit", "It is no longer unitary"]
    answer: 2
    why: "Controlled-$(e^{i\\gamma}V)$ multiplies the part of the state where the control is 1 by $e^{i\\gamma}$. That is the phase gate $\\text{diag}(1, e^{i\\gamma})$ on the control, a relative phase that measurements can see."
---

In 1995, in a laboratory of the National Institute of Standards and Technology in Boulder, Colorado, Christopher Monroe, David Wineland and their colleagues held a single beryllium ion in a trap and stored two qubits in it. One qubit was the ion's internal state, two of its energy levels. The other was its motion: whether the ion, cooled almost to a standstill, rocked back and forth in the trap with one quantum of vibration or with none. A carefully timed sequence of laser pulses flipped one of these qubits if, and only if, the other was 1. The team ran it on all four starting states and read off the truth table of a controlled-NOT.
{: .lead-in }

The idea came from a proposal published earlier that year by Ignacio Cirac and Peter Zoller in Innsbruck. Several ions in a row share their motion, so the motion can carry a 1 from one ion to another, and a string of ions becomes a register of qubits that can act on each other. The NIST experiment made the first building block of that plan work. Wineland shared the 2012 Nobel Prize in Physics with Serge Haroche for methods of measuring and controlling single quantum systems.

One-qubit gates move each qubit around its own sphere. On their own they can never make two qubits depend on each other. The controlled-NOT can, and this lesson shows how to follow it, and every other gate, through a circuit.

## Several qubits share one list of amplitudes

Lesson 0.4 built the states of several qubits. Two qubits have four basis states, one for each string of two bits, and a general state is a list of four amplitudes:

$$ \ket{\psi} = c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11}, \qquad \sum \abs{c_{ab}}^2 = 1. $$

Measuring both qubits gives the string $ab$ with probability $\abs{c_{ab}}^2$. Three qubits have eight amplitudes and $n$ qubits have $2^n$.

This course labels qubits from the top of a circuit diagram down, so in $\ket{ab}$ the first label $a$ belongs to qubit 1, the top wire, as in Nielsen and Chuang. Qiskit prints the strings the other way round. When two sources disagree by a reversed bit string, check the convention first.

When each qubit has its own state, the list is a tensor product. For two qubits in $\alpha\ket{0} + \beta\ket{1}$ and $\gamma\ket{0} + \delta\ket{1}$,

$$ (\alpha\ket{0} + \beta\ket{1}) \otimes (\gamma\ket{0} + \delta\ket{1}) = \alpha\gamma\ket{00} + \alpha\delta\ket{01} + \beta\gamma\ket{10} + \beta\delta\ket{11}. $$

Most lists of four amplitudes are not of this form. Those are the entangled states of Lesson 1.6, and the CNOT is the simplest way to make them.

## A circuit is read from left to right

A **circuit diagram** draws each qubit as a horizontal wire and time running from left to right. Boxes on a wire are one-qubit gates on that qubit. Gates in the same column act at the same time on different qubits; gates further right act later.

A gate $U$ on qubit 1 of two acts on the whole list as $U \otimes I$: it treats each pair of amplitudes that differ only in the first bit, $(c_{0b}, c_{1b})$, as a one-qubit state, and applies $U$ to it. A gate on qubit 2 does the same with the pairs $(c_{a0}, c_{a1})$. This is how a simulator applies a gate, and how you can do it by hand: find the pairs, and move each pair the way the gate moves $(\alpha, \beta)$.

The one trap is the order of matrices. A diagram reads left to right, but a product of matrices acts right to left: the gate applied first stands on the right. "H, then X" on one wire is the matrix $XH$.

::: example Two one-qubit gates
Start from $\ket{00}$ and apply H to qubit 1 and X to qubit 2. H acts on the pair $(c_{00}, c_{10}) = (1, 0)$ and makes it $\left(\frac{1}{\sqrt2}, \frac{1}{\sqrt2}\right)$. X acts on the pairs $(c_{00}, c_{01})$ and $(c_{10}, c_{11})$ and swaps the entries of each. The result is

$$ \frac{1}{\sqrt2}\left(\ket{01} + \ket{11}\right) = \ket{+}\ket{1}. $$

Each qubit has its own state, as one-qubit gates on separate wires always leave it.
:::

## CNOT flips the target when the control is 1

The **controlled-NOT** acts on two qubits, a **control** and a **target**. On basis states it flips the target if the control is 1 and does nothing otherwise:

$$ \text{CNOT}\ket{a}\ket{b} = \ket{a}\ket{a \oplus b}, $$

where $\oplus$ is addition modulo 2, the exclusive OR of Lesson 0.6. In a diagram the control is a dot and the target a circled plus, joined by a vertical line.

<div class="table-wrap" markdown="1">

| Input | Output |
|---|---|
| $\ket{00}$ | $\ket{00}$ |
| $\ket{01}$ | $\ket{01}$ |
| $\ket{10}$ | $\ket{11}$ |
| $\ket{11}$ | $\ket{10}$ |

</div>

The table is the classical reversible gate of Lesson 0.6. Applying it twice puts every input back, so CNOT is its own inverse. On a superposition it acts on each term, because every gate is linear: it swaps the amplitudes of $\ket{10}$ and $\ket{11}$ and leaves the other two alone. As a matrix in the order $\ket{00}, \ket{01}, \ket{10}, \ket{11}$,

$$ \text{CNOT} = \begin{pmatrix} 1&0&0&0 \\ 0&1&0&0 \\ 0&0&0&1 \\ 0&0&1&0 \end{pmatrix}. $$

Two cases show what this gate can do that no one-qubit gate can. With the target at $\ket{0}$, it copies the control's bit: $\ket{0}\ket{0} \mapsto \ket{0}\ket{0}$ and $\ket{1}\ket{0} \mapsto \ket{1}\ket{1}$. With the control in a superposition, the copy is made in both branches at once:

$$ \text{CNOT}\,\ket{+}\ket{0} = \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right). $$

That state has no qubit-by-qubit description: each qubit on its own is a coin toss, and the two always agree. It is the Bell state of Lesson 1.6. Lesson 1.7 shows that this "copy" works only for $\ket{0}$ and $\ket{1}$ and cannot work for unknown states.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="X:1 CX:1>2" data-title="Two qubits and a CNOT" data-presets="CNOT on |10⟩=X:1 CX:1>2;CNOT on |+⟩|0⟩=H:1 CX:1>2;Kickback=X:2 H:1 H:2 CX:1>2 H:1;Swap from CNOTs=X:1 CX:1>2 CX:2>1 CX:1>2"><p class="wg-alt">Interactive circuit composer for two qubits. A diagram shows two wires, q1 on top and q2 below, each starting in |0⟩ or |1⟩. Buttons add the gates H, X, Y, Z, S, S dagger and T to either wire, or a CNOT, CZ or SWAP between them. A slider steps through the columns of the circuit. For each of the four strings 00, 01, 10 and 11 a bar shows the probability and a dial shows the phase of its amplitude; the state is also written as a sum of kets, with the probability that each qubit reads 1 and whether the two are entangled. A button measures the finished circuit 100 times and lists the counts.</p></div>
<figcaption><b>Try it.</b> The loaded circuit is X on q1, then a CNOT: drag the column slider from 0 to 2. Load <i>CNOT on |+⟩|0⟩</i> and press <i>Measure 100 times</i>. Then load <i>Kickback</i> and step through it slowly: watch which qubit changes at the CNOT.</figcaption>
</figure>

## The control can change too

The names "control" and "target" describe what CNOT does to $\ket{0}$ and $\ket{1}$. In another basis the roles can reverse. Put the target in $\ket{-}$. X multiplies $\ket{-}$ by $-1$ and changes nothing else, so

$$ \text{CNOT}\,\ket{a}\ket{-} = (-1)^a\ket{a}\ket{-}. $$

The target is untouched, and the sign lands on the control. With the control in $\ket{+}$ that sign is a relative phase:

$$ \text{CNOT}\,\ket{+}\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)\ket{-} = \ket{-}\ket{-}. $$

The control has turned from $\ket{+}$ to $\ket{-}$, and an H on it would now read 1 instead of 0. This effect is called **phase kickback**. It looks like a curiosity here, and it is the mechanism behind almost every algorithm in Part 2, where a question is asked of a target register and the answer is kicked back as a phase onto the control qubits.

Taken all the way, the roles swap completely. Surround a CNOT with H gates on both qubits and you get a CNOT pointing the other way:

$$ (H \otimes H)\,\text{CNOT}_{1\to2}\,(H \otimes H) = \text{CNOT}_{2\to1}. $$

Exercise 7 proves it. So "control" and "target" are not properties of the qubits. They describe the gate in one particular basis.

## Controlled gates, and the phase that comes back

Any one-qubit gate $U$ has a controlled version, which applies $U$ to the target when the control is 1:

$$ \text{C-}U = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes U. $$

CNOT is C-X. The next most common is C-Z, written **CZ**. It multiplies the amplitude of $\ket{11}$ by $-1$ and leaves the other three alone, a rule that does not say which qubit controls. CZ is symmetric, and diagrams draw it as two dots joined by a line. Since $HXH = Z$, an H on each side of the target turns a CNOT into a CZ:

$$ \text{CZ} = (I \otimes H)\,\text{CNOT}\,(I \otimes H). $$

Here the global phase of Lesson 1.2 comes back, as promised. A gate and the same gate times $e^{i\gamma}$ are indistinguishable on a lone qubit. Controlled, they differ:

$$ \text{C-}(e^{i\gamma}V) = \ket{0}\bra{0} \otimes I + e^{i\gamma}\ket{1}\bra{1} \otimes V = \left(\begin{pmatrix} 1 & 0 \\ 0 & e^{i\gamma}\end{pmatrix} \otimes I\right)\text{C-}V. $$

The global phase of the target gate has become a phase gate on the control, and a phase gate on a control in superposition changes the outcome of later measurements. $X$ and $R_x(180°)$ turn the sphere identically, but $X = i\,R_x(180°)$, so a controlled $R_x(180°)$ is a CNOT followed by $S^\dagger$ on the control. Exercise 6 shows that the two produce different states. When a controlled gate is built from parts, the phases of the parts matter.

## Reading a circuit, column by column

The widget above shows the state after each column. Doing the same by hand is the core skill of this part of the course, and it needs only the rules so far. Here is the classic example.

::: example Three CNOTs make a SWAP
Apply CNOT from qubit 1 to 2, then from 2 to 1, then from 1 to 2, to a basis state $\ket{a}\ket{b}$:

$$ \begin{aligned} \ket{a}\ket{b} &\;\to\; \ket{a}\ket{a \oplus b} \\ &\;\to\; \ket{a \oplus (a \oplus b)}\ket{a \oplus b} = \ket{b}\ket{a \oplus b} \\ &\;\to\; \ket{b}\ket{(a \oplus b) \oplus b} = \ket{b}\ket{a}. \end{aligned} $$

The two bits have changed places. Programmers know this as the trick of swapping two variables with three exclusive ORs and no spare memory. Because the circuit is linear and swaps every basis state, it swaps every state: $\ket{\phi}\ket{\chi} \mapsto \ket{\chi}\ket{\phi}$. The gate it builds is called **SWAP**, drawn as two crosses joined by a line.
:::

SWAP matters on real chips, where each qubit can usually act only on its neighbours. To make two distant qubits interact, a compiler moves one of them along the chip with SWAPs, three CNOTs each. Lesson 8.2 shows how much of a circuit this routing can cost.

Two habits make longer circuits manageable. Keep track of the state only as far as you need it, often a few terms. And look for patterns that cancel, such as two CNOTs in a row or H, CNOT and H that make a CZ.

::: pitfall "A CNOT never changes its control"
On $\ket{0}$ and $\ket{1}$ it does not. With the target in $\ket{-}$, the control picks up a sign and $\ket{+}$ becomes $\ket{-}$. Control and target describe the gate in one basis only.
:::

::: pitfall "The leftmost gate in the diagram is the leftmost matrix"
It is the rightmost. Diagrams run in time order; matrix products act from right to left.
:::

::: pitfall "Global phases never matter"
They never matter for a gate applied unconditionally. For a controlled gate, the global phase of the target gate becomes a relative phase on the control. Lessons 2.4 and 2.5 build phase estimation and Shor's algorithm out of exactly this.
:::

::: lab Where this shows up
Few machines perform a CNOT directly. Each has a **native** two-qubit interaction, and the compiler builds CNOT from it with one-qubit gates on either side. Trapped ions, the descendants of the NIST experiment, use the shared motion of the ions to make a gate that couples their states, usually the one proposed by Klaus Mølmer and Anders Sørensen. Superconducting processors use a CZ, made by tuning two qubits briefly into resonance, or a cross-resonance gate, made by driving one qubit at the frequency of its neighbour. Neutral-atom machines use a CZ made by exciting atoms to large Rydberg states that block each other.

On every platform, two-qubit gates are slower and less accurate than one-qubit gates, and on many chips each qubit can act only on its neighbours. That is why compilers work hard to cut the number of two-qubit gates and SWAPs, and why "two-qubit gate fidelity" is the first number quoted for any new machine.
:::

## Summary

- $n$ qubits have $2^n$ amplitudes, one per bit string. In this course qubit 1 is the top wire and the leftmost label.
- A circuit is read left to right. A one-qubit gate on one wire acts on each pair of amplitudes that differ only in that qubit. In a matrix product the first gate stands on the right.
- CNOT maps $\ket{a}\ket{b}$ to $\ket{a}\ket{a \oplus b}$. It is its own inverse, it copies basis bits onto $\ket{0}$, and on $\ket{+}\ket{0}$ it makes an entangled state.
- With the target in $\ket{-}$, a CNOT kicks a sign back onto the control. Surrounded by H gates it reverses direction.
- C-$U$ applies $U$ when the control is 1. CZ is symmetric; three CNOTs make a SWAP. A global phase on $U$ becomes a phase gate on the control of C-$U$.
- Hardware has native two-qubit gates, and compilers translate CNOT into them.

## Exercises

::: exercise 1 · Warm-up
Starting from $\ket{00}$, apply X to qubit 1, then H to qubit 2. Write the result as a sum of basis states and as a product.

::: solution
X on qubit 1 gives $\ket{10}$. H on qubit 2 acts on the pair $(c_{10}, c_{11}) = (1, 0)$, making it $\left(\frac{1}{\sqrt2}, \frac{1}{\sqrt2}\right)$. The result is $\frac{1}{\sqrt2}\left(\ket{10} + \ket{11}\right) = \ket{1}\ket{+}$.
:::
:::

::: exercise 2 · Warm-up
Apply CNOT, with qubit 1 as control, to $\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$. Is the input a product state? Is the output?

::: solution
CNOT swaps the amplitudes of $\ket{10}$ and $\ket{11}$: the output is $\frac12\left(\ket{00} + \ket{01} - \ket{10} + \ket{11}\right)$. A two-qubit state $\sum c_{ab}\ket{ab}$ is a product exactly when $c_{00}c_{11} = c_{01}c_{10}$. For the input, $c_{00}c_{11} = -\frac14$ and $c_{01}c_{10} = \frac14$: not a product, so the input is entangled. For the output, $\frac14$ against $-\frac14$: also entangled.
:::
:::

::: exercise 3 · Core
Compute $\text{CNOT}\,\ket{-}\ket{-}$ and $\text{CNOT}\,\ket{-}\ket{+}$, with qubit 1 as control. In which of the four cases $\ket{\pm}\ket{\pm}$ does the control change?

::: solution
With the target in $\ket{+}$, X does nothing at all, so $\text{CNOT}\ket{-}\ket{+} = \ket{-}\ket{+}$. With the target in $\ket{-}$, X gives a factor $-1$ on the $\ket{1}$ part of the control, which turns $\ket{-}$ into $\ket{+}$: $\text{CNOT}\ket{-}\ket{-} = \ket{+}\ket{-}$. The control changes whenever the target is $\ket{-}$, and never when it is $\ket{+}$.
:::
:::

::: exercise 4 · Core
Show that CZ is the matrix $\text{diag}(1, 1, 1, -1)$, and check that $(I \otimes H)\,\text{CNOT}\,(I \otimes H) = \text{CZ}$ by following the four basis states.

::: solution
CZ applies Z to the target when the control is 1, so only $\ket{11}$ changes, to $-\ket{11}$: the matrix is $\text{diag}(1, 1, 1, -1)$. For the circuit, take $\ket{a}\ket{b}$. The first H turns the target into $H\ket{b}$. If $a = 0$, the CNOT does nothing and the second H undoes the first: $\ket{0}\ket{b}$. If $a = 1$, the CNOT applies X between the two H gates, and $HXH = Z$: $\ket{1}Z\ket{b} = (-1)^b\ket{1}\ket{b}$. Only $\ket{11}$ picks up a sign, which is CZ.
:::
:::

::: exercise 5 · Core
Three CNOTs make a SWAP. Use this to swap the states $\ket{+}$ and $\ket{0}$ in the widget: prepare $\ket{+}\ket{0}$, apply the three CNOTs, and check the final amplitudes against $\ket{0}\ket{+}$.

::: solution
Prepare with H on qubit 1: the state is $\frac{1}{\sqrt2}(\ket{00} + \ket{10})$. After the three CNOTs the widget shows $\frac{1}{\sqrt2}(\ket{00} + \ket{01}) = \ket{0}\ket{+}$. By hand: CNOT 1→2 gives $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$; CNOT 2→1 gives $\frac{1}{\sqrt2}(\ket{00} + \ket{01})$; CNOT 1→2 leaves it, since the control is 0 in both terms.
:::
:::

::: exercise 6 · Challenge
Apply CNOT and controlled-$R_x(180°)$, each with qubit 1 as control, to $\ket{+}\ket{0}$. Show that the two results are different states, and that controlled-$R_x(180°)$ equals CNOT followed by $S^\dagger$ on qubit 1.

::: solution
CNOT gives $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$. $R_x(180°) = -iX$, so the controlled version gives $\frac{1}{\sqrt2}\left(\ket{00} - i\ket{11}\right)$. The two differ by a relative phase between their terms, so they are different states: an H on each qubit followed by measurement tells them apart. In general, controlled-$(e^{i\gamma}V)$ is controlled-$V$ followed by $\text{diag}(1, e^{i\gamma})$ on the control. Here $\gamma = -90°$, and $\text{diag}(1, e^{-i\,90°}) = \text{diag}(1, -i) = S^\dagger$.
:::
:::

::: exercise 7 · Challenge
Prove that $(H \otimes H)\,\text{CNOT}_{1\to2}\,(H \otimes H) = \text{CNOT}_{2\to1}$. Hint: find what $\text{CNOT}_{1\to2}$ does to the four states $\ket{\pm}\ket{\pm}$.

::: solution
From Exercise 3 and the text: $\ket{\pm}\ket{+}$ are unchanged, and with the target in $\ket{-}$ the control swaps between $\ket{+}$ and $\ket{-}$. Label $\ket{+}$ as "0" and $\ket{-}$ as "1": then $\text{CNOT}_{1\to2}$ flips the first label when the second is 1. That is $\text{CNOT}_{2\to1}$ written in the X basis. The gates $H \otimes H$ translate between the bases, taking $\ket{a}\ket{b}$ to the X-basis state labelled $a$, $b$ and back. So the sandwich acts on $\ket{a}\ket{b}$ by flipping $a$ when $b$ is 1, which is $\text{CNOT}_{2\to1}$.
:::
:::
