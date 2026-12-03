/* Gossip Town: Merge Games — web version
   Native hooks (optional, set by app.js):
   window.gtBuy(id) -> Promise<bool>   real-money gem packs (gems_80, gems_500, gems_1200)
   window.gtPrices = {gems_80:'US$ 0.99', ...}
   window.rewardVideo() -> Promise<bool>
   window.rateApp()
*/
(() => {
'use strict';
const $ = s => document.querySelector(s);
const COLS = 7, ROWS = 9, N = COLS * ROWS;
const MAXEN = 100, REGEN = 120000;
const CHAINS = ['coffee', 'bakery', 'tools', 'flower', 'sea', 'tea'];
const GEN_AFTER = { coffee: -1, bakery: -1, tools: 0, flower: 3, sea: 6, tea: 9 }; // unlocked after progress
const PEOPLE = ['rose', 'sam', 'nora', 'leo', 'victoria'];
const VERSION = '1.0.0';

/* ---------------- texts ---------------- */
const NAMES = {
  en: {
    coffee: ['Coffee Bean', 'Coffee Beans', 'Bag of Coffee', 'Black Coffee', 'Latte', 'Iced Caramel Coffee', 'Cappuccino Treat', 'Golden Coffee Set'],
    bakery: ['Wheat', 'Flour Sack', 'Dough Bowl', 'Croissant', 'Cookies', 'Strawberry Cupcake', 'Cream Cake', 'Wedding Cake'],
    tools: ['Nail', 'Screws', 'Screwdriver', 'Hammer', 'Paint Can', 'Toolbox', 'Workbench', 'Golden Toolbox'],
    flower: ['Seed', 'Sprout', 'Potted Plant', 'Tulip', 'Sunflowers', 'Rose Bouquet', 'Flower Vase', 'Flower Basket'],
    sea: ['Seashell', 'Shells & Starfish', 'Little Fish', 'Fishing Rod', 'Fish Bucket', 'Lobster', 'Seafood Crate', 'Pearl Treasure'],
    tea: ['Tea Leaf', 'Tea Bag', 'Teacup', 'Teapot', 'Tea Tray', 'Sweet Tower', 'Porcelain Tea Set', 'Royal Tea Set'],
    gen: { coffee: 'Espresso Machine', bakery: 'Bread Oven', tools: 'Tool Shed', flower: 'Flower Cart', sea: 'Fishing Boat', tea: 'Tea Cupboard' }
  },
  es: {
    coffee: ['Grano de café', 'Granos de café', 'Bolsa de café', 'Café negro', 'Latte', 'Café helado con caramelo', 'Capuchino con galleta', 'Juego de café dorado'],
    bakery: ['Trigo', 'Bolsa de harina', 'Bol de masa', 'Medialuna', 'Galletitas', 'Cupcake de frutilla', 'Torta de crema', 'Torta de bodas'],
    tools: ['Clavo', 'Tornillos', 'Destornillador', 'Martillo', 'Lata de pintura', 'Caja de herramientas', 'Banco de trabajo', 'Caja dorada'],
    flower: ['Semilla', 'Brote', 'Plantita en maceta', 'Tulipán', 'Girasoles', 'Ramo de rosas', 'Florero', 'Canasta de flores'],
    sea: ['Caracol', 'Conchas y estrella', 'Pescadito', 'Caña de pescar', 'Balde de pescados', 'Langosta', 'Cajón de mariscos', 'Tesoro de perlas'],
    tea: ['Hoja de té', 'Saquito de té', 'Taza de té', 'Tetera', 'Bandeja de té', 'Torre de dulces', 'Juego de porcelana', 'Té real'],
    gen: { coffee: 'Cafetera', bakery: 'Horno de pan', tools: 'Galpón de herramientas', flower: 'Carrito de flores', sea: 'Bote pesquero', tea: 'Alacena de té' }
  },
  pt: {
    coffee: ['Grão de café', 'Grãos de café', 'Saco de café', 'Café preto', 'Latte', 'Café gelado de caramelo', 'Cappuccino com biscoito', 'Jogo de café dourado'],
    bakery: ['Trigo', 'Saco de farinha', 'Tigela de massa', 'Croissant', 'Biscoitos', 'Cupcake de morango', 'Bolo de creme', 'Bolo de casamento'],
    tools: ['Prego', 'Parafusos', 'Chave de fenda', 'Martelo', 'Lata de tinta', 'Caixa de ferramentas', 'Bancada', 'Caixa dourada'],
    flower: ['Semente', 'Broto', 'Vasinho', 'Tulipa', 'Girassóis', 'Buquê de rosas', 'Vaso de flores', 'Cesta de flores'],
    sea: ['Concha', 'Conchas e estrela', 'Peixinho', 'Vara de pesca', 'Balde de peixes', 'Lagosta', 'Caixa de frutos do mar', 'Tesouro de pérolas'],
    tea: ['Folha de chá', 'Sachê de chá', 'Xícara de chá', 'Bule', 'Bandeja de chá', 'Torre de doces', 'Jogo de porcelana', 'Chá real'],
    gen: { coffee: 'Máquina de café', bakery: 'Forno de pão', tools: 'Galpão de ferramentas', flower: 'Carrinho de flores', sea: 'Barco de pesca', tea: 'Armário de chá' }
  }
};

const TX = {
  en: {
    play: 'Play', tasks: 'Tasks', map: 'Map', loading: 'Loading…', tap: 'Tap to play',
    serve: 'Serve', sell: 'Sell', level: 'Level', lvl: 'Lv',
    genHint: 'Tap it to make items · uses 1 energy', itemHint: 'Level {l} of 8 · merge 2 to upgrade', maxHint: 'Max level! Great for orders',
    lockHint: 'Merge a matching item next to it to free it', emptyHint: 'Drag 2 identical items together to merge them',
    boardFull: 'The board is full! Merge or sell items', newGen: 'New on the board: {g}!',
    noEnergy: 'Out of energy', noEnergyTx: 'Energy refills 1 point every 2 minutes.', next: 'Next energy in {t}',
    watch: 'Watch video', buyEn: 'Buy', free: 'Free', notReady: 'Video not ready, try again soon',
    renovate: 'Renovate', needStars: 'Serve orders to earn stars', taskTitle: 'Café tasks', allDone: 'The café is beautiful! Chapter 2 is coming soon.',
    choose: 'Choose a style', change: 'Tap furniture to change its style',
    shop: 'Shop', gemsT: 'Gems', coinsT: 'Coins', energyT: 'Energy', inApp: 'Purchases are available in the app', bought: 'Thank you!',
    notEnough: 'Not enough {x}', coinsW: 'coins', gemsW: 'gems',
    settings: 'Settings', music: 'Music', sound: 'Sound', vibration: 'Vibration', language: 'Language', info: 'Info', help: 'Help',
    levelUp: 'Level up!', levelUpTx: 'Energy refilled and a gift for you!', ok: 'Great!', skip: 'Skip ›', tapNext: 'tap ›',
    cafe: "Grandma's Café", mansion: 'The Old Mansion', soon: 'Coming soon', mansionTx: 'Finish the café to unlock the mansion and its secrets.', mansionSoon: 'Chapter 2: The Mansion on the Hill. New story coming soon!',
    go: 'Go', helpTx: 'Tap the producers to make items. Drag two identical items together to merge them into a better one. Serve your neighbors\' orders to earn stars, then use stars to renovate the café and unlock the story!',
    tut0: 'Tap the coffee machine to make an item!', tut1: 'Drag one item onto an identical one to merge them!', tut2: 'Order ready! Tap Serve to earn stars ★', tut3: 'Go back to the café and use your stars to renovate!',
    privacy: 'Privacy policy', rateT: 'Enjoying Gossip Town?', rateTx: 'Your 5 stars help Mia keep the café open and bring you new chapters sooner!', rateBtn: 'Rate us', later: 'Later', version: 'Version', chapter: 'Chapter {n}',
    t0: 'Clear out the trash', t0d: 'Boxes, papers and a broken chair everywhere.',
    t1: 'Fix the floor', t1d: 'Patch the broken wooden planks.',
    t2: 'Repaint the walls', t2d: 'Fresh stripes like grandma used to have.',
    t3: 'Fix the windows', t3d: 'Let the sea light shine in again.',
    t4: 'Place the counter', t4d: 'The heart of every café.',
    t5: 'Tables and chairs', t5d: 'A cozy spot for the neighbors.',
    t6: 'Lamps and plants', t6d: 'Warm light and something green.',
    t7: 'Hang the café sign', t7d: 'Let the whole harbor know!',
    t8: 'Grand reopening!', t8d: 'Invite the whole town.',
    tc1: "Sweep the cobwebs", tc1d: "Spiders, out! Sorry, spiders.", tr: "Lay a cozy rug", trd: "Something soft under the customers' feet.", ts: "Hang the shelves", tsd: "A place for jars, cups and little treasures.", tch: "Reading corner", tchd: "A comfy armchair for slow afternoons.", tf: "Hang a painting", tfd: "A little art makes it feel like home.", m0: "Move the old boxes", m0d: "Forty years of dust and junk.", m1: "Fix the ceiling", m1d: "Patch the holes before it rains!", m2: "Repair the floor", m2d: "Replace the broken wooden planks.", m3: "Fix the window", m3d: "Bring back the view of the lighthouse.", m4: "Restore the wallpaper", m4d: "Rose-colored, just like Grandma remembers.", m5: "Fireplace", m5d: "Warm and cozy again.", m6: "Bookcase", m6d: "Full of stories, old and new.", m7: "Chandelier", m7d: "Light up the grand room.", m8: "Sofa", m8d: "Room for the whole family.", m9: "Piano", m9d: "Grandma used to play here.", m10: "Mansion party!", m10d: "Invite the whole town and reveal the truth.", taskTitleM: "Mansion tasks", newArea: "New area unlocked!", areaMansion: "The Old Mansion is open! Restore it and uncover the family secret.", allDone2: "You restored the mansion! Chapter 3 is coming soon.", goThere: "Let's go!", dailyT: "Daily gift", dailyTx: "Come back every day for bigger gifts!", day: "Day", collect: "Collect", chestT: "Order chest!", chestTx: "You served 5 orders. Here is your reward!"
  },
  es: {
    play: 'Jugar', tasks: 'Tareas', map: 'Mapa', loading: 'Cargando…', tap: 'Tocá para jugar',
    serve: 'Servir', sell: 'Vender', level: 'Nivel', lvl: 'Nv',
    genHint: 'Tocalo para crear objetos · usa 1 de energía', itemHint: 'Nivel {l} de 8 · uní 2 para mejorarlo', maxHint: '¡Nivel máximo! Ideal para pedidos',
    lockHint: 'Uní un objeto igual al lado para liberarlo', emptyHint: 'Arrastrá 2 objetos iguales juntos para unirlos',
    boardFull: '¡El tablero está lleno! Uní o vendé objetos', newGen: '¡Nuevo en el tablero: {g}!',
    noEnergy: 'Sin energía', noEnergyTx: 'La energía se recarga 1 punto cada 2 minutos.', next: 'Próxima energía en {t}',
    watch: 'Ver video', buyEn: 'Comprar', free: 'Gratis', notReady: 'El video no está listo, probá en un rato',
    renovate: 'Renovar', needStars: 'Serví pedidos para ganar estrellas', taskTitle: 'Tareas del café', allDone: '¡El café quedó hermoso! El capítulo 2 llega pronto.',
    choose: 'Elegí un estilo', change: 'Tocá un mueble para cambiar su estilo',
    shop: 'Tienda', gemsT: 'Gemas', coinsT: 'Monedas', energyT: 'Energía', inApp: 'Las compras están disponibles en la app', bought: '¡Gracias!',
    notEnough: 'No tenés suficientes {x}', coinsW: 'monedas', gemsW: 'gemas',
    settings: 'Ajustes', music: 'Música', sound: 'Sonido', vibration: 'Vibración', language: 'Idioma', info: 'Info', help: 'Ayuda',
    levelUp: '¡Subiste de nivel!', levelUpTx: '¡Energía recargada y un regalo para vos!', ok: '¡Genial!', skip: 'Saltar ›', tapNext: 'tocá ›',
    cafe: 'El café de la abuela', mansion: 'La vieja mansión', soon: 'Muy pronto', mansionTx: 'Terminá el café para desbloquear la mansión y sus secretos.', mansionSoon: 'Capítulo 2: La mansión de la colina. ¡Nueva historia muy pronto!',
    go: 'Ir', helpTx: 'Tocá los productores para crear objetos. Arrastrá dos objetos iguales juntos para unirlos en uno mejor. Serví los pedidos de los vecinos para ganar estrellas y usalas para renovar el café y desbloquear la historia.',
    tut0: '¡Tocá la cafetera para crear un objeto!', tut1: '¡Arrastrá un objeto sobre otro igual para unirlos!', tut2: '¡Pedido listo! Tocá Servir para ganar estrellas ★', tut3: '¡Volvé al café y usá tus estrellas para renovarlo!',
    privacy: 'Política de privacidad', rateT: '¿Te gusta Gossip Town?', rateTx: '¡Tus 5 estrellas ayudan a Mia a mantener el café abierto y a que lleguen nuevos capítulos!', rateBtn: 'Calificar', later: 'Más tarde', version: 'Versión', chapter: 'Capítulo {n}',
    t0: 'Sacar la basura', t0d: 'Cajas, papeles y una silla rota por todos lados.',
    t1: 'Arreglar el piso', t1d: 'Reparar las tablas de madera rotas.',
    t2: 'Pintar las paredes', t2d: 'Rayas nuevas como las que tenía la abuela.',
    t3: 'Arreglar las ventanas', t3d: 'Que vuelva a entrar la luz del mar.',
    t4: 'Poner el mostrador', t4d: 'El corazón de todo café.',
    t5: 'Mesas y sillas', t5d: 'Un rincón cómodo para los vecinos.',
    t6: 'Lámparas y plantas', t6d: 'Luz cálida y algo de verde.',
    t7: 'Colgar el cartel', t7d: '¡Que se entere todo el puerto!',
    t8: '¡Gran reapertura!', t8d: 'Invitá a todo el pueblo.',
    tc1: "Sacar las telarañas", tc1d: "¡Afuera, arañas! Perdón, arañas.", tr: "Poner una alfombra", trd: "Algo suave bajo los pies de los clientes.", ts: "Colgar los estantes", tsd: "Un lugar para frascos, tazas y pequeños tesoros.", tch: "Rincón de lectura", tchd: "Un sillón cómodo para tardes tranquilas.", tf: "Colgar un cuadro", tfd: "Un poco de arte lo hace sentir como en casa.", m0: "Sacar las cajas viejas", m0d: "Cuarenta años de polvo y cachivaches.", m1: "Arreglar el techo", m1d: "¡Tapar los agujeros antes de que llueva!", m2: "Reparar el piso", m2d: "Cambiar las tablas de madera rotas.", m3: "Arreglar la ventana", m3d: "Que vuelva la vista del faro.", m4: "Restaurar el empapelado", m4d: "Color rosa, como lo recuerda la abuela.", m5: "Chimenea", m5d: "Cálida y acogedora otra vez.", m6: "Biblioteca", m6d: "Llena de historias, viejas y nuevas.", m7: "Araña de luz", m7d: "Que se ilumine el gran salón.", m8: "Sillón", m8d: "Lugar para toda la familia.", m9: "Piano", m9d: "La abuela tocaba acá.", m10: "¡Fiesta en la mansión!", m10d: "Invitá a todo el pueblo y revelá la verdad.", taskTitleM: "Tareas de la mansión", newArea: "¡Nueva zona desbloqueada!", areaMansion: "¡La vieja mansión está abierta! Restaurala y descubrí el secreto de la familia.", allDone2: "¡Restauraste la mansión! El capítulo 3 llega pronto.", goThere: "¡Vamos!", dailyT: "Regalo diario", dailyTx: "¡Volvé todos los días para regalos más grandes!", day: "Día", collect: "Recoger", chestT: "¡Cofre de pedidos!", chestTx: "Serviste 5 pedidos. ¡Acá está tu premio!"
  },
  pt: {
    play: 'Jogar', tasks: 'Tarefas', map: 'Mapa', loading: 'Carregando…', tap: 'Toque para jogar',
    serve: 'Servir', sell: 'Vender', level: 'Nível', lvl: 'Nv',
    genHint: 'Toque para criar itens · usa 1 de energia', itemHint: 'Nível {l} de 8 · junte 2 para melhorar', maxHint: 'Nível máximo! Ótimo para pedidos',
    lockHint: 'Junte um item igual ao lado para liberá-lo', emptyHint: 'Arraste 2 itens iguais juntos para combiná-los',
    boardFull: 'O tabuleiro está cheio! Combine ou venda itens', newGen: 'Novo no tabuleiro: {g}!',
    noEnergy: 'Sem energia', noEnergyTx: 'A energia recarrega 1 ponto a cada 2 minutos.', next: 'Próxima energia em {t}',
    watch: 'Ver vídeo', buyEn: 'Comprar', free: 'Grátis', notReady: 'O vídeo não está pronto, tente daqui a pouco',
    renovate: 'Reformar', needStars: 'Sirva pedidos para ganhar estrelas', taskTitle: 'Tarefas do café', allDone: 'O café ficou lindo! O capítulo 2 chega em breve.',
    choose: 'Escolha um estilo', change: 'Toque num móvel para trocar o estilo',
    shop: 'Loja', gemsT: 'Gemas', coinsT: 'Moedas', energyT: 'Energia', inApp: 'As compras estão disponíveis no app', bought: 'Obrigado!',
    notEnough: 'Você não tem {x} suficientes', coinsW: 'moedas', gemsW: 'gemas',
    settings: 'Ajustes', music: 'Música', sound: 'Som', vibration: 'Vibração', language: 'Idioma', info: 'Info', help: 'Ajuda',
    levelUp: 'Subiu de nível!', levelUpTx: 'Energia recarregada e um presente para você!', ok: 'Ótimo!', skip: 'Pular ›', tapNext: 'toque ›',
    cafe: 'O café da vovó', mansion: 'A velha mansão', soon: 'Em breve', mansionTx: 'Termine o café para desbloquear a mansão e seus segredos.', mansionSoon: 'Capítulo 2: A mansão da colina. Nova história em breve!',
    go: 'Ir', helpTx: 'Toque nos produtores para criar itens. Arraste dois itens iguais juntos para combiná-los em um melhor. Sirva os pedidos dos vizinhos para ganhar estrelas e use-as para reformar o café e desbloquear a história!',
    tut0: 'Toque na máquina de café para criar um item!', tut1: 'Arraste um item sobre outro igual para combiná-los!', tut2: 'Pedido pronto! Toque em Servir para ganhar estrelas ★', tut3: 'Volte ao café e use suas estrelas para reformar!',
    privacy: 'Política de privacidade', rateT: 'Está gostando de Gossip Town?', rateTx: 'Suas 5 estrelas ajudam a Mia a manter o café aberto e a trazer novos capítulos mais rápido!', rateBtn: 'Avaliar', later: 'Depois', version: 'Versão', chapter: 'Capítulo {n}',
    t0: 'Tirar o lixo', t0d: 'Caixas, papéis e uma cadeira quebrada por todo lado.',
    t1: 'Consertar o piso', t1d: 'Reparar as tábuas de madeira quebradas.',
    t2: 'Pintar as paredes', t2d: 'Listras novas como a vovó tinha.',
    t3: 'Consertar as janelas', t3d: 'Deixe a luz do mar entrar de novo.',
    t4: 'Colocar o balcão', t4d: 'O coração de todo café.',
    t5: 'Mesas e cadeiras', t5d: 'Um cantinho aconchegante para os vizinhos.',
    t6: 'Luminárias e plantas', t6d: 'Luz quentinha e um pouco de verde.',
    t7: 'Pendurar a placa', t7d: 'Que todo o porto fique sabendo!',
    t8: 'Grande reinauguração!', t8d: 'Convide a cidade toda.',
    tc1: "Tirar as teias de aranha", tc1d: "Fora, aranhas! Desculpa, aranhas.", tr: "Colocar um tapete", trd: "Algo macio sob os pés dos clientes.", ts: "Pendurar as prateleiras", tsd: "Um lugar para potes, xícaras e pequenos tesouros.", tch: "Cantinho de leitura", tchd: "Uma poltrona confortável para tardes tranquilas.", tf: "Pendurar um quadro", tfd: "Um pouco de arte deixa tudo com cara de casa.", m0: "Tirar as caixas velhas", m0d: "Quarenta anos de poeira e tralhas.", m1: "Consertar o teto", m1d: "Tapar os buracos antes que chova!", m2: "Reparar o piso", m2d: "Trocar as tábuas de madeira quebradas.", m3: "Consertar a janela", m3d: "Trazer de volta a vista do farol.", m4: "Restaurar o papel de parede", m4d: "Cor-de-rosa, como a vovó lembra.", m5: "Lareira", m5d: "Quentinha e aconchegante de novo.", m6: "Estante", m6d: "Cheia de histórias, antigas e novas.", m7: "Lustre", m7d: "Ilumine o grande salão.", m8: "Sofá", m8d: "Lugar para a família toda.", m9: "Piano", m9d: "A vovó tocava aqui.", m10: "Festa na mansão!", m10d: "Convide a cidade toda e revele a verdade.", taskTitleM: "Tarefas da mansão", newArea: "Nova área desbloqueada!", areaMansion: "A velha mansão está aberta! Restaure-a e descubra o segredo da família.", allDone2: "Você restaurou a mansão! O capítulo 3 chega em breve.", goThere: "Vamos!", dailyT: "Presente diário", dailyTx: "Volte todos os dias para presentes maiores!", day: "Dia", collect: "Pegar", chestT: "Baú de pedidos!", chestTx: "Você serviu 5 pedidos. Aqui está sua recompensa!"
  }
};

const WHO = {
  en: { mia: 'Mia', nora: 'Nora', rose: 'Grandma Rose', sam: 'Sam', victoria: 'Victoria', leo: 'Leo', biscuit: 'Biscuit', narr: '' },
  es: { mia: 'Mia', nora: 'Nora', rose: 'Abuela Rose', sam: 'Sam', victoria: 'Victoria', leo: 'Leo', biscuit: 'Biscuit', narr: '' },
  pt: { mia: 'Mia', nora: 'Nora', rose: 'Vovó Rose', sam: 'Sam', victoria: 'Victoria', leo: 'Leo', biscuit: 'Biscuit', narr: '' }
};

// story: [speaker, emotion|null, text]  — scene/drama set per block
const STORY = {
  tf: { scene: 'sc_boat', lines: {
    en: [["leo", 0, "Nice painting! Did you know your grandma used to paint my old boat every summer?"], ["mia", "surprised", "Really? I had no idea she painted!"], ["leo", 0, "Come sail with me tonight. I'll show you the best sunset in Seabright."], ["mia", "happy", "…Okay. Just one sunset."], ["nora", 0, "\"Just one sunset.\" Sure, Mia. The WHOLE harbor saw you two!"], ["biscuit", 0, "Meow!"]],
    es: [["leo", 0, "¡Lindo cuadro! ¿Sabías que tu abuela pintaba mi bote viejo todos los veranos?"], ["mia", "surprised", "¿En serio? ¡No sabía que pintaba!"], ["leo", 0, "Vení a navegar conmigo esta noche. Te muestro el mejor atardecer de Seabright."], ["mia", "happy", "…Bueno. Solo un atardecer."], ["nora", 0, "\"Solo un atardecer.\" Claro, Mia. ¡TODO el puerto los vio!"], ["biscuit", 0, "¡Miau!"]],
    pt: [["leo", 0, "Que quadro bonito! Sabia que sua avó pintava meu barco velho todo verão?"], ["mia", "surprised", "Sério? Eu nem sabia que ela pintava!"], ["leo", 0, "Venha velejar comigo hoje à noite. Vou te mostrar o pôr do sol mais lindo de Seabright."], ["mia", "happy", "…Tá bom. Só um pôr do sol."], ["nora", 0, "\"Só um pôr do sol.\" Sei, Mia. O porto INTEIRO viu vocês dois!"], ["biscuit", 0, "Miau!"]] } },
  m0: { drama: 1, lines: {
    en: [["narr", 0, "The old mansion on the hill. Nobody has opened these doors in forty years…"], ["mia", "surprised", "Grandma… it's huge! And so dusty!"], ["rose", 0, "I grew up here, sweetheart. Before the Hales took everything."], ["mia", "angry", "Took it? How?"], ["rose", 0, "Clean it up first. Some memories are hidden under the dust."], ["biscuit", 0, "Meow?"]],
    es: [["narr", 0, "La vieja mansión de la colina. Hace cuarenta años que nadie abre estas puertas…"], ["mia", "surprised", "Abuela… ¡es enorme! ¡Y tiene tanto polvo!"], ["rose", 0, "Yo crecí acá, cariño. Antes de que los Hale se quedaran con todo."], ["mia", "angry", "¿Se quedaron con todo? ¿Cómo?"], ["rose", 0, "Primero limpiemos. Hay recuerdos escondidos bajo el polvo."], ["biscuit", 0, "¿Miau?"]],
    pt: [["narr", 0, "A velha mansão da colina. Ninguém abre estas portas há quarenta anos…"], ["mia", "surprised", "Vovó… é enorme! E quanta poeira!"], ["rose", 0, "Eu cresci aqui, querida. Antes de os Hale ficarem com tudo."], ["mia", "angry", "Ficaram com tudo? Como?"], ["rose", 0, "Primeiro vamos limpar. Há lembranças escondidas debaixo da poeira."], ["biscuit", 0, "Miau?"]] } },
  m4: { scene: 'sc_letters', lines: {
    en: [["mia", "surprised", "Grandma, look! An old chest… full of love letters!"], ["rose", 0, "Oh my… I thought these were lost forever."], ["mia", "surprised", "They're signed… \"Edward Hale\"? Victoria's grandfather?!"], ["rose", 0, "We were in love, Mia. He promised this house to me. His family never forgave him."], ["nora", 0, "Hold on. Rose and old Mr. Hale?! This is the BIGGEST gossip in Seabright history!"], ["mia", "happy", "Nora! Not a word to anyone!"], ["nora", 0, "…I'll try. No promises."]],
    es: [["mia", "surprised", "¡Abuela, mirá! Un baúl viejo… ¡lleno de cartas de amor!"], ["rose", 0, "Ay… pensé que se habían perdido para siempre."], ["mia", "surprised", "Están firmadas… ¿\"Edward Hale\"? ¿¡El abuelo de Victoria?!"], ["rose", 0, "Estábamos enamorados, Mia. Él me prometió esta casa. Su familia nunca se lo perdonó."], ["nora", 0, "Esperen. ¿¡Rose y el viejo señor Hale?! ¡Es el chisme MÁS GRANDE de la historia de Seabright!"], ["mia", "happy", "¡Nora! ¡Ni una palabra a nadie!"], ["nora", 0, "…Voy a intentar. No prometo nada."]],
    pt: [["mia", "surprised", "Vovó, olha! Um baú velho… cheio de cartas de amor!"], ["rose", 0, "Ai… pensei que estivessem perdidas para sempre."], ["mia", "surprised", "Estão assinadas… \"Edward Hale\"? O avô da Victoria?!"], ["rose", 0, "Nós éramos apaixonados, Mia. Ele me prometeu esta casa. A família dele nunca o perdoou."], ["nora", 0, "Esperem. A Rose e o velho senhor Hale?! É a MAIOR fofoca da história de Seabright!"], ["mia", "happy", "Nora! Nem uma palavra a ninguém!"], ["nora", 0, "…Vou tentar. Não prometo nada."]] } },
  m8: { drama: 1, lines: {
    en: [["victoria", 0, "What are you doing in MY mansion?!"], ["mia", "angry", "It's not yours, Victoria. It never was."], ["victoria", 0, "I have the deed. Signed by my family. Stamped by the town."], ["leo", 0, "Funny. Half the harbor says that stamp is newer than my boat."], ["victoria", 0, "Gossip! Nothing but gossip!"], ["mia", "happy", "Then let's finish the house… and let the truth come out."]],
    es: [["victoria", 0, "¿¡Qué hacen en MI mansión?!"], ["mia", "angry", "No es tuya, Victoria. Nunca lo fue."], ["victoria", 0, "Tengo la escritura. Firmada por mi familia. Sellada por el pueblo."], ["leo", 0, "Qué gracioso. Medio puerto dice que ese sello es más nuevo que mi bote."], ["victoria", 0, "¡Chismes! ¡Nada más que chismes!"], ["mia", "happy", "Entonces terminemos la casa… y que salga la verdad."]],
    pt: [["victoria", 0, "O que vocês estão fazendo na MINHA mansão?!"], ["mia", "angry", "Ela não é sua, Victoria. Nunca foi."], ["victoria", 0, "Eu tenho a escritura. Assinada pela minha família. Carimbada pela cidade."], ["leo", 0, "Engraçado. Meio porto diz que esse carimbo é mais novo que o meu barco."], ["victoria", 0, "Fofoca! Nada além de fofoca!"], ["mia", "happy", "Então vamos terminar a casa… e deixar a verdade aparecer."]] } },
  m10: { scene: 'sc_gate', win: 1, lines: {
    en: [["narr", 0, "The whole town came to see the restored mansion…"], ["mia", "happy", "Victoria, look at this photo. Your grandfather and my grandma. In front of this house."], ["victoria", 0, "That's… impossible. Grandfather never talked about her."], ["rose", 0, "He wrote every week, dear. The letters are all here. The house was a gift of love."], ["victoria", 0, "…So the deed was a lie my family told for forty years."], ["leo", 0, "Maybe it's time to stop fighting and start over."], ["nora", 0, "Ladies and gentlemen, the gossip of the CENTURY! I need to sit down."], ["mia", "happy", "Welcome to the family mansion, everyone! And Victoria… you're welcome too."], ["narr", 0, "Chapter 3 is coming soon. Seabright still has plenty of secrets…"]],
    es: [["narr", 0, "Todo el pueblo vino a ver la mansión restaurada…"], ["mia", "happy", "Victoria, mirá esta foto. Tu abuelo y mi abuela. Frente a esta casa."], ["victoria", 0, "Eso… es imposible. El abuelo nunca habló de ella."], ["rose", 0, "Me escribía todas las semanas, querida. Las cartas están todas acá. La casa fue un regalo de amor."], ["victoria", 0, "…Entonces la escritura fue una mentira de mi familia durante cuarenta años."], ["leo", 0, "Capaz es hora de dejar de pelear y empezar de nuevo."], ["nora", 0, "¡Damas y caballeros, el chisme del SIGLO! Necesito sentarme."], ["mia", "happy", "¡Bienvenidos todos a la mansión de la familia! Y Victoria… vos también sos bienvenida."], ["narr", 0, "El capítulo 3 llega pronto. Seabright todavía guarda muchos secretos…"]],
    pt: [["narr", 0, "A cidade inteira veio ver a mansão restaurada…"], ["mia", "happy", "Victoria, olha esta foto. Seu avô e minha avó. Na frente desta casa."], ["victoria", 0, "Isso… é impossível. O vovô nunca falou dela."], ["rose", 0, "Ele escrevia toda semana, querida. As cartas estão todas aqui. A casa foi um presente de amor."], ["victoria", 0, "…Então a escritura foi uma mentira da minha família por quarenta anos."], ["leo", 0, "Talvez seja hora de parar de brigar e começar de novo."], ["nora", 0, "Senhoras e senhores, a fofoca do SÉCULO! Preciso me sentar."], ["mia", "happy", "Bem-vindos à mansão da família! E Victoria… você também é bem-vinda."], ["narr", 0, "O capítulo 3 chega em breve. Seabright ainda guarda muitos segredos…"]] } },
  intro: { scene: 'sc_arrival', lines: {
    en: [['narr', 0, 'Seabright. A tiny harbor town where everybody knows everybody\'s business…'],
         ['mia', 'surprised', 'Grandma\'s café… it\'s a total disaster!'],
         ['biscuit', 0, 'Meow!'],
         ['nora', 0, 'Mia?! You\'re really back! The whole town is already talking about you!'],
         ['mia', 'surprised', 'Already? I got here five minutes ago!'],
         ['nora', 0, 'Honey, this is Seabright. Gossip travels faster than the ferry.'],
         ['rose', 0, 'This café was my whole life, sweetheart. Now it\'s yours. Bring it back to life!'],
         ['mia', 'happy', 'I promise, Grandma. Let\'s get to work!']],
    es: [['narr', 0, 'Seabright. Un pueblito de puerto donde todos saben la vida de todos…'],
         ['mia', 'surprised', 'El café de la abuela… ¡es un desastre total!'],
         ['biscuit', 0, '¡Miau!'],
         ['nora', 0, '¿¡Mia?! ¡Volviste de verdad! ¡Todo el pueblo ya está hablando de vos!'],
         ['mia', 'surprised', '¿Ya? ¡Llegué hace cinco minutos!'],
         ['nora', 0, 'Querida, esto es Seabright. El chisme viaja más rápido que el ferry.'],
         ['rose', 0, 'Este café fue toda mi vida, cariño. Ahora es tuyo. ¡Devolvele la vida!'],
         ['mia', 'happy', 'Te lo prometo, abuela. ¡Manos a la obra!']],
    pt: [['narr', 0, 'Seabright. Uma cidadezinha de porto onde todo mundo sabe da vida de todo mundo…'],
         ['mia', 'surprised', 'O café da vovó… está um desastre total!'],
         ['biscuit', 0, 'Miau!'],
         ['nora', 0, 'Mia?! Você voltou mesmo! A cidade inteira já está falando de você!'],
         ['mia', 'surprised', 'Já? Eu cheguei faz cinco minutos!'],
         ['nora', 0, 'Querida, aqui é Seabright. A fofoca viaja mais rápido que a balsa.'],
         ['rose', 0, 'Este café foi a minha vida inteira, querida. Agora é seu. Traga ele de volta à vida!'],
         ['mia', 'happy', 'Eu prometo, vovó. Mãos à obra!']] } },
  t0: { lines: {
    en: [['sam', 0, 'Package for the new café owner! …So, is it true?'],
         ['mia', 'surprised', 'Is what true?'],
         ['sam', 0, 'That you came back to Seabright because of a broken heart!'],
         ['mia', 'angry', 'What?! Who told you that?'],
         ['sam', 0, 'Everyone! Gotta go, bye!'],
         ['nora', 0, 'Oops… that one might have been me.']],
    es: [['sam', 0, '¡Paquete para la nueva dueña del café! …Entonces, ¿es verdad?'],
         ['mia', 'surprised', '¿Qué cosa?'],
         ['sam', 0, '¡Que volviste a Seabright por un corazón roto!'],
         ['mia', 'angry', '¿¡Qué?! ¿Quién te dijo eso?'],
         ['sam', 0, '¡Todos! Me voy, ¡chau!'],
         ['nora', 0, 'Ups… eso capaz que lo conté yo.']],
    pt: [['sam', 0, 'Encomenda para a nova dona do café! …E aí, é verdade?'],
         ['mia', 'surprised', 'O que é verdade?'],
         ['sam', 0, 'Que você voltou para Seabright por causa de um coração partido!'],
         ['mia', 'angry', 'O quê?! Quem te contou isso?'],
         ['sam', 0, 'Todo mundo! Tenho que ir, tchau!'],
         ['nora', 0, 'Ops… talvez essa tenha sido eu.']] } },
  t2: { scene: 'sc_victoria', drama: 1, lines: {
    en: [['victoria', 0, 'So you\'re the granddaughter. Cute little paint job.'],
         ['mia', 'surprised', 'And you are…?'],
         ['victoria', 0, 'Victoria Hale. This old ruin sits on MY land. I have the papers to prove it.'],
         ['mia', 'angry', 'This café has been my family\'s for fifty years!'],
         ['victoria', 0, 'Then enjoy it while it lasts, darling.'],
         ['nora', 0, 'Psst… Victoria owns half the town. And she wants the other half.']],
    es: [['victoria', 0, 'Así que vos sos la nieta. Linda manito de pintura.'],
         ['mia', 'surprised', '¿Y vos sos…?'],
         ['victoria', 0, 'Victoria Hale. Esta ruina está en MI terreno. Tengo los papeles para probarlo.'],
         ['mia', 'angry', '¡Este café es de mi familia hace cincuenta años!'],
         ['victoria', 0, 'Entonces disfrutalo mientras dure, querida.'],
         ['nora', 0, 'Psst… Victoria es dueña de medio pueblo. Y quiere la otra mitad.']],
    pt: [['victoria', 0, 'Então você é a neta. Que pinturinha bonitinha.'],
         ['mia', 'surprised', 'E você é…?'],
         ['victoria', 0, 'Victoria Hale. Esta ruína está no MEU terreno. Tenho os papéis para provar.'],
         ['mia', 'angry', 'Este café é da minha família há cinquenta anos!'],
         ['victoria', 0, 'Então aproveite enquanto dura, querida.'],
         ['nora', 0, 'Psiu… a Victoria é dona de meia cidade. E quer a outra metade.']] } },
  t4: { scene: 'sc_leo', lines: {
    en: [['leo', 0, 'Welcome back, Mia. These are for the new café.'],
         ['mia', 'surprised', 'Leo?! You… grew a beard.'],
         ['leo', 0, 'And you still blush when you\'re nervous.'],
         ['mia', 'happy', 'I do not!'],
         ['leo', 0, 'I kept your grandma\'s old boat running while you were gone. Come sail with me sometime.'],
         ['nora', 0, 'Ohhh! The whole harbor is going to talk about THIS!']],
    es: [['leo', 0, 'Bienvenida de vuelta, Mia. Esto es para el café nuevo.'],
         ['mia', 'surprised', '¿¡Leo?! Te… dejaste la barba.'],
         ['leo', 0, 'Y vos seguís poniéndote colorada cuando estás nerviosa.'],
         ['mia', 'happy', '¡No es cierto!'],
         ['leo', 0, 'Cuidé el bote viejo de tu abuela mientras no estabas. Vení a navegar conmigo algún día.'],
         ['nora', 0, '¡Ohhh! ¡Todo el puerto va a hablar de ESTO!']],
    pt: [['leo', 0, 'Bem-vinda de volta, Mia. Estas são para o café novo.'],
         ['mia', 'surprised', 'Leo?! Você… deixou a barba crescer.'],
         ['leo', 0, 'E você ainda fica vermelha quando está nervosa.'],
         ['mia', 'happy', 'Não fico nada!'],
         ['leo', 0, 'Cuidei do barco velho da sua avó enquanto você estava fora. Venha velejar comigo um dia.'],
         ['nora', 0, 'Ohhh! O porto inteiro vai falar DISSO!']] } },
  t6: { drama: 1, lines: {
    en: [['rose', 0, 'Mia, dear… I saw Victoria\'s papers at the town hall.'],
         ['mia', 'sad', 'Are they real, Grandma? Will we lose the café?'],
         ['rose', 0, 'That signature at the bottom… I\'ve seen it before. A long, long time ago.'],
         ['mia', 'surprised', 'Grandma, what are you hiding?'],
         ['rose', 0, 'Old secrets, sweetheart. Finish the café first. Then I\'ll tell you everything.'],
         ['biscuit', 0, 'Meow…']],
    es: [['rose', 0, 'Mia, querida… vi los papeles de Victoria en la municipalidad.'],
         ['mia', 'sad', '¿Son de verdad, abuela? ¿Vamos a perder el café?'],
         ['rose', 0, 'Esa firma de abajo… ya la vi antes. Hace muchísimo tiempo.'],
         ['mia', 'surprised', 'Abuela, ¿qué me estás ocultando?'],
         ['rose', 0, 'Secretos viejos, cariño. Primero terminá el café. Después te cuento todo.'],
         ['biscuit', 0, 'Miau…']],
    pt: [['rose', 0, 'Mia, querida… eu vi os papéis da Victoria na prefeitura.'],
         ['mia', 'sad', 'São verdadeiros, vovó? Vamos perder o café?'],
         ['rose', 0, 'Aquela assinatura no final… eu já vi antes. Há muito, muito tempo.'],
         ['mia', 'surprised', 'Vovó, o que você está escondendo?'],
         ['rose', 0, 'Segredos antigos, querida. Termine o café primeiro. Depois eu te conto tudo.'],
         ['biscuit', 0, 'Miau…']] } },
  t8: { scene: 'sc_mia_wink', win: 1, lines: {
    en: [['narr', 0, 'The whole town came to the grand reopening…'],
         ['nora', 0, 'Best latte in Seabright! And I\'ve tried them ALL.'],
         ['sam', 0, 'Can I get a cupcake on the house? For the delivery boy?'],
         ['victoria', 0, 'Charming. But the truth is buried in the old mansion on the hill.'],
         ['mia', 'surprised', 'The Hale mansion?'],
         ['rose', 0, 'It was never a Hale mansion, Mia. It was OURS.'],
         ['mia', 'happy', 'Then that\'s where we\'re going next!']],
    es: [['narr', 0, 'Todo el pueblo vino a la gran reapertura…'],
         ['nora', 0, '¡El mejor latte de Seabright! Y los probé TODOS.'],
         ['sam', 0, '¿Me das un cupcake gratis? ¿Para el repartidor?'],
         ['victoria', 0, 'Encantador. Pero la verdad está enterrada en la vieja mansión de la colina.'],
         ['mia', 'surprised', '¿La mansión de los Hale?'],
         ['rose', 0, 'Nunca fue de los Hale, Mia. Era NUESTRA.'],
         ['mia', 'happy', '¡Entonces ahí vamos ahora!']],
    pt: [['narr', 0, 'A cidade inteira veio para a grande reinauguração…'],
         ['nora', 0, 'O melhor latte de Seabright! E eu já provei TODOS.'],
         ['sam', 0, 'Me dá um cupcake de cortesia? Para o entregador?'],
         ['victoria', 0, 'Encantador. Mas a verdade está enterrada na velha mansão da colina.'],
         ['mia', 'surprised', 'A mansão dos Hale?'],
         ['rose', 0, 'Nunca foi dos Hale, Mia. Era NOSSA.'],
         ['mia', 'happy', 'Então é para lá que vamos agora!']] } }
};

const AREAS = [
  { id: 'cafe', bg: 'bg_cafe', ruin: 'bg_cafe_ruin', mia: { x: 50, b: 13, w: 20 }, cat: { x: 37, b: 3, w: 14 }, tasks: [
    { id: 't0', cost: 2, img: 'task_clean', clean: 1 }, { id: 'tc1', cost: 2, img: 'ui_web', clean: 1 },
    { id: 't1', cost: 3, img: 'task_floor', clean: 1 }, { id: 't2', cost: 3, img: 'task_paint', clean: 1 },
    { id: 't3', cost: 3, img: 'task_window', clean: 1 }, { id: 't4', cost: 4, img: 'f_counter2', furn: 'counter' },
    { id: 'tr', cost: 4, img: 'f_rug2', furn: 'rug' }, { id: 't5', cost: 5, img: 'f_table2', furn: 'table' },
    { id: 'ts', cost: 5, img: 'f_shelf2', furn: 'shelf' }, { id: 't6', cost: 5, img: 'f_lamp2', furn: 'lamp' },
    { id: 'tch', cost: 6, img: 'f_chair2', furn: 'chair' }, { id: 'tf', cost: 6, img: 'f_frame2', furn: 'frame' },
    { id: 't7', cost: 6, img: 'f_sign2', furn: 'sign' }, { id: 't8', cost: 8, img: 'task_ribbon' }] },
  { id: 'mansion', bg: 'bg_mansion_in', ruin: 'bg_mansion_ruin', mia: { x: 31, b: 4, w: 20 }, cat: { x: 14, b: 3, w: 13 }, tasks: [
    { id: 'm0', cost: 5, img: 'task_clean', clean: 1 }, { id: 'm1', cost: 5, img: 'ui_web', clean: 1 },
    { id: 'm2', cost: 6, img: 'task_floor', clean: 1 }, { id: 'm3', cost: 6, img: 'task_window', clean: 1 },
    { id: 'm4', cost: 6, img: 'task_paint', clean: 1 }, { id: 'm5', cost: 7, img: 'f_fireplace2', furn: 'fireplace' },
    { id: 'm6', cost: 7, img: 'f_bookcase2', furn: 'bookcase' }, { id: 'm7', cost: 7, img: 'f_chandelier2', furn: 'chandelier' },
    { id: 'm8', cost: 8, img: 'f_sofa2', furn: 'sofa' }, { id: 'm9', cost: 8, img: 'f_piano2', furn: 'piano' },
    { id: 'm10', cost: 10, img: 'task_party' }] }
];
// furniture spots (% of room): x center, b bottom or t top, w width, z optional
const FURN = {
  counter: [{ x: 31, b: 28, w: 54 }], table: [{ x: 66, b: 8, w: 40 }],
  lamp: [{ x: 14, b: 37, w: 17 }, { x: 84, b: 30, w: 15 }], sign: [{ x: 50, t: 11, w: 30 }],
  rug: [{ x: 52, b: 6, w: 60, z: 5 }], shelf: [{ x: 83, t: 27, w: 17 }], chair: [{ x: 16, b: 9, w: 28 }], frame: [{ x: 13, t: 21, w: 12 }],
  fireplace: [{ x: 22, b: 35, w: 26 }], bookcase: [{ x: 67, b: 35, w: 17 }], chandelier: [{ x: 43, t: 5, w: 26 }],
  sofa: [{ x: 43, b: 14, w: 54 }], piano: [{ x: 75, b: 2, w: 44 }]
};
const FURN_AREA = {}; AREAS.forEach((a, i) => a.tasks.forEach(tk => { if (tk.furn) FURN_AREA[tk.furn] = i; }));
const curArea = () => AREAS[S.area] || null;
const curTask = () => { const a = curArea(); return a && a.tasks[S.task]; };
const prog = () => AREAS.slice(0, S.area).reduce((n, a) => n + a.tasks.length, 0) + (curArea() ? S.task : 0);
const SHOP = {
  gems: [{ id: 'gems_80', n: 80, img: 'shop_gem1', pr: 'US$ 0.99' }, { id: 'gems_500', n: 500, img: 'shop_gem2', pr: 'US$ 4.99' }, { id: 'gems_1200', n: 1200, img: 'shop_gem3', pr: 'US$ 9.99' }],
  coins: [{ id: 'c1', n: 500, img: 'shop_coin1', cost: 10 }, { id: 'c2', n: 1500, img: 'shop_coin2', cost: 25 }, { id: 'c3', n: 5000, img: 'shop_coin3', cost: 70 }],
  energy: [{ id: 'e1', n: 30, img: 'shop_en1', coins: 200 }, { id: 'e2', n: 100, img: 'shop_en2', cost: 20 }, { id: 'e3', n: 300, img: 'shop_en3', cost: 50 }]
};

/* ---------------- state ---------------- */
let LANG = 'en';
let S;
const SAVE_KEY = 'gt_save_v1';
function defState() {
  const nl = (navigator.language || 'en').slice(0, 2);
  return { v: 1, coins: 100, gems: 20, stars: 0, xp: 0, lvl: 1, en: MAXEN, enT: Date.now(), board: null, orders: [], orderN: 0,
    task: 0, area: 0, viewA: 0, furn: {}, dayLast: '', streak: 0, chestN: 0, mig2: 1, seen: {}, tut: 0, mus: 1, snd: 1, vib: 1, lang: ['es', 'pt'].includes(nl) ? nl : 'en', adT: 0, rated: 0 };
}
function load() {
  try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); if (j && j.v === 1) return Object.assign(defState(), j); } catch (e) {}
  return defState();
}
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }, 250); }
S = load(); LANG = S.lang;
if (!S.mig2) { // old save from the 9-task café
  const OLD = ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'];
  const ids = AREAS[0].tasks.map(x => x.id);
  S.task = S.task >= OLD.length ? ids.length : ids.indexOf(OLD[S.task]);
  if (S.task >= ids.length) { S.area = 1; S.task = 0; }
  S.viewA = S.area; S.mig2 = 1;
}
const t = (k, o) => { let s = (TX[LANG] && TX[LANG][k]) || TX.en[k] || k; if (o) for (const p in o) s = s.replace('{' + p + '}', o[p]); return s; };
const iname = it => it.g ? NAMES[LANG].gen[it.g] : NAMES[LANG][it.c][it.l - 1];
const isrc = it => 'img/' + (it.g ? 'gen_' + it.g : it.c + it.l) + '.webp';
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];

