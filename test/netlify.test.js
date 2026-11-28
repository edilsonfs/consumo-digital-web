'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { lerAssinaturaDoNetlify } = require('../server/seguranca');
const { criarAmbiente } = require('./apoio');

const SEGREDO = 'segredo-de-teste-do-proxy';
const SITE = 'a7c821bd-0000-0000-0000-000000000000';
const base64 = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url');

/** Monta um X-Nf-Sign como o do Netlify: JWT HS256 com iss, netlify_id e exp. */
function assinar({ segredo = SEGREDO, site = SITE, expiraEmSegundos = 300, alg = 'HS256' } = {}) {
  const corpo = `${base64({ alg, typ: 'JWT' })}.${base64({ iss: 'netlify', netlify_id: site, site_url: 'https://exemplo.netlify.app', exp: Math.floor(Date.now() / 1000) + expiraEmSegundos })}`;
  return `${corpo}.${crypto.createHmac('sha256', segredo).update(corpo).digest('base64url')}`;
}

test('assinatura do proxy do Netlify', async (t) => {
  const netlify = { segredo: SEGREDO, siteId: SITE };

  await t.test('token assinado com o segredo combinado é aceito', () => {
    assert.equal(lerAssinaturaDoNetlify(assinar(), netlify).netlify_id, SITE);
  });

  await t.test('segredo errado, token vencido, outro site e algoritmo trocado são recusados', () => {
    assert.equal(lerAssinaturaDoNetlify(assinar({ segredo: 'outro-segredo' }), netlify), null);
    assert.equal(lerAssinaturaDoNetlify(assinar({ expiraEmSegundos: -10 }), netlify), null);
    assert.equal(lerAssinaturaDoNetlify(assinar({ site: 'outro-site' }), netlify), null);
    assert.equal(lerAssinaturaDoNetlify(assinar({ alg: 'none' }), netlify), null);
  });

  await t.test('texto que não é token e servidor sem segredo configurado não aceitam nada', () => {
    assert.equal(lerAssinaturaDoNetlify('', netlify), null);
    assert.equal(lerAssinaturaDoNetlify('a.b.c', netlify), null);
    assert.equal(lerAssinaturaDoNetlify(assinar(), { segredo: '', siteId: '' }), null);
  });

  await t.test('sem site configurado, qualquer site com a assinatura certa é aceito', () => {
    assert.ok(lerAssinaturaDoNetlify(assinar({ site: 'qualquer' }), { segredo: SEGREDO, siteId: '' }));
  });
});

test('limite de login por visitante atrás do proxy do Netlify', async (t) => {
  const ambiente = await criarAmbiente({ ambiente: { NETLIFY_PROXY_SEGREDO: SEGREDO, NETLIFY_SITE_ID: SITE } });
  t.after(ambiente.fechar);
  const tentar = async (cabecalhos) => {
    const resposta = await fetch(`${ambiente.urlBase}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...cabecalhos },
      body: JSON.stringify({ email: 'a@teste.br', senha: 'senha-incorreta-999' })
    });
    return resposta.status;
  };
  const esgotar = async (cabecalhos) => {
    const respostas = [];
    for (let i = 0; i < 11; i += 1) { respostas.push(await tentar(cabecalhos)); }
    return respostas;
  };

  await t.test('com assinatura válida, cada visitante tem o próprio limite', async () => {
    const visitanteA = { 'X-Nf-Sign': assinar(), 'X-Nf-Client-Connection-Ip': '203.0.113.10' };
    const visitanteB = { 'X-Nf-Sign': assinar(), 'X-Nf-Client-Connection-Ip': '203.0.113.20' };

    const respostasDeA = await esgotar(visitanteA);

    assert.equal(respostasDeA[10], 429, 'o visitante A esgota o próprio limite');
    assert.equal(await tentar(visitanteB), 401, 'o visitante B não é bloqueado pelas tentativas de A');
  });

  await t.test('sem assinatura válida, o IP informado no cabeçalho é ignorado', async () => {
    const semAssinatura = await criarAmbiente({ ambiente: { NETLIFY_PROXY_SEGREDO: SEGREDO } });
    t.after(semAssinatura.fechar);
    const chamar = async (ip, assinatura) => (await fetch(`${semAssinatura.urlBase}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Nf-Client-Connection-Ip': ip, ...(assinatura ? { 'X-Nf-Sign': assinatura } : {}) },
      body: JSON.stringify({ email: 'a@teste.br', senha: 'senha-incorreta-999' })
    })).status;

    const respostas = [];
    for (let i = 0; i < 10; i += 1) { respostas.push(await chamar(`198.51.100.${i}`, assinar({ segredo: 'forjado' }))); }

    /* Trocar o IP do cabeçalho a cada tentativa não escapa do limite: todas contam para o mesmo endereço real. */
    assert.deepEqual(respostas, Array(10).fill(401));
    assert.equal(await chamar('198.51.100.99'), 429);
  });

  await t.test('endereço que não é IP no cabeçalho é ignorado mesmo com assinatura válida', async () => {
    const outro = await criarAmbiente({ ambiente: { NETLIFY_PROXY_SEGREDO: SEGREDO } });
    t.after(outro.fechar);
    const chamar = async (ip) => (await fetch(`${outro.urlBase}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Nf-Sign': assinar(), 'X-Nf-Client-Connection-Ip': ip },
      body: JSON.stringify({ email: 'a@teste.br', senha: 'senha-incorreta-999' })
    })).status;

    for (let i = 0; i < 10; i += 1) { await chamar(`não-é-ip-${i}`); }

    assert.equal(await chamar('não-é-ip-final'), 429);
  });
});
