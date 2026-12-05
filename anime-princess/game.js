/* Anime Princess: Model Dress Up — web version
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
const CHAINS = ['ropa', 'maqui', 'zapa', 'joya', 'spa'];
const GEN_AFTER = { ropa: -1, maqui: -1, zapa: 0, joya: 3, spa: 6 }; // unlocked after progress
const PEOPLE = ['rose', 'nora', 'victoria'];
const VERSION = '1.0.2';

/* ---------------- texts ---------------- */
const NAMES = {
  en: {
    ropa: ['Pink Thread', 'Yarn Ball', 'Pink Fabric', 'Satin Ribbon', 'Pink Bow', 'Bow Crop Top', 'Pleated Mini Skirt', 'Sparkly Gala Dress'],
    maqui: ['Lipstick', 'Glossy Lipstick', 'Pink Blush', 'Eyeshadow Palette', 'Nail Polish', 'Glitter Palette', 'Makeup Bag', 'Star Vanity'],
    zapa: ['Pink Lace', 'Ankle Sock', 'Thigh-High Sock', 'Platform Sneaker', 'Mary Janes', 'Sparkly Heels', 'Idol Boots', 'Glass Slippers'],
    joya: ['Tiny Pearl', 'Pearl Earrings', 'Bead Bracelet', 'Heart Necklace', 'Pink Gem Ring', 'Crystal Tiara', 'Jewelry Box', 'Princess Crown'],
    spa: ['Flower Petal', 'Mini Perfume', 'Bow Perfume', 'Cream Set', 'Heart Soaps', 'Spa Basket', 'Bubble Bath', 'Luxury Perfume Set'],
    gen: { ropa: 'Sewing Machine', maqui: 'Makeup Case', zapa: 'Shoe Box', joya: 'Jewelry Case', spa: 'Spa Cart' }
  },
  es: {
    ropa: ['Hilo rosa', 'Ovillo de lana', 'Tela rosa', 'Cinta de satén', 'Moño rosa', 'Top con moño', 'Minifalda tableada', 'Vestido de gala'],
    maqui: ['Labial', 'Labial brillante', 'Rubor rosa', 'Paleta de sombras', 'Esmalte de uñas', 'Paleta con brillos', 'Neceser', 'Tocador de estrella'],
    zapa: ['Cordón rosa', 'Media corta', 'Media larga', 'Zapatilla con plataforma', 'Mary Jane', 'Tacos con brillos', 'Botas idol', 'Zapatos de cristal'],
    joya: ['Perlita', 'Aritos de perla', 'Pulsera de cuentas', 'Collar de corazón', 'Anillo de gema', 'Tiara de cristal', 'Joyero', 'Corona de princesa'],
    spa: ['Pétalo', 'Perfumito', 'Perfume con moño', 'Set de cremas', 'Jabones de corazón', 'Canasta de spa', 'Baño de burbujas', 'Set de perfumes de lujo'],
    gen: { ropa: 'Máquina de coser', maqui: 'Valija de maquillaje', zapa: 'Caja de zapatos', joya: 'Joyero de terciopelo', spa: 'Carrito de spa' }
  },
  pt: {
    ropa: ['Linha rosa', 'Novelo de lã', 'Tecido rosa', 'Fita de cetim', 'Laço rosa', 'Top com laço', 'Minissaia pregueada', 'Vestido de gala'],
    maqui: ['Batom', 'Batom brilhante', 'Blush rosa', 'Paleta de sombras', 'Esmalte', 'Paleta com glitter', 'Nécessaire', 'Penteadeira estrela'],
    zapa: ['Cadarço rosa', 'Meia curta', 'Meia 7/8', 'Tênis plataforma', 'Mary Jane', 'Salto com brilho', 'Botas idol', 'Sapatinhos de cristal'],
    joya: ['Perolinha', 'Brincos de pérola', 'Pulseira de contas', 'Colar de coração', 'Anel de gema', 'Tiara de cristal', 'Porta-joias', 'Coroa de princesa'],
    spa: ['Pétala', 'Perfuminho', 'Perfume com laço', 'Kit de cremes', 'Sabonetes de coração', 'Cesta de spa', 'Banho de espuma', 'Kit de perfumes de luxo'],
    gen: { ropa: 'Máquina de costura', maqui: 'Maleta de maquiagem', zapa: 'Caixa de sapatos', joya: 'Porta-joias de veludo', spa: 'Carrinho de spa' }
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
    privacy: 'Privacy policy', rateT: 'Enjoying Anime Princess?', rateTx: 'Your 5 stars help the princesses shine and bring you new chapters sooner!', rateBtn: 'Rate us', achBtn: 'Achievements', later: 'Later', version: 'Version', chapter: 'Chapter {n}',
    t0: 'Clear out the trash', t0d: 'Boxes, papers and a broken chair everywhere.',
    t1: 'Fix the floor', t1d: 'Patch the broken wooden planks.',
    t2: 'Repaint the walls', t2d: 'Fresh stripes like grandma used to have.',
    t3: 'Fix the windows', t3d: 'Let the sea light shine in again.',
    t4: 'Place the counter', t4d: 'The heart of every café.',
    t5: 'Tables and chairs', t5d: 'A cozy spot for the neighbors.',
    t6: 'Lamps and plants', t6d: 'Warm light and something green.',
    t7: 'Hang the café sign', t7d: 'Let the whole harbor know!',
    t8: 'Grand reopening!', t8d: 'Invite the whole town.',
    g0: "Pull the weeds", g0d: "Weeds everywhere!", g1: "Clear the cobwebs", g1d: "The gate is full of webs.", g2: "Fix the path", g2d: "Replace the broken stones.", g3: "Plant the lawn", g3d: "Fresh green grass.", p0: "Untangle the nets", p0d: "Old nets all over the deck.", p1: "Scrub the seaweed", p1d: "Slippery and smelly!", p2: "Replace the planks", p2d: "No more holes in the pier.", p3: "Paint the railings", p3d: "Fresh paint for the harbor.", l0: "Climb and clean", l0d: "Dust on every step.", l1: "Sweep the cobwebs", l1d: "Spiders love lighthouses.", l2: "Fix the floor", l2d: "Mind the holes!", l3: "Repaint the walls", l3d: "Bright and clean again.", v0: "Sort the boxes", v0d: "Victoria packed her whole life.", v1: "Dust everything", v1d: "Sheets and dust everywhere.", v2: "Polish the marble", v2d: "Make the floor shine.", v3: "Fix the wallpaper", v3d: "Soft and golden again.", z0: "Sweep the square", z0d: "Leaves and papers everywhere.", z1: "Take down the boards", z1d: "Open the shops again!", z2: "Fix the cobblestones", z2d: "No more puddles.", z3: "Repaint the houses", z3d: "Pastel colors for everyone.", g_fountain: "Fountain", g_fountaind: "Pick the style you like best.", g_bench: "Garden bench", g_benchd: "Pick the style you like best.", g_arch: "Flower arch", g_archd: "Pick the style you like best.", g_teaset: "Tea table", g_teasetd: "Pick the style you like best.", g_planter: "Flower planter", g_planterd: "Pick the style you like best.", p_boat: "Sailboat", p_boatd: "Pick the style you like best.", p_stall: "Fish stall", p_stalld: "Pick the style you like best.", p_lamppost: "Harbor lamp", p_lamppostd: "Pick the style you like best.", p_cargo: "Cargo corner", p_cargod: "Pick the style you like best.", l_desk: "Keeper's desk", l_deskd: "Pick the style you like best.", l_bed: "Cozy bed", l_bedd: "Pick the style you like best.", l_scope: "Telescope", l_scoped: "Pick the style you like best.", l_cabinet: "Map cabinet", l_cabinetd: "Pick the style you like best.", v_vanity: "Vanity", v_vanityd: "Pick the style you like best.", v_lounge: "Lounge sofa", v_lounged: "Pick the style you like best.", v_mirror: "Tall mirror", v_mirrord: "Pick the style you like best.", v_plant: "Indoor plants", v_plantd: "Pick the style you like best.", z_tree: "Town tree", z_treed: "Pick the style you like best.", z_cart: "Treat cart", z_cartd: "Pick the style you like best.", z_gazebo: "Bandstand", z_gazebod: "Pick the style you like best.", z_bunting: "Festival lights", z_buntingd: "Pick the style you like best.", gF: "Garden party!", gFd: "A surprise for the whole town.", pF: "Harbor night", pFd: "Lanterns on the water.", lF: "Light the lighthouse", lFd: "Shine for every sailor.", vF: "Housewarming", vFd: "Welcome Victoria home.", zF: "Seabright Festival!", zFd: "The biggest party of the year.", areaNames: ["Grandma's Café", "The Old Mansion", "Mansion Garden", "The Harbor Pier", "The Lighthouse", "Victoria's Villa", "Town Square"], newAreaTx: "{a} is open! Keep going to discover what happens next.", season: "You finished Season 1! New chapters are coming soon.",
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
    privacy: 'Política de privacidad', rateT: '¿Te gusta Princesas Anime?', rateTx: '¡Tus 5 estrellas ayudan a las princesas a brillar y a que lleguen nuevos capítulos!', rateBtn: 'Calificar', achBtn: 'Logros', later: 'Más tarde', version: 'Versión', chapter: 'Capítulo {n}',
    t0: 'Sacar la basura', t0d: 'Cajas, papeles y una silla rota por todos lados.',
    t1: 'Arreglar el piso', t1d: 'Reparar las tablas de madera rotas.',
    t2: 'Pintar las paredes', t2d: 'Rayas nuevas como las que tenía la abuela.',
    t3: 'Arreglar las ventanas', t3d: 'Que vuelva a entrar la luz del mar.',
    t4: 'Poner el mostrador', t4d: 'El corazón de todo café.',
    t5: 'Mesas y sillas', t5d: 'Un rincón cómodo para los vecinos.',
    t6: 'Lámparas y plantas', t6d: 'Luz cálida y algo de verde.',
    t7: 'Colgar el cartel', t7d: '¡Que se entere todo el puerto!',
    t8: '¡Gran reapertura!', t8d: 'Invitá a todo el pueblo.',
    g0: "Sacar los yuyos", g0d: "¡Hay yuyos por todos lados!", g1: "Quitar las telarañas", g1d: "El portón está lleno.", g2: "Arreglar el camino", g2d: "Cambiar las piedras rotas.", g3: "Plantar el césped", g3d: "Pasto verde y nuevo.", p0: "Desenredar las redes", p0d: "Redes viejas por todo el muelle.", p1: "Limpiar las algas", p1d: "¡Resbaladizas y con olor!", p2: "Cambiar las tablas", p2d: "Basta de agujeros en el muelle.", p3: "Pintar las barandas", p3d: "Pintura nueva para el puerto.", l0: "Subir y limpiar", l0d: "Polvo en cada escalón.", l1: "Quitar las telarañas", l1d: "A las arañas les encantan los faros.", l2: "Arreglar el piso", l2d: "¡Cuidado con los agujeros!", l3: "Pintar las paredes", l3d: "Claro y limpio otra vez.", v0: "Ordenar las cajas", v0d: "Victoria empacó toda su vida.", v1: "Sacar el polvo", v1d: "Sábanas y polvo por todos lados.", v2: "Pulir el mármol", v2d: "Que brille el piso.", v3: "Arreglar el empapelado", v3d: "Suave y dorado otra vez.", z0: "Barrer la plaza", z0d: "Hojas y papeles por todos lados.", z1: "Sacar las tablas", z1d: "¡Que vuelvan a abrir los negocios!", z2: "Arreglar el empedrado", z2d: "Basta de charcos.", z3: "Pintar las casas", z3d: "Colores pastel para todos.", g_fountain: "Fuente", g_fountaind: "Elegí el estilo que más te guste.", g_bench: "Banco del jardín", g_benchd: "Elegí el estilo que más te guste.", g_arch: "Arco de flores", g_archd: "Elegí el estilo que más te guste.", g_teaset: "Mesa de té", g_teasetd: "Elegí el estilo que más te guste.", g_planter: "Macetero", g_planterd: "Elegí el estilo que más te guste.", p_boat: "Velero", p_boatd: "Elegí el estilo que más te guste.", p_stall: "Puesto de pescado", p_stalld: "Elegí el estilo que más te guste.", p_lamppost: "Farol del puerto", p_lamppostd: "Elegí el estilo que más te guste.", p_cargo: "Rincón de carga", p_cargod: "Elegí el estilo que más te guste.", l_desk: "Escritorio del farero", l_deskd: "Elegí el estilo que más te guste.", l_bed: "Cama acogedora", l_bedd: "Elegí el estilo que más te guste.", l_scope: "Telescopio", l_scoped: "Elegí el estilo que más te guste.", l_cabinet: "Mueble de mapas", l_cabinetd: "Elegí el estilo que más te guste.", v_vanity: "Tocador", v_vanityd: "Elegí el estilo que más te guste.", v_lounge: "Sillón del living", v_lounged: "Elegí el estilo que más te guste.", v_mirror: "Espejo de pie", v_mirrord: "Elegí el estilo que más te guste.", v_plant: "Plantas", v_plantd: "Elegí el estilo que más te guste.", z_tree: "Árbol del pueblo", z_treed: "Elegí el estilo que más te guste.", z_cart: "Carrito de dulces", z_cartd: "Elegí el estilo que más te guste.", z_gazebo: "Glorieta", z_gazebod: "Elegí el estilo que más te guste.", z_bunting: "Luces de la feria", z_buntingd: "Elegí el estilo que más te guste.", gF: "¡Fiesta en el jardín!", gFd: "Una sorpresa para todo el pueblo.", pF: "Noche en el puerto", pFd: "Faroles sobre el agua.", lF: "Encender el faro", lFd: "Que brille para cada marinero.", vF: "Inauguración", vFd: "Bienvenida a casa, Victoria.", zF: "¡Festival de Seabright!", zFd: "La fiesta más grande del año.", areaNames: ["El café de la abuela", "La vieja mansión", "Jardín de la mansión", "El muelle", "El faro", "La casa de Victoria", "La plaza del pueblo"], newAreaTx: "¡{a} está abierto! Seguí para descubrir qué pasa.", season: "¡Terminaste la temporada 1! Pronto llegan capítulos nuevos.",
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
    privacy: 'Política de privacidade', rateT: 'Está gostando de Princesas Anime?', rateTx: 'Suas 5 estrelas ajudam as princesas a brilhar e a trazer novos capítulos mais rápido!', rateBtn: 'Avaliar', achBtn: 'Conquistas', later: 'Depois', version: 'Versão', chapter: 'Capítulo {n}',
    t0: 'Tirar o lixo', t0d: 'Caixas, papéis e uma cadeira quebrada por todo lado.',
    t1: 'Consertar o piso', t1d: 'Reparar as tábuas de madeira quebradas.',
    t2: 'Pintar as paredes', t2d: 'Listras novas como a vovó tinha.',
    t3: 'Consertar as janelas', t3d: 'Deixe a luz do mar entrar de novo.',
    t4: 'Colocar o balcão', t4d: 'O coração de todo café.',
    t5: 'Mesas e cadeiras', t5d: 'Um cantinho aconchegante para os vizinhos.',
    t6: 'Luminárias e plantas', t6d: 'Luz quentinha e um pouco de verde.',
    t7: 'Pendurar a placa', t7d: 'Que todo o porto fique sabendo!',
    t8: 'Grande reinauguração!', t8d: 'Convide a cidade toda.',
    g0: "Arrancar o mato", g0d: "Tem mato por todo lado!", g1: "Tirar as teias", g1d: "O portão está cheio delas.", g2: "Consertar o caminho", g2d: "Trocar as pedras quebradas.", g3: "Plantar a grama", g3d: "Grama verde e nova.", p0: "Desembaraçar as redes", p0d: "Redes velhas por todo o píer.", p1: "Limpar as algas", p1d: "Escorregadias e fedidas!", p2: "Trocar as tábuas", p2d: "Chega de buracos no píer.", p3: "Pintar os corrimãos", p3d: "Tinta nova para o porto.", l0: "Subir e limpar", l0d: "Poeira em cada degrau.", l1: "Tirar as teias", l1d: "Aranhas adoram faróis.", l2: "Consertar o piso", l2d: "Cuidado com os buracos!", l3: "Pintar as paredes", l3d: "Claro e limpo de novo.", v0: "Organizar as caixas", v0d: "A Victoria empacotou a vida toda.", v1: "Tirar o pó", v1d: "Lençóis e poeira por todo lado.", v2: "Polir o mármore", v2d: "Deixe o piso brilhando.", v3: "Consertar o papel de parede", v3d: "Suave e dourado de novo.", z0: "Varrer a praça", z0d: "Folhas e papéis por todo lado.", z1: "Tirar as tábuas", z1d: "Que as lojas abram de novo!", z2: "Consertar o calçamento", z2d: "Chega de poças.", z3: "Pintar as casas", z3d: "Cores pastel para todos.", g_fountain: "Fonte", g_fountaind: "Escolha o estilo que mais gostar.", g_bench: "Banco do jardim", g_benchd: "Escolha o estilo que mais gostar.", g_arch: "Arco de flores", g_archd: "Escolha o estilo que mais gostar.", g_teaset: "Mesa de chá", g_teasetd: "Escolha o estilo que mais gostar.", g_planter: "Floreira", g_planterd: "Escolha o estilo que mais gostar.", p_boat: "Veleiro", p_boatd: "Escolha o estilo que mais gostar.", p_stall: "Banca de peixe", p_stalld: "Escolha o estilo que mais gostar.", p_lamppost: "Poste do porto", p_lamppostd: "Escolha o estilo que mais gostar.", p_cargo: "Canto da carga", p_cargod: "Escolha o estilo que mais gostar.", l_desk: "Escrivaninha do faroleiro", l_deskd: "Escolha o estilo que mais gostar.", l_bed: "Cama aconchegante", l_bedd: "Escolha o estilo que mais gostar.", l_scope: "Telescópio", l_scoped: "Escolha o estilo que mais gostar.", l_cabinet: "Armário de mapas", l_cabinetd: "Escolha o estilo que mais gostar.", v_vanity: "Penteadeira", v_vanityd: "Escolha o estilo que mais gostar.", v_lounge: "Sofá da sala", v_lounged: "Escolha o estilo que mais gostar.", v_mirror: "Espelho de pé", v_mirrord: "Escolha o estilo que mais gostar.", v_plant: "Plantas", v_plantd: "Escolha o estilo que mais gostar.", z_tree: "Árvore da praça", z_treed: "Escolha o estilo que mais gostar.", z_cart: "Carrinho de doces", z_cartd: "Escolha o estilo que mais gostar.", z_gazebo: "Coreto", z_gazebod: "Escolha o estilo que mais gostar.", z_bunting: "Luzes da festa", z_buntingd: "Escolha o estilo que mais gostar.", gF: "Festa no jardim!", gFd: "Uma surpresa para a cidade toda.", pF: "Noite no porto", pFd: "Lanternas sobre a água.", lF: "Acender o farol", lFd: "Que brilhe para cada marinheiro.", vF: "Inauguração", vFd: "Bem-vinda de volta, Victoria.", zF: "Festival de Seabright!", zFd: "A maior festa do ano.", areaNames: ["O café da vovó", "A velha mansão", "Jardim da mansão", "O píer do porto", "O farol", "A casa da Victoria", "A praça da cidade"], newAreaTx: "{a} está aberto! Continue para descobrir o que acontece.", season: "Você terminou a temporada 1! Novos capítulos chegam em breve.",
    tc1: "Tirar as teias de aranha", tc1d: "Fora, aranhas! Desculpa, aranhas.", tr: "Colocar um tapete", trd: "Algo macio sob os pés dos clientes.", ts: "Pendurar as prateleiras", tsd: "Um lugar para potes, xícaras e pequenos tesouros.", tch: "Cantinho de leitura", tchd: "Uma poltrona confortável para tardes tranquilas.", tf: "Pendurar um quadro", tfd: "Um pouco de arte deixa tudo com cara de casa.", m0: "Tirar as caixas velhas", m0d: "Quarenta anos de poeira e tralhas.", m1: "Consertar o teto", m1d: "Tapar os buracos antes que chova!", m2: "Reparar o piso", m2d: "Trocar as tábuas de madeira quebradas.", m3: "Consertar a janela", m3d: "Trazer de volta a vista do farol.", m4: "Restaurar o papel de parede", m4d: "Cor-de-rosa, como a vovó lembra.", m5: "Lareira", m5d: "Quentinha e aconchegante de novo.", m6: "Estante", m6d: "Cheia de histórias, antigas e novas.", m7: "Lustre", m7d: "Ilumine o grande salão.", m8: "Sofá", m8d: "Lugar para a família toda.", m9: "Piano", m9d: "A vovó tocava aqui.", m10: "Festa na mansão!", m10d: "Convide a cidade toda e revele a verdade.", taskTitleM: "Tarefas da mansão", newArea: "Nova área desbloqueada!", areaMansion: "A velha mansão está aberta! Restaure-a e descubra o segredo da família.", allDone2: "Você restaurou a mansão! O capítulo 3 chega em breve.", goThere: "Vamos!", dailyT: "Presente diário", dailyTx: "Volte todos os dias para presentes maiores!", day: "Dia", collect: "Pegar", chestT: "Baú de pedidos!", chestTx: "Você serviu 5 pedidos. Aqui está sua recompensa!"
  }
};

