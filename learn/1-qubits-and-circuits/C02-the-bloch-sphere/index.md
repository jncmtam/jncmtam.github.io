---
id: C02
title: The Bloch sphere
slug: the-bloch-sphere
headline: ["One full turn.", "Halfway home."]
dek: "In 1975 two teams turned the spins of neutrons through a full circle and found them only halfway back. The Bloch sphere explains why. It draws every qubit state as a point on a globe and every one-qubit gate as a turn, and the one thing it leaves out is the sign the neutrons revealed."
level: L1
minutes: 40
date: 2026-12-08
image: og.png
before: "Lesson 1.1: amplitudes, the Born rule, and the difference between a global and a relative phase."
prereqs: [C01]
objectives:
  - Place any qubit state on the Bloch sphere from its angles $\theta$ and $\varphi$, and read $P(0)$ off the height of its arrow
  - Explain why the state uses $\theta/2$, and why states that a measurement always tells apart sit at opposite points
  - Describe the gates X, Y, Z, H, S and T as turns of the sphere
  - Explain why turning a qubit by 360° multiplies its state by $-1$, and when that sign can be seen
posts: []
reading:
  - ref: feynman-iii-6
    where: "Chapter 6, Spin One-Half"
    why: "Feynman works out how the amplitudes of a spin-one-half particle change when the apparatus is rotated, and meets the minus sign after a full turn."
  - ref: nielsen-chuang
    where: "Section 1.2, Quantum bits; Section 4.2, Single qubit operations"
    why: "The standard definitions of the Bloch sphere and the rotation operators, with the theorem that every one-qubit gate is a rotation up to a global phase."
  - ref: rauch-1975
    where: "The experiment"
    why: "The Vienna experiment: unpolarised neutrons, a single-crystal interferometer and an electromagnet on one path."
  - ref: werner-1975
    where: "The experiment"
    why: "The parallel experiment, published the same month, which reported the sign reversal after a 360° precession."
  - ref: bloch-1946
    where: "The paper"
    why: "Felix Bloch's account of nuclear spins turning in magnetic fields. The sphere is named after him, and the same physics runs every MRI scanner."
quiz:
  - q: "Where on the Bloch sphere is $\\frac{1}{\\sqrt2}\\left(\\ket{0} - i\\ket{1}\\right)$?"
    options: ["At the north pole", "On the equator, at the end of the $-y$ axis", "On the equator, at the end of the $-x$ axis", "At the south pole"]
    answer: 1
    why: "Both amplitudes have size $\\frac{1}{\\sqrt2}$, so $\\theta = 90°$ and the point is on the equator. The relative phase is the angle of $-i$, which is $-90°$ or $270°$, so the arrow points along $-y$. This state is called $\\ket{-i}$."
  - q: "Two states sit at opposite ends of a diameter of the Bloch sphere. What does that tell you?"
    options: ["One is the other multiplied by $-1$", "A suitable measurement tells them apart every time", "They give the same probabilities for 0 and 1", "One of them must be $\\ket{0}$"]
    answer: 1
    why: "Opposite points are perpendicular states, as $\\ket{0}$ and $\\ket{1}$ are, and a measurement set up for one of them never confuses it with the other. Multiplying a state by $-1$ does not move its point at all."
  - q: "A qubit's arrow points at height $z = 0.6$. Measured as 0 or 1, what is $P(0)$?"
    options: ["0.6", "0.8", "0.36", "0.3"]
    answer: 1
    why: "The height is $z = P(0) - P(1)$, and the two probabilities add to 1, so $P(0) = \\frac{1 + z}{2} = 0.8$."
  - q: "Which gate turns the sphere 180° about the axis halfway between $x$ and $z$?"
    options: ["X", "Z", "H", "S"]
    answer: 2
    why: "That turn swaps the north pole with $\\ket{+}$ and the south pole with $\\ket{-}$, which is what the Hadamard gate H, the beam splitter of Lesson 1.1, does."
  - q: "You turn a qubit 360° about the $x$ axis. What has changed?"
    options: ["Nothing at all", "Its arrow now points the opposite way", "Its amplitudes are multiplied by $-1$, which no measurement on this qubit alone can detect", "Its probabilities for 0 and 1 have swapped"]
    answer: 2
    why: "Every full turn multiplies the state by $-1$, a global phase. It becomes visible only next to something that was not turned, as the untouched path was for the neutrons."
---

