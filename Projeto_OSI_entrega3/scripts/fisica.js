import {
    md5
} from "./md5.js";

// =====================================================
// CAMADA FÍSICA
// =====================================================
// Recebe os quadros da camada de enlace, recalcula o CRC de cada
// quadro para confirmar que nenhum dado foi perdido no caminho e
// converte o objeto inteiro para binário antes de "transmitir"
// pelo meio físico.

// -----------------------------------------------------
// Recalcula o hash MD5 do segmento, exatamente como a camada de
// enlace fez ao montar o quadro, para comparar com o crc recebido.
// -----------------------------------------------------
function recalcularCRC(segmento) {

    const jsonDados =
        JSON.stringify(segmento);

    return md5(jsonDados).toUpperCase();
}

// -----------------------------------------------------
// Confere, quadro a quadro, se o CRC recalculado bate com o CRC
// que veio da camada de enlace. Se forem iguais, a mensagem não
// perdeu nenhum dado durante a "transmissão".
// -----------------------------------------------------
function verificarIntegridade(quadros) {

    return quadros.map(quadro => {

        const crcRecalculado =
            recalcularCRC(quadro.segmento);

        const integro =
            crcRecalculado === quadro.crc;

        console.log(
            integro
                ? `Quadro ${quadro.frameId}: CRC confere (${crcRecalculado}) - nenhum dado perdido.`
                : `Quadro ${quadro.frameId}: CRC NAO confere! esperado=${quadro.crc} calculado=${crcRecalculado} - dado corrompido.`
        );

        return {
            ...quadro,
            crcRecalculado,
            integro
        };
    });
}

// -----------------------------------------------------
// Converte o objeto recebido (em texto JSON) para binário,
// byte a byte (8 bits por caractere).
// -----------------------------------------------------
function converterParaBinario(objeto) {

    return JSON.stringify(objeto)
        .split("")
        .map(caractere =>
            caractere
                .charCodeAt(0)
                .toString(2)
                .padStart(8, "0")
        )
        .join(" ");
}

export function camadaFisica(quadros) {

    // 1) Recebe os dados da camada de enlace e confere o CRC
    const quadrosVerificados =
        verificarIntegridade(quadros);

    // 2) Converte tudo para binário
    const bits =
        converterParaBinario(quadros);

    console.log(
        "CAMADA FISICA - Objeto recebido da camada de enlace:"
    );
    console.log(quadros);

    console.log(
        "CAMADA FISICA - Binario do objeto:"
    );
    console.log(bits);

    console.log(
        "Transmissao encerrada - dados enviados pelo meio fisico."
    );

    return {
        quadros: quadrosVerificados,
        bits
    };
}
