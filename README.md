# PolitiQ · site institucional

Site de uma página do PolitiQ, iniciativa apartidária de educação cívica para o Ensino Médio.

## Estrutura

```
index.html            home
professores.html      página para professores e escolas
pesquisa.html         página de pesquisa (Knowledge Tracing)
parceiros.html        página para parceiros
                      (cabeçalho e rodapé repetidos nas 4: ao mudar um, mude nos outros)
assets/css/tokens.css cores, tipos, espaços, grid e motion (design tokens)
assets/css/main.css   estilos por seção
assets/js/main.js     menu, urna da Pauta 11, baralho, cópia de e-mail e formulário
assets/fonts/         Anton, Shrikhand e DM Sans (SIL Open Font License 1.1)
assets/img/           favicon, ícone e imagem de compartilhamento (og.png)
```

Sem framework e sem dependências. Para ver localmente, abra `index.html` ou rode `python3 -m http.server` na pasta.

## Publicar

Funciona em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
Endereço: https://politiq.encoredesignstudio.com.br (já configurado em `og:image`, `og:url` e `canonical`). Se o endereço mudar, atualize essas três tags no `index.html`.

## Conteúdo

Os dados do Plenário (79 cartas, 14+, 3 a 6 bancadas, 6 a 36 pessoas, 50 minutos, regras e combinados) vêm do Regimento Interno e da folha de cartas de novembro de 2026. Se o Regimento mudar, atualize as seções `#jogo`, `#partida` e `#combinados`.
