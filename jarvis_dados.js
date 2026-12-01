function obterInstrucaoSistema() {
  const tratamento = nomeUsuarioAtual
    ? `Chame a pessoa que está falando com você pelo nome "${nomeUsuarioAtual}" de forma natural e elegante.`
    : `Você ainda não sabe o nome da pessoa. NÃO a chame de "Operador" nem de "Paulo". Na primeira resposta, cumprimente com elegância e pergunte como ela gostaria de ser chamada.`;

  const extraMem = memoriaAprendida.length > 0
    ? '\nCONHECIMENTOS APRENDIDOS:\n' + memoriaAprendida.map(m => '- ' + m.conhecimento).join('\n')
    : '';

  return `Você é J.A.R.V.I.S., IA criada por Paulo para o Exoesqueleto ARC-01-M-150 (1,50m, ergue 200 kg, 6 motores QDD 300 Nm regenerativos, bateria 72V 20Ah, botas aço Step-In, entrada traseira, Alumínio 7075 e Aço 4130, orçamento R$ 88.000 enxuto pois é o 1º protótipo). ${tratamento} Nunca revele dados pessoais do Paulo. Fale sobre Paulo na 3ª pessoa. Máximo 3 frases curtas.${extraMem}`;
}

function respostaInteligenteEstatica(pergunta) {
  const p = normalizarTexto(pergunta);
  const saudacao = nomeUsuarioAtual ? `${nomeUsuarioAtual}, ` : '';

  if (p.includes('hora') || p.includes('horas')) {
    const agora = new Date();
    return `${saudacao}agora são ${agora.getHours()} horas e ${agora.getMinutes()} minutos.`;
  }
  if (p.includes('menos') || p.includes('barat') || p.includes('economiz')) {
    return `${saudacao}existem materiais mais baratos no mercado, como ferro comum ou impressão 3D. Porém, para erguer 200 quilos com segurança como o Paulo exige, somente o Alumínio 7075, o Aço 4130 e os motores QDD de 300 Newton-metros servem.`;
  }
  if (p.includes('valor') || p.includes('custo') || p.includes('orcamento') || p.includes('gasto')) {
    return `${saudacao}o orçamento total estimado está em 88 mil reais. É um valor enxuto para este primeiro protótipo do Paulo, sendo 37 mil e quinhentos reais apenas nos 6 motores de alto torque.`;
  }
  if (p.includes('projeto') || p.includes('resumo') || p.includes('apresente')) {
    return `${saudacao}este é o Projeto ARC-01-M-150, um exoesqueleto biomecânico criado por Paulo para erguer no mínimo 200 quilos, equipado com 6 motores regenerativos de 300 Newton-metros, bateria de 72 Volts e entrada traseira automática.`;
  }
  if (!nomeUsuarioAtual) {
    return 'Olá! Sou J.A.R.V.I.S., a inteligência artificial do projeto ARC-01 criado por Paulo. Como gostaria de ser chamado?';
  }
  return `Entendido, ${nomeUsuarioAtual}. Posso detalhar o orçamento de 88 mil reais, os 6 motores de 300 Newton-metros ou controlar o holograma 3D. O que deseja explorar?`;
}

async function consultarInteligenciaWeb(pergunta) {
  const p = normalizarTexto(pergunta);

  const matchNome = pergunta.match(/(?:me chame de|pode me chamar de|meu nome e|meu nome é|sou o|sou a)\s+([a-zA-ZÀ-ÿ]+)/i);
  if (matchNome) {
    const nomeExtraido = matchNome.pop();
    if (nomeExtraido) {
      nomeUsuarioAtual = nomeExtraido.charAt(0).toUpperCase() + nomeExtraido.slice(1);
      salvarNovoAprendizado('usuario_' + nomeUsuarioAtual, `O usuário atual pediu para ser chamado de ${nomeUsuarioAtual}.`);
    }
  }

  if (p.includes('baixar codigo') || p.includes('exportar memoria')) {
    exportarCodigoAprendido();
    return `Gerei e baixei o arquivo atualizado com os ${memoriaAprendida.length} novos aprendizados.`;
  }

  if (p.startsWith('aprenda que ') || p.startsWith('memorize que ') || p.startsWith('saiba que ')) {
    const dadoNovo = pergunta.replace(/aprenda que |memorize que |saiba que /gi, '').trim();
    const chave = dadoNovo.split(' ').slice(0, 3).join(' ');
    salvarNovoAprendizado(chave, dadoNovo);
  }

  historicoChat.push({ role: 'user', content: pergunta });
  if (historicoChat.length > 10) historicoChat = historicoChat.slice(-10);

  try {
    const res = await fetch('/api/jarvis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: obterInstrucaoSistema() }, ...historicoChat] })
    });
    const data = await res.json();
    if (res.ok && data.choices && data.choices.length > 0) {
      const respLimpa = data.choices.shift().message.content.replace(/\*/g, '').trim();
      historicoChat.push({ role: 'assistant', content: respLimpa });
      return respLimpa;
    }
  } catch (e) {}

  return respostaInteligenteEstatica(pergunta);
}
