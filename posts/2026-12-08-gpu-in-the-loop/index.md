---
title: "Huang said decades. His chips are already in the loop."
dek: "On Quantinuum's 98-qubit Helios, an NVIDIA GPU read the machine's error signals while a calculation was running and decided, seven times, how it should continue. The result is small and early, with real limits. It also shows where the next contest in quantum computing may be fought."
date: 2026-12-08
topic: Error correction
tags: [Quantinuum, NVIDIA, GPU decoding, Helios, qLDPC codes, Industry race]
featured: true
image: og.png
cover: cover.png
cover_light: cover-light.png
styles: [post.css]
scripts: [figures.js]
---

<figure class="wide">
<div class="fig" id="tree" role="img" aria-label="A binary tree with seven levels of forks fanning out to 128 endings, all marked as observed, with one route highlighted"><svg></svg></div>
<figcaption><b>Seven forks, 128 routes.</b> Each of the Toffoli gate's seven T steps ends at a fork: apply an extra correction or not. The GPU decoded the error signals and chose. Seven two-way forks make 2⁷ = 128 possible routes, and every one appeared among the kept runs (2 to 19 runs each). The highlighted line follows one run.</figcaption>
</figure>

<div class="stats wide">
<div><strong>128 / 128</strong><span>routes through the calculation, every one observed</span></div>
<div><strong>1.17 ms</strong><span>median GPU decoding time, against about 40 ms for one layer of operations</span></div>
<div><strong>8 in 30</strong><span>logical qubits held in 30 data qubits, where the textbook code needs 72</span></div>
<div><strong>64.6%</strong><span>of Toffoli runs gave the right output on test inputs; guessing scores 12.5%</span></div>
</div>

## From "decades" to co-author in 23 months

In January 2025, Jensen Huang said a 15-year wait for very useful quantum computers would be on the early side and 30 years on the late side. Several listed quantum companies fell by roughly a third or more within a day. Estimates of the combined loss in market value run from more than $4 billion to more than $8 billion.

What followed looks like a repositioning. At NVIDIA's first Quantum Day in March 2025, Huang shared the stage with the heads of quantum companies, joking that he had invited them "to explain why he was wrong". In September, NVIDIA's venture arm joined a $600 million round that valued Quantinuum at $10 billion before the new money, double its valuation of January 2024. In October came NVQLink, an interconnect for wiring quantum processors to NVIDIA GPU systems, with 17 quantum builders and nine scientific labs. A month later, more than a dozen supercomputing centres, mostly in Europe and Asia, said they would adopt it.

<ol class="timeline">
<li><time>Jan 2025</time><span>Huang puts useful quantum computers 15 to 30 years out; quantum stocks drop</span></li>
<li><time>20 Mar 2025</time><span>NVIDIA's first Quantum Day at GTC</span></li>
<li><time>4 Sep 2025</time><span>Quantinuum raises $600M at a $10B pre-money valuation; NVentures joins</span></li>
<li><time>28 Oct 2025</time><span>NVQLink launches with 17 quantum builders and 9 labs</span></li>
<li><time>Nov 2025</time><span>Supercomputing centres in Europe, Asia and elsewhere adopt NVQLink</span></li>
<li class="now"><time>1–2 Dec 2026</time><span>Quantinuum and NVIDIA publish real-time GPU-decoded logical computation on Helios</span></li>
</ol>

Markets built on long-dated promises borrow their confidence from whoever seems to know best. In January 2025 that voice said "decades", and money left. The same company's engineers are now co-authors of a quantum computing result, which will move sentiment too. That is why the details below matter more than the headline.

## The GPU made seven live decisions, well inside the machine's rhythm

Helios stores each qubit in a single trapped ion. Qubits are fragile, so error-corrected machines spread each unit of information across a group and keep measuring the group for damage without reading the information itself. Those measurements are clues. Turning them into a verdict on what broke is a classical computing job called decoding, and a verdict that arrives late is useless, because the machine has already carried the error forward.