/* ---------------- audio ---------------- */
const SND = {};
const SNDS = ['toque', 'tic1', 'tic2', 'tic3', 'brillo', 'wow', 'whoosh', 'moneda', 'lluvia_monedas', 'cofre', 'premio', 'premio_grande', 'victoria', 'jackpot', 'martillo1', 'martillo2', 'clic', 'boton', 'carta', 'pierde', 'miau'];
let actx = null; const buf = {};
function initAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  SNDS.forEach(n => fetch('snd/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b)).then(d => { buf[n] = d; }).catch(() => {}));
}
function snd(n, vol = 1, len) {
  if (!S.snd || !actx || !buf[n]) return;
  try {
    if (actx.state === 'suspended') actx.resume();
    const s = actx.createBufferSource(); s.buffer = buf[n];
    const g = actx.createGain(); g.gain.value = vol; s.connect(g); g.connect(actx.destination);
    s.start(0, 0, len);
  } catch (e) {}
}
const music = new Audio(); music.loop = true; music.volume = 0.45; let curMus = '', musFade = 0;
function playMusic(n) {
  if (n === curMus && !music.paused) return;
  curMus = n;
  if (!S.mus) { music.pause(); return; }
  clearInterval(musFade);
  const start = () => { music.src = 'mus/' + n + '.mp3'; music.loop = n !== 'win'; music.volume = 0.45; music.play().catch(() => {}); };
  if (!music.paused && music.src) {
    musFade = setInterval(() => { music.volume = Math.max(0, music.volume - 0.06); if (music.volume <= 0.01) { clearInterval(musFade); start(); } }, 40);
  } else start();
}
function ting(i = 0) {
  if (!S.snd || !actx) return;
  try {
    const t0 = actx.currentTime + 0.01; const base = 1760 * Math.pow(2, (i % 3) / 12);
    [base, base * 1.5].forEach((f, k) => {
      const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
      const st = t0 + k * 0.045; g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.05, st + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.28);
      o.connect(g); g.connect(actx.destination); o.start(st); o.stop(st + 0.3);
    });
  } catch (e) {}
}
function chime() {
  if (!S.snd || !actx) return;
  try {
    const t0 = actx.currentTime + 0.02;
    [1046.5, 1318.5, 1568, 2093].forEach((f, k) => {
      const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
      const st = t0 + k * 0.11; g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.045, st + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.6);
      o.connect(g); g.connect(actx.destination); o.start(st); o.stop(st + 0.65);
    });
  } catch (e) {}
}
let screenMus = 'cafe';
document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); else if (S.mus && curMus) music.play().catch(() => {}); });
const vib = ms => { if (S.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

/* ---------------- helpers ---------------- */
function toast(m, ms = 1800) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); }
function center(el) { const r = el.getBoundingClientRect(), a = $('#app').getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width }; }
function fly(src, from, to, n = 1, done, each) {
  const fx = $('#fx');
  for (let i = 0; i < n; i++) {
    const im = document.createElement('img'); im.src = src; im.className = 'fly'; fx.appendChild(im);
    const ox = (Math.random() - .5) * 50, oy = (Math.random() - .5) * 40;
    im.animate([{ left: from.x + 'px', top: from.y + 'px', transform: 'translate(-50%,-50%) scale(.6)' },
                { left: from.x + ox + 'px', top: from.y + oy + 'px', transform: 'translate(-50%,-50%) scale(1.1)', offset: .3 },
                { left: to.x + 'px', top: to.y + 'px', transform: 'translate(-50%,-50%) scale(.7)' }],
               { duration: 700 + i * 70, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { im.remove(); each && each(i); if (i === n - 1 && done) done(); };
  }
}
function burst(p, src = 'fx_burst', size = 90) {
  const im = document.createElement('img'); im.src = 'img/' + src + '.webp'; im.className = 'burst';
  im.style.cssText = `left:${p.x}px;top:${p.y}px;width:${size}px`; $('#fx').appendChild(im); setTimeout(() => im.remove(), 650);
}
function floatTxt(p, txt) { const d = document.createElement('div'); d.className = 'float'; d.textContent = txt; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; $('#fx').appendChild(d); setTimeout(() => d.remove(), 1000); }
function fmtT(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function applyT() { document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); document.documentElement.lang = LANG; }

/* ---------------- energy / currencies ---------------- */
function tickEnergy() {
  if (S.en >= MAXEN) { S.enT = Date.now(); return; }
  const n = Math.floor((Date.now() - S.enT) / REGEN);
  if (n > 0) { S.en = Math.min(MAXEN, S.en + n); S.enT += n * REGEN; if (S.en >= MAXEN) S.enT = Date.now(); save(); }
}
const xpNeed = () => 10 + S.lvl * 10;
function pillsHTML(withStars) {
  const enTx = S.en >= MAXEN ? '' : `<small>${fmtT(REGEN - (Date.now() - S.enT))}</small>`;
  return `<div class="pill lv">${t('lvl')} ${S.lvl}</div>` +
    (withStars ? `<div class="pill" data-k="stars"><img src="img/ic_star.webp">${S.stars}</div>` : '') +
    `<button class="pill" data-k="en" data-shop="energy"><img src="img/ic_energy.webp">${S.en}${enTx}<span class="plus">+</span></button>` +
    `<button class="pill" data-k="coins" data-shop="coins"><img src="img/ic_coin.webp">${S.coins}<span class="plus">+</span></button>` +
    `<button class="pill" data-k="gems" data-shop="gems"><img src="img/ic_gem.webp">${S.gems}<span class="plus">+</span></button>`;
}
function renderPills() {
  $('#cPills').innerHTML = pillsHTML(true);
  $('#bPills').innerHTML = `<div class="pill chp"><img src="img/ch_chest1.webp">${S.chestN || 0}/5</div>` + pillsHTML(false);
  $('#mPills').innerHTML = pillsHTML(true);
  const n = curTask() && S.stars >= curTask().cost ? '!' : '';
  $('#cTaskN').textContent = n;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-shop]'); if (b) { snd('tic1', .35); openShop(); } });
function pillPos(k) { const scr = document.querySelector('.screen.on'); const el = scr && scr.querySelector(`[data-k="${k}"]`); return el ? center(el) : { x: 300, y: 30 }; }
function addXP(n) {
  S.xp += n;
  while (S.xp >= xpNeed()) { S.xp -= xpNeed(); S.lvl++; levelUp(); }
}

/* ---------------- board ---------------- */
let B, sel = -1, cs = 48;
const idx = (r, c) => r * COLS + c;
const rc = i => [Math.floor(i / COLS), i % COLS];
function unlockedChains() { return CHAINS.filter(c => GEN_AFTER[c] < prog()); }
function newBoard() {
  const b = Array(N).fill(null);
  const lockPool = ['coffee', 'bakery', 'coffee', 'bakery', 'tools', 'flower'];
  for (let i = 0; i < N; i++) {
    const [r, c] = rc(i);
    if (r < 2 || r > 6 || ((r === 2 || r === 6) && (c === 0 || c === 6))) b[i] = { c: pick(lockPool), l: 1 + (Math.random() < .55 ? 0 : Math.random() < .7 ? 1 : 2), lk: 1 };
  }
  b[idx(4, 2)] = { g: 'coffee' }; b[idx(4, 4)] = { g: 'bakery' };
  b[idx(3, 3)] = { c: 'coffee', l: 1 }; b[idx(5, 3)] = { c: 'bakery', l: 1 };
  return b;
}
function ensureGens() {
  unlockedChains().forEach(ch => {
    if (B.some(x => x && x.g === ch)) return;
    let best = -1, bd = 1e9;
    for (let i = 0; i < N; i++) { if (B[i]) continue; const [r, c] = rc(i), d = Math.abs(r - 4) + Math.abs(c - 3); if (d < bd) { bd = d; best = i; } }
    if (best < 0) for (let i = 0; i < N; i++) { if (B[i] && B[i].lk) { const [r, c] = rc(i), d = Math.abs(r - 4) + Math.abs(c - 3); if (d < bd) { bd = d; best = i; } } }
    if (best < 0) for (let i = 0; i < N; i++) if (B[i] && B[i].c && !B[i].lk) { best = i; break; }
    if (best >= 0) { B[best] = { g: ch }; S.newGen = ch; }
  });
}
function buildBoard() {
  const bd = $('#bd'); bd.innerHTML = '';
  for (let i = 0; i < N; i++) {
    const d = document.createElement('div'); const [r, c] = rc(i);
    d.className = 'c' + ((r + c) % 2 ? ' alt' : ''); d.dataset.i = i; bd.appendChild(d);
  }
}
function needSet() {
  // board indexes that satisfy current orders
  const used = new Set();
  S.orders.forEach(o => o.it.forEach(w => {
    for (let i = 0; i < N; i++) { const x = B[i]; if (x && !x.lk && x.c === w.c && x.l === w.l && !used.has(i)) { used.add(i); break; } }
  }));
  return used;
}
function renderCell(i, need) {
  const d = $('#bd').children[i]; if (!d) return;
  const x = B[i]; const [r, c] = rc(i);
  d.className = 'c' + ((r + c) % 2 ? ' alt' : '') + (x && x.lk ? ' lk' : '') + (x && x.g ? ' g' : '') + (i === sel ? ' sel' : '') + (need && need.has(i) ? ' need' : '') + (x && x.l === 8 ? ' max' : '') + (x && x.hide ? ' hide' : '');
  const src = x ? isrc(x) : '';
  let im = d.querySelector('.it');
  if (!x) { if (im) im.remove(); return; }
  if (!im) { im = document.createElement('img'); im.className = 'it'; im.alt = ''; d.appendChild(im); }
  if (im.getAttribute('src') !== src) im.src = src;
}
function renderBoard() { const need = needSet(); for (let i = 0; i < N; i++) renderCell(i, need); renderOrders(); renderInfo(); }
function layoutBoard() {
  const scr = $('#board'); const H = scr.clientHeight, W = scr.clientWidth;
  const top = (parseFloat(getComputedStyle($('.orders')).top) || 62) + 78;
  const bottom = 84 + 8;
  cs = Math.floor(Math.min((W - 24 - 12) / COLS - 2, (H - top - bottom - 24) / ROWS - 2));
  cs = Math.max(30, Math.min(cs, 74));
  document.documentElement.style.setProperty('--cs', cs + 'px');
  const bw = $('#bwrap'); bw.style.top = top + 'px'; bw.style.bottom = bottom + 'px';
}
function cellAt(x, y) {
  const el = document.elementFromPoint(x, y); const c = el && el.closest && el.closest('.c');
  return c ? +c.dataset.i : -1;
}
function unlockAround(i) {
  const [r, c] = rc(i); let any = false;
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
    const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) return;
    const j = idx(rr, cc); if (B[j] && B[j].lk) { delete B[j].lk; any = true; const p = center($('#bd').children[j]); burst(p, 'fx_cloud', cs * 1.4); }
  });
  if (any) snd('brillo', .6);
}
function doMerge(from, to) {
  const a = B[from], b = B[to];
  B[from] = null; B[to] = { c: a.c, l: a.l + 1 };
  unlockAround(to);
  sel = to;
  const p = center($('#bd').children[to]);
  burst(p, a.l + 1 >= 6 ? 'fx_stars' : 'fx_burst', cs * 1.8);
  snd(a.l + 1 >= 7 ? 'wow' : a.l + 1 >= 5 ? 'brillo' : 'toque', .9); vib(18);
  addXP(a.l + 1 >= 5 ? 1 : 0);
  if (S.tut === 1) { S.tut = 2; }
  save(); renderBoard();
  const d = $('#bd').children[to]; d.classList.add('pop'); setTimeout(() => d.classList.remove('pop'), 460);
  tutUpdate();
}
function drop(from, to) {
  if (to < 0 || to === from) { renderBoard(); return; }
  const a = B[from], b = B[to];
  if (!b) { B[to] = a; B[from] = null; sel = to; snd('whoosh', .5); }
  else if (a.c && b.c && a.c === b.c && a.l === b.l && a.l < 8) { doMerge(from, to); return; }
  else if (!b.lk) { B[to] = a; B[from] = b; sel = to; snd('whoosh', .5); }
  save(); renderBoard();
}
function nearestEmpty(i) {
  const [r0, c0] = rc(i); let best = -1, bd = 1e9;
  for (let j = 0; j < N; j++) { if (B[j]) continue; const [r, c] = rc(j); const d = Math.hypot(r - r0, c - c0) + Math.random() * .01; if (d < bd) { bd = d; best = j; } }
  return best;
}
function produce(i) {
  const g = B[i].g; tickEnergy();
  if (S.en <= 0) { noEnergy(); return; }
  const j = nearestEmpty(i);
  if (j < 0) { toast(t('boardFull')); snd('pierde', .2); return; }
  S.en--; if (S.en === MAXEN - 1) S.enT = Date.now();
  const l = Math.random() < .18 ? 2 : 1;
  B[j] = { c: g, l };
  const from = center($('#bd').children[i]), to = center($('#bd').children[j]);
  const gc = $('#bd').children[i]; gc.classList.add('pop'); setTimeout(() => gc.classList.remove('pop'), 460);
  B[j].hide = 1; renderBoard();
  const fx = $('#fx'); const im = document.createElement('img'); im.src = isrc(B[j]); im.className = 'fly'; im.style.width = im.style.height = cs * .9 + 'px'; fx.appendChild(im);
  im.animate([{ left: from.x + 'px', top: from.y + 'px', transform: 'translate(-50%,-50%) scale(.4)' }, { left: (from.x + to.x) / 2 + 'px', top: Math.min(from.y, to.y) - 30 + 'px', transform: 'translate(-50%,-50%) scale(1)', offset: .5 }, { left: to.x + 'px', top: to.y + 'px', transform: 'translate(-50%,-50%) scale(1)' }], { duration: 330, easing: 'ease-out' }).onfinish = () => { im.remove(); if (B[j]) delete B[j].hide; renderCell(j, needSet()); };
  snd(pick(['tic1', 'tic2', 'tic3']), .8); vib(8);
  if (S.tut === 0) { S.tut = 1; tutUpdate(); }
  save(); renderPills();
}

