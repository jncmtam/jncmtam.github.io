---
id: C03
title: Measurement and bases
slug: measurement-and-bases
headline: ["Up, then sideways, then up.", "Half come back down."]
dek: "In February 1922 a magnet in Frankfurt split a beam of silver atoms cleanly in two. Chain three such magnets, upright, sideways, upright, and half of the atoms that were sorted as up come out down. This lesson explains what a measurement asks a qubit, how to ask it along any axis, and why the answer erases the previous one."
keywords: ["measurement", "basis", "measurement basis", "computational basis", "X basis", "Y basis", "projective measurement", "collapse", "Born rule", "Stern-Gerlach", "expectation value", "observable", "tomography", "readout", "distinguishing states"]
level: L1
minutes: 40
date: 2026-12-08
before: "Lesson 1.2: the Bloch sphere, and the rule that states an angle Θ apart agree with probability cos²(Θ/2). Inner products from Lesson 0.2 and averages from Lesson 0.5 help."
prereqs: [C02, F05]
objectives:
  - Describe a measurement of one qubit as a choice between two opposite points of the Bloch sphere, and compute its probabilities
  - Say what state a qubit is left in after a measurement, and predict the outcome of a chain of measurements along different axes
  - Measure along $x$, $y$ or any axis on hardware that only reads 0 or 1, by placing the right gate before the readout
  - Rebuild a qubit's Bloch vector from the averages of many measurements, and explain why one copy is never enough
posts: []
reading:
  - ref: feynman-iii
    where: "Chapter 5, Spin One; Chapter 6, Spin One-Half"
    why: "Feynman chains Stern-Gerlach magnets turned at different angles and works out the amplitudes for each beam, the argument this lesson follows."
  - ref: nielsen-chuang
    where: "Section 2.2.3, Quantum measurement; Section 2.2.5, Projective measurements"
    why: "The general postulate of measurement, with projective measurements and expectation values defined in full."
  - ref: gerlach-stern-1922-en
    where: "The whole paper, four pages"
    why: "An English translation of the 1922 report. The figure of the split silver trace is on the last page."
  - ref: friedrich-herschbach-2003
    where: "The article"
    why: "A historian and a Nobel chemist retell how the experiment was done, including the cigar, and why its interpretation had to wait for spin."
  - ref: watrous-basics
    where: "Lesson 1, Single systems"
    why: "Measurements in the standard basis and in other bases, set out with clean notation and small examples."
quiz:
  - q: "A qubit in $\\ket{+}$ is measured in the standard basis and gives 1. It is measured in the standard basis again straight away. What is the chance of 1 this time?"
    options: ["$\\frac12$", "1", "0", "$\\frac14$"]
    answer: 1
    why: "The first measurement left the qubit in $\\ket{1}$. Measuring the same basis again repeats the answer with certainty."
  - q: "A quantum computer can only read 0 or 1. Which gate placed before the readout turns it into a measurement along $x$, with 0 meaning $\\ket{+}$?"
    options: ["X", "Z", "H", "S"]
    answer: 2
    why: "H swaps $\\ket{+}$ with $\\ket{0}$ and $\\ket{-}$ with $\\ket{1}$, so a 0 after H means the qubit was found at $\\ket{+}$."
  - q: "A state's arrow makes an angle of 60° with a measurement axis. What is the probability of the answer at the near end of that axis?"
    options: ["0.5", "0.25", "0.75", "0.6"]
    answer: 2
    why: "The rule is $\\cos^2\\frac{\\Theta}{2} = \\cos^2 30° = \\frac34$."
  - q: "Many copies of a state are measured along $x$, scoring $+1$ for $\\ket{+}$ and $-1$ for $\\ket{-}$. What does the average score approach?"
    options: ["The probability of $\\ket{+}$", "The $x$ component of the state's Bloch vector", "Zero, for every state", "The angle $\\varphi$"]
    answer: 1
    why: "The average is $P(+) - P(-) = \\frac{1+x}{2} - \\frac{1-x}{2} = x$. Averages along $x$, $y$ and $z$ together give the whole arrow."
  - q: "Silver atoms sorted as up by an upright magnet pass a sideways magnet, and those sorted right pass a second upright magnet. What share of them come out down?"
    options: ["None", "A quarter", "Half", "All"]
    answer: 2
    why: "The sideways magnet leaves each atom pointing right, on the equator of the sphere, which is 90° from both poles. The upright magnet then gives up or down with equal chance."
