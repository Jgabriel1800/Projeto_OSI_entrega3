import { createNetwork, network } from "./network.js";
import { randomFailures } from "./failures.js";
import { dijkstra } from "./pathfinder.js";
import {
    drawNetwork,
    drawRoute,
    animatePacket
} from "./animation.js";

// =========================
// EXIBIÇÃO DOS DADOS JWT
// =========================

const resultado =
    JSON.parse(
        localStorage.getItem(
            "dadosCriptografados"
        )
    );

const containerDados =
    document.querySelector(
        "#dados-conteudo"
    );

// =========================
// FUNÇÕES AUXILIARES - CAMADA DE ENLACE / FÍSICA
// =========================

function criarLinhaCampo(chave, valor) {

    const p = document.createElement("p");

    p.innerHTML =
        `<strong>${chave}:</strong> ${valor}`;

    return p;
}

// Monta um card mostrando o objeto inteiro de um quadro (frame).
// Quando "verificacao" é informado (camada física), também mostra
// o CRC recalculado e o resultado da checagem de integridade.
function criarCardQuadro(quadro, verificacao) {

    const card = document.createElement("div");
    card.classList.add("quadro-card");

    if (verificacao) {
        card.classList.add(
            verificacao.integro ? "integro" : "corrompido"
        );
    }

    card.appendChild(criarLinhaCampo("frameId", quadro.frameId));
    card.appendChild(criarLinhaCampo("macOrigem", quadro.macOrigem));
    card.appendChild(criarLinhaCampo("macDestino", quadro.macDestino));
    card.appendChild(criarLinhaCampo("tipo", quadro.tipo));
    card.appendChild(criarLinhaCampo("crc", quadro.crc));

    if (verificacao) {

        card.appendChild(
            criarLinhaCampo("crc recalculado", verificacao.crcRecalculado)
        );

        const status = document.createElement("span");

        status.classList.add(
            "status-integridade",
            verificacao.integro ? "ok" : "falha"
        );

        status.textContent =
            verificacao.integro
                ? "Íntegro — nenhum dado perdido"
                : "Corrompido — dado perdido na transmissão";

        card.appendChild(status);
    }

    const segmentoTitulo = document.createElement("p");
    segmentoTitulo.innerHTML = "<strong>segmento (payload):</strong>";
    card.appendChild(segmentoTitulo);

    const segmentoPre = document.createElement("pre");
    segmentoPre.classList.add("segmento-json");
    segmentoPre.textContent = JSON.stringify(quadro.segmento, null, 2);
    card.appendChild(segmentoPre);

    return card;
}