/* drag & tap */
let drag = null;
function bdDown(e) {
  const i = cellAt(e.clientX, e.clientY); if (i < 0) return;
  initAudio();
  drag = { i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
}
function bdMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const x = B[drag.i];
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;
    if (!x || x.lk) { drag = null; return; }
    drag.on = true; sel = drag.i;
    const g = document.createElement('img'); g.src = isrc(x); g.className = 'ghost'; g.style.width = g.style.height = cs * 1.05 + 'px';
    $('#fx').appendChild(g); drag.g = g;
    $('#bd').children[drag.i].classList.add('hide'); renderInfo();
  }
  const a = $('#app').getBoundingClientRect();
  drag.g.style.left = e.clientX - a.left + 'px'; drag.g.style.top = e.clientY - a.top + 'px';
}
function bdUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (d.on) {
    d.g.remove(); $('#bd').children[d.i].classList.remove('hide');
    drop(d.i, cellAt(e.clientX, e.clientY));
  } else tapCell(d.i);
}
function tapCell(i) {
  const x = B[i];
  if (x && x.g) { sel = i; produce(i); renderInfo(); return; }
  sel = x ? i : -1; snd('tic1', .35); renderBoard();
}
function renderInfo() {
  const el = $('#info'); const x = sel >= 0 ? B[sel] : null;
  if (!x) { el.innerHTML = `<img class="ii" src="img/ch_biscuit.webp"><div class="tx"><b>${t('cafe')}</b><small>${t('emptyHint')}</small></div>`; return; }
  const hint = x.g ? t('genHint') : x.lk ? t('lockHint') : x.l === 8 ? t('maxHint') : t('itemHint', { l: x.l });
  const sell = !x.g && !x.lk ? `<button class="btn org sm" id="sellB">${t('sell')} <img src="img/ic_coin.webp">${sellVal(x)}</button>` : '';
  el.innerHTML = `<img class="ii" src="${isrc(x)}"><div class="tx"><b>${iname(x)}</b><small>${hint}</small></div>${sell}`;
  const sb = $('#sellB'); if (sb) sb.onclick = () => {
    const p = center($('#bd').children[sel]); B[sel] = null; S.coins += sellVal(x);
    fly('img/ic_coin.webp', p, pillPos('coins'), 3, () => renderPills(), ting); sel = -1; save(); renderBoard();
  };
}
const sellVal = x => Math.pow(2, x.l - 1);

