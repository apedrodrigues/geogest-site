// Ovarpólio: casas do tabuleiro, calendário e cartas.
// Todos os valores do jogo, em Ovarins (Ø). Preços e cartas estão mais abaixo, neste mesmo ficheiro.
const ECON={
 inicial:[1000,1500,2000],   // dinheiro inicial à escolha
 partida:200,                // passar ou parar na Partida
 reboque:50,                 // sair de Encalhado na ria
 imi:200,licenca:100,        // casas de imposto
 parecer:40,                 // pedir parecer para um grupo com condicionantes
 condicao:1.5,               // custo de construir com parecer favorável com condições
 obra:50,obraConta:1.5,      // parcela das obras coletivas e peso no património
 pergunta:100,               // resposta certa no Gabinete do Território
 freguesias:5,premio:200,    // terrenos em cinco freguesias
 lance:10,                   // aumento mínimo num leilão
 hipoteca:.5,levantar:.55,   // parte do preço recebida e paga
 venda:.5,                   // parte do custo devolvida ao vender uma casa
 grupo:2,                    // renda do terreno com o grupo completo
 estacao:25,                 // renda com uma estação; duplica por cada uma a mais
 servico:[4,10]              // vezes os dados, com um ou dois serviços
};
const GRUPOS={
 terra:{n:'Ofícios e indústria',c:'#8a5a34',casa:50},
 ria:{n:'Ria e cultura marítima',c:'#5bb8dc',casa:50},
 natureza:{n:'Natureza e biodiversidade',c:'#d2558f',casa:100},
 cultura:{n:'Cultura e vida comunitária',c:'#ee7d22',casa:100},
 centro:{n:'Património e memória',c:'#d3202f',casa:150},
 praia:{n:'Praias do norte',c:'#f5c71c',casa:150},
 azulejo:{n:'Arquitetura e comunidades',c:'#1f9254',casa:200},
 nobre:{n:'Litoral e dunas',c:'#17408f',casa:200},
 comboio:{n:'Linha do Norte',c:'#2b2f36'},
 servico:{n:'Serviços',c:'#8f97a3'}
};
// cur: curiosidade · fonte: onde o texto foi confirmado
const L=(n,g,p,art,tag,f,cur,fonte,curto)=>({tipo:'lote',n,g,p,art,tag,f,cur,fonte,curto:curto||n});
const CASAS=[
 {tipo:'partida',n:'Partida',art:'partida',f:'Recebe 200 Ø sempre que passas ou paras aqui. O concelho inteiro, de Esmoriz a Válega, começa neste ponto.'},
 L('Escola de Artes e Ofícios','terra',60,'eao','oficio','Antiga fábrica de papel do Casal, junto ao rio Cáster. Guarda a memória da cordoaria, da tanoaria, da olaria e do azulejo.','É também a casa do atelier municipal que conserva e restaura azulejos.','Turismo do Centro, Estações Náuticas','Artes e Ofícios'),
 {tipo:'trad',n:'Tradições vareiras',art:'trad'},
 L('Palheiros de Esmoriz e Cortegaça','terra',60,'palheiros','oficio','Casas de madeira erguidas sobre a areia pelas comunidades de pescadores.','Em Esmoriz, os que restam foram feitos na Praia Velha, no início do século XX.','Correio da Manhã, 2018','Palheiros'),
 {tipo:'taxa',n:'IMI',v:ECON.imi,art:'imi',f:'Paga 200 Ø. O dinheiro vai para o pote do arraial de São João.'},
 L('Estação de Maceda','comboio',200,'comboio2','comboio','Apeadeiro de Carvalheira-Maceda, na Linha do Norte.','Ao lado fica a Base Aérea n.º 8, que nasceu a 24 de novembro de 2023 do antigo Aeródromo de Manobra n.º 1.','Força Aérea Portuguesa'),
 L('Tanoaria de Esmoriz','terra',80,'tanoaria','oficio','Aduelas, fogo e arcos de ferro. Esmoriz faz pipas e barris há gerações.','Ovar chegou a ter mais de 40 tanoarias. Hoje, em Esmoriz, só uma recebe visitas.','Público, 2024','Tanoaria'),
 L('Cais do Puxadouro','ria',100,'cais','ria','Cais de Válega num dos braços da ria, onde se recuperam embarcações tradicionais.','Daqui saíam produtos agrícolas, telha e caulino, que ia para a fábrica da Vista Alegre.','Grande Rota da Ria de Aveiro; Público, 2022'),
 L('Cais do Carregal','ria',100,'marina','ria','Ancoradouro no topo norte da Ria de Aveiro, a caminho do Furadouro.','Será o cais mais a norte de toda a ria. Ao lado, a marina tem 210 postos de amarração.','Grande Rota da Ria de Aveiro; Câmara Municipal de Ovar'),
 L('Arte Xávega','ria',120,'mare','ria','O barco sai, larga a rede em arco e a companha puxa-a para a areia.','Em 2021, o município apoiou duas companhas: a Jovem, no Furadouro, e a Buçaquinho, em Cortegaça.','A Voz de Esmoriz, 2021'),
 {tipo:'visita',n:'Encalhado na ria',art:'encalhado',f:'Só de passagem? Estás a ver a maré. Encalhado? Tira um duplo, paga 50 Ø de reboque ou usa a carta Maré cheia.'},
 L('Rio Cáster e Parque Urbano','natureza',140,'parque','natureza','Corredor verde que leva o rio pelo meio da cidade, com relvados, pontes e caminhos.','O parque tem 7,5 hectares, foi desenhado por Sidónio Pardal e abriu a 5 de janeiro de 2013.','Câmara Municipal de Ovar','Rio Cáster'),
 L('Água e Saneamento','servico',150,'fonte','servico','Um serviço de todos, aqui em versão simbólica: no jogo compras a concessão, na vida real é público.','A Fonte do Estanislau e o moinho de rodízio, entre Arada e Maceda, foram devolvidos à população em abril de 2022.','Ondas da Serra'),
 L('Parque do Buçaquinho','natureza',140,'bucaquinho','natureza','Parque ambiental de 24 hectares, entre Esmoriz e Cortegaça, com seis lagoas, pinhal e observação de aves.','Abriu a 25 de abril de 2013, no lugar de uma antiga estação de tratamento de águas.','Câmara Municipal de Ovar; Público, 2015'),
 L('Barrinha de Esmoriz','natureza',160,'barrinha','natureza','Lagoa costeira no limite norte do concelho, com caniçal, aves e passadiços de madeira.','A lagoa é de água salobra: de tempos a tempos, um canal na duna liga-a ao mar.','Birdingplaces; Komoot'),
 L('Estação de Ovar','comboio',200,'estacao','comboio','Os painéis de azulejo da fachada mostram cenas da região.','Este troço da linha abriu a 8 de julho de 1863. Os painéis foram pintados entre 1917 e 1919.','Wikipédia (linha); Diário de Notícias (painéis)'),
 L('Museu Escolar Oliveira Lopes','cultura',180,'escola','cultura','Em Válega, nas escolas inauguradas em outubro de 1910.','Foi escola primária, paga pelos irmãos Manoel e José Oliveira Lopes.','Câmara Municipal de Ovar','Museu Escolar'),
 {tipo:'quest',n:'Gabinete do Território',art:'gabinete'},
 L('Centro de Arte de Ovar','cultura',180,'cao','cultura','Teatro, música, dança e exposições, com auditório e sala polivalente.','Abriu em 2009, com projeto do arquiteto João Paulo Rapagão.','Time Out','Centro de Arte'),
 L('Aldeia do Carnaval','cultura',200,'carnaval','cultura','As oficinas onde quatro escolas de samba e vinte grupos preparam o corso.','Trabalham aqui 20 grupos e quatro escolas de samba.','Universidade do Minho; Visit Portugal'),
 {tipo:'parque',n:'Arraial de São João',art:'saojoao',f:'São João de Ovar está em festa. Descansas, danças e levas o pote de impostos e multas. A freguesia foi criada em 1985.'},
 L('Capelas dos Passos','centro',220,'passos','centro','Sete capelas do século XVIII espalhadas pelo centro de Ovar, com cenas da Paixão.','A primeira é de 1727 e está dentro da Igreja Matriz. São imóveis de interesse público desde 1946.','Grande Rota da Ria de Aveiro'),
 {tipo:'mare',n:'Maré de Sorte',art:'encalhado'},
 L('Museu Júlio Dinis','centro',220,'dinis','centro','A casa ovarense onde o escritor ficou em 1863.','O escritor viveu aqui uns meses, em 1863. É museu desde 1996.','Lifecooler; All About Portugal'),
 L('Centro Histórico de Ovar','centro',240,'praca','centro','Praça da República, Câmara Municipal e ruas de fachadas azulejadas.','Foram identificadas cerca de 800 fachadas de azulejo na cidade.','Accessible Portugal, 2021','Centro Histórico'),
 L('Estação de Cortegaça','comboio',200,'comboio','comboio','Apeadeiro da Linha do Norte, entre Maceda e Esmoriz.','Um antigo Guia de Portugal já indicava a estrada deste apeadeiro para o areal.','Guia de Portugal, excerto no portal AEJE'),
 L('Praia de São Pedro de Maceda','praia',260,'praiaduna','praia','A mais selvagem das praias do norte, com o pinhal encostado à duna.','Entre Maceda e o Furadouro, a costa recuou em média 200 a 250 metros de 1958 a 2014.','APA, Grupo de Trabalho dos Sedimentos','Praia de Maceda'),
 L('Praia de Cortegaça','praia',260,'praiasurf','praia','Mar aberto e ondas que chamam surfistas o ano todo.','A ciclovia da floresta liga Cortegaça ao Furadouro, com cerca de 15 km.','Ondas da Serra'),
 L('Energia e Mobilidade','servico',150,'energia','servico','Luz na rua, autocarro, bicicleta e carregamento. Também é simbólico: no jogo compras a concessão, na vida real é de todos.','Quem tiver os dois serviços cobra 10 vezes os dados.','Regra do jogo'),
 L('Praia de Esmoriz','praia',280,'praiatoldo','praia','A praia urbana do norte, ao lado da Barrinha.','Teve Bandeira Azul em 2026 e tem acesso para pessoas com mobilidade reduzida.','Guia de Praias, 2026'),
 {tipo:'nevoeiro',n:'Nevoeiro na ria!',art:'nevoeiro',f:'Perdes o canal e vais direto para Encalhado na ria. Não passas na Partida.'},
 L('Aron Hakodesh','azulejo',300,'aron','azulejo','É um armário sagrado judaico: um nicho de pedra na parede de uma casa em Câssemes, São Vicente de Pereira, onde se terá guardado a Torá, o livro da lei.','Foi identificado em 2012 e classificado como monumento de interesse público em 2020.','Direção Regional de Cultura do Centro; OvarNews'),
 L('Igreja de Cortegaça','azulejo',300,'igcort','azulejo','Dedicada a Santa Marinha, tem duas torres e está toda vestida de azulejo azul e branco.','É conjunto de interesse público, com os jazigos do Cemitério Velho.','Portaria n.º 174/2013'),
 {tipo:'trad',n:'Associações e desporto',art:'assoc'},
 L('Igreja de Válega','azulejo',320,'igval','azulejo','Fachada de azulejos policromos virada a poente. Ao pôr do sol fica em brasa.','Os azulejos da fachada são da fábrica Aleluia e foram colocados em 1960.','Câmara Municipal de Ovar'),
 L('Estação de Esmoriz','comboio',200,'estesm','comboio','Porta norte do concelho na Linha do Norte.','Em 1864 já paravam aqui comboios entre Vila Nova de Gaia e Coimbra.','Wikipédia, Estação Ferroviária de Esmoriz'),
 L('Dunas de Ovar','nobre',350,'dunas','praia','Duna, estorno e pinheiro-bravo: o perímetro florestal que segura a areia entre o mar e as povoações.','São 2584 hectares, em regime florestal por decretos do início do século XX.','Diário da República; Agroportal'),
 L('Praia do Torrão do Lameiro','nobre',350,'torrao','praia','Também lhe chamam Marretas. São cerca de três quilómetros de areal, com pinhal e duna atrás.','Fica na língua de terra entre o mar e a ria.','Visit Portugal','Torrão do Lameiro'),
 {tipo:'taxa',n:'Licença de obras',v:ECON.licenca,art:'licenca',f:'Paga 100 Ø de taxas urbanísticas. O dinheiro vai para o pote do arraial de São João.'},
 L('Praia do Furadouro','nobre',400,'furadouro','praia','A praia da cidade e terra de arte xávega, com a proa alta dos barcos do mar.','Teve Bandeira Azul em 2026. As Festas do Mar são no segundo fim de semana de setembro.','Guia de Praias, 2026; Reforma Agrária')
];
// freguesia de cada lote
const FREG=['Arada','Cortegaça','Esmoriz','Maceda','Ovar','São João','São Vicente de Pereira Jusã','Válega'];
const FR={1:4,3:1,5:3,6:2,7:7,8:4,9:4,11:4,12:0,13:2,14:2,15:4,16:7,18:4,19:4,21:4,23:4,24:4,25:1,26:3,27:1,28:5,29:2,31:6,32:1,34:7,35:2,36:3,37:4,39:4};
const GR={};CASAS.forEach((c,i)=>{if(c.g)(GR[c.g]=GR[c.g]||[]).push(i)});
CASAS.forEach(c=>{if(c.g&&GRUPOS[c.g].casa){const r=x=>Math.max(2,x<50?Math.round(x/2)*2:Math.round(x/10)*10),p=c.p,k=.6+p/500;
 c.r=[r(p*.065*k*1.1),r(p*.3*k*1.1),r(p*.85*k*1.1),r(p*2.1*k),r(p*2.7*k),r(p*3.3*k)]}});