for (const k in {"es": {"play": "Jugar", "tasks": "Looks", "map": "Modelos", "tap": "Tocá para jugar", "serve": "Entregar", "renovate": "Desbloquear", "needStars": "Entregá pedidos para ganar estrellas", "taskTitle": "Looks de Zara", "taskTitleM": "Looks de Zara", "allDone": "¡Desbloqueaste todos los looks de Zara!", "cafe": "Agencia Anime Princess", "helpTx": "Tocá la máquina de coser, la valija de maquillaje y los demás productores para crear objetos. Arrastrá dos objetos iguales juntos para unirlos en uno mejor. Entregá los pedidos para ganar estrellas y usalas para desbloquear looks y avanzar en la historia.", "tut0": "¡Tocá la máquina de coser para crear un objeto!", "tut1": "¡Arrastrá un objeto sobre otro igual para unirlos!", "tut2": "¡Pedido listo! Tocá Entregar para ganar estrellas ★", "tut3": "¡Volvé con Zara y usá tus estrellas para desbloquear un look!", "rateT": "¿Te gusta Anime Princess?", "rateTx": "¡Tus 5 estrellas nos ayudan a traer nuevas modelos y capítulos más rápido!", "chestT": "¡Cofre de pedidos!", "chestTx": "Entregaste 5 pedidos. ¡Acá está tu premio!", "areaNames": ["Zara"], "newAreaTx": "¡{a} está disponible!", "season": "¡Terminaste el capítulo 1! Pronto llegan nuevas modelos.", "chapter": "Capítulo {n}", "closet": "Elegí el look", "lockTx": "Desbloquealo con estrellas", "soonM": "Próximamente", "tapModel": "Tocá a la modelo para cambiar de look", "a0": "Uniforme marinero", "a0d": "Tu primer look para el casting.", "a1": "Maquillaje del casting", "a1d": "Brillo, rubor y pestañas.", "a2": "Look idol rosa", "a2d": "Tul, volados y mucho brillo.", "a3": "Botas con plataforma", "a3d": "Para caminar como una estrella.", "a4": "Look gótico lolita", "a4d": "Encaje negro y cadenas.", "a5": "Joyas de gala", "a5d": "Tiara y collar de cristal.", "a6": "Vestido de lentejuelas", "a6d": "Para la fiesta de la agencia.", "a7": "Chica mágica", "a7d": "La sesión de fotos más especial.", "a8": "Perfume de estrella", "a8d": "El toque final.", "a9": "¡Gran desfile!", "a9d": "Vestido de princesa y corona."}, "en": {"play": "Play", "tasks": "Looks", "map": "Models", "tap": "Tap to play", "serve": "Deliver", "renovate": "Unlock", "needStars": "Deliver orders to earn stars", "taskTitle": "Zara's looks", "taskTitleM": "Zara's looks", "allDone": "You unlocked all of Zara's looks!", "cafe": "Anime Princess Agency", "helpTx": "Tap the sewing machine, the makeup case and the other producers to create items. Drag two identical items together to merge them into a better one. Deliver orders to earn stars, then use them to unlock looks and continue the story.", "tut0": "Tap the sewing machine to create an item!", "tut1": "Drag one item onto an identical one to merge them!", "tut2": "Order ready! Tap Deliver to earn stars ★", "tut3": "Go back to Zara and use your stars to unlock a look!", "rateT": "Enjoying Anime Princess?", "rateTx": "Your 5 stars help us bring new models and chapters sooner!", "chestT": "Order chest!", "chestTx": "You delivered 5 orders. Here is your reward!", "areaNames": ["Zara"], "newAreaTx": "{a} is available!", "season": "You finished chapter 1! New models are coming soon.", "chapter": "Chapter {n}", "closet": "Choose a look", "lockTx": "Unlock it with stars", "soonM": "Coming soon", "tapModel": "Tap the model to change her look", "a0": "Sailor uniform", "a0d": "Your first look for the casting.", "a1": "Casting makeup", "a1d": "Gloss, blush and lashes.", "a2": "Pink idol look", "a2d": "Tulle, ruffles and lots of sparkle.", "a3": "Platform boots", "a3d": "Walk like a star.", "a4": "Gothic lolita look", "a4d": "Black lace and chains.", "a5": "Gala jewelry", "a5d": "Crystal tiara and necklace.", "a6": "Sequin dress", "a6d": "For the agency party.", "a7": "Magical girl", "a7d": "The most special photo shoot.", "a8": "Star perfume", "a8d": "The final touch.", "a9": "Grand fashion show!", "a9d": "Princess dress and crown."}, "pt": {"play": "Jogar", "tasks": "Looks", "map": "Modelos", "tap": "Toque para jogar", "serve": "Entregar", "renovate": "Desbloquear", "needStars": "Entregue pedidos para ganhar estrelas", "taskTitle": "Looks da Zara", "taskTitleM": "Looks da Zara", "allDone": "Você desbloqueou todos os looks da Zara!", "cafe": "Agência Anime Princess", "helpTx": "Toque na máquina de costura, na maleta de maquiagem e nos outros produtores para criar itens. Arraste dois itens iguais juntos para combiná-los em um melhor. Entregue os pedidos para ganhar estrelas e use-as para desbloquear looks e avançar na história.", "tut0": "Toque na máquina de costura para criar um item!", "tut1": "Arraste um item sobre outro igual para combiná-los!", "tut2": "Pedido pronto! Toque em Entregar para ganhar estrelas ★", "tut3": "Volte para a Zara e use suas estrelas para desbloquear um look!", "rateT": "Está gostando de Anime Princess?", "rateTx": "Suas 5 estrelas nos ajudam a trazer novas modelos e capítulos mais rápido!", "chestT": "Baú de pedidos!", "chestTx": "Você entregou 5 pedidos. Aqui está sua recompensa!", "areaNames": ["Zara"], "newAreaTx": "{a} está disponível!", "season": "Você terminou o capítulo 1! Novas modelos chegam em breve.", "chapter": "Capítulo {n}", "closet": "Escolha o look", "lockTx": "Desbloqueie com estrelas", "soonM": "Em breve", "tapModel": "Toque na modelo para trocar o look", "a0": "Uniforme de marinheira", "a0d": "Seu primeiro look para o casting.", "a1": "Maquiagem do casting", "a1d": "Brilho, blush e cílios.", "a2": "Look idol rosa", "a2d": "Tule, babados e muito brilho.", "a3": "Botas plataforma", "a3d": "Para desfilar como uma estrela.", "a4": "Look gótico lolita", "a4d": "Renda preta e correntes.", "a5": "Joias de gala", "a5d": "Tiara e colar de cristal.", "a6": "Vestido de paetês", "a6d": "Para a festa da agência.", "a7": "Garota mágica", "a7d": "O ensaio de fotos mais especial.", "a8": "Perfume de estrela", "a8d": "O toque final.", "a9": "Grande desfile!", "a9d": "Vestido de princesa e coroa."}}) Object.assign(TX[k], {"es": {"play": "Jugar", "tasks": "Looks", "map": "Modelos", "tap": "Tocá para jugar", "serve": "Entregar", "renovate": "Desbloquear", "needStars": "Entregá pedidos para ganar estrellas", "taskTitle": "Looks de Zara", "taskTitleM": "Looks de Zara", "allDone": "¡Desbloqueaste todos los looks de Zara!", "cafe": "Agencia Anime Princess", "helpTx": "Tocá la máquina de coser, la valija de maquillaje y los demás productores para crear objetos. Arrastrá dos objetos iguales juntos para unirlos en uno mejor. Entregá los pedidos para ganar estrellas y usalas para desbloquear looks y avanzar en la historia.", "tut0": "¡Tocá la máquina de coser para crear un objeto!", "tut1": "¡Arrastrá un objeto sobre otro igual para unirlos!", "tut2": "¡Pedido listo! Tocá Entregar para ganar estrellas ★", "tut3": "¡Volvé con Zara y usá tus estrellas para desbloquear un look!", "rateT": "¿Te gusta Anime Princess?", "rateTx": "¡Tus 5 estrellas nos ayudan a traer nuevas modelos y capítulos más rápido!", "chestT": "¡Cofre de pedidos!", "chestTx": "Entregaste 5 pedidos. ¡Acá está tu premio!", "areaNames": ["Zara"], "newAreaTx": "¡{a} está disponible!", "season": "¡Terminaste el capítulo 1! Pronto llegan nuevas modelos.", "chapter": "Capítulo {n}", "closet": "Elegí el look", "lockTx": "Desbloquealo con estrellas", "soonM": "Próximamente", "tapModel": "Tocá a la modelo para cambiar de look", "a0": "Uniforme marinero", "a0d": "Tu primer look para el casting.", "a1": "Maquillaje del casting", "a1d": "Brillo, rubor y pestañas.", "a2": "Look idol rosa", "a2d": "Tul, volados y mucho brillo.", "a3": "Botas con plataforma", "a3d": "Para caminar como una estrella.", "a4": "Look gótico lolita", "a4d": "Encaje negro y cadenas.", "a5": "Joyas de gala", "a5d": "Tiara y collar de cristal.", "a6": "Vestido de lentejuelas", "a6d": "Para la fiesta de la agencia.", "a7": "Chica mágica", "a7d": "La sesión de fotos más especial.", "a8": "Perfume de estrella", "a8d": "El toque final.", "a9": "¡Gran desfile!", "a9d": "Vestido de princesa y corona."}, "en": {"play": "Play", "tasks": "Looks", "map": "Models", "tap": "Tap to play", "serve": "Deliver", "renovate": "Unlock", "needStars": "Deliver orders to earn stars", "taskTitle": "Zara's looks", "taskTitleM": "Zara's looks", "allDone": "You unlocked all of Zara's looks!", "cafe": "Anime Princess Agency", "helpTx": "Tap the sewing machine, the makeup case and the other producers to create items. Drag two identical items together to merge them into a better one. Deliver orders to earn stars, then use them to unlock looks and continue the story.", "tut0": "Tap the sewing machine to create an item!", "tut1": "Drag one item onto an identical one to merge them!", "tut2": "Order ready! Tap Deliver to earn stars ★", "tut3": "Go back to Zara and use your stars to unlock a look!", "rateT": "Enjoying Anime Princess?", "rateTx": "Your 5 stars help us bring new models and chapters sooner!", "chestT": "Order chest!", "chestTx": "You delivered 5 orders. Here is your reward!", "areaNames": ["Zara"], "newAreaTx": "{a} is available!", "season": "You finished chapter 1! New models are coming soon.", "chapter": "Chapter {n}", "closet": "Choose a look", "lockTx": "Unlock it with stars", "soonM": "Coming soon", "tapModel": "Tap the model to change her look", "a0": "Sailor uniform", "a0d": "Your first look for the casting.", "a1": "Casting makeup", "a1d": "Gloss, blush and lashes.", "a2": "Pink idol look", "a2d": "Tulle, ruffles and lots of sparkle.", "a3": "Platform boots", "a3d": "Walk like a star.", "a4": "Gothic lolita look", "a4d": "Black lace and chains.", "a5": "Gala jewelry", "a5d": "Crystal tiara and necklace.", "a6": "Sequin dress", "a6d": "For the agency party.", "a7": "Magical girl", "a7d": "The most special photo shoot.", "a8": "Star perfume", "a8d": "The final touch.", "a9": "Grand fashion show!", "a9d": "Princess dress and crown."}, "pt": {"play": "Jogar", "tasks": "Looks", "map": "Modelos", "tap": "Toque para jogar", "serve": "Entregar", "renovate": "Desbloquear", "needStars": "Entregue pedidos para ganhar estrelas", "taskTitle": "Looks da Zara", "taskTitleM": "Looks da Zara", "allDone": "Você desbloqueou todos os looks da Zara!", "cafe": "Agência Anime Princess", "helpTx": "Toque na máquina de costura, na maleta de maquiagem e nos outros produtores para criar itens. Arraste dois itens iguais juntos para combiná-los em um melhor. Entregue os pedidos para ganhar estrelas e use-as para desbloquear looks e avançar na história.", "tut0": "Toque na máquina de costura para criar um item!", "tut1": "Arraste um item sobre outro igual para combiná-los!", "tut2": "Pedido pronto! Toque em Entregar para ganhar estrelas ★", "tut3": "Volte para a Zara e use suas estrelas para desbloquear um look!", "rateT": "Está gostando de Anime Princess?", "rateTx": "Suas 5 estrelas nos ajudam a trazer novas modelos e capítulos mais rápido!", "chestT": "Baú de pedidos!", "chestTx": "Você entregou 5 pedidos. Aqui está sua recompensa!", "areaNames": ["Zara"], "newAreaTx": "{a} está disponível!", "season": "Você terminou o capítulo 1! Novas modelos chegam em breve.", "chapter": "Capítulo {n}", "closet": "Escolha o look", "lockTx": "Desbloqueie com estrelas", "soonM": "Em breve", "tapModel": "Toque na modelo para trocar o look", "a0": "Uniforme de marinheira", "a0d": "Seu primeiro look para o casting.", "a1": "Maquiagem do casting", "a1d": "Brilho, blush e cílios.", "a2": "Look idol rosa", "a2d": "Tule, babados e muito brilho.", "a3": "Botas plataforma", "a3d": "Para desfilar como uma estrela.", "a4": "Look gótico lolita", "a4d": "Renda preta e correntes.", "a5": "Joias de gala", "a5d": "Tiara e colar de cristal.", "a6": "Vestido de paetês", "a6d": "Para a festa da agência.", "a7": "Garota mágica", "a7d": "O ensaio de fotos mais especial.", "a8": "Perfume de estrela", "a8d": "O toque final.", "a9": "Grande desfile!", "a9d": "Vestido de princesa e coroa."}}[k]);

