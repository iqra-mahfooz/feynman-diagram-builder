'use strict';

// ════════════════════════════════════════════════════════════
//  APPLICATION CONTROLLER
// ════════════════════════════════════════════════════════════

// Application State
const State = {
    diagram: null,
    preset: null,
    tool: 'select',
    connectFrom: null,
    dragNode: null
};

// Canvas element
const canvas = document.getElementById('feynman-canvas');

// Helper function to resize canvas
function resizeCanvas() {
    const cont = canvas.parentElement;
    canvas.width = cont.clientWidth;
    canvas.height = cont.clientHeight;
    renderDiagram(State.diagram);
}

// Load a preset diagram
function loadPreset(preset, btnEl) {
    // Deep clone with resolved visuals
    State.diagram = {
        nodes: preset.nodes.map(n => ({ ...n })),
        edges: preset.edges.map(e => ({ ...e })),
    };
    State.preset = preset;
    State.connectFrom = null;
    
    document.getElementById('empty-hint').style.display = 'none';

    // Update active button
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    updateInfoPanel(preset);
    renderDiagram(State.diagram);
    updateStatus();
}

// Update information panel with preset data
function updateInfoPanel(p) {
    // Theory tag
    const tag = document.getElementById('theory-tag');
    const theoryClass = `theory-${p.theory.replace(/-/g, '')}`;
    tag.className = `process-tag ${theoryClass}`;
    tag.textContent = p.theory;

    document.getElementById('proc-name').textContent = p.name;
    document.getElementById('proc-eq').textContent = p.eq;
    document.getElementById('proc-desc').textContent = p.desc;

    // Properties
    const verts = p.nodes.filter(n => n.isVertex).length;
    const props = p.edges.length;
    const loops = Math.max(0, props - verts + 1);
    const hasLoop = p.nodes.some(n => n.isLoop);
    
    document.getElementById('p-verts').textContent = verts;
    document.getElementById('p-props').textContent = props;
    document.getElementById('p-loops').textContent = hasLoop ? '1 (loop-induced)' : loops;
    document.getElementById('p-coupling').textContent = p.coupling;
    document.getElementById('p-alpha').textContent = `α^${p.alphaOrder}`;
    document.getElementById('order-display').textContent = orderLabel(p.alphaOrder);

    // Feynman rules
    const rules = FEYNMAN_RULES[p.rules] || [];
    const rulesBox = document.getElementById('rules-box');
    rulesBox.innerHTML = rules.map(r =>
        `<div class="rule-item">
            <div class="rule-bullet" style="background:${r.color}"></div>
            <span style="color:#3d3830">${r.text}</span>
        </div>`
    ).join('') || '<span style="color:var(--ink3)">No rules defined.</span>';

    // Amplitude
    const amp = document.getElementById('amplitude-box');
    amp.innerHTML = p.amplitude
        ? formatAmp(p.amplitude)
        : '<span style="color:var(--ink3)">Not defined.</span>';
}

// Format amplitude string with highlighting
function formatAmp(s) {
    return s
        .replace(/iM/g, '<span class="amp-highlight">iM</span>')
        .replace(/−ie/g, '<span class="amp-coupling">−ie</span>')
        .replace(/ig[ₛs]/g, m => `<span class="amp-coupling">${m}</span>`)
        .replace(/ig\b/g, '<span class="amp-coupling">ig</span>')
        .replace(/gₛ/g, '<span class="amp-coupling">gₛ</span>')
        .replace(/γ[μνρ]/g, m => `<span class="amp-math">${m}</span>`)
        .replace(/\n/g, '<br>');
}

// Get order label based on alpha order
function orderLabel(n) {
    return n <= 2 ? 'LO' : n === 3 ? 'NLO' : 'NNLO';
}

// Update status bar
function updateStatus() {
    const d = State.diagram;
    document.getElementById('st-tool').textContent = 
        State.tool.charAt(0).toUpperCase() + State.tool.slice(1);
    document.getElementById('st-nodes').textContent = `Nodes: ${d ? d.nodes.length : 0}`;
    document.getElementById('st-edges').textContent = `Edges: ${d ? d.edges.length : 0}`;
}