Turn a compass needle all the way round and it points where it started. In 1975 two teams of physicists did the same to neutrons, and the neutrons were not back. Helmut Rauch's group at the Atominstitut in Vienna, with Anton Zeilinger among the authors, and Samuel Werner's group in the United States each sent neutrons through an interferometer like the one in Lesson 1.1, cut from a single crystal of silicon. A neutron has spin, and the spin behaves like a tiny compass needle: in a magnetic field its axis turns at a steady rate. Both teams put a magnetic field on one of the two paths and counted neutrons at the detectors as they varied the field.
{: .lead-in }

The counts rose and fell in a steady wave. If a full turn put the spin back the way it was, the wave would repeat every 360° of turning. It repeated every 720°. After a single full turn the pattern had shifted by half a cycle, as if the neutrons on the turned path had picked up a minus sign. The two papers came out in the same month, October 1975. Theorists, among them Yakir Aharonov and Leonard Susskind, had pointed out in 1967 that an experiment like this could see the sign.

One full turn had brought the neutrons only halfway home. This lesson builds the picture that makes the result predictable, the Bloch sphere. It is the standard way to draw a single qubit, and by the end you will see exactly where in the picture the minus sign hides.

## Two angles place every state on a sphere

Lesson 1.1 ended with a count. A qubit's state $\alpha\ket{0} + \beta\ket{1}$ has two complex amplitudes, four real numbers in all. The probabilities must add to 1, which removes one number, and a global phase can never be observed, which removes another. Two real numbers remain, and they can be written as angles:

$$ \ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}, \qquad 0 \le \theta \le 180°, \quad 0 \le \varphi < 360°. $$

The angle $\theta$ sets how the qubit splits between 0 and 1: $P(0) = \cos^2\frac{\theta}{2}$. The angle $\varphi$ is the relative phase, the setting of the glass plate in Lesson 1.1. Two angles are exactly what a point on a globe needs, a latitude and a longitude.

::: definition Bloch sphere
Draw the state above as the point on a sphere of radius 1 that lies at angle $\theta$ from the north pole and angle $\varphi$ around the equator:

$$ \vec r = \left(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\right). $$

The arrow from the centre to that point is the state's **Bloch vector**, and the sphere is the **Bloch sphere**.
:::

Six points are worth knowing by name. The north pole, $\theta = 0$, is $\ket{0}$, and the south pole, $\theta = 180°$, is $\ket{1}$. Every point on the equator has $\theta = 90°$, an even split between 0 and 1, and the four states where the axes meet the equator are

$$ \ket{\pm} = \tfrac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right) \text{ on the } \pm x \text{ axis}, \qquad \ket{\pm i} = \tfrac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right) \text{ on the } \pm y \text{ axis}. $$

The photons of Lesson 1.1, between the two beam splitters, all lived on the equator. Turning the glass plate moved them around it.

The height of the arrow carries the measurement statistics. It is $z = \cos\theta$, and since $\cos\theta = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2}$,

$$ z = P(0) - P(1), \qquad P(0) = \frac{1 + z}{2}. $$

An arrow at the north pole always gives 0, one at the south pole always gives 1, and one on the equator gives either with equal chance. Turning the arrow around the vertical axis changes $\varphi$ and leaves the height, and so both probabilities, untouched.

<figure class="wg-fig">
<div class="wg" data-widget="bloch"><p class="wg-alt">Interactive Bloch sphere. An arrow from the centre of a sphere shows the state of one qubit; |0⟩ is at the north pole, |1⟩ at the south pole, and |+⟩, |−⟩, |+i⟩, |−i⟩ on the equator. Sliders set the angles theta and phi, buttons choose one of the six named states, apply the gates X, Y, Z, H, S and T, or turn the state by 90 or 360 degrees about the x, y or z axis. Bars show the probabilities of 0 and 1, and a readout shows the amplitudes, including the minus sign that appears after a full turn.</p></div>
<figcaption><b>Try it.</b> Start from |0⟩ and slide θ: the arrow tips over and P(0) falls. Slide φ: the arrow swings around and the bars stay put. Then press H, and H again. Finally, start from |+⟩, choose the z axis and press +360°, and read the amplitudes.</figcaption>
</figure>

## Opposite points are the states a measurement always tells apart

The formula halves its angle, $\cos\frac{\theta}{2}$ where you might expect $\cos\theta$, and the halving has a reason. The states $\ket{0}$ and $\ket{1}$ are as different as two states can be: a measurement tells them apart every time. As columns of amplitudes, $\left(\begin{smallmatrix}1\\0\end{smallmatrix}\right)$ and $\left(\begin{smallmatrix}0\\1\end{smallmatrix}\right)$, they are perpendicular, 90° apart. The sphere puts them 180° apart, at opposite poles. Every angle on the sphere is twice the corresponding angle between amplitudes, and that is why the amplitudes carry $\frac{\theta}{2}$.

