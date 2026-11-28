# Consumo Digital · v0.3

Interface para a skill **Consumo Digital Diagnóstico** (disciplina Relações de Consumo e Novas Tecnologias, PPGDI-UNICAP): triagem do caso, diagnóstico da opacidade de termos de uso, comparação de provedores de IA generativa, parecer e apêndice técnico.

O trabalho segue uma trilha de cinco etapas ligadas (caso, termos de uso, análise, conferência, parecer), visível no topo das telas do caso, com o próximo passo indicado no fim de cada uma. Na triagem, o grupo informa o link dos termos, o sistema busca a cópia arquivada na Wayback Machine e a IA responde as 14 perguntas do protocolo. Na tela Publicidade, o grupo transcreve o anúncio e a IA verifica o checklist: quais pontos atendem ao CDC, quais não atendem e quais o texto não permite dizer. No parecer, um botão redige o texto completo: objeto e metodologia montados com os dados do caso, e diagnóstico da opacidade, análise crítica à luz do CDC e conclusão redigidos pela IA a partir das respostas salvas.

A partir da v0.3 a aplicação tem **servidor e banco de dados**: o que cada grupo preenche fica salvo, o acesso é por conta e senha, e o diagnóstico pode receber sugestões de IA. A v0.2 era um site estático que perdia tudo ao recarregar.

Os exemplos que acompanham o sistema são fictícios e identificados como tais. Não registre dados pessoais de terceiros, frase de recuperação nem chave privada.

## Telas

Triagem do caso · Diagnóstico da Opacidade (com módulo de IA generativa) · Comparação de provedores (Anexo I) · Parecer e apêndice · Publicidade · Contas e grupos (professor e administrador).

As telas Agente de IA, Dados, Ativos digitais e Skill foram retiradas em 28/11/2026. O resumo jurídico desses temas continua na triagem, no cartão do tipo de problema. O código das telas está no histórico do git, e as rotas de servidor do Anexo II (transações) e das anotações do grupo continuam existindo, sem tela.

## Para quem é

Grupos de alunos da disciplina que precisam auditar os termos de uso de uma plataforma e entregar um parecer, e o professor que acompanha os grupos. Não é um serviço de orientação jurídica ao público: o resultado informa, e não substitui advogado, Defensoria ou Procon.

## Passo a passo de uso

1. **Triagem.** Abra um caso, escolha o tipo de problema e informe a data do fato. A tela mostra o regime jurídico provável e as provas a guardar.
2. **Termos de uso.** Informe o link original e busque a cópia arquivada na Wayback Machine, ou cole o texto.
3. **Análise de opacidade.** Peça a análise à IA ou responda as perguntas à mão. Cada resposta tem trecho literal, resumo e nota de 0 a 3.
4. **Conferência.** No diagnóstico, revise cada nota e confira no documento original os trechos marcados como NÃO CONFERIDO.
5. **Parecer.** Escolha o formato, redija o texto (ou parta da minuta) e complete o apêndice técnico. Só integrante do grupo marca a validação humana e a declaração de uso de IA.
6. **Exportações.** Ficha do diagnóstico, Anexo I, Anexo II e apêndice técnico saem em CSV ou TXT.

O exemplo fictício ("Plataforma Exemplo"), oferecido ao abrir um caso, mostra todas as telas preenchidas.

## Uso de IA

- **No aplicativo.** A IA (DeepSeek) sugere trecho, resumo e nota para cada pergunta, verifica o checklist de publicidade e redige uma minuta do parecer. O texto dos termos, o texto do anúncio e as respostas do diagnóstico são enviados ao serviço de IA. A conferência dos trechos é feita por código, não pela IA. A nota sugerida pode variar de uma execução para outra (ver `docs/TESTES-EM-TERMOS-REAIS.md`): ela é ponto de partida, e a nota e a conclusão são do grupo.
- **No desenvolvimento.** O código desta versão foi escrito com apoio de IA (Claude Code), como registram os commits.
- **Pendente.** A declaração de uso responsável de IA do trabalho e a licença do projeto são decisões do grupo e ainda não constam aqui.

## Rodar localmente

Requer Node.js 22.13 ou mais novo (testado no 24).

```bash
npm install
cp .env.example .env      # preencha ADMIN_EMAIL e ADMIN_SENHA; para http://localhost use COOKIE_SECURE=false
npm start                 # http://localhost:3000
```

Na primeira partida o servidor cria o administrador com `ADMIN_EMAIL` e `ADMIN_SENHA`. No primeiro acesso ele é obrigado a trocar a senha. Depois: **Contas e grupos** → criar os grupos → criar as contas.

## Entrada

A tela de entrada mostra a lista de contas ativas. **Aluno entra escolhendo o próprio nome, sem senha.** Professor e administrador escolhem o nome e digitam a senha; a conta deles nasce com uma senha inicial, mostrada uma única vez, que precisa ser trocada no primeiro acesso.

O que isso significa, em um site público:

- Qualquer pessoa que abra o endereço vê os nomes das contas e pode entrar como qualquer aluno, ver e alterar os dados do grupo dele.
- A marca de validação humana do parecer deixa de provar quem a fez.
- A senha do administrador é a única barreira para criar e desativar contas. Ela fica só no banco, nunca no repositório.

É uma escolha de praticidade para uso em sala, com dados fictícios ou de exercício. Para dados que não possam ser vistos por terceiros, volte a exigir senha dos alunos.

Com Docker: `docker compose up --build` (o banco fica no volume `consumo-digital-dados`).

## Variáveis de ambiente