const MESES=[
 {m:'Janeiro',e:'Cantar os Reis',tag:'cultura',x:1.5,d:'As troupes saem à rua'},
 {m:'Fevereiro',e:'Carnaval de Ovar',tag:'cultura',x:2,d:'A cidade enche para o corso'},
 {m:'Março',e:'Procissões da Quaresma',tag:'centro',x:1.5,d:'Igrejas e Passos com visitas'},
 {m:'Abril',e:'Primavera nos passadiços',tag:'natureza',x:1.5,d:'Caminhadas e observação de aves'},
 {m:'Maio',e:'Mês do azulejo',tag:'azulejo',x:2,d:'Roteiros pelas fachadas'},
 {m:'Junho',e:'Santos populares',tag:'centro',x:1.5,d:'Arraial nas freguesias'},
 {m:'Julho',e:'Abre a época balnear',tag:'praia',x:1.5,d:'Toldos montados'},
 {m:'Agosto',e:'Praias cheias',tag:'praia',x:2,d:'Não há onde estacionar'},
 {m:'Setembro',e:'Festas do Mar',tag:'praia',x:1.5,d:'Procissão no Furadouro'},
 {m:'Outubro',e:'Outono na ria',tag:'ria',x:2,d:'Passeios de barco'},
 {m:'Novembro',e:'Temporal na costa',tag:'praia',x:.5,d:'Mar bravo, praias vazias'},
 {m:'Dezembro',e:'Natal vareiro',tag:'oficio',x:2,d:'Encomendas nas oficinas'}
];
const TAGN={centro:'Património e memória',azulejo:'Arquitetura e comunidades',natureza:'Natureza',cultura:'Cultura',praia:'Praias e dunas',ria:'Ria e cultura marítima',oficio:'Ofícios e indústria'};
const MARE=[
 ['Apanhaste o comboio certo','Segue até à Estação de Ovar. Se passares na Partida, recebes 200 Ø.',{t:'ir',a:15},'estacao'],
 ['Dia de sol no Furadouro','Larga tudo e vai à Praia do Furadouro.',{t:'ir',a:39},'furadouro'],
 ['Volta à Partida','Avança até à Partida e recebe 200 Ø.',{t:'ir',a:0},'partida'],
 ['Maré cheia','Guarda esta carta. Serve para desencalhares sem pagar.',{t:'livre'},'cais'],
 ['Nevoeiro cerrado','Perdeste o canal. Vai direto para Encalhado na ria.',{t:'preso'},'nevoeiro'],
 ['Rede cheia','A xávega correu bem e a lota pagou. Recebe 150 Ø.',{t:'din',n:150},'mare'],
 ['Deixaste a janela aberta','Uma gaivota levou o almoço de toda a gente. Paga 40 Ø.',{t:'din',n:-40},'palheiros'],
 ['Vento norte','A nortada empurra-te três casas para trás.',{t:'rel',n:-3},'torrao'],
 ['O regional vem atrasado','Vai até à estação mais próxima. Se tiver dono, paga-lhe a renda.',{t:'perto',g:'comboio'},'comboio'],
 ['Cheira a pão de ló','Húmido por dentro e embrulhado em papel, com Indicação Geográfica Protegida. Compraste para toda a gente. Paga 40 Ø.',{t:'din',n:-40},'paodelo'],
 ['Salitre nas fachadas','Obras de conservação: 25 Ø por casa e 100 Ø por hotel.',{t:'obras',c:25,h:100},'rua1'],
 ['Ondas perfeitas','O teu alojamento encheu de surfistas. Recebe 100 Ø.',{t:'din',n:100},'praiasurf'],
 ['Multa de estacionamento','Agosto, segunda fila, à beira-mar. Paga 60 Ø.',{t:'din',n:-60},'praiatoldo'],
 ['Fotografia premiada','A tua imagem do pôr do sol em Válega ganhou um concurso. Recebe 80 Ø.',{t:'din',n:80},'igval'],
 ['Passeio na Barrinha','Vai até à Barrinha de Esmoriz pelos passadiços.',{t:'ir',a:14},'barrinha'],
 ['Areia no motor','O carro ficou atascado na duna. Reboque: 50 Ø.',{t:'din',n:-50},'praiaduna'],
 ['Obras na tua rua','Ninguém consegue passar. Não cobras rendas até à tua próxima jogada.',{t:'semrenda'},'licenca'],
 ['Base aérea de portas abertas','Meio concelho foi a Maceda ver os helicópteros. Vai até à Estação de Maceda.',{t:'ir',a:5},'comboio2'],
 ['Perdeste o comboio','Chegaste à plataforma e só viste a luz de trás. Recua três casas.',{t:'rel',n:-3},'estesm'],
 ['Verão no Furadouro','Investiste no turismo e correu bem. Recebe 150 Ø.',{t:'din',n:150},'praiatoldo'],
 ['Dia na lagoa','Contaste mais aves do que toda a gente no Buçaquinho. Recebe 60 Ø.',{t:'din',n:60},'bucaquinho'],
 ['Trilho da Floresta','Fizeste os 15 km entre Cortegaça e o Furadouro. Avança duas casas.',{t:'rel',n:2},'dunas'],
 ['Lanço da xávega','Ajudaste a puxar a rede e levaste peixe para casa. Recebe 90 Ø.',{t:'din',n:90},'mare'],
 ['Água na Fonte do Estanislau','Paraste junto ao moinho para encher o cantil. Recebe 40 Ø.',{t:'din',n:40},'fonte'],
 ['Pinhal limpo','Ajudaste a limpar o pinhal antes do verão. Recebe 70 Ø.',{t:'din',n:70},'dunas']
];
const TRAD=[
 ['Cantar os Reis','A tua troupe foi de porta em porta. Recebe 20 Ø de cada jogador.',{t:'cada',n:20},'trad'],
 ['Noite Mágica','Pagaste a rodada a toda a gente. Dá 20 Ø a cada jogador.',{t:'cada',n:-20},'trad'],
 ['Prémio do corso','O teu grupo ficou em primeiro. Recebe 200 Ø.',{t:'din',n:200},'carnaval'],
 ['Fato de Carnaval','Lantejoulas, penas e muita cola quente. Paga 75 Ø.',{t:'din',n:-75},'carnaval'],
 ['Vai ao Carnaval','Avança até à Aldeia do Carnaval.',{t:'ir',a:19},'carnaval'],
 ['Maré cheia','Guarda esta carta. Serve para desencalhares sem pagar.',{t:'livre'},'cais'],
 ['Encomendas de Natal','Vendeste dezenas de pães de ló. Recebe 100 Ø.',{t:'din',n:100},'paodelo'],
 ['Azulejo recuperado','Restauraste uma fachada antiga e tiveste apoio. Recebe 120 Ø.',{t:'din',n:120},'eao'],
 ['Caldeirada em família','Coube-te comprar o peixe todo. Paga 45 Ø.',{t:'din',n:-45},'cais2'],
 ['Banca no mercado','Sábado de manhã, tudo vendido. Recebe 60 Ø.',{t:'din',n:60},'cais2'],
 ['Quota da coletividade','Estava em atraso há dois anos. Paga 30 Ø.',{t:'din',n:-30},'assoc'],
 ['25 de julho','Feriado municipal. Recebe 50 Ø e descansa.',{t:'din',n:50},'igovar'],
 ['Promessa cumprida','Vai a pé até à Igreja de Válega.',{t:'ir',a:34},'igval'],
 ['Plantaste pinheiros','Ajudaste a segurar a duna. Recebe 70 Ø.',{t:'din',n:70},'dunas'],
 ['Vistoria às obras','Paga 40 Ø por casa e 115 Ø por hotel.',{t:'obras',c:40,h:115},'licenca'],
 ['Adormeceste no moliceiro','A maré baixou. Vai direto para Encalhado na ria.',{t:'preso'},'encalhado'],
 ['Moeda no Neptuno','Pediste um desejo no chafariz e ele cumpriu-se. Recebe 60 Ø.',{t:'din',n:60},'praca'],
 ['Procissão dos Passos','Segues de capela em capela pelo centro de Ovar.',{t:'ir',a:21},'passos'],
 ['Barril por medida','Encomendaste um barril aos tanoeiros de Esmoriz. Paga 60 Ø.',{t:'din',n:-60},'tanoaria'],
 ['Projeto aprovado','À primeira e sem pedidos de elementos. Recebe 200 Ø.',{t:'din',n:200},'gabinete'],
 ['Noite de basquetebol','Arena cheia para ver a Ovarense. Vendeste cachecóis à porta. Recebe 100 Ø.',{t:'din',n:100},'assoc'],
 ['Concerto da filarmónica','A banda toca desde 1811 e o coreto encheu. Recebe 80 Ø.',{t:'din',n:80},'assoc'],
 ['Festival de folclore','O teu rancho foi convidado. Recebe 15 Ø de cada jogador para a viagem.',{t:'cada',n:15},'aldeia'],
 ['Estreia de teatro','O FESTOVAR esgotou e conseguiste bilhetes para todos. Dá 10 Ø a cada jogador.',{t:'cada',n:-10},'cao'],
 ['Meia maratona','Cortaste a meta. Avança três casas com o balanço.',{t:'rel',n:3},'energia'],
 ['Ténis novos','A época do clube começou e o miúdo cresceu outra vez. Paga 45 Ø.',{t:'din',n:-45},'parque'],
 ['Ensaio de orfeão','O coro precisa de pastas novas para as pautas. Paga 25 Ø.',{t:'din',n:-25},'arada'],
 ['Encomenda aos tanoeiros','Uma adega quer cem barris feitos em Esmoriz. Avança até à Tanoaria.',{t:'ir',a:6},'tanoaria'],
 ['Quartel de portas abertas','Contribuíste para a ambulância nova dos bombeiros. Paga 50 Ø.',{t:'din',n:-50},'praca']
];
// Regras de território: condicionantes por grupo e obras coletivas.
const COND={
 ria:{n:'Margens da ria',max:3,val:3,d:'Zona húmida sensível: no máximo 3 casas por lote e só com parecer.'},
 natureza:{n:'REN e pinhal litoral',max:2,val:4,d:'Área a proteger: no máximo 2 casas por lote e só com parecer.'},
 nobre:{n:'Duna e perímetro florestal',max:3,val:3,d:'Duna, pinhal e mar em avanço: no máximo 3 casas por lote e só com parecer.'},
 praia:{n:'Duna e faixa costeira',max:3,val:3,d:'Risco de erosão: no máximo 3 casas por lote e só com parecer.'}
};
const COSTA_LOTES=[26,27,29,37,39];
const OBRAS=[
 {n:'Passadiços da Barrinha',base:300,gs:['natureza'],x:1.5,d:'As rendas da Natureza sobem para ×1,5 até ao fim do jogo.'},
 {n:'Proteção da duna',base:400,gs:[],x:1,d:'O temporal de novembro deixa de destruir casas nas praias.'},
 {n:'Ciclovia Ovar–Furadouro',base:350,gs:['ria','nobre'],x:1.25,d:'A ria, o Torrão do Lameiro, as dunas e o Furadouro rendem ×1,25 até ao fim do jogo.'}
];
// Perguntas: [pergunta, respostas (a primeira é a certa), explicação, fonte]. O jogo baralha a ordem.
const PERG_REV='janeiro de 2027'; // última revisão das perguntas e das fontes
const PERG=[
 ['Quantas freguesias tem o concelho de Ovar?',['Oito','Cinco','Doze'],'Em 2025, a união de Ovar, São João, Arada e São Vicente de Pereira Jusã voltou a separar-se em quatro. Com Cortegaça, Esmoriz, Maceda e Válega, são oito.','Lei n.º 25-A/2025, anexo'],
 ['Para que serve o PDM?',['Define o que se pode fazer em cada zona do concelho','Regista quem é o dono de cada terreno do concelho','Fixa o imposto a pagar por cada casa do concelho'],'O Plano Diretor Municipal organiza o território: onde se constrói, onde se cultiva e o que se protege.','Decreto-Lei n.º 80/2015, artigo 95.º'],
 ['Onde vês se um terreno tem REN, RAN ou servidões?',['Na planta de condicionantes','Na caderneta predial','Na escritura de compra'],'A planta de condicionantes do PDM reúne as restrições e servidões em vigor. A caderneta não as mostra.','Decreto-Lei n.º 80/2015, artigo 97.º'],
 ['O que mostra a planta de ordenamento do PDM?',['As classes e categorias do solo','Os nomes dos proprietários','Os preços de cada terreno'],'É nela que vês se um terreno está em solo urbano ou rústico e em que categoria.','Decreto-Lei n.º 80/2015, artigo 97.º'],
 ['O teu terreno ficou em REN. O que acontece?',['Continua teu, com limites ao uso','Passa a pertencer ao Estado','Passa a pertencer à câmara'],'A REN é uma restrição de utilidade pública: limita o uso do solo, mas não muda o dono.','Decreto-Lei n.º 166/2008, artigo 2.º'],
 ['O que protege a Reserva Ecológica Nacional?',['Água, solo e zonas de risco natural','Monumentos e centros históricos','Fábricas e zonas industriais'],'Dunas, arribas, zonas inundáveis e áreas de recarga de aquíferos são exemplos do que pode integrar a REN.','Decreto-Lei n.º 166/2008, artigos 2.º e 4.º'],
 ['O que protege a Reserva Agrícola Nacional?',['As terras com maior aptidão agrícola','As praias com mais visitantes','As matas com árvores antigas'],'A RAN guarda os solos que melhor servem a agricultura.','Decreto-Lei n.º 73/2009'],
 ['Queres dar outro uso a solo da RAN. A quem cabe o parecer?',['À entidade regional da RAN','À junta de freguesia','À conservatória do registo'],'Regra geral, é preciso parecer prévio da entidade regional da RAN, e só para os usos previstos na lei.','Decreto-Lei n.º 73/2009, artigos 22.º e 23.º'],
 ['Podes fazer uma casa nova em cima da duna?',['Em regra não, é área protegida','Sim, desde que o terreno seja teu','Sim, desde que seja de madeira'],'As dunas costeiras podem integrar a REN, onde construir é, em regra, proibido. Ter o terreno não chega.','Decreto-Lei n.º 166/2008, artigo 20.º'],
 ['Para que serve o BUPi?',['Identificar terrenos rústicos e mistos no mapa','Pedir licença para construir uma moradia','Pagar os impostos sobre uma habitação'],'No BUPi desenhas os limites do terreno: é a representação gráfica georreferenciada.','gov.pt, Balcão Único do Prédio'],
 ['O que diz o registo predial?',['Quem é o dono e que encargos existem','Que altura pode ter uma construção','Que culturas crescem no terreno'],'A conservatória regista a situação jurídica: donos, hipotecas, penhoras e outros encargos.','Código do Registo Predial, artigo 1.º'],
 ['O que descreve o cadastro predial?',['A localização e os limites do prédio','A idade e o estado do prédio','O preço de venda do prédio'],'O cadastro diz onde fica o prédio e que forma tem. O registo diz de quem é.','Decreto-Lei n.º 72/2023'],
 ['Quem emite a caderneta predial?',['As Finanças','A conservatória','A câmara municipal'],'A caderneta vem da matriz e serve para efeitos fiscais.','Código do IMI, artigo 93.º'],
 ['A caderneta diz «terreno para construção». Chega para construir?',['Não, depende do PDM e da licença','Sim, a caderneta dá esse direito','Sim, desde que o IMI esteja pago'],'A caderneta é fiscal. O que podes construir depende do plano, das condicionantes e do procedimento na câmara.','Código do IMI e Decreto-Lei n.º 555/99'],
 ['Queres saber se podes construir antes de comprar. O que pedes à câmara?',['Uma informação prévia','Uma certidão de óbito','Uma caderneta predial'],'O pedido de informação prévia (PIP) esclarece a viabilidade antes de gastares dinheiro num projeto.','Decreto-Lei n.º 555/99, artigo 14.º'],
 ['Quem aprova o PDM?',['A assembleia municipal','A assembleia de freguesia','A Assembleia da República'],'A câmara elabora e propõe, a assembleia municipal aprova.','Decreto-Lei n.º 80/2015, artigo 90.º'],
 ['Para que serve a discussão pública de um plano?',['Para qualquer pessoa se pronunciar','Para vender os lotes do plano','Para eleger quem fez o plano'],'Qualquer pessoa pode apresentar reclamações, observações e sugestões, que têm de ser ponderadas.','Decreto-Lei n.º 80/2015, artigo 89.º'],
 ['O que é solo rústico?',['Solo de uso agrícola, florestal ou natural','Solo com casas antigas em pedra','Solo que ainda não tem dono'],'O solo classifica-se em urbano ou rústico. O rústico serve sobretudo a agricultura, a floresta e a natureza.','Lei n.º 31/2014, artigo 10.º'],
 ['O que quer dizer SIG?',['Sistema de Informação Geográfica','Serviço de Impostos e Gestão','Secretaria de Imóveis do Governo'],'Um SIG cruza mapas com dados: população, terrenos, riscos, redes e muito mais.','Definição corrente em geografia'],
 ['Num mapa à escala 1:25 000, quanto vale 1 cm?',['250 metros','25 metros','2500 metros'],'1 cm no mapa são 25 000 cm no terreno, ou seja, 250 metros.','Cálculo de escala'],
 ['Qual destas escalas mostra mais pormenor?',['1:1 000','1:10 000','1:100 000'],'Quanto menor o número depois dos dois pontos, maior a escala e mais pormenor cabe no mapa.','Cálculo de escala'],
 ['O que segura a areia da duna?',['A vegetação dunar','O peso da areia','A água da chuva'],'Plantas como o estorno prendem a areia com as raízes. Se forem pisadas, a duna perde força.','ICNF, ficha do habitat 2120'],
 ['Porque há passadiços sobre as dunas?',['Para não pisar a vegetação','Para chegar mais depressa','Para marcar o fim da praia'],'O pisoteio mata as plantas que seguram a areia. O passadiço deixa passar sem estragar.','Estudos da Universidade Nova de Lisboa sobre dunas e pisoteio'],
 ['Que rei deu foral a Ovar em 1514?',['D. Manuel I','D. Dinis','D. João V'],'Foi um dos forais novos de D. Manuel I.','Infopédia; Arquivo da Câmara Municipal de Ovar'],
 ['O que havia no Buçaquinho antes do parque ambiental?',['Uma estação de tratamento de águas','Uma fábrica de conservas de peixe','Um campo de treino de aviação'],'A antiga ETAR deu lugar a um parque com seis lagoas, aberto em 2013.','Câmara Municipal de Ovar; Público, 2015'],
 ['A ria que chega a Ovar faz parte de que laguna?',['Ria de Aveiro','Ria Formosa','Lagoa de Óbidos'],'O canal de Ovar é o braço norte da Ria de Aveiro.','Grande Rota da Ria de Aveiro'],
 ['O IMI é calculado sobre que valor?',['O valor patrimonial tributário','O preço pedido no anúncio','O valor em dívida ao banco'],'As Finanças atribuem esse valor ao prédio e a taxa aplica-se sobre ele.','Código do IMI, artigo 1.º'],
 ['Em regra, que largura tem a margem do mar, para efeitos de domínio hídrico?',['50 metros','5 metros','5 quilómetros'],'A lei fixa, em regra, 50 metros. Construir ou ocupar essa faixa tem regras próprias.','Lei n.º 54/2005, artigo 11.º']
];
const PECAS=[['varina','Varina'],['barco','Barco do mar'],['paodelo','Pão de ló'],['comboio','Comboio'],['mascara','Máscara'],['barril','Barril de Esmoriz'],['prancha','Prancha'],['azulejo','Azulejo'],['gaivota','Gaivota'],['farol','Pinheiro']];
const CORES=['#e0322f','#1f6fe0','#f2b705','#16935a','#8a3fd1','#f07a13','#12a5b5','#e0408f','#5d6673','#7a4a22'];
if(typeof module!=='undefined')module.exports={ECON,PERG_REV,GRUPOS,CASAS,GR,MESES,TAGN,MARE,TRAD,PECAS,CORES,COND,COSTA_LOTES,OBRAS,PERG,FREG,FR};