The same holds for any pair of opposite points. The states $\ket{+}$ and $\ket{-}$ sit at the two ends of the $x$ axis, and in Lesson 1.1 one beam splitter told them apart with certainty, sending every $\ket{+}$ photon to D0 and every $\ket{-}$ photon to D1. In general:

::: result Angles on the sphere become probabilities
Take a measurement that tells some state $\ket{\phi}$ apart from its opposite point. A qubit in state $\ket{\psi}$ gives the answer "$\ket{\phi}$" with probability

$$ P = \cos^2\frac{\Theta}{2}, $$

where $\Theta$ is the angle between the two Bloch vectors. For $\ket{\phi} = \ket{0}$ this is the rule $P(0) = \cos^2\frac{\theta}{2}$ from above.
:::

States at the same point always agree, states at opposite points never do, and states 90° apart on the sphere, such as $\ket{0}$ and $\ket{+}$, agree half the time. Lesson 1.3 shows how to build a measurement for any pair of opposite points.

## Every gate on one qubit turns the sphere

A gate changes a qubit's amplitudes. On the sphere, every gate acting on one qubit does the same simple thing: it turns the whole sphere rigidly about some axis through the centre, carrying every arrow with it.

You have met two such turns already. The glass plate multiplies $\beta$ by $e^{i\varphi_0}$, which adds $\varphi_0$ to the relative phase, so it turns the sphere by $\varphi_0$ about the vertical $z$ axis. The beam splitter takes $\ket{0}$ to $\ket{+}$ and $\ket{+}$ back to $\ket{0}$, and on the sphere it is a half turn about the axis halfway between $x$ and $z$. The standard one-qubit gates are all turns:

<div class="table-wrap" markdown="1">

| Gate | Turn of the sphere | What it does to the named states |
|---|---|---|
| X | 180° about $x$ | swaps $\ket{0}$ and $\ket{1}$: the quantum NOT |
| Y | 180° about $y$ | swaps $\ket{0}$ and $\ket{1}$, and $\ket{+}$ and $\ket{-}$ |
| Z | 180° about $z$ | swaps $\ket{+}$ and $\ket{-}$; leaves $P(0)$ alone |
| H | 180° about the axis halfway between $x$ and $z$ | swaps $\ket{0}$ with $\ket{+}$, and $\ket{1}$ with $\ket{-}$ |
| S | 90° about $z$ | takes $\ket{+}$ to $\ket{+i}$ |
| T | 45° about $z$ | an eighth of a turn about $z$ |

</div>

::: result Gates are turns
Every gate on a single qubit acts on the Bloch sphere as a turn about an axis through its centre, and every such turn is a gate. Lesson 1.4 proves this and writes each turn as a matrix.
:::

The picture makes some facts obvious that take a page of algebra otherwise. Two half turns about the same axis undo each other, so $HH$, $XX$ and $ZZ$ all leave every state where it was. A half turn about $z$, sandwiched between two H gates, becomes a half turn about $x$, so $HZH = X$. That is the interferometer of Lesson 1.1 with its glass plate at 180°: beam splitter, phase, beam splitter, and every photon switches detector. Check both in the sphere above.

## One turn of the arrow is half a turn of the amplitudes

Back to the neutrons. A magnetic field along $z$ turns a spin about the $z$ axis. The gate that turns the arrow by an angle $\alpha$ about $z$ is

$$ R_z(\alpha) = \begin{pmatrix} e^{-i\alpha/2} & 0 \\ 0 & e^{i\alpha/2} \end{pmatrix}, \qquad R_z(\alpha)\ket{\psi} = e^{-i\alpha/2}\left(\cos\frac{\theta}{2}\ket{0} + e^{i(\varphi + \alpha)}\sin\frac{\theta}{2}\ket{1}\right). $$

The relative phase grows by $\alpha$, so the arrow turns by $\alpha$, as it should. Each amplitude, though, turns by only $\frac{\alpha}{2}$, one forwards and one backwards. Set $\alpha = 360°$: the arrow is back where it started, and both amplitudes have been multiplied by $e^{\mp i\,180°} = -1$. The state has become $-\ket{\psi}$. Only at $\alpha = 720°$ are the amplitudes back to their starting values.

