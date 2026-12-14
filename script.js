
const STORAGE_KEY = "checklist_posto_v4";

const categoriasPadrao = [
    {
        nome: "1. ÁREA EXTERNA",
        itens: [
            "Pista limpa e organizada",
            "Piso sem rachaduras ou danos aparentes",
            "Lixeiras limpas e disponíveis",
            "Iluminação funcionando",
            "Placas de sinalização visíveis",
            "Calçadas e acessos em boas condições",
            "Identificação visual do posto conservada"
        ]
    },
    {
        nome: "2. BOMBAS DE COMBUSTÍVEL",
        itens: [
            "Bombas em bom estado de conservação",
            "Mangueiras sem danos aparentes",
            "Bicos de abastecimento em bom estado",
            "Visores e indicadores funcionando",
            "Identificação dos combustíveis correta",
            "Lacres e dispositivos de segurança verificados",
            "Ausência de vazamentos aparentes",
            "Área de abastecimento organizada"
        ]
    },
    {
        nome: "3. SEGURANÇA",
        itens: [
            "Extintores disponíveis e sinalizados",
            "Extintores dentro da validade",
            "Equipamentos de emergência acessíveis",
            "Sinalização de segurança visível",
            "Kit de emergência disponível",
            "Rotas de circulação desobstruídas",
            "Ausência de situações de risco aparentes"
        ]
    },
    {
        nome: "4. DRENAGEM",
        itens: [
            "Canaletas limpas",
            "Grelhas em bom estado",
            "Caixas de drenagem inspecionadas",
            "Ausência de obstruções",
            "Ausência de acúmulo irregular de líquidos",
            "Sistema de drenagem sem danos aparentes"
        ]
    },
    {
        nome: "5. INSTALAÇÕES",
        itens: [
            "Banheiros limpos",
            "Área administrativa organizada",
            "Instalações elétricas sem danos aparentes",
            "Tomadas e interruptores em bom estado",
            "Equipamentos funcionando",
            "Área de armazenamento organizada",
            "Pontos de água em boas condições"
        ]
    },
    {
        nome: "6. ORGANIZAÇÃO E LIMPEZA",
        itens: [
            "Pista sem resíduos",
            "Produtos armazenados corretamente",
            "Materiais de limpeza organizados",
            "Área de circulação livre",
            "Ambientes em condições adequadas de higiene"
        ]
    }
];

// GERAR ID ÚNICO

function novoId() {
    return (crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : "item-" + Date.now() + "-" +
          Math.random().toString(16).slice(2);
}

// CRIAR NOVA INSPEÇÃO

function criarInspecao() {
    return {
        posto: "",
        responsavel: "",
        data: new Date().toISOString().slice(0, 10),
        tipo: "Inspeção geral",
        observacaoGeral: "",

        categorias: categoriasPadrao.map(categoria => ({
            nome: categoria.nome,

            itens: categoria.itens.map(texto => ({
                id: novoId(),
                texto: texto,
                status: "Pendente",
                observacao: "",
                fotos: []
            }))
        }))
    };
}

// CARREGAR DADOS

function carregarDados() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEY);

        if (salvo) {
            const dadosSalvos = JSON.parse(salvo);

            if (Array.isArray(dadosSalvos.categorias)) {

                dadosSalvos.categorias.forEach(categoria => {
                    categoria.itens.forEach(item => {
                        item.id = item.id || novoId();
                        item.status = item.status || "Pendente";
                        item.observacao = item.observacao || "";
                        item.fotos = Array.isArray(item.fotos)
                            ? item.fotos
                            : [];
                    });
                });

                return dadosSalvos;
            }
        }

    } catch (erro) {
        console.error("Erro ao carregar inspeção:", erro);
    }

    return criarInspecao();
}

let dados = carregarDados();

const categoriasAbertas = new Set();

const el = id => document.getElementById(id);

const categoriasContainer = el("categorias");

// SALVAR DADOS

