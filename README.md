# Milk Shake Mix · Paraibuna – SP

Site de uma página da Milk Shake Mix: hero em 3D (Three.js) com o milkshake de cookies e canudo de biscoito comestível, cardápio por categoria e contato com mapa.

## Rodar localmente
Os módulos JS precisam de um servidor local:

    python3 -m http.server 8765
    # abra http://127.0.0.1:8765

## Estrutura
- `index.html`: conteúdo e cardápio
- `css/style.css`: visual (cores da marca)
- `js/hero3d.js`: milkshake 3D modelado em código. Dá para girar arrastando. Se o navegador não tiver WebGL, mostra a foto
- `js/site.js`: abas do cardápio
- `img/`: imagens otimizadas (WebP)
