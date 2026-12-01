# Smart Gloves

Site institucional estático em português do Brasil. O pacote inclui a demonstração interativa, as dez gravações originais, o vídeo com trilha incorporada, as fotografias e a identidade visual. Todos os recursos da página são locais. Som e vídeo são iniciados pelo visitante.

## Abrir ou publicar

Extraia o ZIP e abra `index.html`. Para usar o GitHub Pages, coloque `index.html`, `style.css`, `script.js` e a pasta `assets` juntos na pasta de publicação do site. Os caminhos relativos funcionam em um domínio próprio ou em um subdiretório. Nenhuma instalação ou compilação é necessária.

## Conteúdo e créditos

- Liderança indicada pela equipe: Willian Schön Lopes (CEO) e José Guilherme Pereira da Luz (CTO).
- Principais apoiadores da UNICENTRO confirmados pela equipe: Sibele de Andrade de Melo Knaut, do Departamento de Fisioterapia, e Richard Aderbal Gonçalves, do Departamento de Ciência da Computação. Os retratos desses docentes foram associados às identificações que acompanham a apresentação do projeto. No perfil técnico de José Guilherme, a imagem mostra o circuito do protótipo.
- Visita institucional: a equipe informou os cargos dos visitantes. Os nomes que correspondem a esses cargos aparecem na legenda coletiva, sem indicação de posições no grupo. Os demais registros identificam as atividades e os grupos documentados.
- Contato direto da startup: Willian Schön Lopes, lopes.willian@escola.pr.gov.br.
- O telefone de Programação Paraná pertence ao setor pedagógico do NRE Guarapuava. É apresentado como contato institucional para visitas e interlocução, sem designá-lo canal comercial da startup.
- O site apresenta a validação com usuários como etapa prevista, dependente da aprovação ética. Os serviços Rental e Connect integram o planejamento da startup.
- Imagens do acervo do projeto. Marca transparente em `assets/smart-gloves-logo.png`; símbolo em `assets/simbolo.png`. Vídeo em `assets/demonstracao.mp4`, com uma única faixa de áudio: trilha eletrônica instrumental original composta para a demonstração, a 116 batidas por minuto. A descrição textual das cenas está também no HTML.
- As cinco frases correspondem à associação encontrada no software original: polegar (sede), indicador (fome), médio (banheiro), anular (dor) e mindinho (afeto). As dez gravações foram preservadas.
- Para atualizar a galeria, edite o conjunto `photos` em `script.js` e mantenha o primeiro registro também no HTML para leitura sem JavaScript.

## Referências públicas

- [Trajetória e funcionamento do protótipo — Agência Estadual de Notícias, 7 de outubro de 2025](https://www.parana.pr.gov.br/aen/Noticia/Aluno-de-colegio-estadual-cria-luvas-inteligentes-que-impactam-reabilitacao-e)
- [Espaço Maker em Guarapuava — UNICENTRO, 27 de novembro de 2026](https://www3.unicentro.br/noticias/2026/11/27/novo-espaco-maker-aproxima-estudantes-da-ciencia-da-tecnologia-e-da-inovacao-em-guarapuava/)
- [Titular da Secretaria de Estado da Educação — SEED-PR](https://www.educacao.pr.gov.br/quem_quem)
- [Contato público de Programação Paraná — NRE Guarapuava](https://nreguarapuava.educacao.pr.gov.br/pedagogico)



## Simulação da mão e monitoramento

Arraste os dedos em direção à palma, toque para dobrar ou estender, ou use os controles de faixa. Na mão ilustrada, use Tab para selecionar um dedo. As setas ajustam a flexão, Home e End estendem e dobram completamente, e Enter ou Espaço alternam a posição.

A amostragem de referência é de 500 ms. O painel usa a mesma conversão do protótipo (490 a 270 na escala analógica, correspondendo de 0° a 180°), o disparo estritamente abaixo de 400 e o intervalo de 10 segundos por dedo. Se o dedo continuar dobrado, a voz pode repetir quando esse intervalo termina. A troca manual de voz e o botão “Ouvir novamente” reproduzem a gravação escolhida. O modelo responde também no instante em que o visitante cruza o limiar, para dar retorno imediato ao gesto.

O gráfico exibe vinte segundos de posições simuladas. Os botões com os nomes dos dedos alternam a visibilidade das curvas. Pausar o gráfico congela somente sua visualização. Nenhuma conexão com hardware, servidor local ou Wi-Fi é necessária.

As fotografias da Clínica Escola foram incluídas a partir dos originais de 1200 × 1600 e 1600 × 900 pixels; a galeria permite ampliar a imagem selecionada.