---

In February 1922, in a laboratory in Frankfurt, Walther Gerlach sent a thin beam of silver atoms between the poles of a magnet shaped so that its field grew sharply from one pole to the other, and let the atoms land on a glass plate. Each silver atom behaves like a tiny bar magnet. If its axis could point any which way, as a compass needle can, the magnet would push each atom up or down by any amount in between, and the trace on the plate would be a smear. The trace was two separate lines with a gap between them. Every atom had been pushed fully up or fully down.
{: .lead-in }

The experiment had been Otto Stern's idea, and it had taken the two men many months of failed runs. Bretislav Friedrich and Dudley Herschbach, who reconstructed the story in 2003, report that an early trace became visible only thanks to Stern's cheap cigars: sulfur on his breath turned the faint silver deposit into black silver sulfide. When the clean split appeared, Gerlach mailed Niels Bohr a postcard with a photograph of it. "We congratulate you on the confirmation of your theory," it said. The reason was wrong. The two-way split comes from the spin of the electron, an idea George Uhlenbeck and Samuel Goudsmit proposed in 1925. The result stood.

Now take only the atoms that went up and send them through a second magnet turned on its side. They split again, half to the left and half to the right. Keep the ones that went right and send them through a third magnet, upright like the first. Every one of these atoms was sorted as up two magnets ago. Half of them now come out down. Take the sideways magnet away and none do.

Textbooks from Feynman's Lectures onwards use this chain of magnets to show what a measurement does. The spin of a silver atom is a qubit, and by the end of this lesson you will be able to predict every beam in the chain and run the same chain on a quantum computer.

## A measurement asks which of two opposite points

Lesson 1.2 drew every state of a qubit as an arrow on the Bloch sphere, and found that states at opposite points are the ones a measurement can always tell apart. A measurement of one qubit is built on such a pair. It asks the qubit a question with two possible answers, and the two answers are two opposite points of the sphere.

::: definition Measurement in a basis
A **basis** of one qubit is a pair of perpendicular states $\ket{b_0}$ and $\ket{b_1}$, which sit at opposite ends of a diameter of the Bloch sphere. **Measuring in that basis** gives the answer $k$ with probability

$$ P(k) = \abs{\langle b_k|\psi\rangle}^2, $$

and leaves the qubit in the state $\ket{b_k}$.
:::

Three bases have names, one for each axis of the sphere:

<div class="table-wrap" markdown="1">

| Basis | The two answers | Axis of the sphere | Another name |
|---|---|---|---|
| Standard, or computational | $\ket{0}$, $\ket{1}$ | $z$ | the Z basis |
| Hadamard | $\ket{+}$, $\ket{-}$ | $x$ | the X basis |
| Circular | $\ket{+i}$, $\ket{-i}$ | $y$ | the Y basis |

</div>

Lesson 1.1 measured only in the standard basis, where $\langle 0|\psi\rangle = \alpha$ and $\langle 1|\psi\rangle = \beta$, so the rule above is the familiar $P(0) = \abs{\alpha}^2$. Lesson 1.2 found the same probability as an angle. Both hold for every basis:

::: result The Born rule for any axis
Measure a qubit whose Bloch vector is $\vec r$ along an axis $\vec n$, a unit vector whose two ends are the answers $+$ and $-$. Then

