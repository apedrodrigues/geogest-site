// Ovarpólio: casas do tabuleiro, calendário e cartas.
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
 {tipo:'partida',n:'Partida',art:'partida',f:'Recebe 200 € sempre que passas ou paras aqui. O concelho inteiro, de Esmoriz a Válega, começa neste ponto.'},
 L('Escola de Artes e Ofícios','terra',60,'eao','oficio','Antiga fábrica de papel do Casal, junto ao rio Cáster. Guarda a memória da cordoaria, da tanoaria, da olaria e do azulejo.','É também a casa do atelier municipal que conserva e restaura azulejos.','Turismo do Centro, Estações Náuticas','Artes e Ofícios'),
 {tipo:'trad',n:'Tradições vareiras',art:'trad'},
 L('Palheiros de Esmoriz e Cortegaça','terra',60,'palheiros','oficio','Casas de madeira erguidas sobre a areia pelas comunidades de pescadores.','Em Esmoriz, os que restam foram feitos na Praia Velha, no início do século XX.','Correio da Manhã, 2018','Palheiros'),
 {tipo:'taxa',n:'IMI',v:200,art:'imi',f:'Paga 200 €. O dinheiro vai para o pote do arraial de São João.'},
 L('Estação de Maceda','comboio',200,'comboio2','comboio','Carvalheira-Maceda, na Linha do Norte.','Em Maceda fica a Base Aérea n.º 8, que até 2023 foi o Aeródromo de Manobra n.º 1.',''),
 L('Tanoaria de Esmoriz','terra',80,'tanoaria','oficio','Aduelas, fogo e arcos de ferro. Esmoriz faz pipas e barris há gerações.','A cidade tem um monumento ao tanoeiro desde 1989.','','Tanoaria'),
 L('Cais do Puxadouro','ria',100,'cais','ria','Cais de Válega num dos braços da ria, onde se recuperam embarcações tradicionais.','Válega tem mais dois cais na ria: o da Pedra e o da Tijosa.',''),
 L('Cais do Carregal','ria',100,'marina','ria','Ancoradouro no topo norte da Ria de Aveiro, a caminho do Furadouro.','É aqui que a Ria de Aveiro começa para quem vem do norte.',''),
 L('Arte Xávega','ria',120,'mare','ria','O barco sai, larga a rede em arco e a companha puxa-a para a areia.','A Companha Jovem é a única que mantém a xávega no Furadouro.',''),
 {tipo:'visita',n:'Encalhado na ria',art:'encalhado',f:'Só de passagem? Estás a ver a maré. Encalhado? Tira um duplo, paga 50 € de reboque ou usa a carta Maré cheia.'},
 L('Rio Cáster e Parque Urbano','natureza',140,'parque','natureza','Corredor verde que leva o rio pelo meio da cidade, com relvados, pontes e caminhos.','O Parque Urbano abriu a 5 de janeiro de 2013.','','Rio Cáster'),
 L('Água e Saneamento','servico',150,'fonte','servico','Um serviço de todos, aqui em versão simbólica: no jogo compras a concessão, na vida real é público.','A Fonte do Estanislau e o moinho de rodízio, entre Arada e Maceda, foram devolvidos à população em abril de 2022.',''),
 L('Parque do Buçaquinho','natureza',140,'bucaquinho','natureza','Parque ambiental de 24 hectares, entre Esmoriz e Cortegaça, com seis lagoas, pinhal e observação de aves.','Abriu em 2013 no lugar de uma antiga estação de tratamento de águas.','Correio da Manhã, 2018 (área); restante em validação'),
 L('Barrinha de Esmoriz','natureza',160,'barrinha','natureza','Lagoa costeira no limite norte do concelho, com caniçal, aves e passadiços de madeira.','Os passadiços abriram em junho de 2017 e têm cerca de oito quilómetros.','Correio da Manhã, 2018'),
 L('Estação de Ovar','comboio',200,'estacao','comboio','Os painéis de azulejo da fachada mostram cenas da região.','Foi inaugurada a 8 de julho de 1863.',''),
 L('Museu Escolar Oliveira Lopes','cultura',180,'escola','cultura','Em Válega, nas escolas inauguradas em outubro de 1910.','O edifício foi uma oferta dos irmãos Oliveira Lopes, anunciada em 1908.','','Museu Escolar'),
 {tipo:'quest',n:'Gabinete do Território',art:'gabinete'},
 L('Centro de Arte de Ovar','cultura',180,'cao','cultura','Teatro, música, dança e exposições, com auditório e sala polivalente.','Abriu em 2009, com projeto do arquiteto João Paulo Rapagão.','Time Out','Centro de Arte'),
 L('Aldeia do Carnaval','cultura',200,'carnaval','cultura','As oficinas onde quatro escolas de samba e vinte grupos preparam o corso.','O trabalho dura o ano inteiro e o desfile dura poucas horas.',''),
 {tipo:'parque',n:'Arraial de São João',art:'saojoao',f:'São João de Ovar está em festa. Descansas, danças e levas o pote de impostos e multas. A freguesia foi criada em 1985.'},
 L('Capelas dos Passos','centro',220,'passos','centro','Sete capelas do século XVIII espalhadas pelo centro de Ovar, com cenas da Paixão.','Estão classificadas e têm zona de proteção: obras à volta precisam de parecer do Património Cultural.','Património Cultural, I.P.; Portaria n.º 715/2010'),
 {tipo:'mare',n:'Maré de Sorte',art:'encalhado'},
 L('Museu Júlio Dinis','centro',220,'dinis','centro','A casa ovarense onde o escritor ficou em 1863.','É museu desde março de 1996.',''),
 L('Centro Histórico de Ovar','centro',240,'praca','centro','Praça da República, Câmara Municipal e ruas de fachadas azulejadas.','Foram identificadas cerca de 800 fachadas de azulejo na cidade.','Accessible Portugal, 2021','Centro Histórico'),
 L('Estação de Cortegaça','comboio',200,'comboio','comboio','Paragem da Linha do Norte entre Maceda e Esmoriz.','Do comboio à praia ou ao pinhal, faz-se bem de bicicleta.',''),
 L('Praia de São Pedro de Maceda','praia',260,'praiaduna','praia','A mais selvagem das praias do norte, com o pinhal encostado à duna.','Entre Maceda e o Furadouro, a costa recuou em média 200 a 250 metros de 1958 a 2014.','APA, Grupo de Trabalho dos Sedimentos','Praia de Maceda'),
 L('Praia de Cortegaça','praia',260,'praiasurf','praia','Mar aberto e ondas que chamam surfistas o ano todo.','O Trilho da Floresta liga Cortegaça ao Furadouro, com cerca de 15 km.',''),
 L('Energia e Mobilidade','servico',150,'energia','servico','Luz na rua, autocarro, bicicleta e carregamento. Também é simbólico: no jogo compras a concessão, na vida real é de todos.','Quem tiver os dois serviços cobra 10 vezes os dados.','Regra do jogo'),
 L('Praia de Esmoriz','praia',280,'praiatoldo','praia','A praia urbana do norte, ao lado da Barrinha.','Um monumento de 1997 homenageia a arte xávega.',''),
 {tipo:'nevoeiro',n:'Nevoeiro na ria!',art:'nevoeiro',f:'Perdes o canal e vais direto para Encalhado na ria. Não passas na Partida.'},
 L('Aron Hakodesh','azulejo',300,'aron','azulejo','Armário de pedra embutido na parede de uma casa em Câssemes, São Vicente de Pereira, onde se terá guardado a Torá.','Foi identificado em 2012 e classificado como monumento de interesse público em 2020.','Direção Regional de Cultura do Centro; OvarNews'),
 L('Igreja de Cortegaça','azulejo',300,'igcort','azulejo','Dedicada a Santa Marinha, tem duas torres e está toda vestida de azulejo azul e branco.','É conjunto de interesse público, com os jazigos do Cemitério Velho.','Portaria n.º 174/2013'),
 {tipo:'trad',n:'Associações e desporto',art:'assoc'},
 L('Igreja de Válega','azulejo',320,'igval','azulejo','Fachada de azulejos policromos virada a poente. Ao pôr do sol fica em brasa.','A romaria faz-se a 15 de agosto.',''),
 L('Estação de Esmoriz','comboio',200,'estesm','comboio','Porta norte do concelho na Linha do Norte.','Daqui chega-se a pé à Barrinha.',''),
 L('Dunas de Ovar','nobre',350,'dunas','praia','Duna, estorno e pinheiro-bravo: o perímetro florestal que segura a areia entre o mar e as povoações.','São 2584 hectares, em regime florestal por decretos do início do século XX.','Diário da República; Agroportal'),
 L('Praia do Torrão do Lameiro','nobre',350,'torrao','praia','Também lhe chamam Marretas. São cerca de três quilómetros de areal, com pinhal e duna atrás.','Fica na língua de terra entre o mar e a ria.','Visit Portugal','Torrão do Lameiro'),
 {tipo:'taxa',n:'Licença de obras',v:100,art:'licenca',f:'Paga 100 € de taxas urbanísticas. O dinheiro vai para o pote do arraial de São João.'},
 L('Praia do Furadouro','nobre',400,'furadouro','praia','A praia da cidade e terra de arte xávega, com a proa alta dos barcos do mar.','Em setembro, as Festas do Mar levam a procissão até à areia.','')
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
 ['Apanhaste o comboio certo','Segue até à Estação de Ovar. Se passares na Partida, recebes 200 €.',{t:'ir',a:15},'estacao'],
 ['Dia de sol no Furadouro','Larga tudo e vai à Praia do Furadouro.',{t:'ir',a:39},'furadouro'],
 ['Volta à Partida','Avança até à Partida e recebe 200 €.',{t:'ir',a:0},'partida'],
 ['Maré cheia','Guarda esta carta. Serve para desencalhares sem pagar.',{t:'livre'},'cais'],
 ['Nevoeiro cerrado','Perdeste o canal. Vai direto para Encalhado na ria.',{t:'preso'},'nevoeiro'],
 ['Rede cheia','A xávega correu bem e a lota pagou. Recebe 150 €.',{t:'din',n:150},'mare'],
 ['Deixaste a janela aberta','Uma gaivota levou o almoço de toda a gente. Paga 40 €.',{t:'din',n:-40},'palheiros'],
 ['Vento norte','A nortada empurra-te três casas para trás.',{t:'rel',n:-3},'torrao'],
 ['O regional vem atrasado','Vai até à estação mais próxima. Se tiver dono, paga-lhe a renda.',{t:'perto',g:'comboio'},'comboio'],
 ['Cheira a pão de ló','Húmido por dentro e embrulhado em papel, com Indicação Geográfica Protegida. Compraste para toda a gente. Paga 40 €.',{t:'din',n:-40},'paodelo'],
 ['Salitre nas fachadas','Obras de conservação: 25 € por casa e 100 € por hotel.',{t:'obras',c:25,h:100},'rua1'],
 ['Ondas perfeitas','O teu alojamento encheu de surfistas. Recebe 100 €.',{t:'din',n:100},'praiasurf'],
 ['Multa de estacionamento','Agosto, segunda fila, à beira-mar. Paga 60 €.',{t:'din',n:-60},'praiatoldo'],
 ['Fotografia premiada','A tua imagem do pôr do sol em Válega ganhou um concurso. Recebe 80 €.',{t:'din',n:80},'igval'],
 ['Passeio na Barrinha','Vai até à Barrinha de Esmoriz pelos passadiços.',{t:'ir',a:14},'barrinha'],
 ['Areia no motor','O carro ficou atascado na duna. Reboque: 50 €.',{t:'din',n:-50},'praiaduna'],
 ['Obras na tua rua','Ninguém consegue passar. Não cobras rendas até à tua próxima jogada.',{t:'semrenda'},'licenca'],
 ['Base aérea de portas abertas','Meio concelho foi a Maceda ver os helicópteros. Vai até à Estação de Maceda.',{t:'ir',a:5},'comboio2'],
 ['Perdeste o comboio','Chegaste à plataforma e só viste a luz de trás. Recua três casas.',{t:'rel',n:-3},'estesm'],
 ['Verão no Furadouro','Investiste no turismo e correu bem. Recebe 150 €.',{t:'din',n:150},'praiatoldo'],
 ['Dia na lagoa','Contaste mais aves do que toda a gente no Buçaquinho. Recebe 60 €.',{t:'din',n:60},'bucaquinho'],
 ['Trilho da Floresta','Fizeste os 15 km entre Cortegaça e o Furadouro. Avança duas casas.',{t:'rel',n:2},'dunas'],
 ['Lanço da xávega','Ajudaste a puxar a rede e levaste peixe para casa. Recebe 90 €.',{t:'din',n:90},'mare'],
 ['Água na Fonte do Estanislau','Paraste junto ao moinho para encher o cantil. Recebe 40 €.',{t:'din',n:40},'fonte'],
 ['Pinhal limpo','Ajudaste a limpar o pinhal antes do verão. Recebe 70 €.',{t:'din',n:70},'dunas']
];
const TRAD=[
 ['Cantar os Reis','A tua troupe foi de porta em porta. Recebe 20 € de cada jogador.',{t:'cada',n:20},'trad'],
 ['Noite Mágica','Pagaste a rodada a toda a gente. Dá 20 € a cada jogador.',{t:'cada',n:-20},'trad'],
 ['Prémio do corso','O teu grupo ficou em primeiro. Recebe 200 €.',{t:'din',n:200},'carnaval'],
 ['Fato de Carnaval','Lantejoulas, penas e muita cola quente. Paga 75 €.',{t:'din',n:-75},'carnaval'],
 ['Vai ao Carnaval','Avança até à Aldeia do Carnaval.',{t:'ir',a:19},'carnaval'],
 ['Maré cheia','Guarda esta carta. Serve para desencalhares sem pagar.',{t:'livre'},'cais'],
 ['Encomendas de Natal','Vendeste dezenas de pães de ló. Recebe 100 €.',{t:'din',n:100},'paodelo'],
 ['Azulejo recuperado','Restauraste uma fachada antiga e tiveste apoio. Recebe 120 €.',{t:'din',n:120},'eao'],
 ['Caldeirada em família','Coube-te comprar o peixe todo. Paga 45 €.',{t:'din',n:-45},'cais2'],
 ['Banca no mercado','Sábado de manhã, tudo vendido. Recebe 60 €.',{t:'din',n:60},'cais2'],
 ['Quota da coletividade','Estava em atraso há dois anos. Paga 30 €.',{t:'din',n:-30},'assoc'],
 ['25 de julho','Feriado municipal. Recebe 50 € e descansa.',{t:'din',n:50},'igovar'],
 ['Promessa cumprida','Vai a pé até à Igreja de Válega.',{t:'ir',a:34},'igval'],
 ['Plantaste pinheiros','Ajudaste a segurar a duna. Recebe 70 €.',{t:'din',n:70},'dunas'],
 ['Vistoria às obras','Paga 40 € por casa e 115 € por hotel.',{t:'obras',c:40,h:115},'licenca'],
 ['Adormeceste no moliceiro','A maré baixou. Vai direto para Encalhado na ria.',{t:'preso'},'encalhado'],
 ['Moeda no Neptuno','Pediste um desejo no chafariz e ele cumpriu-se. Recebe 60 €.',{t:'din',n:60},'praca'],
 ['Procissão dos Passos','Segues de capela em capela pelo centro de Ovar.',{t:'ir',a:21},'passos'],
 ['Barril por medida','Encomendaste um barril aos tanoeiros de Esmoriz. Paga 60 €.',{t:'din',n:-60},'tanoaria'],
 ['Projeto aprovado','À primeira e sem pedidos de elementos. Recebe 200 €.',{t:'din',n:200},'gabinete'],
 ['Noite de basquetebol','Arena cheia para ver a Ovarense. Vendeste cachecóis à porta. Recebe 100 €.',{t:'din',n:100},'assoc'],
 ['Concerto da filarmónica','A banda toca desde 1811 e o coreto encheu. Recebe 80 €.',{t:'din',n:80},'assoc'],
 ['Festival de folclore','O teu rancho foi convidado. Recebe 15 € de cada jogador para a viagem.',{t:'cada',n:15},'aldeia'],
 ['Estreia de teatro','O FESTOVAR esgotou e conseguiste bilhetes para todos. Dá 10 € a cada jogador.',{t:'cada',n:-10},'cao'],
 ['Meia maratona','Cortaste a meta. Avança três casas com o balanço.',{t:'rel',n:3},'energia'],
 ['Ténis novos','A época do clube começou e o miúdo cresceu outra vez. Paga 45 €.',{t:'din',n:-45},'parque'],
 ['Ensaio de orfeão','O coro precisa de pastas novas para as pautas. Paga 25 €.',{t:'din',n:-25},'arada'],
 ['Encomenda aos tanoeiros','Uma adega quer cem barris feitos em Esmoriz. Avança até à Tanoaria.',{t:'ir',a:6},'tanoaria'],
 ['Quartel de portas abertas','Contribuíste para a ambulância nova dos bombeiros. Paga 50 €.',{t:'din',n:-50},'praca']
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
// Perguntas: a primeira resposta é a certa; o jogo baralha a ordem.
const PERG=[
 ['Quantas freguesias tem o concelho de Ovar?',['Oito','Cinco','Doze'],'Em 2025, a união de Ovar, São João, Arada e São Vicente de Pereira Jusã voltou a separar-se em quatro. Com Cortegaça, Esmoriz, Maceda e Válega, são oito.'],
 ['Para que serve o PDM?',['Define o que se pode fazer em cada zona do concelho','Regista quem é o dono de cada terreno do concelho','Fixa o imposto a pagar por cada casa do concelho'],'O Plano Diretor Municipal organiza o território: onde se constrói, onde se cultiva e o que se protege.'],
 ['Onde vês se um terreno tem REN, RAN ou servidões?',['Na planta de condicionantes','Na caderneta predial','Na escritura de compra'],'A planta de condicionantes do PDM reúne as restrições e servidões em vigor. A caderneta não as mostra.'],
 ['O que mostra a planta de ordenamento do PDM?',['As classes e categorias do solo','Os nomes dos proprietários','Os preços de cada terreno'],'É nela que vês se um terreno está em solo urbano ou rústico e em que categoria.'],
 ['O teu terreno ficou em REN. O que acontece?',['Continua teu, com limites ao uso','Passa a pertencer ao Estado','Passa a pertencer à câmara'],'A REN é uma restrição de utilidade pública: limita o uso do solo, mas não muda o dono.'],
 ['O que protege a Reserva Ecológica Nacional?',['Água, solo e zonas de risco natural','Monumentos e centros históricos','Fábricas e zonas industriais'],'Dunas, arribas, zonas inundáveis e áreas de recarga de aquíferos são exemplos do que pode integrar a REN.'],
 ['O que protege a Reserva Agrícola Nacional?',['As terras com maior aptidão agrícola','As praias com mais visitantes','As matas com árvores antigas'],'A RAN guarda os solos que melhor servem a agricultura.'],
 ['Queres dar outro uso a solo da RAN. A quem cabe o parecer?',['À entidade regional da RAN','À junta de freguesia','À conservatória do registo'],'Regra geral, é preciso parecer prévio da entidade regional da RAN, e só para os usos previstos na lei.'],
 ['Podes fazer uma casa nova em cima da duna?',['Em regra não, é área protegida','Sim, desde que o terreno seja teu','Sim, desde que seja de madeira'],'As dunas costeiras podem integrar a REN, onde construir é, em regra, proibido. Ter o terreno não chega.'],
 ['Para que serve o BUPi?',['Identificar terrenos rústicos e mistos no mapa','Pedir licença para construir uma moradia','Pagar os impostos sobre uma habitação'],'No BUPi desenhas os limites do terreno: é a representação gráfica georreferenciada.'],
 ['O que diz o registo predial?',['Quem é o dono e que encargos existem','Que altura pode ter uma construção','Que culturas crescem no terreno'],'A conservatória regista a situação jurídica: donos, hipotecas, penhoras e outros encargos.'],
 ['O que descreve o cadastro predial?',['A localização e os limites do prédio','A idade e o estado do prédio','O preço de venda do prédio'],'O cadastro diz onde fica o prédio e que forma tem. O registo diz de quem é.'],
 ['Quem emite a caderneta predial?',['As Finanças','A conservatória','A câmara municipal'],'A caderneta vem da matriz e serve para efeitos fiscais.'],
 ['A caderneta diz «terreno para construção». Chega para construir?',['Não, depende do PDM e da licença','Sim, a caderneta dá esse direito','Sim, desde que o IMI esteja pago'],'A caderneta é fiscal. O que podes construir depende do plano, das condicionantes e do procedimento na câmara.'],
 ['Queres saber se podes construir antes de comprar. O que pedes à câmara?',['Uma informação prévia','Uma certidão de óbito','Uma caderneta predial'],'O pedido de informação prévia (PIP) esclarece a viabilidade antes de gastares dinheiro num projeto.'],
 ['Quem aprova o PDM?',['A assembleia municipal','A assembleia de freguesia','A Assembleia da República'],'A câmara elabora e propõe, a assembleia municipal aprova.'],
 ['Para que serve a discussão pública de um plano?',['Para qualquer pessoa se pronunciar','Para vender os lotes do plano','Para eleger quem fez o plano'],'Qualquer pessoa pode apresentar reclamações, observações e sugestões, que têm de ser ponderadas.'],
 ['O que é solo rústico?',['Solo de uso agrícola, florestal ou natural','Solo com casas antigas em pedra','Solo que ainda não tem dono'],'O solo classifica-se em urbano ou rústico. O rústico serve sobretudo a agricultura, a floresta e a natureza.'],
 ['O que quer dizer SIG?',['Sistema de Informação Geográfica','Serviço de Impostos e Gestão','Secretaria de Imóveis do Governo'],'Um SIG cruza mapas com dados: população, terrenos, riscos, redes e muito mais.'],
 ['Num mapa à escala 1:25 000, quanto vale 1 cm?',['250 metros','25 metros','2500 metros'],'1 cm no mapa são 25 000 cm no terreno, ou seja, 250 metros.'],
 ['Qual destas escalas mostra mais pormenor?',['1:1 000','1:10 000','1:100 000'],'Quanto menor o número depois dos dois pontos, maior a escala e mais pormenor cabe no mapa.'],
 ['O que segura a areia da duna?',['A vegetação dunar','O peso da areia','A água da chuva'],'Plantas como o estorno prendem a areia com as raízes. Se forem pisadas, a duna perde força.'],
 ['Porque há passadiços sobre as dunas?',['Para não pisar a vegetação','Para chegar mais depressa','Para marcar o fim da praia'],'O pisoteio mata as plantas que seguram a areia. O passadiço deixa passar sem estragar.'],
 ['Que rei deu foral a Ovar em 1514?',['D. Manuel I','D. Dinis','D. João V'],'Foi um dos forais novos de D. Manuel I.'],
 ['O que havia no Buçaquinho antes do parque ambiental?',['Uma estação de tratamento de águas','Uma fábrica de conservas de peixe','Um campo de treino de aviação'],'A antiga ETAR deu lugar a um parque com seis lagoas, aberto em 2013.'],
 ['A ria que chega a Ovar faz parte de que laguna?',['Ria de Aveiro','Ria Formosa','Lagoa de Óbidos'],'O canal de Ovar é o braço norte da Ria de Aveiro.'],
 ['O IMI é calculado sobre que valor?',['O valor patrimonial tributário','O preço pedido no anúncio','O valor em dívida ao banco'],'As Finanças atribuem esse valor ao prédio e a taxa aplica-se sobre ele.'],
 ['Em regra, que largura tem a margem do mar, para efeitos de domínio hídrico?',['50 metros','5 metros','5 quilómetros'],'A lei fixa, em regra, 50 metros. Construir ou ocupar essa faixa tem regras próprias.']
];
const PECAS=[['varina','Varina'],['barco','Barco do mar'],['paodelo','Pão de ló'],['comboio','Comboio'],['mascara','Máscara'],['barril','Barril de Esmoriz'],['prancha','Prancha'],['azulejo','Azulejo'],['gaivota','Gaivota'],['farol','Pinheiro']];
const CORES=['#e0322f','#1f6fe0','#f2b705','#16935a','#8a3fd1','#f07a13','#12a5b5','#e0408f','#5d6673','#7a4a22'];
if(typeof module!=='undefined')module.exports={GRUPOS,CASAS,GR,MESES,TAGN,MARE,TRAD,PECAS,CORES,COND,COSTA_LOTES,OBRAS,PERG,FREG,FR};

// Roteiro do concelho, de norte a sul. a: ilustrações do tabuleiro.
const ROTEIRO=[
 {f:'Esmoriz',a:['barrinha','tanoaria','praiatoldo','palheiros','estesm'],l:[['Natureza','Barrinha de Esmoriz, com passadiços abertos em 2017, e Parque do Buçaquinho (24 ha e seis lagoas), na fronteira com Cortegaça.'],['Ofícios','Tanoaria: pipas e barris feitos à mão. Monumento ao tanoeiro (1989).'],['Mar','Praia de Esmoriz, palheiros de madeira e monumento à arte xávega (1997).'],['Associações e desporto','Esmoriz Ginásio Clube, grupo coral, bandolins, danças e Teatro Renascer.']]},
 {f:'Cortegaça',a:['igcort','praiasurf','bucaquinho','comboio'],l:[['Património','Igreja de Santa Marinha, toda em azulejo azul e branco.'],['Mar','Praia de Cortegaça, com surf e palheiros.'],['Natureza','Trilho da Floresta: cerca de 15 km pelo pinhal até ao Furadouro.'],['Associações','Grupo de Danças e Cantares de Cortegaça (1990).']]},
 {f:'Maceda',a:['praiaduna','comboio2','dunas'],l:[['Natureza','Perímetro Florestal das Dunas de Ovar (2584 ha), com pinheiro-bravo dominante.'],['Mar','Praia de São Pedro de Maceda, encostada ao pinhal.'],['Aviação','Base Aérea n.º 8 e polo do Museu do Ar.']]},
 {f:'Arada',a:['arada','fonte'],l:[['Património','Igreja de Arada, branca, com portal barroco.'],['Água','Fonte do Estanislau e moinho de rodízio, na ligação a Maceda.'],['Associações','Grupo Folclórico Os Fogueteiros de Arada (1979).']]},
 {f:'Ovar',a:['igovar','furadouro','passos','rua1','dinis','carnaval','mare','torrao','marina','cais2','eao','cao','estacao','assoc','trad','paodelo','parque'],l:[['Património','Igreja Matriz, sete Capelas dos Passos, estação de 1863, fachadas de azulejo e Casa-Museu Júlio Dinis.'],['Ofícios e indústria','Escola de Artes e Ofícios, na antiga fábrica de papel: cordoaria, tanoaria, olaria e azulejo.'],['Mar','Praias do Furadouro e do Torrão do Lameiro. Arte xávega.'],['Ria','Cais da Ribeira (1754) e Cais do Carregal, onde a Ria de Aveiro começa.'],['Tradições','Cantar os Reis, Património Imaterial desde 2020, Carnaval e Pão de Ló com Indicação Geográfica Protegida.'],['Associações','Banda Filarmónica Ovarense (1811), Banda Boa União, Orfeão de Ovar, Contacto e FESTOVAR, Rancho da Ribeira, Moliceiros de Ovar.'],['Desporto','Ovarense, cinco vezes campeã nacional de basquetebol, na Arena de Ovar.']]},
 {f:'São João de Ovar',a:['saojoao'],l:[['Freguesia','Criada em 1985, logo a nascente da cidade.']]},
 {f:'São Vicente de Pereira Jusã',a:['aron','aldeia'],l:[['Património','Aron Hakodesh, armário judaico de pedra, monumento de interesse público desde 2020.'],['Paisagem','O extremo nascente do concelho, já de encosta.'],['História','Foi sede do antigo concelho de Pereira Jusã.'],['Associações','Grupo Folclore de Jusã.']]},
 {f:'Válega',a:['igval','escola','cais'],l:[['Património','Igreja de Válega, de azulejos policromos, com romaria a 15 de agosto.'],['Ensino','Museu Escolar Oliveira Lopes, nas escolas oferecidas pelos irmãos em 1908.'],['Ria','Cais do Puxadouro, da Pedra e da Tijosa.'],['Associações',"Teatro Sol d'Alma."]]}
];