for (const k in {"es": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "¡Nueva modelo desbloqueada!", "newAreaTx": "¡{a} está lista para brillar! Empieza el capítulo 2.", "goThere": "¡Vamos!", "season": "¡Terminaste el capítulo 2! Pronto llega una nueva modelo.", "b0": "Look estrella pop", "b0d": "Estrellitas y medias largas.", "b1": "Maquillaje con brillos", "b1d": "Glitter plateado.", "b2": "Look DJ cyber", "b2d": "Para la fiesta en la terraza.", "b3": "Collar de estrella", "b3d": "Un detalle que brilla.", "b4": "Look sirena", "b4d": "Escamas tornasol y perlas.", "b5": "Colegiala de invierno", "b5d": "Boina, suéter y cuadrillé.", "b6": "Tiara de cristal", "b6d": "Para la noche de gala.", "b7": "Vestido galaxia", "b7d": "Constelaciones y brillos.", "b8": "Neceser de estrella", "b8d": "Todo listo para el desfile.", "b9": "¡Desfile de la Luna!", "b9d": "Princesa de la luna."}, "en": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "New model unlocked!", "newAreaTx": "{a} is ready to shine! Chapter 2 begins.", "goThere": "Let's go!", "season": "You finished chapter 2! A new model is coming soon.", "b0": "Pop star look", "b0d": "Little stars and thigh-highs.", "b1": "Glitter makeup", "b1d": "Silver sparkle.", "b2": "Cyber DJ look", "b2d": "For the rooftop party.", "b3": "Star necklace", "b3d": "A shiny detail.", "b4": "Mermaid look", "b4d": "Iridescent scales and pearls.", "b5": "Winter schoolgirl", "b5d": "Beret, sweater and plaid.", "b6": "Crystal tiara", "b6d": "For gala night.", "b7": "Galaxy dress", "b7d": "Constellations and sparkle.", "b8": "Star makeup bag", "b8d": "Ready for the show.", "b9": "Moonlight Show!", "b9d": "Princess of the moon."}, "pt": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "Nova modelo desbloqueada!", "newAreaTx": "{a} está pronta para brilhar! Começa o capítulo 2.", "goThere": "Vamos!", "season": "Você terminou o capítulo 2! Uma nova modelo chega em breve.", "b0": "Look pop star", "b0d": "Estrelinhas e meias 7/8.", "b1": "Maquiagem com glitter", "b1d": "Brilho prateado.", "b2": "Look DJ cyber", "b2d": "Para a festa no terraço.", "b3": "Colar de estrela", "b3d": "Um detalhe que brilha.", "b4": "Look sereia", "b4d": "Escamas furta-cor e pérolas.", "b5": "Colegial de inverno", "b5d": "Boina, suéter e xadrez.", "b6": "Tiara de cristal", "b6d": "Para a noite de gala.", "b7": "Vestido galáxia", "b7d": "Constelações e brilho.", "b8": "Nécessaire de estrela", "b8d": "Tudo pronto para o desfile.", "b9": "Desfile da Lua!", "b9d": "Princesa da lua."}}) Object.assign(TX[k], {"es": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "¡Nueva modelo desbloqueada!", "newAreaTx": "¡{a} está lista para brillar! Empieza el capítulo 2.", "goThere": "¡Vamos!", "season": "¡Terminaste el capítulo 2! Pronto llega una nueva modelo.", "b0": "Look estrella pop", "b0d": "Estrellitas y medias largas.", "b1": "Maquillaje con brillos", "b1d": "Glitter plateado.", "b2": "Look DJ cyber", "b2d": "Para la fiesta en la terraza.", "b3": "Collar de estrella", "b3d": "Un detalle que brilla.", "b4": "Look sirena", "b4d": "Escamas tornasol y perlas.", "b5": "Colegiala de invierno", "b5d": "Boina, suéter y cuadrillé.", "b6": "Tiara de cristal", "b6d": "Para la noche de gala.", "b7": "Vestido galaxia", "b7d": "Constelaciones y brillos.", "b8": "Neceser de estrella", "b8d": "Todo listo para el desfile.", "b9": "¡Desfile de la Luna!", "b9d": "Princesa de la luna."}, "en": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "New model unlocked!", "newAreaTx": "{a} is ready to shine! Chapter 2 begins.", "goThere": "Let's go!", "season": "You finished chapter 2! A new model is coming soon.", "b0": "Pop star look", "b0d": "Little stars and thigh-highs.", "b1": "Glitter makeup", "b1d": "Silver sparkle.", "b2": "Cyber DJ look", "b2d": "For the rooftop party.", "b3": "Star necklace", "b3d": "A shiny detail.", "b4": "Mermaid look", "b4d": "Iridescent scales and pearls.", "b5": "Winter schoolgirl", "b5d": "Beret, sweater and plaid.", "b6": "Crystal tiara", "b6d": "For gala night.", "b7": "Galaxy dress", "b7d": "Constellations and sparkle.", "b8": "Star makeup bag", "b8d": "Ready for the show.", "b9": "Moonlight Show!", "b9d": "Princess of the moon."}, "pt": {"taskTitle": "Looks", "taskTitleM": "Looks", "areaNames": ["Zara", "Luna"], "newArea": "Nova modelo desbloqueada!", "newAreaTx": "{a} está pronta para brilhar! Começa o capítulo 2.", "goThere": "Vamos!", "season": "Você terminou o capítulo 2! Uma nova modelo chega em breve.", "b0": "Look pop star", "b0d": "Estrelinhas e meias 7/8.", "b1": "Maquiagem com glitter", "b1d": "Brilho prateado.", "b2": "Look DJ cyber", "b2d": "Para a festa no terraço.", "b3": "Colar de estrela", "b3d": "Um detalhe que brilha.", "b4": "Look sereia", "b4d": "Escamas furta-cor e pérolas.", "b5": "Colegial de inverno", "b5d": "Boina, suéter e xadrez.", "b6": "Tiara de cristal", "b6d": "Para a noite de gala.", "b7": "Vestido galáxia", "b7d": "Constelações e brilho.", "b8": "Nécessaire de estrela", "b8d": "Tudo pronto para o desfile.", "b9": "Desfile da Lua!", "b9d": "Princesa da lua."}}[k]);
for (const k in {"es": {"areaNames": ["Zara", "Luna", "Akane"], "season": "¡Terminaste el capítulo 3! Pronto llega una nueva modelo.", "c0": "Kimono moderno", "c0d": "Cerezos y obi rosa.", "c1": "Rubor de cerezo", "c1d": "Un toque rosado.", "c2": "Look rockero", "c2d": "Cuero rojo y escocés.", "c3": "Tenista chic", "c3d": "Blanco y rojo deportivo.", "c4": "Anillo de rubí", "c4d": "Brilla como el fuego.", "c5": "Idol de fuego", "c5d": "Llamas doradas y tul.", "c6": "Canasta de spa", "c6d": "Para relajarse antes del show.", "c7": "Gala rubí", "c7d": "Cristales rojos.", "c8": "Neceser de gala", "c8d": "Todo listo para el festival.", "c9": "¡Festival de los Cerezos!", "c9d": "Princesa de los cerezos."}, "en": {"areaNames": ["Zara", "Luna", "Akane"], "season": "You finished chapter 3! A new model is coming soon.", "c0": "Modern kimono", "c0d": "Cherry blossoms and a pink obi.", "c1": "Cherry blush", "c1d": "A rosy touch.", "c2": "Rock look", "c2d": "Red leather and plaid.", "c3": "Chic tennis", "c3d": "Sporty white and red.", "c4": "Ruby ring", "c4d": "Shines like fire.", "c5": "Fire idol", "c5d": "Golden flames and tulle.", "c6": "Spa basket", "c6d": "Relax before the show.", "c7": "Ruby gala", "c7d": "Red crystals.", "c8": "Gala makeup bag", "c8d": "Ready for the festival.", "c9": "Cherry Blossom Festival!", "c9d": "Cherry blossom princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane"], "season": "Você terminou o capítulo 3! Uma nova modelo chega em breve.", "c0": "Quimono moderno", "c0d": "Cerejeiras e obi rosa.", "c1": "Blush de cerejeira", "c1d": "Um toque rosado.", "c2": "Look rock", "c2d": "Couro vermelho e xadrez.", "c3": "Tenista chique", "c3d": "Branco e vermelho esportivo.", "c4": "Anel de rubi", "c4d": "Brilha como fogo.", "c5": "Idol de fogo", "c5d": "Chamas douradas e tule.", "c6": "Cesta de spa", "c6d": "Para relaxar antes do show.", "c7": "Gala rubi", "c7d": "Cristais vermelhos.", "c8": "Nécessaire de gala", "c8d": "Tudo pronto para o festival.", "c9": "Festival das Cerejeiras!", "c9d": "Princesa das cerejeiras."}}) Object.assign(TX[k], {"es": {"areaNames": ["Zara", "Luna", "Akane"], "season": "¡Terminaste el capítulo 3! Pronto llega una nueva modelo.", "c0": "Kimono moderno", "c0d": "Cerezos y obi rosa.", "c1": "Rubor de cerezo", "c1d": "Un toque rosado.", "c2": "Look rockero", "c2d": "Cuero rojo y escocés.", "c3": "Tenista chic", "c3d": "Blanco y rojo deportivo.", "c4": "Anillo de rubí", "c4d": "Brilla como el fuego.", "c5": "Idol de fuego", "c5d": "Llamas doradas y tul.", "c6": "Canasta de spa", "c6d": "Para relajarse antes del show.", "c7": "Gala rubí", "c7d": "Cristales rojos.", "c8": "Neceser de gala", "c8d": "Todo listo para el festival.", "c9": "¡Festival de los Cerezos!", "c9d": "Princesa de los cerezos."}, "en": {"areaNames": ["Zara", "Luna", "Akane"], "season": "You finished chapter 3! A new model is coming soon.", "c0": "Modern kimono", "c0d": "Cherry blossoms and a pink obi.", "c1": "Cherry blush", "c1d": "A rosy touch.", "c2": "Rock look", "c2d": "Red leather and plaid.", "c3": "Chic tennis", "c3d": "Sporty white and red.", "c4": "Ruby ring", "c4d": "Shines like fire.", "c5": "Fire idol", "c5d": "Golden flames and tulle.", "c6": "Spa basket", "c6d": "Relax before the show.", "c7": "Ruby gala", "c7d": "Red crystals.", "c8": "Gala makeup bag", "c8d": "Ready for the festival.", "c9": "Cherry Blossom Festival!", "c9d": "Cherry blossom princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane"], "season": "Você terminou o capítulo 3! Uma nova modelo chega em breve.", "c0": "Quimono moderno", "c0d": "Cerejeiras e obi rosa.", "c1": "Blush de cerejeira", "c1d": "Um toque rosado.", "c2": "Look rock", "c2d": "Couro vermelho e xadrez.", "c3": "Tenista chique", "c3d": "Branco e vermelho esportivo.", "c4": "Anel de rubi", "c4d": "Brilha como fogo.", "c5": "Idol de fogo", "c5d": "Chamas douradas e tule.", "c6": "Cesta de spa", "c6d": "Para relaxar antes do show.", "c7": "Gala rubi", "c7d": "Cristais vermelhos.", "c8": "Nécessaire de gala", "c8d": "Tudo pronto para o festival.", "c9": "Festival das Cerejeiras!", "c9d": "Princesa das cerejeiras."}}[k]);
for (const k in {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "¡Terminaste el capítulo 4! Pronto llega una nueva modelo.", "d0": "Look K-pop idol", "d0d": "Brillos, moño y micrófono.", "d1": "Esmalte brillante", "d1d": "Uñas de estrella.", "d2": "Pastel streetwear", "d2d": "Buzo de conejito.", "d3": "Hanbok moderno", "d3d": "Seda celeste y rosa.", "d4": "Pulsera de cuentas", "d4d": "Para la buena suerte.", "d5": "Look holográfico", "d5d": "Brilla con cada luz.", "d6": "Baño de burbujas", "d6d": "Para relajarse antes del debut.", "d7": "Gala de perlas", "d7d": "Terciopelo negro y perlas.", "d8": "Neceser de estrella", "d8d": "Lista para el escenario.", "d9": "¡El gran concierto!", "d9d": "Princesa idol."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "You finished chapter 4! A new model is coming soon.", "d0": "K-pop idol look", "d0d": "Sparkles, bow and mic.", "d1": "Shiny polish", "d1d": "Star nails.", "d2": "Pastel streetwear", "d2d": "Bunny sweater.", "d3": "Modern hanbok", "d3d": "Light blue and pink silk.", "d4": "Bead bracelet", "d4d": "For good luck.", "d5": "Holographic look", "d5d": "Shines in every light.", "d6": "Bubble bath", "d6d": "Relax before the debut.", "d7": "Pearl gala", "d7d": "Black velvet and pearls.", "d8": "Star makeup bag", "d8d": "Ready for the stage.", "d9": "The big concert!", "d9d": "Idol princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "Você terminou o capítulo 4! Uma nova modelo chega em breve.", "d0": "Look K-pop idol", "d0d": "Brilhos, laço e microfone.", "d1": "Esmalte brilhante", "d1d": "Unhas de estrela.", "d2": "Pastel streetwear", "d2d": "Moletom de coelhinho.", "d3": "Hanbok moderno", "d3d": "Seda azul e rosa.", "d4": "Pulseira de contas", "d4d": "Para dar sorte.", "d5": "Look holográfico", "d5d": "Brilha com cada luz.", "d6": "Banho de espuma", "d6d": "Para relaxar antes da estreia.", "d7": "Gala de pérolas", "d7d": "Veludo preto e pérolas.", "d8": "Nécessaire de estrela", "d8d": "Pronta para o palco.", "d9": "O grande show!", "d9d": "Princesa idol."}}) Object.assign(TX[k], {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "¡Terminaste el capítulo 4! Pronto llega una nueva modelo.", "d0": "Look K-pop idol", "d0d": "Brillos, moño y micrófono.", "d1": "Esmalte brillante", "d1d": "Uñas de estrella.", "d2": "Pastel streetwear", "d2d": "Buzo de conejito.", "d3": "Hanbok moderno", "d3d": "Seda celeste y rosa.", "d4": "Pulsera de cuentas", "d4d": "Para la buena suerte.", "d5": "Look holográfico", "d5d": "Brilla con cada luz.", "d6": "Baño de burbujas", "d6d": "Para relajarse antes del debut.", "d7": "Gala de perlas", "d7d": "Terciopelo negro y perlas.", "d8": "Neceser de estrella", "d8d": "Lista para el escenario.", "d9": "¡El gran concierto!", "d9d": "Princesa idol."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "You finished chapter 4! A new model is coming soon.", "d0": "K-pop idol look", "d0d": "Sparkles, bow and mic.", "d1": "Shiny polish", "d1d": "Star nails.", "d2": "Pastel streetwear", "d2d": "Bunny sweater.", "d3": "Modern hanbok", "d3d": "Light blue and pink silk.", "d4": "Bead bracelet", "d4d": "For good luck.", "d5": "Holographic look", "d5d": "Shines in every light.", "d6": "Bubble bath", "d6d": "Relax before the debut.", "d7": "Pearl gala", "d7d": "Black velvet and pearls.", "d8": "Star makeup bag", "d8d": "Ready for the stage.", "d9": "The big concert!", "d9d": "Idol princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina"], "season": "Você terminou o capítulo 4! Uma nova modelo chega em breve.", "d0": "Look K-pop idol", "d0d": "Brilhos, laço e microfone.", "d1": "Esmalte brilhante", "d1d": "Unhas de estrela.", "d2": "Pastel streetwear", "d2d": "Moletom de coelhinho.", "d3": "Hanbok moderno", "d3d": "Seda azul e rosa.", "d4": "Pulseira de contas", "d4d": "Para dar sorte.", "d5": "Look holográfico", "d5d": "Brilha com cada luz.", "d6": "Banho de espuma", "d6d": "Para relaxar antes da estreia.", "d7": "Gala de pérolas", "d7d": "Veludo preto e pérolas.", "d8": "Nécessaire de estrela", "d8d": "Pronta para o palco.", "d9": "O grande show!", "d9d": "Princesa idol."}}[k]);
for (const k in {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "¡Terminaste el capítulo 5! Pronto llega una nueva modelo.", "e0": "Look tropical", "e0d": "Hibiscos y volados.", "e1": "Labial coral", "e1d": "Color de atardecer.", "e2": "Bailarina de salsa", "e2d": "Volados que giran.", "e3": "Surfista chic", "e3d": "Turquesa y blanco.", "e4": "Aros de perla", "e4d": "Brillo de mar.", "e5": "Look de carnaval", "e5d": "Plumas y lentejuelas.", "e6": "Jabones de corazón", "e6d": "Para después de la tormenta.", "e7": "Gala esmeralda", "e7d": "Verde que brilla.", "e8": "Set de perfumes", "e8d": "Aroma tropical.", "e9": "¡Desfile sobre el mar!", "e9d": "Princesa del mar."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "You finished chapter 5! A new model is coming soon.", "e0": "Tropical look", "e0d": "Hibiscus and ruffles.", "e1": "Coral lipstick", "e1d": "Sunset color.", "e2": "Salsa dancer", "e2d": "Spinning ruffles.", "e3": "Chic surfer", "e3d": "Turquoise and white.", "e4": "Pearl earrings", "e4d": "Sea sparkle.", "e5": "Carnival look", "e5d": "Feathers and sequins.", "e6": "Heart soaps", "e6d": "For after the storm.", "e7": "Emerald gala", "e7d": "Shining green.", "e8": "Perfume set", "e8d": "Tropical scent.", "e9": "Runway over the sea!", "e9d": "Princess of the sea."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "Você terminou o capítulo 5! Uma nova modelo chega em breve.", "e0": "Look tropical", "e0d": "Hibiscos e babados.", "e1": "Batom coral", "e1d": "Cor de pôr do sol.", "e2": "Dançarina de salsa", "e2d": "Babados que giram.", "e3": "Surfista chique", "e3d": "Turquesa e branco.", "e4": "Brincos de pérola", "e4d": "Brilho do mar.", "e5": "Look de carnaval", "e5d": "Penas e paetês.", "e6": "Sabonetes de coração", "e6d": "Para depois da tempestade.", "e7": "Gala esmeralda", "e7d": "Verde que brilha.", "e8": "Kit de perfumes", "e8d": "Aroma tropical.", "e9": "Desfile sobre o mar!", "e9d": "Princesa do mar."}}) Object.assign(TX[k], {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "¡Terminaste el capítulo 5! Pronto llega una nueva modelo.", "e0": "Look tropical", "e0d": "Hibiscos y volados.", "e1": "Labial coral", "e1d": "Color de atardecer.", "e2": "Bailarina de salsa", "e2d": "Volados que giran.", "e3": "Surfista chic", "e3d": "Turquesa y blanco.", "e4": "Aros de perla", "e4d": "Brillo de mar.", "e5": "Look de carnaval", "e5d": "Plumas y lentejuelas.", "e6": "Jabones de corazón", "e6d": "Para después de la tormenta.", "e7": "Gala esmeralda", "e7d": "Verde que brilla.", "e8": "Set de perfumes", "e8d": "Aroma tropical.", "e9": "¡Desfile sobre el mar!", "e9d": "Princesa del mar."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "You finished chapter 5! A new model is coming soon.", "e0": "Tropical look", "e0d": "Hibiscus and ruffles.", "e1": "Coral lipstick", "e1d": "Sunset color.", "e2": "Salsa dancer", "e2d": "Spinning ruffles.", "e3": "Chic surfer", "e3d": "Turquoise and white.", "e4": "Pearl earrings", "e4d": "Sea sparkle.", "e5": "Carnival look", "e5d": "Feathers and sequins.", "e6": "Heart soaps", "e6d": "For after the storm.", "e7": "Emerald gala", "e7d": "Shining green.", "e8": "Perfume set", "e8d": "Tropical scent.", "e9": "Runway over the sea!", "e9d": "Princess of the sea."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina"], "season": "Você terminou o capítulo 5! Uma nova modelo chega em breve.", "e0": "Look tropical", "e0d": "Hibiscos e babados.", "e1": "Batom coral", "e1d": "Cor de pôr do sol.", "e2": "Dançarina de salsa", "e2d": "Babados que giram.", "e3": "Surfista chique", "e3d": "Turquesa e branco.", "e4": "Brincos de pérola", "e4d": "Brilho do mar.", "e5": "Look de carnaval", "e5d": "Penas e paetês.", "e6": "Sabonetes de coração", "e6d": "Para depois da tempestade.", "e7": "Gala esmeralda", "e7d": "Verde que brilha.", "e8": "Kit de perfumes", "e8d": "Aroma tropical.", "e9": "Desfile sobre o mar!", "e9d": "Princesa do mar."}}[k]);
for (const k in {"es": {"energyT": "Vidas", "helpTx": "Tocá Jugar para pasar niveles: deslizá las piezas y juntá 3 o más iguales. Con 4 en línea creás un labial que borra una fila, con 5 en L una bomba de brillo y con 5 en línea una corona que borra un color. Cada nivel te da estrellas: usalas para desbloquear looks y avanzar en la historia."}, "en": {"energyT": "Lives", "helpTx": "Tap Play to beat levels: swipe pieces and match 3 or more of the same. 4 in a row makes a striped piece that clears a line, 5 in an L makes a sparkle bomb and 5 in a row makes a crown that clears a color. Each level gives you stars: use them to unlock looks and continue the story."}, "pt": {"energyT": "Vidas", "helpTx": "Toque em Jogar para passar de nível: deslize as peças e junte 3 ou mais iguais. Com 4 em linha você cria uma peça que limpa uma fileira, com 5 em L uma bomba de brilho e com 5 em linha uma coroa que apaga uma cor. Cada nível dá estrelas: use-as para desbloquear looks e avançar na história."}}) Object.assign(TX[k], {"es": {"energyT": "Vidas", "helpTx": "Tocá Jugar para pasar niveles: deslizá las piezas y juntá 3 o más iguales. Con 4 en línea creás un labial que borra una fila, con 5 en L una bomba de brillo y con 5 en línea una corona que borra un color. Cada nivel te da estrellas: usalas para desbloquear looks y avanzar en la historia."}, "en": {"energyT": "Lives", "helpTx": "Tap Play to beat levels: swipe pieces and match 3 or more of the same. 4 in a row makes a striped piece that clears a line, 5 in an L makes a sparkle bomb and 5 in a row makes a crown that clears a color. Each level gives you stars: use them to unlock looks and continue the story."}, "pt": {"energyT": "Vidas", "helpTx": "Toque em Jogar para passar de nível: deslize as peças e junte 3 ou mais iguais. Com 4 em linha você cria uma peça que limpa uma fileira, com 5 em L uma bomba de brilho e com 5 em linha uma coroa que apaga uma cor. Cada nível dá estrelas: use-as para desbloquear looks e avançar na história."}}[k]);
for (const k in {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "¡Terminaste la temporada 1! Las 9 modelos ya son princesas. Pronto llegan nuevas aventuras.", "newAreaTx": "¡{a} está lista para brillar! Empieza un nuevo capítulo.", "f0": "Boina parisina", "f0d": "Rayas, moño rojo y charol.", "f1": "Labial cereza", "f1d": "Un rojo de película.", "f2": "Gala rosa pastel", "f2d": "Encaje, tul y perlas.", "f3": "Zapatos de charol", "f3d": "Brillan en cada paso.", "f4": "Look de pintora", "f4d": "Pintura, jean y pañuelo.", "f5": "Collar de perlas", "f5d": "Elegancia de París.", "f6": "Invierno en París", "f6d": "Abrigo rojo y botas.", "f7": "Vestido negro", "f7d": "Guantes y diamantes.", "f8": "Perfume de rosas", "f8d": "Aroma de jardín francés.", "f9": "¡Desfile en la Torre!", "f9d": "Princesa de champagne.", "g0": "Look de nieve", "g0d": "Piel blanca y brillos.", "g1": "Rubor de hielo", "g1d": "Mejillas de porcelana.", "g2": "Patinadora", "g2d": "Gasa lila y cristales.", "g3": "Harajuku pastel", "g3d": "Orejitas de gato y nubes.", "g4": "Aros de copo", "g4d": "Cristal que brilla.", "g5": "Hada de las nieves", "g5d": "Alas de escarcha.", "g6": "Crema de invierno", "g6d": "Para el frío de Tokio.", "g7": "Idol plateada", "g7d": "Para el gran show.", "g8": "Baño de burbujas", "g8d": "Relax después del ensayo.", "g9": "¡Gala sobre hielo!", "g9d": "Reina de las nieves.", "h0": "Look de corazones", "h0d": "Jean, parches y rosa.", "h1": "Brillo de frutilla", "h1d": "Labios dulces.", "h2": "Porrista", "h2d": "Pompones y moño.", "h3": "Vestido de feria", "h3d": "Cuadrillé y sombrero.", "h4": "Pulsera de dijes", "h4d": "Recuerdos de la feria.", "h5": "Estrella de rock", "h5d": "Cuero, tachas y guitarra.", "h6": "Jabón de algodón", "h6d": "Dulce y suave.", "h7": "Algodón de azúcar", "h7d": "Tul de colores.", "h8": "Paleta de sombras", "h8d": "Brillos pastel.", "h9": "¡Desfile en la feria!", "h9d": "Princesa dorada.", "i0": "Look de seda", "i0d": "Fucsia y dorado.", "i1": "Kohl dorado", "i1d": "Mirada de estrella.", "i2": "Bailarina", "i2d": "Una falda que gira.", "i3": "Look de verano", "i3d": "Lino lila y sombrero.", "i4": "Aros de luna", "i4d": "Oro y filigrana.", "i5": "Fiesta de colores", "i5d": "¡Polvo de todos los colores!", "i6": "Pulseras de cristal", "i6d": "Tintinean al bailar.", "i7": "Gala zafiro", "i7d": "Estrellas azules.", "i8": "Aceite de jazmín", "i8d": "Perfume del palacio.", "i9": "¡Desfile en el palacio!", "i9d": "Princesa rubí."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "You finished season 1! All 9 models are princesses now. New adventures are coming soon.", "newAreaTx": "{a} is ready to shine! A new chapter begins.", "f0": "Parisian beret", "f0d": "Stripes, red bow and patent shoes.", "f1": "Cherry lipstick", "f1d": "A movie-star red.", "f2": "Pastel pink gala", "f2d": "Lace, tulle and pearls.", "f3": "Patent shoes", "f3d": "They shine with every step.", "f4": "Painter look", "f4d": "Paint, denim and a scarf.", "f5": "Pearl necklace", "f5d": "Paris elegance.", "f6": "Winter in Paris", "f6d": "Red coat and boots.", "f7": "Little black dress", "f7d": "Gloves and diamonds.", "f8": "Rose perfume", "f8d": "A French garden scent.", "f9": "Eiffel Tower show!", "f9d": "Champagne princess.", "g0": "Snow look", "g0d": "White fur and sparkles.", "g1": "Icy blush", "g1d": "Porcelain cheeks.", "g2": "Ice skater", "g2d": "Lilac chiffon and crystals.", "g3": "Pastel Harajuku", "g3d": "Cat ears and clouds.", "g4": "Snowflake earrings", "g4d": "Sparkling crystal.", "g5": "Snow fairy", "g5d": "Frosted wings.", "g6": "Winter cream", "g6d": "For the Tokyo cold.", "g7": "Silver idol", "g7d": "For the big show.", "g8": "Bubble bath", "g8d": "Relax after rehearsal.", "g9": "Ice gala!", "g9d": "Snow queen.", "h0": "Hearts look", "h0d": "Denim, patches and pink.", "h1": "Strawberry gloss", "h1d": "Sweet lips.", "h2": "Cheerleader", "h2d": "Pom-poms and a bow.", "h3": "Fair dress", "h3d": "Gingham and a sun hat.", "h4": "Charm bracelet", "h4d": "Memories of the fair.", "h5": "Rock star", "h5d": "Leather, studs and guitar.", "h6": "Cotton soap", "h6d": "Sweet and soft.", "h7": "Cotton candy", "h7d": "Rainbow tulle.", "h8": "Eyeshadow palette", "h8d": "Pastel sparkles.", "h9": "Fair fashion show!", "h9d": "Golden princess.", "i0": "Silk look", "i0d": "Fuchsia and gold.", "i1": "Golden kohl", "i1d": "Star-like eyes.", "i2": "Dancer", "i2d": "A skirt that twirls.", "i3": "Summer look", "i3d": "Lilac linen and a hat.", "i4": "Moon earrings", "i4d": "Gold filigree.", "i5": "Festival of colors", "i5d": "Powder in every color!", "i6": "Glass bangles", "i6d": "They jingle when you dance.", "i7": "Sapphire gala", "i7d": "Blue stars.", "i8": "Jasmine oil", "i8d": "The palace perfume.", "i9": "Palace fashion show!", "i9d": "Ruby princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "Você terminou a temporada 1! As 9 modelos já são princesas. Novas aventuras chegam em breve.", "newAreaTx": "{a} está pronta para brilhar! Começa um novo capítulo.", "f0": "Boina parisiense", "f0d": "Listras, laço vermelho e verniz.", "f1": "Batom cereja", "f1d": "Um vermelho de cinema.", "f2": "Gala rosa pastel", "f2d": "Renda, tule e pérolas.", "f3": "Sapatos de verniz", "f3d": "Brilham a cada passo.", "f4": "Look de pintora", "f4d": "Tinta, jeans e lenço.", "f5": "Colar de pérolas", "f5d": "Elegância de Paris.", "f6": "Inverno em Paris", "f6d": "Casaco vermelho e botas.", "f7": "Vestido preto", "f7d": "Luvas e diamantes.", "f8": "Perfume de rosas", "f8d": "Aroma de jardim francês.", "f9": "Desfile na Torre!", "f9d": "Princesa champagne.", "g0": "Look de neve", "g0d": "Pelo branco e brilhos.", "g1": "Blush de gelo", "g1d": "Bochechas de porcelana.", "g2": "Patinadora", "g2d": "Chiffon lilás e cristais.", "g3": "Harajuku pastel", "g3d": "Orelhinhas de gato e nuvens.", "g4": "Brincos de floco", "g4d": "Cristal que brilha.", "g5": "Fada da neve", "g5d": "Asas de geada.", "g6": "Creme de inverno", "g6d": "Para o frio de Tóquio.", "g7": "Idol prateada", "g7d": "Para o grande show.", "g8": "Banho de espuma", "g8d": "Relaxar depois do ensaio.", "g9": "Gala no gelo!", "g9d": "Rainha da neve.", "h0": "Look de corações", "h0d": "Jeans, patches e rosa.", "h1": "Gloss de morango", "h1d": "Lábios doces.", "h2": "Líder de torcida", "h2d": "Pompons e laço.", "h3": "Vestido de feira", "h3d": "Xadrez e chapéu.", "h4": "Pulseira de pingentes", "h4d": "Lembranças da feira.", "h5": "Estrela do rock", "h5d": "Couro, tachas e guitarra.", "h6": "Sabonete de algodão", "h6d": "Doce e macio.", "h7": "Algodão-doce", "h7d": "Tule colorido.", "h8": "Paleta de sombras", "h8d": "Brilhos pastel.", "h9": "Desfile na feira!", "h9d": "Princesa dourada.", "i0": "Look de seda", "i0d": "Fúcsia e dourado.", "i1": "Kajal dourado", "i1d": "Olhar de estrela.", "i2": "Dançarina", "i2d": "Uma saia que gira.", "i3": "Look de verão", "i3d": "Linho lilás e chapéu.", "i4": "Brincos de lua", "i4d": "Ouro e filigrana.", "i5": "Festa das cores", "i5d": "Pó de todas as cores!", "i6": "Pulseiras de vidro", "i6d": "Tilintam ao dançar.", "i7": "Gala safira", "i7d": "Estrelas azuis.", "i8": "Óleo de jasmim", "i8d": "O perfume do palácio.", "i9": "Desfile no palácio!", "i9d": "Princesa rubi."}}) Object.assign(TX[k], {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "¡Terminaste la temporada 1! Las 9 modelos ya son princesas. Pronto llegan nuevas aventuras.", "newAreaTx": "¡{a} está lista para brillar! Empieza un nuevo capítulo.", "f0": "Boina parisina", "f0d": "Rayas, moño rojo y charol.", "f1": "Labial cereza", "f1d": "Un rojo de película.", "f2": "Gala rosa pastel", "f2d": "Encaje, tul y perlas.", "f3": "Zapatos de charol", "f3d": "Brillan en cada paso.", "f4": "Look de pintora", "f4d": "Pintura, jean y pañuelo.", "f5": "Collar de perlas", "f5d": "Elegancia de París.", "f6": "Invierno en París", "f6d": "Abrigo rojo y botas.", "f7": "Vestido negro", "f7d": "Guantes y diamantes.", "f8": "Perfume de rosas", "f8d": "Aroma de jardín francés.", "f9": "¡Desfile en la Torre!", "f9d": "Princesa de champagne.", "g0": "Look de nieve", "g0d": "Piel blanca y brillos.", "g1": "Rubor de hielo", "g1d": "Mejillas de porcelana.", "g2": "Patinadora", "g2d": "Gasa lila y cristales.", "g3": "Harajuku pastel", "g3d": "Orejitas de gato y nubes.", "g4": "Aros de copo", "g4d": "Cristal que brilla.", "g5": "Hada de las nieves", "g5d": "Alas de escarcha.", "g6": "Crema de invierno", "g6d": "Para el frío de Tokio.", "g7": "Idol plateada", "g7d": "Para el gran show.", "g8": "Baño de burbujas", "g8d": "Relax después del ensayo.", "g9": "¡Gala sobre hielo!", "g9d": "Reina de las nieves.", "h0": "Look de corazones", "h0d": "Jean, parches y rosa.", "h1": "Brillo de frutilla", "h1d": "Labios dulces.", "h2": "Porrista", "h2d": "Pompones y moño.", "h3": "Vestido de feria", "h3d": "Cuadrillé y sombrero.", "h4": "Pulsera de dijes", "h4d": "Recuerdos de la feria.", "h5": "Estrella de rock", "h5d": "Cuero, tachas y guitarra.", "h6": "Jabón de algodón", "h6d": "Dulce y suave.", "h7": "Algodón de azúcar", "h7d": "Tul de colores.", "h8": "Paleta de sombras", "h8d": "Brillos pastel.", "h9": "¡Desfile en la feria!", "h9d": "Princesa dorada.", "i0": "Look de seda", "i0d": "Fucsia y dorado.", "i1": "Kohl dorado", "i1d": "Mirada de estrella.", "i2": "Bailarina", "i2d": "Una falda que gira.", "i3": "Look de verano", "i3d": "Lino lila y sombrero.", "i4": "Aros de luna", "i4d": "Oro y filigrana.", "i5": "Fiesta de colores", "i5d": "¡Polvo de todos los colores!", "i6": "Pulseras de cristal", "i6d": "Tintinean al bailar.", "i7": "Gala zafiro", "i7d": "Estrellas azules.", "i8": "Aceite de jazmín", "i8d": "Perfume del palacio.", "i9": "¡Desfile en el palacio!", "i9d": "Princesa rubí."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "You finished season 1! All 9 models are princesses now. New adventures are coming soon.", "newAreaTx": "{a} is ready to shine! A new chapter begins.", "f0": "Parisian beret", "f0d": "Stripes, red bow and patent shoes.", "f1": "Cherry lipstick", "f1d": "A movie-star red.", "f2": "Pastel pink gala", "f2d": "Lace, tulle and pearls.", "f3": "Patent shoes", "f3d": "They shine with every step.", "f4": "Painter look", "f4d": "Paint, denim and a scarf.", "f5": "Pearl necklace", "f5d": "Paris elegance.", "f6": "Winter in Paris", "f6d": "Red coat and boots.", "f7": "Little black dress", "f7d": "Gloves and diamonds.", "f8": "Rose perfume", "f8d": "A French garden scent.", "f9": "Eiffel Tower show!", "f9d": "Champagne princess.", "g0": "Snow look", "g0d": "White fur and sparkles.", "g1": "Icy blush", "g1d": "Porcelain cheeks.", "g2": "Ice skater", "g2d": "Lilac chiffon and crystals.", "g3": "Pastel Harajuku", "g3d": "Cat ears and clouds.", "g4": "Snowflake earrings", "g4d": "Sparkling crystal.", "g5": "Snow fairy", "g5d": "Frosted wings.", "g6": "Winter cream", "g6d": "For the Tokyo cold.", "g7": "Silver idol", "g7d": "For the big show.", "g8": "Bubble bath", "g8d": "Relax after rehearsal.", "g9": "Ice gala!", "g9d": "Snow queen.", "h0": "Hearts look", "h0d": "Denim, patches and pink.", "h1": "Strawberry gloss", "h1d": "Sweet lips.", "h2": "Cheerleader", "h2d": "Pom-poms and a bow.", "h3": "Fair dress", "h3d": "Gingham and a sun hat.", "h4": "Charm bracelet", "h4d": "Memories of the fair.", "h5": "Rock star", "h5d": "Leather, studs and guitar.", "h6": "Cotton soap", "h6d": "Sweet and soft.", "h7": "Cotton candy", "h7d": "Rainbow tulle.", "h8": "Eyeshadow palette", "h8d": "Pastel sparkles.", "h9": "Fair fashion show!", "h9d": "Golden princess.", "i0": "Silk look", "i0d": "Fuchsia and gold.", "i1": "Golden kohl", "i1d": "Star-like eyes.", "i2": "Dancer", "i2d": "A skirt that twirls.", "i3": "Summer look", "i3d": "Lilac linen and a hat.", "i4": "Moon earrings", "i4d": "Gold filigree.", "i5": "Festival of colors", "i5d": "Powder in every color!", "i6": "Glass bangles", "i6d": "They jingle when you dance.", "i7": "Sapphire gala", "i7d": "Blue stars.", "i8": "Jasmine oil", "i8d": "The palace perfume.", "i9": "Palace fashion show!", "i9d": "Ruby princess."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya"], "season": "Você terminou a temporada 1! As 9 modelos já são princesas. Novas aventuras chegam em breve.", "newAreaTx": "{a} está pronta para brilhar! Começa um novo capítulo.", "f0": "Boina parisiense", "f0d": "Listras, laço vermelho e verniz.", "f1": "Batom cereja", "f1d": "Um vermelho de cinema.", "f2": "Gala rosa pastel", "f2d": "Renda, tule e pérolas.", "f3": "Sapatos de verniz", "f3d": "Brilham a cada passo.", "f4": "Look de pintora", "f4d": "Tinta, jeans e lenço.", "f5": "Colar de pérolas", "f5d": "Elegância de Paris.", "f6": "Inverno em Paris", "f6d": "Casaco vermelho e botas.", "f7": "Vestido preto", "f7d": "Luvas e diamantes.", "f8": "Perfume de rosas", "f8d": "Aroma de jardim francês.", "f9": "Desfile na Torre!", "f9d": "Princesa champagne.", "g0": "Look de neve", "g0d": "Pelo branco e brilhos.", "g1": "Blush de gelo", "g1d": "Bochechas de porcelana.", "g2": "Patinadora", "g2d": "Chiffon lilás e cristais.", "g3": "Harajuku pastel", "g3d": "Orelhinhas de gato e nuvens.", "g4": "Brincos de floco", "g4d": "Cristal que brilha.", "g5": "Fada da neve", "g5d": "Asas de geada.", "g6": "Creme de inverno", "g6d": "Para o frio de Tóquio.", "g7": "Idol prateada", "g7d": "Para o grande show.", "g8": "Banho de espuma", "g8d": "Relaxar depois do ensaio.", "g9": "Gala no gelo!", "g9d": "Rainha da neve.", "h0": "Look de corações", "h0d": "Jeans, patches e rosa.", "h1": "Gloss de morango", "h1d": "Lábios doces.", "h2": "Líder de torcida", "h2d": "Pompons e laço.", "h3": "Vestido de feira", "h3d": "Xadrez e chapéu.", "h4": "Pulseira de pingentes", "h4d": "Lembranças da feira.", "h5": "Estrela do rock", "h5d": "Couro, tachas e guitarra.", "h6": "Sabonete de algodão", "h6d": "Doce e macio.", "h7": "Algodão-doce", "h7d": "Tule colorido.", "h8": "Paleta de sombras", "h8d": "Brilhos pastel.", "h9": "Desfile na feira!", "h9d": "Princesa dourada.", "i0": "Look de seda", "i0d": "Fúcsia e dourado.", "i1": "Kajal dourado", "i1d": "Olhar de estrela.", "i2": "Dançarina", "i2d": "Uma saia que gira.", "i3": "Look de verão", "i3d": "Linho lilás e chapéu.", "i4": "Brincos de lua", "i4d": "Ouro e filigrana.", "i5": "Festa das cores", "i5d": "Pó de todas as cores!", "i6": "Pulseiras de vidro", "i6d": "Tilintam ao dançar.", "i7": "Gala safira", "i7d": "Estrelas azuis.", "i8": "Óleo de jasmim", "i8d": "O perfume do palácio.", "i9": "Desfile no palácio!", "i9d": "Princesa rubi."}}[k]);
for (const k in {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Verano"], "season": "¡Terminaste la temporada 1! Las 9 princesas ganaron la Copa del Verano juntas. Pronto llegan nuevas aventuras.", "j0": "Bikini de hibisco", "j0d": "Coral y volados.", "j1": "Protector solar", "j1d": "Brillo de verano.", "j2": "Bikini de lunares", "j2d": "Amarillo limón.", "j3": "Bikini de estrellas", "j3d": "Lila y plata.", "j4": "Kimono de cerezo", "j4d": "Flores de verano.", "j5": "Gloss de coco", "j5d": "Sabor tropical.", "j6": "Bikini de volados", "j6d": "Celeste y conejito.", "j7": "Bikini de corazones", "j7d": "Con helado incluido.", "j8": "Pareo dorado", "j8d": "Turquesa y oro.", "j9": "¡Copa Princesa del Verano!", "j9d": "Todas juntas."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Summer"], "season": "You finished season 1! The 9 princesses won the Summer Cup together. New adventures are coming soon.", "j0": "Hibiscus bikini", "j0d": "Coral ruffles.", "j1": "Sunscreen", "j1d": "Summer glow.", "j2": "Polka-dot bikini", "j2d": "Lemon yellow.", "j3": "Star bikini", "j3d": "Lilac and silver.", "j4": "Cherry kimono", "j4d": "Summer blossoms.", "j5": "Coconut gloss", "j5d": "Tropical flavor.", "j6": "Ruffle bikini", "j6d": "Baby blue and bunny.", "j7": "Hearts bikini", "j7d": "Ice cream included.", "j8": "Golden sarong", "j8d": "Turquoise and gold.", "j9": "Summer Princess Cup!", "j9d": "All together."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Verão"], "season": "Você terminou a temporada 1! As 9 princesas ganharam a Copa do Verão juntas. Novas aventuras chegam em breve.", "j0": "Biquíni de hibisco", "j0d": "Coral e babados.", "j1": "Protetor solar", "j1d": "Brilho de verão.", "j2": "Biquíni de bolinhas", "j2d": "Amarelo limão.", "j3": "Biquíni de estrelas", "j3d": "Lilás e prata.", "j4": "Quimono de cerejeira", "j4d": "Flores de verão.", "j5": "Gloss de coco", "j5d": "Sabor tropical.", "j6": "Biquíni de babados", "j6d": "Azul e coelhinho.", "j7": "Biquíni de corações", "j7d": "Com sorvete incluído.", "j8": "Canga dourada", "j8d": "Turquesa e ouro.", "j9": "Copa Princesa do Verão!", "j9d": "Todas juntas."}}) Object.assign(TX[k], {"es": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Verano"], "season": "¡Terminaste la temporada 1! Las 9 princesas ganaron la Copa del Verano juntas. Pronto llegan nuevas aventuras.", "j0": "Bikini de hibisco", "j0d": "Coral y volados.", "j1": "Protector solar", "j1d": "Brillo de verano.", "j2": "Bikini de lunares", "j2d": "Amarillo limón.", "j3": "Bikini de estrellas", "j3d": "Lila y plata.", "j4": "Kimono de cerezo", "j4d": "Flores de verano.", "j5": "Gloss de coco", "j5d": "Sabor tropical.", "j6": "Bikini de volados", "j6d": "Celeste y conejito.", "j7": "Bikini de corazones", "j7d": "Con helado incluido.", "j8": "Pareo dorado", "j8d": "Turquesa y oro.", "j9": "¡Copa Princesa del Verano!", "j9d": "Todas juntas."}, "en": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Summer"], "season": "You finished season 1! The 9 princesses won the Summer Cup together. New adventures are coming soon.", "j0": "Hibiscus bikini", "j0d": "Coral ruffles.", "j1": "Sunscreen", "j1d": "Summer glow.", "j2": "Polka-dot bikini", "j2d": "Lemon yellow.", "j3": "Star bikini", "j3d": "Lilac and silver.", "j4": "Cherry kimono", "j4d": "Summer blossoms.", "j5": "Coconut gloss", "j5d": "Tropical flavor.", "j6": "Ruffle bikini", "j6d": "Baby blue and bunny.", "j7": "Hearts bikini", "j7d": "Ice cream included.", "j8": "Golden sarong", "j8d": "Turquoise and gold.", "j9": "Summer Princess Cup!", "j9d": "All together."}, "pt": {"areaNames": ["Zara", "Luna", "Akane", "Mina", "Valentina", "Emma", "Yuki", "Bella", "Priya", "Verão"], "season": "Você terminou a temporada 1! As 9 princesas ganharam a Copa do Verão juntas. Novas aventuras chegam em breve.", "j0": "Biquíni de hibisco", "j0d": "Coral e babados.", "j1": "Protetor solar", "j1d": "Brilho de verão.", "j2": "Biquíni de bolinhas", "j2d": "Amarelo limão.", "j3": "Biquíni de estrelas", "j3d": "Lilás e prata.", "j4": "Quimono de cerejeira", "j4d": "Flores de verão.", "j5": "Gloss de coco", "j5d": "Sabor tropical.", "j6": "Biquíni de babados", "j6d": "Azul e coelhinho.", "j7": "Biquíni de corações", "j7d": "Com sorvete incluído.", "j8": "Canga dourada", "j8d": "Turquesa e ouro.", "j9": "Copa Princesa do Verão!", "j9d": "Todas juntas."}}[k]);
const WHO = {
  en: { bella: 'Bella', priya: 'Priya', mia: 'Zara', rose: 'Emma', nora: 'Luna', victoria: 'Yuki', akane: 'Akane', mina: 'Mina', vale: 'Valentina', narr: '' },
  es: { bella: 'Bella', priya: 'Priya', mia: 'Zara', rose: 'Emma', nora: 'Luna', victoria: 'Yuki', akane: 'Akane', mina: 'Mina', vale: 'Valentina', narr: '' },
  pt: { bella: 'Bella', priya: 'Priya', mia: 'Zara', rose: 'Emma', nora: 'Luna', victoria: 'Yuki', akane: 'Akane', mina: 'Mina', vale: 'Valentina', narr: '' }
};