$$ P(+) = \cos^2\frac{\Theta}{2} = \frac{1 + \vec r\cdot\vec n}{2}, \qquad P(-) = \frac{1 - \vec r\cdot\vec n}{2}, $$

where $\Theta$ is the angle between $\vec r$ and $\vec n$.
:::

The second form follows from the first because $\cos^2\frac{\Theta}{2} = \frac{1 + \cos\Theta}{2}$ and $\vec r\cdot\vec n = \cos\Theta$ for two unit vectors. It is the most useful line in this lesson: the chance of an answer is the shadow of the arrow on the measurement axis, rescaled from $[-1, 1]$ to $[0, 1]$.

Here is the first magnet of the chain. The upright magnet measures along $z$, with up as $\ket{0}$ and down as $\ket{1}$. Silver atoms leave the oven with spins in every direction, so each atom goes up or down with its own probability, and a beam of them splits roughly in half. Every atom that goes up is now in $\ket{0}$.

## The answer replaces the state

The last clause of the definition is the one that does the damage. After a measurement the qubit is no longer in $\ket{\psi}$. It sits at the point it answered. On the sphere, the arrow jumps to one end of the measurement axis, the near end with probability $\cos^2\frac{\Theta}{2}$ and the far end otherwise.

Two consequences follow at once. Measuring the same axis twice in a row gives the same answer twice, because after the first answer the arrow lies exactly on the axis and $\Theta$ is 0. That is what makes a measurement useful: the answer can be checked. And measuring a different axis next starts from the new arrow, so whatever the qubit was before the first measurement no longer matters.

Now follow one atom through the chain.

- **First magnet, upright.** The atom goes up. Its state is $\ket{0}$, the north pole.
- **Second magnet, sideways.** It measures along $x$. The north pole is 90° from both ends of the $x$ axis, so $P(\text{right}) = \cos^2 45° = \frac12$. Suppose the atom goes right. Its state is now $\ket{+}$, on the equator.
- **Third magnet, upright.** It measures along $z$ again. The arrow now lies on the equator, 90° from both poles, so $P(\text{up}) = P(\text{down}) = \frac12$.

Of the atoms that went right at the second magnet, half go down at the third. Remove the second magnet and the atoms reach the third still at the north pole, where $P(\text{down}) = \cos^2 90° = 0$. Adding a measurement in the middle made an answer possible that was impossible without it.

What matters is whether the middle answer is recorded anywhere. Lesson 1.1 showed the same thing with photons: when nothing in the world kept track of the path, the two paths interfered; when anything did, the interference was gone. A sideways magnet whose two beams were carefully merged again, with no trace of which way each atom went, would leave the atoms at the north pole. The magnets in the chain record the answer in where the atom ends up, and that record is what erases the up.

<figure class="wg-fig">
<div class="wg" data-widget="basis"><p class="wg-alt">Interactive measurement on the Bloch sphere. The qubit's state is an arrow; the measurement axis is a dashed line whose two ends are the two possible answers. A readout shows the angle between arrow and axis and the predicted probabilities, cos squared of half the angle. Buttons prepare the qubit in one of six named states, choose the axis z, x, y or any other direction, measure the qubit once, which moves the arrow to the end it answered, or measure 100 fresh copies to build up counts. A history line lists this qubit's answers in order, and a note says which gate a real quantum computer would apply before reading 0 or 1.</p></div>
<figcaption><b>Try it.</b> Run the chain of magnets. Prepare |0⟩, choose z and measure. Choose x and measure. Choose z and measure again, and read the history: the z answer can change. Then prepare |+⟩, choose x and press <i>100 fresh copies</i>; switch to z and do it again.</figcaption>
</figure>

## Hardware reads one axis, so we turn the question

Real quantum computers read their qubits in one way only. A trapped ion either glows under a laser or stays dark; a superconducting qubit shifts the frequency of a small resonator one way or the other. Either way the hardware reports 0 or 1, which is a measurement in the standard basis, along $z$.

