<p align="center"><a href="../README.md">English</a> &middot; <b>Português</b> &middot; <a href="README.es.md">Español</a> &middot; <a href="README.ja.md">日本語</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
    <img src="../assets/banner.svg" width="880" alt="Banner do pixelotter: Otto, a lontra pintora, ao lado do nome pixelotter, com um vazamento de luz lento">
  </picture>
</p>

<h1 align="center">pixelotter</h1>

<p align="center">Um editor de fotos gratuito e de código aberto que roda no navegador: camadas e máscaras, arquivos PSD e TIFF, remoção de fundo no seu aparelho, uso offline e edição ao vivo com amigos, direto entre os navegadores. Sem conta, nada é enviado.</p>

<p align="center">
  <a href="https://kwy404.github.io/pixelotter/app/"><b>Abrir o editor</b></a> &middot;
  <a href="https://kwy404.github.io/pixelotter/pt/">Site</a> &middot;
  <a href="../CHANGELOG.md">Mudanças</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/features-dark.svg">
    <img src="../assets/features.svg" width="880" alt="Uma folha de contato de recursos cujos quadros revelam um depois do outro">
  </picture>
</p>

## O que ele faz

- **Área de trabalho:** barra de menus, barra de opções, barra de ferramentas, painéis encaixáveis (camadas, canais, propriedades, ajustes, histórico, cor, amostras, caminhos, ações, info) e abas de documentos. O modo Rápido deixa as edições de um toque à mão no celular.
- **Camadas:** grupos, modos de mesclagem, opacidade e preenchimento, máscaras de camada, máscara de recorte, camadas de ajuste e de preenchimento, estilos de camada.
- **Seleções:** retângulo, elipse, laço, laço poligonal, varinha mágica e seleção rápida, com suavizar, expandir, contrair, refinar e canais como seleção.
- **Ferramentas:** pincel, lápis, borracha, carimbo, correção, subexposição, superexposição, esponja, borrar, degradê, balde, texto, formas, caneta, corte e transformação livre.
- **Filtros:** níveis, curvas e os outros ajustes, grupos de desfoque, nitidez, ruído, distorção e estilização, liquify, preenchimento sensível ao conteúdo e um modelo de recorte que roda no seu aparelho.
- **Histórico:** desfazer ilimitado, painel de histórico, salvamento automático neste navegador e recuperação.
- **Arquivos:** PSD e PSB com camadas (abrir e salvar), TIFF (com CMYK), PNG e APNG, JPEG, WebP e AVIF quando o navegador consegue gerar, GIF, BMP, ICO, TGA, PDF e o arquivo de projeto `.pxo`. HDR, EXR, Netpbm e prévias de câmera raw abrem só para leitura.
- **Impressão:** prova de cor CMYK aproximada, aviso de gama e exportação TIFF CMYK.
- **Juntos:** convide até cinco amigos com seis palavras, um código QR ou um link. Todos editam o mesmo documento com cursores ao vivo e travas por camada, e a sala tem conversa, voz com supressão de ruído, câmeras e compartilhamento de tela.
- **Clique direito em tudo:** menu de contexto na tela, nas camadas, nas mensagens e nas pessoas, também com toque longo e com a tecla Menu.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/illustrations/together-dark.svg">
    <img src="../assets/illustrations/together.svg" width="640" alt="Otto e dois amigos em volta de uma mesma foto, cada um com seu próprio cursor">
  </picture>
</p>

## Convidando amigos

Clique em **Editar junto**. A sala mostra seis palavras, um código QR e um link de convite com botão Copiar. Os três levam as mesmas palavras. O link guarda as palavras depois do sinal `#` (`app/#join=palavra-palavra-palavra-palavra-palavra-palavra`), que os navegadores nunca enviam a um servidor, e o app apaga isso da barra de endereço assim que lê.

As palavras geram uma chave que sela o aperto de mão da conexão enquanto ele passa por relays MQTT públicos, então os relays só veem dados cifrados. Depois disso, tudo vai direto entre os navegadores por WebRTC, cifrado com DTLS. Quem abre o link, lê o código ou digita as palavras entra na hora. Não há nada para confirmar nem ler de volta, porque só quem tem as palavras consegue responder o aperto de mão lacrado. Enviar uma cópia de um arquivo para um amigo funciona do mesmo jeito. Cada conexão também mostra seis palavras de segurança nas duas telas, uma verificação opcional: quando elas batem, ninguém está no meio.

## Limites honestos

- O CMYK é uma aproximação de um modelo genérico de impressão em papel couché. Não há motor de cor ICC, então é uma prévia, não uma prova para a sua gráfica.
- Objetos inteligentes, formas vetoriais e texto editável de PSDs feitos em outros apps abrem como pixels. PSDs de 32 bits não são suportados.
- A exportação AVIF e WebP depende do navegador. O app avisa quando um formato não pode ser gerado.
- O modelo de recorte (U2-Netp, Apache 2.0) e o runtime são baixados uma vez, cerca de 16 MB, e depois funcionam offline.
- A conexão direta pode falhar em redes muito restritas. Você pode adicionar seu próprio servidor TURN nas Configurações. O compartilhamento de tela precisa de um navegador de computador, e voz e vídeo rodam em malha completa, então muitas câmeras pedem uma boa conexão.

## Site

O site em [kwy404.github.io/pixelotter](https://kwy404.github.io/pixelotter/pt/) é uma mesa de luz de laboratório de fotos: cópias, uma lupa, um lápis dermatográfico e uma folha de slides, desenhados em SVG, com tema claro e escuro e páginas em inglês, português, espanhol e japonês. Ele usa [Monsoon](https://github.com/kwy404/monsoon) para os estilos de base, [Voodoo.js](https://github.com/kwy404/Voodoo.js) para as partes interativas e [glyphfox](https://github.com/kwy404/glyphfox) para os ícones. As fontes (Familjen Grotesk, Atkinson Hyperlegible Next, Sometype Mono, Permanent Marker e, para o japonês, Yomogi) ficam no próprio site, em `docs/fonts/`, com as suas licenças. As notas de design estão em [site/DESIGN.md](../site/DESIGN.md).

## Desenvolvimento

O desenvolvimento precisa do Node 20.19 ou mais novo.

```bash
npm install
npm run serve        # http://localhost:8080/pixelotter/
npm test             # testes de unidade
npm run lint
npm run check:rules
npm run test:e2e     # o editor em dois navegadores headless
npm run test:live    # uma sala com quatro navegadores headless e mídia falsa
npm run build:site   # as páginas do site, o 404, o sitemap e o robots.txt a partir de site/
npm run test:qa      # as páginas do site em oito larguras, nos dois temas
npm run check:art    # as ilustrações SVG salvas batem com o código de desenho em scripts/art/
```

`src/` tem os módulos compartilhados; `npm run build:app` copia eles para `docs/app/lib/` e atualiza a lista do cache offline. As páginas do site são geradas a partir de `site/` (modelos, ilustrações e as traduções em `site/i18n/`); `npm run check:site` falha quando falta uma chave em alguma tradução ou quando uma página está desatualizada. `npm run fonts:site` refaz as fontes do site (precisa de Python com fontTools). O site em `docs/` é estático e roda no GitHub Pages.

## Licença

[MIT](../LICENSE), 2026, Alexandre Kohler. Feito por [Alexandre Kohler](https://github.com/kwy404).