The glass plate, $\ket{0} \mapsto \ket{0}$ and $\ket{1} \mapsto e^{i\alpha}\ket{1}$, turns the arrow by the same angle and differs from $R_z(\alpha)$ only by the global phase $e^{i\alpha/2}$. For a lone qubit the two are the same physical operation. For a real spin in a magnetic field, nature picks the symmetric form: the field shifts the energies of spin up and spin down by equal and opposite amounts, so the two amplitudes turn at equal and opposite rates.

On its own, the $-1$ after a full turn is a global phase, and Lesson 1.1 showed that a global phase is invisible. The neutron experiment made it visible by giving the turn a reference: the other path, which was never turned.

## A minus sign on one path moves the detectors

Each neutron travels both paths of the interferometer, with amplitude $\frac{1}{\sqrt2}$ on each. The field turns the spin on the lower path by $\alpha$ and leaves the upper path alone. Take a spin that points along the field, $\ket{0}$. Its arrow never moves, but its amplitude on the lower path is multiplied by $e^{-i\alpha/2}$, and next to the untouched upper path that is a relative phase, exactly like the glass plate of Lesson 1.1. The detector counts follow:

$$ P(\text{D0}) = \tfrac14\left|1 + e^{-i\alpha/2}\right|^2 = \cos^2\frac{\alpha}{4}. $$

The counts repeat every 720°. At 360° the turned path carries a factor of $-1$, the two paths cancel at D0, and every neutron arrives at D1, although the spin itself points exactly where it started. Exercise 7 shows that a spin pointing in any other direction gives the same curve. That is why the Vienna team could use unpolarised neutrons, with spins pointing every which way, and still see a clean 720° period.

<figure class="wg-fig">
<div class="wg" data-widget="spin-turn"><p class="wg-alt">Interactive spin interferometer. Neutrons enter a crystal with three slabs, take two paths and meet again before detectors D0 and D1. A magnetic field on the lower path turns the spin by an angle from 0 to 720 degrees. Small spheres show the spin arrows on the two paths, and a graph shows the probability of D0 against the angle: it repeats every 720 degrees, while a dashed curve shows the 360-degree period expected if one full turn were a full return. At 360 degrees the two spin arrows point the same way and every neutron reaches D1.</p></div>
<figcaption><b>Try it.</b> Press <i>Set 360°</i>. Compare the two spin arrows, then look at the detectors. Press <i>Sweep</i> and watch the green curve leave the dashed one. Then switch the spin to <i>along the field</i>: the arrow stops moving, and the counts swing just the same.</figcaption>
</figure>

So the neutrons were back after all, in every way that a measurement on the spin alone can check. What had changed was the sign of their state, and only a comparison with the unturned path could reveal it.

## What the sphere leaves out

The Bloch sphere is the standard picture of a single qubit. Four things are missing from it.

- **Global phase.** The sphere draws physical states, so it forgets the global phase, the very sign the neutrons revealed. For a lone qubit nothing is lost. Once a qubit is part of something larger, as the neutron's spin was part of a neutron with two paths, a global phase of one part can become a relative phase of the whole. Part 2 builds algorithms on this effect, which is called phase kickback.
- **More qubits.** The sphere holds one qubit. Two qubits have four complex amplitudes and need six real numbers, and an entangled pair cannot be drawn as two arrows at all, since neither qubit has a state of its own. Lesson 1.6 shows why.
- **The inside.** Every state in this lesson sits on the surface. Points inside the ball describe mixtures, qubits whose state is uncertain in the classical sense; the unpolarised neutrons of Vienna sit at the very centre. Noise shrinks arrows towards the centre, which is how Lessons 3.1 and 3.4 picture decoherence.
- **Physical direction.** For a spin, the arrow points the way the spin points in the laboratory. For other qubits it does not. A photon's polarisation has its own version of the sphere, drawn by Henri Poincaré in 1892, with horizontal and vertical at the poles and the diagonal polarisations on the equator: two polarisations 90° apart in the laboratory sit 180° apart on the sphere, the halving once more. For the energy levels of an ion or a superconducting circuit, the arrow is pure bookkeeping.

::: pitfall "Opposite points are a state and its negative"
Multiplying a state by $-1$ does not move its point at all: $\ket{\psi}$ and $-\ket{\psi}$ are the same physical state. Opposite points are perpendicular states, such as $\ket{0}$ and $\ket{1}$.
:::

