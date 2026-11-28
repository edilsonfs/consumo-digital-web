# O parecer sobre a skill, conferido contra o aplicativo

**Parecer:** "Parecer sobre a skill Consumo Digital Diagnóstico", de Vladimir Carvalho de Almeida, 27/11/2026.
**Conferência:** 28/11/2026, sobre o aplicativo publicado em consumo.lexcode.tech.

O parecer avalia a skill (`consumo-digital-diagnostico/SKILL.md`), não o aplicativo. O arquivo da skill não está neste repositório, então nada foi alterado nela. Aqui cada recomendação foi lida como se fosse dirigida ao aplicativo: o que ele já atendia, o que foi ajustado e onde ele diverge.

**Como foi conferido:** um roteiro automático baixou os dados e as telas do site publicado e comparou com as frases exatas do parecer (34 verificações). Os pontos de comportamento foram testados no navegador e por testes automatizados (134 no total).

## 1. Quadro geral do parecer

| Critério do parecer | No aplicativo |
|---|---|
| Formato (Módulo 1) | Não se aplica: trata do arquivo da skill. |
| Rigor do procedimento | Atende. Transcrição literal, marca NÃO CONFERIDO por comparação de texto, validação humana em branco até um integrante do grupo marcar, e instrução para a IA ignorar comandos embutidos no documento. Dois ajustes feitos agora, descritos na seção 4. |
| Precedentes do STJ | Não se aplica: o aplicativo não cita o REsp 1.316.921/RJ nem o REsp 1.444.008/RS. Se o grupo quiser citá-los, vale a atribuição do parecer, depois de conferida no site do STJ. |
| Conteúdo do Módulo 2 | Atende. Ver S1. |
| Estrutura da v1.0 | Não se aplica: `references/` e `assets/` são pastas da skill. |

## 2. Itens que o parecer manda manter

| Item | No aplicativo |
|---|---|
| Os quatro modos de uso | Não foi possível conferir: os modos estão descritos na skill, que não está disponível aqui. |
| "A IA não é a jurista" | Atende em parte. Ver seção 5, ponto 1. |
| A pergunta pela data do fato | **Ajustado.** A triagem não tinha o campo. Agora pergunta a data do fato e mostra se ela é anterior ou posterior a 05/08/2025, quando a tese do Tema 987 passa a produzir efeitos, nos tipos de caso em que isso importa. |
| Agente de IA tratado como questão aberta | Atende em parte. A tela Agente de IA foi retirada em 28/11/2026. O tipo de problema "Agente de IA" continua na triagem, com o status "Questão em aberto" e o resumo das hipóteses, sem o mapa de atores. |
| O gabarito de teste | Atende. O exemplo fictício ("Plataforma Exemplo") preenche as 16 dimensões e reproduz índice de 70%, com um trecho propositalmente não conferido. |

## 3. Pendências prioritárias

### S1. Módulo de IA generativa

**Atende.** As quatro perguntas (P5.1 a P5.4) estão no aplicativo com a redação do guia, letra por letra, no eixo E, com subíndice de 0 a 12 fora do índice. Os critérios citados no parecer (CDC, art. 6º, III, e art. 51, I e IV; LGPD, art. 6º) estão nos parâmetros legais dessas perguntas. O quadro comparativo do Anexo I é a tela Comparação. A tela Skill liga cada achado a um passo, uma regra e uma referência.

### S2. Rodada 4 e deveres do Tema 987

**Ajustado, com duas divergências.** As duas perguntas do parecer entraram com a redação exata, como dimensões 15 e 16, com nota de 0 a 3 e subíndice próprio de 0 a 6. O índice continua sendo calculado sobre as mesmas 10 dimensões.

- **Divergência de nome:** no guia, a Rodada 4 é "Deveres do Tema 987". No aplicativo, as perguntas P4.1 e P4.2 continuam sendo de tecnologia e linguagem, e as novas ficaram em um eixo à parte, "F · Deveres do Tema 987 (Rodada 4 do guia, fora do índice)", com os números P4.3 e P4.4. A numeração e o nome do eixo foram escolhidos aqui e precisam ser conferidos com o guia.
- **Sobreposição:** a pergunta P4.4 (canais, transparência e representante no Brasil) retoma temas de P1.3 e de P2.3, que já entram no índice. O mesmo assunto recebe duas notas, mas só uma conta para o índice. Cada pergunta nova traz essa explicação na tela.

### S3. Entrega da v1.0

| Recomendação | No aplicativo |
|---|---|
| Criar `references/` e `assets/` | Não se aplica. |
| Testar sobre ao menos dois Termos de Serviço e registrar resultados e falhas | **Feito.** Mercado Livre e OpenAI, em produção. Resultados e cinco falhas em `TESTES-EM-TERMOS-REAIS.md`. Uma delas foi corrigida. |
| Manual com público-alvo, instalação, passo a passo, exemplos, limites, declaração de uso responsável de IA e licença | **Ajustado em parte.** O README ganhou público-alvo, passo a passo de uso e uma seção sobre o uso de IA. Instalação, exemplos e limites já existiam. Continuam pendentes a **licença** e a **declaração de uso responsável de IA do trabalho**, que são decisões do grupo. |