/* ---------------- orders ---------------- */
function genOrder() {
  const scripted = [[{ c: 'coffee', l: 2 }], [{ c: 'bakery', l: 2 }], [{ c: 'coffee', l: 3 }], [{ c: 'bakery', l: 3 }, { c: 'coffee', l: 2 }]];
  let it;
  if (S.orderN < scripted.length) it = scripted[S.orderN];
  else {
    const ch = unlockedChains();
    const maxL = Math.min(7, 2 + Math.floor(S.lvl / 2) + (prog() >= 7 ? 1 : 0) + (prog() >= 18 ? 1 : 0));
    const minL = Math.max(2, maxL - 3);
    const n = S.lvl >= 3 && Math.random() < .45 ? 2 : 1;
    it = []; const used = [];
    for (let k = 0; k < n; k++) {
      let c = pick(ch); if (used.includes(c) && ch.length > 1) c = pick(ch.filter(z => !used.includes(z))); used.push(c);
      const r = Math.random(); const l = minL + Math.floor(r * r * (maxL - minL + 1));
      it.push({ c, l });
    }
  }
  const busy = S.orders.map(o => o.p);
  const p = pick(PEOPLE.filter(x => !busy.includes(x)));
  const maxl = Math.max(...it.map(w => w.l));
  const coins = it.reduce((s, w) => s + w.l * w.l * 3 + 4, 0);
  const stars = 1 + (it.length > 1 ? 1 : 0) + (maxl >= 5 ? 1 : 0);
  S.orderN++;
  return { p, it, coins, stars, id: S.orderN };
}
function fillOrders() { while (S.orders.length < 3) S.orders.push(genOrder()); }
function orderReady(o) {
  const used = new Set();
  return o.it.map(w => { for (let i = 0; i < N; i++) { const x = B[i]; if (x && !x.lk && !x.hide && x.c === w.c && x.l === w.l && !used.has(i)) { used.add(i); return i; } } return -1; });
}
function renderOrders() {
  const el = $('#orders');
  el.innerHTML = S.orders.map((o, k) => {
    const rd = orderReady(o); const ok = rd.every(i => i >= 0);
    return `<div class="ord${ok ? ' ready' : ''}" data-o="${k}"><img class="pt" src="img/pt_${o.p}.webp" alt="">
      <div class="its">${o.it.map((w, j) => `<div class="oi${rd[j] >= 0 ? ' ok' : ''}"><img src="img/${w.c}${w.l}.webp" alt=""></div>`).join('')}</div>
      ${ok ? `<button class="btn" data-serve="${k}">${t('serve')}</button>` : `<div class="rw"><span><img src="img/ic_star.webp">${o.stars}</span><span><img src="img/ic_coin.webp">${o.coins}</span></div>`}</div>`;
  }).join('');
  el.querySelectorAll('[data-serve]').forEach(b => b.onclick = () => serve(+b.dataset.serve));
  el.querySelectorAll('.ord').forEach(d => d.onclick = e => {
    if (e.target.closest('[data-serve]')) return;
    const o = S.orders[+d.dataset.o]; const rd = orderReady(o); const k = rd.find(i => i >= 0);
    if (k !== undefined && k >= 0) { sel = k; renderBoard(); }
    else { const w = o.it[0]; sel = -1; renderBoard(); $('#info').innerHTML = `<img class="ii" src="img/${w.c}${w.l}.webp"><div class="tx"><b>${NAMES[LANG][w.c][w.l - 1]}</b><small>${t('itemHint', { l: w.l })}</small></div>`; }
  });
}
function serve(k) {
  const o = S.orders[k]; const rd = orderReady(o); if (rd.some(i => i < 0)) return;
  const card = $('#orders').children[k]; const cp = center(card);
  rd.forEach(i => { const p = center($('#bd').children[i]); fly(isrc(B[i]), p, cp, 1); B[i] = null; });
  sel = -1;
  S.orders.splice(k, 1);
  S.coins += o.coins; S.stars += o.stars;
  setTimeout(() => {
    fly('img/ic_coin.webp', cp, pillPos('coins'), 4, () => renderPills(), ting);
    fly('img/ic_star.webp', cp, { x: center($('#bBack')).x, y: center($('#bBack')).y }, o.stars);
    floatTxt(cp, '+' + o.stars + '★');
  }, 350);
  snd('brillo', .35); vib(25);
  addXP(o.stars * 3);
  if (S.tut === 2 || S.tut < 3) { S.tut = 3; }
  S.chestN = (S.chestN || 0) + 1; if (S.chestN >= 5) { S.chestN = 0; orderChest(); }
  fillOrders(); save();
  setTimeout(() => { renderBoard(); renderPills(); tutUpdate(); }, 380);
}