// story: [speaker, emotion|null, text]  — scene/drama set per block
const STORY = Object.assign({"j0": {"scene": "sc_verano_inicio", "lines": {"es": [["rose", 0, "¡Chicas! Les tengo la última sorpresa de la temporada: ¡la Copa Princesa del Verano!"], ["vale", 0, "¿Un torneo en la playa? ¡Esto es lo mío! ¡Ya tengo la bikini lista!"], ["rose", 0, "Desfilan las nueve. La ganadora se lleva la corona de oro… y la portada de la revista."], ["mia", 0, "Que gane la mejor… ¡pero sin perder la amistad!"]], "en": [["rose", 0, "Girls! I have the last surprise of the season: the Summer Princess Cup!"], ["vale", 0, "A beach contest? This is my thing! My bikini is ready!"], ["rose", 0, "All nine of you will walk. The winner gets the golden crown… and the magazine cover."], ["mia", 0, "May the best one win… without losing our friendship!"]], "pt": [["rose", 0, "Meninas! Tenho a última surpresa da temporada: a Copa Princesa do Verão!"], ["vale", 0, "Um torneio na praia? Isso é comigo! Meu biquíni já está pronto!"], ["rose", 0, "As nove vão desfilar. A vencedora leva a coroa de ouro… e a capa da revista."], ["mia", 0, "Que vença a melhor… sem perder a amizade!"]]}}, "j3": {"lines": {"es": [["nora", 0, "¡Miren este bikini de estrellas! Lila y plateado, como una noche de verano."], ["akane", 0, "Y yo traje un kimono de cerezo. Un pedacito de mi pueblo en la playa."], ["bella", 0, "¡Esto parece la feria del abuelo, pero con mar!"], ["victoria", 0, "Admito que… el sol me sienta bien."]], "en": [["nora", 0, "Look at this star bikini! Lilac and silver, like a summer night."], ["akane", 0, "And I brought a cherry blossom kimono. A little piece of my hometown at the beach."], ["bella", 0, "This feels like Grandpa's fair, but with the sea!"], ["victoria", 0, "I admit that… the sun suits me."]], "pt": [["nora", 0, "Olhem esse biquíni de estrelas! Lilás e prata, como uma noite de verão."], ["akane", 0, "E eu trouxe um quimono de cerejeira. Um pedacinho da minha cidade na praia."], ["bella", 0, "Isso parece a feira do vovô, mas com mar!"], ["victoria", 0, "Admito que… o sol me cai bem."]]}}, "j6": {"scene": "sc_tormenta_playa", "drama": 1, "lines": {"es": [["narr", 0, "La noche antes de la final, una tormenta tropical arrasó la playa…"], ["rose", 0, "El escenario… los globos, las luces… no quedó nada. Vamos a tener que cancelar."], ["mina", 0, "Pero… era la última noche de la temporada."], ["mia", 0, "¡No! Si algo aprendimos este año es que juntas podemos con todo."], ["priya", 0, "Yo traigo faroles. Bella, ¿globos?"], ["bella", 0, "¡Los de la feria! ¡Mil globos!"]], "en": [["narr", 0, "The night before the final, a tropical storm swept the beach…"], ["rose", 0, "The stage… the balloons, the lights… nothing is left. We'll have to cancel."], ["mina", 0, "But… it was the last night of the season."], ["mia", 0, "No! If we learned anything this year, it's that together we can do anything."], ["priya", 0, "I'll bring lanterns. Bella, balloons?"], ["bella", 0, "From the fair! A thousand balloons!"]], "pt": [["narr", 0, "Na noite antes da final, uma tempestade tropical arrasou a praia…"], ["rose", 0, "O palco… os balões, as luzes… não sobrou nada. Vamos ter que cancelar."], ["mina", 0, "Mas… era a última noite da temporada."], ["mia", 0, "Não! Se aprendemos algo este ano, é que juntas podemos tudo."], ["priya", 0, "Eu trago lanternas. Bella, balões?"], ["bella", 0, "Os da feira! Mil balões!"]]}}, "j9": {"scene": "sc_verano_final", "win": 1, "lines": {"es": [["narr", 0, "Al amanecer, el escenario brillaba más que nunca…"], ["rose", 0, "Y la ganadora de la Copa Princesa del Verano es…"], ["rose", 0, "¡…todas! Este año no hay una princesa. Hay nueve."], ["vale", 0, "¡Somos campeonas! ¡Todas juntas!"], ["mia", 0, "Gracias por acompañarnos en esta temporada. ¡Nos vemos en la próxima aventura!"], ["narr", 0, "Fin de la temporada 1. ❤"]], "en": [["narr", 0, "At dawn, the stage shone brighter than ever…"], ["rose", 0, "And the winner of the Summer Princess Cup is…"], ["rose", 0, "…all of you! This year there isn't one princess. There are nine."], ["vale", 0, "We're champions! All together!"], ["mia", 0, "Thank you for being with us this season. See you in the next adventure!"], ["narr", 0, "End of season 1. ❤"]], "pt": [["narr", 0, "Ao amanhecer, o palco brilhava mais do que nunca…"], ["rose", 0, "E a vencedora da Copa Princesa do Verão é…"], ["rose", 0, "…todas! Este ano não há uma princesa. Há nove."], ["vale", 0, "Somos campeãs! Todas juntas!"], ["mia", 0, "Obrigada por nos acompanharem nesta temporada. Até a próxima aventura!"], ["narr", 0, "Fim da temporada 1. ❤"]]}}}, {"f0": {"lines": {"es": [["rose", 0, "Chicas… tengo algo que contarles. Antes de ser la jefa de la agencia, yo soñaba con ser modelo y diseñadora."], ["mia", 0, "¿En serio, Emma? ¡Nunca nos dijiste nada!"], ["rose", 0, "La Semana de la Moda de París me invitó a desfilar… y a mostrar un vestido diseñado por mí."], ["nora", 0, "¡¿PARÍS?! ¡Armo la valija ya mismo!"], ["rose", 0, "Esta vez la que se pone nerviosa soy yo. ¿Me ayudan a elegir mis looks?"]], "en": [["rose", 0, "Girls… I have something to tell you. Before I ran the agency, I dreamed of being a model and a designer."], ["mia", 0, "Really, Emma? You never told us!"], ["rose", 0, "Paris Fashion Week invited me to walk… and to show a dress I designed myself."], ["nora", 0, "PARIS?! I'm packing right now!"], ["rose", 0, "This time I'm the nervous one. Will you help me choose my looks?"]], "pt": [["rose", 0, "Meninas… tenho uma coisa para contar. Antes de dirigir a agência, eu sonhava em ser modelo e estilista."], ["mia", 0, "Sério, Emma? Você nunca contou!"], ["rose", 0, "A Semana de Moda de Paris me convidou para desfilar… e para mostrar um vestido criado por mim."], ["nora", 0, "PARIS?! Já estou fazendo a mala!"], ["rose", 0, "Desta vez a nervosa sou eu. Vocês me ajudam a escolher meus looks?"]]}}, "f2": {"lines": {"es": [["mia", 0, "Emma, ese vestido rosa es perfecto. ¡Parecés de una película!"], ["rose", 0, "Mi abuela me enseñó a coser con encaje así. Hoy lo uso por ella."], ["victoria", 0, "Hmm. No está mal, Emma. Nada mal."], ["nora", 0, "¡Yuki la felicitó! Esto hay que anotarlo en el calendario."]], "en": [["mia", 0, "Emma, that pink dress is perfect. You look like a movie star!"], ["rose", 0, "My grandma taught me to sew lace like this. I'm wearing it for her today."], ["victoria", 0, "Hmm. Not bad, Emma. Not bad at all."], ["nora", 0, "Yuki gave a compliment! Someone mark the calendar."]], "pt": [["mia", 0, "Emma, esse vestido rosa é perfeito. Parece de filme!"], ["rose", 0, "Minha avó me ensinou a costurar renda assim. Hoje uso por ela."], ["victoria", 0, "Hmm. Nada mal, Emma. Nada mal mesmo."], ["nora", 0, "A Yuki elogiou! Alguém marca no calendário."]]}}, "f4": {"scene": "sc_montmartre", "lines": {"es": [["narr", 0, "En Montmartre, entre pintores y cafés, Emma terminó por fin su diseño…"], ["rose", 0, "Un vestido rosa con tul, como las nubes al atardecer. ¡Este es mi vestido para el desfile!"], ["akane", 0, "Tiene el mismo color que los cerezos de mi pueblo."], ["mia", 0, "Emma, sos una artista de verdad."]], "en": [["narr", 0, "In Montmartre, among painters and cafés, Emma finally finished her design…"], ["rose", 0, "A pink tulle dress, like clouds at sunset. This is my dress for the show!"], ["akane", 0, "It's the same color as the cherry blossoms back home."], ["mia", 0, "Emma, you're a real artist."]], "pt": [["narr", 0, "Em Montmartre, entre pintores e cafés, a Emma finalmente terminou seu desenho…"], ["rose", 0, "Um vestido rosa de tule, como nuvens ao entardecer. Este é o meu vestido para o desfile!"], ["akane", 0, "Tem a mesma cor das cerejeiras da minha cidade."], ["mia", 0, "Emma, você é uma artista de verdade."]]}}, "f6": {"scene": "sc_sena", "drama": 1, "lines": {"es": [["narr", 0, "Esa noche empezó a llover. Emma salió a caminar sola…"], ["rose", 0, "Un diseñador famoso miró mis bocetos y se rio. Dijo que eran \"dibujos de niña\"…"], ["rose", 0, "Y después… se me cayó el cuaderno al Sena. Ya no tengo nada."], ["mia", 0, "¡Emma! Te buscamos por todo París. Esos dibujos están en tu cabeza, no en el cuaderno."], ["vale", 0, "¡Y nosotras sabemos coser! Mañana armamos el vestido entre todas."]], "en": [["narr", 0, "That night it started to rain. Emma went for a walk alone…"], ["rose", 0, "A famous designer looked at my sketches and laughed. He called them \"a little girl's drawings\"…"], ["rose", 0, "And then… my sketchbook fell into the Seine. I have nothing left."], ["mia", 0, "Emma! We looked for you all over Paris. Those designs live in your head, not in a notebook."], ["vale", 0, "And we know how to sew! Tomorrow we make the dress together."]], "pt": [["narr", 0, "Naquela noite começou a chover. A Emma saiu para caminhar sozinha…"], ["rose", 0, "Um estilista famoso olhou meus esboços e riu. Disse que eram \"desenhos de criança\"…"], ["rose", 0, "E depois… meu caderno caiu no Sena. Não tenho mais nada."], ["mia", 0, "Emma! Procuramos você por toda Paris. Esses desenhos estão na sua cabeça, não no caderno."], ["vale", 0, "E nós sabemos costurar! Amanhã fazemos o vestido juntas."]]}}, "f9": {"scene": "sc_emma_final", "win": 1, "lines": {"es": [["narr", 0, "La noche del desfile, la Torre Eiffel se encendió solo para ella…"], ["rose", 0, "Chicas… este vestido lo cosimos todas juntas. ¡Es el más lindo del mundo!"], ["mina", 0, "¡El público está aplaudiendo de pie!"], ["narr", 0, "Y el diseñador que se había reído… pidió conocer a la autora del vestido."], ["mia", 0, "Emma, la princesa de París. ¡Te lo merecés!"], ["narr", 0, "Fin del capítulo 6."]], "en": [["narr", 0, "On the night of the show, the Eiffel Tower lit up just for her…"], ["rose", 0, "Girls… we sewed this dress all together. It's the most beautiful one in the world!"], ["mina", 0, "The audience is giving a standing ovation!"], ["narr", 0, "And the designer who had laughed… asked to meet the dress's creator."], ["mia", 0, "Emma, the princess of Paris. You deserve it!"], ["narr", 0, "End of chapter 6."]], "pt": [["narr", 0, "Na noite do desfile, a Torre Eiffel acendeu só para ela…"], ["rose", 0, "Meninas… costuramos este vestido todas juntas. É o mais lindo do mundo!"], ["mina", 0, "O público está aplaudindo de pé!"], ["narr", 0, "E o estilista que tinha rido… pediu para conhecer a criadora do vestido."], ["mia", 0, "Emma, a princesa de Paris. Você merece!"], ["narr", 0, "Fim do capítulo 6."]]}}, "g0": {"lines": {"es": [["victoria", 0, "Bueno. Ahora me toca a mí. Me invitaron a protagonizar la Gala sobre Hielo de Tokio."], ["nora", 0, "¿Vos patinás, Yuki? ¡No sabía!"], ["victoria", 0, "Patinaba. De chica. Era lo único que me hacía feliz… hasta que dejé."], ["mia", 0, "Entonces vamos con vos. ¡Las princesas no dejan sola a nadie!"], ["victoria", 0, "…Gracias. Pero no esperen que sonría todo el tiempo."]], "en": [["victoria", 0, "Well. Now it's my turn. I've been invited to star in the Tokyo Ice Gala."], ["nora", 0, "You skate, Yuki? I had no idea!"], ["victoria", 0, "I used to. As a girl. It was the only thing that made me happy… until I quit."], ["mia", 0, "Then we're coming with you. Princesses never leave anyone alone!"], ["victoria", 0, "…Thank you. But don't expect me to smile all the time."]], "pt": [["victoria", 0, "Bem. Agora é a minha vez. Fui convidada para estrelar a Gala no Gelo de Tóquio."], ["nora", 0, "Você patina, Yuki? Eu não sabia!"], ["victoria", 0, "Patinava. Quando era menina. Era a única coisa que me fazia feliz… até eu parar."], ["mia", 0, "Então vamos com você. Princesas nunca deixam ninguém sozinha!"], ["victoria", 0, "…Obrigada. Mas não esperem que eu sorria o tempo todo."]]}}, "g3": {"scene": "sc_tokio", "lines": {"es": [["narr", 0, "Una tarde de nieve, las chicas llevaron a Yuki a pasear por Harajuku…"], ["victoria", 0, "¿Orejitas de gato? ¿En serio tengo que usar esto?"], ["mina", 0, "¡Te quedan divinas! Y mirá, ¡estás sonriendo!"], ["victoria", 0, "Es… el chocolate caliente. Nada más."], ["akane", 0, "Sí, sí. El chocolate."]], "en": [["narr", 0, "One snowy afternoon, the girls took Yuki for a walk around Harajuku…"], ["victoria", 0, "Cat ears? Do I really have to wear these?"], ["mina", 0, "They look adorable on you! And look, you're smiling!"], ["victoria", 0, "It's… the hot chocolate. That's all."], ["akane", 0, "Sure, sure. The chocolate."]], "pt": [["narr", 0, "Numa tarde de neve, as meninas levaram a Yuki para passear em Harajuku…"], ["victoria", 0, "Orelhinhas de gato? Preciso mesmo usar isso?"], ["mina", 0, "Ficaram lindas em você! E olha, você está sorrindo!"], ["victoria", 0, "É… o chocolate quente. Só isso."], ["akane", 0, "Sei, sei. O chocolate."]]}}, "g5": {"scene": "sc_pista", "drama": 1, "lines": {"es": [["narr", 0, "En el último ensayo, la pista quedó vacía. Yuki intentó su salto más difícil…"], ["victoria", 0, "Otra vez al piso. Como hace diez años. Por esto dejé de patinar…"], ["victoria", 0, "Todos esperan que la \"reina de hielo\" sea perfecta. Y yo no lo soy."], ["mia", 0, "Yuki, nadie te pide que seas perfecta. Te pedimos que seas vos."], ["rose", 0, "En París vos me dijiste \"nada mal\". Ahora te lo digo yo: nada mal, Yuki. Levantate."]], "en": [["narr", 0, "At the last rehearsal, the rink was empty. Yuki tried her hardest jump…"], ["victoria", 0, "On the ice again. Just like ten years ago. This is why I quit…"], ["victoria", 0, "Everyone expects the \"ice queen\" to be perfect. And I'm not."], ["mia", 0, "Yuki, nobody needs you to be perfect. We just need you to be you."], ["rose", 0, "In Paris you told me \"not bad\". Now I'm telling you: not bad, Yuki. Get up."]], "pt": [["narr", 0, "No último ensaio, a pista estava vazia. A Yuki tentou seu salto mais difícil…"], ["victoria", 0, "No chão de novo. Como há dez anos. Foi por isso que parei de patinar…"], ["victoria", 0, "Todos esperam que a \"rainha do gelo\" seja perfeita. E eu não sou."], ["mia", 0, "Yuki, ninguém precisa que você seja perfeita. Só que seja você."], ["rose", 0, "Em Paris você me disse \"nada mal\". Agora digo eu: nada mal, Yuki. Levante-se."]]}}, "g9": {"scene": "sc_yuki_final", "win": 1, "lines": {"es": [["narr", 0, "La noche de la gala, una aurora de luces llenó el techo de la pista…"], ["narr", 0, "Yuki saltó… ¡y aterrizó perfecto!"], ["victoria", 0, "Chicas… estoy sonriendo. Y no es por el chocolate."], ["nora", 0, "¡LO SABÍA! ¡Yuki tiene corazón!"], ["mia", 0, "Yuki, la princesa de las nieves."], ["narr", 0, "Fin del capítulo 7."]], "en": [["narr", 0, "On gala night, an aurora of lights filled the ceiling of the rink…"], ["narr", 0, "Yuki jumped… and landed perfectly!"], ["victoria", 0, "Girls… I'm smiling. And it's not the chocolate."], ["nora", 0, "I KNEW IT! Yuki has a heart!"], ["mia", 0, "Yuki, the snow princess."], ["narr", 0, "End of chapter 7."]], "pt": [["narr", 0, "Na noite da gala, uma aurora de luzes encheu o teto da pista…"], ["narr", 0, "A Yuki saltou… e aterrissou perfeita!"], ["victoria", 0, "Meninas… estou sorrindo. E não é o chocolate."], ["nora", 0, "EU SABIA! A Yuki tem coração!"], ["mia", 0, "Yuki, a princesa da neve."], ["narr", 0, "Fim do capítulo 7."]]}}, "h0": {"lines": {"es": [["bella", 0, "¡HOLAAA! ¡Soy Bella! ¿Esta es la famosa agencia de princesas?"], ["rose", 0, "Ella es Bella, chicas. La descubrimos en un video donde cantaba en una feria."], ["bella", 0, "¡La feria de mi abuelo! Crecí entre la rueda de la fortuna y el algodón de azúcar."], ["mia", 0, "¡Qué lindo! Bienvenida, Bella. Ese look de corazones es muy vos."]], "en": [["bella", 0, "HIIII! I'm Bella! Is this the famous princess agency?"], ["rose", 0, "This is Bella, girls. We found her in a video singing at a fair."], ["bella", 0, "My grandpa's fair! I grew up between the Ferris wheel and the cotton candy."], ["mia", 0, "How sweet! Welcome, Bella. That hearts look is so you."]], "pt": [["bella", 0, "OIIIII! Sou a Bella! Esta é a famosa agência de princesas?"], ["rose", 0, "Esta é a Bella, meninas. Descobrimos ela num vídeo cantando numa feira."], ["bella", 0, "A feira do meu avô! Cresci entre a roda-gigante e o algodão-doce."], ["mia", 0, "Que fofa! Bem-vinda, Bella. Esse look de corações é a sua cara."]]}}, "h3": {"scene": "sc_feria_triste", "drama": 1, "lines": {"es": [["narr", 0, "Un fin de semana, Bella volvió a la feria de su abuelo… y la encontró cerrada."], ["bella", 0, "Hay un cartel de \"se vende\". El abuelo no puede pagar más… van a cerrar la feria para siempre."], ["bella", 0, "Ahí aprendí a cantar. Ahí fui feliz…"], ["vale", 0, "Bella, ¿y si hacemos un show gigante para juntar la plata?"], ["mia", 0, "¡Sí! Un desfile y un concierto en la feria. ¡Que venga toda la ciudad!"]], "en": [["narr", 0, "One weekend, Bella went back to her grandpa's fair… and found it closed."], ["bella", 0, "There's a \"for sale\" sign. Grandpa can't pay anymore… they're closing the fair forever."], ["bella", 0, "That's where I learned to sing. That's where I was happy…"], ["vale", 0, "Bella, what if we throw a giant show to raise the money?"], ["mia", 0, "Yes! A fashion show and a concert at the fair. Let's bring the whole city!"]], "pt": [["narr", 0, "Num fim de semana, a Bella voltou à feira do avô… e encontrou tudo fechado."], ["bella", 0, "Tem uma placa de \"vende-se\". O vovô não consegue mais pagar… vão fechar a feira para sempre."], ["bella", 0, "Foi lá que aprendi a cantar. Foi lá que fui feliz…"], ["vale", 0, "Bella, e se fizermos um show gigante para juntar o dinheiro?"], ["mia", 0, "Sim! Um desfile e um show na feira. Vamos trazer a cidade toda!"]]}}, "h5": {"scene": "sc_feria", "lines": {"es": [["narr", 0, "La noche del ensayo, la feria se encendió otra vez…"], ["bella", 0, "¡Esta canción es para mi abuelo! ¡Uno, dos, tres!"], ["mina", 0, "¡Bella canta increíble! ¡Le hago los coros!"], ["narr", 0, "Los videos del ensayo se volvieron virales en toda la ciudad."]], "en": [["narr", 0, "On rehearsal night, the fair lit up again…"], ["bella", 0, "This song is for my grandpa! One, two, three!"], ["mina", 0, "Bella sings amazingly! I'll do backup vocals!"], ["narr", 0, "Videos of the rehearsal went viral all over the city."]], "pt": [["narr", 0, "Na noite do ensaio, a feira se acendeu de novo…"], ["bella", 0, "Esta música é para o meu avô! Um, dois, três!"], ["mina", 0, "A Bella canta demais! Eu faço o backing vocal!"], ["narr", 0, "Os vídeos do ensaio viralizaram na cidade inteira."]]}}, "h9": {"scene": "sc_bella_final", "win": 1, "lines": {"es": [["narr", 0, "El día del show, la feria se llenó como nunca…"], ["bella", 0, "¡Abuelo! ¡Juntamos la plata! ¡La feria no se cierra!"], ["victoria", 0, "Admito que… el algodón de azúcar está riquísimo."], ["rose", 0, "Y desde hoy la feria va a tener un desfile de princesas cada verano."], ["mia", 0, "Bella, la princesa de la feria."], ["narr", 0, "Fin del capítulo 8."]], "en": [["narr", 0, "On show day, the fair was more packed than ever…"], ["bella", 0, "Grandpa! We raised the money! The fair isn't closing!"], ["victoria", 0, "I admit that… the cotton candy is delicious."], ["rose", 0, "And from now on the fair will host a princess fashion show every summer."], ["mia", 0, "Bella, the princess of the fair."], ["narr", 0, "End of chapter 8."]], "pt": [["narr", 0, "No dia do show, a feira lotou como nunca…"], ["bella", 0, "Vovô! Juntamos o dinheiro! A feira não vai fechar!"], ["victoria", 0, "Admito que… o algodão-doce é uma delícia."], ["rose", 0, "E a partir de hoje a feira vai ter um desfile de princesas todo verão."], ["mia", 0, "Bella, a princesa da feira."], ["narr", 0, "Fim do capítulo 8."]]}}, "i0": {"lines": {"es": [["narr", 0, "Una invitación dorada llegó a la agencia, con olor a jazmín…"], ["priya", 0, "Namaste, chicas. Soy Priya. Mi familia organiza el Festival del Palacio, y este año quiero un desfile de princesas."], ["akane", 0, "¡Qué lugar tan hermoso! Hay faroles por todos lados."], ["priya", 0, "Este palacio es mi casa. Pero este desfile… es mi sueño."], ["mia", 0, "¡Contá con nosotras, Priya!"]], "en": [["narr", 0, "A golden invitation arrived at the agency, smelling of jasmine…"], ["priya", 0, "Namaste, girls. I'm Priya. My family hosts the Palace Festival, and this year I want a princess fashion show."], ["akane", 0, "What a beautiful place! There are lanterns everywhere."], ["priya", 0, "This palace is my home. But this show… is my dream."], ["mia", 0, "Count on us, Priya!"]], "pt": [["narr", 0, "Um convite dourado chegou à agência, com cheiro de jasmim…"], ["priya", 0, "Namaste, meninas. Sou a Priya. Minha família organiza o Festival do Palácio, e este ano quero um desfile de princesas."], ["akane", 0, "Que lugar lindo! Tem lanternas por todo lado."], ["priya", 0, "Este palácio é minha casa. Mas este desfile… é meu sonho."], ["mia", 0, "Conte com a gente, Priya!"]]}}, "i2": {"lines": {"es": [["priya", 0, "Mi abuela era bailarina. Me enseñó que la falda tiene que girar como una flor."], ["vale", 0, "¡Yo te enseño salsa y vos me enseñás este baile! ¿Trato?"], ["priya", 0, "¡Trato! Pero primero, ¡los pies descalzos!"], ["nora", 0, "Estoy grabando para el video de la agencia. ¡Esto va a explotar!"]], "en": [["priya", 0, "My grandma was a dancer. She taught me a skirt should twirl like a flower."], ["vale", 0, "I'll teach you salsa and you teach me this dance! Deal?"], ["priya", 0, "Deal! But first, bare feet!"], ["nora", 0, "I'm filming for the agency video. This is going to blow up!"]], "pt": [["priya", 0, "Minha avó era dançarina. Ela me ensinou que a saia tem que girar como uma flor."], ["vale", 0, "Eu te ensino salsa e você me ensina essa dança! Combinado?"], ["priya", 0, "Combinado! Mas primeiro, pés descalços!"], ["nora", 0, "Estou gravando para o vídeo da agência. Isso vai bombar!"]]}}, "i5": {"scene": "sc_colores", "lines": {"es": [["narr", 0, "El día del Festival de los Colores, el cielo se llenó de polvo rosa, amarillo y celeste…"], ["priya", 0, "¡Tiren colores, chicas! ¡Hoy todos somos iguales y todos somos felices!"], ["bella", 0, "¡Tengo polvo verde hasta en las orejas!"], ["victoria", 0, "Esto… es caótico. Me encanta."]], "en": [["narr", 0, "On the Festival of Colors, the sky filled with pink, yellow and blue powder…"], ["priya", 0, "Throw the colors, girls! Today we're all equal and we're all happy!"], ["bella", 0, "I've got green powder in my ears!"], ["victoria", 0, "This is… chaotic. I love it."]], "pt": [["narr", 0, "No Festival das Cores, o céu se encheu de pó rosa, amarelo e azul…"], ["priya", 0, "Joguem as cores, meninas! Hoje somos todos iguais e todos felizes!"], ["bella", 0, "Tenho pó verde até nas orelhas!"], ["victoria", 0, "Isto é… caótico. Adorei."]]}}, "i7": {"scene": "sc_carta", "drama": 1, "lines": {"es": [["narr", 0, "La noche antes del desfile, llegó una carta del consejo del palacio…"], ["priya", 0, "Dicen que un desfile \"no es tradicional\". Quieren cancelarlo…"], ["priya", 0, "Quizás tienen razón. Quizás soñé demasiado."], ["mia", 0, "Priya, tu abuela bailaba con la falda girando como una flor. ¿Eso no es tradición?"], ["rose", 0, "Mezclemos las dos cosas: tu historia y nuestra moda. Mañana se lo mostramos a todos."]], "en": [["narr", 0, "The night before the show, a letter arrived from the palace council…"], ["priya", 0, "They say a fashion show \"isn't traditional\". They want to cancel it…"], ["priya", 0, "Maybe they're right. Maybe I dreamed too big."], ["mia", 0, "Priya, your grandma danced with her skirt twirling like a flower. Isn't that tradition?"], ["rose", 0, "Let's blend both: your story and our fashion. Tomorrow we show everyone."]], "pt": [["narr", 0, "Na noite antes do desfile, chegou uma carta do conselho do palácio…"], ["priya", 0, "Dizem que um desfile \"não é tradicional\". Querem cancelar…"], ["priya", 0, "Talvez tenham razão. Talvez eu tenha sonhado alto demais."], ["mia", 0, "Priya, sua avó dançava com a saia girando como uma flor. Isso não é tradição?"], ["rose", 0, "Vamos misturar as duas coisas: sua história e a nossa moda. Amanhã mostramos para todos."]]}}, "i9": {"scene": "sc_priya_final", "win": 1, "lines": {"es": [["narr", 0, "La última noche del festival, mil faroles se elevaron sobre el palacio…"], ["priya", 0, "Abuela… esto es para vos."], ["narr", 0, "El consejo entero se puso de pie para aplaudir."], ["mia", 0, "Chicas, miren: somos nueve. Nueve princesas, nueve sueños cumplidos."], ["rose", 0, "La agencia Anime Princess nunca fue tan feliz. ¡Gracias por acompañarnos!"], ["narr", 0, "Fin del capítulo 9. Pero el verano está por empezar…"]], "en": [["narr", 0, "On the last night of the festival, a thousand lanterns rose above the palace…"], ["priya", 0, "Grandma… this is for you."], ["narr", 0, "The whole council stood up to applaud."], ["mia", 0, "Girls, look: there are nine of us. Nine princesses, nine dreams come true."], ["rose", 0, "The Anime Princess agency has never been happier. Thank you for being with us!"], ["narr", 0, "End of chapter 9. But summer is about to begin…"]], "pt": [["narr", 0, "Na última noite do festival, mil lanternas subiram sobre o palácio…"], ["priya", 0, "Vovó… isto é para você."], ["narr", 0, "O conselho inteiro se levantou para aplaudir."], ["mia", 0, "Meninas, olhem: somos nove. Nove princesas, nove sonhos realizados."], ["rose", 0, "A agência Anime Princess nunca esteve tão feliz. Obrigada por estarem com a gente!"], ["narr", 0, "Fim do capítulo 9. Mas o verão está para começar…"]]}}}, {"e0": {"lines": {"en": [["rose", 0, "Pack your bags, girls! The agency is going to the beach for a summer shoot."], ["vale", 0, "¡Hola, chicas! I'm Valentina, and this beach is my home. Welcome!"], ["nora", 0, "She's so sunny! I love her already."], ["mia", 0, "That tropical look is perfect for you, Valentina."]], "es": [["rose", 0, "¡Armen las valijas, chicas! La agencia se va a la playa para una sesión de verano."], ["vale", 0, "¡Hola, chicas! Soy Valentina, y esta playa es mi casa. ¡Bienvenidas!"], ["nora", 0, "¡Es puro sol! Ya la amo."], ["mia", 0, "Ese look tropical te queda perfecto, Valentina."]], "pt": [["rose", 0, "Façam as malas, meninas! A agência vai para a praia para um ensaio de verão."], ["vale", 0, "Oi, meninas! Sou a Valentina, e esta praia é minha casa. Bem-vindas!"], ["nora", 0, "Ela é puro sol! Já amei."], ["mia", 0, "Esse look tropical ficou perfeito em você, Valentina."]]}}, "e2": {"scene": "sc_fogata", "lines": {"en": [["vale", 0, "Tonight there's a party by the bonfire. Zara, do you dance salsa?"], ["mia", 0, "Me? I've only ever danced in front of my mirror!"], ["vale", 0, "Then follow my steps: one, two, three… turn!"], ["nora", 0, "Zara is a disaster and I'm recording EVERYTHING."]], "es": [["vale", 0, "Esta noche hay fiesta junto a la fogata. Zara, ¿bailás salsa?"], ["mia", 0, "¿Yo? ¡Solo bailé frente a mi espejo!"], ["vale", 0, "Entonces seguí mis pasos: uno, dos, tres… ¡vuelta!"], ["nora", 0, "Zara es un desastre y estoy grabando TODO."]], "pt": [["vale", 0, "Hoje à noite tem festa na fogueira. Zara, você dança salsa?"], ["mia", 0, "Eu? Só dancei na frente do meu espelho!"], ["vale", 0, "Então siga meus passos: um, dois, três… gira!"], ["nora", 0, "A Zara é um desastre e estou gravando TUDO."]]}}, "e5": {"scene": "sc_tormenta", "drama": 1, "lines": {"en": [["narr", 0, "The day before the beach show, a tropical storm hit…"], ["vale", 0, "No, no, no! The runway, the flowers… everything is flying away!"], ["rose", 0, "Valentina, we may have to cancel the show."], ["vale", 0, "This show is for my town. They've waited all year… I can't give up."], ["victoria", 0, "Then we won't. Everyone, grab something and let's rebuild it!"]], "es": [["narr", 0, "El día antes del desfile en la playa, llegó una tormenta tropical…"], ["vale", 0, "¡No, no, no! La pasarela, las flores… ¡se vuela todo!"], ["rose", 0, "Valentina, capaz tengamos que cancelar el desfile."], ["vale", 0, "Este desfile es para mi pueblo. Lo esperaron todo el año… no me puedo rendir."], ["victoria", 0, "Entonces no nos rendimos. ¡Todas, agarren algo y volvamos a armarlo!"]], "pt": [["narr", 0, "No dia antes do desfile na praia, chegou uma tempestade tropical…"], ["vale", 0, "Não, não, não! A passarela, as flores… está tudo voando!"], ["rose", 0, "Valentina, talvez tenhamos que cancelar o desfile."], ["vale", 0, "Este desfile é para a minha cidade. Eles esperaram o ano todo… não posso desistir."], ["victoria", 0, "Então não desistimos. Todas, peguem alguma coisa e vamos montar de novo!"]]}}, "e9": {"scene": "sc_vale_final", "win": 1, "lines": {"en": [["narr", 0, "The storm passed, and at sunset the runway over the sea came to life…"], ["vale", 0, "Thank you, everyone! You saved my show!"], ["akane", 0, "Fireworks over the water… just like at home."], ["mina", 0, "I'm writing a song about tonight!"], ["rose", 0, "Valentina, the princess of the sea. Perfect."], ["narr", 0, "End of chapter 5. More models are on their way…"]], "es": [["narr", 0, "La tormenta pasó, y al atardecer la pasarela sobre el mar cobró vida…"], ["vale", 0, "¡Gracias a todas! ¡Salvaron mi desfile!"], ["akane", 0, "Fuegos artificiales sobre el agua… como en casa."], ["mina", 0, "¡Voy a escribir una canción sobre esta noche!"], ["rose", 0, "Valentina, la princesa del mar. Perfecto."], ["narr", 0, "Fin del capítulo 5. Más modelos vienen en camino…"]], "pt": [["narr", 0, "A tempestade passou, e ao pôr do sol a passarela sobre o mar ganhou vida…"], ["vale", 0, "Obrigada a todas! Vocês salvaram meu desfile!"], ["akane", 0, "Fogos de artifício sobre a água… como em casa."], ["mina", 0, "Vou escrever uma música sobre esta noite!"], ["rose", 0, "Valentina, a princesa do mar. Perfeito."], ["narr", 0, "Fim do capítulo 5. Mais modelos estão a caminho…"]]}}}, Object.assign({"d0": {"scene": "sc_ensayo", "lines": {"en": [["rose", 0, "Girls, this is Mina, from Seoul. She's a singer AND a model."], ["mina", 0, "Hi! I came to debut as an idol… I've been rehearsing every day."], ["nora", 0, "Wow, her moves! I want to learn that choreography!"], ["mia", 0, "Welcome, Mina. Your K-pop look is perfect."]], "es": [["rose", 0, "Chicas, ella es Mina, de Seúl. Es cantante Y modelo."], ["mina", 0, "¡Hola! Vine a debutar como idol… ensayo todos los días."], ["nora", 0, "¡Wow, cómo baila! ¡Quiero aprender esa coreografía!"], ["mia", 0, "Bienvenida, Mina. Tu look K-pop es perfecto."]], "pt": [["rose", 0, "Meninas, esta é a Mina, de Seul. Ela é cantora E modelo."], ["mina", 0, "Oi! Vim para estrear como idol… ensaio todos os dias."], ["nora", 0, "Uau, como ela dança! Quero aprender essa coreografia!"], ["mia", 0, "Bem-vinda, Mina. Seu look K-pop é perfeito."]]}}, "d3": {"drama": 1, "lines": {"en": [["victoria", 0, "Mina, your hanbok look is lovely. Let me give you a tip: sing louder."], ["mina", 0, "Thank you, Yuki… I'm a little shy on stage."], ["akane", 0, "I was scared too. You'll see, it passes."]], "es": [["victoria", 0, "Mina, tu look de hanbok es precioso. Te doy un consejo: cantá más fuerte."], ["mina", 0, "Gracias, Yuki… me da un poco de vergüenza el escenario."], ["akane", 0, "Yo también tenía miedo. Vas a ver que se pasa."]], "pt": [["victoria", 0, "Mina, seu look de hanbok é lindo. Um conselho: cante mais alto."], ["mina", 0, "Obrigada, Yuki… tenho um pouco de vergonha do palco."], ["akane", 0, "Eu também tinha medo. Você vai ver, passa."]]}}, "d5": {"scene": "sc_triste", "drama": 1, "lines": {"en": [["narr", 0, "The night before her debut, Mina read the comments…"], ["mina", 0, "\"She'll never be an idol.\" \"Go back home.\"… Maybe they're right."], ["nora", 0, "MINA! Don't read that. I found you on the bench, come here."], ["mia", 0, "For every mean comment, there are a hundred fans waiting for you."], ["mina", 0, "…Really? Then I'll sing for them."]], "es": [["narr", 0, "La noche antes de su debut, Mina leyó los comentarios…"], ["mina", 0, "\"Nunca va a ser idol.\" \"Volvete a tu casa.\"… Capaz tienen razón."], ["nora", 0, "¡MINA! No leas eso. Te encontré en el banco, vení."], ["mia", 0, "Por cada comentario feo, hay cien fans que te están esperando."], ["mina", 0, "…¿En serio? Entonces voy a cantar para ellos."]], "pt": [["narr", 0, "Na noite antes da estreia, Mina leu os comentários…"], ["mina", 0, "\"Nunca vai ser idol.\" \"Volta pra casa.\"… Talvez eles tenham razão."], ["nora", 0, "MINA! Não lê isso. Te achei no banco, vem."], ["mia", 0, "Para cada comentário ruim, tem cem fãs esperando por você."], ["mina", 0, "…Sério? Então vou cantar para eles."]]}}, "d9": {"scene": "sc_concierto", "win": 1, "lines": {"en": [["narr", 0, "The lights went out… and fifty thousand lightsticks lit up purple."], ["mina", 0, "Thank you for waiting for me! This song is for you!"], ["nora", 0, "I'm crying. AGAIN."], ["victoria", 0, "She sang louder. I told you so."], ["rose", 0, "A model, a singer… and now, a star."], ["narr", 0, "End of chapter 4. The next model is getting ready…"]], "es": [["narr", 0, "Se apagaron las luces… y cincuenta mil barras de luz se encendieron en lila."], ["mina", 0, "¡Gracias por esperarme! ¡Esta canción es para ustedes!"], ["nora", 0, "Estoy llorando. OTRA VEZ."], ["victoria", 0, "Cantó más fuerte. Se los dije."], ["rose", 0, "Modelo, cantante… y ahora, estrella."], ["narr", 0, "Fin del capítulo 4. La próxima modelo ya se está preparando…"]], "pt": [["narr", 0, "As luzes se apagaram… e cinquenta mil lightsticks acenderam em lilás."], ["mina", 0, "Obrigada por me esperarem! Esta música é para vocês!"], ["nora", 0, "Estou chorando. DE NOVO."], ["victoria", 0, "Ela cantou mais alto. Eu avisei."], ["rose", 0, "Modelo, cantora… e agora, estrela."], ["narr", 0, "Fim do capítulo 4. A próxima modelo já está se preparando…"]]}}}, Object.assign({"c0": {"scene": "sc_tren", "lines": {"en": [["rose", 0, "Girls, meet our new model from Kyoto: Akane!"], ["akane", 0, "Nice to meet you! I've watched all your shows… I'm a big fan."], ["mia", 0, "Welcome! Your kimono look is stunning."], ["nora", 0, "Breaking news: the new girl is adorable!"]], "es": [["rose", 0, "Chicas, les presento a nuestra nueva modelo de Kioto: ¡Akane!"], ["akane", 0, "¡Mucho gusto! Vi todos sus desfiles… soy su fan."], ["mia", 0, "¡Bienvenida! Tu look de kimono es hermoso."], ["nora", 0, "Último momento: ¡la nueva es un amor!"]], "pt": [["rose", 0, "Meninas, conheçam nossa nova modelo de Kyoto: Akane!"], ["akane", 0, "Muito prazer! Vi todos os desfiles de vocês… sou fã."], ["mia", 0, "Bem-vinda! Seu look de quimono é lindo."], ["nora", 0, "Notícia urgente: a novata é um amor!"]]}}, "c2": {"scene": "sc_lluvia", "drama": 1, "lines": {"en": [["narr", 0, "The night shoot in Tokyo… and it started to pour."], ["rose", 0, "We have to cancel. The rain ruins everything!"], ["akane", 0, "No! Let's use it. Rain, neon… it's perfect for a rock look."], ["victoria", 0, "…Hm. I wouldn't have dared. Not bad, Akane."]], "es": [["narr", 0, "La sesión de fotos de noche en Tokio… y empezó a diluviar."], ["rose", 0, "Hay que cancelar. ¡La lluvia arruina todo!"], ["akane", 0, "¡No! Usémosla. Lluvia, neones… es perfecto para un look rockero."], ["victoria", 0, "…Mmm. Yo no me hubiera animado. Nada mal, Akane."]], "pt": [["narr", 0, "O ensaio noturno em Tóquio… e começou a cair um temporal."], ["rose", 0, "Temos que cancelar. A chuva estraga tudo!"], ["akane", 0, "Não! Vamos aproveitar. Chuva, neon… é perfeito para um look rock."], ["victoria", 0, "…Hum. Eu não teria coragem. Nada mal, Akane."]]}}, "c5": {"drama": 1, "lines": {"en": [["akane", 0, "Emma… I'm scared. My family wants me to go back to Kyoto."], ["rose", 0, "And what do you want?"], ["akane", 0, "I want to walk the Cherry Blossom Festival runway. Just once."], ["mia", 0, "Then we'll make it the most beautiful show they've ever seen. Together."]], "es": [["akane", 0, "Emma… tengo miedo. Mi familia quiere que vuelva a Kioto."], ["rose", 0, "¿Y vos qué querés?"], ["akane", 0, "Quiero desfilar en el Festival de los Cerezos. Aunque sea una vez."], ["mia", 0, "Entonces hagamos que sea el desfile más lindo que hayan visto. Juntas."]], "pt": [["akane", 0, "Emma… estou com medo. Minha família quer que eu volte para Kyoto."], ["rose", 0, "E o que você quer?"], ["akane", 0, "Quero desfilar no Festival das Cerejeiras. Nem que seja uma vez."], ["mia", 0, "Então vamos fazer o desfile mais lindo que eles já viram. Juntas."]]}}, "c9": {"scene": "sc_akane_final", "win": 1, "lines": {"en": [["narr", 0, "Under the fireworks, Akane walked among the cherry blossoms…"], ["akane", 0, "Mom, Dad… you came!"], ["nora", 0, "Her family is crying in the front row. I'm crying too!"], ["rose", 0, "Akane, they just said it: you can stay in the agency as long as you want."], ["akane", 0, "This is my home now. Thank you, everyone."], ["narr", 0, "End of chapter 3. The next star is on her way…"]], "es": [["narr", 0, "Bajo los fuegos artificiales, Akane desfiló entre los cerezos…"], ["akane", 0, "Mamá, papá… ¡vinieron!"], ["nora", 0, "Su familia está llorando en primera fila. ¡Yo también!"], ["rose", 0, "Akane, acaban de decirlo: podés quedarte en la agencia todo lo que quieras."], ["akane", 0, "Esta es mi casa ahora. Gracias a todas."], ["narr", 0, "Fin del capítulo 3. La próxima estrella ya viene en camino…"]], "pt": [["narr", 0, "Sob os fogos de artifício, Akane desfilou entre as cerejeiras…"], ["akane", 0, "Mãe, pai… vocês vieram!"], ["nora", 0, "A família dela está chorando na primeira fila. Eu também!"], ["rose", 0, "Akane, eles acabaram de dizer: você pode ficar na agência o quanto quiser."], ["akane", 0, "Esta é a minha casa agora. Obrigada a todas."], ["narr", 0, "Fim do capítulo 3. A próxima estrela já está a caminho…"]]}}}, Object.assign({"b0": {"scene": "sc_cafe", "lines": {"en": [["nora", 0, "Zara! Look! Your fashion show photo has ONE MILLION likes!"], ["mia", 0, "No way! And look… they're asking about you too, Luna."], ["nora", 0, "About me? I'm just the girl who knows all the gossip…"], ["rose", 0, "Not anymore. Luna, the agency wants you as its new star. Your first look is ready."], ["nora", 0, "…Me? A supermodel? Okay. Let's do this!"]], "es": [["nora", 0, "¡Zara! ¡Mirá! ¡Tu foto del desfile tiene UN MILLÓN de likes!"], ["mia", 0, "¡No puede ser! Y mirá… también preguntan por vos, Luna."], ["nora", 0, "¿Por mí? Si yo solo soy la que sabe todos los chismes…"], ["rose", 0, "Ya no. Luna, la agencia te quiere como su nueva estrella. Tu primer look está listo."], ["nora", 0, "…¿Yo? ¿Supermodelo? Bueno. ¡Vamos con todo!"]], "pt": [["nora", 0, "Zara! Olha! Sua foto do desfile tem UM MILHÃO de curtidas!"], ["mia", 0, "Não acredito! E olha… estão perguntando de você também, Luna."], ["nora", 0, "De mim? Eu sou só a garota que sabe todas as fofocas…"], ["rose", 0, "Não mais. Luna, a agência quer você como a nova estrela. Seu primeiro look está pronto."], ["nora", 0, "…Eu? Supermodelo? Tá bom. Vamos com tudo!"]]}}, "b2": {"scene": "sc_dj", "lines": {"en": [["rose", 0, "Tonight is the rooftop party. And the DJ is… you!"], ["nora", 0, "Me? I've only ever played music in my room!"], ["mia", 0, "Then it's like your room, just with five hundred people."], ["nora", 0, "Oh, that makes me SO much calmer, Zara."]], "es": [["rose", 0, "Esta noche es la fiesta en la terraza. Y la DJ sos… ¡vos!"], ["nora", 0, "¿Yo? ¡Si solo puse música en mi cuarto!"], ["mia", 0, "Entonces es como tu cuarto, pero con quinientas personas."], ["nora", 0, "Ay, eso me tranquiliza MUCHÍSIMO, Zara."]], "pt": [["rose", 0, "Hoje à noite tem a festa no terraço. E a DJ é… você!"], ["nora", 0, "Eu? Eu só toquei música no meu quarto!"], ["mia", 0, "Então é como seu quarto, só que com quinhentas pessoas."], ["nora", 0, "Ah, isso me acalma DEMAIS, Zara."]]}}, "b4": {"drama": 1, "lines": {"en": [["victoria", 0, "Luna. Someone posted a rumor that you copied my mermaid look."], ["nora", 0, "What?! I'd never do that!"], ["victoria", 0, "I know. That's why I already posted the truth. Nobody messes with my friends."], ["mia", 0, "Yuki… that was so sweet."], ["victoria", 0, "Don't get used to it."]], "es": [["victoria", 0, "Luna. Alguien publicó un rumor de que copiaste mi look de sirena."], ["nora", 0, "¿¡Qué?! ¡Yo nunca haría eso!"], ["victoria", 0, "Ya sé. Por eso ya publiqué la verdad. Con mis amigas nadie se mete."], ["mia", 0, "Yuki… eso fue tan tierno."], ["victoria", 0, "No se acostumbren."]], "pt": [["victoria", 0, "Luna. Alguém postou um boato de que você copiou meu look de sereia."], ["nora", 0, "O quê?! Eu nunca faria isso!"], ["victoria", 0, "Eu sei. Por isso já postei a verdade. Ninguém mexe com minhas amigas."], ["mia", 0, "Yuki… isso foi tão fofo."], ["victoria", 0, "Não se acostumem."]]}}, "b7": {"lines": {"en": [["rose", 0, "Big news. The Moonlight Show wants you to close the runway, Luna."], ["nora", 0, "Close it?! That's the most important spot!"], ["mia", 0, "And you deserve it. You always cheered for everyone. Now it's your turn."]], "es": [["rose", 0, "Noticia bomba. El Desfile de la Luna te quiere para cerrar la pasarela, Luna."], ["nora", 0, "¿¡Cerrarla?! ¡Es el lugar más importante!"], ["mia", 0, "Y te lo merecés. Siempre alentaste a todas. Ahora te toca a vos."]], "pt": [["rose", 0, "Notícia bombástica. O Desfile da Lua quer você para fechar a passarela, Luna."], ["nora", 0, "Fechar?! É o lugar mais importante!"], ["mia", 0, "E você merece. Você sempre torceu por todas. Agora é a sua vez."]]}}, "b9": {"scene": "sc_luna_final", "win": 1, "lines": {"en": [["narr", 0, "Under the full moon, Luna walked out and the whole city went silent…"], ["nora", 0, "…Wow. Is this real?"], ["mia", 0, "GO LUNA!!!"], ["victoria", 0, "Fine. She's the most beautiful one tonight. I said it."], ["rose", 0, "Two stars in one agency. I'm the luckiest manager in the world."], ["narr", 0, "End of chapter 2. A new model is coming soon…"]], "es": [["narr", 0, "Bajo la luna llena, Luna salió a la pasarela y toda la ciudad se quedó en silencio…"], ["nora", 0, "…Wow. ¿Esto es real?"], ["mia", 0, "¡¡¡VAMOS LUNA!!!"], ["victoria", 0, "Bueno. Es la más linda de esta noche. Lo dije."], ["rose", 0, "Dos estrellas en una agencia. Soy la mánager con más suerte del mundo."], ["narr", 0, "Fin del capítulo 2. Muy pronto llega una nueva modelo…"]], "pt": [["narr", 0, "Sob a lua cheia, Luna entrou na passarela e a cidade inteira ficou em silêncio…"], ["nora", 0, "…Uau. Isso é real?"], ["mia", 0, "VAI LUNA!!!"], ["victoria", 0, "Tá bom. Ela é a mais linda desta noite. Falei."], ["rose", 0, "Duas estrelas em uma agência. Sou a empresária mais sortuda do mundo."], ["narr", 0, "Fim do capítulo 2. Uma nova modelo chega em breve…"]]}}}, {"intro": {"scene": "sc_llegada", "lines": {"en": [["narr", 0, "Zara arrives in the big city with a pink suitcase and a dream: becoming the most famous supermodel."], ["mia", 0, "Wow! The Anime Princess agency! It's even prettier than in the photos."], ["rose", 0, "You must be Zara! I'm Emma, your manager. We have a lot of work to do."], ["nora", 0, "Hi, newbie! I'm Luna. Everything gets around here… and I hear it first."], ["rose", 0, "Merge fabrics, makeup and accessories to complete the orders. Use your stars to unlock new looks."], ["mia", 0, "I'm ready!"]], "es": [["narr", 0, "Zara llega a la gran ciudad con una valija rosa y un sueño: ser la supermodelo más famosa."], ["mia", 0, "¡Wow! ¡La agencia Anime Princess! Es más linda que en las fotos."], ["rose", 0, "¡Vos debés ser Zara! Soy Emma, tu mánager. Tenemos mucho trabajo."], ["nora", 0, "¡Hola, nueva! Soy Luna. Acá todo se sabe… y yo me entero primero."], ["rose", 0, "Uní telas, maquillaje y accesorios para cumplir los pedidos. Con las estrellas desbloqueás looks nuevos."], ["mia", 0, "¡Estoy lista!"]], "pt": [["narr", 0, "Zara chega à cidade grande com uma mala rosa e um sonho: ser a supermodelo mais famosa."], ["mia", 0, "Uau! A agência Anime Princess! É ainda mais linda que nas fotos."], ["rose", 0, "Você deve ser a Zara! Sou a Emma, sua empresária. Temos muito trabalho."], ["nora", 0, "Oi, novata! Sou a Luna. Aqui tudo se espalha… e eu fico sabendo primeiro."], ["rose", 0, "Junte tecidos, maquiagem e acessórios para completar os pedidos. Com as estrelas você desbloqueia looks novos."], ["mia", 0, "Estou pronta!"]]}}, "a0": {"lines": {"en": [["rose", 0, "Your first casting! The sailor uniform looks perfect on you."], ["mia", 0, "Really? I'm so nervous!"], ["nora", 0, "Relax. The photographers are already staring at you…"]], "es": [["rose", 0, "¡Tu primer casting! El uniforme marinero te queda perfecto."], ["mia", 0, "¿En serio? ¡Estoy tan nerviosa!"], ["nora", 0, "Tranqui. Las fotógrafas ya te están mirando…"]], "pt": [["rose", 0, "Seu primeiro casting! O uniforme de marinheira ficou perfeito em você."], ["mia", 0, "Sério? Estou tão nervosa!"], ["nora", 0, "Calma. As fotógrafas já estão de olho em você…"]]}}, "a2": {"scene": "sc_rival", "drama": 1, "lines": {"en": [["victoria", 0, "So you're the new girl. How cute."], ["mia", 0, "Hi… and you are?"], ["victoria", 0, "Yuki. The number one model in this agency. And I'm staying that way."], ["nora", 0, "Ooh… this is getting good."], ["mia", 0, "Then I'll see you on the runway, Yuki."]], "es": [["victoria", 0, "Así que vos sos la nueva. Qué tierna."], ["mia", 0, "Hola… ¿y vos sos?"], ["victoria", 0, "Yuki. La modelo número uno de esta agencia. Y lo voy a seguir siendo."], ["nora", 0, "Uy, uy… esto se pone bueno."], ["mia", 0, "Entonces nos vemos en la pasarela, Yuki."]], "pt": [["victoria", 0, "Então você é a novata. Que fofa."], ["mia", 0, "Oi… e você é?"], ["victoria", 0, "Yuki. A modelo número um desta agência. E vou continuar sendo."], ["nora", 0, "Uiii… isso está ficando bom."], ["mia", 0, "Então nos vemos na passarela, Yuki."]]}}, "a4": {"drama": 1, "lines": {"en": [["nora", 0, "Gossip! They say Yuki hid your shoes for tonight's photo shoot."], ["mia", 0, "What? No way!"], ["rose", 0, "Doesn't matter. With this gothic look you'll leave everyone speechless."]], "es": [["nora", 0, "¡Chisme! Dicen que Yuki escondió tus zapatos para la sesión de esta noche."], ["mia", 0, "¿Qué? ¡No puede ser!"], ["rose", 0, "No importa. Con este look gótico vas a dejar a todos sin palabras."]], "pt": [["nora", 0, "Fofoca! Dizem que a Yuki escondeu seus sapatos para o ensaio de hoje à noite."], ["mia", 0, "O quê? Não pode ser!"], ["rose", 0, "Não importa. Com esse look gótico você vai deixar todo mundo sem palavras."]]}}, "a7": {"lines": {"en": [["victoria", 0, "…I have to admit it. That magical girl look is amazing on you."], ["mia", 0, "Thanks, Yuki. Yours too. Why don't we walk the runway together?"], ["victoria", 0, "Together? Nobody has ever asked me that."], ["nora", 0, "I have to tell the WHOLE agency!"]], "es": [["victoria", 0, "…Tengo que admitirlo. Ese look de chica mágica te queda increíble."], ["mia", 0, "Gracias, Yuki. El tuyo también. ¿Por qué no desfilamos juntas?"], ["victoria", 0, "¿Juntas? Nadie me había propuesto eso nunca."], ["nora", 0, "¡Tengo que contarle esto a TODA la agencia!"]], "pt": [["victoria", 0, "…Tenho que admitir. Esse look de garota mágica ficou incrível em você."], ["mia", 0, "Obrigada, Yuki. O seu também. Por que não desfilamos juntas?"], ["victoria", 0, "Juntas? Ninguém nunca me propôs isso."], ["nora", 0, "Preciso contar isso para a agência INTEIRA!"]]}}, "a9": {"scene": "sc_desfile", "win": 1, "lines": {"en": [["narr", 0, "On the night of the big fashion show, the lights came on…"], ["rose", 0, "Zara, this is your moment. Go out there and shine!"], ["mia", 0, "Thank you, Emma. Thank you all."], ["victoria", 0, "Welcome to the top, princess."], ["nora", 0, "Best. Night. EVER!"], ["narr", 0, "End of chapter 1. New models and new stories are coming soon…"]], "es": [["narr", 0, "La noche del gran desfile, las luces se encendieron…"], ["rose", 0, "Zara, es tu momento. ¡Salí a brillar!"], ["mia", 0, "Gracias, Emma. Gracias a todas."], ["victoria", 0, "Bienvenida a la cima, princesa."], ["nora", 0, "¡La mejor. Noche. DE LA HISTORIA!"], ["narr", 0, "Fin del capítulo 1. Pronto llegan nuevas modelos y nuevas historias…"]], "pt": [["narr", 0, "Na noite do grande desfile, as luzes se acenderam…"], ["rose", 0, "Zara, é o seu momento. Vá lá e brilhe!"], ["mia", 0, "Obrigada, Emma. Obrigada a todas."], ["victoria", 0, "Bem-vinda ao topo, princesa."], ["nora", 0, "A melhor. Noite. DA HISTÓRIA!"], ["narr", 0, "Fim do capítulo 1. Novas modelos e novas histórias chegam em breve…"]]}}}))));

