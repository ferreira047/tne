# Report Backlog TNE

Painel para acompanhar o backlog diário de chamados de **Planta Interna – Manutenção Corretiva** da TNE. Você importa a planilha do dia e o painel mostra encerramentos, cancelamentos e pendenciamentos por bucket, grupo, estado e prioridade.

O projeto também tem a **Análise Diária de Técnicos** (`index.html`), que monta a situação de cada técnico da TNE1 e TNE2 a partir da extração do TOA. As páginas usam a mesma planilha: o que é importado numa já abre na outra. No cabeçalho, os botões **Análise de técnicos**, **Report Backlog**, **Chamados repetidos** e **Report Genesis** ficam lado a lado para escolher a tela; a que está aberta fica destacada.

Tudo roda no navegador: a planilha não é enviada a nenhum servidor.

## Como usar

1. Abra o arquivo `backlog.html` no navegador (duplo clique já basta, não precisa de servidor).
2. Entre com seu usuário e senha na tela de login (veja **Login** abaixo).
3. Clique em **Escolher arquivo** ou arraste a planilha (`.xlsx`, `.xls` ou `.csv`) para a área indicada.
4. Se o arquivo tiver mais de uma aba, escolha a aba em **Aba para análise** (a aba `Page 1` da extração do TOA vem selecionada).
5. Use os cards **Encerradas** e **Pendenciamentos** para alternar o status analisado nos gráficos e tabelas.

O **Aging das TSKs em backlog** fica numa página própria, o **Report de fila** (`fila.html`, botão "Report de fila" no menu de páginas), que usa as mesmas planilhas ONLINE e NÃO AGENDADAS (já anexadas no Report Backlog, vêm junto na mesma aba do navegador). Ele mostra o tempo desde a Criação do NTT (coluna AS) até agora, nas mesmas faixas do Report Genesis (<1d, 1d a 3d, 3d a 5d, 5d a 10d, >10d), por estado do CM, com filtro Todas / Fila técnica / Centralizado. Embaixo, a lista de todo o backlog (com o NE ID, pela coluna NE ID ou, se vazia, END_ID, e a prioridade P1 a P5 da coluna GI), da mais antiga para a mais recente; o botão **Acima de 1 dia**, ao lado de Exportar aging, deixa só as TSKs paradas há mais de 1 dia. Os botões de prioridade (P1 a P5 e Sem prior.), ao lado, filtram o quadro todo (contagem, tabela, lista e exportação); dá para ligar mais de um, e com nenhum ligado valem todas. A lista também é filtrável por estado (no seletor ou clicando no estado do quadro; Ctrl/Cmd + clique junta mais de um estado, e clicar de novo no estado volta a mostrar todos); A lista tem a coluna Tipo de falha (coluna "Tipo da Falha"; "Sistema Irradiante" aparece como **VSWR**) e o Ordenar tem a opção **Por tipo de falha** (tipos mais frequentes primeiro). O botão **Falhas** mostra na tela, abaixo do quadro, a mesma contagem por tipo de falha (com os filtros da lista e Total Geral). Clicar numa falha mostra só as TSKs dela na lista (clicar de novo volta a todas); Ctrl/Cmd + clique junta mais de uma falha, e as exportações levam só as falhas escolhidas. Nele, **Exportar falhas** baixa `falhas-backlog-....xlsx` com a aba "Falhas" (a dinâmica) e a aba "TSKs" (as TSKs da lista, agrupadas pelo tipo de falha), e **Copiar parcial** copia o quadro Falhas (todas as linhas) como imagem (tema claro; baixa em PNG se o navegador não deixar copiar). **Exportar aging** baixa o quadro, a aba "Falhas" (contagem por tipo de falha, maior primeiro, com Total Geral) e a lista exibida em Excel.

