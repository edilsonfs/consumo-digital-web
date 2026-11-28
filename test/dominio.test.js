'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const DATA = require('../assets/data.js');
const dominio = require('../assets/dominio.js');

const notasDoExemplo = Object.fromEntries(DATA.dims.map((d) => [d.n, d.score]));

test('índice do exemplo soma as 10 dimensões base e divide por 30', () => {
  const indice = dominio.calcularIndice(DATA.dims, notasDoExemplo);

  assert.equal(indice.base, 21);
  assert.equal(indice.baseMaximo, 30);
  assert.equal(indice.percentual, 70);
  assert.equal(indice.completo, true);
});

test('módulo de IA generativa forma subíndice de 0 a 12 e não entra no índice base', () => {
  const semModulo = { ...notasDoExemplo, 11: 0, 12: 0, 13: 0, 14: 0 };

  const comModulo = dominio.calcularIndice(DATA.dims, notasDoExemplo);
  const zerado = dominio.calcularIndice(DATA.dims, semModulo);

  assert.equal(comModulo.sub, 7);
  assert.equal(comModulo.subMaximo, 12);
  assert.equal(zerado.percentual, comModulo.percentual);
});

test('perguntas complementares sobre os deveres do Tema 987 têm subíndice próprio e não entram no índice', () => {
  const semComplementares = { ...notasDoExemplo, 15: 0, 16: 0 };

  const comNotas = dominio.calcularIndice(DATA.dims, notasDoExemplo);
  const zerado = dominio.calcularIndice(DATA.dims, semComplementares);

  assert.deepEqual([comNotas.complementar, comNotas.complementarMaximo, comNotas.totalComplementar], [5, 6, 2]);
  assert.equal(zerado.percentual, comNotas.percentual);
  assert.equal(zerado.sub, comNotas.sub);
  assert.equal(comNotas.totalBase, 10);
});

test('a régua de notas tem uma redação só, de 0 a 3', () => {
  assert.equal(DATA.regua.length, dominio.NOTA_MAXIMA + 1);
  assert.ok(DATA.regua.every((texto) => typeof texto === 'string' && texto.length > 5));
});

test('índice fica marcado como incompleto quando falta nota em dimensão base', () => {
  const indice = dominio.calcularIndice(DATA.dims, { 1: 3, 2: null });

  assert.equal(indice.completo, false);
  assert.equal(indice.respondidasBase, 1);
  assert.equal(indice.base, 3);
});

test('índice ignora nota fora da régua de 0 a 3', () => {
  const indice = dominio.calcularIndice(DATA.dims, { 1: 7, 2: -1, 3: 1.5, 4: 2 });

  assert.equal(indice.base, 2);
  assert.equal(indice.respondidasBase, 1);
});

test('média ponderada usa os pesos 2,5 / 3,0 / 2,0 / 1,5 / 1,0', () => {
  const { media, maiorLacuna } = dominio.mediaPonderada(DATA.rubrica, [7, 8, 8, 7, 8]);

  assert.equal(media.toFixed(2), '7.60');
  assert.equal(DATA.rubrica[maiorLacuna].name, 'Rigor metodológico');
});

test('média ponderada com todas as notas 10 é 10', () => {
  assert.equal(dominio.mediaPonderada(DATA.rubrica, [10, 10, 10, 10, 10]).media, 10);
});

test('conferência encontra trecho apesar de aspas, caixa e quebras de linha diferentes', () => {
  const fonte = 'Cláusula 3.\nA Plataforma atua exclusivamente como\n intermediadora e não é parte nas transações entre usuários.';

  const conferido = dominio.conferirTrecho('“A PLATAFORMA atua exclusivamente como intermediadora e não é parte nas transações entre usuários.”', fonte);

  assert.equal(conferido, true);
});

test('conferência marca NÃO CONFERIDO quando o trecho não está no texto-fonte', () => {
  assert.equal(dominio.conferirTrecho('“Usamos inteligência artificial para treinar nossos modelos.”', 'Texto sem essa cláusula.'), false);
});

test('conferência exige todos os segmentos de um trecho com supressão [...]', () => {
  const fonte = 'Podemos alterar estes termos a qualquer momento. Outras regras. O uso continuado significa aceitação.';

  assert.equal(dominio.conferirTrecho('Podemos alterar estes termos [...] o uso continuado significa aceitação', fonte), true);
  assert.equal(dominio.conferirTrecho('Podemos alterar estes termos [...] mediante aviso prévio de trinta dias', fonte), false);
});