if (
    !resultado ||
    !containerDados
) {

    containerDados.innerHTML =
        "<p>Nenhum dado encontrado.</p>";

}
else {

    containerDados.innerHTML = "";

    const tituloToken =
        document.createElement(
            "h3"
        );

    tituloToken.textContent =
        "Token JWT";

    containerDados.appendChild(
        tituloToken
    );

    const token =
        document.createElement(
            "p"
        );

    token.innerHTML =
        `<span class="token-jwt">
            ${resultado.token}
        </span>`;

    containerDados.appendChild(
        token
    );

    const tituloPayload =
        document.createElement(
            "h3"
        );

    tituloPayload.textContent =
        "Payload JWT";

    containerDados.appendChild(
        tituloPayload
    );

    const payload =
        resultado.payload;

    for (const chave in payload) {

        if (chave === "dados")
            continue;

        const p =
            document.createElement(
                "p"
            );

        p.innerHTML =
            `<strong>${chave}:</strong>
             ${payload[chave]}`;

        containerDados.appendChild(
            p
        );
    }

    // =========================
    // CAMADA DE REDE
    // =========================

    const tituloRede =
        document.createElement(
            "h3"
        );

    tituloRede.textContent =
        "Camada de Rede";

    containerDados.appendChild(
        tituloRede
    );

    // Cria a rede
    createNetwork();

    // 15 roteadores quebrados
    randomFailures(15);

    // Obtém apenas roteadores ativos
    const ativos =
        network.filter(
            router => router.active
        );

    if (ativos.length >= 2) {

        const origem =
            ativos[
                Math.floor(
                    Math.random() *
                    ativos.length
                )
            ].id;

        let destino =
            ativos[
                Math.floor(
                    Math.random() *
                    ativos.length
                )
            ].id;

        while (
            origem === destino
        ) {

            destino =
                ativos[
                    Math.floor(
                        Math.random() *
                        ativos.length
                    )
                ].id;
        }

        const resultadoRota =
            dijkstra(
                network,
                origem,
                destino
            );

        console.log(
            "Origem:",
            origem
        );

        console.log(
            "Destino:",
            destino
        );

        console.log(
            "Resultado:",
            resultadoRota
        );

        drawNetwork();

        if (
            resultadoRota.path &&
            resultadoRota.path.length > 1
        ) {

            drawRoute(
                resultadoRota.path,
                origem,
                destino
            );

            const infoRota =
                document.createElement(
                    "div"
                );

            infoRota.classList.add(
                "rota-info"
            );

            infoRota.innerHTML = `
                <h4>Roteamento</h4>

                <p>
                    <strong>Origem:</strong>
                    R${origem}
                </p>

                <p>
                    <strong>Destino:</strong>
                    R${destino}
                </p>

                <p>
                    <strong>Custo:</strong>
                    ${resultadoRota.distance}
                </p>

                <p>
                    <strong>Caminho:</strong>
                    ${resultadoRota.path.join(" ➜ ")}
                </p>
            `;

            containerDados.appendChild(
                infoRota
            );

            animatePacket(
                resultadoRota.path,
                origem,
                destino
            );

        } else {

            const erro =
                document.createElement(
                    "p"
                );

            erro.textContent =
                "Nenhuma rota encontrada.";

            containerDados.appendChild(
                erro
            );
        }
    }

    // =========================
    // CAMADA DE ENLACE
    // =========================
    // Apresenta na tela todo o objeto de cada quadro (frame) montado
    // pela camada de enlace, antes de seguir para a camada física.

    if (resultado.quadros && resultado.quadros.length) {

        const tituloEnlace =
            document.createElement("h3");

        tituloEnlace.textContent =
            "Camada de Enlace";

        containerDados.appendChild(tituloEnlace);

        const introEnlace =
            document.createElement("p");

        introEnlace.textContent =
            `${resultado.quadros.length} quadro(s) montado(s) — cada um com ` +
            `frameId, MAC origem, MAC destino, tipo e CRC, prontos para a camada física:`;

        containerDados.appendChild(introEnlace);

        const listaEnlace =
            document.createElement("div");

        listaEnlace.classList.add("quadros-lista");

        resultado.quadros.forEach(quadro => {
            listaEnlace.appendChild(
                criarCardQuadro(quadro)
            );
        });

        containerDados.appendChild(listaEnlace);
    }

    // =========================
    // CAMADA FÍSICA
    // =========================
    // No topo: o objeto recebido da camada de enlace, já com o CRC
    // recalculado e comparado (confirma se a mensagem não perdeu
    // dados). Logo abaixo: o binário desse mesmo objeto.

    if (resultado.fisica) {

        const tituloFisica =
            document.createElement("h3");

        tituloFisica.textContent =
            "Camada Física";

        containerDados.appendChild(tituloFisica);

        const introFisica =
            document.createElement("p");

        introFisica.textContent =
            "Objeto recebido da camada de enlace. O CRC de cada quadro foi " +
            "recalculado e comparado com o CRC original para checar perda de dados:";

        containerDados.appendChild(introFisica);

        const quadrosVerificados =
            resultado.fisica.quadros || [];

        const listaFisica =
            document.createElement("div");

        listaFisica.classList.add("quadros-lista");

        quadrosVerificados.forEach(quadro => {
            listaFisica.appendChild(
                criarCardQuadro(quadro, {
                    crcRecalculado: quadro.crcRecalculado,
                    integro: quadro.integro
                })
            );
        });

        containerDados.appendChild(listaFisica);

        const totalIntegros =
            quadrosVerificados.filter(
                quadro => quadro.integro
            ).length;

        const resumo =
            document.createElement("p");

        resumo.classList.add("resumo-integridade");

        resumo.innerHTML =
            totalIntegros === quadrosVerificados.length
                ? `<strong>${totalIntegros}/${quadrosVerificados.length}</strong> ` +
                  `quadros íntegros — a mensagem não perdeu nenhum dado.`
                : `<strong>${totalIntegros}/${quadrosVerificados.length}</strong> ` +
                  `quadros íntegros — perda de dado detectada em ` +
                  `${quadrosVerificados.length - totalIntegros} quadro(s)!`;

        containerDados.appendChild(resumo);

        const tituloBinario =
            document.createElement("p");

        tituloBinario.innerHTML =
            "<strong>Binário do objeto:</strong>";

        containerDados.appendChild(tituloBinario);

        const binarioBox =
            document.createElement("code");

        binarioBox.classList.add("binario-box");
        binarioBox.textContent = resultado.fisica.bits;

        containerDados.appendChild(binarioBox);

        const encerramento =
            document.createElement("p");

        encerramento.classList.add("encerramento-transmissao");

        encerramento.textContent =
            "Transmissão encerrada — os dados acima foram enviados agora pelo meio físico.";

        containerDados.appendChild(encerramento);
    }
}
