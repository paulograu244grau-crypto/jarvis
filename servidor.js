const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
let modeloAtivo = null;

function obterChaveAPI() {
  try {
    return fs.readFileSync('chave.txt', 'utf8').trim();
  } catch (e) {
    return (process.env.API_KEY_GROQ || '').trim();
  }
}

function reqGroq(metodo, caminho, apiKey, bodyObj, cb) {
  const payload = bodyObj ? JSON.stringify(bodyObj) : '';
  const options = {
    hostname: 'api.' + 'groq.com',
    port: 443,
    path: caminho,
    method: metodo,
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    }
  };
  if (payload) options.headers['Content-Length'] = Buffer.byteLength(payload);

  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => cb(null, res.statusCode, data));
  });
  req.on('error', err => cb(err));
  if (payload) req.write(payload);
  req.end();
}

function descobrirModelo(apiKey, cb) {
  if (modeloAtivo) return cb(null, modeloAtivo);
  reqGroq('GET', '/openai/v1/models', apiKey, null, (err, status, data) => {
    if (err || status !== 200) return cb(new Error('Falha ao listar modelos: ' + (data || status)));
    try {
      const lista = JSON.parse(data).data || [];
      const chatModels = lista.map(m => m.id).filter(id =>
        !id.includes('whisper') &&
        !id.includes('guard') &&
        !id.includes('tts') &&
        !id.includes('orpheus') &&
        !id.includes('arabic') &&
        !id.includes('playai') &&
        !id.includes('distil')
      );
      modeloAtivo = chatModels.find(id => id.includes('70b')) || chatModels.find(id => id.includes('llama')) || chatModels.find(id => id.includes('qwen')) || chatModels.shift();
      cb(null, modeloAtivo);
    } catch (e) { cb(e); }
  });
}

http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // 1. ROTA DE VOZ NEURAL DE ESTÚDIO (pt-BR-AntonioNeural)
  if (req.method === 'POST' && req.url === '/api/voz') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { texto } = JSON.parse(body);
        const tts = new MsEdgeTTS();
        await tts.setMetadata('pt-BR-AntonioNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        const { audioStream } = tts.toStream(texto);
        res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
        audioStream.pipe(res);
      } catch (e) {
        res.writeHead(500);
        res.end();
      }
    });
    return;
  }

  // 2. ROTA DA IA GROQ
  if (req.method === 'POST' && req.url === '/api/jarvis') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const apiKey = obterChaveAPI();
      const { messages } = JSON.parse(body);

      descobrirModelo(apiKey, (err, modelId) => {
        if (err || !modelId) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: { message: err ? err.message : 'Nenhum modelo ativo' } }));
          return;
        }
        reqGroq('POST', '/openai/v1/chat/completions', apiKey, { model: modelId, messages, temperature: 0.6, max_tokens: 250 }, (err2, st, respData) => {
          res.writeHead(st || 500, { 'Content-Type': 'application/json' });
          res.end(respData || JSON.stringify({ error: { message: err2 ? err2.message : 'Erro Groq' } }));
        });
      });
    });
    return;
  }

  // 3. ARQUIVOS DO PAINEL 3D
  let filePath = '.' + (req.url === '/' ? '/index.html' : req.url);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); res.end('Nao encontrado'); return; }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    res.end(content);
  });
}).listen(process.env.PORT || 3000, () => console.log('SERVIDOR STARK + VOZ NEURAL ATIVO'));