test('conferência devolve null para omisso, vazio e resposta descritiva', () => {
  assert.equal(dominio.conferirTrecho('omisso', 'qualquer texto'), null);
  assert.equal(dominio.conferirTrecho('“Omisso”.', 'qualquer texto'), null);
  assert.equal(dominio.conferirTrecho('', 'qualquer texto'), null);
  assert.equal(dominio.conferirTrecho('[Descrição: documento de 48 páginas]', 'qualquer texto'), null);
});

test('conferência ignora caracteres invisíveis, espaço antes de ponto e pontuação de título', () => {
  const invisivel = String.fromCharCode(0x2060);
  const fonte = `Privacy. Our privacy policy${invisivel} ${invisivel} explains how we collect data by following this article ${invisivel} . Please note the limits.\nCopyright complaints\nIf you believe that your rights have been infringed, tell us.`;

  assert.equal(dominio.conferirTrecho('Our privacy policy explains how we collect data', fonte), true);
  assert.equal(dominio.conferirTrecho('by following this article. Please note the limits.', fonte), true);
  assert.equal(dominio.conferirTrecho('Copyright complaints. If you believe that your rights have been infringed', fonte), true);
});

test('conferência continua recusando palavra trocada, acrescentada ou retirada', () => {
  const fonte = 'Podemos alterar estes termos a qualquer momento, e o uso continuado significa aceitação.';

  assert.equal(dominio.conferirTrecho('Podemos alterar estes termos a qualquer momento', fonte), true);
  assert.equal(dominio.conferirTrecho('Podemos mudar estes termos a qualquer momento', fonte), false);
  assert.equal(dominio.conferirTrecho('Podemos alterar estes termos a qualquer momento, sem aviso', fonte), false);
  assert.equal(dominio.conferirTrecho('Podemos alterar termos a qualquer momento', fonte), false);
  assert.equal(dominio.conferirTrecho('Não podemos alterar estes termos a qualquer momento', fonte), false);
});

test('conferência compara palavras inteiras e distingue acentos', () => {
  const fonte = 'A empresa responde por parte dos danos. O usuário está ciente.';

  assert.equal(dominio.conferirTrecho('responde por arte dos danos', fonte), false);
  assert.equal(dominio.conferirTrecho('O usuário esta ciente', fonte), false);
  assert.equal(dominio.conferirTrecho('o usuário está ciente', fonte), true);
});

test('conferência sem texto-fonte não confirma trecho algum', () => {
  assert.equal(dominio.conferirTrecho('Uma cláusula qualquer do contrato', ''), false);
});

test('detecta frase de recuperação de 12 palavras, inclusive no meio de um texto', () => {
  const frase = 'legal winner thank year wave sausage worth useful legal winner thank yellow';

  assert.equal(dominio.detectarSegredoDeCarteira(frase), 'frase');
  assert.equal(dominio.detectarSegredoDeCarteira(`minha frase: ${frase}`), 'frase');
});

test('detecta chave privada hexadecimal e no formato WIF', () => {
  const hexadecimal = 'a'.repeat(64);

  assert.equal(dominio.detectarSegredoDeCarteira(hexadecimal), 'chave');
  assert.equal(dominio.detectarSegredoDeCarteira(`0x${hexadecimal}`), 'chave');
  assert.equal(dominio.detectarSegredoDeCarteira('5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ'), 'chave');
});

test('aceita 64 hexadecimais só no campo do código da transação', () => {
  assert.equal(dominio.detectarSegredoDeCarteira(`0x${'b'.repeat(64)}`, true), null);
});

test('não acusa endereço público nem observação comum em português', () => {
  assert.equal(dominio.detectarSegredoDeCarteira('0x52908400098527886E0F7030069857D2E4169EE7'), null);
  assert.equal(dominio.detectarSegredoDeCarteira('A transação foi feita em sala e conferida no explorador pelo grupo todo, sem erro de valor ou de rede.'), null);
  assert.equal(dominio.detectarSegredoDeCarteira(''), null);
});

test('célula de CSV iniciada por símbolo de fórmula é neutralizada', () => {
  assert.equal(dominio.celulaCsvSegura('=HYPERLINK("http://exemplo")'), '\'=HYPERLINK("http://exemplo")');
  assert.equal(dominio.celulaCsvSegura('texto comum'), 'texto comum');
  assert.equal(dominio.celulaCsvSegura(null), '');
});
