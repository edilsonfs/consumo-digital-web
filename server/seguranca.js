'use strict';

const crypto = require('node:crypto');
const net = require('node:net');
const { ErroHttp } = require('./erros');

const POLITICA_DE_CONTEUDO = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ');

/** Cabeçalhos de segurança em todas as respostas. Sem scripts, estilos ou fontes de terceiros. */
function cabecalhosDeSeguranca({ https }) {
  return (_req, res, next) => {
    res.set({
      'Content-Security-Policy': POLITICA_DE_CONTEUDO,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cross-Origin-Opener-Policy': 'same-origin'
    });
    if (https) { res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains'); }
    next();
  };
}

/**
 * Limite de requisições por janela fixa, em memória (um processo, um contêiner).
 * `chave(req)` define quem é contado; `max` requisições por `janelaMs`.
 */
function limitarRequisicoes({ janelaMs, max, chave, mensagem }) {
  const contadores = new Map();
  const limpeza = setInterval(() => {
    const agora = Date.now();
    contadores.forEach((registro, id) => { if (registro.expira <= agora) { contadores.delete(id); } });
  }, janelaMs);
  limpeza.unref();

  return (req, res, next) => {
    const id = chave(req);
    const agora = Date.now();
    const anterior = contadores.get(id);
    const registro = anterior && anterior.expira > agora
      ? { total: anterior.total + 1, expira: anterior.expira }
      : { total: 1, expira: agora + janelaMs };
    contadores.set(id, registro);
    if (registro.total > max) {
      res.set('Retry-After', String(Math.ceil((registro.expira - agora) / 1000)));
      throw new ErroHttp(429, mensagem || 'Muitas requisições. Aguarde um pouco e tente de novo.');
    }
    next();
  };
}

const decodificar = (parte) => Buffer.from(parte, 'base64url');

/**
 * Confere a assinatura que o Netlify põe em cada chamada encaminhada (cabeçalho X-Nf-Sign, um
 * JWT HS256 assinado com o segredo combinado). Devolve o conteúdo do token ou null.
 */
function lerAssinaturaDoNetlify(token, { segredo, siteId }, agora = Date.now()) {
  const partes = String(token || '').split('.');
  if (!segredo || partes.length !== 3) { return null; }
  try {
    const cabecalho = JSON.parse(decodificar(partes[0]));
    const esperada = crypto.createHmac('sha256', segredo).update(`${partes[0]}.${partes[1]}`).digest();
    const recebida = decodificar(partes[2]);
    if (cabecalho.alg !== 'HS256' || recebida.length !== esperada.length || !crypto.timingSafeEqual(recebida, esperada)) { return null; }
    const conteudo = JSON.parse(decodificar(partes[1]));
    const vencido = typeof conteudo.exp !== 'number' || conteudo.exp * 1000 < agora;
    const deOutroSite = Boolean(siteId) && conteudo.netlify_id !== siteId;
    return conteudo.iss === 'netlify' && !vencido && !deOutroSite ? conteudo : null;
  } catch {
    return null;
  }
}

/**
 * Define `req.ipDoCliente`, usado pelos limites de requisições. Chamadas que chegam pelo proxy
 * do Netlify vêm todas dos endereços do Netlify; quando a assinatura confere, vale o IP do
 * visitante informado por ele (X-Nf-Client-Connection-Ip). Sem assinatura válida esse cabeçalho
 * é ignorado, porque qualquer um poderia inventá-lo para escapar do limite.
 */
function identificarCliente(netlify) {
  return (req, _res, next) => {
    const informado = String(req.get('X-Nf-Client-Connection-Ip') || '').trim();
    const assinado = net.isIP(informado) && lerAssinaturaDoNetlify(req.get('X-Nf-Sign'), netlify);
    req.ipDoCliente = assinado ? informado : req.ip;
    next();
  };
}

module.exports = { cabecalhosDeSeguranca, limitarRequisicoes, identificarCliente, lerAssinaturaDoNetlify, POLITICA_DE_CONTEUDO };