To ask about any other axis, turn the sphere so that the axis you want points at the poles, and then read. Suppose the basis you want is $\ket{b_0} = U\ket{0}$ and $\ket{b_1} = U\ket{1}$ for some gate $U$. Apply $U^\dagger$, the gate that undoes $U$, and read 0 or 1. The probability of reading $k$ is

$$ \abs{\langle k|U^\dagger|\psi\rangle}^2 = \abs{\langle b_k|\psi\rangle}^2, $$

exactly the probability of the answer $\ket{b_k}$. The turn $U^\dagger$ carries $\ket{b_0}$ to the north pole and $\ket{b_1}$ to the south pole, and since turning the sphere keeps all angles, the qubit's angle to each answer is unchanged.

<div class="table-wrap" markdown="1">

| To measure along | Apply before reading | Then 0 means | And 1 means |
|---|---|---|---|
| $z$ | nothing | $\ket{0}$ | $\ket{1}$ |
| $x$ | $H$ | $\ket{+}$ | $\ket{-}$ |
| $y$ | $S^\dagger$, then $H$ | $\ket{+i}$ | $\ket{-i}$ |
| the axis at angles $(\theta, \varphi)$ | $R_z(-\varphi)$, then $R_y(-\theta)$ | the near end | the far end |

</div>

The $y$ row needs two gates because no single gate in the list of Lesson 1.2 swaps $\ket{+i}$ with $\ket{0}$. $S^\dagger$, a quarter turn backwards about $z$, takes $\ket{+i}$ to $\ket{+}$, and then $H$ takes $\ket{+}$ to $\ket{0}$. Exercise 3 checks the other answer.

After the readout the qubit is in $\ket{0}$ or $\ket{1}$, the turned version of the answer. If the qubit is used again, applying $U$ puts it at $\ket{b_k}$ as the definition says. Most programs measure a qubit as its last act, so this step is usually left out.

A sideways Stern-Gerlach magnet does the same job in a different way. It never turns the spin. It measures along $x$ directly, because its field points along $x$. On a chip there is one readout, and the turn has to be done by a gate.

## Averages of many answers rebuild the arrow

One measurement gives one answer, $+$ or $-$. Score the answers as $+1$ and $-1$ and average over many copies of the same state. The average approaches

$$ P(+) - P(-) = \frac{1 + \vec r\cdot\vec n}{2} - \frac{1 - \vec r\cdot\vec n}{2} = \vec r\cdot\vec n. $$

Along the three axes this gives the three components of the arrow. Measuring along $z$ averages to $z$, which Lesson 1.2 already found as $P(0) - P(1)$; along $x$ to $x$; along $y$ to $y$. In the language of Lesson 0.3, the scored measurement along $x$ is the Hermitian operator $X$, whose eigenvectors are the two answers and whose eigenvalues are the two scores, and its expectation value is $\langle\psi|X|\psi\rangle = x$.

::: result Measurements as averages
The average of the scored answers along an axis $\vec n$ is $\vec r\cdot\vec n$. In particular

$$ \langle X\rangle = x, \qquad \langle Y\rangle = y, \qquad \langle Z\rangle = z. $$

Averages along the three axes determine the Bloch vector, and with it the state.
:::

Rebuilding a state this way is called **state tomography**, after the medical scans that rebuild a body from many slices. Every average comes from a finite number of shots, so every component carries an error bar. Lesson 0.5 gives its size: a scored answer has variance $1 - c^2$, where $c$ is the true average, so after $N$ shots the standard error is $\sqrt{(1 - c^2)/N}$. A thousand shots per axis pin each component to within about 0.03.

::: example Reading an arrow from counts
A laboratory prepares a qubit 1,000 times for each axis. Along $z$ it reads 0 in 850 runs; along $x$ it gets $\ket{+}$ in 860; along $y$, $\ket{+i}$ in 502.