O botão **Por ANF** (ao lado de Sem 2G, no Report de fila e no B2B) troca as linhas do quadro de estado para ANF. A ANF sai do polo do CM (coluna AK), pelo mapa do documento Fila_Tecnicos_TNE: BA SDR01 71; EUS01/ITB01/TAF01 73; JUO01 74; FSA01/PAF01/SEB01/SNJ01 75; BES01/GNB01/VCA01 77; SE AJU01 79; PE PREV/RCE01 (todas as variações)/CRU01/PLS01 81; AL MCO01/AIR01 82; PB POS01/JPA01/CGE01 83; RN ACU01/MRO01/NTL01 84; CE CTS01/FLA01 85; PE ACV01/PTA01/SGI01 87; CE IAU01/JNE01/QXA01/SOL01 88. Fora do documento, pelo DDD: BA JEE01 73, PI TSA01 86, PI FLO01 89; em SE, AL, PB e RN qualquer outro polo fica na ANF única do estado; CM com "ANFnn" no nome usa esse número. CM sem mapa fica em "Sem ANF"; CM vazio ou de outra regional, em Outros. Com Por ANF, a lista, o filtro, a exportação (aba "Aging por ANF") e o Copiar report seguem as ANFs; as planilhas de TSKs têm a coluna ANF.

A página **Executor** (`executor.html`, botão "Executor" ao lado de Análise de técnicos) mostra quem encerrou as TSKs: as concluídas e canceladas de Planta Interna - Manutenção Corretiva (as mesmas linhas do report de encerradas) contadas pelo Usuário Executor (coluna FX; o nome e a matrícula saem de "TLP-T3749379-NOME(T3749379)"). Clicar num executor filtra a lista de TSKs (Ctrl/Cmd + clique junta mais de um), os botões Todas / Concluídas / Canceladas filtram o status e **Exportar executores** baixa a contagem e a lista em Excel. Só os logins de `AUTH_PAGE_USERS` em `app/auth.js` veem o botão e abrem a página (os outros voltam para a página inicial).

A página **B2B** (`b2b.html`, botão "B2B" no menu, abaixo de Report de fila) é o mesmo Report de fila, só com os chamados B2B em fila: aqueles com o Grupo criador (coluna DJ) **ISOC SERVICOS FIXO PREMIUM CLASS** (nome exato, sem diferenciar acento e caixa; os outros grupos ISOC, como Monitoração Acesso, não entram). Tem o mesmo aging por estado, Falhas, lista, filtros, exportações (`aging-b2b-....xlsx`, `falhas-b2b-....xlsx`) e cópia como imagem. As planilhas exportadas (aqui e no Report de fila) trazem também a coluna "Grupo criador".

É preciso estar conectado à internet, porque o Tailwind CSS e a biblioteca SheetJS (leitura e geração de Excel) são carregados por CDN.

## Login

As páginas exigem login (`login.html`). Os usuários `adminTne`, `adminTmg` e `admin047` entram em todas as páginas, assim como os admins com senha própria (`ADMINS_EXTRA`: `brunoserpa1@tlp.com` e `ralph1@tlp.com`). O perfil Genesis entra só no Report Genesis (veja abaixo); a senha é combinada com a equipe e não fica escrita no projeto. O login vale para a aba do navegador; o botão de saída fica ao lado do botão de tema.

O login também protege o cadastro dos técnicos: ele é publicado só criptografado (`app/cadastro.enc.js`, AES-256-GCM) e cada usuário abre a chave com a própria senha, no navegador. O cadastro sem criptografia fica em `privado/cadastro.js`, que **não pode ser publicado** (está no `.gitignore`).

Para mudar o cadastro, os usuários (lista `USUARIOS`) ou a senha, edite `privado/cadastro.js` ou o script e gere de novo:

```
pip install cryptography
python ferramentas/criptografar_cadastro.py
```

O script pede a senha no terminal e regrava `app/cadastro.enc.js`.

### Admins com senha própria

Os usuários da lista `ADMINS_EXTRA` têm o mesmo acesso dos admins, mas outra senha. Para gravar ou trocar só esses usuários (pede a senha atual dos admins, para abrir a chave do cadastro, e depois a senha deles):

```
python ferramentas/criptografar_cadastro.py --admins-extra
```

### Perfil Genesis

Os usuários da lista `USUARIOS_GENESIS` (hoje nenhum) entram só no Report Genesis. Ao abrir outra página, eles voltam para `genesis.html`, e os links para as outras páginas somem. Eles têm senha própria e não recebem a chave do cadastro dos técnicos. A senha abre apenas uma marca de verificação que leva o perfil como dado autenticado, então trocar o perfil no arquivo faz o login falhar. As páginas que cada perfil abre ficam em `AUTH_PROFILES`, em `app/auth.js`.

Para criar ou trocar a senha só dos usuários Genesis, sem mexer no cadastro nem nos admins (não precisa de `privado/cadastro.js`):

```
python ferramentas/criptografar_cadastro.py --genesis
```