| Variável | Para que serve |
|---|---|
| `PORT` | Porta HTTP (padrão 3000). |
| `DATABASE_PATH` | Arquivo do SQLite. Em contêiner, aponte para um volume. |
| `ADMIN_EMAIL`, `ADMIN_SENHA`, `ADMIN_NOME` | Administrador inicial. Só são usadas quando o banco não tem administrador. |
| `COOKIE_SECURE` | `true` em produção (HTTPS). `false` só para testar em `http://localhost`. |
| `TRUST_PROXY` | Número de proxies à frente do servidor (1 atrás do Traefik do Dokploy). |
| `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`, `DEEPSEEK_BASE_URL` | Diagnóstico com IA. Sem a chave, a IA fica desativada e o restante funciona. |

Nenhum segredo vai para o repositório: `.env` está no `.gitignore`.

## Perfis

- **Aluno**: entra sem senha; vê e edita só os dados do próprio grupo. Só conta de integrante do grupo marca a validação humana e a declaração de uso de IA.
- **Professor**: vê todos os grupos, cria grupos e contas de aluno.
- **Administrador**: tudo o que o professor faz, mais contas de professor e de administrador.

## Verificar

```bash
npm run lint       # ESLint
npm test           # 143 testes com cobertura (node:test)
npm run verificar  # os dois
```

## Deploy automático

O site em produção (https://consumo.lexcode.tech) é publicado a partir da branch `main` de `edilsonfs/consumo-digital-web`. Cada `git push` nessa branch avisa o servidor por um webhook, que baixa o código, reconstrói a imagem e troca a versão no ar em cerca de um minuto. Push em outras branches não publica.

Não há revisão nem integração contínua no caminho: o que entra na `main` vai direto ao ar. Antes de subir, rode `npm run verificar` (lint e testes) e só envie se passar. As senhas e a chave da IA ficam nas variáveis do servidor, fora do repositório; o banco fica em um volume e sobrevive a cada publicação.

## Site no Netlify

Há uma segunda entrada para a mesma aplicação em https://consumo-digital-le9v.netlify.app. O Netlify publica só as telas (`index.html` e `assets`, montados por `scripts/montar-site.js`) e encaminha tudo o que começa com `/api` para o servidor da VPS, conforme o `netlify.toml`. Usuários, casos e senhas são os mesmos nos dois endereços, porque o banco é um só.

- O site do Netlify depende de a VPS estar no ar: sem ela, as telas abrem mas mostram "Servidor não encontrado".
- Cada chamada encaminhada vai assinada pelo Netlify. O servidor confere a assinatura (variável `NETLIFY_PROXY_SEGREDO`, igual à `ASSINATURA_DO_PROXY` do site no Netlify; `NETLIFY_SITE_ID` restringe ao site certo) e só então aceita o IP do visitante informado pelo Netlify para os limites de requisições. Sem isso, todos os visitantes do Netlify dividiriam um único limite de tentativas de login.
- O proxy do Netlify espera no máximo 26 segundos por resposta. As chamadas à IA levam em geral de 3 a 15 segundos; uma busca lenta na Wayback Machine pode estourar esse tempo e, nesse caso, basta tentar de novo.
- A publicação no Netlify é manual (não acompanha o `git push`).

## Publicar

A aplicação precisa de um servidor; o **GitHub Pages não a executa** (ali aparece um aviso explicando). O `Dockerfile` gera uma imagem pronta para qualquer hospedagem de contêiner. Monte um volume em `/data`, defina as variáveis acima e coloque HTTPS na frente.

Antes de publicar para uso real:
- Confira as referências normativas e as datas nas fontes oficiais (lista em `docs/ARQUITETURA.md`, seção 8).
- Defina com o professor a política de privacidade, a base legal e o prazo de descarte dos dados (LGPD).
- Avise os grupos de que o texto colado para o diagnóstico com IA é enviado ao serviço de IA.
- Defina a licença e a forma de citar.

## Estrutura

```
index.html
assets/
  data.js            conteúdo jurídico e exemplos (usado no navegador e no servidor)
  dominio.js         regras de cálculo: índice, média, conferência de trecho, segredos de carteira
  css/               tokens.css (cores, tipos, medidas), base.css, componentes.css
  js/                main.js, estado, salvamento automático, API, fluxo.js (trilha), analise.js (IA e arquivo)
  js/telas/          um módulo por tela
server/
  index.js, app.js   partida e montagem da aplicação
  db.js              SQLite e migrações
  auth.js            senha, sessão, perfis, CSRF
  seguranca.js       cabeçalhos e limite de requisições
  validacao.js       esquemas de entrada (zod)
  rotas/             autenticação, administração, casos, dados do grupo, IA
  ia/deepseek.js     chamada ao modelo
  arquivo.js         busca da cópia arquivada na Wayback Machine
test/                testes de domínio e da API
docs/                arquitetura, decisões, auditoria e tarefas
```

## Documentação

- `docs/RESPOSTA-AO-PARECER.md`: o parecer de 27/11/2026 sobre a skill, conferido item por item contra o aplicativo.
- `docs/TESTES-EM-TERMOS-REAIS.md`: o protocolo rodado em dois Termos de Serviço reais, com resultados e falhas.
- `docs/AUDITORIA.md`: verificação da v0.2 (boas práticas do ECC e revisão de interface) e o que mudou.
- `docs/DECISOES.md`: escolhas de implementação e seus custos.
- `docs/ARQUITETURA.md`: modelo de dados, API e regras de domínio.
- `docs/TAREFAS.md`: o que foi feito e o que falta.
- `CONTRIBUTING.md`: como contribuir.