::: pitfall "Two gates that turn the sphere the same way are the same gate"
X and the half turn $R_x(180°)$ move every arrow identically, but $X = i\,R_x(180°)$. For one qubit the factor $i$ is a global phase and changes nothing. When the gate is controlled by another qubit, the factor becomes a relative phase and changes the outcome. Lesson 1.5 meets this when it builds controlled gates.
:::

::: pitfall "The arrow shows where the qubit points in space"
Only for a spin. For a photon the sphere describes polarisation, at doubled angles, and for an ion or a superconducting circuit it describes amplitudes of energy levels. The geometry is the same in every case; the meaning in the laboratory is not.
:::

::: lab Where this shows up
The sphere is named after Felix Bloch, whose 1946 work on nuclear spins turning in magnetic fields helped found nuclear magnetic resonance and earned him a share of the 1952 Nobel Prize in Physics with Edward Purcell. Every MRI scanner uses that physics. Radio pulses tip the spins of hydrogen nuclei in the body, and scanner operators speak of "90° pulses" and "180° pulses", turns of this very sphere. In 1950 Erwin Hahn showed that a 180° pulse can undo the drift of spins that have spread apart, the spin echo. Quantum computers use the same trick today, under the name dynamical decoupling, to protect idle qubits.

In today's quantum computers a one-qubit gate is a pulse of microwaves or laser light. The length of the pulse sets the angle of the turn, and its phase sets an axis on the equator. Turns about $z$ are often free: the control software simply shifts the phase of every later pulse. Part 5 shows how each kind of hardware does this.
:::

## Summary

- A qubit's state, up to its global phase, is fixed by two angles: $\ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$.
- The Bloch sphere places that state at the point $\left(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\right)$. $\ket{0}$ and $\ket{1}$ are the poles; $\ket{\pm}$ and $\ket{\pm i}$ lie on the equator.
- The height of the arrow is $z = P(0) - P(1)$.
- Angles on the sphere are twice the angles between amplitudes. Opposite points are perpendicular states, which a measurement always tells apart, and states an angle $\Theta$ apart agree with probability $\cos^2\frac{\Theta}{2}$.
- Every one-qubit gate is a turn of the sphere: X, Y, Z are half turns about the axes, H a half turn about the axis between $x$ and $z$, S and T turns of 90° and 45° about $z$.
- A turn of the arrow by $\alpha$ turns the amplitudes by $\frac{\alpha}{2}$. One full turn multiplies the state by $-1$, which is invisible alone and visible against an unturned reference. A compass needle needs one turn to come home; a spin needs two.

## Exercises

::: exercise 1 · Warm-up
Find $\theta$, $\varphi$ and the Bloch vector of $\frac{\sqrt3}{2}\ket{0} + \frac{i}{2}\ket{1}$. Check that the height gives the right $P(0)$.

::: solution
$\cos\frac{\theta}{2} = \frac{\sqrt3}{2}$ gives $\theta = 60°$, and $\frac{i}{2} = e^{i\,90°}\cdot\frac12$ gives $\varphi = 90°$. The Bloch vector is $\left(\sin 60°\cos 90°,\ \sin 60°\sin 90°,\ \cos 60°\right) = \left(0,\ \frac{\sqrt3}{2},\ \frac12\right)$. The height $\frac12$ gives $P(0) = \frac{1 + 1/2}{2} = \frac34$, which matches $\left(\frac{\sqrt3}{2}\right)^2$.
:::
:::

::: exercise 2 · Warm-up
Where on the sphere are $-\ket{0}$, $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ and $\frac{1}{\sqrt2}\left(i\ket{0} + \ket{1}\right)$?

::: solution
$-\ket{0}$ differs from $\ket{0}$ by a global phase, so it is the north pole. $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right) = \ket{-}$ is the end of the $-x$ axis. For the last state, take out the global phase $i$: $\frac{i}{\sqrt2}\left(\ket{0} - i\ket{1}\right)$, which is $\ket{-i}$, the end of the $-y$ axis.
:::
:::

::: exercise 3 · Core
A measurement tells $\ket{0}$ from $\ket{1}$. A state's arrow makes an angle of 120° with the north pole. Find $P(0)$ twice, once with the rule $\cos^2\frac{\Theta}{2}$ and once from the height of the arrow.

::: solution
With $\Theta = 120°$: $\cos^2 60° = \frac14$. The height is $z = \cos 120° = -\frac12$, so $P(0) = \frac{1 - 1/2}{2} = \frac14$. The two routes agree, as they must.
:::
:::