function salvarDados() {

    dados.posto = el("posto").value;
    dados.responsavel = el("responsavel").value;
    dados.data = el("data").value;
    dados.tipo = el("tipo").value;

    dados.observacaoGeral =
        el("observacaoGeral").value;

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dados)
        );

        el("statusSalvamento").textContent =
            "Salvo automaticamente neste navegador.";

        return true;

    } catch (erro) {

        console.error("Erro ao salvar:", erro);

        el("statusSalvamento").textContent =
            "Não foi possível salvar. O armazenamento pode estar cheio.";

        return false;
    }
}

// CARREGAR IDENTIFICAÇÃO

function carregarIdentificacao() {

    el("posto").value = dados.posto || "";

    el("responsavel").value =
        dados.responsavel || "";

    el("data").value = dados.data || "";

    el("tipo").value =
        dados.tipo || "Inspeção geral";

    el("observacaoGeral").value =
        dados.observacaoGeral || "";
}

// CRIAR BOTÃO

function criarBotao(texto, classe, acao) {

    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "button " + classe;
    botao.textContent = texto;

    botao.addEventListener("click", acao);

    return botao;
}

// DESENHAR MENU SANFONA

function desenharChecklist() {

    categoriasContainer.innerHTML = "";

    dados.categorias.forEach((categoria, indiceCategoria) => {

        const bloco = document.createElement("section");

        bloco.className = "category";

        const toggle = document.createElement("button");

        toggle.type = "button";
        toggle.className = "category-toggle";

        const ladoTitulo = document.createElement("span");

        ladoTitulo.className = "category-title-side";

        const titulo = document.createElement("span");

        titulo.textContent = categoria.nome;

        const contagem = document.createElement("span");

        contagem.className = "category-count";

        contagem.textContent =
            `${categoria.itens.length} itens`;

        ladoTitulo.append(titulo, contagem);

        const seta = document.createElement("span");

        seta.className = "chevron";
        seta.textContent = "⌄";

        toggle.append(ladoTitulo, seta);

        const conteudo = document.createElement("div");

        conteudo.className = "category-content";

        const aberta = categoriasAbertas.has(indiceCategoria);

        bloco.classList.toggle("open", aberta);

        conteudo.hidden = !aberta;

        toggle.setAttribute(
            "aria-expanded",
            String(aberta)
        );

        toggle.addEventListener("click", () => {

            if (categoriasAbertas.has(indiceCategoria)) {

                categoriasAbertas.delete(indiceCategoria);

            } else {

                categoriasAbertas.add(indiceCategoria);

            }

            desenharChecklist();

        });

        categoria.itens.forEach(item => {

            conteudo.appendChild(criarItem(item));

        });

        bloco.append(toggle, conteudo);

        categoriasContainer.appendChild(bloco);

    });

    atualizarProgresso();
}

// CRIAR ITEM INDIVIDUAL

