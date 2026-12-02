module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { texto } = req.body || {};
    if (!texto) return res.status(400).json({ error: 'Texto vazio' });

    // Quebra textos longos em blocos de até 180 caracteres para o TTS nunca cortar
    const partes = texto.match(/.{1,180}(\s|$)/g) || [texto];
    const buffers = [];

    for (const parte of partes) {
      const q = encodeURIComponent(parte.trim());
      const url = `https://googleapis.com{q}&tl=pt-BR&client=gtx`;
      const r = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (r.ok) {
        const arr = await r.arrayBuffer();
        buffers.push(Buffer.from(arr));
      }
    }

    if (buffers.length === 0) return res.status(502).json({ error: 'Falha ao gerar audio' });

    const audioFinal = Buffer.concat(buffers);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioFinal.length);
    return res.status(200).send(audioFinal);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
