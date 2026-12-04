# Portal do Aluno (SiteCaio6)

## Lista de Alunos e Hall da Fama
- Os dados vêm da planilha "Site Tang Lang Dao - Alunos e Hall da Fama" (Drive do dono do site).
- Ordem de leitura em `assets/portal.js`:
  1. o app da web do Apps Script (variável `APPS_SCRIPT`), que entrega as abas sem as colunas Login e Senha;
  2. a leitura pública da planilha (gviz), que só funciona enquanto ela estiver compartilhada como leitura;
  3. os dados salvos em `assets/dados-alunos.js` e `assets/dados-hall.js`.
- Aba Alunos: Nome, Grau Kung Fu, Grau Tai Chi, Situação, Discípulo? (Sim/Não), Login, Senha.
- Lista de Alunos: busca, filtros de situação e modalidade, ordem por nome ou por graduação
  (crescente = do 10º grau ao 1º; decrescente = do 1º ao 10º) e estrela dourada para os discípulos.
- Hall da Fama: filtros de atleta, liga e medalha (Ouro, Prata, Bronze, Demais colocações).
  Ligas: CBAMC, CBKW, CIKOBAM, FPKF, LBKF, LNKF.

## Acesso às aulas
Páginas: `aulas.html` (login), `aulas-modalidade.html` (Kung Fu ou Tai Chi), `aulas-grade.html` (grades).

- Login e senha ficam nas colunas Login e Senha da aba Alunos, preenchidas por quem edita a planilha.
- Quem confere o login é o Apps Script (`apps-script/Codigo.gs`), dentro da planilha. O navegador
  nunca recebe a lista de senhas.
- Erros: usuário errado e senha errada têm mensagens diferentes; após 8 senhas erradas o login
  fica bloqueado por 15 minutos.
- Sessão: 10 minutos sem atividade encerram o acesso (no navegador e no servidor).
- Grades: imagens PNG na pasta privada do Drive "Tang Lang Dao - Grades (privado)", com nomes
  `kf-<grau>-<página>.png` e `tc-<grau>-<página>.png`. Kung Fu começa no 9º grau (Faixa Branca);
  Tai Chi no 10º (Pré-Faixa). O aluno vê a sua graduação e todas as anteriores; o servidor recusa as outras.
- No navegador cada página é desenhada num canvas com marca d'água com o nome do aluno, e cópia,
  menu do botão direito e arrastar ficam bloqueados. Isso não impede uma foto da tela.

### Como ligar (uma vez)
1. Abra a planilha > Extensões > Apps Script. Apague o conteúdo do arquivo `Código.gs` e cole o
   conteúdo de `apps-script/Codigo.gs`. Salve.
2. Implantar > Nova implantação > tipo "App da Web". Executar como: **Eu**. Quem pode acessar:
   **Qualquer pessoa**. Autorize o acesso à planilha e ao Drive quando o Google pedir.
3. Copie o endereço gerado (termina em `/exec`) e cole em `assets/portal.js`, na linha
   `var APPS_SCRIPT = "";`.
4. Teste a Lista de Alunos e o Hall da Fama. Funcionando, deixe a planilha **privada**
   (Compartilhar > Acesso geral > Restrito), mantendo o primo como editor.
5. Só então preencha Login e Senha dos alunos.

Ao mudar o código do Apps Script depois, use Implantar > Gerenciar implantações > editar > Nova versão,
para o endereço continuar o mesmo.
