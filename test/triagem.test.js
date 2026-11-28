'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const DATA = require('../assets/data.js');
const { criarAmbiente } = require('./apoio');

test('data do fato na triagem', async (t) => {
  const ambiente = await criarAmbiente();
  t.after(ambiente.fechar);
  const aluna = await ambiente.clienteLogado('a@teste.br');

  await t.test('caso novo guarda a data do fato, e ela pode ser corrigida ou apagada', async () => {
    const { status, dados } = await aluna.post('/api/casos', { grupo_id: ambiente.grupoA, titulo: 'Golpe', tipo: 'market', data_fato: '2026-03-10' });
    const corrigido = await aluna.patch(`/api/casos/${dados.caso.id}`, { data_fato: '2025-07-01' });
    const lido = (await aluna.get(`/api/casos/${dados.caso.id}`)).dados;
    const apagado = await aluna.patch(`/api/casos/${dados.caso.id}`, { data_fato: '' });

    assert.equal(status, 201);
    assert.equal(dados.caso.data_fato, '2026-03-10');
    assert.equal(corrigido.status, 200);
    assert.equal(lido.caso.data_fato, '2025-07-01');
    assert.equal(apagado.dados.caso.data_fato, '');
  });

  await t.test('caso sem data do fato começa com o campo vazio', async () => {
    const { dados } = await aluna.post('/api/casos', { grupo_id: ambiente.grupoA, titulo: 'Sem data', tipo: 'cobranca' });

    assert.equal(dados.caso.data_fato, '');
  });

  await t.test('data inexistente ou fora do formato é recusada', async () => {
    const { dados } = await aluna.post('/api/casos', { grupo_id: ambiente.grupoA, titulo: 'Datas', tipo: 'market' });

    assert.equal((await aluna.patch(`/api/casos/${dados.caso.id}`, { data_fato: '2026-02-30' })).status, 400);
    assert.equal((await aluna.patch(`/api/casos/${dados.caso.id}`, { data_fato: '10/03/2026' })).status, 400);
    assert.equal((await aluna.post('/api/casos', { grupo_id: ambiente.grupoA, titulo: 'x', tipo: 'market', data_fato: '2026-13-01' })).status, 400);
  });
});

test('marco do Tema 987 e perguntas complementares no conteúdo', () => {
  const tipos = DATA.tipos.map((tipo) => tipo.id);
  const complementares = DATA.dims.filter((dimensao) => dimensao.complementar);

  assert.match(DATA.marcoTema987.data, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(DATA.marcoTema987.tipos.every((tipo) => tipos.includes(tipo)));
  /* Cada pergunta complementar explica por que fica fora do índice e a que perguntas da régua base se liga. */
  assert.equal(complementares.length, 2);
  assert.ok(complementares.every((dimensao) => /P\d\.\d/.test(dimensao.relacao) && dimensao.relacao.includes('fora dele')));
  assert.ok(DATA.dims.every((dimensao) => !(dimensao.modulo && dimensao.complementar)));
});

test('minuta de IA e validação humana do parecer', async (t) => {
  const ambiente = await criarAmbiente();
  t.after(ambiente.fechar);
  const aluna = await ambiente.clienteLogado('a@teste.br');
  const professora = await ambiente.clienteLogado('prof@teste.br');
  const criarValidado = async () => {
    const { dados } = await aluna.post('/api/casos', { grupo_id: ambiente.grupoA, titulo: 'Parecer', tipo: 'market' });
    await aluna.put(`/api/casos/${dados.caso.id}/parecer`, { texto: 'Texto revisado pelo grupo.', validado_humano: true, declaracao_ia: true });
    return dados.caso.id;
  };

  await t.test('texto novo redigido pela IA deixa a validação humana em branco, seja quem for que o grave', async () => {
    const caso = await criarValidado();

    const { status, dados } = await professora.put(`/api/casos/${caso}/parecer`, { texto: 'Minuta nova da IA.', minuta_de_ia: true });

    assert.equal(status, 200);
    assert.equal(dados.parecer.texto, 'Minuta nova da IA.');
    assert.equal(dados.parecer.validado_humano, false);
    assert.equal(dados.parecer.validado_em, null);
    /* A declaração de uso de IA não é desfeita: ela continua sendo ato do grupo. */
    assert.equal(dados.parecer.declaracao_ia, true);
  });

  await t.test('edição comum do texto não mexe na validação já feita', async () => {
    const caso = await criarValidado();

    const { dados } = await aluna.put(`/api/casos/${caso}/parecer`, { texto: 'Texto revisado pelo grupo, com um ajuste.' });

    assert.equal(dados.parecer.validado_humano, true);
  });

  await t.test('minuta de IA nunca chega validada, mesmo que o pedido tente marcar junto', async () => {
    const caso = await criarValidado();

    const { dados } = await aluna.put(`/api/casos/${caso}/parecer`, { texto: 'Outra minuta.', minuta_de_ia: true, validado_humano: true });

    assert.equal(dados.parecer.validado_humano, false);
  });

  await t.test('o sinal de minuta só aceita o valor verdadeiro', async () => {
    const caso = await criarValidado();

    assert.equal((await aluna.put(`/api/casos/${caso}/parecer`, { texto: 'x', minuta_de_ia: false })).status, 400);
  });
});