::: exercise 4 · Core
Using only the picture, predict what H does to $\ket{+i}$. Then check with the amplitudes, using $H\ket{0} = \ket{+}$ and $H\ket{1} = \ket{-}$.

::: solution
H is a half turn about the axis halfway between $x$ and $z$. The $y$ axis is perpendicular to that axis, so the half turn reverses it: $\ket{+i}$ goes to $\ket{-i}$. With amplitudes, $H\frac{1}{\sqrt2}\left(\ket{0} + i\ket{1}\right) = \frac{1}{\sqrt2}\left(\ket{+} + i\ket{-}\right) = \frac{1+i}{2}\ket{0} + \frac{1-i}{2}\ket{1}$. Taking out the factor $\frac{1+i}{\sqrt2} = e^{i\,45°}$ leaves $\frac{1}{\sqrt2}\left(\ket{0} - i\ket{1}\right) = \ket{-i}$, up to a global phase.
:::
:::

::: exercise 5 · Core
Show that $R_z(\alpha)$ turns the Bloch vector of any state by $\alpha$ about the $z$ axis. What does $R_z(360°)$ do to the amplitudes of every state?

::: solution
$R_z(\alpha)$ multiplies the $\ket{0}$ amplitude by $e^{-i\alpha/2}$ and the $\ket{1}$ amplitude by $e^{i\alpha/2}$. Taking out the global phase $e^{-i\alpha/2}$ leaves $\cos\frac{\theta}{2}\ket{0} + e^{i(\varphi+\alpha)}\sin\frac{\theta}{2}\ket{1}$: same $\theta$, and $\varphi$ grows by $\alpha$. That is a turn by $\alpha$ about $z$. At $\alpha = 360°$ both factors are $e^{\mp i\,180°} = -1$, so $R_z(360°) = -I$: every state is multiplied by $-1$.
:::
:::

::: exercise 6 · Challenge
The gate T is $\ket{0} \mapsto \ket{0}$, $\ket{1} \mapsto e^{i\,45°}\ket{1}$, and it turns the arrow by 45° about $z$. Eight T gates make a full turn of the arrow, and so do eight copies of $R_z(45°)$. Do the two sequences do the same thing to the amplitudes?

::: solution
No. $T^8$ multiplies $\ket{1}$ by $e^{i\,360°} = 1$, so $T^8 = I$ exactly. Eight copies of $R_z(45°)$ make $R_z(360°) = -I$. The difference comes from $T = e^{i\,22.5°}R_z(45°)$: the global phases of the eight T gates add up to $e^{i\,180°} = -1$, which cancels the $-1$ of the full turn. On a lone qubit the two sequences are indistinguishable. Inside a larger circuit, where a gate can be controlled by another qubit, the choice between them matters, as the pitfall above warns.
:::
:::

::: exercise 7 · Challenge
In the spin interferometer, the spin on the lower path is turned by $R_z(\alpha)$. (a) For a spin along the field, $\ket{0}$, derive $P(\text{D0}) = \cos^2\frac{\alpha}{4}$. (b) Repeat for a spin across the field, $\ket{+}$. Why could the Vienna team use unpolarised neutrons?

::: solution
(a) After the first beam splitter each path has amplitude $\frac{1}{\sqrt2}$. The lower path picks up $e^{-i\alpha/2}$. At D0 the two ways add: $\frac12\left(1 + e^{-i\alpha/2}\right)$. So $P(\text{D0}) = \frac14\left|1 + e^{-i\alpha/2}\right|^2 = \frac14\left(2 + 2\cos\frac{\alpha}{2}\right) = \cos^2\frac{\alpha}{4}$.

(b) Now the spin itself has two parts. The $\ket{0}$ part has amplitude $\frac{1}{\sqrt2}$ and picks up $e^{-i\alpha/2}$ on the lower path; the $\ket{1}$ part has amplitude $\frac{1}{\sqrt2}$ and picks up $e^{+i\alpha/2}$. A neutron arriving at D0 with spin 0 and one arriving with spin 1 are distinguishable outcomes, so their probabilities add:

$$ P(\text{D0}) = \tfrac12\cdot\tfrac14\left|1 + e^{-i\alpha/2}\right|^2 + \tfrac12\cdot\tfrac14\left|1 + e^{i\alpha/2}\right|^2 = \cos^2\frac{\alpha}{4}. $$

The same steps give $\cos^2\frac{\alpha}{4}$ for every starting spin, because both amplitudes of any spin turn by half the angle. A beam with spins in all directions is a mixture of such spins, and every one of them follows the same curve, so the beam does too.
:::
:::