The test was a logical Toffoli gate, a three-qubit operation at the heart of quantum arithmetic, run on error-protected qubits. Protected qubits cannot do its seven T steps directly. Each one consumes a "magic state" prepared in a second code (Steane's seven-qubit code), and each ends at a fork where the machine must decide whether to apply an extra correction. The right branch depends on decoding the error signals correctly. That decoding ran on an NVIDIA Grace Hopper system linked to Helios, using the BP+OSD algorithm in NVIDIA's CUDA-Q QEC library.

Think of a GPS that has to read the traffic and pick left or right before the car reaches each of seven junctions. That makes 128 possible routes, and among the runs that were kept, all 128 were taken.

Across all four experiments in the paper, the 61,428 decoding calls had a median time of 1.17 ms. One layer of operations on Helios takes about 40 ms, the reference point the authors use. Even the slowest call, 34.17 ms after the Toffoli's fifth T step, came in under it.

<figure>
<div class="bars" id="bars" role="img" aria-label="GPU decoding time per call: median 1.17 ms, 95th percentile 6.99 ms, 99th percentile 11.54 ms, slowest 34.17 ms, against 40 ms for one layer on Helios"></div>
<figcaption><b>GPU decoding time per call, in milliseconds.</b> GPU-side processing only: forming the error clues, decoding and returning the answer. The time to move measurements from Helios to the GPU is not included. 61,428 calls across 31,600 completed runs.</figcaption>
</figure>

## Eight logical qubits from 30, where the textbook code needs 72

The main protection came from Bring's code, a hyperbolic surface code drawn on a surface with four holes and tiled with twelve pentagons, five meeting at every corner. Its 30 edges carry 30 data qubits, 22 independent checks watch them, and together they hold 8 logical qubits at distance 3.

<figure class="codes">
<div><div class="dots" id="bring"></div><p><b>Bring's code.</b> 30 data qubits hold 8 logical qubits.</p></div>
<div><div class="dots surf" id="surf"></div><p><b>Rotated surface code.</b> 72 data qubits for the same 8, nine each.</p></div>
</figure>

The rotated surface code that most roadmaps assume uses 9 data qubits per logical qubit at distance 3, so 8 logical qubits would need 72. That comparison is our own arithmetic and counts data qubits only. Denser codes save hardware, which is why IBM is building its plans around them too. They are also harder to decode, and that is the job the GPU was brought in to do.

## Earlier milestones kept a memory alive; this one ran a computation

Real-time decoding is not new. What earlier landmark results protected was stored information. Here the decoder's answers were fed back into a running computation that used a universal set of operations, which Quantinuum calls the first fault-tolerant quantum computation enabled by real-time GPU decoding.

| Result | Published | What was protected | Decoding speed | Status |
|---|---|---|---|---|
| Google, Willow chip | Dec 2024 | A quantum memory, distance-5 surface code, up to a million cycles | 63 µs average latency; 1.1 µs cycle | Peer-reviewed, Nature |
| IBM, with AMD FPGAs | Oct 2025 | Memory for the [[144,12,12]] gross code | Under 1 µs per cycle, prototype design | Preprint |
| **Quantinuum, with NVIDIA GPUs** | **Dec 2026** | **A logical computation with seven live decisions** | **1.17 ms median, GPU-side** | **Preprint** |

Speeds are not comparable across rows. Superconducting chips run an error-correction cycle in about a microsecond; trapped ions are roughly a thousand times slower, so they tolerate millisecond decoding.
{: .note }

## The contest may be over the loop as much as the qubit

Every quantum computer, whatever its qubits are made of, will need a classical machine beside it doing this work, faster and at larger scale every year. That lets NVIDIA stay out of the argument over which kind of qubit wins. Trapped ions, superconducting circuits, neutral atoms and photonics are all represented among the NVQLink partners, and the decoder in this experiment ran on CUDA-Q, NVIDIA's quantum software.

Anyone who watched CUDA become the default tool of AI research will recognise the move: arrive early with the software, and let the ecosystem build on it. Whether that repeats in quantum is an open question. Still, two companies with public 2029 targets for large fault-tolerant machines have now shown decoders on rival chipmakers' hardware. Quantinuum, which plans its Apollo machine for 2029, showed real-time decoding on NVIDIA GPUs, and NVIDIA's venture arm is an investor. IBM, which targets 2029 for Starling with 200 logical qubits running 100 million gates, prototyped its Relay-BP decoder on AMD FPGAs. Both dates are company targets, not settled schedules.

Qubit counts get the headlines. The contest over the classical loop around the qubits is quieter, and it may decide where the value in this industry settles.

## What the result does not show

<div class="callout" markdown="1">

- **A small code.** Distance 3 is the smallest that can correct any single error. Useful machines need far larger codes, and decoding gets harder as they grow.
- **Modest accuracy.** The Toffoli matched its truth table in 64.6% of runs, tested on computational-basis inputs only, so this is not a full process fidelity.
- **Post-selection.** 1,205 of 1,600 Toffoli runs were kept. The rest were discarded for leakage or a flagged magic-state preparation.
- **Part of it offline.** The final readout was decoded after the run. The decoder used 254 mid-circuit and 128 final error models compiled in advance; the authors say future experiments must generate them on the fly.
- **Milliseconds, GPU-side.** The timings exclude data transfer. They suit trapped ions, not superconducting machines that cycle every microsecond.
- **Two numbers to read with care.** The "15× lower error" comes from a separate Clifford-only benchmark (10.79% to 0.719% per layer) with correction applied after readout. A jump in Toffoli block fidelity from 0.6% to 54.9% partly reflects Pauli-frame bookkeeping, not error correction alone.
- **Who wrote it.** A preprint, not yet peer-reviewed, by Quantinuum and NVIDIA authors with one from the Perimeter Institute. NVIDIA's venture arm is a Quantinuum investor. That is common in industrial research, and it is why independent replication matters.

</div>

## What would change our view

The paper closes a real loop on a small machine. These are the results that would show it scaling:

- The same loop at a larger code distance, with decoding that keeps pace.
- End-to-end latency, from measurement to applied correction, reported and pushed toward microseconds.
- Error models generated during the run instead of compiled in advance.
- Replication by a group outside the two companies, and peer review.

## Sources

1. Brown et al., [Real-time decoding of quantum kirigami for fast computation with a high-rate code](https://arxiv.org/abs/2612.02257), arXiv:2612.02257, preprint, 1 Dec 2026
2. Quantinuum, [announcement](https://www.quantinuum.com/press-releases/quantinuum-demonstrates-first-fault-tolerant-quantum-computation-enabled-by-real-time-gpu-decoding), 2 Dec 2026
3. PostQuantum, [independent analysis and timing figures](https://postquantum.com/engineering-news/quantinuum-gpu-decoding-helios/), Dec 2026
4. Quantum Computing Report, [coverage of the result](https://quantumcomputingreport.com/quantinuum-demonstrates-real-time-gpu-decoded-universal-fault-tolerant-computation-on-98-qubit-helios-processor/), Dec 2026
5. Axios, [Huang's remark and the selloff](https://www.axios.com/2025/01/08/quantum-computing-stock-nvidia-jensen-huang), 8 Jan 2025
6. Bloomberg, [quantum stocks drop](https://www.bloomberg.com/news/articles/2025-01-08/quantum-computing-stocks-drop-as-nvidia-ceo-sees-use-years-away), 8 Jan 2025
7. Fortune, [Quantum Day at GTC](https://fortune.com/2025/03/21/nvidia-jensen-huang-quantum-computing-stocks-gtc-rigetti-dwave-ionq/), 21 Mar 2025
8. NVIDIA, [GTC 2025 Quantum Day](https://blogs.nvidia.com/blog/gtc-2025-quantum-day), Mar 2025
9. The Quantum Insider, [Quantinuum's $600M raise](https://thequantuminsider.com/2025/09/04/honeywell-announces-600-million-capital-raise-for-quantinuum-at-10-billion-pre-money-equity-valuation-to-advance-quantum-computing-at-scale/), 4 Sep 2025
10. NVIDIA, [NVQLink launch](https://nvidianews.nvidia.com/news/nvidia-nvqlink-quantum-gpu-computing), 28 Oct 2025
11. NVIDIA, [supercomputing centres adopt NVQLink](https://nvidianews.nvidia.com/news/scientific-supercomputing-centers-nvqlink-grace-blackwell-quantum-processors), Nov 2025
12. Google Quantum AI, [Quantum error correction below the surface code threshold](https://www.nature.com/articles/s41586-024-08449-y), Nature 638, Dec 2024
13. IBM, [Real-time decoding of the gross code memory with FPGAs](https://arxiv.org/abs/2510.21600), arXiv:2510.21600, Oct 2025
14. IBM, [Relay-BP decoder](https://www.ibm.com/quantum/blog/relay-bp-error-correction-decoder), IBM Quantum blog
15. IBM, [the path to Starling](https://www.ibm.com/quantum/blog/large-scale-ftqc), IBM Quantum blog, Jun 2025

Market figures are as reported at the time and are not investment advice.
{: .note }
