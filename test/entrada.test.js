'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { criarAmbiente, SENHA } = require('./apoio');

const idDe = (contas, nome) => contas.find((conta) => conta.nome === nome).id;

test('entrada escolhendo o nome na lista', async (t) => {
  const ambiente = await criarAmbiente();
  t.after(ambiente.fechar);
  const { dados: lista } = await ambiente.novoCliente().get('/api/auth/contas');
  const { contas } = lista;

  await t.test('a lista de contas é pública e não traz e-mail, hash de senha nem conta desativada', async () => {
    ambiente.db.prepare("INSERT INTO usuarios (nome, email, senha_hash, papel, ativo) VALUES ('Fora', 'fora@teste.br', 'x', 'professor', 0)").run();

    const { status, dados } = await ambiente.novoCliente().get('/api/auth/contas');
    const texto = JSON.stringify(dados);

    assert.equal(status, 200);
    assert.deepEqual(Object.keys(dados.contas[0]).sort(), ['grupo', 'id', 'nome', 'papel', 'precisa_de_senha']);
    assert.equal(/teste\.br|scrypt|senha_hash/.test(texto), false);
    assert.equal(dados.contas.some((conta) => conta.nome === 'Fora'), false);
    assert.deepEqual(dados.contas.filter((conta) => !conta.precisa_de_senha).map((conta) => conta.papel), ['aluno', 'aluno']);
    assert.equal(dados.contas.find((conta) => conta.nome === 'Aluna A').grupo, 'Grupo A');
  });

  await t.test('aluno entra sem senha e só enxerga o próprio grupo', async () => {
    const cliente = ambiente.novoCliente();

    const { status, dados, cabecalhos } = await cliente.post('/api/auth/entrar', { usuario_id: idDe(contas, 'Aluna A') });
    const grupos = await cliente.get('/api/grupos');

    assert.equal(status, 200);
    assert.equal(dados.usuario.papel, 'aluno');
    assert.match(cabecalhos.get('set-cookie'), /HttpOnly/);
    assert.deepEqual(grupos.dados.grupos.map((grupo) => grupo.id), [ambiente.grupoA]);
  });

  await t.test('aluno com senha inicial nunca trocada usa o sistema sem ser barrado', async () => {
    const admin = await ambiente.clienteLogado('admin@teste.br');
    const criada = await admin.post('/api/usuarios', { nome: 'Novata', email: 'novata@teste.br', papel: 'aluno', grupo_id: ambiente.grupoB });
    const cliente = ambiente.novoCliente();

    const entrada = await cliente.post('/api/auth/entrar', { usuario_id: criada.dados.usuario.id });
    const caso = await cliente.post('/api/casos', { grupo_id: ambiente.grupoB, titulo: 'Primeiro caso', tipo: 'market' });

    assert.equal(entrada.dados.usuario.deve_trocar_senha, false);
    assert.equal(caso.status, 201);
  });

  await t.test('administrador e professor não entram sem senha nem com senha errada', async () => {
    for (const nome of ['Admin', 'Professora']) {
      const cliente = ambiente.novoCliente();
      const semSenha = await cliente.post('/api/auth/entrar', { usuario_id: idDe(contas, nome) });
      const senhaErrada = await cliente.post('/api/auth/entrar', { usuario_id: idDe(contas, nome), senha: 'senha-incorreta-999' });

      assert.equal(semSenha.status, 401, nome);
      assert.equal(semSenha.dados.codigo, 'senha_necessaria', nome);
      assert.equal(senhaErrada.status, 401, nome);
      assert.equal((await cliente.get('/api/auth/me')).status, 401, nome);
    }
  });

  await t.test('administrador entra com a senha certa', async () => {
    const cliente = ambiente.novoCliente();

    const { status, dados } = await cliente.post('/api/auth/entrar', { usuario_id: idDe(contas, 'Admin'), senha: SENHA });

    assert.equal(status, 200);
    assert.equal(dados.usuario.papel, 'admin');
    assert.equal((await cliente.get('/api/usuarios')).status, 200);
  });

  await t.test('conta inexistente, conta desativada e identificador inválido são recusados', async () => {
    const admin = await ambiente.clienteLogado('admin@teste.br');
    const { dados } = await admin.get('/api/usuarios');
    const alunoB = dados.usuarios.find((usuario) => usuario.email === 'b@teste.br');
    await admin.patch(`/api/usuarios/${alunoB.id}`, { ativo: false });
    const cliente = ambiente.novoCliente();

    assert.equal((await cliente.post('/api/auth/entrar', { usuario_id: 9999 })).status, 401);
    assert.equal((await cliente.post('/api/auth/entrar', { usuario_id: alunoB.id })).status, 401);
    assert.equal((await cliente.post('/api/auth/entrar', { usuario_id: 'abc' })).status, 400);
    assert.equal((await cliente.post('/api/auth/entrar', {})).status, 400);
  });
});

test('uma turma inteira entra pelo mesmo IP sem ser bloqueada', async (t) => {
  const ambiente = await criarAmbiente();
  t.after(ambiente.fechar);
  const { dados } = await ambiente.novoCliente().get('/api/auth/contas');
  const aluna = idDe(dados.contas, 'Aluna A');

  const respostas = [];
  for (let i = 0; i < 25; i += 1) { respostas.push((await ambiente.novoCliente().post('/api/auth/entrar', { usuario_id: aluna })).status); }

  assert.deepEqual(respostas, Array(25).fill(200));
});

test('a senha de administrador tem limite de tentativas', async (t) => {
  const ambiente = await criarAmbiente();
  t.after(ambiente.fechar);
  const cliente = ambiente.novoCliente();
  const { dados } = await cliente.get('/api/auth/contas');
  const admin = idDe(dados.contas, 'Admin');

  const respostas = [];
  for (let i = 0; i < 11; i += 1) { respostas.push((await cliente.post('/api/auth/entrar', { usuario_id: admin, senha: 'senha-incorreta-999' })).status); }

  assert.deepEqual(respostas.slice(0, 10), Array(10).fill(401));
  assert.equal(respostas[10], 429);
});
