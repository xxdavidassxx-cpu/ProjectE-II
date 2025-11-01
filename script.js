/* ========================================================================
   FUNÇÃO: ALTERNAR MENU LATERAL
   ------------------------------------------------------------------------
   Descrição: Abre e fecha o menu lateral ao clicar no botão "☰ Menu"
   Como funciona: Adiciona/remove a classe 'hidden' do elemento de menu
   ======================================================================== */
function alternarMenu() {
  const menu = document.querySelector('.menu-opcoes');
  menu.classList.toggle('hidden');
}

/* ========================================================================
   FUNÇÃO: FORMATAR CONTATO PARA LINK
   ------------------------------------------------------------------------
   Descrição: Converte texto de contato em link clicável apropriado
   
   Entradas possíveis:
   - URL (http/https) → mantém como está
   - Email (contém @) → adiciona "mailto:"
   - Telefone (números, +, espaços) → adiciona "tel:"
   - Qualquer outro → retorna "#" (link vazio)
   
   Exemplo:
   - "joao@email.com" → "mailto:joao@email.com"
   - "+55 71 91234-5678" → "tel:+557191234568"
   - "https://wa.me/123" → "https://wa.me/123"
   ======================================================================== */
function formatContactHref(contact) {
  if (!contact) return '#';
  const c = contact.trim();
  
  // Se já é uma URL completa, retorna sem modificar
  if (/^https?:\/\//i.test(c)) return c;
  
  // Se contém @, é email - adiciona mailto:
  if (c.includes('@')) return 'mailto:' + c;
  
  // Se parece com telefone (números, +, parênteses, hífen)
  // Remove caracteres especiais e adiciona tel:
  if (/^[+\d().\s-]{6,}$/.test(c)) {
    return 'tel:' + c.replace(/[^\d+]/g, '');
  }
  
  // Caso não se encaixe em nenhum, retorna link vazio
  return '#';
}

/* ========================================================================
   CACHE DE SETORES
   ------------------------------------------------------------------------
   Descrição: Armazena os dados de setores já carregados do XML
   Benefício: Evita carregar o mesmo arquivo XML várias vezes
   Estrutura: { 'setor1': { descricao: '...', igrejas: [...] }, ... }
   ======================================================================== */
const setores = {};

/* ========================================================================
   FUNÇÃO: NORMALIZAR NOME DE TAG XML
   ------------------------------------------------------------------------
   Descrição: Padroniza nomes de tags XML para comparação
   
   O que faz:
   1. Remove acentos (á→a, ç→c, ã→a)
   2. Substitui espaços por underscore
   3. Remove caracteres especiais
   
   Exemplo:
   - "Líder_Crianças" → "Lider_Criancas"
   - "Foto Pastor" → "Foto_Pastor"
   
   Por quê? XML pode ter variações de escrita (FotoPastor, Foto_Pastor)
   e precisamos encontrar independente da forma escrita
   ======================================================================== */
function normalizeKey(name) {
  return String(name || '')
    .normalize('NFD')                    // Separa letras de acentos
    .replace(/[\u0300-\u036f]/g, '')     // Remove os acentos
    .replace(/\s+/g, '_')                // Espaços viram underscore
    .replace(/[^a-zA-Z0-9_]/g, '');      // Remove caracteres especiais
}

/* ========================================================================
   FUNÇÃO: CARREGAR DADOS DE SETOR A PARTIR DO XML
   ------------------------------------------------------------------------
   Descrição: Busca e processa arquivo XML de um setor específico
   
   ESTRUTURA DO XML ESPERADO:
   <setor>
     <descricao>Informações sobre o setor</descricao>
     <igrejas>
       <igreja>
         <nomeBotao>Nome para o botão</nomeBotao>
         <nome>Nome completo da igreja</nome>
         <imagem>caminho/para/foto-da-igreja.jpg</imagem>
         <endereco>Rua X, número Y</endereco>
         <link>https://maps.google.com/?q=...</link>
         <lideranca>
           <Pastor>Pr. Nome do Pastor</Pastor>
           <Contato_Pastor>email@exemplo.com</Contato_Pastor>
           <Foto_Pastor>url-da-foto-do-pastor.jpg</Foto_Pastor>
           <Lider_Jovens>Nome do líder</Lider_Jovens>
           <Contato_Lider_Jovens>+55 71 9999-9999</Contato_Lider_Jovens>
           <!-- Outros líderes... -->
         </lideranca>
       </igreja>
     </igrejas>
   </setor>
   
   PROCESSAMENTO:
   1. Extrai número do setor (ex: "setor3" → "3")
   2. Tenta carregar arquivo com vários nomes possíveis (Setor_3.xml, setor3.xml, etc)
   3. Converte XML em objeto JavaScript para facilitar uso
   4. Armazena no cache para não recarregar
   
   RETORNO:
   Promise que resolve em: { descricao: "...", igrejas: [...] }
   ======================================================================== */
function carregarSetorXML(secao) {
  // Extrai o número do setor usando regex
  const m = secao.match(/setor(\d+)/i);
  if (!m) return Promise.reject(new Error('Setor inválido'));
  const n = m[1];

  // Lista de possíveis nomes de arquivo (cobre diferentes convenções)
  const candidates = [
    `Setor_${n}.xml`,
    `setor_${n}.xml`,
    `setor${n}.xml`,
    `setor-${n}.xml`,
    `data/Setor_${n}.xml`
  ];

  /* Função recursiva que tenta carregar cada nome de arquivo
     até encontrar um que existe */
  const tryFetch = (i) => {
    if (i >= candidates.length) {
      return Promise.reject(new Error('Arquivo XML do setor não encontrado'));
    }
    
    const file = candidates[i];
    return fetch(file)
      .then(resp => {
        if (!resp.ok) throw new Error('Não encontrado');
        return resp.text();
      })
      .then(str => (new window.DOMParser()).parseFromString(str, "text/xml"))
      .catch(() => tryFetch(i + 1)); // Se falhar, tenta próximo nome
  };

  // Inicia tentativas de carregamento
  return tryFetch(0).then(xml => {
    // Extrai descrição do setor
    const descricaoEl = xml.getElementsByTagName("descricao")[0];
    const descricao = descricaoEl ? descricaoEl.textContent.trim() : '';

    // Processa cada <igreja> do XML
    const igrejas = [];
    const igrejaEls = xml.getElementsByTagName("igreja");
    
    for (let i = 0; i < igrejaEls.length; i++) {
      const e = igrejaEls[i];
      
      // Helper para extrair texto de uma tag
      const getText = (tag) => {
        const el = e.getElementsByTagName(tag)[0];
        return el && el.textContent ? el.textContent.trim() : '';
      };

      /* PROCESSAMENTO DO BLOCO <lideranca>
         Converte todas as tags filhas em propriedades de um objeto
         Exemplo: <Pastor>Pr. João</Pastor> → liderancaObj.Pastor = "Pr. João" */
      const liderancaObj = {};
      const liderancaEl = e.getElementsByTagName("lideranca")[0];
      
      if (liderancaEl) {
        for (let j = 0; j < liderancaEl.children.length; j++) {
          const child = liderancaEl.children[j];
          const key = normalizeKey(child.tagName);
          const value = child.textContent ? child.textContent.trim() : '';
          
          if (!key) continue;
          
          // Armazena com chave normalizada E em lowercase
          // Isso permite buscar de várias formas depois
          liderancaObj[key] = value;
          liderancaObj[key.toLowerCase()] = value;
        }
      }

      // Adiciona igreja ao array com todos os dados processados
      igrejas.push({
        nomeBotao: getText('nomeBotao') || getText('nome') || `Igreja ${i+1}`,
        nome: getText('nome') || getText('nomeBotao') || `Igreja ${i+1}`,
        imagem: getText('imagem') || 'assets/images/templo sede.jpg',
        endereco: getText('endereco') || '',
        link: getText('link') || '',
        lideranca: liderancaObj
      });
    }

    // Armazena no cache antes de retornar
    setores[secao] = { descricao, igrejas };
    return setores[secao];
  });
}

/* ========================================================================
   FUNÇÃO: CARREGAR CONTEÚDO NA PÁGINA
   ------------------------------------------------------------------------
   Descrição: Gerencia o conteúdo exibido na área principal
   
   SEÇÕES DISPONÍVEIS:
   - home: Página inicial
   - banda: Informações da banda com botão para agenda
   - orquestra: Informações da orquestra com botão para agenda
   - setor1, setor2, etc: Lista de igrejas do setor
   
   FLUXO:
   1. Limpa conteúdo anterior
   2. Define imagem e texto do topo
   3. Carrega dados específicos da seção
   4. Exibe botões ou informações adicionais na área #extra
   ======================================================================== */
function carregarConteudo(secao) {
  const imagem = document.getElementById("imagemTopo");
  const texto = document.getElementById("textoPrincipal");
  const extra = document.getElementById("extra");
  
  // Limpa área dinâmica
  extra.innerHTML = '';
  extra.classList.remove("mostrar");

  // HOME: Página inicial padrão
  if (secao === "home") {
    imagem.src = "assets/images/templo sede.jpg";
    texto.textContent = "Bem-vindo ao site do templo sede.";
  } 
  
  // BANDA: Mostra info e botão para carregar agenda
  else if (secao === "banda") {
    imagem.src = "assets/images/banda.jpg";
    texto.textContent = "Informações sobre a banda. Clique abaixo para ver a agenda.";
    
    const seta = document.createElement("button");
    seta.textContent = "▶ Mostrar Agenda";
    seta.onclick = () => carregarAgendaXML(secao);
    
    extra.appendChild(seta);
    extra.classList.add("mostrar");
  } 
  
  // ORQUESTRA: Mostra info e botão para carregar agenda
  else if (secao === "orquestra") {
    imagem.src = "assets/images/orquestra.jpg";
    texto.textContent = "Informações sobre a orquestra. Clique abaixo para ver a agenda.";
    
    const seta = document.createElement("button");
    seta.textContent = "▶ Mostrar Agenda";
    seta.onclick = () => carregarAgendaXML(secao);
    
    extra.appendChild(seta);
    extra.classList.add("mostrar");
  } 
  
  // SETORES: Carrega lista de igrejas do XML
  else if (secao.startsWith("setor")) {
    imagem.src = "assets/images/templo sede.jpg";
    texto.textContent = "Informações sobre o " + 
                        secao.replace(/setor(\d+)/i, "Setor $1");

    // Função para renderizar botões das igrejas
    const renderSetor = (setor) => {
      let html = `<p>${setor.descricao}</p>`;
      
      // Cria um botão para cada igreja
      setor.igrejas.forEach((igreja, idx) => {
        html += `<button class="setor-item" onclick="mostrarIgreja('${secao}',${idx})">
                   ${igreja.nomeBotao}
                 </button>`;
      });
      
      extra.innerHTML = html;
      extra.classList.add("mostrar");
    };

    // Se já está no cache, usa direto
    if (setores[secao]) {
      renderSetor(setores[secao]);
    } 
    // Se não, carrega do XML primeiro
    else {
      carregarSetorXML(secao)
        .then(renderSetor)
        .catch(err => {
          extra.innerHTML = `<p>Não foi possível carregar o setor (${err.message}).</p>`;
          extra.classList.add("mostrar");
        });
    }
  }
}

/* ========================================================================
   FUNÇÃO: MOSTRAR DETALHES DE UMA IGREJA
   ------------------------------------------------------------------------
   Descrição: Exibe informações completas de uma igreja específica
   
   INFORMAÇÕES EXIBIDAS:
   - Foto da igreja (tag <imagem> do XML)
   - Nome completo
   - Endereço
   - Link para mapa
   - Lista de liderança (se houver)
   
   LÍDERES SUPORTADOS:
   - Pastor (com possibilidade de foto)
   - Líder Senhores
   - Líder Senhoras
   - Líder Jovens
   - Líder Adolescentes
   - Líder Crianças
   - Líder Ação Social
   - Líder Família
   
   IMPORTANTE: Só exibe líderes que têm NOME preenchido no XML
   ======================================================================== */
function mostrarIgreja(setor, idx) {
  const igreja = setores[setor].igrejas[idx];
  const extra = document.getElementById("extra");

  let liderHTML = '';
  const lideranca = igreja.lideranca || {};

  /* Helper: busca valor de um campo de liderança
     Tenta várias formas de escrita (normalizada e lowercase)
     Exemplo: procura "Lider_Jovens", "lider_jovens", etc */
  const getLeaderField = (obj, fieldName) => {
    if (!obj) return '';
    const k = normalizeKey(fieldName);
    if (k in obj) return obj[k];
    const kl = k.toLowerCase();
    if (kl in obj) return obj[kl];
    return '';
  };

  /* Lista de todos os líderes que o sistema reconhece
     Cada um tem:
     - key: nome do campo no XML
     - label: texto de exibição
     - contactKey: campo de contato correspondente */
  const liderPairs = [
    { key: 'Pastor', label: 'Pastor', contactKey: 'Contato_Pastor' },
    { key: 'Lider_Senhores', label: 'Líder Senhores', contactKey: 'Contato_Lider_Senhores' },
    { key: 'Lider_Senhoras', label: 'Líder Senhoras', contactKey: 'Contato_Lider_Senhoras' },
    { key: 'Lider_Jovens', label: 'Líder Jovens', contactKey: 'Contato_Lider_Jovens' },
    { key: 'Lider_Adolescentes', label: 'Líder Adolescentes', contactKey: 'Contato_Lider_Adolescentes' },
    { key: 'Lider_Criancas', label: 'Líder Crianças', contactKey: 'Contato_Lider_Criancas' },
    { key: 'Lider_AcaoSocial', label: 'Líder Ação Social', contactKey: 'Contato_Lider_AcaoSocial' },
    { key: 'Lider_Familia', label: 'Líder Família', contactKey: 'Contato_Lider_Familia' }
  ];

  // Processa cada líder
  liderPairs.forEach(pair => {
    const name = getLeaderField(lideranca, pair.key);
    const contato = getLeaderField(lideranca, pair.contactKey);
    
    // Só exibe se o NOME estiver preenchido
    if (name && name.trim() !== '') {
      liderHTML += `<div class="lider-item">`;
      liderHTML += `<p><strong>${pair.label}:</strong> ${name}</p>`;

      /* FOTO DO PASTOR: busca em várias tags possíveis
         Tags aceitas: Foto_Pastor, FotoPastor, foto_pastor, fotoPastor, foto
         Usa a primeira que encontrar */
      if (pair.key === 'Pastor') {
        const fotoCandidates = [
          'Foto_Pastor', 'FotoPastor', 'foto_pastor', 'fotoPastor', 'foto'
        ];
        let fotoFromXml = '';
        
        for (const fk of fotoCandidates) {
          const v = getLeaderField(lideranca, fk);
          if (v && v.trim() !== '') { 
            fotoFromXml = v.trim(); 
            break; 
          }
        }
        
        // Se encontrou foto, adiciona tag <img>
        if (fotoFromXml) {
          liderHTML += `<img src="${fotoFromXml}" 
                             alt="Foto do ${name}" 
                             style="width:100px;height:100px;border-radius:50%;object-fit:cover;margin-top:6px;">`;
        }
      }

      // Se tem contato, adiciona link formatado
      if (contato && contato.trim() !== '') {
        const href = formatContactHref(contato);
        liderHTML += `<p><a href="${href}" target="_blank" style="color:lightblue;">
                        ${contato}
                      </a></p>`;
      }

      liderHTML += `</div>`;
    }
  });

  // Monta HTML completo com todas as informações
  extra.innerHTML = `
    <button id="voltarSetor" style="margin-bottom:10px;">← Voltar</button>
    <h2>${igreja.nome}</h2>
    <img src="${igreja.imagem}" 
         alt="${igreja.nome}" 
         style="max-width:100%;border-radius:8px;">
    <p><strong>Endereço:</strong> ${igreja.endereco}</p>
    <p><strong>Link:</strong> 
       <a href="${igreja.link}" target="_blank" style="color:lightblue;">
         Abrir mapa
       </a>
    </p>
    ${liderHTML ? `
      <hr style="border-top:1px solid #888;margin:1rem 0;"> 
      <h3>Liderança</h3>
      <div class="lideranca">${liderHTML}</div>
    ` : ''}
  `;
  
  extra.classList.add("mostrar");
  
  // Botão voltar retorna para lista de igrejas do setor
  document.getElementById("voltarSetor").onclick = () => {
    carregarConteudo(setor);
  };
}

/* ========================================================================
   FUNÇÃO: CARREGAR AGENDA DE XML
   ------------------------------------------------------------------------
   Descrição: Carrega e exibe agenda de eventos da banda ou orquestra
   
   ESTRUTURA DO XML ESPERADO:
   <agenda>
     <evento>
       <data>01/01/2025</data>
       <hora>19:00</hora>
       <descricao>Ensaio geral</descricao>
     </evento>
     <evento>
       ...
     </evento>
   </agenda>
   
   ARQUIVOS BUSCADOS:
   - banda → agenda-banda.xml
   - orquestra → agenda-orquestra.xml
   - outros → agenda-home.xml
   ======================================================================== */
function carregarAgendaXML(tipo) {
  let xmlFile = "";
  
  if (tipo === "banda") {
    xmlFile = "agenda-banda.xml";
  } else if (tipo === "orquestra") {
    xmlFile = "agenda-orquestra.xml";
  } else {
    xmlFile = "agenda-home.xml";
  }

  fetch(xmlFile)
    .then(response => response.text())
    .then(str => (new window.DOMParser()).parseFromString(str, "text/xml"))
    .then(data => {
      const eventos = data.getElementsByTagName("evento");
      let agendaHTML = "<h3>Agenda</h3>";
      
      // Processa cada evento
      for (let i = 0; i < eventos.length; i++) {
        const dataEvento = eventos[i].getElementsByTagName("data")[0].textContent;
        const hora = eventos[i].getElementsByTagName("hora")[0].textContent;
        const descricao = eventos[i].getElementsByTagName("descricao")[0].textContent;
        
        agendaHTML += `
          <p>
            <strong>Data:</strong> ${dataEvento}<br>
            <strong>Hora:</strong> ${hora}<br>
            <strong>Descrição:</strong> ${descricao}
          </p>
        `;
      }
      
      const extra = document.getElementById("extra");
      extra.innerHTML = agendaHTML;
      extra.classList.add("mostrar");
    })
    .catch(() => {
      const extra = document.getElementById("extra");
      extra.innerHTML = "<p>Não foi possível carregar a agenda.</p>";
      extra.classList.add("mostrar");
    });
}