function criarItem(item) {

    const bloco = document.createElement("article");

    bloco.className = "check-item";

    bloco.dataset.itemId = item.id;

    // NOME E STATUS

    const topo = document.createElement("div");

    topo.className = "item-heading";

    const nome = document.createElement("div");

    nome.className = "item-name";

    nome.textContent = item.texto;

    const status = document.createElement("select");

    status.className = "item-status";

    [
        "Pendente",
        "Conforme",
        "Não conforme",
        "Não aplicável"
    ].forEach(valor => {

        const opcao = document.createElement("option");

        opcao.value = valor;
        opcao.textContent = valor;

        status.appendChild(opcao);

    });

    status.value = item.status;

    status.addEventListener("change", () => {

        item.status = status.value;

        salvarDados();

        atualizarProgresso();

    });

    topo.append(nome, status);

    // OBSERVAÇÃO DO ITEM

    const observacao = document.createElement("input");

    observacao.type = "text";

    observacao.className = "item-observation";

    observacao.placeholder =
        "Observação deste item (opcional)";

    observacao.value = item.observacao || "";

    observacao.addEventListener("input", () => {

        item.observacao = observacao.value;

        salvarDados();

    });

    // ÁREA DE FOTOGRAFIAS INDIVIDUAIS

    const areaFotos = document.createElement("div");

    areaFotos.className = "photo-area";

    const tituloFotos = document.createElement("div");

    tituloFotos.className = "photo-title";

    tituloFotos.textContent =
        `Fotografias deste item (${item.fotos.length})`;

    // BOTÕES DA CÂMERA

    const acoes = document.createElement("div");

    acoes.className = "photo-actions";

    const cameraButton = criarBotao(
        "Abrir câmera",
        "button-primary",
        () => abrirCameraNoItem(item.id)
    );

    // SELECIONAR FOTOGRAFIA

    const inputArquivo = document.createElement("input");

    inputArquivo.type = "file";

    inputArquivo.accept = "image/*";

    inputArquivo.multiple = true;

    inputArquivo.setAttribute("capture", "environment");

    inputArquivo.className = "photo-input";

    inputArquivo.addEventListener("change", () => {

        adicionarArquivosAoItem(
            item.id,
            inputArquivo.files
        );

        inputArquivo.value = "";

    });

    const escolherButton = criarBotao(
        "Escolher foto",
        "button-light",
        () => inputArquivo.click()
    );

    acoes.append(cameraButton, escolherButton);

    // VISUALIZAÇÃO DA CÂMERA

    const cameraBox = document.createElement("div");

    cameraBox.className = "camera-box";

    cameraBox.id = `camera-${item.id}`;

    cameraBox.hidden = true;

    const video = document.createElement("video");

    video.autoplay = true;

    video.playsInline = true;

    const cameraButtons = document.createElement("div");

    cameraButtons.className = "camera-buttons";

    const capturar = criarBotao(
        "Capturar foto",
        "button-primary",
        () => capturarFoto(item.id)
    );

    const fechar = criarBotao(
        "Fechar câmera",
        "button-danger",
        () => fecharCamera(item.id)
    );

    cameraButtons.append(capturar, fechar);

    cameraBox.append(video, cameraButtons);

    // GALERIA DE FOTOS DO ITEM

    const galeria = document.createElement("div");

    galeria.className = "photo-gallery";

    galeria.id = `galeria-${item.id}`;

    item.fotos.forEach((foto, indiceFoto) => {

        galeria.appendChild(
            criarCartaoFoto(item, foto, indiceFoto)
        );

    });

    areaFotos.append(
        tituloFotos,
        acoes,
        inputArquivo,
        cameraBox,
        galeria
    );

    // EXCLUIR ITEM

    const excluirLinha = document.createElement("div");

    excluirLinha.className = "item-delete-row";

    const excluir = document.createElement("button");

    excluir.type = "button";

    excluir.className = "text-danger";

    excluir.textContent = "Excluir item";

    excluir.addEventListener("click", () => {

        if (!confirm("Deseja excluir este item?")) return;

        dados.categorias.forEach(categoria => {

            categoria.itens = categoria.itens.filter(
                registro => registro.id !== item.id
            );

        });

        fecharCamera(item.id);

        salvarDados();

        desenharChecklist();

    });

    excluirLinha.appendChild(excluir);

    bloco.append(
        topo,
        observacao,
        areaFotos,
        excluirLinha
    );

    return bloco;
}

// CARTÃO DA FOTO

function criarCartaoFoto(item, foto, indiceFoto) {

    const card = document.createElement("div");

    card.className = "photo-card";

    const imagem = document.createElement("img");

    imagem.src = foto.imagem;

    imagem.alt = `Foto ${indiceFoto + 1} - ${item.texto}`;

    const data = document.createElement("small");

    data.textContent = foto.data || "";

    const excluir = criarBotao(
        "Remover foto",
        "button-danger",
        () => {

            if (!confirm(
                "Deseja remover esta foto deste item?"
            )) return;

            item.fotos.splice(indiceFoto, 1);

            salvarDados();

            atualizarItem(item.id);

        }
    );

    card.append(imagem, data, excluir);

    return card;
}