const AREAS = [
  { id: 'zara', tasks: [
    { id: 'a0', cost: 2, img: 'ropa7', look: 1 }, { id: 'a1', cost: 3, img: 'maqui4' },
    { id: 'a2', cost: 4, img: 'ropa6', look: 2 }, { id: 'a3', cost: 4, img: 'zapa7' },
    { id: 'a4', cost: 5, img: 'zapa5', look: 3 }, { id: 'a5', cost: 6, img: 'joya6' },
    { id: 'a6', cost: 7, img: 'ropa8', look: 4 }, { id: 'a7', cost: 8, img: 'joya7', look: 5 },
    { id: 'a8', cost: 9, img: 'spa8' }, { id: 'a9', cost: 10, img: 'joya8', look: 6 }] },
  { id: 'luna', tasks: [
    { id: 'b0', cost: 8, img: 'ropa6', look: 1 }, { id: 'b1', cost: 9, img: 'maqui6' },
    { id: 'b2', cost: 9, img: 'zapa7', look: 2 }, { id: 'b3', cost: 10, img: 'joya4' },
    { id: 'b4', cost: 10, img: 'spa3', look: 3 }, { id: 'b5', cost: 11, img: 'zapa2', look: 4 },
    { id: 'b6', cost: 12, img: 'joya6' }, { id: 'b7', cost: 12, img: 'ropa8', look: 5 },
    { id: 'b8', cost: 13, img: 'maqui8' }, { id: 'b9', cost: 15, img: 'joya8', look: 6 }] },
  { id: 'akane', tasks: [
    { id: 'c0', cost: 12, img: 'ropa7', look: 1 }, { id: 'c1', cost: 13, img: 'maqui3' },
    { id: 'c2', cost: 13, img: 'zapa7', look: 2 }, { id: 'c3', cost: 14, img: 'zapa4', look: 3 },
    { id: 'c4', cost: 14, img: 'joya5' }, { id: 'c5', cost: 15, img: 'ropa6', look: 4 },
    { id: 'c6', cost: 16, img: 'spa6' }, { id: 'c7', cost: 16, img: 'joya4', look: 5 },
    { id: 'c8', cost: 17, img: 'maqui7' }, { id: 'c9', cost: 19, img: 'joya8', look: 6 }] },
  { id: 'mina', tasks: [
    { id: 'd0', cost: 16, img: 'ropa6', look: 1 }, { id: 'd1', cost: 17, img: 'maqui5' },
    { id: 'd2', cost: 17, img: 'zapa4', look: 2 }, { id: 'd3', cost: 18, img: 'ropa7', look: 3 },
    { id: 'd4', cost: 18, img: 'joya3' }, { id: 'd5', cost: 19, img: 'zapa7', look: 4 },
    { id: 'd6', cost: 20, img: 'spa7' }, { id: 'd7', cost: 20, img: 'joya4', look: 5 },
    { id: 'd8', cost: 21, img: 'maqui8' }, { id: 'd9', cost: 23, img: 'joya8', look: 6 }] },
  { id: 'vale', tasks: [
    { id: 'e0', cost: 20, img: 'spa2', look: 1 }, { id: 'e1', cost: 21, img: 'maqui2' },
    { id: 'e2', cost: 21, img: 'zapa6', look: 2 }, { id: 'e3', cost: 22, img: 'zapa4', look: 3 },
    { id: 'e4', cost: 22, img: 'joya2' }, { id: 'e5', cost: 23, img: 'ropa8', look: 4 },
    { id: 'e6', cost: 24, img: 'spa5' }, { id: 'e7', cost: 24, img: 'joya5', look: 5 },
    { id: 'e8', cost: 25, img: 'spa8' }, { id: 'e9', cost: 27, img: 'joya8', look: 6 }] },
  { id: 'emma', tasks: [{ id: 'f0', cost: 8, img: 'ropa7', look: 1 }, { id: 'f1', cost: 8, img: 'maqui4' }, { id: 'f2', cost: 8, img: 'ropa6', look: 2 }, { id: 'f3', cost: 8, img: 'zapa7' }, { id: 'f4', cost: 8, img: 'spa3', look: 3 }, { id: 'f5', cost: 8, img: 'joya6' }, { id: 'f6', cost: 8, img: 'ropa8', look: 4 }, { id: 'f7', cost: 8, img: 'joya7', look: 5 }, { id: 'f8', cost: 8, img: 'spa8' }, { id: 'f9', cost: 8, img: 'joya8', look: 6 }] },
  { id: 'yuki', tasks: [{ id: 'g0', cost: 8, img: 'ropa6', look: 1 }, { id: 'g1', cost: 8, img: 'maqui6' }, { id: 'g2', cost: 8, img: 'zapa7', look: 2 }, { id: 'g3', cost: 8, img: 'ropa7', look: 3 }, { id: 'g4', cost: 8, img: 'joya4' }, { id: 'g5', cost: 8, img: 'spa6', look: 4 }, { id: 'g6', cost: 8, img: 'maqui3' }, { id: 'g7', cost: 8, img: 'zapa5', look: 5 }, { id: 'g8', cost: 8, img: 'spa7' }, { id: 'g9', cost: 8, img: 'joya8', look: 6 }] },
  { id: 'bella', tasks: [{ id: 'h0', cost: 8, img: 'ropa7', look: 1 }, { id: 'h1', cost: 8, img: 'maqui5' }, { id: 'h2', cost: 8, img: 'zapa4', look: 2 }, { id: 'h3', cost: 8, img: 'ropa6', look: 3 }, { id: 'h4', cost: 8, img: 'joya3' }, { id: 'h5', cost: 8, img: 'zapa7', look: 4 }, { id: 'h6', cost: 8, img: 'spa5' }, { id: 'h7', cost: 8, img: 'ropa8', look: 5 }, { id: 'h8', cost: 8, img: 'maqui8' }, { id: 'h9', cost: 8, img: 'joya8', look: 6 }] },
  { id: 'priya', tasks: [{ id: 'i0', cost: 8, img: 'ropa6', look: 1 }, { id: 'i1', cost: 8, img: 'maqui2' }, { id: 'i2', cost: 8, img: 'zapa6', look: 2 }, { id: 'i3', cost: 8, img: 'ropa7', look: 3 }, { id: 'i4', cost: 8, img: 'joya5' }, { id: 'i5', cost: 8, img: 'spa2', look: 4 }, { id: 'i6', cost: 8, img: 'joya2' }, { id: 'i7', cost: 8, img: 'ropa8', look: 5 }, { id: 'i8', cost: 8, img: 'spa8' }, { id: 'i9', cost: 8, img: 'joya8', look: 6 }] },
  { id: 'verano', tasks: [{ id: 'j0', cost: 8, img: 'ropa6', look: 1 }, { id: 'j1', cost: 8, img: 'spa2' }, { id: 'j2', cost: 8, img: 'ropa7', look: 2 }, { id: 'j3', cost: 8, img: 'ropa5', look: 3 }, { id: 'j4', cost: 8, img: 'ropa8', look: 4 }, { id: 'j5', cost: 8, img: 'maqui3' }, { id: 'j6', cost: 8, img: 'ropa4', look: 5 }, { id: 'j7', cost: 8, img: 'ropa3', look: 6 }, { id: 'j8', cost: 8, img: 'joya7' }, { id: 'j9', cost: 8, img: 'joya8', look: 6 }] }
];
AREAS.forEach(A => A.tasks.forEach((tk, i) => { tk.cost = [3, 3, 4, 4, 5, 5, 6, 6, 7, 8][i] || 8; }));
const MODELS = [['zara', 'afro'], ['luna', 'azul'], ['akane', 'pelirroja'], ['mina', 'coreana'], ['valentina', 'latina'], ['emma', 'castana'], ['yuki', 'platinada'], ['bella', 'rubia'], ['priya', 'india'], ['verano', 'verano']];
const FURN = {
  counter: [{ x: 31, b: 28, w: 54 }], table: [{ x: 66, b: 8, w: 40 }],
  lamp: [{ x: 14, b: 37, w: 17 }, { x: 84, b: 30, w: 15 }], sign: [{ x: 50, t: 11, w: 30 }],
  rug: [{ x: 52, b: 6, w: 60, z: 5 }], shelf: [{ x: 83, t: 27, w: 17 }], chair: [{ x: 16, b: 9, w: 28 }], frame: [{ x: 13, t: 21, w: 12 }],
  fireplace: [{ x: 22, b: 35, w: 26 }], bookcase: [{ x: 67, b: 35, w: 17 }], chandelier: [{ x: 43, t: 5, w: 26 }],
  sofa: [{ x: 43, b: 14, w: 54 }], piano: [{ x: 75, b: 2, w: 44 }],
  arch: [{ x: 50, b: 50, w: 28, z: 3 }], fountain: [{ x: 52, b: 26, w: 32 }], bench: [{ x: 22, b: 36, w: 26 }], teaset: [{ x: 74, b: 24, w: 30 }], planter: [{ x: 80, b: 42, w: 16 }],
  boat: [{ x: 28, b: 49, w: 32, z: 3 }], stall: [{ x: 74, b: 30, w: 34 }], lamppost: [{ x: 16, b: 28, w: 9 }], cargo: [{ x: 26, b: 18, w: 28 }],
  desk: [{ x: 72, b: 6, w: 34 }], bed: [{ x: 26, b: 6, w: 40 }], scope: [{ x: 48, b: 34, w: 15 }], cabinet: [{ x: 18, b: 30, w: 18 }],
  vanity: [{ x: 20, b: 28, w: 24 }], lounge: [{ x: 58, b: 14, w: 46 }], mirror: [{ x: 84, b: 28, w: 13 }], plant: [{ x: 82, b: 3, w: 22 }],
  tree: [{ x: 18, b: 22, w: 28 }], cart: [{ x: 78, b: 14, w: 26 }], gazebo: [{ x: 52, b: 32, w: 38 }], bunting: [{ x: 50, b: 50, w: 72, z: 3 }]
};
const FURN_AREA = {}; AREAS.forEach((a, i) => a.tasks.forEach(tk => { if (tk.furn) FURN_AREA[tk.furn] = i; }));
const curArea = () => AREAS[S.area] || null;
const curTask = () => { const a = curArea(); return a && a.tasks[S.task]; };
const prog = () => AREAS.slice(0, S.area).reduce((n, a) => n + a.tasks.length, 0) + (curArea() ? S.task : 0);
const SHOP = {
  gems: [{ id: 'gems_80', n: 80, img: 'shop_gem1', pr: 'US$ 0.99' }, { id: 'gems_500', n: 500, img: 'shop_gem2', pr: 'US$ 4.99' }, { id: 'gems_1200', n: 1200, img: 'shop_gem3', pr: 'US$ 9.99' }],
  coins: [{ id: 'c1', n: 500, img: 'shop_coin1', cost: 10 }, { id: 'c2', n: 1500, img: 'shop_coin2', cost: 25 }, { id: 'c3', n: 5000, img: 'shop_coin3', cost: 70 }],
  energy: [{ id: 'e1', n: 1, img: 'ic_heart', coins: 200 }, { id: 'e2', n: 5, img: 'ic_heart', cost: 20 }, { id: 'e3', n: 10, img: 'ic_heart', cost: 35 }]
};

