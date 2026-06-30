import {
    md5
} from "./md5.js";

// =====================================================
// CAMADA DE ENLACE
// =====================================================
// Monta os "quadros" (frames) que serão entregues à camada física.
// Cada quadro segue o formato definido na atividade:
// { frameId, macOrigem, macDestino, tipo, crc }
// e carrega junto o segmento recebido da camada de transporte.

// -----------------------------------------------------
// Gera um endereço físico (MAC) no formato XX:XX:XX:XX:XX:XX
// -----------------------------------------------------
function gerarEnderecoMac() {

    const grupos = [];

    for (let i = 0; i < 6; i++) {

        const byte =
            Math.floor(Math.random() * 256)
                .toString(16)
                .padStart(2, "0")
                .toUpperCase();

        grupos.push(byte);
    }

    return grupos.join(":");
}

// -----------------------------------------------------
// MAC ORIGEM - endereço físico da máquina que está enviando
// -----------------------------------------------------
// Observação: por segurança e privacidade, navegadores não dão
// acesso ao endereço MAC real da placa de rede via JavaScript.
// Para "obter o MAC da máquina que está enviando a mensagem" de
// forma simulada (porém consistente), geramos um endereço único
// na primeira execução e o fixamos no localStorage, assim como
// acontece com o MAC gravado de fábrica em uma placa de rede real:
// essa máquina sempre usará o mesmo MAC em todas as transmissões.
function obterMacOrigem() {

    let mac =
        localStorage.getItem(
            "mac-origem-dispositivo"
        );

    if (!mac) {

        mac = gerarEnderecoMac();

        localStorage.setItem(
            "mac-origem-dispositivo",
            mac
        );
    }

    return mac;
}

// -----------------------------------------------------
// MAC DESTINO - endereço físico fictício do dispositivo
// receptor (roteador, switch, etc.)
// -----------------------------------------------------
function gerarMacDestinoFicticio() {
    return gerarEnderecoMac();
}

// -----------------------------------------------------
// Define o tipo do protocolo de rede transportado (camada 3)
// -----------------------------------------------------
function determinarTipoProtocolo() {
    return Math.random() < 0.8 ? "IPv4" : "IPv6";
}

// -----------------------------------------------------
// CRC (checksum) - hash MD5 do JSON do segmento transportado.
// No destino (camada física), esse hash é recalculado para
// conferir se a mensagem não perdeu nenhum dado no caminho.
// -----------------------------------------------------
function calcularCRC(segmento) {

    const jsonDados =
        JSON.stringify(segmento);

    return md5(jsonDados).toUpperCase();
}

export function camadaEnlace(segmentos) {

    // origem e tipo de protocolo são fixados para toda a
    // transmissão; o destino representa o próximo salto físico
    // (ex.: o roteador da rede local) que recebe todos os quadros.
    const macOrigem = obterMacOrigem();
    const macDestino = gerarMacDestinoFicticio();
    const tipo = determinarTipoProtocolo();

    const quadros =
        segmentos.map(
            (segmento, indice) => {

                const frameId =
                    "F" +
                    String(indice + 1)
                        .padStart(3, "0");

                const quadro = {
                    frameId,
                    macOrigem,
                    macDestino,
                    tipo,
                    crc:
                        calcularCRC(segmento),
                    segmento
                };

                return quadro;
            }
        );

    console.log(
        "CAMADA DE ENLACE - Quadros montados:"
    );

    // Apresenta na tela (console) todo o objeto de cada quadro
    // antes de seguir para a camada física.
    quadros.forEach(quadro => {
        console.log(quadro);
    });

    return quadros;
}