/* ---------------- tutorial ---------------- */
function tutUpdate() {
  const el = $('#tut'); let k = '';
  if (S.tut === 0) k = 'tut0'; else if (S.tut === 1) k = 'tut1'; else if (S.tut === 2) k = 'tut2';
  else if (S.tut === 3 && prog() === 0 && S.stars >= curTask().cost) k = 'tut3';
  if (S.tut === 2 && !S.orders.some(o => orderReady(o).every(i => i >= 0))) k = '';
  if (k) { $('#tutTxt').textContent = t(k); el.classList.add('on'); } else el.classList.remove('on');
}

/* ---------------- energy popups ---------------- */
function noEnergy() {
  snd('pierde', .2);
  const left = REGEN - (Date.now() - S.enT);
  popup(t('noEnergy'), `<img class="bigimg" src="img/mia_tired.webp" style="width:70%;max-width:240px"><p>${t('noEnergyTx')}</p><p class="muted">${t('next', { t: fmtT(left) })}</p>
    <div class="row"><button class="btn pink" id="enAd">${t('watch')} +20 <img src="img/ic_energy.webp"></button>
    <button class="btn org" id="enBuy">+30 <img src="img/ic_energy.webp"> · ${SHOP.energy[0].coins} <img src="img/ic_coin.webp"></button></div>
    <div class="row"><button class="btn" id="enShop"><img src="img/st_shop.webp">${t('shop')} · <img src="img/shop_en3.webp"> <img src="img/shop_gem2.webp"></button></div>`);
  $('#enShop').onclick = () => { snd('tic1', .35); openShop(); };
  $('#enAd').onclick = () => adReward(() => { S.en += 20; save(); renderPills(); closePop(); toast('+20 ⚡'); snd('premio'); });
  $('#enBuy').onclick = () => { buyItem(SHOP.energy[0]); closePop(); };
}
function adReward(cb) {
  if (typeof window.rewardVideo === 'function') { window.rewardVideo().then(ok => ok && cb()); return; }
  // web: simple cooldown so it can't be abused
  if (Date.now() - S.adT < 60000) { toast(t('notReady')); return; }
  S.adT = Date.now(); cb();
}