The averages are $z = \frac{850 - 150}{1000} = 0.70$, $x = \frac{860 - 140}{1000} = 0.72$ and $y = \frac{502 - 498}{1000} = 0.004$. Their standard errors are about $\sqrt{(1 - 0.7^2)/1000} \approx 0.023$ for $x$ and $z$, and about 0.032 for $y$, so $y$ is zero within its error bar.

The arrow lies in the $x$-$z$ plane, tilted $\theta = \arccos 0.70 \approx 46°$ from the north pole towards $x$, which is the state $\cos 23°\ket{0} + \sin 23°\ket{1} \approx 0.92\ket{0} + 0.39\ket{1}$. The length of the measured arrow is $\sqrt{0.70^2 + 0.72^2} \approx 1.004$, slightly more than any real arrow can have. That is noise, and tomography software has to correct it.
:::

## One copy cannot be read completely

Tomography needs many copies. With only one copy, a single measurement gives a single bit, and that bit cannot reveal two angles. Worse, it cannot even tell two states apart reliably unless they sit at opposite points.

Suppose a friend hands you a qubit that is either $\ket{0}$ or $\ket{+}$, with equal chance, and you must guess which. Measure along $z$. If the answer is 1 the qubit was surely $\ket{+}$, since $\ket{0}$ never gives 1. If the answer is 0 it could be either, and $\ket{0}$ is the better guess. You are right three times in four. Exercise 7 finds a cleverer axis that does better, and shows that nothing reaches certainty: $\ket{0}$ and $\ket{+}$ are 90° apart on the sphere, and no measurement separates states that are not opposite.

This limit has two sides. It means that a qubit cannot be read like a page, which is one reason quantum algorithms have to be designed so that the answer ends up at a pole. And it means that a spy who intercepts a qubit cannot learn its state without disturbing it, which is the basis of quantum key distribution in Part 7. If you could copy the qubit first, you could measure the copies and escape the limit. Lesson 1.7 shows that you cannot.

::: pitfall "The measurement reveals a value the qubit already had"
In the chain of magnets, an atom that carried a fixed up-or-down value would keep it through the sideways magnet. It does not. The answer belongs to the question asked as much as to the qubit. Lesson 1.9 goes further and shows that no list of answers carried by the particles themselves can reproduce what pairs of entangled qubits do.
:::

::: pitfall "Equal odds of 0 and 1 means the qubit is half 0 and half 1"
$\ket{+}$ and $\ket{-}$ both give 0 or 1 with equal chance, yet they are opposite points: a measurement along $x$ tells them apart every time. The probabilities in one basis do not fix the state. You need averages along all three axes.
:::

::: pitfall "Measuring along x needs a different detector"
On a quantum computer it needs one extra gate, $H$, before the same readout. Every basis is the standard basis after the right turn. Measurement in a rotated basis is so cheap that many algorithms use it without comment.
:::

::: lab Where this shows up
Every quantum computer reads its qubits along a single axis. In trapped ions, a laser is tuned so that an ion in one of its two levels scatters light over and over while an ion in the other stays dark; a camera or photon counter sees a bright ion as one answer and a dark ion as the other. In superconducting processors, each qubit is coupled to a microwave resonator whose frequency depends slightly on the qubit's state. A short microwave tone sent to the resonator comes back shifted in phase by an amount that depends on the qubit, and amplifiers and electronics turn that shift into a 0 or a 1.

In programming toolkits such as Qiskit, Cirq and CUDA-Q, a plain "measure" instruction means the standard basis. To measure along $x$ or $y$, the programmer, or the compiler, adds the gates from the table above. Calibration routines measure along all three axes to check each qubit's state, which is tomography at the scale of one qubit, and the readout itself is checked with the confusion matrices of Lesson 0.5, because a bright ion is sometimes counted as dark and a 1 is sometimes reported as 0.
:::

## Summary

