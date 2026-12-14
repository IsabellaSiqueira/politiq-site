/* PolitiQ · interações
   Sem dependências. Cada bloco só roda se o elemento existir. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = 'isabella.tragante11@gmail.com';

  /* Menu no celular */
  const abrir = $('.abrir-menu'), menu = $('#menu');
  if (abrir && menu) {
    const fechar = () => { menu.classList.remove('aberto'); abrir.setAttribute('aria-expanded', 'false'); };
    abrir.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      abrir.setAttribute('aria-expanded', String(aberto));
    });
    $$('a', menu).forEach(a => a.addEventListener('click', fechar));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechar(); abrir.focus(); } });
  }

  /* Item do menu da seção visível */
  const links = $$('.menu ul a');
  const alvos = links.filter(a => a.getAttribute('href').startsWith('#')).map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && alvos.length) {
    const obsMenu = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    alvos.forEach(el => obsMenu.observe(el));
  }

  /* Urna: votar na Pauta 11 e virar a carta */
  const carta = $('#pauta11');
  if (carta) {
    const opcoes = $$('[data-voto]'), voto = $('#urna-voto'), msg = $('#urna-msg');
    const depois = $('#depois'), frente = $('.frente', carta), verso = $('.verso', carta);
    const confirma = $('#t-confirma'), branco = $('#t-branco'), corrige = $('#t-corrige');
    let escolha = null, fechado = false;
    const NOMES = { sim: 'SIM', nao: 'NÃO' };

    const marcar = () => opcoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.voto === escolha)));
    const travar = t => { fechado = t; [...opcoes, confirma, branco, corrige].forEach(b => { b.disabled = t; }); };
    const virar = v => {
      carta.classList.toggle('virada', v);
      frente.setAttribute('aria-hidden', String(v));
      verso.setAttribute('aria-hidden', String(!v));
    };
    const encerrar = (titulo, texto) => {
      voto.textContent = titulo; msg.textContent = texto;
      travar(true); virar(true);
      depois.classList.add('visivel');
    };

    opcoes.forEach(b => b.addEventListener('click', () => {
      if (fechado) return;
      escolha = b.dataset.voto; marcar();
      voto.textContent = NOMES[escolha];
      msg.textContent = 'Confere? Aperte CONFIRMA. Mudou de ideia? Aperte CORRIGE.';
    }));
    corrige.addEventListener('click', () => {
      escolha = null; marcar();
      voto.textContent = '\u00a0'; msg.textContent = 'Escolha SIM ou NÃO e aperte CONFIRMA.';
    });
    branco.addEventListener('click', () => {
      escolha = null; marcar();
      encerrar('Abstenção', 'Você decidiu não votar: no jogo, isso não conta para nenhum lado. A carta virou: veja quem propôs a lei.');
    });
    confirma.addEventListener('click', () => {
      if (!escolha) { msg.textContent = 'Escolha SIM ou NÃO primeiro.'; return; }
      encerrar(NOMES[escolha], 'Voto confirmado. A carta virou: veja quem propôs e o que aconteceu de verdade.');
    });
    $('#t-denovo').addEventListener('click', () => {
      escolha = null; marcar(); travar(false); virar(false);
      depois.classList.remove('visivel');
      voto.textContent = '\u00a0'; msg.textContent = 'Escolha SIM ou NÃO e aperte CONFIRMA.';
      opcoes[0].focus();
    });
  }

  /* Baralho com rolagem lateral no celular */
  const baralho = $('#baralho');
  if (baralho) {
    const passo = dir => {
      const item = baralho.querySelector('li');
      const largura = item ? item.getBoundingClientRect().width + 16 : 240;
      baralho.scrollBy({ left: dir * largura, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    $$('.baralho-ctrl button').forEach(b => b.addEventListener('click', () => passo(Number(b.dataset.dir))));
    baralho.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); passo(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); passo(-1); }
    });
  }

  /* Simulação ilustrativa de Knowledge Tracing (modelo BKT clássico).
     Valores de exemplo, não estimados de dados reais:
     chance inicial 20%, aprender a cada tentativa 15%, descuido 10%, chute 20%. */
  const simAcerto = $('#sim-acerto');
  if (simAcerto) {
    const P = { inicial: .2, aprender: .15, descuido: .1, chute: .2 };
    const lista = $('#sim-respostas'), barra = $('#sim-barra'), texto = $('#sim-texto');
    let p = P.inicial, respostas = [];
    const mostrar = () => {
      const pct = Math.round(p * 100);
      barra.style.width = pct + '%';
      texto.innerHTML = 'Chance estimada de já dominar o conceito: <b>' + pct + '%</b>';
      lista.innerHTML = respostas.map((r, i) => `<li class="${r ? 'ok' : 'erro'}" aria-label="Resposta ${i + 1}: ${r ? 'acertou' : 'errou'}">${r ? '✓' : '✕'}</li>`).join('');
      const cheio = respostas.length >= 10;
      simAcerto.disabled = cheio; $('#sim-erro').disabled = cheio;
      if (cheio) texto.innerHTML += '<br><span class="simulacao__limite">Chegou a 10 respostas. Aperte Recomeçar para testar de novo.</span>';
    };
    const responder = certo => {
      if (respostas.length >= 10) return;
      const dado = certo
        ? p * (1 - P.descuido) / (p * (1 - P.descuido) + (1 - p) * P.chute)
        : p * P.descuido / (p * P.descuido + (1 - p) * (1 - P.chute));
      p = dado + (1 - dado) * P.aprender;
      respostas.push(certo); mostrar();
    };
    simAcerto.addEventListener('click', () => responder(true));
    $('#sim-erro').addEventListener('click', () => responder(false));
    $('#sim-zerar').addEventListener('click', () => { p = P.inicial; respostas = []; mostrar(); });
    mostrar();
  }

  /* Copiar e-mail */
  const copiar = $('#copiar'), avisoCopia = $('#aviso-copia');
  if (copiar) copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); avisoCopia.textContent = 'E-mail copiado.'; }
    catch (e) { avisoCopia.textContent = 'Não foi possível copiar aqui. O endereço é ' + EMAIL + '.'; }
  });

  /* Formulário: valida e abre o app de e-mail com a mensagem pronta */
  const form = $('#form');
  if (form) {
    const status = $('#status');
    const regras = {
      nome: v => v.trim().length >= 2 || 'Escreva seu nome.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Confira o e-mail: algo como nome@exemplo.com.',
      perfil: v => v !== '' || 'Escolha uma opção.',
      mensagem: v => v.trim().length >= 10 || 'Escreva pelo menos uma frase.'
    };
    const checar = campo => {
      const r = regras[campo.name](campo.value);
      const erro = document.getElementById(campo.getAttribute('aria-describedby'));
      const ok = r === true;
      campo.setAttribute('aria-invalid', String(!ok));
      erro.textContent = ok ? '' : r;
      return ok;
    };
    $$('input,select,textarea', form).forEach(c => c.addEventListener('blur', () => { if (c.value) checar(c); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const campos = $$('input,select,textarea', form);
      const invalidos = campos.filter(c => !checar(c));
      status.className = 'status';
      if (invalidos.length) {
        status.classList.add('ruim');
        status.textContent = invalidos.length === 1 ? 'Falta corrigir 1 campo.' : 'Faltam corrigir ' + invalidos.length + ' campos.';
        invalidos[0].focus();
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      const assunto = 'PolitiQ · ' + d.perfil + ' · ' + d.nome.trim();
      const corpo = d.mensagem.trim() + '\n\n' + d.nome.trim() + '\n' + d.email.trim() + '\n' + d.perfil;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo);
      status.classList.add('ok');
      status.textContent = 'Pedimos ao seu aparelho para abrir o app de e-mail com a mensagem pronta. Se nada abriu, escreva direto para ' + EMAIL + '.';
    });
  }
})();
