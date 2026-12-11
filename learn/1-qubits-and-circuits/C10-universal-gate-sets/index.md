---
id: C10
title: Universal gate sets
slug: universal-gate-sets
headline: ["Infinitely many gates.", "Three of them reach the rest."]
dek: "A quantum computer offers a short menu of gates, yet algorithms ask for any turn of the Bloch sphere at any angle. In 1995 two results settled how the menu covers the rest: one-qubit gates with CNOT build every operation exactly, and a small finite set comes as close as you like with short sequences. This lesson proves the first, shows why H and T reach every turn, and explains why the number of T gates is the price an error-corrected machine pays."
keywords: ["universal gate set", "universality", "Clifford+T", "T gate", "T-count", "Solovay-Kitaev theorem", "gate synthesis", "approximation", "controlled-U", "group commutator", "Ross-Selinger", "magic states", "compilation"]
level: L1
minutes: 40
date: 2026-12-08
before: "Lesson 1.4 for gates as turns of the Bloch sphere and the Euler decomposition, and Lesson 1.5 for CNOT and controlled gates."
prereqs: [C05, C04]
objectives:
  - State what makes a gate set universal, exactly or approximately, and why a finite set can only be approximately universal
  - Build any controlled one-qubit gate from CNOTs and one-qubit gates, and outline why one-qubit gates with CNOT build everything
  - Show that H and T generate turns about two different axes by angles that never repeat, so they approximate every one-qubit gate
  - Explain how the Solovay-Kitaev recursion keeps sequences short, and why T-count is the cost measure of error-corrected machines
posts: [gpu-in-the-loop]
reading:
  - ref: nielsen-chuang
    where: "Section 4.3, Controlled operations; Section 4.5, Universal quantum gates; Appendix 3"
    why: "The controlled-U construction, the H and T argument, the proof that errors add, and a proof of the Solovay-Kitaev theorem."
  - ref: barenco-1995
    where: "Sections 1 to 5"
    why: "The paper that showed one-qubit gates and CNOT are universal, with the constructions of multiply-controlled gates."
  - ref: dawson-nielsen-2005
    where: "Sections 1 to 4"
    why: "The Solovay-Kitaev algorithm written as short pseudocode, with the analysis behind its exponents. The widget runs this algorithm."
  - ref: ross-selinger-2016
    where: "Section 1"
    why: "The near-optimal method for z-rotations used by today's compilers, with the counting argument for its T-count."
quiz:
  - q: "Which gate set can build every operation on any number of qubits exactly?"
    options: ["All one-qubit gates together with CNOT", "All one-qubit gates", "H and T", "CNOT and SWAP"]
    answer: 0
    why: "One-qubit gates alone never entangle, and CNOT with SWAP only permutes basis states. Barenco and colleagues showed that one-qubit gates plus CNOT are enough for everything."
  - q: "Why can no circuit of H, T and CNOT equal $R_z(10°)$ exactly?"
    options: ["Because $R_z(10°)$ is not unitary", "There are only countably many circuits, and their entries come from a narrow set of numbers that misses most angles", "Because H and T do not commute", "It can, with enough T gates"]
    answer: 1
    why: "A finite set gives finitely many circuits of each length, so a list of circuits that misses almost every angle. It can still come arbitrarily close."
  - q: "Each of 1,000 gates is replaced by an approximation with a leftover turn of at most 0.001°. What can you guarantee about the whole circuit?"
    options: ["Nothing", "It is within 1°", "It is within 0.001°", "It is within 0.03°, because errors add like random steps"]
    answer: 1
    why: "Leftover turns add at worst: the circuit is within the sum of the gate errors. Random errors often grow more slowly, but the guarantee is the sum."
  - q: "According to the Solovay-Kitaev theorem, how does the length of the sequence grow as the target error $\\varepsilon$ shrinks?"
    options: ["Like $1/\\varepsilon$", "Like $1/\\varepsilon^3$", "It does not grow", "Like a power of $\\log(1/\\varepsilon)$"]
    answer: 3
    why: "Each level of the recursion multiplies the length by 5 and raises the error to about the power 3/2, which gives a length of order $\\log^{3.97}(1/\\varepsilon)$ in the version of Dawson and Nielsen."
  - q: "Why do resource estimates for error-corrected machines count T gates?"
    options: ["Clifford gates such as H, S and CNOT are cheap to protect, while each T gate needs a specially prepared magic state", "T gates are the slowest to compile", "T gates cannot be simulated", "T gates cause the most decoherence on today's hardware"]
    answer: 0
    why: "In the leading error-correcting codes the Clifford gates are comparatively easy, and the T gate is the expensive ingredient, covered in Part 4."