Sem `--genesis`, o script pede as duas senhas (admins e Genesis) e regrava tudo.

## Publicação (Cloudflare Pages + Access)

O repositório no GitHub é **privado**, e o site é publicado pelo Cloudflare Pages. O Cloudflare Access fica na frente: só os e-mails liberados na política de acesso recebem um código por e-mail e conseguem baixar as páginas. Quem não está na lista não acessa nenhum arquivo.

- Cloudflare Pages, projeto ligado ao repositório `tne` (branch `main`): sem build command (ou `exit 0`) e saída na raiz (`/`). Cada push na `main` publica sozinho.
- Cloudflare Zero Trust → Access → Applications: aplicação *self-hosted* para o domínio `.pages.dev` do projeto e para `*.<projeto>.pages.dev` (as prévias), com uma política *Allow* que inclui os e-mails autorizados.
- O login do próprio site (admins e perfil Genesis) continua valendo depois do Access.

Para liberar ou tirar alguém, mude a lista de e-mails na política do Access. Para o perfil Genesis, mude também `USUARIOS_GENESIS` (veja **Login**).

## O que o painel mostra

- **Resumo**: total de TSKs do tipo analisado, encerradas, canceladas e pendenciamentos.
- **Encerradas por bucket**: tabela com a quantidade por bucket e grupo. O botão **Filtrar fila técnica** mostra só os técnicos, com opções de ordenação (mais encerradas, menos encerradas ou por CM/região) e o detalhamento por CM. Com o filtro ativo, o gráfico de volume também mostra só a fila técnica.
- **Por estado**: encerradas, canceladas e pendenciamentos agrupados pelo estado do CM, com filtro para Todas, Fila técnica ou Centralizado.
- **Contagem por status**: iniciada, cancelada, concluída, não iniciado e pendente.
- **Gráficos de rosca**: Centralizado x Fila de técnicos, TNE 1 x Centralizado, TNE 2 x Centralizado e TNE 1 x TNE 2.
- **Por prioridade**: P1 a P5.
- **Volume por bucket**: barras com a participação de cada bucket no total (azul para Centralizado, verde para técnicos).

## Ações

- **Copiar parcial**: copia para a área de transferência o texto da parcial de backlog, pronto para colar no chat. Preencha antes os campos **Entrantes** e **Backlog**: eles entram no texto e no cálculo de tickets analisados. A última linha, **SITES FORA COM FLAG 1**, é consultada no Genesis na hora do clique (veja abaixo); se o Genesis não responder, a linha fica fora do parcial e o painel avisa.
- **Copiar gráfico**: copia a imagem do gráfico **Encerradas por grupo** (no tema, claro ou escuro, em que a página está) para colar no report junto com o parcial. Onde o navegador não permite copiar imagem, ela é baixada em PNG.
- **Exportar técnicos por região**: gera um Excel `tecnicos-por-regiao-TNE-AAAA-MM-DD.xlsx` com uma aba geral ("Tec por região") e uma aba por estado, listando CM, técnico e TSKs encerradas.
- **Limpar**: descarta a planilha carregada.

## NE ID fora (Genesis)

O número de NE IDs fora vem do Painel Online da TNE no Genesis (`painel_online_peso.php?regional=TNE`): NE IDs (coluna Site) distintos com **Flag 1**, o mesmo número que o Genesis mostra com o filtro "Flag 1" marcado. O Genesis não deixa outras páginas lerem os dados dele, então quem consulta é o **TrocaIP.exe** (projeto TrocaIP), o mesmo programa da troca de IP:

1. Conecte na VPN.
2. Abra o `TrocaIP.exe` (ícone TLP perto do relógio). Ele responde em `http://127.0.0.1:8765/genesis/ne-fora`.
3. Abra o `backlog.html` (pelo site ou com duplo clique) e use **Copiar parcial**.
4. No site publicado, o navegador pede na primeira vez para o site acessar **dispositivos na rede local**: clique em **Permitir**. Sem essa permissão a linha fica fora do parcial. Se tiver bloqueado, libere no ícone à esquerda do endereço → **Permissões do site** e recarregue a página.

O endereço do Genesis e a porta ficam no topo de `genesis_ne_fora.py`, no projeto TrocaIP. Se mudar a porta, ajuste também `GENESIS_NE_DOWN_URL` em `app/main.js`.