// Build preset buttons in left panel
function buildPresets() {
    const container = document.getElementById('preset-list');
    let lastCat = '';
    const catColors = { QED: '#1a6bc4', QCD: '#c96b12', Electroweak: '#b07d12', Higgs: '#2a8a3e' };

    PRESETS.forEach((p, i) => {
        if (p.cat !== lastCat) {
            const lbl = document.createElement('div');
            lbl.className = 'preset-group-label';
            lbl.textContent = p.cat;
            container.appendChild(lbl);
            lastCat = p.cat;
        }
        
        const btn = document.createElement('button');
        btn.className = 'preset-btn';
        const col = catColors[p.cat] || '#6b6259';
        btn.innerHTML = `<span class="preset-dot" style="background:${col}"></span>${p.name}`;
        btn.addEventListener('click', () => loadPreset(p, btn));
        container.appendChild(btn);
    });
}

// Build particle palette
function buildPalette() {
    const grid = document.getElementById('palette-grid');
    const groups = ['quark', 'lepton', 'boson', 'scalar'];
    const groupLabels = { quark: 'Quarks', lepton: 'Leptons', boson: 'Gauge Bosons', scalar: 'Scalars' };

    groups.forEach(g => {
        const lbl = document.createElement('div');
        lbl.style.cssText = 'font-size:8px;letter-spacing:3px;text-transform:uppercase;color:var(--ink3);padding:6px 0 3px;font-weight:700;border-top:1px solid var(--border);margin-top:4px';
        lbl.textContent = groupLabels[g];
        grid.appendChild(lbl);

        Object.entries(PARTICLES)
            .filter(([, v]) => v.group === g)
            .forEach(([id, p]) => {
                const el = document.createElement('div');
                el.className = 'p-item';
                el.draggable = true;
                el.dataset.particle = id;
                el.innerHTML = `
                    <span class="p-symbol" style="color:${p.color}">${p.label}</span>
                    <span class="p-name">${p.name}</span>
                    <span class="p-spin">s=${p.spin}</span>
                `;
                el.title = `${p.name} | mass: ${p.mass} | Q: ${p.charge}`;
                grid.appendChild(el);
            });
    });

    // Build legend in right panel
    const leg = document.getElementById('legend-box');
    const entries = [
        { col: '#1a1612', style: 'solid', label: 'Fermion (solid)' },
        { col: '#1a6bc4', style: 'wavy', label: 'Photon/W/Z (wavy)' },
        { col: '#c96b12', style: 'curly', label: 'Gluon (curly)' },
        { col: '#2a8a3e', style: 'dashed', label: 'Higgs/Scalar (dashed)' },
    ];
    
    entries.forEach(e => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:8px;';
        
        const c = document.createElement('canvas');
        c.width = 50;
        c.height = 16;
        const cx = c.getContext('2d');
        
        switch (e.style) {
            case 'wavy':
                drawWavySmall(cx, 5, 8, 45, 8, e.col);
                break;
            case 'curly':
                drawCurlySmall(cx, 5, 8, 45, 8, e.col);
                break;
            case 'dashed':
                cx.save();
                cx.strokeStyle = e.col;
                cx.lineWidth = 1.8;
                cx.setLineDash([5, 4]);
                cx.beginPath();
                cx.moveTo(5, 8);
                cx.lineTo(45, 8);
                cx.stroke();
                cx.restore();
                break;
            default:
                cx.save();
                cx.strokeStyle = e.col;
                cx.lineWidth = 1.8;
                cx.beginPath();
                cx.moveTo(5, 8);
                cx.lineTo(45, 8);
                cx.stroke();
                cx.restore();
        }
        
        row.appendChild(c);
        const lbl = document.createElement('span');
        lbl.textContent = e.label;
        lbl.style.color = 'var(--ink2)';
        row.appendChild(lbl);
        leg.appendChild(row);
    });
}

// Tool button configuration
const TOOLS = [
    { id: 'tool-select', tool: 'select', hint: 'Click & drag nodes to reposition them' },
    { id: 'tool-solid', tool: 'solid', hint: 'Click two nodes to draw a fermion propagator' },
    { id: 'tool-wavy', tool: 'wavy', hint: 'Click two nodes to draw a photon/W/Z propagator' },
    { id: 'tool-curly', tool: 'curly', hint: 'Click two nodes to draw a gluon propagator' },
    { id: 'tool-dashed', tool: 'dashed', hint: 'Click two nodes to draw a scalar/Higgs propagator' },
    { id: 'tool-delete', tool: 'delete', hint: 'Click a node to remove it and its edges' },
];

// Set up tool buttons
TOOLS.forEach(({ id, tool, hint }) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    
    btn.addEventListener('click', () => {
        State.tool = tool;
        State.connectFrom = null;
        
        document.querySelectorAll('.tbtn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('toolbar-hint').textContent = hint;
        updateStatus();
    });
});

