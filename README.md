# Feynman Diagram Builder

Interactive **Feynman diagram construction tool** for High Energy Physics.

This project allows users to **draw, explore, and analyze particle interaction diagrams** used in Quantum Field Theory (QFT), including processes from **QED, QCD, Electroweak theory, and the Higgs sector**.

Part of the **HEP Interactive Simulations** portfolio.

---

## Live Demo

https://iqra-mahfooz.github.io/feynman-diagram-builder/

---

## Features

• Interactive **canvas-based diagram editor**  
• Draw **fermion, boson, gluon, and scalar propagators**  
• Select particle types from a **palette panel**  
• Load **preset particle physics processes**  
• View **Feynman rules and matrix elements**  
• Real-time **diagram properties analysis**  
• Export diagrams as **PNG images**

---

## Supported Physics

The builder includes processes from major particle physics theories:

### Quantum Electrodynamics (QED)
- Electron–positron annihilation
- Photon exchange
- Compton scattering

### Quantum Chromodynamics (QCD)
- Quark–gluon interactions
- Gluon propagators
- Parton scattering

### Electroweak Theory
- W and Z boson exchange
- Weak interaction processes

### Higgs Sector
- Higgs boson interactions
- Scalar propagators

---

## Interface Overview

### Diagram Canvas
The central workspace where diagrams are created and edited.

Tools include:

- Select / move nodes
- Fermion lines
- Photon / W / Z propagators
- Gluon propagators
- Scalar (Higgs) lines
- Delete elements

### Particle Palette
Quick access to particle types used in Standard Model interactions.

### Physics Panel
Displays:

- Process description
- Feynman rules
- Coupling constants
- Loop order
- Matrix element structure

---

## Technology Stack

- **HTML5 Canvas**
- **Vanilla JavaScript**
- **Custom rendering engine**
- **Modular JS architecture**
- **CSS UI system**

No frameworks — everything implemented from scratch.

---

## Project Structure
feynman-diagram-builder
│
├── index.html
├── css/
│ └── styles.css
│
├── js/
│ ├── data.js
│ ├── renderer.js
│ └── app.js
│
└── README.md


---

## Part of HEP Interactive Simulations

This project is one module in a larger computational physics portfolio.

Main hub:

https://iqra-mahfooz.github.io/hep-interactive-simulations/

Other simulations include:

- Proton–Proton Collider Simulator
- Quantum Wavefunction Visualizer
- Lorentz Transformation Explorer
- Detector Simulation

---

## Motivation

Feynman diagrams are a **central tool in modern particle physics**, representing perturbative contributions to scattering amplitudes.

This tool aims to make them **interactive and visual**, helping students and researchers explore particle interactions more intuitively.

---

## Future Improvements

- Loop diagram support
- Automatic amplitude generation
- Momentum labeling
- TikZ / LaTeX export
- Drag-drop particle creation
- Monte Carlo event visualization

---

## Author

Developed as part of a **computational particle physics portfolio**.

GitHub  
https://github.com/iqra-mahfooz

---

## License

MIT License