## Análise Diária de Técnicos (`index.html`)

- **Extração do TOA (Page 1)**: com as colunas `Provedor`, `Tipo da Atividade` e `Estado`, a contagem por técnico (`TLP-T…-NOME`) é montada como na tabela dinâmica. CMs, `COMMAND_CENTER` etc. ficam de fora.
- **Cadastro de técnicos**: CM, responsável, horário, região (TNE1/TNE2) e gerente (ERIC/ROBSON) vêm do cadastro padrão (aberto no login), pelo código do técnico. Técnicos fora do cadastro não entram na análise e aparecem no aviso após a importação. **Atualizar cadastro** aceita uma planilha com `Nome do recurso`, `Tempo de trabalho`, `Unidade organizacional`, `Coordenador`, `Regional` e `Gerente`; ela fica salva no navegador e tem prioridade. **Restaurar padrão** descarta o cadastro enviado.
- **Tipo de técnico**: corretiva ou preventiva, pelas TSKs em fila (Iniciado, Não iniciado, Pendente). Na visão de um tipo, a coluna Concluída soma as concluídas de qualquer tipo: quem concluiu uma preventiva e tem corretiva em fila conta como com conclusão. Do mesmo jeito, quem tem uma preventiva (ATSK) iniciada ou pendente não entra em **Não iniciaram**.
- **Situações**: com conclusão (concluída > 0), sem conclusão + com pendência e sem conclusão + sem pendência (crítico); cards **Não iniciaram** e **Com atividade iniciada** (pelo menos uma atividade com status Iniciado, de qualquer tipo; também no filtro Situação e na tabela de técnicos). Com a extração do TOA, a visão **Com atividade iniciada** vira uma lista enxuta (Técnico, TSK/ATSK iniciada, NE ID, Região, CM, Responsável): a TSK vem do Número de Ordem e o NE ID da coluna NE ID (ou do END_ID quando o NE ID vem vazio, comum em preventivas e atividades conjuntas); passar o mouse na TSK mostra tipo, cidade/UF e ETA. A busca por técnico também acha pelo número da TSK, e o Exportar planilha leva as colunas TSK iniciada e NE ID.
- **Filtros** por gerente, responsável, região, CM, situação e técnico; resumos por região, gerente e responsável.
- **Exportações**: planilha de técnicos, relatório por gerente (`relatorio-gerente-TNE-AAAA-MM-DD.xlsx`: técnicos sem conclusão + sem pendência numa aba geral e numa aba por estado do CM), por responsável (`tecnicos-por-responsavel-TNE-AAAA-MM-DD.xlsx`: aba geral e uma aba por estado do CM), **Exportar** do Resumo por região (`tecnicos-por-regiao-TNE-AAAA-MM-DD.xlsx`, no mesmo formato do backlog: aba "Tec por região" e uma aba por estado do CM, com CM, nome do técnico e TSKs encerradas), técnicos por região (aba geral com região e estado, uma aba por TNE1/TNE2 e uma aba por estado do CM) e **Exportar report** (imagem da tabela, dividida em partes acima de 30 técnicos).
- Também aceita uma aba já consolidada (`Planilha2`) com as colunas Técnicos, Concluída e Pendente.

## Chamados Repetidos (`repetidos.html`)

Aberta pelo botão **Chamados repetidos** no cabeçalho. Tem dois campos de upload, **ONLINE** e **NÃO AGENDADAS** (extrações do TOA, com as mesmas colunas do backlog); dá para anexar só um deles. Há uma trava pela coluna **Data** (T): a ONLINE tem data nas atividades e a NÃO AGENDADAS vem com "-"; um arquivo anexado no campo errado é recusado com aviso e não fica guardado.

