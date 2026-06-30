// =====================================================
// MD5 (RFC 1321) - implementação própria, sem dependências externas
// =====================================================
// Usada pela camada de enlace para gerar o "crc" (checksum) de cada
// quadro e pela camada física para recalcular o hash e validar se
// a mensagem chegou íntegra (sem perda de dados).

const K = new Uint32Array([
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee,
    0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be,
    0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa,
    0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed,
    0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c,
    0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05,
    0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039,
    0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1,
    0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391
]);

const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5,  9, 14, 20, 5,  9, 14, 20, 5,  9, 14, 20, 5,  9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
];

function rotacionarEsquerda(x, n) {
    return (x << n) | (x >>> (32 - n));
}

// Soma de 32 bits sem sinal (evita o overflow do operador "+" do JS).
function somarSemSinal(a, b) {
    return (a + b) >>> 0;
}

// Aplica o padding do MD5: bit "1", zeros até 448 bits (mod 512)
// e os 64 bits finais com o tamanho original da mensagem.
function montarBlocos(mensagemBytes) {

    const tamanhoOriginalBits = mensagemBytes.length * 8;

    let tamanhoComPadding = mensagemBytes.length + 1;
    while (tamanhoComPadding % 64 !== 56) {
        tamanhoComPadding++;
    }
    tamanhoComPadding += 8;

    const buffer = new Uint8Array(tamanhoComPadding);
    buffer.set(mensagemBytes);
    buffer[mensagemBytes.length] = 0x80;

    // Tamanho original em bits, little-endian (64 bits / 8 bytes).
    // BigInt garante precisão mesmo para mensagens grandes.
    let tamanhoBig = BigInt(tamanhoOriginalBits);
    for (let i = 0; i < 8; i++) {
        buffer[tamanhoComPadding - 8 + i] = Number(tamanhoBig & 0xffn);
        tamanhoBig >>= 8n;
    }

    return buffer;
}

/**
 * Calcula o hash MD5 de uma string (UTF-8) e retorna em hexadecimal minúsculo.
 * @param {string} textoOriginal
 * @returns {string} hash de 32 caracteres hexadecimais
 */
export function md5(textoOriginal) {

    const bytes = new TextEncoder().encode(textoOriginal);
    const buffer = montarBlocos(bytes);

    let a0 = 0x67452301;
    let b0 = 0xefcdab89;
    let c0 = 0x98badcfe;
    let d0 = 0x10325476;

    const totalBlocos = buffer.length / 64;

    for (let bloco = 0; bloco < totalBlocos; bloco++) {

        const M = new Uint32Array(16);
        const offset = bloco * 64;

        for (let i = 0; i < 16; i++) {
            M[i] =
                (buffer[offset + i * 4]) |
                (buffer[offset + i * 4 + 1] << 8) |
                (buffer[offset + i * 4 + 2] << 16) |
                (buffer[offset + i * 4 + 3] << 24);
        }

        let A = a0, B = b0, C = c0, D = d0;

        for (let i = 0; i < 64; i++) {

            let F, g;

            if (i < 16) {
                F = (B & C) | (~B & D);
                g = i;
            } else if (i < 32) {
                F = (D & B) | (~D & C);
                g = (5 * i + 1) % 16;
            } else if (i < 48) {
                F = B ^ C ^ D;
                g = (3 * i + 5) % 16;
            } else {
                F = C ^ (B | ~D);
                g = (7 * i) % 16;
            }

            const soma = somarSemSinal(
                somarSemSinal(somarSemSinal(A, F | 0), K[i]),
                M[g]
            );

            A = D;
            D = C;
            C = B;
            B = somarSemSinal(B, rotacionarEsquerda(soma, S[i]));
        }

        a0 = somarSemSinal(a0, A);
        b0 = somarSemSinal(b0, B);
        c0 = somarSemSinal(c0, C);
        d0 = somarSemSinal(d0, D);
    }

    return [a0, b0, c0, d0]
        .map(palavra => {
            let hex = "";
            for (let i = 0; i < 4; i++) {
                const byte = (palavra >>> (i * 8)) & 0xff;
                hex += byte.toString(16).padStart(2, "0");
            }
            return hex;
        })
        .join("");
}
