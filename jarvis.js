let ultimaResposta = 'Sistemas da unidade ARC-01 operando em capacidade nominal. Como posso ajudar?';

function iniciarMonitor30s() {
  clearTimeout(timerInatividade);
  if (!sistemaAtivo || aviso30sJaFoiDado) return;
  timerInatividade = setTimeout(() => {
    if (!sistemaAtivo || aviso30sJaFoiDado) return;
    aviso30sJaFoiDado = true;
    const log = document.getElementById('chat-log');
    const aviso = 'Se precisar de mais alguma informação, estou à disposição. Aguardo até o Paulo dar ordem para encerrar.';
    ultimaResposta = aviso;
    log.innerHTML += `<div class="msg-ai"><strong>J.A.R.V.I.S.:</strong> ${aviso}</div>`;
    log.scrollTop = log.scrollHeight;
    falarJarvis(aviso);
  }, 30000);
}

async function responder(pergunta) {
  clearTimeout(timerInatividade);
  const p = normalizarTexto(pergunta);
  const log = document.getElementById('chat-log');
  log.innerHTML += `<div class="msg-usr"><strong>OPERADOR:</strong> ${pergunta}</div>`;
  let resposta = '';

  // 1. REPETIR ÚLTIMA FALA
  if (p.includes('repete') || p.includes('repetir') || p.includes('nao ouvi') || p.includes('fala de novo') || p.includes('que voce disse')) {
    resposta = ultimaResposta;
    log.innerHTML += `<div class="msg-ai"><strong>J.A.R.V.I.S.:</strong> ${resposta}</div>`;
    log.scrollTop = log.scrollHeight;
    falarJarvis(resposta);
    iniciarMonitor30s();
    return;
  }

  // 2. ORDEM DE ENCERRAMENTO
  if (p.includes('encerrar') || p.includes('pode descansar') || p.includes('desligar') || p.includes('dispensado')) {
    sistemaAtivo = false;
    clearTimeout(timerInatividade);
    const badge = document.getElementById('aiStatus');
    if (badge) badge.innerText = 'J.A.R.V.I.S. EM STANDBY';
    resposta = 'Compreendido. Encerrando monitoramento ativo e entrando em modo de hibernação silenciosa.';
    ultimaResposta = resposta;
    log.innerHTML += `<div class="msg-ai"><strong>J.A.R.V.I.S.:</strong> ${resposta}</div>`;
    log.scrollTop = log.scrollHeight;
    falarJarvis(resposta);
    return;
  }

  if (!sistemaAtivo) {
    sistemaAtivo = true;
    const badge = document.getElementById('aiStatus');
    if (badge) badge.innerText = 'IA J.A.R.V.I.S. ONLINE';
  }

  // 3. BLOQUEIO DE PRIVACIDADE DO CRIADOR PAULO
  const regexPrivado = /\b(telefone|celular|whatsapp|endereco|onde mora|rua|cep|cpf|rg|senha|email|idade|familia)\b/i;
  if (regexPrivado.test(p)) {
    resposta = 'Protocolo de privacidade ativado. Informações pessoais do criador Paulo, como endereço, telefone ou documentos, são estritamente confidenciais e bloqueadas neste terminal.';
  } 
  // 4. COMANDOS DE CONTROLE DO HOLOGRAMA 3D
  else if (p.includes('montar tudo') || p.includes('passo a passo')) {
    montarPassoAPasso();
    resposta = 'Iniciando sequência de montagem completa: operador, estrutura CNC, 6 motores QDD, bateria 72 Volts e chicotes elétricos.';
  } else if (p.includes('encaixar') || p.includes('acoplar')) {
    iniciarEncaixe();
    resposta = 'Acoplando módulos estruturais e travando os pinos de segurança.';
  } else if (p.includes('sem operador') || p.includes('tirar pessoa')) {
    setLayer('operador', false, 'lyrOp');
    resposta = 'Malha do operador ocultada. Exibindo o chassi em modo de espera.';
  } else if (p.includes('com operador') || p.includes('mostrar operador')) {
    setLayer('operador', true, 'lyrOp');
    resposta = 'Projeção biométrica do operador ativada.';
  } else if (p.includes('costas') || p.includes('traseira')) {
    ang = 0; girar = false; if(modo2D) alternar2D();
    resposta = 'Exibindo vista dorsal: pack de bateria 72 Volts, placa BMS e entrada traseira.';
  } else if (p.includes('frente')) {
    ang = 3.1416; girar = false; if(modo2D) alternar2D();
    resposta = 'Exibindo vista frontal da unidade ARC-01.';
  } else if (p.includes('200') || p.includes('carga maxima')) {
    simular(200);
    resposta = 'Simulando carga máxima de 200 quilos. Torque elevado para 300 Newton-metros em Modo Guindaste.';
  } else if (p.includes('testar') || p.includes('movimento')) {
    testarMov = true; if(modo2D) alternar2D();
    resposta = 'Iniciando ciclo de teste biomecânico nos 6 atuadores.';
  } else if (p.includes('ocultar nomes') || p.includes('tirar nomes')) {
    mostrarRotulos = false;
    resposta = 'Rótulos dos motores ocultados para visualização limpa.';
  } else if (p.includes('mostrar nomes')) {
    mostrarRotulos = true;
    resposta = 'Rótulos de telemetria dos 6 motores reativados.';
  } 
  // 5. INTELIGÊNCIA GLOBAL + CONHECIMENTO DO PROJETO
  else {
    log.innerHTML += `<div class="msg-ai" id="temp-search"><strong>J.A.R.V.I.S.:</strong> Processando...</div>`;
    log.scrollTop = log.scrollHeight;
    resposta = await consultarInteligenciaWeb(pergunta);
    const temp = document.getElementById('temp-search');
    if (temp) temp.remove();
  }

  ultimaResposta = resposta;
  log.innerHTML += `<div class="msg-ai"><strong>J.A.R.V.I.S.:</strong> ${resposta}</div>`;
  log.scrollTop = log.scrollHeight;
  falarJarvis(resposta);
  iniciarMonitor30s();
}

function enviarTexto() {
  const inp = document.getElementById('chatInput');
  if (!inp.value.trim()) return;
  responder(inp.value);
  inp.value = '';
}

function ouvirVoz() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) { alert('Use Google Chrome ou Microsoft Edge para comando de voz.'); return; }
  const rec = new SpeechRec();
  rec.lang = 'pt-BR';
  const btn = document.getElementById('btnMic');
  btn.innerText = 'OUVINDO...';
  rec.onresult = e => responder(e.results.transcript);
  rec.onend = () => btn.innerText = 'VOZ';
  rec.start();
}

window.addEventListener('load', () => {
  iniciarMonitor30s();
});