- O campo **ONLINE** usa a mesma planilha compartilhada das outras páginas (`app/shared-file.js`): o que foi importado no backlog ou na análise de técnicos já abre ali, e o que é importado ali abre nas outras. A **NÃO AGENDADAS** não vai para as outras páginas, mas também fica guardada na sessão da aba: as duas continuam carregadas ao apertar F5, até usar **Limpar** ou fechar a aba.
- Só entram as linhas de `Planta Interna - Manutenção Corretiva` (coluna D) com `Repetido` na coluna **Critério** (GD).
- Card **Total de TSKs repetidas** ao lado do resumo por estado: TSKs que passam pelos filtros da tabela (estado, status e planilha), cada uma contada uma vez. A quantidade de cada planilha aparece no aviso abaixo dos campos de upload.
- Cada TSK conta uma vez por planilha, mesmo com várias atividades. As TSKs em `Não iniciado` (coluna E) em qualquer atividade de qualquer planilha vêm primeiro na tabela.
- **Resumo por estado**: TSKs por estado do CM, seguindo os filtros da tabela (estado, status e planilha). Em **Todos os status**, mostra também as colunas Cancelada, Concluída, Não iniciado e Pendente; outros status entram só no Total. O estado vem do CM (coluna AK; sem CM reconhecido, pela UF). Os 8 estados da TNE aparecem sempre; **Outros** só quando há TSK.
- A tabela mostra TSK, provedor, status, NE ID, CM (com botão **A–Z** para ordenar pelo CM; vale também para o Excel), UF e prioridade (GI), com filtro por estado (mesma regra do resumo por estado), por status (coluna E; abre em **Não iniciado**), por planilha e **Exportar Excel** (`chamados-repetidos-TNE-AAAA-MM-DD.xlsx`, com o filtro atual e a coluna Planilha, que não aparece na tela; no formato do backlog: aba **Visão geral** com o estado e uma aba por estado).
- Colunas, tipo e valor do critério ficam nas constantes `COLUMNS`, `TARGET_TYPE` e `REPEATED_CRITERION` no início de `app/repetidos.js`.

## Report Genesis (`genesis.html`)

Aberta pelo botão **Report Genesis** no cabeçalho. Substitui a planilha `Gera-Reports_online.xlsm`: em vez de colar a extração na aba `DADOS Genesis`, preencher o RESPONSAVEL e atualizar as tabelas dinâmicas, basta arrastar o `painel_online.csv` baixado do Painel Online TNE do Genesis (também aceita `.xlsx`, `.xlsm` e `.xls`). O CSV separado por `;` e o horário sem ano (`18/11 12:24`, ano atual) são lidos direto.

- O cabeçalho é localizado pela célula `horario` (pode estar em qualquer uma das primeiras linhas) e as colunas são lidas pelo nome: `horario`, `site`, `tecnologia`, `uf`, `anf`, `causa`, `eve_crq`, `eve_crq_link`, `status` e `regional`. Se faltar alguma, a página avisa quais. Linhas sem `horario` são ignoradas.
- Campos calculados (antes eram as fórmulas AL:AN): **dias** desde o `horario` até agora, **aging** (`<1d`, `Entre 1d e 3d`, `Entre 3d e 5d`, `Entre 5d e 10d`, `>10d`), **tecnologia do filtro** (1º caractere + "G") e **região** pela UF.
- **Responsável**: se o arquivo tiver a coluna `RESPONSAVEL`, ela é usada. No `painel_online.csv` baixado do Genesis (sem essa coluna), linha com `detalhe_tooltip` (coluna W) vazio fica como EM ANALISE; nas demais, vem da etiqueta que a equipe escreve no início do `detalhe` (`*TLP*`, `*REGIONAL*`, `*PROVEDOR*`, `*IMPLANTAÇÃO*` ou `*IMP*`; constante `DETAIL_TAGS`); sem etiqueta, da causa (causa vazia → EM ANALISE; demais regras em `RESPONSIBLE_RULES`). Entram no report EM ANALISE, IMPLANTAÇÃO, PROVEDOR, REGIONAL e TLP (na planilha antiga a TLP ficava fora); linhas sem responsável ficam fora. Na tabela de detalhes o responsável de cada linha pode ser trocado; a escolha fica na sessão da aba (chave `eve_crq` + `site`) e os resumos se recalculam na hora. O aviso **linhas sem responsável** tem um botão que mostra só essas linhas.
- Tabelas (só 3G, 4G e 5G; contagem de sites): Responsável × Aging da TNE geral, TNE 1 e TNE 2, ANF × Aging (mesmos sites, por ANF), ANF × Responsável (uma linha por ANF e uma coluna por responsável; botão **Copiar ANF × Responsável** e aba "ANF x Responsável" no Excel), Provedores por causa × Aging e a lista de pendências de provedor (ANF, EVE/CRQ com link, site e aging). Filtros por região, UF e tecnologia valem para todas.
- Ações: **Copiar report** (texto para o chat, no estilo do Copiar parcial), **Copiar imagem** (tabelas Responsável × Aging; baixa em PNG se o navegador não deixar copiar), **Copiar parcial TNE 1 e TNE 2** (botão acima das tabelas regionais: copia só Responsável × Aging de TNE 1 e TNE 2 numa imagem), **Copiar parcial ANF** (botão na tabela ANF × Aging: copia só essa tabela como imagem), **Exportar Excel** (`report-genesis-TNE-AAAA-MM-DD.xlsx`, uma aba por tabela e a aba "Dados" com as colunas calculadas) e **Limpar** (pede confirmação e descarta o arquivo e as classificações; sem limite de linhas).
- A extração fica guardada só para esta página (`reportFilaTecTNE.genesis`), volta após o F5 e não é compartilhada com as outras telas, que usam a extração do TOA.