---

In 1995 the logician Robert Solovay announced a theorem on an email discussion list. It said that a fixed handful of one-qubit gates can approximate every one-qubit gate, and that the approximation stays short: the number of gates grows only like a power of the logarithm of the precision. No paper followed. In 1997 Alexei Kitaev outlined a proof, for any number of dimensions, in a review of quantum computation, and Solovay then announced that he had generalized his proof in the same way. The result is called the Solovay–Kitaev theorem, and it stands behind every compiler that turns an algorithm into the gates of an error-corrected machine.
{: .lead-in }

In March of the same year, nine researchers in Europe and North America posted a paper titled *Elementary gates for quantum computation*. It showed that one-qubit gates together with a single two-qubit gate, the CNOT of Lesson 1.5, are enough to build any operation on any number of qubits.

Between them the two results answer a question every machine faces. Hardware offers a short menu, while algorithms ask for turns at arbitrary angles and operations on many qubits at once. This lesson shows how the menu covers the rest, and what it costs.

## What "universal" means

::: definition Universal gate sets
A set of gates is **universal** if every unitary operation on any number of qubits equals a circuit built from gates in the set. It is **approximately universal** if every unitary can be matched to within any error $\varepsilon > 0$ that you choose.
:::

The two notions differ for a simple reason. A set with infinitely many gates, such as "all one-qubit turns plus CNOT", can be exactly universal. A finite set, such as H, T and CNOT, cannot: there are finitely many circuits of each length, so the list of all circuits is countable, while the turns $R_z(\theta)$ alone come in a continuum. Most angles are never hit exactly. The question for a finite set is how closely, and with how many gates, it gets.

## One-qubit gates and CNOT build everything

The first step is a controlled version of any one-qubit gate. Lesson 1.4 showed that every one-qubit gate can be written with Euler angles as

$$ U = e^{i\alpha} R_z(\beta)\, R_y(\gamma)\, R_z(\delta). $$

Define three one-qubit gates

$$ A = R_z(\beta)\, R_y(\tfrac{\gamma}{2}), \qquad B = R_y(-\tfrac{\gamma}{2})\, R_z(-\tfrac{\delta + \beta}{2}), \qquad C = R_z(\tfrac{\delta - \beta}{2}). $$

Their product is $ABC = R_z(\beta) R_z(-\tfrac{\delta + \beta}{2}) R_z(\tfrac{\delta - \beta}{2}) = I$, because the two $R_y$ cancel and the $R_z$ angles add to zero. Sandwiching between X flips the sign of each angle, since $X R_y(\theta) X = R_y(-\theta)$ and $X R_z(\theta) X = R_z(-\theta)$. So $XBX = R_y(\tfrac{\gamma}{2}) R_z(\tfrac{\delta + \beta}{2})$ and

$$ A\,X B X\,C = R_z(\beta)\, R_y(\gamma)\, R_z(\delta) = e^{-i\alpha}\, U. $$

Now run the circuit: $C$ on the target, a CNOT, $B$ on the target, a second CNOT, then $A$. When the control is 0 the CNOTs do nothing and the target receives $ABC = I$. When the control is 1 it receives $AXBXC$, which is $U$ up to the phase $e^{-i\alpha}$. Lesson 1.5 showed that a phase applied only when the control is 1 is a gate on the control itself, here the phase gate with angle $\alpha$.

::: result Controlled gates from CNOT
Every controlled one-qubit gate, controlled-$U$, can be built from two CNOTs and at most four one-qubit gates: $C$, $B$ and $A$ on the target, and a phase gate on the control.
:::

From there the construction climbs in two more steps, which we only outline. Gates with two controls, such as the Toffoli gate, are built from controlled one-qubit gates; the textbook Toffoli circuit uses six CNOTs and seven T or T† gates. And any unitary on $n$ qubits can be factored into gates that act on just two of the $2^n$ basis states at a time, each of which is a one-qubit gate with many controls once the basis states are relabelled. Putting the pieces together gives the theorem of Barenco and colleagues.

