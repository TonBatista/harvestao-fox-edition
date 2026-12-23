# Aves — referências da atualização 0.55

Consulta em 26 de novembro de 2026. Resumos e modelos criados para o jogo; nenhuma foto, gravação ou base proprietária do Merlin foi extraída. As páginas públicas do Merlin explicam a integração com o eBird; algumas fichas eBird bloquearam a consulta automatizada, por isso foram complementadas com fontes do Cornell Lab, instituições científicas e órgãos ambientais brasileiros.

- [Merlin e eBird — Cornell Lab](https://www.birds.cornell.edu/landtrust/merlin-bird-id/)
- [Canário-da-terra — identificação fornecida pelo Merlin](https://www.allaboutbirds.org/guide/Saffron_Finch/id): procura de sementes no solo; grupos e poleiros.
- [Rolinha-roxa — identificação fornecida pelo Merlin](https://www.allaboutbirds.org/guide/Ruddy_Ground_Dove/id): caminhar, bicar sementes e ocorrer em pares.
- [João-de-barro — Journal of Field Ornithology](https://journal.afonet.org/vol95/iss4/art2/): ecologia e construção de ninhos; no jogo, caminhada e procura no solo.
- [Sanhaço-cinzento — guia do ICMBio](https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/guias-de-aves/guia-aves-pnb-completo.pdf/@@download/file): frutos e ambientes arborizados.
- [Coruja-buraqueira — Cornell Lab](https://www.allaboutbirds.org/guide/Burrowing_Owl/lifehistory): vigília no solo e atividade de dia e à noite.
- [Garça-branca-grande — Cornell Lab](https://www.allaboutbirds.org/guide/Great_Egret/lifehistory): espera e procura lenta perto da água.
- [Martim-pescador-pequeno — Cornell Lab](https://www.allaboutbirds.org/guide/Green_Kingfisher/lifehistory): observação a partir de poleiros e mergulho.
- [Tico-tico — Smithsonian](https://nationalzoo.si.edu/animals/rufous-collared-sparrow): pequenos saltos no chão.
- [Carcará — UNESPAR](https://biodiversidade.unespar.edu.br/colecoes/zoologica/aves/carcara-caracara-plancus/): procura de alimento caminhando.
- [Beija-flor-tesoura — Museu Nacional/UFRJ](https://lapid.museunacional.ufrj.br/hortobotanico/aves/epetomenamacroura.html): néctar, flores e pequenos insetos.
- [Pica-pau-verde-barrado — Zoológico de Brasília](https://zoo.df.gov.br/pica-pau-verde-barrado): procura em troncos e batidas de bico.
- [Quero-quero — Prefeitura de Curitiba](https://educacao.curitiba.pr.gov.br/conteudo/quero-quero/12873): campos, ambientes úmidos e alimentação no solo.

As animações são simplificações visuais dessas características. A regra de decolar cinco segundos depois de ser avistada é uma decisão de jogabilidade, não uma afirmação sobre a reação real das espécies. O temporizador começa quando a ave pousada está no enquadramento a menos de nove unidades do jogador; não reinicia ao fotografar, trocar ferramentas ou afastar a câmera. Pausar o jogo pausa a contagem. Depois há uma animação de saída e um intervalo aleatório antes de outro encontro.

Há no máximo quatro aves ativas por cenário. Os encontros e fotografias são locais ao observador no multiplayer; não alteram os animais domésticos. Os cantos já licenciados permanecem descritos em AUDIO-CREDITS.md; as novas espécies não recebem gravações de outra espécie como substituição.

## Malha compartilhada — 0.61.12
As vinte aves silvestres usam o mesmo GLB original, com 9.232 triângulos, 5.646 vértices de exportação e uma única geometria/material por ave, e sete ossos. A base é canário-da-terra e há dezenove morph targets de espécie, além de Asas_Abertas, Cantar e Urutau_Fechado. Os atlas de cor de 512×512 são WebP e são carregados sob demanda. As chaves, poses e animações de cada instância são independentes. A antiga malha de carcará não é mais usada nos encontros silvestres; o galinheiro e os pets permanecem com o visual aprovado. As IDs do caderno, fotografias e progresso são preservadas.
As quatro espécies acrescentadas são tucanuçu, pardal, corruíra e corujinha-do-mato; a coruja-buraqueira permanece uma espécie própria (sem penachos). O urutau fecha os olhos de dia e abre-os à noite ou em voo. A coloração segue referências de campo e as formas arredondadas das ilustrações de direção de arte, sem copiar fotografias ou texturas externas.

Referências consultadas nesta rodada, além das anteriores:
- ICMBio, [guia da FLONA de Cabedelo](https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/guias-de-aves/guiadeavesdaflorestanacionaldarestingadecabedelosousaetal20231.pdf/@@download/file), urutau e pica-pau-verde-barrado.
- Cornell Lab, [urutau](https://birdnet.cornell.edu/taxonomy/species/Nyctibius%20griseus), [coruja-buraqueira](https://www.allaboutbirds.org/guide/Burrowing_Owl/id), [garça-branca-grande](https://www.allaboutbirds.org/guide/Great_Egret/id).
- Prefeitura de Curitiba, [bem-te-vi](https://protecaoanimal.curitiba.pr.gov.br/animais-silvestres-curitiba/vertebrados/aves/bemtevi), [sabiá-laranjeira](https://protecaoanimal.curitiba.pr.gov.br/animais-silvestres-curitiba/vertebrados/aves/sabia-laranjeira), [joão-de-barro](https://protecaoanimal.curitiba.pr.gov.br/animais-silvestres-curitiba/vertebrados/aves/joao-barro).
- Zoológico de Brasília, [pica-pau-verde-barrado](https://zoo.df.gov.br/pica-pau-verde-barrado) e [quero-quero](https://zoo.df.gov.br/quero-quero).