## Tema claro e escuro

As páginas abrem no tema claro. O botão de lua/sol no cabeçalho alterna para o escuro, e a escolha fica salva no navegador e vale para as duas páginas (`app/theme.css` e `app/theme.js`).

## Regras da análise

- Só entram as linhas cujo tipo de atividade é `Planta Interna - Manutenção Corretiva`.
- TSKs (coluna B) concluídas mais de 2 vezes (`MAX_COMPLETIONS_PER_TSK`) ficam fora do report de encerradas, com aviso listando as TSKs retiradas.
- Comparações de tipo e status ignoram acentos, maiúsculas/minúsculas e espaços extras.
- Buckets que começam com `TLP-T<número>` contam como **Fila de técnicos**; os demais, como **Centralizado** (Command Center).
- O estado de cada técnico é definido pelo CM (coluna AK), com base nas listas de CMs por estado em `app/main.js`.
- **TNE 1**: Alagoas, Bahia, Piauí e Sergipe. **TNE 2**: Ceará, Paraíba, Pernambuco e Rio Grande do Norte.
- O tipo do relatório (FMT, TMG, TNE ou TRJ), usado no texto da parcial, é detectado pelo nome do arquivo ou, se não houver, pelo conteúdo da planilha.

## Colunas esperadas na planilha

| Coluna | Conteúdo |
| --- | --- |
| A | Bucket |
| B | TSK |
| D | Tipo da atividade |
| E | Status |
| AK | CM |
| GI | Prioridade |

Se o layout da planilha mudar, ajuste as constantes no início de `app/main.js` (`COLUMN_BUCKET`, `COLUMN_TYPE`, `COLUMN_STATUS`, `COLUMN_CM`, `COLUMN_PRIORITY` e `TARGET_TYPE`). As listas de CMs de cada estado (`ALAGOAS_TECHNICIAN_CMS`, `BAHIA_TECHNICIAN_CMS` etc.) também ficam ali.

## Estrutura

```
login.html           Tela de login
backlog.html         Report Backlog TNE
executor.html        Executores TNE (quem encerrou as TSKs; só para os logins de AUTH_PAGE_USERS)
fila.html            Report de fila TNE (aging do backlog, falhas e lista de TSKs; usa o app/main.js)
b2b.html             Report B2B TNE (Report de fila só com Grupo criador ISOC SERVICOS FIXO PREMIUM CLASS)
repetidos.html       Chamados Repetidos TNE (planilhas ONLINE e NÃO AGENDADAS)
genesis.html         Report Genesis TNE (Painel Online do Genesis por responsável e aging)
index.html           Análise Diária de Técnicos TNE
app/auth.js          Login, sessão e abertura do cadastro criptografado
app/cadastro.enc.js  Cadastro padrão dos técnicos TNE1/TNE2, criptografado (gerado pelo script)
app/main.js          Backlog: leitura da planilha, cálculos, gráficos, cópia da parcial e exportação
app/repetidos.js     Chamados repetidos: leitura das duas planilhas, filtro pela coluna Critério e exportação
app/genesis.js       Report Genesis: leitura da extração, aging, responsável, tabelas, cópia do report e exportação
app/app.js           Análise de técnicos: extração do TOA, situações, filtros e exportações
app/theme.css        Tokens de cor dos temas claro e escuro (compartilhados)
app/theme.js         Alternância e preferência de tema (compartilhada)
app/shared-file.js   Compartilha a planilha importada entre as páginas na sessão do navegador
ferramentas/criptografar_cadastro.py  Gera o app/cadastro.enc.js
privado/cadastro.js  Cadastro sem criptografia (NÃO publicar)
```