/* ---------------- state ---------------- */
let LANG = 'en';
let S;
const SAVE_KEY = 'ap_save_v1';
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
const TEST_INF = false; // PRUEBA: estrellas infinitas (poner false para volver a bloquear)
if (TEST_INF) S.stars = 9999;
// ---- Google Play Games achievements (keys map to ids in app.js) ----
function ach(k) { if (!S.ach) S.ach = {}; if (S.ach[k]) return; S.ach[k] = 1; save(); try { window.gtAch && window.gtAch(k); } catch (e) {} }
function achCheck() {
  for (let i = 0; i < S.area && i < 10; i++) ach('area' + i);
  if (S.area >= AREAS.length - 1 && S.task >= AREAS[AREAS.length - 1].tasks.length) ach('area9');
  const lv = (S.m3 || 1) - 1; if (lv >= 1) ach('lv1'); if (lv >= 10) ach('lv10'); if (lv >= 25) ach('lv25'); if (lv >= 50) ach('lv50'); if (lv >= 100) ach('lv100');
  if ((S.streak || 0) >= 7) ach('streak7');
}
window.gtAchList = () => Object.keys(S.ach || {});
setTimeout(achCheck, 3000);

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
    let k = 0; musFade = setInterval(() => { k++; try { music.volume = Math.max(0, 0.45 - k * 0.06); } catch (e) {} if (k >= 8) { clearInterval(musFade); start(); } }, 40);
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
function center(el) { if (!el) return { x: innerWidth / 2, y: innerHeight / 2, w: 0 }; const r = el.getBoundingClientRect(), a = $('#app').getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width }; }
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
    `<button class="pill" data-k="en" data-shop="energy">${window.AP && window.AP.livesPill ? window.AP.livesPill() : ''}</button>` +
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
  while (S.xp >= xpNeed()) { S.xp -= xpNeed(); S.lvl++; levelUp(); achCheck(); }
}

