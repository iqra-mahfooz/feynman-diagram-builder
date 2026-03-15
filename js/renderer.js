'use strict';

// ════════════════════════════════════════════════════════════
//  RENDERER MODULE
// ════════════════════════════════════════════════════════════

// Particle color lookup
function pColor(id) {
    return (PARTICLES[id] && PARTICLES[id].color) || '#1a1612';
}

// Propagator drawing functions
function drawSolid(x1, y1, x2, y2, col, lw = 2) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
}

function drawWavy(x1, y1, x2, y2, col) {
    const ctx = canvas.getContext('2d');
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const nw = Math.max(3, Math.round(len / 16));
    const step = len / (nw * 2);
    
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    
    for (let i = 0; i < nw * 2; i++) {
        const sign = (i % 2 === 0) ? 1 : -1;
        const t = (i + 1) * step;
        const cpx = x1 + ux * (i * step + step * 0.5) + nx * 7 * sign;
        const cpy = y1 + uy * (i * step + step * 0.5) + ny * 7 * sign;
        const ex = x1 + ux * t + nx * 7 * sign;
        const ey = y1 + uy * t + ny * 7 * sign;
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
    }
    ctx.stroke();
    ctx.restore();
}

function drawCurly(x1, y1, x2, y2, col) {
    const ctx = canvas.getContext('2d');
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const nl = Math.max(2, Math.round(len / 16));
    const step = len / nl;
    
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    for (let i = 0; i < nl; i++) {
        const t0 = i * step;
        const t1 = t0 + step * 0.5;
        const t2 = t0 + step;
        const sx = x1 + ux * t0, sy = y1 + uy * t0;
        const mx = x1 + ux * t1, my = y1 + uy * t1;
        const ex = x1 + ux * t2, ey = y1 + uy * t2;
        
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(
            sx + nx * 8, sy + ny * 8,
            mx + nx * 8, my + ny * 8,
            mx, my
        );
        ctx.bezierCurveTo(
            mx - nx * 8, my - ny * 8,
            ex - nx * 8, ey - ny * 8,
            ex, ey
        );
        ctx.stroke();
    }
    ctx.restore();
}

function drawDashed(x1, y1, x2, y2, col) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
}

function drawArrow(x1, y1, x2, y2, col) {
    const ctx = canvas.getContext('2d');
    const dx = x2 - x1, dy = y2 - y1;
    const t = 0.58;
    const ax = x1 + dx * t, ay = y1 + dy * t;
    const ang = Math.atan2(dy, dx);
    const sz = 10;
    
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * sz, ay + Math.sin(ang) * sz);
    ctx.lineTo(ax + Math.cos(ang + 2.6) * sz * 0.55, ay + Math.sin(ang + 2.6) * sz * 0.55);
    ctx.lineTo(ax + Math.cos(ang - 2.6) * sz * 0.55, ay + Math.sin(ang - 2.6) * sz * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawEdgeLabel(x1, y1, x2, y2, label, col) {
    const ctx = canvas.getContext('2d');
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = y2 - y1, dy = x1 - x2;
    const dl = Math.hypot(dx, dy) || 1;
    const ox = mx + (dx / dl) * 18;
    const oy = my + (dy / dl) * 18;
    
    ctx.save();
    ctx.font = 'bold 11px "JetBrains Mono",monospace';
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, ox, oy);
    ctx.restore();
}

function drawPropagator(edge, nodeMap, W, H) {
    const fn = nodeMap[edge.from];
    const tn = nodeMap[edge.to];
    if (!fn || !tn) return;
    
    const x1 = fn.x * W, y1 = fn.y * H;
    const x2 = tn.x * W, y2 = tn.y * H;
    const col = pColor(edge.p);
    
    switch (edge.style) {
        case 'wavy':   drawWavy(x1, y1, x2, y2, col);   break;
        case 'curly':  drawCurly(x1, y1, x2, y2, col);  break;
        case 'dashed': drawDashed(x1, y1, x2, y2, col); break;
        default:       drawSolid(x1, y1, x2, y2, col);  break;
    }
    
    if (edge.arrow) drawArrow(x1, y1, x2, y2, col);
    if (edge.label) drawEdgeLabel(x1, y1, x2, y2, edge.label, col);
}