// LOCALIZAR ITEM

function localizarItem(id) {

    for (const categoria of dados.categorias) {

        const item = categoria.itens.find(
            registro => registro.id === id
        );

        if (item) return item;

    }

    return null;
}

// ATUALIZAR ITEM

function atualizarItem(id) {

    const item = localizarItem(id);

    const antigo = document.querySelector(
        `[data-item-id="${CSS.escape(id)}"]`
    );

    if (item && antigo) {

        antigo.replaceWith(criarItem(item));

    } else {

        desenharChecklist();

    }
}

// ABRIR CÂMERA DO ITEM

async function abrirCameraNoItem(id) {

    const item = localizarItem(id);

    const caixa = document.getElementById(
        `camera-${id}`
    );

    if (!item || !caixa) return;

    if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
    ) {

        alert(
            "A câmera exige HTTPS ou localhost. Você também pode usar Escolher foto."
        );

        return;
    }

    try {

        fecharTodasCameras();

        const stream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: {
                        ideal: "environment"
                    }
                },

                audio: false

            });

        const video = caixa.querySelector("video");

        video.srcObject = stream;

        caixa.hidden = false;

        caixa._stream = stream;

        await video.play();

    } catch (erro) {

        console.error("Erro ao abrir câmera:", erro);

        alert(
            "Não foi possível abrir a câmera. Verifique as permissões."
        );

    }
}

// FECHAR CÂMERA

function fecharCamera(id) {

    const caixa = document.getElementById(
        `camera-${id}`
    );

    if (!caixa) return;

    if (caixa._stream) {

        caixa._stream.getTracks().forEach(track => {
            track.stop();
        });

        caixa._stream = null;

    }

    const video = caixa.querySelector("video");

    if (video) {
        video.srcObject = null;
    }

    caixa.hidden = true;
}

// FECHAR TODAS AS CÂMERAS

function fecharTodasCameras() {

    document.querySelectorAll(".camera-box").forEach(caixa => {

        if (caixa._stream) {

            caixa._stream.getTracks().forEach(track => {
                track.stop();
            });

            caixa._stream = null;

        }

        const video = caixa.querySelector("video");

        if (video) {
            video.srcObject = null;
        }

        caixa.hidden = true;

    });

}

// CAPTURAR FOTOGRAFIA

