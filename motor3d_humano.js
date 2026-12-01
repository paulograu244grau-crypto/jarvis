function criarSecao(x0, y0, z0, rx, rz, segs=22) {
  const pts = [];
  for(let i=0; i<segs; i++) {
    const a = (i/segs)*6.2832;
    pts.push({ x: x0 + Math.cos(a)*rx, y: y0, z: z0 + Math.sin(a)*rz });
  }
  return pts;
}

function malhaCorpo(anelA, anelB, fill, stroke) {
  const quads = [];
  const n = anelA.length;
  for(let i=0; i<n; i++) {
    const j = (i + 1) % n;
    const p1 = p3d(anelA[i].x, anelA[i].y, anelA[i].z);
    const p2 = p3d(anelA[j].x, anelA[j].y, anelA[j].z);
    const p3 = p3d(anelB[j].x, anelB[j].y, anelB[j].z);
    const p4 = p3d(anelB[i].x, anelB[i].y, anelB[i].z);
    const zMed = (p1.z + p2.z + p3.z + p4.z) / 4;
    quads.push({ p1, p2, p3, p4, z: zMed, borda: (i % 3 === 0) });
  }
  quads.sort((a, b) => b.z - a.z);

  cx.save();
  quads.forEach(q => {
    cx.fillStyle = fill;
    cx.strokeStyle = q.borda ? stroke : fill;
    cx.lineWidth = 0.8;
    cx.beginPath();
    cx.moveTo(q.p1.x, q.p1.y); cx.lineTo(q.p2.x, q.p2.y);
    cx.lineTo(q.p3.x, q.p3.y); cx.lineTo(q.p4.x, q.p4.y);
    cx.closePath();
    cx.fill();
    cx.stroke();
  });
  cx.restore();
}

