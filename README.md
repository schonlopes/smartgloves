# Smart Gloves

Site institucional estático em português do Brasil. O pacote inclui a demonstração interativa, as dez gravações originais, o vídeo com trilha incorporada, as fotografias e a identidade visual. Todos os recursos da página são locais. A narrativa segue a sequência: tecnologia assistiva, origem, tecnologia, simulador, Maratona de Empreendedorismo Jovem, mentorias, pesquisa e desenvolvimento, modelos de negócio, acervo, equipe e contato. Som e vídeo são iniciados pelo visitante.

## Como visualizar a revisão

Extraia o ZIP e abra `index.html` no navegador. Para verificar todos os recursos com o mesmo comportamento do GitHub Pages, inicie um servidor estático na raiz (por exemplo, `python3 -m http.server 8080`) e abra `http://localhost:8080/`. Em alguns navegadores, as faixas VTT não carregam quando o HTML é aberto diretamente do disco; a descrição escrita continua disponível.

Esta edição amplia a primeira revisão, que partiu do commit `a4a2c0a` de `schonlopes/smartgloves`. Nenhuma publicação foi feita. Para revisar ou publicar depois, compare esta cópia com a versão atual do repositório primeiro.

Veja [IDENTIDADE.md](IDENTIDADE.md) para slogans, paleta e critérios editoriais da galeria.

## Conteúdo e créditos

- Liderança indicada pela equipe: Willian Schön Lopes (CEO) e José Guilherme Pereira da Luz (CTO).
- Principais apoiadores da UNICENTRO confirmados pela equipe: Sibele de Andrade de Melo Knaut, do Departamento de Fisioterapia, e Richard Aderbal Gonçalves, do Departamento de Ciência da Computação. Os retratos desses docentes foram associados às identificações que acompanham a apresentação do projeto. No perfil técnico de José Guilherme, a imagem mostra o circuito do protótipo.
- Visita institucional: a equipe informou os cargos dos visitantes. Os nomes que correspondem a esses cargos aparecem na legenda coletiva, sem indicação de posições no grupo. Os demais registros identificam as atividades e os grupos documentados.
- Contato direto da startup: Willian Schön Lopes, lopes.willian@escola.pr.gov.br.
- O telefone de Programação Paraná pertence ao setor pedagógico do NRE Guarapuava. É apresentado como contato institucional para visitas e interlocução, sem designá-lo canal comercial da startup.
- O site apresenta a validação com usuários como etapa prevista, dependente da aprovação ética. Os serviços Rental e Connect integram o planejamento da startup.
- Imagens do acervo do projeto. Marca transparente em `assets/smart-gloves-logo.png`; símbolo em `assets/simbolo.png`. Vídeo em `assets/demonstracao.mp4`, com uma única faixa de áudio: trilha eletrônica instrumental original composta para a demonstração, a 116 batidas por minuto. O vídeo fica no Acervo, após a galeria iniciada pela foto da luva em uso. As faixas de acessibilidade continuam disponíveis no player.
- As cinco frases correspondem à associação encontrada no software original: polegar (sede), indicador (fome), médio (banheiro), anular (dor) e mindinho (afeto). As dez gravações foram preservadas.
- Para atualizar a galeria, edite o conjunto `photos` em `script.js` e mantenha o primeiro registro também no HTML para leitura sem JavaScript.

## Modelos de negócio

Compra da luva, Smart Gloves Rental (locação recorrente) e Smart Gloves Connect (software por assinatura) são propostas planejadas. A página não anuncia disponibilidade, preços nem condições comerciais.

## Maratona de Empreendedorismo Jovem

A seção Maratona de Empreendedorismo Jovem destaca a classificação entre os dez melhores da MEJ e apresenta os estudantes Ana Clara Borchardt e Yoran dos Santos Souza, que integraram o grupo de pesquisa e representaram o projeto. Os três registros das rodadas de 30 minutos com empreendedores reutilizam a trilha instrumental original da demonstração; o som ambiente foi removido. Os vídeos são carregados sob demanda. Os nomes dos mentores e os detalhes das falas de cada trecho ainda não puderam ser confirmados. O site traz somente o contexto das rodadas; adicionar créditos e conselhos específicos depois de confirmá-los. O pitch completo dos estudantes (4 min 53 s) mantém o áudio original. Antes de publicar, confirmar a autorização de uso de imagem, nomes e voz dos participantes.

## Referências públicas

- [Trajetória e funcionamento do protótipo — Agência Estadual de Notícias, 7 de outubro de 2025](https://www.parana.pr.gov.br/aen/Noticia/Aluno-de-colegio-estadual-cria-luvas-inteligentes-que-impactam-reabilitacao-e)
- [Espaço Maker em Guarapuava — UNICENTRO, 27 de novembro de 2026](https://www3.unicentro.br/noticias/2026/11/27/novo-espaco-maker-aproxima-estudantes-da-ciencia-da-tecnologia-e-da-inovacao-em-guarapuava/)
- [Titular da Secretaria de Estado da Educação — SEED-PR](https://www.educacao.pr.gov.br/quem_quem)
- [Contato público de Programação Paraná — NRE Guarapuava](https://nreguarapuava.educacao.pr.gov.br/pedagogico)



## Simulação da mão e monitoramento

Arraste os dedos em direção à palma, toque para dobrar ou estender, ou use os controles de faixa. Na mão ilustrada, use Tab para selecionar um dedo. As setas ajustam a flexão, Home e End estendem e dobram completamente, e Enter ou Espaço alternam a posição.

O primeiro gesto dobra o indicador e toca “Estou com fome”. Os botões para os cinco dedos permitem experimentar sem arrastar. A seleção de voz não toca som por si só. “Ouvir novamente” usa a voz escolhida e “Reiniciar” abre a mão e interrompe o áudio.

O gráfico amostra a cada 500 ms nas áreas relevantes da página; ele só é redesenhado quando está aberto e visível. A conversão continua a usar a escala analógica de 490 a 270 (0° a 180°), com disparo abaixo de 400. A repetição de 10 segundos por dedo, tal como no protótipo, é opcional nos controles finos e não surpreende o visitante no modo padrão.

O gráfico exibe vinte segundos de posições simuladas. Os botões com os nomes dos dedos alternam a visibilidade das curvas. Pausar o gráfico congela somente sua visualização. Nenhuma conexão com hardware, servidor local ou Wi-Fi é necessária.

A galeria usa quatro registros com miniaturas próprias em `assets/thumbs/`. O comando “Ampliar fotografia” abre a imagem selecionada em resolução original.