/* ---------------- board ---------------- */
let B, sel = -1, cs = 48;
const idx = (r, c) => r * COLS + c;
const rc = i => [Math.floor(i / COLS), i % COLS];
function unlockedChains() { return CHAINS.filter(c => GEN_AFTER[c] < prog()); }
function newBoard() {
  const b = Array(N).fill(null);
  const lockPool = ['ropa', 'maqui', 'ropa', 'maqui', 'zapa', 'joya'];
  for (let i = 0; i < N; i++) {
    const [r, c] = rc(i);
    if (r < 2 || r > 6 || ((r === 2 || r === 6) && (c === 0 || c === 6))) b[i] = { c: pick(lockPool), l: 1 + (Math.random() < .55 ? 0 : Math.random() < .7 ? 1 : 2), lk: 1 };
  }
  b[idx(4, 2)] = { g: 'ropa' }; b[idx(4, 4)] = { g: 'maqui' };
  b[idx(3, 3)] = { c: 'ropa', l: 1 }; b[idx(5, 3)] = { c: 'maqui', l: 1 };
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
  ach('merge1'); if (a.l + 1 >= 8) ach('max');
  save(); renderBoard();
  const d = $('#bd').children[to]; d.classList.add('mrg'); setTimeout(() => d.classList.remove('mrg'), 460);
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
  const gc = $('#bd').children[i]; gc.classList.add('mrg'); setTimeout(() => gc.classList.remove('mrg'), 460);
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
  const scripted = [[{ c: 'ropa', l: 2 }], [{ c: 'maqui', l: 2 }], [{ c: 'ropa', l: 3 }], [{ c: 'maqui', l: 3 }, { c: 'ropa', l: 2 }]];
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
  S.ordN = (S.ordN || 0) + 1; achCheck();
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
  const p = $('#pop'); p.innerHTML = `<div class="card ${cls}"><button class="x" aria-label="close"></button><h2>${title}</h2><div class="cb">${html}</div></div>`;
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
    ${sec(t('energyT'), SHOP.energy, g => `<div class="sitem"><img src="img/${g.img}.webp"><b>+${g.n} ❤</b><button class="btn org" data-buy="${g.id}">${g.coins ? g.coins + ' <img src="img/ic_coin.webp">' : g.cost + ' <img src="img/ic_gem.webp">'}</button></div>`)}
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
    window.gtBuy(it.id); // the app grants through window.gtGrant once Google confirms
    return;
  }
  if (it.coins) { if (S.coins < it.coins) { toast(t('notEnough', { x: t('coinsW') })); snd('pierde', .2); return; } S.coins -= it.coins; }
  else { if (S.gems < it.cost) { toast(t('notEnough', { x: t('gemsW') })); snd('pierde', .2); return; } S.gems -= it.cost; }
  if (it.id[0] === 'c') { S.coins += it.n; fly('img/ic_coin.webp', p, pillPos('coins'), 5, renderPills, ting); }
  else { S.lives = (S.lives || 0) + it.n; fly('img/ic_heart.webp', p, pillPos('en'), 3, renderPills); snd('premio'); }
  save(); renderPills(); toast(t('bought'));
}
function grant(id) {
  const g = SHOP.gems.find(x => x.id === id); if (!g) return;
  S.gems += g.n; save(); renderPills(); snd('premio_grande'); toast('+' + g.n + ' 💎'); if (window.__afterGrant) { const f = window.__afterGrant; window.__afterGrant = null; setTimeout(f, 300); }
}
window.gtGrant = grant;
window.gtToast = (m, ms) => toast(m, ms);
window.gtLang = () => LANG;
window.gtMute = on => { try { if (on) { music.pause(); if (actx) actx.suspend(); } else { if (actx) actx.resume(); if (S.mus && curMus) music.play().catch(() => {}); } } catch (e) {} };