- A measurement of one qubit is set by a basis: two perpendicular states, at opposite points of the Bloch sphere. The answer $k$ comes with probability $\abs{\langle b_k|\psi\rangle}^2$.
- On the sphere, the chance of the answer at the end of axis $\vec n$ is $\cos^2\frac{\Theta}{2} = \frac{1 + \vec r\cdot\vec n}{2}$.
- After the measurement the qubit is in the state it answered. The same measurement repeated gives the same answer; a measurement along another axis starts from the new state.
- In the chain of magnets, the sideways measurement puts the atoms on the equator, so the last upright magnet sends half of them down.
- Hardware reads only the standard basis. To measure in the basis $U\ket{0}, U\ket{1}$, apply $U^\dagger$ first: $H$ for $x$, and $S^\dagger$ then $H$ for $y$.
- Scored as $\pm 1$, the average along an axis is $\vec r\cdot\vec n$, so $\langle X\rangle$, $\langle Y\rangle$ and $\langle Z\rangle$ are the three components of the arrow. Many copies are needed; a single copy gives one bit and cannot tell apart states that are not opposite.

## Exercises

::: exercise 1 · Warm-up
A qubit in $\ket{0}$ is measured in the X basis. Give the probabilities of the two answers and the state after each. The qubit is then measured in the X basis a second time. What can happen?

::: solution
$\langle +|0\rangle = \langle -|0\rangle = \frac{1}{\sqrt2}$, so each answer has probability $\frac12$. After the answer $+$ the qubit is in $\ket{+}$, and after $-$ in $\ket{-}$. The second measurement in the same basis repeats the first answer with certainty.
:::
:::

::: exercise 2 · Warm-up
The state $\ket{\psi} = \cos 30°\ket{0} + \sin 30°\ket{1}$ is measured in the Z basis and, on a fresh copy, in the X basis. Find $P(0)$ and $P(+)$ from the amplitudes, and check both against the Bloch vector.

::: solution
$P(0) = \cos^2 30° = \frac34$. For the X basis, $\langle +|\psi\rangle = \frac{\cos 30° + \sin 30°}{\sqrt2} \approx \frac{0.866 + 0.5}{1.414} \approx 0.966$, so $P(+) \approx 0.933$. The state has $\theta = 60°$ and $\varphi = 0$, so its arrow is $(\sin 60°, 0, \cos 60°) \approx (0.866, 0, 0.5)$. Then $P(0) = \frac{1 + 0.5}{2} = 0.75$ and $P(+) = \frac{1 + 0.866}{2} \approx 0.933$.
:::
:::

::: exercise 3 · Core
Show that applying $S^\dagger$ and then $H$ takes $\ket{+i}$ to $\ket{0}$ and $\ket{-i}$ to $\ket{1}$, using $S^\dagger\ket{1} = -i\ket{1}$. Why does reading 0 after these gates therefore mean the answer $\ket{+i}$?

::: solution
$S^\dagger\frac{1}{\sqrt2}\left(\ket{0} + i\ket{1}\right) = \frac{1}{\sqrt2}\left(\ket{0} + i\cdot(-i)\ket{1}\right) = \ket{+}$, and $H\ket{+} = \ket{0}$. Likewise $S^\dagger\ket{-i} = \frac{1}{\sqrt2}\left(\ket{0} - i\cdot(-i)\ket{1}\right) = \ket{-}$, and $H\ket{-} = \ket{1}$. The two gates together are the gate $U^\dagger$ for $U = SH$, which turns the $y$ axis onto the $z$ axis. Turning keeps every angle, so the chance of reading 0 equals the chance of the answer $\ket{+i}$.
:::
:::

::: exercise 4 · Core
A beam of silver atoms, with spins in all directions, passes the chain of magnets: upright, sideways, upright. Each magnet passes both beams on, and every atom is tracked. (a) What share of all atoms take the route up, right, down? (b) Of the atoms that went up at the first magnet, what share come out down at the third, whichever way they went at the second? (c) And with the sideways magnet removed?

