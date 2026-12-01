let mostrarRotulos = true;
let listaMotoresFrame = [];

function motorQDD(x, y, z, r, tag) {
  const cor = cargaAtual > 80 ? '#ff3d00' : '#ff9d00';
  const c0 = p3d(x, y, z);
  cx.save();
  cx.fillStyle = '#1c1408';
  cx.beginPath(); cx.arc(c0.x, c0.y, r * 135, 0, 6.2832); cx.fill();

  cx.shadowBlur = 12; cx.shadowColor = cor;
  for(let d=-0.028; d<=0.028; d+=0.028) {
    cx.strokeStyle = d===0 ? '#fff' : cor; cx.lineWidth = d===0 ? 1.2 : 2.2; cx.beginPath();
    for(let i=0; i<=20; i++) {
      const t = (i/20)*6.2832;
      const p = p3d(x+d, y + Math.cos(t)*r, z + Math.sin(t)*r);
      if(i===0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
    }
    cx.stroke();
  }
  const velGiro = (cargaAtual > 80 ? 0.04 : 0.14) * (testarMov ? 2.5 : 1);
  for(let k=0; k<6; k++) {
    const a = pulso * velGiro + (k * 1.047);
    const p1 = p3d(x, y + Math.cos(a)*r*0.3, z + Math.sin(a)*r*0.3);
    const p2 = p3d(x, y + Math.cos(a)*r*0.95, z + Math.sin(a)*r*0.95);
    cx.strokeStyle = cor; cx.lineWidth = 1.6;
    cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke();
  }
  cx.restore();

  // Guarda posicao na tela para desenhar os rotulos organizados nas bordas sem sobreposicao
  listaMotoresFrame.push({ x: c0.x, y: c0.y, tag: tag, cor: cor });
}

// Desenha linhas de chamada HUD organizadas na esquerda e direita (nunca se cruzam!)
function desenharRotulosHUD() {
  if (!mostrarRotulos || listaMotoresFrame.length === 0) return;
  const meioX = cv.width / 2;
  const esq = listaMotoresFrame.filter(m => m.x < meioX).sort((a, b) => a.y - b.y);
  const dir = listaMotoresFrame.filter(m => m.x >= meioX).sort((a, b) => a.y - b.y);

  const processarLado = (lista, ladoDir) => {
    let ultimoY = 55;
    lista.forEach(m => {
      const targetY = Math.max(m.y, ultimoY + 26);
      ultimoY = targetY;
      const margemX = ladoDir ? cv.width - 115 : 15;
      const cotoveloX = ladoDir ? m.x + 28 : m.x - 28;

      cx.save();
      cx.strokeStyle = m.cor; cx.lineWidth = 1.1;
      cx.beginPath();
      cx.moveTo(m.x, m.y);
      cx.lineTo(cotoveloX, targetY);
      cx.lineTo(ladoDir ? margemX - 5 : margemX + 95, targetY);
      cx.stroke();

      cx.fillStyle = 'rgba(2, 12, 24, 0.85)';
      cx.fillRect(margemX - 3, targetY - 10, 102, 15);
      cx.fillStyle = m.cor; cx.font = 'bold 10px Consolas';
      cx.fillText(m.tag, margemX, targetY + 1);
      cx.restore();
    });
  };

  processarLado(esq, false);
  processarLado(dir, true);
}

function caboEnergia(listaPts, cor, esp=2.5) {
  cx.save();
  cx.strokeStyle = cor; cx.lineWidth = esp;
  cx.shadowBlur = 6; cx.shadowColor = cor;
  cx.beginPath();
  for(let i=0; i<listaPts.length; i++) {
    const pt = listaPts[i];
    const p = p3d(pt.x, pt.y, pt.z);
    if (i === 0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
  }
  cx.stroke();

  const totalSegs = listaPts.length - 1;
  const pos = (pulso * 0.05) % totalSegs;
  const seg = Math.floor(pos);
  const frac = pos - seg;
  const a = listaPts[seg], b = listaPts[seg + 1];
  const pp = p3d(a.x + (b.x - a.x)*frac, a.y + (b.y - a.y)*frac, a.z + (b.z - a.z)*frac);
  cx.fillStyle = '#ffffff';
  cx.beginPath(); cx.arc(pp.x, pp.y, 3.2, 0, 6.2832); cx.fill();
  cx.restore();
}

function desenharCostasEBateria(yQ, yO, yJ, zJ, offC, offP, offB) {
  if (camadas.chassi) {
    for(let vy=0.06; vy<=0.48; vy+=0.055) {
      blocoSolido(0, yQ+vy, -0.13 - offC, 0.09, 0.032, 0.06, '#1b3145', '#00f3ff');
    }
    vigaCNC(0, yQ+0.04, -0.13 - offC, 0, yQ+0.50, -0.13 - offC, 0.055);
    blocoSolido(0, yO+0.02, -0.12 - offC*0.6, 0.50, 0.055, 0.07, '#1b3145', '#00f3ff');
  }

  if (camadas.bateria) {
    const zBat = -0.21 - offC*1.25;
    line(-0.08, yQ+0.15, -0.13-offC, -0.08, yQ+0.15, zBat, '#80deea', 2.4);
    line( 0.08, yQ+0.15, -0.13-offC,  0.08, yQ+0.15, zBat, '#80deea', 2.4);
    line(-0.08, yQ+0.40, -0.13-offC, -0.08, yQ+0.40, zBat, '#80deea', 2.4);
    line( 0.08, yQ+0.40, -0.13-offC,  0.08, yQ+0.40, zBat, '#80deea', 2.4);

    blocoSolido(0, yQ+0.28, zBat, 0.25, 0.34, 0.09, '#4a2c06', '#ff9d00');
    blocoSolido(0, yQ+0.42, zBat-0.005, 0.22, 0.042, 0.092, '#0b4228', '#00e676');
    for(let cy=0.14; cy<=0.35; cy+=0.05) {
      blocoSolido(0, yQ+cy, zBat-0.005, 0.21, 0.032, 0.092, '#0c435e', '#00f3ff');
    }
    blocoSolido(-0.155, yQ+0.24, -0.18 - offC, 0.048, 0.24, 0.055, '#0b4228', '#00e676');
    blocoSolido( 0.155, yQ+0.24, -0.18 - offC, 0.048, 0.24, 0.055, '#0b4228', '#00e676');
  }

  if (camadas.fiacao) {
    const zB = -0.21 - offC*1.25;
    [-1, 1].forEach(d => {
      const dx = d * offP, bx = d * offB;
      caboEnergia([
        {x: d*0.08, y: yQ+0.22, z: zB-0.03},
        {x: d*0.16, y: yQ+0.04, z: -0.12-offC*0.5},
        {x: d*0.24+dx, y: yQ, z: 0},
        {x: d*0.22+dx, y: yJ, z: zJ}
      ], '#ff9d00', 2.6);
      caboEnergia([
        {x: d*0.08, y: yQ+0.36, z: zB-0.03},
        {x: d*0.22, y: yO+0.02, z: -0.11-offC*0.6},
        {x: d*0.25+bx, y: yO, z: 0},
        {x: d*0.50+bx, y: yO, z: 0}
      ], '#ff9d00', 2.6);
    });
  }
}

function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  listaMotoresFrame = [];
  pulso += 1;

  if (montando) {
    explosao -= 0.015;
    if (explosao <= 0) { explosao = 0; montando = false; }
  }

  if (testarMov && explosao === 0) faseMov += (cargaAtual > 80 ? 0.025 : 0.07);
  const flex = (testarMov && explosao === 0) ? Math.sin(faseMov) * 0.5 + 0.5 : 0;
  const agacha = flex * 0.14, bracoY = flex * 0.22;

  for(let r of [0.95, 0.72, 0.45]) {
    cx.strokeStyle = 'rgba(0,243,255,0.25)'; cx.lineWidth = r===0.95 ? 2 : 1; cx.beginPath();
    for(let i=0; i<=48; i++) {
      const a = (i/48)*6.2832;
      const p = p3d(Math.cos(a)*r, 0, Math.sin(a)*r);
      if(i===0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
    }
    cx.stroke();
  }

  const offP = explosao * 0.28, offB = explosao * 0.35, offC = explosao * 0.42, offM = explosao * 0.18;
  const yJ = 0.46 - agacha * 0.5, zJ = flex * 0.12, yQ = 0.86 - agacha, yO = yQ + 0.48;
  const costasVisiveis = p3d(0, 1.0, -0.25).z < p3d(0, 1.0, 0.25).z;

  if (!costasVisiveis) desenharCostasEBateria(yQ, yO, yJ, zJ, offC, offP, offB);
  if (camadas.operador) desenharOperador(agacha, flex, bracoY);
  if (costasVisiveis) desenharCostasEBateria(yQ, yO, yJ, zJ, offC, offP, offB);

  if (camadas.chassi) {
    [-0.15, 0.15].forEach(lx => {
      blocoSolido(lx, 0.02, 0.04, 0.13, 0.035, 0.28, '#1b3145', '#00f3ff');
      blocoSolido(lx, 0.07, -0.06, 0.12, 0.08, 0.07, '#1b3145', '#00f3ff');
      line(lx-0.065, 0.03, 0, lx-0.065, 0.12, 0, '#00f3ff', 2.4);
      line(lx+0.065, 0.03, 0, lx+0.065, 0.12, 0, '#00f3ff', 2.4);
      blocoSolido(lx, 0.12, 0, 0.15, 0.025, 0.03, '#25435e', '#80deea');
    });

    [-1, 1].forEach(d => {
      const dx = d * offP;
      blocoSolido(d*0.21+dx, 0.12, 0, 0.04, 0.04, 0.05, '#1b3145', '#00f3ff');
      vigaCNC(d*0.21+dx, 0.12, 0, d*0.22+dx, yJ, zJ, 0.055);
      pistao(d*0.18+dx, 0.16, -0.04, d*0.19+dx, yJ-0.04, zJ-0.04);
      cinta(d*0.14+dx, (0.12+yJ)/2, zJ/2, 0.058, 0.062, 0.05);

      vigaCNC(d*0.22+dx, yJ, zJ, d*0.24+dx, yQ, 0, 0.065);
      pistao(d*0.20+dx, yJ+0.04, zJ-0.04, d*0.21+dx, yQ-0.04, -0.04);
      cinta(d*0.12+dx, (yJ+yQ)/2, zJ/2, 0.076, 0.082, 0.06);
      blocoSolido(d*0.21+dx*0.5, yQ, -0.02, 0.08, 0.05, 0.06, '#1b3145', '#00f3ff');
    });

    blocoSolido(0, yQ, 0.08, 0.36, 0.055, 0.04, '#1b3145', '#00f3ff');

    [-1, 1].forEach(d => {
      const bx = d * offB;
      vigaCNC(d*0.24, yO+0.02, -0.10-offC*0.6, d*0.25+bx, yO, 0, 0.045);
      blocoSolido(d*0.25+bx, yO, 0, 0.065, 0.065, 0.065, '#1b3145', '#00f3ff');
      vigaCNC(d*0.25+bx, yO, 0, d*0.50+bx, yO, 0, 0.045);
      pistao(d*0.28+bx, yO+0.035, 0, d*0.48+bx, yO+0.035, 0);
      cinta(d*0.35+bx, yO-0.02, 0, 0.048, 0.048, 0.04);

      const xPunho = d*(0.74 - flex*0.08)+bx, yPunho = yO + bracoY, zPunho = flex*0.16;
      vigaCNC(d*0.50+bx, yO, 0, xPunho, yPunho, zPunho, 0.04);
      cinta(d*(0.60 - flex*0.04)+bx, yO + bracoY*0.5 - 0.015, zPunho*0.5, 0.038, 0.038, 0.04);
      blocoSolido(xPunho + d*0.03, yPunho, zPunho, 0.06, 0.045, 0.03, '#3d2608', '#ff9d00');
    });
  }

  if (camadas.fiacao) {
    [-1, 1].forEach(d => {
      const dx = d * offP, bx = d * offB;
      const xPunho = d*(0.74 - flex*0.08)+bx, yPunho = yO + bracoY, zPunho = flex*0.16;
      caboEnergia([
        {x: d*0.25+bx, y: yO-0.02, z: 0.03},
        {x: d*0.50+bx, y: yO-0.02, z: 0.03},
        {x: xPunho, y: yPunho, z: zPunho+0.02}
      ], '#00e676', 2.0);
      caboEnergia([
        {x: d*0.15, y: 0.04, z: 0.05},
        {x: d*0.21+dx, y: 0.12, z: 0.03},
        {x: d*0.22+dx, y: yJ, z: zJ+0.03}
      ], '#00e676', 2.0);
    });
  }

  if (camadas.motores) {
    motorQDD(-0.23 - offP - offM, yJ, zJ, 0.056, 'M1-JOELHO E');
    motorQDD( 0.23 + offP + offM, yJ, zJ, 0.056, 'M2-JOELHO D');
    motorQDD(-0.25 - offP - offM, yQ, 0,  0.064, 'M3-QUADRIL E');
    motorQDD( 0.25 + offP + offM, yQ, 0,  0.064, 'M4-QUADRIL D');
    motorQDD(-0.50 - offB, yO + offM, 0,  0.048, 'M5-COTOVELO E');
    motorQDD( 0.50 + offB, yO + offM, 0,  0.048, 'M6-COTOVELO D');
    desenharRotulosHUD();
  }

  cx.fillStyle = '#00f3ff'; cx.font = '11px Consolas';
  cx.fillText('SUBSISTEMAS: ' + Object.keys(camadas).filter(k => camadas[k]).join(' + ').toUpperCase(), 14, 22);
  cx.fillStyle = '#ff9d00';
  cx.fillText(costasVisiveis ? 'VISTA DORSAL: BATERIA 72V + BMS + KERS VISÍVEIS' : 'VISTA FRONTAL: OPERADOR & ATUADORES', 14, 38);

  if (girar && !drag) ang += 0.011;
  requestAnimationFrame(loop);
}
loop();