function drawNode(node, W, H) {
    const ctx = canvas.getContext('2d');
    const x = node.x * W, y = node.y * H;
    
    if (node.isVertex) {
        // Filled circle — interaction point
        ctx.save();
        ctx.fillStyle = node.isLoop ? '#b07d12' : '#1a1612';
        ctx.strokeStyle = node.isLoop ? '#b07d12' : '#1a1612';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Outer ring
        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        
        // Loop label
        if (node.label) {
            ctx.save();
            ctx.font = '10px "JetBrains Mono",monospace';
            ctx.fillStyle = '#b07d12';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(node.label, x, y - 13);
            ctx.restore();
        }
    } else {
        const col = pColor(node.particle);
        ctx.save();
        ctx.fillStyle = col;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Label
        if (node.label) {
            const lx = node.incoming ? x - 20 : x + 20;
            const align = node.incoming ? 'right' : 'left';
            ctx.font = 'bold 13px "Crimson Pro",serif';
            ctx.fillStyle = col;
            ctx.textAlign = align;
            ctx.textBaseline = 'middle';
            
            // Antiparticle bar
            if (node.anti) {
                ctx.fillText(node.label.replace('⁺', '').replace('̄', ''), lx, y);
            } else {
                ctx.fillText(node.label, lx, y);
            }
        }
        ctx.restore();
    }
}

function drawGrid(W, H) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = 'rgba(180,170,160,0.2)';
    ctx.lineWidth = 1;
    const gs = 40;
    
    for (let x = 0; x < W; x += gs) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
    }
    for (let y = 0; y < H; y += gs) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }
    ctx.restore();
}

function drawEmptyCanvas(W, H) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = 'rgba(150,140,130,0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();
    ctx.restore();
}

// Small preview drawings for legend
function drawWavySmall(cx, x1, y1, x2, y2, col) {
    cx.save();
    cx.strokeStyle = col;
    cx.lineWidth = 1.5;
    cx.lineCap = 'round';
    const dx = x2 - x1, len = Math.abs(dx);
    const nw = 3, step = len / (nw * 2);
    
    cx.beginPath();
    cx.moveTo(x1, y1);
    for (let i = 0; i < nw * 2; i++) {
        const sign = (i % 2 === 0) ? 1 : -1;
        const t = (i + 1) * step;
        cx.quadraticCurveTo(
            x1 + i * step + step * 0.5,
            y1 + 5 * sign,
            x1 + t,
            y1 + 5 * sign
        );
    }
    cx.stroke();
    cx.restore();
}

function drawCurlySmall(cx, x1, y1, x2, y2, col) {
    cx.save();
    cx.strokeStyle = col;
    cx.lineWidth = 1.5;
    const nl = 3, step = (x2 - x1) / nl;
    
    for (let i = 0; i < nl; i++) {
        const sx = x1 + i * step;
        const mx = sx + step * 0.5;
        const ex = sx + step;
        
        cx.beginPath();
        cx.moveTo(sx, y1);
        cx.bezierCurveTo(
            sx + 2, y1 - 6,
            mx + 2, y1 - 6,
            mx, y1
        );
        cx.bezierCurveTo(
            mx - 2, y1 + 6,
            ex - 2, y1 + 6,
            ex, y1
        );
        cx.stroke();
    }
    cx.restore();
}

// Main rendering function
function renderDiagram(diagram) {
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, W, H);
    drawGrid(W, H);
    
    if (!diagram) {
        drawEmptyCanvas(W, H);
        return;
    }
    
    const nodeMap = {};
    diagram.nodes.forEach(n => nodeMap[n.id] = n);
    
    // Draw edges first (bottom layer)
    diagram.edges.forEach(e => drawPropagator(e, nodeMap, W, H));
    
    // Draw nodes on top
    diagram.nodes.forEach(n => drawNode(n, W, H));
}