// Canvas interaction handlers
function getNormalizedCoordinates(e) {
    const r = canvas.getBoundingClientRect();
    return {
        nx: (e.clientX - r.left) / canvas.width,
        ny: (e.clientY - r.top) / canvas.height
    };
}

function hitTest(nx, ny) {
    if (!State.diagram) return null;
    const threshold = 18 / Math.min(canvas.width, canvas.height);
    return State.diagram.nodes.find(n => 
        Math.hypot(n.x - nx, n.y - ny) < threshold
    ) || null;
}

// Canvas event listeners
canvas.addEventListener('mousedown', (e) => {
    if (!State.diagram) return;
    
    const { nx, ny } = getNormalizedCoordinates(e);
    const node = hitTest(nx, ny);

    if (State.tool === 'select') {
        if (node) State.dragNode = node;
    } else if (State.tool === 'delete') {
        if (node) {
            State.diagram.nodes = State.diagram.nodes.filter(n => n !== node);
            State.diagram.edges = State.diagram.edges.filter(e => 
                e.from !== node.id && e.to !== node.id
            );
            renderDiagram(State.diagram);
            updateStatus();
        }
    } else {
        // Connect two nodes
        if (node) {
            if (!State.connectFrom) {
                State.connectFrom = node;
                document.getElementById('toolbar-hint').textContent = 
                    `From: ${node.label || node.id} → now click target node`;
            } else if (State.connectFrom !== node) {
                const pId = { solid: 'e', wavy: 'gamma', curly: 'g', dashed: 'H' }[State.tool] || 'e';
                State.diagram.edges.push({
                    from: State.connectFrom.id,
                    to: node.id,
                    p: pId,
                    style: State.tool,
                    arrow: State.tool === 'solid',
                });
                State.connectFrom = null;
                document.getElementById('toolbar-hint').textContent = 
                    'Edge added — click next source node';
                renderDiagram(State.diagram);
                updateStatus();
            }
        }
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!State.dragNode) return;
    
    const { nx, ny } = getNormalizedCoordinates(e);
    State.dragNode.x = Math.max(0.02, Math.min(0.98, nx));
    State.dragNode.y = Math.max(0.02, Math.min(0.98, ny));
    renderDiagram(State.diagram);
});

canvas.addEventListener('mouseup', () => {
    State.dragNode = null;
});

canvas.addEventListener('mouseleave', () => {
    State.dragNode = null;
});

// Clear button
document.getElementById('btn-clear').addEventListener('click', () => {
    State.diagram = null;
    State.preset = null;
    State.connectFrom = null;
    
    document.getElementById('empty-hint').style.display = '';
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    
    // Reset info panel
    document.getElementById('proc-name').textContent = 'Select a process';
    document.getElementById('proc-eq').textContent = 'Choose a preset from the left panel';
    document.getElementById('proc-desc').textContent = 
        'Click any diagram preset to load it on the canvas and see the physics details here.';
    document.getElementById('amplitude-box').innerHTML = 
        'Load a preset to see the scattering amplitude.';
    document.getElementById('rules-box').innerHTML = 
        'Load a diagram to see applicable Feynman rules.';
    document.getElementById('theory-tag').className = 'process-tag theory-default';
    document.getElementById('theory-tag').textContent = '–';
    
    renderDiagram(null);
    updateStatus();
});

// Export button
document.getElementById('btn-export').addEventListener('click', () => {
    const off = document.createElement('canvas');
    off.width = canvas.width;
    off.height = canvas.height;
    const oc = off.getContext('2d');
    
    oc.fillStyle = '#f7f4ef';
    oc.fillRect(0, 0, off.width, off.height);
    oc.drawImage(canvas, 0, 0);
    
    oc.font = '11px "JetBrains Mono",monospace';
    oc.fillStyle = 'rgba(100,90,80,0.4)';
    oc.textAlign = 'right';
    oc.textBaseline = 'bottom';
    oc.fillText('HEP Simulations · Feynman Builder', off.width - 12, off.height - 8);
    
    const a = document.createElement('a');
    a.download = 'feynman-diagram.png';
    a.href = off.toDataURL('image/png');
    a.click();
});

// Initialize application
window.addEventListener('resize', resizeCanvas);
buildPresets();
buildPalette();
resizeCanvas();

// Load default preset
loadPreset(PRESETS[0], document.querySelector('.preset-btn'));