::: result One-qubit gates and CNOT are universal
Every unitary on any number of qubits can be built exactly from one-qubit gates and CNOT.
:::

::: pitfall "Universal means every algorithm runs fast"
Universality promises that a circuit exists. It says nothing about its length. A unitary on $n$ qubits, up to its global phase, has $4^n - 1$ real parameters. Each one-qubit gate brings 3 and CNOT none, so almost every unitary needs at least $(4^n - 1)/3$ one-qubit gates. For 10 qubits that is 349,525. The algorithms worth running are the rare unitaries with short circuits.
:::

## A finite set can only come close

To talk about "close", we need a measure of error. Lesson 1.4 showed that every one-qubit gate is a turn of the Bloch sphere. If $V$ approximates $U$, then $V U^\dagger$ is the turn that takes the ideal output to the actual one.

::: definition Leftover turn
The error of an approximation $V$ to $U$ is the angle $\delta$ of the turn $V U^\dagger$, ignoring global phase. Every Bloch vector ends within the angle $\delta$ of where $U$ would have put it.
:::

Errors of this kind add. Suppose $V_1 \approx U_1$ and $V_2 \approx U_2$. The angle of a turn does not change when both gates are multiplied by the same gate, so

$$ \delta(V_2 V_1,\; U_2 U_1) \;\le\; \delta(V_2 V_1,\; V_2 U_1) + \delta(V_2 U_1,\; U_2 U_1) \;=\; \delta(V_1, U_1) + \delta(V_2, U_2). $$

The same holds for any number of gates.

::: result Errors add
If each gate of a circuit is replaced by an approximation within $\delta_j$, the whole circuit is within $\sum_j \delta_j$.
:::

This tells a compiler what it must deliver. An algorithm with $10^6$ rotations that must be accurate to $0.01$ radians overall can afford $10^{-8}$ radians per rotation. The question is how many gates from a finite set such precision costs.

## H and T reach every turn

The gates H and T are a natural finite choice. Lesson 1.4 showed that T is a turn by 45° about $z$, up to phase, and $HTH$ is the same turn about $x$, because H swaps the $x$ and $z$ axes. Apply them one after the other. Writing $c = \cos\frac{\pi}{8}$ and $s = \sin\frac{\pi}{8}$,

$$ T \cdot HTH \;\propto\; (c\,I - i s Z)(c\,I - i s X) \;=\; c^2 I - i\,\big(cs\,X + s^2\,Y + cs\,Z\big), $$

using $ZX = iY$. This is a turn by an angle $\theta$ with $\cos\frac{\theta}{2} = \cos^2\frac{\pi}{8}$, so $\theta \approx 62.8°$, about the axis $\vec n$ along $(c, s, c)$. One can show that $\theta$ is an irrational fraction of a full turn (Nielsen and Chuang, Section 4.5.3). Then the powers of this turn never repeat, and a pigeonhole argument finishes the job: among the first $N$ powers, two of the angles lie within $360°/N$ of each other on the circle, so some power is a turn about $\vec n$ by less than $360°/N$. Repeating that small turn reaches every angle about $\vec n$ to within $360°/N$.

Conjugating by H gives a second axis. Since H swaps $X$ and $Z$ and sends $Y$ to $-Y$, the gate $H\,(T \cdot HTH)\,H$ turns by the same $\theta$ about $\vec m$ along $(c, -s, c)$. Turns about two different axes combine into every turn, as the Euler decomposition of Lesson 1.4 does with $y$ and $z$. So products of H and T approximate every one-qubit gate, and with CNOT and the previous section, every unitary on any number of qubits.

::: result H, T and CNOT are approximately universal
Every unitary on any number of qubits can be approximated to any accuracy by circuits of H, T and CNOT.
:::

The proof is honest but slow. The pigeonhole step needs about $360°/\delta$ powers to reach accuracy $\delta$, so this construction gives sequences whose length grows like $1/\delta$. For $\delta = 10^{-8}$ radians that is hopeless.

## Short sequences: the Solovay–Kitaev recursion

Solovay and Kitaev showed that the length only needs to grow like a power of $\log(1/\varepsilon)$. Dawson and Nielsen wrote the proof as a short recursive algorithm, which runs as follows.