::: solution
(a) Half the atoms go up at the first magnet. Each is then at the north pole, and goes right with probability $\frac12$, landing on $\ket{+}$, from which it goes down with probability $\frac12$. The route has probability $\frac12\cdot\frac12\cdot\frac12 = \frac18$. (b) Atoms that went left are at $\ket{-}$, also on the equator, so they too go down with probability $\frac12$. Either way, half of the up atoms come out down. (c) None: without the sideways magnet they reach the third magnet at the north pole.
:::
:::

::: exercise 5 · Core
A qubit is prepared and measured along $x$ 1,000 times, giving $\ket{+}$ 600 times. Estimate $\langle X\rangle$ and its standard error. How many shots would halve the error?

::: solution
The average score is $\frac{600 - 400}{1000} = 0.2$. A $\pm 1$ score with average $c$ has variance $1 - c^2 = 0.96$, so the standard error is $\sqrt{0.96/1000} \approx 0.031$. The estimate is $\langle X\rangle \approx 0.20 \pm 0.03$. The error falls as $1/\sqrt N$, so halving it takes four times as many shots, 4,000.
:::
:::

::: exercise 6 · Challenge
Prove the rule $P(+) = \frac{1 + \vec r\cdot\vec n}{2}$ for any axis $\vec n$, using only two facts: a gate that turns $\vec n$ onto the $z$ axis exists, and measuring along $\vec n$ is the same as applying that gate and then measuring along $z$.

::: solution
Let $U^\dagger$ be the turn that carries $\vec n$ to the north pole. It carries the arrow $\vec r$ to some arrow $\vec s$, and because turns keep angles, $\vec s\cdot\hat z = \vec r\cdot\vec n$. Measuring along $z$ gives 0 with probability $\frac{1 + s_z}{2}$, the rule of Lesson 1.2, and $s_z = \vec s\cdot\hat z = \vec r\cdot\vec n$. A 0 after $U^\dagger$ is the answer $+$, so $P(+) = \frac{1 + \vec r\cdot\vec n}{2}$.
:::
:::

::: exercise 7 · Challenge
You receive one qubit, $\ket{0}$ or $\ket{+}$ with equal chance. You measure along some axis $\vec n$ in the $x$-$z$ plane and guess $\ket{0}$ on the answer $+$ and $\ket{+}$ on the answer $-$. (a) Show that the chance of a right guess is $\frac12 + \frac{n_z - n_x}{4}$. (b) Find the best axis and the best chance. (c) Why can no axis reach certainty?

::: solution
(a) The arrows are $\hat z$ for $\ket{0}$ and $\hat x$ for $\ket{+}$. A right guess happens when $\ket{0}$ gives $+$, with probability $\frac{1 + n_z}{2}$, or $\ket{+}$ gives $-$, with probability $\frac{1 - n_x}{2}$. Each case has prior $\frac12$, so the chance is $\frac12\cdot\frac{1 + n_z}{2} + \frac12\cdot\frac{1 - n_x}{2} = \frac12 + \frac{n_z - n_x}{4}$.

(b) $n_z - n_x$ is largest for the unit vector pointing along $(-1, 0, 1)$, that is $\vec n = \left(-\frac{1}{\sqrt2}, 0, \frac{1}{\sqrt2}\right)$, where it equals $\sqrt2$. The chance is $\frac12 + \frac{\sqrt2}{4} \approx 0.854$, better than the $0.75$ of measuring along $z$. The best axis is perpendicular to the line halfway between the two arrows, so the two states sit symmetrically on either side of its equator.

(c) Certainty would need $\ket{0}$ to give $+$ always, so $\vec n = \hat z$, and $\ket{+}$ to give $-$ always, so $\vec n = -\hat x$. One axis cannot be both. Only states at opposite points can be told apart for sure.
:::
:::
