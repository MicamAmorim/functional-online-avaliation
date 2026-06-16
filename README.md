# Avaliação Funcional Online

**Autoria:** Miquéias Amorim

Aplicativo web responsivo para conduzir uma Avaliação Funcional Online diretamente no navegador. O sistema guia o usuário por etapas de gravação de exercícios funcionais, apresenta vídeos de demonstração, captura os vídeos localmente pela câmera do dispositivo e gera um pacote final em ZIP com os vídeos organizados, metadados em JSON e relatório em PDF.

## Funcionalidades

- Fluxo guiado para 9 exercícios e 15 etapas de gravação.
- Exibição de instruções textuais e vídeo de demonstração para cada etapa.
- Abertura da câmera no navegador com contagem regressiva antes da gravação.
- Parada manual da gravação pelo usuário.
- Revisão dos vídeos gravados.
- Regravação de qualquer etapa pelo botão “Gravar por cima”.
- Tela de checklist/revisão acessível durante a avaliação.
- Geração de ZIP final com vídeos organizados em pastas.
- Geração de relatório PDF com dados do avaliado, lista de gravações e campos para análise técnica.
- Processamento local, sem envio dos vídeos para servidores externos.

## Tecnologias utilizadas

- React 19
- TypeScript
- Vite
- Tailwind CSS
- MediaRecorder API e getUserMedia
- JSZip
- jsPDF
- Lucide React

## Como executar localmente

### 1. Pré-requisitos

Instale o Node.js 18 ou superior e o npm.

### 2. Instalar dependências

No diretório raiz do projeto, execute:

```bash
npm install
```

### 3. Rodar em modo de desenvolvimento

```bash
npm run dev
```

Depois, acesse o endereço exibido no terminal, normalmente:

```text
http://localhost:3000
```

### 4. Gerar build de produção

```bash
npm run build
```

Os arquivos finais serão gerados na pasta `dist/`.

## Scripts disponíveis

```bash
npm run dev      # inicia o servidor de desenvolvimento
npm run build    # gera a versão de produção
npm run preview  # visualiza a versão de produção localmente
npm run lint     # executa a verificação TypeScript
```

## Navegadores recomendados

- Chrome ou Edge, por oferecerem ótimo suporte à MediaRecorder API e ao formato WebM.
- Firefox, com bom suporte à gravação de vídeo no navegador.
- Safari em versões recentes, considerando possíveis diferenças de suporte a codecs e formatos de gravação.

## Observações sobre câmera e gravação

- A gravação só começa depois que o usuário permite o acesso à câmera/microfone e clica em “Estou pronto para gravar”.
- A contagem regressiva de 5 segundos ocorre antes de cada gravação.
- O usuário deve parar manualmente cada gravação.
- Caso a permissão da câmera seja negada, o navegador pode exigir que a permissão seja liberada manualmente nas configurações do site.

## Privacidade

Os vídeos são mantidos localmente no navegador durante o uso da aplicação. O pacote ZIP é gerado no próprio dispositivo do usuário. O sistema não envia os vídeos para serviços externos.

## Estrutura esperada do pacote gerado

```text
avaliacao-funcional-online/
  dados-do-avaliado.json
  relatorio-avaliacao-funcional.pdf
  videos/
    01-agachamento-livre/
    02-afundo-livre/
    03-elevacao-pelvica-bilateral-isometrica/
    04-elevacao-pelvica-unilateral-isometrica/
    05-cat-cow/
    06-teste-posterior-de-coxa/
    07-flexao-plantar/
    08-spider-lunge/
    09-flexao-bom-dia/
```

## Licença e autoria

Projeto de autoria de **Miquéias Amorim**.

A utilização, adaptação ou distribuição deve preservar a autoria indicada neste arquivo.
