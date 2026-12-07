<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-on-dark.svg">
  <img src="assets/brand/logo.svg" alt="USA Painting Group Inc." width="230">
</picture>

# USA Painting Group Inc.

**Site institucional de pintura e carpintaria em Massachusetts, Rhode Island e New Hampshire.**

HTML, CSS e JavaScript puros, sem build e sem dependências para instalar.

[Ver o site](https://usapainting.escolats.com.br) · [Cartão de visitas](https://usapainting.escolats.com.br/redirect) · [Como publicar](#como-publicar) · [Como editar](#como-editar)

<br>

<img src=".github/readme/desktop.webp" alt="Topo do site no computador, com uma casa cinza e o título Paint That Outlasts New England Winters" width="100%">

<br><br>

<img src=".github/readme/mobile.webp" alt="Quatro telas no celular: topo, serviços, formulário de orçamento e cartão de visitas" width="100%">

</div>

## O que tem no site

| Parte | Como funciona |
| --- | --- |
| **Formulário em 3 etapas** | Serviços, ZIP code e contato. O pedido chega por email pelo Web3Forms. |
| **Mapa da área atendida** | Mapa real com os três estados marcados. Só carrega quando a pessoa chega perto da seção. |
| **Galeria** | Fotos enviadas pelo cliente, com visualização ampliada e navegação pelo teclado. |
| **Antispam** | Campos armadilha, tempo mínimo, bloqueio de links e limite de envios. Sem captcha. |
| **Cartão de visitas** | Telefone, email, site e redes em uma tela, com botão para salvar o contato no celular. |
| **URLs limpas** | Nenhum endereço mostra `.html`. |

## Páginas

| Endereço | Arquivo | Aparece no Google |
| --- | --- | --- |
| `/` | `index.html` | Sim |
| `/privacy-policy` | `privacy-policy.html` | Sim |
| `/terms-of-use` | `terms-of-use.html` | Sim |
| `/redirect` | `redirect.html` | Não |
| `/clean-cache` | `clean-cache.html` | Não |
| Página não encontrada | `404.html` | Não |

> [!NOTE]
> Em `escolats.com.br`, o `.htaccess` mantém o site inteiro fora das buscas. No domínio final essa regra deixa de valer sozinha.

<details>
<summary><b>Atalhos que redirecionam</b></summary>

<br>

| Atalho | Vai para |
| --- | --- |
| `/estimate`, `/quote`, `/contact` | Formulário |
| `/services` | Serviços |
| `/work`, `/gallery`, `/portfolio` | Galeria |
| `/reviews`, `/about`, `/service-area`, `/faq` | A seção de mesmo nome |
| `/privacy`, `/terms` | Páginas legais |
| `/card`, `/links`, `/bio` | Cartão de visitas |
| `/clear-cache` | Clean cache |

</details>

## Abrir no computador

```bash
git clone https://github.com/PedroAgostini/USA-PAINTING.git
```

Abra o `index.html` com dois cliques. Os links entre as páginas funcionam mesmo sem servidor.

No computador, o envio do formulário é **simulado**, para os testes não chegarem à caixa do cliente. Para enviar de verdade, abra a página com `?send` no fim do endereço.

## Como publicar

1. Envie os arquivos para a raiz do domínio, em uma hospedagem Apache ou LiteSpeed, como a Hostinger.
2. Confira se o `.htaccess` foi junto. Ele é um arquivo oculto, e sem ele as URLs limpas não funcionam.
3. Ative o certificado SSL.
4. No painel do Web3Forms, libere o domínio, se essa opção estiver ativa.

**Teste depois de publicar:**

- [ ] `/privacy-policy.html` vira `/privacy-policy`
- [ ] Um endereço inventado mostra a página 404
- [ ] `/README.md` mostra a página 404
- [ ] Um pedido de teste chega ao email
- [ ] O mapa aparece na seção Service Area

### Trocar para o domínio final

O endereço `usapainting.escolats.com.br` está nestes arquivos:

`index.html` · `privacy-policy.html` · `terms-of-use.html` · `redirect.html` · `robots.txt` · `sitemap.xml` · `llms.txt` · `humans.txt` · `usa-painting-group.vcf`

Substitua em todos pelo domínio novo. No `.htaccess`, ele aparece só em um comentário e na regra que bloqueia as buscas, que pode ficar como está.

## Como editar

| Para mudar | Onde |
| --- | --- |
| Textos, serviços, avaliações e perguntas | `index.html` |
| Perguntas do FAQ | `index.html`, na seção e também no bloco `FAQPage` do topo |
| Fotos | `assets/img/work/` |
| Visual das páginas internas | `assets/css/pages.css` |
| Regras e mensagens do antispam | `assets/js/antispam.js` |
| Link do Facebook no cartão | `redirect.html`, no comentário `FACEBOOK` |
| Botão das avaliações no Google | `index.html`, no comentário `GOOGLE` |

> [!IMPORTANT]
> Ao editar um arquivo `.css` ou `.js`, aumente o número depois de `?v=` nas páginas que o usam. Sem isso, quem já visitou o site pode ver a versão antiga por até 7 dias. Para atualizar só o seu navegador, abra `/clean-cache`.

## Estrutura

```text
.
├── index.html               Página principal
├── privacy-policy.html
├── terms-of-use.html
├── redirect.html            Cartão de visitas
├── clean-cache.html
├── 404.html
├── .htaccess                URLs limpas, HTTPS, segurança e cache
├── robots.txt  sitemap.xml  llms.txt  humans.txt
├── site.webmanifest  favicon.*  ícones
├── usa-painting-group.vcf   Contato para salvar no celular
└── assets
    ├── brand                Logo
    ├── css                  Páginas internas
    ├── data                 Contorno dos três estados
    ├── fonts                Fontes hospedadas no próprio site
    ├── img/work             Fotos das obras
    ├── js                   Comportamento, antispam e clean cache
    └── vendor/leaflet       Biblioteca do mapa
```

## Identidade

| Cor | Código | Uso |
| --- | --- | --- |
| Navy | `#003064` | Seções escuras e botões secundários |
| Deep navy | `#002252` | Rodapé, cartões nas seções escuras e textos |
| Red | `#d00101` | Botões principais, marcadores e mapa |
| Light red | `#ff6b6b` | Detalhes e foco no teclado sobre o azul |
| Paper | `#f4f5f8` | Fundos claros |

As cores saem da logo colorida. `assets/brand/logo.svg` é a versão para fundo claro e `logo-on-dark.svg` tem um contorno branco para fundos azuis e fotos.

**Fontes:** Libre Caslon Text nos títulos e Libre Franklin nos textos.

## Serviços externos

- [Web3Forms](https://web3forms.com) entrega o formulário.
- [Leaflet](https://leafletjs.com) desenha o mapa, com imagens da Esri.

---

<div align="center">

Design e desenvolvimento: [Eu Sou TS](https://eusouts.com.br/)

Textos, fotos e logo pertencem à USA Painting Group Inc. e não podem ser reutilizados sem autorização.

</div>
