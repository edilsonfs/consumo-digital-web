'use strict';

/*
 * Monta a pasta que o Netlify publica: só o que o navegador precisa (index.html e assets).
 * O código do servidor, os testes, a documentação e qualquer arquivo local (.env, banco)
 * ficam de fora. Usado como comando de build no netlify.toml.
 */
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const destino = path.join(raiz, 'dist');

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
fs.copyFileSync(path.join(raiz, 'index.html'), path.join(destino, 'index.html'));
fs.cpSync(path.join(raiz, 'assets'), path.join(destino, 'assets'), { recursive: true });

const arquivos = fs.readdirSync(destino, { recursive: true }).length;
console.log(`site montado em dist/ (${arquivos} entradas)`);