1. **A table of short sequences.** List every distinct gate that H, T and T† make with at most some fixed number of gates. For any target, the nearest entry is a rough approximation within some $\varepsilon_0$.
2. **Correct the leftover turn.** Given an approximation $U_0$ of the target $U$, the leftover $\Delta = U U_0^\dagger$ is a small turn by an angle $\delta$. Write it as a **group commutator** $\Delta = V W V^\dagger W^\dagger$ of two turns by an angle $\varphi$ of about $\sqrt{\delta}$. This is possible because the commutator of two small turns about perpendicular axes is a turn by about $\varphi^2$ about the third axis.
3. **Recurse.** Approximate $V$ and $W$ by the same procedure one level down and return $V W V^\dagger W^\dagger U_0$.

The trick is in step 3. The errors in $V$ and $W$ cancel to first order in the commutator, because each appears once with its inverse. What survives is a product of their error and the size of $V$ and $W$, about $\varepsilon \cdot \sqrt{\varepsilon}$. Each level therefore turns an error $\varepsilon$ into roughly $\varepsilon^{3/2}$, while the length grows by a factor of 5, for the five pieces $U_0, V, W, V^\dagger, W^\dagger$.

::: result The Solovay–Kitaev theorem
For a finite set of one-qubit gates that contains the inverse of each gate and whose products come arbitrarily close to every gate, any one-qubit gate can be approximated within $\varepsilon$ by a sequence of $O(\log^c(1/\varepsilon))$ gates. In the algorithm of Dawson and Nielsen, $c \approx 3.97$, and the sequence is found in time $O(\log^{2.71}(1/\varepsilon))$.
:::

The exponent comes straight from the two factors: after $k$ levels the length is $5^k$ times the table's and the error is about $\varepsilon_0^{(3/2)^k}$, so the length grows like $\log^{\ln 5 / \ln 1.5}(1/\varepsilon) = \log^{3.97}(1/\varepsilon)$.

<figure class="wg-fig">
<div class="wg" data-widget="approx"><p class="wg-alt">Interactive approximation of a one-qubit gate with H, T and T dagger. The target is a z-rotation by an angle set with a slider, or a random turn. One slider sets the longest sequence searched, from 0 to 20 gates, and a readout shows the smallest error among all those sequences and how many distinct gates they make. Buttons choose a Solovay-Kitaev level from 0 to 4, and a readout shows that level's error and gate count, with the sequence written out. A chart with logarithmic axes plots error against number of gates for both methods.</p></div>
<figcaption><b>Try it.</b> Slide the search length from 0 to 20 and watch the grey curve: tens of thousands of sequences get you only a few degrees. Then step through the Solovay–Kitaev levels. Set θ to 45° or 90° to find gates that H and T hit exactly, and try a few random turns.</figcaption>
</figure>

## The fewest T gates

Solovay–Kitaev works for any gate set, which is its strength and also why it is not the end of the story. On an error-corrected machine the gates H, S and CNOT, together called the **Clifford gates**, are comparatively cheap to protect, while each T gate consumes a specially prepared resource, a **magic state**, that is costly to make (Part 4). The cost of a circuit is then measured by its **T-count**, the number of T and T† gates, with Clifford gates treated as free.

Counting shows how low the T-count can go. Listing all distinct one-qubit gates, up to global phase, that Clifford gates and at most $n$ T gates can make gives exactly $24 \times (3 \cdot 2^n - 2)$: the 24 one-qubit Clifford gates for $n = 0$, 72 more with one T, and twice as many new gates with each further T. On the other side, the turns within $\delta$ of a given turn take up a fraction of all turns that shrinks like $\delta^3$, because the space of turns is three-dimensional (three Euler angles). To have a gate within $\delta$ of every target, the list must be at least of order $\delta^{-3}$ long, so $2^n \gtrsim \delta^{-3}$ and

$$ n \;\gtrsim\; 3 \log_2 \frac{1}{\delta}. $$