/* ---------------- popups ---------------- */
function popup(title, html, cls = '', onClose) {
  const p = $('#pop'); p.innerHTML = `<div class="card ${cls}"><button class="x" aria-label="close"></button><h2>${title}</h2>${html}</div>`;
  p.classList.add('on');
  p.querySelector('.x').onclick = () => { snd('tic1', .35); closePop(); onClose && onClose(); };
  p._close = onClose;
}
function closePop() { const p = $('#pop'); p.classList.remove('on'); p.innerHTML = ''; }
$('#pop').addEventListener('pointerdown', e => { if (e.target.id === 'pop') { const c = $('#pop')._close; closePop(); c && c(); } });

function openShop() {
  const pr = id => (window.gtPrices && window.gtPrices[id]) || SHOP.gems.find(g => g.id === id).pr;
  const sec = (title, arr, fn) => `<h3>${title}</h3><div class="sgrid">${arr.map(fn).join('')}</div>`;
  popup(t('shop'), `<div class="shop">
    ${sec(t('gemsT'), SHOP.gems, g => `<div class="sitem"><img src="img/${g.img}.webp"><b>${g.n} 💎</b><button class="btn" data-buy="${g.id}">${pr(g.id)}</button></div>`)}
    <div class="row"><button class="btn pink sm" id="freeGems">${t('watch')} · ${t('free')} +5 <img src="img/ic_gem.webp"></button></div>
    ${sec(t('coinsT'), SHOP.coins, g => `<div class="sitem"><img src="img/${g.img}.webp"><b>${g.n}</b><button class="btn org" data-buy="${g.id}">${g.cost} <img src="img/ic_gem.webp"></button></div>`)}
    ${sec(t('energyT'), SHOP.energy, g => `<div class="sitem"><img src="img/${g.img}.webp"><b>+${g.n} ⚡</b><button class="btn org" data-buy="${g.id}">${g.coins ? g.coins + ' <img src="img/ic_coin.webp">' : g.cost + ' <img src="img/ic_gem.webp">'}</button></div>`)}
  </div>`, 'shop');
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const id = b.dataset.buy; const all = [...SHOP.gems, ...SHOP.coins, ...SHOP.energy]; buyItem(all.find(x => x.id === id), b);
  });
  $('#freeGems').onclick = () => adReward(() => { S.gems += 5; save(); renderPills(); toast('+5 💎'); snd('premio'); });
}
function buyItem(it, btn) {
  const p = btn ? center(btn) : { x: 200, y: 300 };
  if (it.pr) { // real money
    if (typeof window.gtBuy !== 'function') { toast(t('inApp')); return; }
    window.gtBuy(it.id).then(ok => { if (ok) { grant(it.id); } });
    return;
  }
  if (it.coins) { if (S.coins < it.coins) { toast(t('notEnough', { x: t('coinsW') })); snd('pierde', .2); return; } S.coins -= it.coins; }
  else { if (S.gems < it.cost) { toast(t('notEnough', { x: t('gemsW') })); snd('pierde', .2); return; } S.gems -= it.cost; }
  if (it.id[0] === 'c') { S.coins += it.n; fly('img/ic_coin.webp', p, pillPos('coins'), 5, renderPills, ting); }
  else { S.en += it.n; fly('img/ic_energy.webp', p, pillPos('en'), 4, renderPills); snd('premio'); }
  save(); renderPills(); toast(t('bought'));
}
function grant(id) {
  const g = SHOP.gems.find(x => x.id === id); if (!g) return;
  S.gems += g.n; save(); renderPills(); snd('premio_grande'); toast('+' + g.n + ' 💎');
}
window.gtGrant = grant;