function desenharOperador(agacha, flex, bracoY) {
  const trajeFill = '#132232';
  const trajeEdge = '#2d4b69';
  const peleFill  = '#284057';
  const peleEdge  = '#5b84ab';

  // 1. CABECA E PESCOCO
  const cab = [
    criarSecao(0, 1.32-agacha, 0.00, 0.048, 0.052, 22),
    criarSecao(0, 1.36-agacha, 0.025, 0.050, 0.072, 22),
    criarSecao(0, 1.40-agacha, 0.030, 0.066, 0.088, 22),
    criarSecao(0, 1.44-agacha, 0.025, 0.075, 0.098, 22),
    criarSecao(0, 1.48-agacha, 0.015, 0.077, 0.100, 22),
    criarSecao(0, 1.52-agacha, 0.005, 0.066, 0.086, 22),
    criarSecao(0, 1.55-agacha, 0.000, 0.030, 0.040, 22)
  ];
  for(let i=0; i<cab.length-1; i++) malhaCorpo(cab[i], cab[i+1], peleFill, peleEdge);

  const zRosto = p3d(0, 1.45-agacha, 0.105).z;
  const zNuca  = p3d(0, 1.45-agacha, -0.09).z;
  if (zRosto < zNuca) {
    line(-0.042, 1.45-agacha, 0.105, 0.042, 1.45-agacha, 0.105, '#00f3ff', 2.8, 8);
  }

  // 2. TORSO ANATOMICO (Ombros elevados para alinhar com a barra escapular yO = 1.34 - agacha)
  const torso = [
    criarSecao(0, 0.84-agacha, 0.00, 0.155, 0.095, 22),
    criarSecao(0, 0.94-agacha, 0.01, 0.135, 0.085, 22),
    criarSecao(0, 1.04-agacha, 0.015, 0.128, 0.080, 22),
    criarSecao(0, 1.15-agacha, 0.02, 0.160, 0.096, 22),
    criarSecao(0, 1.26-agacha, 0.02, 0.198, 0.108, 22),
    criarSecao(0, 1.33-agacha, 0.00, 0.180, 0.085, 22),
    criarSecao(0, 1.35-agacha, 0.00, 0.050, 0.052, 22)
  ];
  for(let i=0; i<torso.length-1; i++) malhaCorpo(torso[i], torso[i+1], trajeFill, trajeEdge);

  // 3. BRACOS 100% ALINHADOS COM O EIXO DO EXOESQUELETO (yO = 1.34 - agacha)
  [-1, 1].forEach(d => {
    const yO = 1.34 - agacha;
    const xCot = d * 0.50;
    const xPun = d * (0.74 - flex * 0.08);
    const yPun = yO + bracoY;
    const zPun = flex * 0.16;

    // Secoes musculares exatamente no centro das cintas e hastes do traje
    const sDelt = criarSecao(d*0.19, yO, 0, 0.056, 0.058, 18);
    const sBic1 = criarSecao(d*0.29, yO, 0, 0.046, 0.048, 18);
    const sBic2 = criarSecao(d*0.40, yO, 0, 0.040, 0.042, 18);
    const sCot  = criarSecao(xCot,   yO, 0, 0.035, 0.036, 18);

    const sAnt1 = criarSecao(xCot + (xPun-xCot)*0.35, yO + (yPun-yO)*0.35, zPun*0.35, 0.035, 0.036, 18);
    const sAnt2 = criarSecao(xCot + (xPun-xCot)*0.70, yO + (yPun-yO)*0.70, zPun*0.70, 0.029, 0.030, 18);
    const sPun  = criarSecao(xPun, yPun, zPun, 0.023, 0.025, 18);

    malhaCorpo(sDelt, sBic1, trajeFill, trajeEdge);
    malhaCorpo(sBic1, sBic2, trajeFill, trajeEdge);
    malhaCorpo(sBic2, sCot,  trajeFill, trajeEdge);
    malhaCorpo(sCot,  sAnt1, trajeFill, trajeEdge);
    malhaCorpo(sAnt1, sAnt2, trajeFill, trajeEdge);
    malhaCorpo(sAnt2, sPun,  trajeFill, trajeEdge);

    // Palma da Mao segurando exatamente na manopla laranja (xPun + d*0.03)
    const xPalma = xPun + d * 0.055;
    const sPalmaBase = criarSecao(xPun + d*0.01, yPun, zPun, 0.015, 0.030, 14);
    const sPalmaPonta = criarSecao(xPalma, yPun - 0.004, zPun, 0.012, 0.034, 14);
    malhaCorpo(sPalmaBase, sPalmaPonta, peleFill, peleEdge);

    // Polegar
    const pThumb1 = criarSecao(xPun + d*0.025, yPun - 0.008, zPun + 0.026, 0.007, 0.007, 10);
    const pThumb2 = criarSecao(xPun + d*0.050, yPun - 0.015, zPun + 0.040, 0.005, 0.005, 10);
    malhaCorpo(pThumb1, pThumb2, peleFill, peleEdge);

    // 4 Dedos fechados ao redor da empunhadura
    const dedosCfg = [
      { zOff:  0.023, comp: 0.044, r: 0.0060 },
      { zOff:  0.008, comp: 0.050, r: 0.0064 },
      { zOff: -0.008, comp: 0.046, r: 0.0060 },
      { zOff: -0.023, comp: 0.038, r: 0.0052 }
    ];
    dedosCfg.forEach(dg => {
      const fBase = criarSecao(xPalma, yPun - 0.004, zPun + dg.zOff, dg.r, dg.r, 10);
      const fMeio = criarSecao(xPalma + d*(dg.comp*0.55), yPun - 0.012, zPun + dg.zOff, dg.r*0.9, dg.r*0.9, 10);
      const fPonta = criarSecao(xPalma + d*dg.comp, yPun - 0.022, zPun + dg.zOff, dg.r*0.7, dg.r*0.7, 10);
      malhaCorpo(fBase, fMeio, peleFill, peleEdge);
      malhaCorpo(fMeio, fPonta, peleFill, peleEdge);
    });

    // 4. PERNAS ALINHADAS COM AS BOTAS E JOELHOS
    const yJ = 0.46 - agacha*0.5, zJ = flex*0.12, yQ = 0.84 - agacha;
    const sQua = criarSecao(d*0.11, yQ, 0, 0.080, 0.084, 18);
    const sCox = criarSecao(d*0.12, (yQ+yJ)/2, zJ*0.5, 0.070, 0.074, 18);
    const sJoe = criarSecao(d*0.13, yJ, zJ, 0.050, 0.054, 18);
    const sPan = criarSecao(d*0.14, (yJ+0.10)/2, zJ*0.5, 0.052, 0.056, 18);
    const sTor = criarSecao(d*0.15, 0.10, 0, 0.035, 0.040, 18);
    const sPe  = criarSecao(d*0.15, 0.03, 0.06, 0.044, 0.11, 18);

    malhaCorpo(sQua, sCox, trajeFill, trajeEdge);
    malhaCorpo(sCox, sJoe, trajeFill, trajeEdge);
    malhaCorpo(sJoe, sPan, trajeFill, trajeEdge);
    malhaCorpo(sPan, sTor, trajeFill, trajeEdge);
    malhaCorpo(sTor, sPe, '#1e3246', '#4a6b8c');
  });
}