In 2016 Neil Ross and Peter Selinger gave an algorithm that comes within a small margin of this count for z-rotations: in the typical case it uses $3 \log_2(1/\varepsilon) + O(\log\log(1/\varepsilon))$ T gates, where $\varepsilon$ is the error measured with the operator norm, which for small errors is about half the leftover turn. It relies on number theory rather than search. For $\varepsilon = 10^{-10}$ the count is about $3 \times 33.2 \approx 100$ T gates, far fewer than Solovay–Kitaev produces.

::: pitfall "With H and T approximately universal, CNOT is not needed"
H and T are approximately universal for one qubit. On several qubits, one-qubit gates never create entanglement, so a two-qubit gate such as CNOT is still required.
:::

::: pitfall "Small errors per gate do not matter"
They add. For a circuit of 10,000 gates, each accurate to 0.1°, the worst-case bound is 1,000°, which guarantees nothing at all. Precision per gate must be set by the length of the whole circuit.
:::

::: lab Where this shows up
On today's machines, without error correction, continuous rotations are native: superconducting processors apply $R_z(\theta)$ for any angle by shifting the phase of later pulses, the virtual Z gate of Lesson 1.4. Compilers translate a circuit into each machine's native gates without any need for Solovay–Kitaev.

On error-corrected machines the menu becomes finite, and T gates dominate the bill. The textbook Toffoli circuit uses seven T or T† gates. In the [GPU-in-the-loop experiment](/posts/gpu-in-the-loop/) a logical Toffoli on a trapped-ion machine ran exactly so: seven T steps, each consuming a magic state and each ending at a fork where the machine decided, from decoded error signals, whether to apply an extra correction. Resource estimates for large algorithms are therefore quoted in T gates or Toffoli gates, and each arbitrary-angle rotation in an algorithm is replaced by a T-count found with methods like that of Ross and Selinger. Lesson 1.11 picks up the measurements and decisions; Part 4 covers magic states.
:::

## Summary

- A gate set is universal if it builds every unitary exactly, and approximately universal if it comes within any chosen error. A finite set can only be approximately universal.
- Controlled-$U$ needs two CNOTs and four one-qubit gates. With further steps, one-qubit gates and CNOT build every unitary on any number of qubits (Barenco and colleagues, 1995). Most unitaries still need about $4^n/3$ gates.
- Error is measured by the leftover turn, and errors add along a circuit.
- $T \cdot HTH$ is a turn by an irrational fraction of a full turn, and conjugating by H gives a second axis. So H and T approximate every one-qubit gate, and with CNOT every unitary.
- Solovay–Kitaev builds approximations of length $O(\log^{3.97}(1/\varepsilon))$ by correcting leftover turns with group commutators. Counting shows at least about $3\log_2(1/\delta)$ T gates are needed, and Ross and Selinger come within a small margin of that for z-rotations.

## Exercises

::: exercise 1 · Warm-up
Show that $T^2 = S$, $T^4 = Z$ and $T^8 = I$. Which rotations $R_z(\theta)$ can powers of T produce exactly, up to global phase?

::: solution
$T = \mathrm{diag}(1, e^{i\pi/4})$, so $T^k = \mathrm{diag}(1, e^{ik\pi/4})$. For $k = 2$ that is $\mathrm{diag}(1, i) = S$, for $k = 4$ it is $\mathrm{diag}(1, -1) = Z$, and for $k = 8$ it is $I$. Since $\mathrm{diag}(1, e^{i\theta}) = e^{i\theta/2} R_z(\theta)$, powers of T give exactly the rotations $R_z(\theta)$ with $\theta$ a multiple of 45°.
:::
:::

::: exercise 2 · Warm-up
An algorithm contains 5,000 rotation gates, and the whole circuit must be within 0.5° of ideal. How accurate must each approximated rotation be, if you rely on the worst-case bound?

::: solution
Errors add, so it is enough that each is within $0.5° / 5000 = 10^{-4}$ degrees, about $1.7 \times 10^{-6}$ radians.
:::
:::

::: exercise 3 · Core
Use the controlled-$U$ construction for $U = R_y(\gamma)$. Find $\alpha, \beta, \gamma, \delta$ and the gates $A$, $B$, $C$, and check by hand that $ABC = I$ and $AXBXC = R_y(\gamma)$.