function openSettings() {
  const ic = (k, on) => `img/st_${k}_${on ? 'on' : 'off'}.webp`;
  const langName = { en: 'English', es: 'Español', pt: 'Português' };
  popup(t('settings'), `<div class="set">
    <button id="sMus"><img src="${ic('music', S.mus)}">${t('music')}</button>
    <button id="sSnd"><img src="${ic('sound', S.snd)}">${t('sound')}</button>
    <button id="sVib"><img src="${ic('vibe', S.vib)}">${t('vibration')}</button>
    <button id="sLang"><img src="img/st_lang_on.webp">${langName[LANG]}</button>
    <button id="sHelp"><img src="img/st_help_on.webp">${t('help')}</button>
    <button id="sShop"><img src="img/st_shop.webp">${t('shop')}</button>
  </div><div class="row"><button class="btn sm" id="sRate">${t('rateBtn')} ★★★★★</button></div><p class="muted">Gossip Town · ${t('version')} ${VERSION}<br><a class="lnk" href="https://motorolla0875.github.io/gossip-town/privacy/" target="_blank" rel="noopener">${t('privacy')}</a></p>`);
  $('#sMus').onclick = () => { S.mus ^= 1; save(); if (S.mus) { curMus = ''; playMusic(screenMus); } else music.pause(); openSettings(); };
  $('#sSnd').onclick = () => { S.snd ^= 1; save(); snd('tic1', .35); openSettings(); };
  $('#sVib').onclick = () => { S.vib ^= 1; save(); vib(30); openSettings(); };
  $('#sLang').onclick = () => { const L = ['en', 'es', 'pt']; LANG = S.lang = L[(L.indexOf(LANG) + 1) % 3]; save(); applyT(); refresh(); openSettings(); };
  $('#sHelp').onclick = () => popup(t('help'), `<img class="bigimg" src="img/cat_4.webp"><p>${t('helpTx')}</p><div class="row"><button class="btn" id="hOk">${t('ok')}</button></div>`) || ($('#hOk').onclick = closePop);
  $('#sShop').onclick = openShop;
  $('#sRate').onclick = () => { S.rated = 0; askRate(); };
}

const STORE_URL = 'https://play.google.com/store/apps/details?id=com.dmithbuilds.gossiptown';
function askRate() {
  if (S.rated) return;
  popup(t('rateT'), `<img src="img/rate.webp" style="width:80%;max-width:280px;border-radius:20px"><p>${t('rateTx')}</p>
    <div class="row"><button class="btn" id="rtYes">${t('rateBtn')} ★★★★★</button></div><div class="row"><button class="btn gray sm" id="rtNo">${t('later')}</button></div>`);
  $('#rtYes').onclick = () => { S.rated = 1; save(); closePop(); snd('premio', .6);
    if (typeof window.rateApp === 'function') window.rateApp(); else window.open(STORE_URL, '_blank'); toast(t('bought')); };
  $('#rtNo').onclick = () => { snd('tic1', .35); closePop(); };
}
const DAILY = [[50, 0, 20], [0, 5, 0], [100, 0, 30], [0, 10, 0], [200, 0, 0], [0, 15, 50], [0, 30, 100]];
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function dailyGift() {
  const td = today(); if (S.dayLast === td) return;
  const y = new Date(Date.now() - 864e5); const yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  const k = S.dayLast === yd ? (S.streak % 7) : 0;
  const rw = r => (r[0] ? `<span><img src="img/ic_coin.webp">${r[0]}</span>` : '') + (r[1] ? `<span><img src="img/ic_gem.webp">${r[1]}</span>` : '') + (r[2] ? `<span><img src="img/ic_energy.webp">${r[2]}</span>` : '');
  popup(t('dailyT'), `<p>${t('dailyTx')}</p><div class="days">${DAILY.map((r, j) => `<div class="dy${j === k ? ' on' : ''}${j < k ? ' got' : ''}"><b>${t('day')} ${j + 1}</b><img src="img/${j === 6 ? 'ch_chest2' : 'ic_gift'}.webp">${rw(r)}</div>`).join('')}</div>
    <div class="row"><button class="btn" id="dGet">${t('collect')}</button></div>`);
  $('#dGet').onclick = () => {
    const r = DAILY[k]; S.coins += r[0]; S.gems += r[1]; S.en += r[2]; S.dayLast = td; S.streak = k + 1; save();
    const p = center($('#dGet')); closePop(); snd('premio', .7);
    if (r[0]) fly('img/ic_coin.webp', p, pillPos('coins'), 4, renderPills, ting);
    if (r[1]) fly('img/ic_gem.webp', p, pillPos('gems'), 3, renderPills);
    if (r[2]) fly('img/ic_energy.webp', p, pillPos('en'), 3, renderPills);
  };
}
function orderChest() {
  const c = 40 + S.lvl * 10, g = 3, e = 15;
  S.coins += c; S.gems += g; S.en += e; save();
  setTimeout(() => {
    popup(t('chestT'), `<img class="bigimg" src="img/ch_chest2.webp"><p>${t('chestTx')}</p><div class="reward"><span><img src="img/ic_coin.webp">+${c}</span><span><img src="img/ic_gem.webp">+${g}</span><span><img src="img/ic_energy.webp">+${e}</span></div><div class="row"><button class="btn" id="chOk">${t('ok')}</button></div>`);
    snd('cofre', .6); $('#chOk').onclick = () => { closePop(); renderPills(); };
  }, 1300);
}
function levelUp() {
  const gift = 5 + Math.min(10, S.lvl);
  S.gems += gift; S.en = Math.max(S.en, MAXEN); S.enT = Date.now(); save();
  setTimeout(() => {
    chime();
    popup(t('levelUp'), `<img class="bigimg" src="img/mia_jump.webp" style="width:62%;max-width:230px"><p style="font-size:26px;font-weight:700">${t('level')} ${S.lvl}</p><p>${t('levelUpTx')}</p>
      <div class="reward"><span><img src="img/ic_gem.webp">+${gift}</span><span><img src="img/ic_energy.webp">${MAXEN}</span></div><div class="row"><button class="btn" id="luOk">${t('ok')}</button></div>`, '');
    $('#luOk').onclick = () => { closePop(); renderPills(); };
  }, 900);
}

/* ---------------- dialogue ---------------- */
function pageSound() {
  if (!S.snd || !actx) return;
  try {
    const len = 0.45, n = Math.floor(actx.sampleRate * len), bf = actx.createBuffer(1, n, actx.sampleRate), d = bf.getChannelData(0);
    for (let i = 0; i < n; i++) { const p = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.sin(p * 30)); }
    const src = actx.createBufferSource(); src.buffer = bf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.7;
    const g = actx.createGain(); g.gain.value = 0.07;
    src.connect(f); f.connect(g); g.connect(actx.destination); src.start();
  } catch (e) {}
}
function playStory(id, done) {
  const st = STORY[id]; if (!st) { done && done(); return; }
  const lines = st.lines[LANG] || st.lines.en;
  const el = $('#dlg'); let k = 0, closing = false;
  playMusic(st.win ? 'win' : st.drama ? 'drama' : 'cafe');
  el.className = 'dlg on' + (st.scene ? ' withscene' : '');
  el.innerHTML = (st.scene ? `<div class="book"><div class="page in"><img src="img/${st.scene}.webp" alt=""><i class="fold"></i></div></div>` : '') +
    `<div class="cast"></div><div class="box"><div class="nm"></div><div class="txt"></div><div class="nx">${t('tapNext')}</div></div><button class="skip">${t('skip')}</button>`;
  if (st.scene) pageSound();
  const finish = () => {
    if (closing) return; closing = true; clearTimeout(el._tm);
    const end = () => { el.className = 'dlg'; el.innerHTML = ''; S.seen[id] = 1; save(); playMusic(screenMus); done && done(); };
    const pg = el.querySelector('.page');
    if (pg) { pg.classList.remove('in'); pg.classList.add('out'); pageSound(); setTimeout(end, 560); } else end();
  };
  const show = () => {
    if (k >= lines.length) { finish(); return; }
    const [who, emo, txt] = lines[k];
    const left = who === 'mia';
    const chr = who === 'narr' ? '' : `<img class="chr ${left ? 'l' : 'r'}" src="img/ch_${who}.webp" alt="">`;
    const other = who !== 'mia' && who !== 'narr' && !st.scene ? `<img class="chr l dim" src="img/ch_mia.webp" alt="">` : '';
    el.querySelector('.cast').innerHTML = other + chr;
    const box = el.querySelector('.box'), nm = box.querySelector('.nm');
    nm.textContent = WHO[LANG][who] || ''; nm.style.display = WHO[LANG][who] ? '' : 'none';
    const old = box.querySelector('.face'); if (old) old.remove();
    if (who === 'mia' && emo) { const f = document.createElement('img'); f.className = 'face'; f.src = `img/mia_${emo}.webp`; box.appendChild(f); }
    const tx = box.querySelector('.txt'); let n = 0; el._typing = true;
    const tick = () => { n += 2; tx.textContent = txt.slice(0, n); if (n < txt.length) el._tm = setTimeout(tick, 18); else el._typing = false; };
    tick();
    if (who === 'biscuit') snd('miau', .8, 1.4); else snd('tic1', .25);
  };
  el.querySelector('.skip').onclick = e => { e.stopPropagation(); finish(); };
  el.onclick = () => { if (closing) return; if (el._typing) { clearTimeout(el._tm); el.querySelector('.txt').textContent = lines[k][2]; el._typing = false; return; } k++; show(); };
  show();
}