function openSettings() {
  const ic = (k, on) => `img/st_${k}_${on ? 'on' : 'off'}.webp`;
  const langName = { en: 'English', es: 'Español', pt: 'Português' };
  popup(t('settings'), `<div class="set">
    <button id="sMus"><img src="${ic('music', S.mus)}">${t('music')}</button>
    <button id="sSnd"><img src="${ic('sound', S.snd)}">${t('sound')}</button>
    <button id="sVib"><img src="${ic('vibe', S.vib)}">${t('vibration')}</button>
    <button id="sLang"><img src="img/st_lang_on.webp">${langName[LANG]}</button>
    <button id="sHelp"><img src="img/st_help_on.webp">${t('help')}</button>
    <button id="sShop"><img src="img/b_shop.webp">${t('shop')}</button>
  </div>${window.gtShowAch ? `<div class="row"><button class="btn sm" id="sAch">🏆 ${t('achBtn')}</button></div>` : ''}<div class="row"><button class="btn sm" id="sRate">${t('rateBtn')} <span class="gst">★★★★★</span></button></div><p class="muted">Anime Princess · ${t('version')} ${VERSION}<br><a class="lnk" href="https://motorolla0875.github.io/anime-princess/privacy/" target="_blank" rel="noopener">${t('privacy')}</a></p>`);
  $('#sMus').onclick = () => { S.mus ^= 1; save(); if (S.mus) { curMus = ''; playMusic(screenMus); } else music.pause(); openSettings(); };
  $('#sSnd').onclick = () => { S.snd ^= 1; save(); snd('tic1', .35); openSettings(); };
  $('#sVib').onclick = () => { S.vib ^= 1; save(); vib(30); openSettings(); };
  $('#sLang').onclick = () => { const L = ['en', 'es', 'pt']; LANG = S.lang = L[(L.indexOf(LANG) + 1) % 3]; save(); applyT(); refresh(); openSettings(); };
  $('#sHelp').onclick = () => popup(t('help'), `<img class="bigimg" src="img/rate.webp" style="border-radius:18px"><p>${t('helpTx')}</p><div class="row"><button class="btn" id="hOk">${t('ok')}</button></div>`) || ($('#hOk').onclick = closePop);
  $('#sShop').onclick = openShop;
  $('#sRate').onclick = () => { S.rated = 0; askRate(); };
  if ($('#sAch')) $('#sAch').onclick = () => window.gtShowAch();
}

const STORE_URL = 'https://play.google.com/store/apps/details?id=com.dmithbuilds.gossiptown';
function askRate() { if (document.querySelector('#dlg.on')) { setTimeout(askRate, 4000); return; }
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
    const r = DAILY[k]; S.coins += r[0]; S.gems += r[1]; S.en += r[2]; S.dayLast = td; S.streak = k + 1; achCheck(); save();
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
function curLook(vi) {
  const A = AREAS[vi]; const doneN = vi < S.area ? A.tasks.length : S.task;
  let lk = 0; A.tasks.slice(0, doneN).forEach(x => { if (x.look) lk = x.look; });
  return lk;
}
function renderRoom(popKey) {
  const room = $('#room');
  const vi = Math.min(S.viewA, AREAS.length - 1), A = AREAS[vi];
  const max = curLook(vi); S.lookSel = S.lookSel || {};
  let lk = S.lookSel[vi]; if (lk == null || lk > max) lk = max;
  room.innerHTML = `<img src="img/look_${A.id}${lk}.webp" alt="" class="${popKey ? 'lookin' : ''}"><div class="tapm">${t('tapModel')}</div>`;
  roomFit(room); room.style.setProperty('--rw', room.clientWidth + 'px');
  room.onclick = openCloset;
}
function openCloset() {
  const vi = Math.min(S.viewA, AREAS.length - 1), A = AREAS[vi], max = curLook(vi);
  const all = [0].concat(A.tasks.filter(x => x.look).map(x => x.look));
  snd('tic1', .35);
  popup(t('closet'), `<div class="opts looks">${all.map(j => j <= max ? `<button class="opt" data-l="${j}"><img src="img/look_${A.id}${j}.webp" alt=""></button>` : `<button class="opt lk"><img src="img/look_${A.id}${j}.webp" alt=""><i>🔒</i></button>`).join('')}</div><p class="muted">${t('lockTx')}</p>`);
  document.querySelectorAll('.opt[data-l]').forEach(b => b.onclick = () => { S.lookSel[vi] = +b.dataset.l; save(); closePop(); snd('brillo', .6); renderRoom(1); });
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
  if (TEST_INF) S.stars = 9999;
  const A = curArea(), tk = curTask();
  if (!A) { popup(t('taskTitleM'), `<img src="img/sc_desfile.webp" style="width:80%;border-radius:16px"><p>${t('season')}</p>`); return; }
  if (S.viewA !== S.area) { S.viewA = S.area; save(); renderRoom(); }
  const can = S.stars >= tk.cost;
  const list = A.tasks.map((x, j) => j < S.task ? `<div class="task done"><img src="img/${x.img}.webp"><div class="tx"><b>✓ ${t(x.id)}</b></div></div>` : '').reverse().join('');
  popup(t('areaNames')[S.area], `<p class="muted">${t('chapter', { n: S.area + 1 })} · ${S.task}/${A.tasks.length}</p>
    <div class="task"><img src="img/${tk.img}.webp"><div class="tx"><b>${t(tk.id)}</b><small>${t(tk.id + 'd')}</small></div></div>
    <div class="row"><button class="btn${can ? '' : ' gray'}" id="doTask">${t('renovate')} · ${tk.cost} <img src="img/ic_star.webp"></button></div>
    ${can ? '' : `<p class="muted">${t('needStars')} (${S.stars}/${tk.cost} ★)</p><div class="row"><button class="btn org" id="goPlay">${t('play')}</button></div>`}
    ${list}`);
  $('#doTask').onclick = () => { if (!can) { snd('pierde', .2); return; } closePop(); doTask(); };
  const gp = $('#goPlay'); if (gp) gp.onclick = () => { closePop(); if (window.__m3play) window.__m3play(); else show('board'); };
}
function doTask() {
  const A = curArea(), tk = curTask();
  S.stars -= tk.cost; save(); renderPills();
  snd('whoosh', .7); setTimeout(() => snd('brillo', .7), 350); setTimeout(() => snd('wow', .5), 700); vib(40);
  const scr = $('#cafe');
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const im = document.createElement('img'); im.src = 'img/fx_sparkle.webp'; im.className = 'dust';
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
        S.area++; S.task = 0; achCheck(); save(); renderPills();
        if (curArea()) setTimeout(() => {
          const nm = t('areaNames')[S.area], img = 'look_' + curArea().id + '0';
          popup(t('newArea'), `<img src="img/${img}.webp" style="width:60%;max-height:300px;object-fit:cover;border-radius:18px"><p>${t('newAreaTx', { a: nm })}</p><div class="row"><button class="btn" id="goArea">${t('goThere')}</button></div>`);
          snd('premio', .6);
          $('#goArea').onclick = () => { closePop(); S.viewA = S.area; save(); renderRoom(); setTimeout(() => burst({ x: innerWidth / 2, y: innerHeight / 2 }, 'fx_stars', 160), 300); if (!S.rated) setTimeout(askRate, 3000); };
        }, 500);
        else setTimeout(() => popup(t('taskTitleM'), `<img src="img/sc_desfile.webp" style="width:80%;border-radius:16px"><p>${t('season')}</p>`), 500);
      } else if (prog() === 6 && !S.rated) setTimeout(askRate, 1200);
    };
    if (STORY[tk.id]) setTimeout(() => playStory(tk.id, after), 600); else after();
  };
  setTimeout(() => {
    if (tk.furn) chooseFurn(tk.furn, true, finish);
    else { if (tk.look && S.lookSel) delete S.lookSel[S.area]; renderRoom(tk.look ? 1 : 0); finish(); }
  }, 900);
}
function ensureGensSafe() { const had = B.filter(x => x && x.g).length; ensureGens(); if (B.filter(x => x && x.g).length !== had) { save(); } }

/* ---------------- map ---------------- */
function renderMap() {
  const room = $('#mapRoom');
  room.innerHTML = `<div class="gal">${MODELS.map(([n, f], k) => { const on = k < AREAS.length && S.area >= k;
    return `<button class="mcard${on ? '' : ' lock'}" data-k="${k}"><img src="img/mod_${f}.webp" alt=""><b>${n[0].toUpperCase() + n.slice(1)}</b>${on ? '' : `<i>🔒 ${t('soonM')}</i>`}</button>`; }).join('')}</div>`;
  room.querySelectorAll('.mcard').forEach(b => b.onclick = () => {
    snd('tic1', .35); const k = +b.dataset.k;
    if (!b.classList.contains('lock')) { S.viewA = k; save(); show('cafe'); } else toast('🔒 ' + t('soonM'));
  });
}

/* ---------------- screens ---------------- */
let cur = 'load';
function show(s) {
  document.querySelectorAll('.screen').forEach(e => e.classList.toggle('on', e.id === s));
  cur = s; screenMus = s === 'm3' ? (window.__m3mus || 'board') : s === 'board' ? 'board' : 'cafe'; playMusic(screenMus);
  renderPills();
  if (s === 'cafe') { renderRoom(); }
  if (s === 'board') { fillOrders(); layoutBoard(); renderBoard(); tutUpdate(); }
  if (s === 'map') renderMap();
}
function refresh() { applyT(); renderPills(); if (cur === 'cafe') renderRoom(); if (cur === 'board') { renderBoard(); tutUpdate(); } if (cur === 'map') renderMap(); }
window.addEventListener('resize', () => { if (cur === 'board') layoutBoard(); if (cur === 'cafe') roomFit($('#room'));  });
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
// never let the page or any container drift sideways (iOS)
const pin = () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); ['#app', '#board', '#bwrap', '.screen.on'].forEach(q => { const e = document.querySelector(q); if (e && (e.scrollLeft || e.scrollTop)) { e.scrollLeft = 0; e.scrollTop = 0; } }); };
window.addEventListener('scroll', pin, { passive: true }); document.addEventListener('scroll', pin, { capture: true, passive: true });
['touchstart', 'touchmove'].forEach(ev => document.addEventListener(ev, e => { if (e.target.closest('#bd') || (ev === 'touchmove' && (drag || !e.target.closest('.orders, .card, .shop, .mroom, .opts')))) e.preventDefault(); }, { passive: false }));
window.addEventListener('pointerup', bdUp);
window.addEventListener('pointercancel', e => { if (drag && drag.g) { drag.g.remove(); } drag = null; renderBoard(); });

window.AP = { ach, achCheck, SHOP, buyItem, gemPrice: id => (window.gtPrices && window.gtPrices[id]) || SHOP.gems.find(g => g.id === id).pr, get S() { return S; }, save, snd, ting, chime, toast, popup, closePop, show, renderPills, burst, floatTxt, adReward, openShop, playMusic,
  lang: () => LANG, cur: () => cur, canUnlock: () => !!(curTask() && S.stars >= curTask().cost) };
/* ---------------- boot ---------------- */
B = S.board || newBoard(); S.board = B;
B.forEach(x => x && delete x.hide);
ensureGens(); delete S.newGen;
buildBoard(); fillOrders(); tickEnergy(); applyT();

const IMGS = ['bg_loading', 'bg_board', 'logo', 'ch_mia', 'ch_rose', 'ch_nora', 'ch_victoria', 'pt_rose', 'pt_nora', 'pt_victoria', 'pt_mia',
  'ic_coin', 'ic_gem', 'ic_energy', 'ic_star', 'fx_burst', 'fx_stars', 'fx_sparkle', 'u_close', 'b_gear', 'b_back', 'b_models', 'b_looks', 'u_popup', 'u_btn_green', 'u_btn_pink', 'sc_llegada', 'look_zara0', 'look_zara1', 'look_luna0']
  .concat(CHAINS.flatMap(c => [1, 2, 3, 4, 5, 6, 7, 8].map(l => c + l)), CHAINS.map(c => 'gen_' + c));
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