## 4. Ajustes recomendados

| Ponto do parecer | No aplicativo |
|---|---|
| "literárias" em vez de "literais"; "diligênte" | Atende: os dois erros não aparecem nas telas nem nos dados. |
| Régua de notas com uma só redação | **Ajustado.** O próprio aplicativo tinha duas variações. Agora a redação está em um lugar só e é usada nas telas, nas instruções da IA e na metodologia do parecer: 0 = claro e favorável ao consumidor; 1 = pequenas lacunas; 2 = vago, genérico ou desfavorável; 3 = omisso em ponto essencial ou cláusula fortemente desfavorável. A régua aparece no diagnóstico, de onde pode ser copiada para a skill (a tela Skill foi retirada em 28/11/2026). |
| Modo D e gabarito com o eixo E | Não se aplica ao modo D. O exemplo fictício já inclui o eixo E. |
| Publicidade: arts. 36 e 38, guia do CONAR, conteúdo gerado por IA ou influenciador virtual | **Ajustado.** Os arts. 30, 36, 37 e 38 já estavam no checklist. Entraram dois pontos: aviso em destaque conforme a orientação do CONAR, e conteúdo gerado por IA ou influenciador virtual. As referências ao CONAR estão marcadas "conferir". |
| Dados: art. 43 do CDC e destaque para o art. 6º, IX, da LGPD | Atende em parte. A tela Dados foi retirada em 28/11/2026. Os dois dispositivos continuam citados na triagem, no tipo de problema "Decisão automatizada ou dados". |
| Ativos virtuais: Lei 14.478/2022, Resoluções BCB 519 a 521/2025, prova em blockchain | Atende em parte. A tela Ativos digitais foi retirada em 28/11/2026, e com ela o registro do Anexo II e o quadro sobre a prova em blockchain. A lei e as resoluções continuam citadas na triagem, no tipo de problema "Ativos digitais (cripto)". |
| Oficina de IA generativa: registro de ferramenta, data e prompt, PDF dos Termos, NotebookLM | **Ajustado.** O registro já existia. A tela ganhou os passos da oficina, com o PDF dos Termos e o uso do NotebookLM. Os passos foram redigidos a partir do parecer, sem o guia do Módulo 2. |

Dois ajustes de rigor feitos nesta conferência, além dos pedidos pelo parecer:

- **Conferência de trechos.** No teste com os termos da OpenAI, 6 trechos corretos apareciam como NÃO CONFERIDO por diferenças de pontuação e caracteres invisíveis. A conferência passou a comparar a sequência de palavras.
- **Validação humana depois de minuta da IA.** Se a IA redigia um texto novo de parecer sobre um texto já validado, a marca de validação humana continuava ligada. Agora toda minuta da IA zera a validação.

## 5. Onde o aplicativo vai de encontro ao parecer

1. **A IA redige a análise jurídica do parecer.** O parecer manda manter o princípio "a IA não é a jurista". O aplicativo tem um botão que pede à IA a redação do diagnóstico, da análise crítica à luz do CDC e da conclusão. As travas existentes: a IA só recebe as respostas salvas, só cita os dispositivos de cada dimensão, usa linguagem cautelosa, o texto é apresentado como minuta, a metodologia declara a origem e a validação humana fica em branco. Ainda assim, quem escreve o primeiro texto da análise jurídica é a IA. O grupo precisa decidir se mantém o botão, se o restringe ao diagnóstico descritivo ou se o retira.
2. **A nota sugerida pela IA varia.** O parecer pede uma régua única "para os diagnósticos serem comparáveis". No teste, o mesmo documento teve índice de 70% e de 77% em duas rodadas. O índice só é comparável depois de o grupo revisar as notas.
3. **A Rodada 4 tem outro nome e outra numeração** (seção 3, S2).
4. **A pergunta P4.4 repete temas da régua base** (seção 3, S2).
5. **O módulo de IA generativa é pedido para qualquer documento**, inclusive de quem não é provedor de IA. O parecer e o guia tratam o módulo como auditoria de provedores de IA generativa.

## 6. O que continua pendente, e de quem

| Pendência | De quem |
|---|---|
| Na skill: precedentes do STJ, grafia, perguntas P5.1 a P5.4 e deveres do Tema 987, `references/`, `assets/`, modo D e gabarito, adotar a mesma régua | Grupo, no arquivo da skill |
| Conferir com os guias: numeração P4.3 e P4.4, nome do eixo F, passos da oficina, orientação do CONAR, marco de 05/08/2025 | Grupo |
| Decidir sobre a redação da análise jurídica pela IA | Grupo e professor |
| Licença e declaração de uso responsável de IA | Grupo |
| Tornar o módulo de IA generativa opcional por caso; avisar que a nota da IA pode variar | Desenvolvimento, se o grupo aprovar |