/* ---------------- café room ---------------- */
function roomFit(room) {
  const scr = room.parentElement; const W = scr.clientWidth, H = scr.clientHeight, ar = 614 / 1100;
  let w = W, h = W / ar; if (h < H) { h = H; w = H * ar; }
  room.style.width = w + 'px'; room.style.height = h + 'px';
}
function renderRoom(popKey) {
  const room = $('#room');
  const vi = Math.min(S.viewA, AREAS.length - 1), A = AREAS[vi];
  const nClean = A.tasks.filter(x => x.clean).length;
  const doneN = vi < S.area ? A.tasks.length : S.task;
  const cleaned = A.tasks.slice(0, doneN).filter(x => x.clean).length;
  let h = `<img src="img/${A.bg}.webp" alt=""><img class="ruin" src="img/${A.ruin}.webp" alt="" style="opacity:${1 - cleaned / nClean}">`;
  for (const k in FURN) {
    if (S.furn[k] == null || FURN_AREA[k] !== vi) continue;
    FURN[k].forEach(p => {
      const pos = p.t != null ? `top:${p.t}%` : `bottom:${p.b}%`;
      const z = p.z != null ? p.z : p.t != null ? 2 : 100 - p.b;
      h += `<img class="obj tap${popKey === k ? ' pop' : ''}" data-f="${k}" src="img/f_${k}${S.furn[k] + 1}.webp" style="left:${p.x}%;${pos};width:${p.w}%;z-index:${z}" alt="">`;
    });
  }
  h += `<img class="obj tap" id="rMia" src="img/ch_mia.webp" style="left:${A.mia.x}%;bottom:${A.mia.b}%;width:${A.mia.w}%;z-index:95" alt="">`;
  if (vi > 0 || S.task >= 1) h += `<img class="obj tap" id="rCat" src="img/cat_1.webp" style="left:${A.cat.x}%;bottom:${A.cat.b}%;width:${A.cat.w}%;z-index:96" alt="">`;
  if (vi === 0 && S.furn.sign != null) { const p = FURN.sign[0]; const cols = ['#5b3a29', '#3f8a70', '#2d3f6b'];
    h += `<div class="signtx" style="left:${p.x}%;top:${p.t + [11.7, 11.0, 10.9][S.furn.sign]}%;color:${cols[S.furn.sign]}">Rose's Café</div>`; }
  room.innerHTML = h; roomFit(room); room.style.setProperty('--rw', room.clientWidth + 'px');
  room.querySelectorAll('[data-f]').forEach(im => im.onclick = () => chooseFurn(im.dataset.f, false));
  const cat = $('#rCat'); if (cat) cat.onclick = () => { snd('miau', .9, 1.4); cat.style.animation = 'wiggle .5s'; setTimeout(() => cat.style.animation = '', 520); };
  $('#rMia').onclick = () => { snd('tic1', .35); $('#rMia').style.animation = 'wiggle .5s'; setTimeout(() => $('#rMia') && ($('#rMia').style.animation = ''), 520); };
}
function chooseFurn(k, first, done) {
  const cur = S.furn[k];
  popup(t('choose'), `<div class="opts">${[0, 1, 2].map(j => `<button class="opt${cur === j ? ' cur' : ''}" data-j="${j}"><img src="img/f_${k}${j + 1}.webp" alt=""></button>`).join('')}</div>${first ? '' : `<p class="muted">${t('change')}</p>`}`, '', first ? () => { S.furn[k] = 1; save(); renderRoom(k); done && done(); } : null);
  document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    S.furn[k] = +b.dataset.j; save(); closePop(); snd('martillo2', .8); renderRoom(k);
    const r = $('#room').querySelector(`[data-f="${k}"]`); if (r) { setTimeout(() => burst(center(r), 'fx_stars', 140), 200); }
    snd('brillo', .7, undefined); done && done();
  });
}
function openTasks() {
  const A = curArea(), tk = curTask();
  if (!A) { popup(t('taskTitleM'), `<img class="bigimg" src="img/task_party.webp"><p>${t('allDone2')}</p>`); return; }
  if (S.viewA !== S.area) { S.viewA = S.area; save(); renderRoom(); }
  const can = S.stars >= tk.cost;
  const list = A.tasks.map((x, j) => j < S.task ? `<div class="task done"><img src="img/${x.img}.webp"><div class="tx"><b>✓ ${t(x.id)}</b></div></div>` : '').reverse().join('');
  popup(S.area ? t('taskTitleM') : t('taskTitle'), `<p class="muted">${t('chapter', { n: S.area + 1 })} · ${S.task}/${A.tasks.length}</p>
    <div class="task"><img src="img/${tk.img}.webp"><div class="tx"><b>${t(tk.id)}</b><small>${t(tk.id + 'd')}</small></div></div>
    <div class="row"><button class="btn${can ? '' : ' gray'}" id="doTask">${t('renovate')} · ${tk.cost} <img src="img/ic_star.webp"></button></div>
    ${can ? '' : `<p class="muted">${t('needStars')} (${S.stars}/${tk.cost} ★)</p><div class="row"><button class="btn org" id="goPlay">${t('play')}</button></div>`}
    ${list}`);
  $('#doTask').onclick = () => { if (!can) { snd('pierde', .2); return; } closePop(); doTask(); };
  const gp = $('#goPlay'); if (gp) gp.onclick = () => { closePop(); show('board'); };
}
function doTask() {
  const A = curArea(), tk = curTask();
  S.stars -= tk.cost; save(); renderPills();
  snd('martillo1'); setTimeout(() => snd('martillo2'), 350); setTimeout(() => snd('martillo1'), 700); vib(40);
  const scr = $('#cafe');
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const im = document.createElement('img'); im.src = 'img/fx_cloud.webp'; im.className = 'dust';
    im.style.cssText = `left:${20 + Math.random() * 60}%;top:${45 + Math.random() * 35}%;width:${100 + Math.random() * 60}px`; scr.appendChild(im); setTimeout(() => im.remove(), 1150);
  }, i * 120);
  const finish = () => {
    S.task++;
    const areaDone = S.task >= A.tasks.length;
    save(); renderRoom(); renderPills();
    const after = () => {
      const before = S.newGen; ensureGensSafe();
      if (S.newGen && S.newGen !== before) toast(t('newGen', { g: NAMES[LANG].gen[S.newGen] }), 2600);
      if (areaDone) {
        S.area++; S.task = 0; save(); renderPills();
        if (curArea()) setTimeout(() => {
          popup(t('newArea'), `<img src="img/bg_mansion.webp" style="width:72%;border-radius:18px"><p>${t('areaMansion')}</p><div class="row"><button class="btn" id="goArea">${t('goThere')}</button></div>`);
          snd('premio', .6);
          $('#goArea').onclick = () => { closePop(); S.viewA = S.area; save(); renderRoom(); setTimeout(() => burst(center($('#rMia')), 'fx_stars', 160), 300); if (!S.rated) setTimeout(askRate, 3000); };
        }, 500);
        else setTimeout(() => popup(t('taskTitleM'), `<img class="bigimg" src="img/task_party.webp"><p>${t('allDone2')}</p>`), 500);
      } else if (prog() === 6 && !S.rated) setTimeout(askRate, 1200);
    };
    if (STORY[tk.id]) setTimeout(() => playStory(tk.id, after), 600); else after();
  };
  setTimeout(() => {
    if (tk.furn) chooseFurn(tk.furn, true, finish);
    else { renderRoom(); finish(); }
  }, 900);
}
function ensureGensSafe() { const had = B.filter(x => x && x.g).length; ensureGens(); if (B.filter(x => x && x.g).length !== had) { save(); } }

/* ---------------- map ---------------- */
function renderMap() {
  const room = $('#mapRoom'); roomFit(room);
  room.querySelectorAll('.pin').forEach(p => p.remove());
  const pins = [{ k: 'cafe', a: 0, x: 24, y: 63 }, { k: 'mansion', a: 1, x: 47, y: 13 }];
  pins.forEach(p => {
    const on = S.area >= p.a;
    const b = document.createElement('button'); b.className = 'pin' + (on ? '' : ' lock');
    b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.innerHTML = `<b>${on ? '' : '🔒 '}${t(p.k)}</b><i></i>`;
    b.onclick = () => {
      snd('tic1', .35);
      if (on) { S.viewA = p.a; save(); show('cafe'); }
      else popup(t('mansion'), `<img src="img/bg_mansion.webp" style="width:70%;border-radius:16px"><p>${t('mansionTx')}</p>`);
    };
    room.appendChild(b);
  });
}

/* ---------------- screens ---------------- */
let cur = 'load';
function show(s) {
  document.querySelectorAll('.screen').forEach(e => e.classList.toggle('on', e.id === s));
  cur = s; screenMus = s === 'board' ? 'board' : 'cafe'; playMusic(screenMus);
  renderPills();
  if (s === 'cafe') { renderRoom(); }
  if (s === 'board') { fillOrders(); layoutBoard(); renderBoard(); tutUpdate(); }
  if (s === 'map') renderMap();
}
function refresh() { applyT(); renderPills(); if (cur === 'cafe') renderRoom(); if (cur === 'board') { renderBoard(); tutUpdate(); } if (cur === 'map') renderMap(); }
window.addEventListener('resize', () => { if (cur === 'board') layoutBoard(); if (cur === 'cafe') roomFit($('#room')); if (cur === 'map') roomFit($('#mapRoom')); });
setInterval(() => { tickEnergy(); if (cur !== 'load') renderPills(); }, 1000);

/* buttons */
$('#cPlay').onclick = () => { snd('tic1', .35); show('board'); };
$('#cTask').onclick = () => { snd('tic1', .35); openTasks(); };
$('#cMap').onclick = () => { snd('tic1', .35); show('map'); };
$('#cSet').onclick = () => { snd('tic1', .35); openSettings(); };
$('#bBack').onclick = () => { snd('tic1', .35); sel = -1; show('cafe'); if (prog() === 0 && S.stars >= curTask().cost) setTimeout(openTasks, 400); };
$('#mBack').onclick = () => { snd('tic1', .35); show('cafe'); };
const bd = $('#bd');
bd.addEventListener('pointerdown', bdDown);
window.addEventListener('pointermove', bdMove);
window.addEventListener('pointerup', bdUp);
window.addEventListener('pointercancel', e => { if (drag && drag.g) { drag.g.remove(); } drag = null; renderBoard(); });

/* ---------------- boot ---------------- */
B = S.board || newBoard(); S.board = B;
B.forEach(x => x && delete x.hide);
ensureGens(); delete S.newGen;
buildBoard(); fillOrders(); tickEnergy(); applyT();

const IMGS = ['bg_cafe', 'bg_cafe_ruin', 'bg_board', 'bg_map', 'bg_mansion', 'logo', 'ch_mia', 'ch_leo', 'ch_victoria', 'ch_rose', 'ch_sam', 'ch_nora', 'ch_biscuit',
  'mia_happy', 'mia_sad', 'mia_angry', 'mia_surprised', 'pt_leo', 'pt_victoria', 'pt_rose', 'pt_sam', 'pt_nora', 'cat_1', 'cat_2', 'cat_4',
  'ic_coin', 'ic_gem', 'ic_energy', 'ic_star', 'fx_burst', 'fx_stars', 'fx_cloud', 'ui_close', 'st_gear', 'st_back', 'sc_arrival', 'sc_victoria', 'sc_leo', 'sc_mia_wink']
  .concat(CHAINS.flatMap(c => [1, 2, 3, 4, 5, 6, 7, 8].map(l => c + l)), CHAINS.map(c => 'gen_' + c), ['counter', 'table', 'lamp', 'sign'].flatMap(k => [1, 2, 3].map(j => 'f_' + k + j)));
let loaded = 0;
const bump = () => { loaded++; $('#lfill').style.width = Math.round(loaded / IMGS.length * 100) + '%'; if (loaded === IMGS.length) ready(); };
IMGS.forEach(n => { const im = new Image(); im.onload = im.onerror = bump; im.src = 'img/' + n + '.webp'; });
function ready() {
  const l = $('#ltxt'); l.textContent = t('tap'); l.classList.add('go');
  $('#load').onclick = () => {
    $('#load').onclick = null; initAudio();
    show('cafe');
    if (!S.seen.intro) setTimeout(() => playStory('intro', () => { S.dayLast = today(); S.streak = 1; save(); }), 300);
    else setTimeout(dailyGift, 700);
  };
}
$('#ltxt').textContent = t('loading');
})();