function capturarFoto(id) {

    const caixa = document.getElementById(
        `camera-${id}`
    );

    const item = localizarItem(id);

    if (!caixa || !item || !caixa._stream) return;

    const video = caixa.querySelector("video");

    if (!video.videoWidth) {

        alert("Aguarde a câmera iniciar.");

        return;

    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;

    canvas.height = video.videoHeight;

    const contexto = canvas.getContext("2d");

    contexto.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    const imagem = canvas.toDataURL(
        "image/jpeg",
        0.72
    );

    item.fotos.push({

        imagem: imagem,

        data: new Date().toLocaleString("pt-BR")

    });

    fecharCamera(id);

    salvarDados();

    atualizarItem(id);

}

// ADICIONAR FOTOS DO APARELHO

function adicionarArquivosAoItem(id, arquivos) {

    const item = localizarItem(id);

    if (!item || !arquivos || !arquivos.length) return;

    const selecionados = Array.from(arquivos).filter(
        arquivo => arquivo.type.startsWith("image/")
    );

    if (!selecionados.length) {

        alert("Selecione arquivos de imagem.");

        return;

    }

    let concluidos = 0;

    selecionados.forEach(arquivo => {

        const leitor = new FileReader();

        leitor.onload = () => {

            item.fotos.push({

                imagem: leitor.result,

                data: new Date().toLocaleString("pt-BR")

            });

            concluidos++;

            if (concluidos === selecionados.length) {

                salvarDados();

                atualizarItem(id);

            }

        };

        leitor.onerror = () => {

            concluidos++;

            if (concluidos === selecionados.length) {

                salvarDados();

                atualizarItem(id);

            }

        };

        leitor.readAsDataURL(arquivo);

    });

}

// ATUALIZAR PROGRESSO

function atualizarProgresso() {

    let total = 0;

    let conformes = 0;

    let naoConformes = 0;

    let pendentes = 0;

    let naoAplicaveis = 0;

    dados.categorias.forEach(categoria => {

        categoria.itens.forEach(item => {

            total++;

            if (item.status === "Conforme") {

                conformes++;

            } else if (item.status === "Não conforme") {

                naoConformes++;

            } else if (item.status === "Não aplicável") {

                naoAplicaveis++;

            } else {

                pendentes++;

            }

        });

    });

    const respondidos =
        conformes + naoConformes + naoAplicaveis;

    const percentual = total
        ? Math.round((respondidos / total) * 100)
        : 0;

    el("percentual").textContent =
        `${percentual}%`;

    el("barraProgresso").style.width =
        `${percentual}%`;

    el("totalItens").textContent =
        `${total} itens`;

    el("conformes").textContent =
        `${conformes} conformes`;

    el("naoConformes").textContent =
        `${naoConformes} não conformes`;

    el("pendentes").textContent =
        `${pendentes} pendentes`;

}

// ADICIONAR NOVO ITEM

function adicionarItem() {

    const texto = prompt(
        "Digite a descrição do novo item:"
    );

    if (!texto || !texto.trim()) return;

    const listaCategorias = dados.categorias
        .map((categoria, indice) =>
            `${indice + 1} - ${categoria.nome}`
        )
        .join("\n");

    const escolha = prompt(
        `Em qual categoria deseja adicionar?\n\n${listaCategorias}`
    );

    if (escolha === null) return;

    const indice = Number(escolha) - 1;

    if (
        !Number.isInteger(indice) ||
        indice < 0 ||
        indice >= dados.categorias.length
    ) {

        alert("Categoria inválida.");

        return;

    }

    dados.categorias[indice].itens.push({

        id: novoId(),

        texto: texto.trim(),

        status: "Pendente",

        observacao: "",

        fotos: []

    });

    categoriasAbertas.add(indice);

    salvarDados();

    desenharChecklist();

}

// EXPORTAR RELATÓRIO

function exportarRelatorio() {

    if (!salvarDados()) return;

    const relatorio = {

        sistema: "Checklist do Posto",

        identificacao: {

            posto: dados.posto,

            responsavel: dados.responsavel,

            data: dados.data,

            tipo: dados.tipo

        },

        categorias: dados.categorias,

        observacoesGerais: dados.observacaoGeral,

        exportadoEm: new Date().toLocaleString("pt-BR")

    };

    const blob = new Blob(

        [JSON.stringify(relatorio, null, 2)],

        { type: "application/json" }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "relatorio-inspecao.json";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}

// NOVA INSPEÇÃO

function novaInspecao() {

    if (!confirm(
        "Deseja apagar a inspeção atual e iniciar uma nova?"
    )) return;

    fecharTodasCameras();

    dados = criarInspecao();

    categoriasAbertas.clear();

    salvarDados();

    carregarIdentificacao();

    desenharChecklist();

}

// CONFIGURAR EVENTOS

function configurarEventos() {

    [
        "posto",
        "responsavel",
        "data",
        "tipo",
        "observacaoGeral"

    ].forEach(id => {

        el(id).addEventListener("input", salvarDados);

        el(id).addEventListener("change", salvarDados);

    });

    el("adicionarItem").addEventListener(
        "click",
        adicionarItem
    );

    el("salvar").addEventListener("click", () => {

        if (salvarDados()) {

            alert("Inspeção salva neste navegador.");

        }

    });

    el("exportar").addEventListener(
        "click",
        exportarRelatorio
    );

    el("novaInspecao").addEventListener(
        "click",
        novaInspecao
    );

    window.addEventListener(
        "pagehide",
        fecharTodasCameras
    );

}

// INICIALIZAR SISTEMA

carregarIdentificacao();

configurarEventos();

desenharChecklist();