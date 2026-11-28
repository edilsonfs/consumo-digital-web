# Testes do protocolo em Termos de Serviço reais

O parecer de 27/11/2026 sobre a skill pede testar "sobre ao menos dois Termos de Serviço diferentes e registrar resultados e falhas" (item S3). Este é o registro do mesmo teste feito no aplicativo, em produção (consumo.lexcode.tech), em 28/11/2026.

**Como foi feito:** para cada documento, um caso de teste foi criado, o link original foi enviado à busca na Wayback Machine, as 16 perguntas foram respondidas pela IA (DeepSeek; a API identificou o modelo como `deepseek-flash`) e o caso foi apagado ao final. Foram duas rodadas, antes e depois de uma correção na conferência dos trechos. Ninguém revisou as respostas: os números abaixo são sugestões da IA, não o diagnóstico de um grupo.

## Resultados da rodada final

| | Mercado Livre | OpenAI (termos fora dos EUA) |
|---|---|---|
| Link original | mercadolivre.com.br/ajuda/termos-e-condicoes-gerais-de-uso_1409 | openai.com/policies/row-terms-of-use/ |
| Cópia arquivada | 10/03/2026 | 26/11/2026 |
| Texto extraído | 16.915 caracteres | 22.426 caracteres |
| Tempo das 16 perguntas | 34 s | 37 s |
| Índice de opacidade | 77% (23 de 30) | 80% (24 de 30) |
| Módulo de IA generativa | 10 de 12 | 8 de 12 |
| Deveres do Tema 987 | 5 de 6 | 6 de 6 |
| Trechos conferidos | 12 | 15 |
| Trechos não conferidos | 0 | 0 |
| Sem trecho a conferir | 4 (três "omisso" e a descritiva) | 1 (a descritiva) |
| Erros de execução | nenhum | nenhum |

Notas por pergunta, na rodada final:

| Pergunta | Mercado Livre | OpenAI |
|---|---|---|
| P1.3 Identificação do fornecedor | 2 | 3 |
| P1.1 e P1.2 Natureza da relação | 2 | 2 |
| P1.4 Remuneração e dados | 3 | 2 |
| P2.1 e P2.2 Limitação de responsabilidade | 2 | 3 |
| P2.3 Moderação e canais | 3 | 2 |
| P3.1 Alteração unilateral | 2 | 2 |
| P3.2 Foro e arbitragem | 1 | 3 |
| P3.3 Cancelamento, reembolso e arrependimento | 3 | 2 |
| P4.1 IA e decisões automatizadas | 3 | 3 |
| P4.2 Linguagem e destaque | 2 | 2 |
| P5.1 Titularidade do conteúdo gerado | 3 | 1 |
| P5.2 Uso comercial | 2 | 2 |
| P5.3 Uso pelo provedor e recusa | 3 | 2 |
| P5.4 Responsabilidade por erros | 2 | 3 |
| P4.3 Notificação de conteúdo ilícito e análise | 3 | 3 |
| P4.4 Canais, transparência e representante | 2 | 3 |

## Falhas encontradas

### 1. Trechos corretos apareciam como NÃO CONFERIDO (corrigida)

Na primeira rodada, 6 das 16 respostas sobre os termos da OpenAI ficaram como NÃO CONFERIDO (P1.4, P2.3, P3.3, P4.1, P5.2 e P5.3). Nenhuma era invenção da IA. A página traz caracteres invisíveis junto aos links, espaço antes de ponto final e títulos de seção sem pontuação; a IA transcreveu as palavras certas, sem esses detalhes, e a conferência exigia igualdade também neles.

**Correção:** a conferência passou a comparar a sequência de palavras, na mesma ordem, ignorando pontuação, espaços e caracteres invisíveis (`conferirTrecho` em `assets/dominio.js`). Trocar, acrescentar ou tirar uma palavra continua fazendo o trecho deixar de conferir, e há testes para os dois lados. Na segunda rodada, os 6 trechos conferiram; no Mercado Livre nada mudou.

### 2. A nota sugerida pela IA muda de uma rodada para outra (aberta)

O mesmo documento do Mercado Livre, com as mesmas perguntas, teve índice de 70% na primeira rodada e de 77% na segunda: a IA deu nota 1 e depois 2 em P1.3, e 2 e depois 3 em P1.4.

**Consequência:** o índice calculado só com sugestões da IA não é comparável entre documentos, que é a finalidade da régua. Ele passa a valer quando o grupo revisa cada nota. O aplicativo já trata a nota da IA como sugestão e exige a validação humana, mas não avisa que a sugestão pode variar.

### 3. O módulo de IA generativa é aplicado a qualquer documento (aberta)

As perguntas P5.1 a P5.4 foram feitas também ao Mercado Livre, que não é provedor de IA generativa. A IA respondeu com cláusulas sobre propriedade intelectual da plataforma e "informação comercial", e deu notas altas (10 de 12). O subíndice do módulo não significa nada nesse caso.

**Sugestão:** marcar no caso se o documento é de um provedor de IA generativa e só então pedir as quatro perguntas do módulo. Hoje elas são exigidas para a análise constar como completa.

### 4. O texto da cópia arquivada traz ruído da página (aberta)

O texto extraído começa com o aviso de cookies (Mercado Livre) ou com o menu de navegação (OpenAI). Isso não atrapalhou as respostas, mas ocupa espaço e pode confundir em documentos curtos. No Mercado Livre, a cópia traz ainda um trecho em espanhol, que a IA transcreveu como estava.

### 5. Limites que os testes não cobrem

- Páginas montadas por JavaScript chegam da Wayback Machine com pouco texto. As duas páginas testadas não são assim.
- Documentos acima de 120 mil caracteres são lidos só no início. Os dois têm menos de 23 mil.
- As respostas não foram comparadas com a leitura de uma pessoa. O teste mostra que o protocolo roda e que os trechos existem no documento, não que as notas estão certas.

## Para repetir

1. Abrir um caso na triagem, informar o link original e usar "Buscar a cópia arquivada".
2. Usar "Analisar a opacidade dos termos com IA".
3. Conferir no diagnóstico as notas, os trechos e os avisos de NÃO CONFERIDO, e exportar a ficha em CSV.