::: solution
Here $\alpha = \beta = \delta = 0$, so $A = R_y(\gamma/2)$, $B = R_y(-\gamma/2)$ and $C = I$. Then $ABC = R_y(\gamma/2) R_y(-\gamma/2) = I$. And $XBX = R_y(\gamma/2)$, so $AXBXC = R_y(\gamma/2) R_y(\gamma/2) = R_y(\gamma)$. No phase gate on the control is needed. The circuit is: CNOT, $R_y(-\gamma/2)$ on the target, CNOT, $R_y(\gamma/2)$ on the target.
:::
:::

::: exercise 4 · Core
For three qubits, how many one-qubit gates does almost every unitary need? Two one-qubit gates in a row on the same wire can be merged into one. Use this to show that such a circuit needs at least 9 CNOTs.

::: solution
There are $4^3 - 1 = 63$ real parameters and each one-qubit gate brings 3, so at least 21 one-qubit gates. Without CNOTs, the one-qubit gates merge into at most one per wire, 3 in all. Each CNOT touches two wires, so after it at most two new one-qubit gates can stand without merging, one on each of its wires. With $k$ CNOTs there are at most $3 + 2k$ useful one-qubit gates, and $3 + 2k \ge 21$ requires $k \ge 9$. A finer count, which also uses that some turns slide through a CNOT, raises this bound further.
:::
:::

::: exercise 5 · Core
Check the turn $T \cdot HTH$: find its angle $\theta$ to the nearest degree and its axis as a unit vector. Then find the axis of $H\,(T \cdot HTH)\,H$.

::: solution
With $c = \cos 22.5° \approx 0.924$ and $s = \sin 22.5° \approx 0.383$, the identity part is $c^2 \approx 0.854 = \cos\frac{\theta}{2}$, so $\frac{\theta}{2} \approx 31.4°$ and $\theta \approx 63°$. The axis is $(cs, s^2, cs)$ normalized, that is $(c, s, c)/\sqrt{2c^2 + s^2} \approx (0.679, 0.281, 0.679)$. Conjugating by H swaps the $x$ and $z$ components and flips $y$: $(0.679, -0.281, 0.679)$.
:::
:::

::: exercise 6 · Challenge
Justify the step "the angle of a turn does not change when both gates are multiplied by the same gate": show that $\delta(GV, GU) = \delta(V, U)$ and $\delta(VG, UG) = \delta(V, U)$ for any gate $G$. Then extend the two-gate bound to $m$ gates.

::: solution
$\delta(V, U)$ is the angle of $V U^\dagger$. For left multiplication, $(GV)(GU)^\dagger = G\, V U^\dagger G^\dagger$, a turn conjugated by $G$: the same angle about a rotated axis. For right multiplication, $(VG)(UG)^\dagger = V G G^\dagger U^\dagger = V U^\dagger$, the same turn. For $m$ gates, induct: $\delta(V_m \cdots V_1, U_m \cdots U_1) \le \delta(V_m \cdot V_{m-1} \cdots V_1, V_m \cdot U_{m-1} \cdots U_1) + \delta(V_m \cdot U_{m-1} \cdots U_1, U_m \cdot U_{m-1} \cdots U_1)$. The first term equals $\delta(V_{m-1} \cdots V_1, U_{m-1} \cdots U_1)$ and the second equals $\delta(V_m, U_m)$; apply the induction hypothesis to the first.
:::
:::

::: exercise 7 · Challenge
For turns of the Bloch sphere chosen uniformly at random, the chance that the angle is at most $\delta$ is $(\delta - \sin\delta)/\pi$, about $\delta^3 / (6\pi)$ for small $\delta$. Combine this with the count $24 \times (3 \cdot 2^n - 2)$ to estimate the smallest T-count $n$ for which some gate could lie within $\delta = 10^{-6}$ radians of every target. Compare with $3 \log_2(1/\delta)$.

::: solution
Each listed gate covers a fraction about $\delta^3 / (6\pi)$ of all turns, so covering everything needs at least $6\pi / \delta^3$ gates. For large $n$ the count is about $72 \cdot 2^n$, so $2^n \ge 6\pi / (72\, \delta^3) \approx 0.26 \times 10^{18}$, which gives $n \ge \log_2 0.26 + 3 \log_2 10^6 \approx -1.9 + 59.8 \approx 58$. The formula $3\log_2(1/\delta)$ gives about 60: the constant changes little, and the $3\log_2$ term is the whole story.
:::
:::
