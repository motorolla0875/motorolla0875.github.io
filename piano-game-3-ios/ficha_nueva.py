# Ficha nueva de Piano Game 3 (dic 2026): Ritmo, Piano y Bandas. Escrita para cada país (no traducción literal).
# Actualiza listing.json (subtítulo, palabras clave, texto promocional y descripción). Los nombres quedan como estaban.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, "listing.json")
T = json.load(open(F, encoding="utf-8"))

N = {}

N["en-US"] = dict(
subtitle="Piano Tiles & Guitar Bands",
keywords="rhythm,beat,tap,offline,keyboard,melody,songs,notes,dance,magic,fun,classic,electric,indie,album",
promo="New bands join all the time! Play their albums on electric guitar, climb the world ranking and tap the beat in piano tiles.",
description="""Piano Game 3 is a neon music game where you tap piano tiles to the beat, play classic piano melodies note by note and rock out on an electric guitar with real emerging bands. Easy to play, hard to master: follow the rhythm, hit every note on time and feel the music in your fingers!

🎹 RHYTHM
Notes fly toward you on a neon road. Tap to the beat, hold the long notes and build huge combos. A piano tiles rhythm game with great feeling in every tap.

🎼 PIANO
Love the piano? Play beautiful classic melodies where every note you tap is a note of the song. Only the piano sounds, just you and the music.

🎸 BANDS
Grab the electric guitar! Play full albums from real emerging bands on a guitar fretboard, hit the colored buttons to the beat and feel the crowd. Miss a note and the song stumbles, so stay on the rhythm!
• New bands and albums are added all the time.
• Listen to every album in the built-in music player.
• Bands: send us your songs and get played by players all over the world.

🎵 HOW TO PLAY
• Tap the notes when they reach the line.
• Hold the long notes until the end.
• Never miss a beat and keep your combo alive.
• Get Perfect hits to score more and earn stars.

🔥 FEVER AND POWER
Chain perfect taps to start Fever mode and multiply your score. Fill the energy bar and press POWER to make every note easier to hit.

🌍 WORLDS AND LEVELS
Travel through music worlds, earn stars, collect coins and unlock new songs. Every song has Easy, Normal and Hard levels, so beginners and pro players can enjoy the challenge.

🏆 WORLD RANKING
Every song has its own world ranking. Compete with players from every country, see your position with flags and challenge your friends to beat your score.
• Daily challenge with rewards.
• Leaderboards and achievements.

✨ WHY YOU WILL LOVE IT
• Smooth, responsive rhythm gameplay.
• Beautiful neon graphics and concert lights.
• Relaxing piano when you want to chill, fast rock when you want a challenge.
• Many songs work offline: play with no internet and no wifi.
• Light and optimized for your phone and tablet.

If you like piano tiles, music games, rhythm games and guitar games, Piano Game 3 is for you. Tap the beat, discover new bands and become a music master!

New bands and the world ranking need an internet connection.""")

# Latinoamérica (México, Argentina, Colombia, Chile...): "juegos de música", "sin internet", "celular", tuteo neutro
N["es-MX"] = dict(
subtitle="Piano tiles y bandas de rock",
keywords="guitarra,ritmo,teclas,sin internet,canciones,notas,tocar,melodia,offline,magic,baile,clasica,beat",
promo="¡Bandas nuevas todo el tiempo! Toca sus discos con guitarra eléctrica, sube en el ranking mundial y sigue el ritmo con piano tiles.",
description="""Piano Game 3 es un juego de música con luces de neón: toca las teclas de piano al ritmo, interpreta melodías clásicas nota por nota y rockea con guitarra eléctrica junto a bandas reales. Fácil de jugar, difícil de dominar: sigue el ritmo, acierta cada nota a tiempo y siente la música en tus dedos.

🎹 RITMO
Las notas vienen hacia ti por una pista de neón. Toca al ritmo, mantén las notas largas y arma combos enormes. Un juego de piano tiles que se siente increíble en cada toque.

🎼 PIANO
¿Te encanta el piano? Toca melodías clásicas hermosas donde cada nota que tocas es una nota de la canción. Solo suena el piano: tú y la música.

🎸 BANDAS
¡Agarra la guitarra eléctrica! Toca discos completos de bandas emergentes reales en un diapasón de guitarra, presiona los botones de colores al ritmo y siente al público. Si fallas una nota, la canción se traba, ¡así que no pierdas el ritmo!
• Se suman bandas y discos nuevos todo el tiempo.
• Escucha cada disco completo en el reproductor de música.
• ¿Tienes banda? Envíanos tus temas y que te escuchen jugadores de todo el mundo.

🎵 CÓMO SE JUEGA
• Toca las notas cuando llegan a la línea.
• Mantén las notas largas hasta el final.
• No pierdas el ritmo y cuida tu combo.
• Consigue golpes Perfectos para sumar más puntos y ganar estrellas.

🔥 FIEBRE Y PODER
Encadena toques perfectos para activar el modo Fiebre y multiplicar tus puntos. Llena la barra de energía y presiona PODER para que cada nota sea más fácil.

🌍 MUNDOS Y NIVELES
Recorre mundos musicales, gana estrellas, junta monedas y desbloquea canciones nuevas. Cada canción tiene nivel Fácil, Normal y Difícil: ideal para principiantes y para expertos.

🏆 RANKING MUNDIAL
Cada canción tiene su propio ranking mundial. Compite con jugadores de todos los países, mira tu puesto con banderas y reta a tus amigos a superar tu puntaje.
• Desafío diario con premios.
• Tablas de récords y logros.

✨ POR QUÉ TE VA A ENCANTAR
• Jugabilidad fluida que responde al instante.
• Gráficos de neón y luces de concierto.
• Piano relajante para descansar, rock rápido cuando quieres un reto.
• Muchas canciones se juegan sin internet y sin wifi.
• Liviano y optimizado para tu celular y tablet.

Si te gustan los juegos de música, los juegos de piano, piano tiles y los juegos de guitarra, Piano Game 3 es para ti. ¡Sigue el ritmo, descubre bandas nuevas y conviértete en un maestro de la música!

Las bandas nuevas y el ranking mundial necesitan conexión a internet.""")

# España: "grupos", "sin conexión", "móvil", "mola"
N["es-ES"] = dict(
subtitle="Piano tiles y grupos de rock",
keywords="guitarra,ritmo,teclas,sin conexion,canciones,notas,tocar,melodia,offline,magic,baile,clasica,bandas",
promo="¡Grupos nuevos cada poco! Toca sus discos con guitarra eléctrica, sube en el ranking mundial y sigue el ritmo con piano tiles.",
description="""Piano Game 3 es un juego de música con luces de neón: toca las teclas del piano al ritmo, interpreta melodías clásicas nota a nota y rockea con guitarra eléctrica junto a grupos reales. Fácil de jugar, difícil de dominar: sigue el ritmo, acierta cada nota a tiempo y siente la música en tus dedos.

🎹 RITMO
Las notas vienen hacia ti por una pista de neón. Toca al ritmo, mantén las notas largas y encadena combos enormes. Un juego de piano tiles que se siente genial en cada toque.

🎼 PIANO
¿Te encanta el piano? Toca preciosas melodías clásicas en las que cada nota que pulsas es una nota de la canción. Solo suena el piano: tú y la música.

🎸 GRUPOS
¡Coge la guitarra eléctrica! Toca discos enteros de grupos emergentes reales en un mástil de guitarra, pulsa los botones de colores al ritmo y siente al público. Si fallas una nota, la canción se atasca, ¡así que no pierdas el ritmo!
• Se añaden grupos y discos nuevos continuamente.
• Escucha cada disco entero en el reproductor de música.
• ¿Tienes un grupo? Envíanos tus temas y que te escuchen jugadores de todo el mundo.

🎵 CÓMO SE JUEGA
• Pulsa las notas cuando lleguen a la línea.
• Mantén las notas largas hasta el final.
• No pierdas el ritmo y cuida tu combo.
• Consigue golpes Perfectos para sumar más puntos y ganar estrellas.

🔥 FIEBRE Y PODER
Encadena toques perfectos para activar el modo Fiebre y multiplicar tu puntuación. Llena la barra de energía y pulsa PODER para que cada nota sea más fácil.

🌍 MUNDOS Y NIVELES
Recorre mundos musicales, gana estrellas, consigue monedas y desbloquea canciones nuevas. Cada canción tiene nivel Fácil, Normal y Difícil: perfecto tanto para principiantes como para expertos.

🏆 RANKING MUNDIAL
Cada canción tiene su propio ranking mundial. Compite con jugadores de todos los países, mira tu posición con banderas y reta a tus amigos a superar tu puntuación.
• Reto diario con premios.
• Clasificaciones y logros.

✨ POR QUÉ TE VA A ENCANTAR
• Jugabilidad fluida que responde al instante.
• Gráficos de neón y luces de concierto.
• Piano relajante para desconectar, rock rápido cuando buscas un reto.
• Muchas canciones se juegan sin conexión y sin wifi.
• Ligero y optimizado para tu móvil y tablet.

Si te gustan los juegos de música, los juegos de piano, piano tiles y los juegos de guitarra, Piano Game 3 es para ti. ¡Sigue el ritmo, descubre grupos nuevos y conviértete en un maestro de la música!

Los grupos nuevos y el ranking mundial necesitan conexión a internet.""")

# Brasil: "jogo de piano", "sem internet", "celular", "mandar bem"
N["pt-BR"] = dict(
subtitle="Piano tiles e bandas de rock",
keywords="musica,guitarra,ritmo,teclas,sem internet,offline,musicas,notas,tocar,melodia,magic,danca,classica",
promo="Bandas novas toda hora! Toque os álbuns na guitarra elétrica, suba no ranking mundial e siga o ritmo no piano tiles.",
description="""Piano Game 3 é um jogo de música neon: toque as teclas do piano no ritmo, toque melodias clássicas nota por nota e mande ver na guitarra elétrica com bandas de verdade. Fácil de jogar, difícil de dominar: siga o ritmo, acerte cada nota na hora certa e sinta a música nos dedos!

🎹 RITMO
As notas vêm na sua direção por uma pista neon. Toque no ritmo, segure as notas longas e faça combos enormes. Um jogo de piano tiles gostoso de jogar em cada toque.

🎼 PIANO
Ama piano? Toque lindas melodias clássicas em que cada nota que você toca é uma nota da música. Só o piano toca: você e a música.

🎸 BANDAS
Pegue a guitarra elétrica! Toque álbuns inteiros de bandas independentes de verdade num braço de guitarra, aperte os botões coloridos no ritmo e sinta a galera. Errou uma nota? A música engasga, então não perca o ritmo!
• Bandas e álbuns novos chegando toda hora.
• Ouça cada álbum completo no player de música.
• Tem banda? Mande suas músicas e seja tocado por jogadores do mundo todo.

🎵 COMO JOGAR
• Toque as notas quando chegarem na linha.
• Segure as notas longas até o fim.
• Não perca o ritmo e mantenha o combo.
• Acerte Perfeito para fazer mais pontos e ganhar estrelas.

🔥 FEBRE E PODER
Encadeie toques perfeitos para ativar o modo Febre e multiplicar seus pontos. Encha a barra de energia e aperte PODER para deixar cada nota mais fácil.

🌍 MUNDOS E NÍVEIS
Viaje por mundos musicais, ganhe estrelas, junte moedas e desbloqueie músicas novas. Cada música tem nível Fácil, Normal e Difícil: para iniciantes e para quem já manda bem.

🏆 RANKING MUNDIAL
Cada música tem seu próprio ranking mundial. Dispute com jogadores de todos os países, veja sua posição com bandeiras e desafie seus amigos a bater sua pontuação.
• Desafio diário com prêmios.
• Placares e conquistas.

✨ POR QUE VOCÊ VAI AMAR
• Jogabilidade fluida e responsiva.
• Gráficos neon e luzes de show.
• Piano relaxante para descansar, rock rápido quando você quer desafio.
• Muitas músicas funcionam offline: jogue sem internet e sem wi-fi.
• Leve e otimizado para seu celular e tablet.

Se você curte jogos de música, jogo de piano, piano tiles e jogos de guitarra, Piano Game 3 é para você. Siga o ritmo, descubra bandas novas e vire um mestre da música!

Bandas novas e o ranking mundial precisam de conexão com a internet.""")

# Portugal: "telemóvel", "ecrã", "jogar", "guitarra"
N["pt-PT"] = dict(
subtitle="Piano tiles e bandas de rock",
keywords="musica,guitarra,ritmo,teclas,sem internet,offline,musicas,notas,tocar,melodia,magic,danca,classica",
promo="Bandas novas a toda a hora! Toca os álbuns na guitarra elétrica, sobe no ranking mundial e segue o ritmo no piano tiles.",
description="""Piano Game 3 é um jogo de música néon: toca as teclas do piano ao ritmo, toca melodias clássicas nota a nota e arrasa na guitarra elétrica com bandas reais. Fácil de jogar, difícil de dominar: segue o ritmo, acerta cada nota no momento certo e sente a música nos dedos!

🎹 RITMO
As notas vêm na tua direção por uma pista néon. Toca ao ritmo, mantém as notas longas e faz combos enormes. Um jogo de piano tiles que se sente muito bem em cada toque.

🎼 PIANO
Adoras piano? Toca lindas melodias clássicas em que cada nota que tocas é uma nota da música. Só se ouve o piano: tu e a música.

🎸 BANDAS
Pega na guitarra elétrica! Toca álbuns inteiros de bandas emergentes reais num braço de guitarra, carrega nos botões coloridos ao ritmo e sente o público. Se falhares uma nota, a música encrava, por isso não percas o ritmo!
• Bandas e álbuns novos a chegar constantemente.
• Ouve cada álbum completo no leitor de música.
• Tens uma banda? Envia-nos as tuas músicas e sê tocado por jogadores de todo o mundo.

🎵 COMO JOGAR
• Toca nas notas quando chegarem à linha.
• Mantém as notas longas até ao fim.
• Não percas o ritmo e mantém o combo.
• Consegue Perfeitos para fazer mais pontos e ganhar estrelas.

🔥 FEBRE E PODER
Encadeia toques perfeitos para ativar o modo Febre e multiplicar a tua pontuação. Enche a barra de energia e carrega em PODER para cada nota ficar mais fácil.

🌍 MUNDOS E NÍVEIS
Viaja por mundos musicais, ganha estrelas, junta moedas e desbloqueia músicas novas. Cada música tem nível Fácil, Normal e Difícil: para principiantes e para especialistas.

🏆 RANKING MUNDIAL
Cada música tem o seu próprio ranking mundial. Compete com jogadores de todos os países, vê a tua posição com bandeiras e desafia os teus amigos a bater a tua pontuação.
• Desafio diário com prémios.
• Classificações e conquistas.

✨ PORQUE VAIS ADORAR
• Jogabilidade fluida e com resposta imediata.
• Gráficos néon e luzes de concerto.
• Piano relaxante para descontrair, rock rápido quando queres um desafio.
• Muitas músicas funcionam offline: joga sem internet e sem wi-fi.
• Leve e otimizado para o teu telemóvel e tablet.

Se gostas de jogos de música, jogos de piano, piano tiles e jogos de guitarra, o Piano Game 3 é para ti. Segue o ritmo, descobre bandas novas e torna-te um mestre da música!

As bandas novas e o ranking mundial precisam de ligação à internet.""")

N["ru"] = dict(
subtitle="Плитки пианино и рок-гитара",
keywords="ритм,музыка,мелодия,ноты,оффлайн,без интернета,песни,бит,синтезатор,танцы,группы,инди,клавиши",
promo="Новые группы появляются постоянно! Играй их альбомы на электрогитаре, поднимайся в мировом рейтинге и лови ритм в плитках пианино.",
description="""Piano Game 3 — неоновая музыкальная игра: нажимай плитки пианино в ритм, играй классические мелодии нота за нотой и зажигай на электрогитаре вместе с настоящими молодыми группами. Играть легко, стать мастером сложно: лови ритм, попадай в каждую ноту и чувствуй музыку кончиками пальцев!

🎹 РИТМ
Ноты летят к тебе по неоновой дороге. Нажимай в такт, удерживай длинные ноты и собирай огромные комбо. Ритм-игра с плитками пианино, где приятно каждое касание.

🎼 ПИАНИНО
Любишь пианино? Играй красивые классические мелодии, где каждая нажатая плитка — это нота песни. Звучит только пианино: только ты и музыка.

🎸 ГРУППЫ
Бери электрогитару! Играй целые альбомы настоящих независимых групп на грифе гитары, нажимай цветные кнопки в ритм и чувствуй толпу. Промахнулся — песня запинается, так что держи ритм!
• Новые группы и альбомы добавляются постоянно.
• Слушай каждый альбом целиком во встроенном плеере.
• У тебя есть группа? Присылай свои песни, и их сыграют игроки со всего мира.

🎵 КАК ИГРАТЬ
• Нажимай на ноты, когда они доходят до линии.
• Удерживай длинные ноты до конца.
• Не сбивайся с ритма и береги комбо.
• Попадай на «Идеально», чтобы набрать больше очков и звёзд.

🔥 ЛИХОРАДКА И СИЛА
Делай идеальные нажатия подряд, чтобы включить режим Лихорадки и умножить очки. Заполни шкалу энергии и нажми СИЛА — так попадать по нотам станет проще.

🌍 МИРЫ И УРОВНИ
Путешествуй по музыкальным мирам, получай звёзды, собирай монеты и открывай новые песни. У каждой песни есть лёгкий, нормальный и сложный уровень — для новичков и профи.

🏆 МИРОВОЙ РЕЙТИНГ
У каждой песни свой мировой рейтинг. Соревнуйся с игроками из всех стран, смотри своё место с флагами и бросай вызов друзьям.
• Ежедневное задание с наградами.
• Таблицы рекордов и достижения.

✨ ПОЧЕМУ ТЕБЕ ПОНРАВИТСЯ
• Плавный и отзывчивый игровой процесс.
• Яркая неоновая графика и концертный свет.
• Спокойное пианино, чтобы расслабиться, и быстрый рок для настоящего испытания.
• Многие песни работают оффлайн: играй без интернета и без Wi-Fi.
• Лёгкая и оптимизированная игра для телефона и планшета.

Если ты любишь музыкальные игры, игры на пианино, плитки пианино и игры на гитаре, Piano Game 3 — для тебя. Лови ритм, открывай новые группы и стань мастером музыки!

Для новых групп и мирового рейтинга нужно подключение к интернету.""")

N["tr"] = dict(
subtitle="Piyano karoları ve rock gitar",
keywords="ritim,şarkı,internetsiz,çevrimdışı,nota,melodi,beat,dokun,grup,klasik,tuş,dans,elektro,piyano",
promo="Sürekli yeni gruplar geliyor! Albümlerini elektro gitarla çal, dünya sıralamasında yüksel ve piyano karolarıyla ritmi yakala.",
description="""Piano Game 3, neon ışıklı bir müzik oyunu: piyano karolarına ritimle dokun, klasik melodileri nota nota çal ve gerçek yeni gruplarla elektro gitarda coş. Oynaması kolay, ustalaşması zor: ritmi takip et, her notayı zamanında vur ve müziği parmaklarında hisset!

🎹 RİTİM
Notalar neon bir yolda sana doğru geliyor. Ritimle dokun, uzun notaları basılı tut ve dev kombolar yap. Her dokunuşta harika hissettiren bir piyano karoları ritim oyunu.

🎼 PİYANO
Piyanoyu sever misin? Dokunduğun her notanın şarkının bir notası olduğu güzel klasik melodiler çal. Sadece piyano çalar: sen ve müzik.

🎸 GRUPLAR
Elektro gitarı kap! Gerçek bağımsız grupların albümlerini gitar klavyesinde baştan sona çal, renkli düğmelere ritimle bas ve kalabalığı hisset. Bir notayı kaçırırsan şarkı takılır, ritmi kaybetme!
• Sürekli yeni gruplar ve albümler ekleniyor.
• Her albümü müzik çalarda baştan sona dinle.
• Grubun mu var? Şarkılarını gönder, dünyanın dört bir yanındaki oyuncular çalsın.

🎵 NASIL OYNANIR
• Notalar çizgiye geldiğinde dokun.
• Uzun notaları sonuna kadar basılı tut.
• Ritmi kaçırma ve kombonu koru.
• Daha çok puan ve yıldız için Mükemmel vuruşlar yap.

🔥 ATEŞ VE GÜÇ
Arka arkaya mükemmel dokunuşlarla Ateş modunu başlat ve puanını katla. Enerji çubuğunu doldur, GÜÇ'e bas ve her notayı vurmak kolaylaşsın.

🌍 DÜNYALAR VE SEVİYELER
Müzik dünyalarında gez, yıldız kazan, altın topla ve yeni şarkıların kilidini aç. Her şarkının Kolay, Normal ve Zor seviyesi var: yeni başlayanlar ve ustalar için.

🏆 DÜNYA SIRALAMASI
Her şarkının kendi dünya sıralaması var. Tüm ülkelerden oyuncularla yarış, bayraklarla yerini gör ve arkadaşlarına meydan oku.
• Ödüllü günlük görev.
• Liderlik tabloları ve başarımlar.

✨ NEDEN SEVECEKSİN
• Akıcı ve hızlı tepki veren oynanış.
• Neon grafikler ve konser ışıkları.
• Rahatlamak için sakin piyano, meydan okuma için hızlı rock.
• Birçok şarkı internetsiz çalışır: Wi-Fi olmadan oyna.
• Telefon ve tablet için hafif ve optimize.

Müzik oyunlarını, piyano oyunlarını, piyano karolarını ve gitar oyunlarını seviyorsan Piano Game 3 tam sana göre. Ritmi yakala, yeni gruplar keşfet ve müziğin ustası ol!

Yeni gruplar ve dünya sıralaması için internet bağlantısı gerekir.""")

N["fr-FR"] = dict(
subtitle="Piano tiles et guitare rock",
keywords="rythme,touches,chansons,hors ligne,notes,mélodie,beat,taper,danse,magic,clavier,groupe,classique",
promo="De nouveaux groupes arrivent sans cesse ! Joue leurs albums à la guitare électrique, grimpe au classement mondial et suis le rythme en piano tiles.",
description="""Piano Game 3 est un jeu de musique néon : tape les touches de piano en rythme, joue des mélodies classiques note par note et enflamme la guitare électrique avec de vrais groupes émergents. Facile à prendre en main, difficile à maîtriser : suis le rythme, touche chaque note au bon moment et ressens la musique au bout des doigts !

🎹 RYTHME
Les notes foncent vers toi sur une route néon. Tape en rythme, maintiens les notes longues et enchaîne d'énormes combos. Un jeu de piano tiles super agréable à chaque toucher.

🎼 PIANO
Tu adores le piano ? Joue de magnifiques mélodies classiques où chaque note que tu touches est une note du morceau. Seul le piano résonne : toi et la musique.

🎸 GROUPES
Prends la guitare électrique ! Joue des albums entiers de vrais groupes indépendants sur un manche de guitare, appuie sur les boutons de couleur en rythme et ressens la foule. Une note ratée et le morceau déraille, alors garde le rythme !
• De nouveaux groupes et albums arrivent sans arrêt.
• Écoute chaque album en entier dans le lecteur de musique.
• Tu as un groupe ? Envoie-nous tes morceaux et fais-toi jouer par des joueurs du monde entier.

🎵 COMMENT JOUER
• Touche les notes quand elles arrivent sur la ligne.
• Maintiens les notes longues jusqu'au bout.
• Ne rate aucun temps et garde ton combo.
• Réussis des Parfait pour marquer plus de points et gagner des étoiles.

🔥 FIÈVRE ET POUVOIR
Enchaîne les touches parfaites pour lancer le mode Fièvre et multiplier ton score. Remplis la barre d'énergie et appuie sur POUVOIR pour rendre chaque note plus facile.

🌍 MONDES ET NIVEAUX
Voyage à travers des mondes musicaux, gagne des étoiles, ramasse des pièces et débloque de nouveaux morceaux. Chaque morceau a un niveau Facile, Normal et Difficile : pour les débutants comme pour les pros.

🏆 CLASSEMENT MONDIAL
Chaque morceau a son propre classement mondial. Affronte des joueurs de tous les pays, vois ta place avec les drapeaux et défie tes amis de battre ton score.
• Défi du jour avec récompenses.
• Classements et succès.

✨ POURQUOI TU VAS ADORER
• Un gameplay fluide et réactif.
• Des graphismes néon et des lumières de concert.
• Du piano relaxant pour décompresser, du rock rapide pour les défis.
• De nombreux morceaux fonctionnent hors ligne : joue sans internet ni Wi-Fi.
• Léger et optimisé pour ton téléphone et ta tablette.

Si tu aimes les jeux de musique, les jeux de piano, les piano tiles et les jeux de guitare, Piano Game 3 est fait pour toi. Suis le rythme, découvre de nouveaux groupes et deviens un maître de la musique !

Les nouveaux groupes et le classement mondial nécessitent une connexion internet.""")

N["de-DE"] = dict(
subtitle="Piano Tiles & Rock-Gitarre",
keywords="rhythmus,musik,lieder,offline,noten,melodie,beat,tippen,tanzen,keyboard,band,musikspiel,klassik",
promo="Ständig neue Bands! Spiel ihre Alben auf der E-Gitarre, klettere in der Weltrangliste nach oben und triff den Takt bei Piano Tiles.",
description="""Piano Game 3 ist ein Neon-Musikspiel: Tippe Piano Tiles im Takt, spiele klassische Melodien Note für Note und rocke auf der E-Gitarre mit echten Newcomer-Bands. Leicht zu lernen, schwer zu meistern: Folge dem Rhythmus, triff jede Note genau und spüre die Musik in deinen Fingern!

🎹 RHYTHMUS
Die Noten fliegen auf einer Neonstraße auf dich zu. Tippe im Takt, halte lange Noten und baue riesige Combos auf. Ein Piano-Tiles-Rhythmusspiel, das sich bei jedem Tippen großartig anfühlt.

🎼 KLAVIER
Du liebst Klavier? Spiele wunderschöne klassische Melodien, bei denen jede Note, die du tippst, eine Note des Stücks ist. Nur das Klavier erklingt: du und die Musik.

🎸 BANDS
Schnapp dir die E-Gitarre! Spiele ganze Alben echter Indie-Bands auf einem Gitarrengriffbrett, drücke die farbigen Tasten im Takt und spüre das Publikum. Verpasst du eine Note, stockt der Song – also bleib im Rhythmus!
• Ständig kommen neue Bands und Alben dazu.
• Hör jedes Album komplett im eingebauten Musikplayer.
• Du hast eine Band? Schick uns deine Songs und lass sie von Spielern auf der ganzen Welt spielen.

🎵 SO WIRD GESPIELT
• Tippe die Noten, wenn sie die Linie erreichen.
• Halte lange Noten bis zum Ende.
• Verpasse keinen Beat und halte deine Combo.
• Hol dir Perfekt-Treffer für mehr Punkte und Sterne.

🔥 FIEBER UND POWER
Reihe perfekte Treffer aneinander, um den Fieber-Modus zu starten und deine Punkte zu vervielfachen. Füll die Energieleiste und drück POWER, damit jede Note leichter zu treffen ist.

🌍 WELTEN UND LEVEL
Reise durch Musikwelten, sammle Sterne und Münzen und schalte neue Songs frei. Jeder Song hat die Stufen Leicht, Normal und Schwer – für Anfänger und Profis.

🏆 WELTRANGLISTE
Jeder Song hat seine eigene Weltrangliste. Tritt gegen Spieler aus allen Ländern an, sieh deinen Platz mit Flaggen und fordere deine Freunde heraus.
• Tägliche Herausforderung mit Belohnungen.
• Bestenlisten und Erfolge.

✨ DARUM WIRST DU ES LIEBEN
• Flüssiges, reaktionsschnelles Gameplay.
• Neon-Grafik und Konzertlichter.
• Entspanntes Klavier zum Abschalten, schneller Rock für die Herausforderung.
• Viele Songs funktionieren offline: spiel ohne Internet und ohne WLAN.
• Leicht und optimiert für Handy und Tablet.

Wenn du Musikspiele, Klavierspiele, Piano Tiles und Gitarrenspiele magst, ist Piano Game 3 genau das Richtige für dich. Triff den Takt, entdecke neue Bands und werde zum Musikmeister!

Neue Bands und die Weltrangliste benötigen eine Internetverbindung.""")

N["it"] = dict(
subtitle="Piano tiles e chitarra rock",
keywords="ritmo,tasti,canzoni,offline,note,melodia,beat,toccare,ballo,tastiera,band,classica,senza internet",
promo="Nuove band in arrivo di continuo! Suona i loro album con la chitarra elettrica, scala la classifica mondiale e segui il ritmo con piano tiles.",
description="""Piano Game 3 è un gioco musicale al neon: tocca i tasti del pianoforte a ritmo, suona melodie classiche nota per nota e scatenati con la chitarra elettrica insieme a vere band emergenti. Facile da giocare, difficile da padroneggiare: segui il ritmo, colpisci ogni nota al momento giusto e senti la musica sotto le dita!

🎹 RITMO
Le note arrivano verso di te su una strada al neon. Tocca a tempo, tieni premute le note lunghe e crea combo enormi. Un gioco piano tiles che dà soddisfazione a ogni tocco.

🎼 PIANOFORTE
Ami il pianoforte? Suona splendide melodie classiche in cui ogni nota che tocchi è una nota del brano. Suona solo il piano: tu e la musica.

🎸 BAND
Imbraccia la chitarra elettrica! Suona album interi di vere band indipendenti su un manico di chitarra, premi i pulsanti colorati a ritmo e senti il pubblico. Se sbagli una nota il brano si inceppa, quindi non perdere il ritmo!
• Nuove band e nuovi album aggiunti di continuo.
• Ascolta ogni album completo nel lettore musicale.
• Hai una band? Inviaci i tuoi brani e fatti suonare da giocatori di tutto il mondo.

🎵 COME SI GIOCA
• Tocca le note quando arrivano alla linea.
• Tieni premute le note lunghe fino alla fine.
• Non perdere il tempo e mantieni la combo.
• Ottieni colpi Perfetti per fare più punti e guadagnare stelle.

🔥 FEBBRE E POTERE
Concatena tocchi perfetti per attivare la modalità Febbre e moltiplicare il punteggio. Riempi la barra dell'energia e premi POTERE per rendere ogni nota più facile.

🌍 MONDI E LIVELLI
Viaggia tra mondi musicali, guadagna stelle, raccogli monete e sblocca nuovi brani. Ogni brano ha i livelli Facile, Normale e Difficile: per principianti ed esperti.

🏆 CLASSIFICA MONDIALE
Ogni brano ha la sua classifica mondiale. Sfida giocatori di tutti i paesi, guarda la tua posizione con le bandiere e sfida i tuoi amici a battere il tuo punteggio.
• Sfida giornaliera con premi.
• Classifiche e obiettivi.

✨ PERCHÉ TI PIACERÀ
• Gameplay fluido e reattivo.
• Grafica al neon e luci da concerto.
• Piano rilassante per staccare, rock veloce quando vuoi una sfida.
• Molti brani funzionano offline: gioca senza internet e senza Wi-Fi.
• Leggero e ottimizzato per telefono e tablet.

Se ami i giochi musicali, i giochi di pianoforte, i piano tiles e i giochi di chitarra, Piano Game 3 fa per te. Segui il ritmo, scopri nuove band e diventa un maestro della musica!

Le nuove band e la classifica mondiale richiedono una connessione a internet.""")

N["ar-SA"] = dict(
subtitle="بلاط البيانو وفرق الروك",
keywords="إيقاع,موسيقى,أغاني,بدون انترنت,نغمات,لحن,عزف,ضربات,رقص,جيتار,فرقة,كلاسيك,مفاتيح",
promo="فرق جديدة باستمرار! اعزف ألبوماتها على الجيتار الكهربائي، وتقدّم في الترتيب العالمي، واتبع الإيقاع مع بلاط البيانو.",
description="""Piano Game 3 لعبة موسيقى بأضواء النيون: اضغط على بلاط البيانو مع الإيقاع، واعزف الألحان الكلاسيكية نغمة بنغمة، وأشعل الحماس على الجيتار الكهربائي مع فرق صاعدة حقيقية. سهلة اللعب وصعبة الإتقان: اتبع الإيقاع، وأصب كل نغمة في وقتها، واشعر بالموسيقى بين أصابعك!

🎹 الإيقاع
تأتي النغمات نحوك على طريق من النيون. اضغط مع الإيقاع، واستمر بالضغط على النغمات الطويلة، واصنع سلاسل ضخمة. لعبة إيقاع ببلاط البيانو ممتعة مع كل لمسة.

🎼 البيانو
تحب البيانو؟ اعزف ألحانًا كلاسيكية جميلة حيث كل نغمة تضغطها هي نغمة من اللحن. لا يُسمع سوى البيانو: أنت والموسيقى فقط.

🎸 الفرق
أمسك الجيتار الكهربائي! اعزف ألبومات كاملة لفرق مستقلة حقيقية على زند الجيتار، واضغط الأزرار الملونة مع الإيقاع واشعر بالجمهور. إذا أخطأت نغمة يتعثر اللحن، فلا تفقد الإيقاع!
• فرق وألبومات جديدة تُضاف باستمرار.
• استمع إلى كل ألبوم كاملًا في مشغل الموسيقى.
• لديك فرقة؟ أرسل لنا أغانيك ليعزفها لاعبون من كل أنحاء العالم.

🎵 طريقة اللعب
• اضغط على النغمات عندما تصل إلى الخط.
• استمر بالضغط على النغمات الطويلة حتى النهاية.
• لا تفوّت أي إيقاع وحافظ على السلسلة.
• احصل على ضربات مثالية لتجمع نقاطًا ونجومًا أكثر.

🔥 الحماس والقوة
اضغط ضربات مثالية متتالية لتشغيل وضع الحماس ومضاعفة نقاطك. املأ شريط الطاقة واضغط القوة لتصبح كل نغمة أسهل.

🌍 العوالم والمستويات
تنقّل بين عوالم موسيقية، واربح النجوم، واجمع العملات، وافتح أغاني جديدة. لكل أغنية مستوى سهل وعادي وصعب: للمبتدئين والمحترفين.

🏆 الترتيب العالمي
لكل أغنية ترتيبها العالمي الخاص. نافس لاعبين من كل الدول، وشاهد مركزك مع الأعلام، وتحدَّ أصدقاءك ليتفوقوا على نتيجتك.
• تحدٍ يومي بجوائز.
• لوحات صدارة وإنجازات.

✨ لماذا ستحبها
• لعب سلس وسريع الاستجابة.
• رسومات نيون وأضواء حفلات.
• بيانو هادئ للاسترخاء وروك سريع للتحدي.
• كثير من الأغاني تعمل بدون انترنت وبدون واي فاي.
• خفيفة ومحسّنة للهاتف والتابلت.

إذا كنت تحب ألعاب الموسيقى وألعاب البيانو وبلاط البيانو وألعاب الجيتار، فـ Piano Game 3 لك. اتبع الإيقاع، واكتشف فرقًا جديدة، وكن أستاذًا في الموسيقى!

الفرق الجديدة والترتيب العالمي تحتاج إلى اتصال بالإنترنت.""")

N["id"] = dict(
subtitle="Piano tiles & gitar band rock",
keywords="irama,ritme,lagu,offline,tanpa internet,nada,melodi,beat,ketuk,tuts,keyboard,klasik,main",
promo="Band baru terus berdatangan! Mainkan album mereka dengan gitar listrik, naik di peringkat dunia, dan ikuti iramanya di piano tiles.",
description="""Piano Game 3 adalah game musik neon: ketuk tuts piano mengikuti irama, mainkan melodi klasik nada demi nada, dan beraksi dengan gitar listrik bersama band pendatang baru sungguhan. Mudah dimainkan, sulit dikuasai: ikuti iramanya, kena setiap nada tepat waktu, dan rasakan musik di ujung jarimu!

🎹 RITME
Nada-nada melaju ke arahmu di jalan neon. Ketuk sesuai ketukan, tahan nada panjang, dan buat combo besar. Game piano tiles yang terasa seru di setiap sentuhan.

🎼 PIANO
Suka piano? Mainkan melodi klasik yang indah, di mana setiap nada yang kamu ketuk adalah nada lagunya. Hanya piano yang berbunyi: kamu dan musik.

🎸 BAND
Ambil gitar listrik! Mainkan album lengkap dari band indie sungguhan di fretboard gitar, tekan tombol warna sesuai irama, dan rasakan penontonnya. Salah satu nada, lagunya tersendat, jadi jaga iramamu!
• Band dan album baru terus ditambahkan.
• Dengarkan setiap album lengkap di pemutar musik.
• Punya band? Kirim lagumu dan biarkan pemain dari seluruh dunia memainkannya.

🎵 CARA BERMAIN
• Ketuk nada saat sampai di garis.
• Tahan nada panjang sampai habis.
• Jangan lewatkan ketukan dan jaga combo-mu.
• Dapatkan Perfect untuk skor lebih tinggi dan bintang.

🔥 DEMAM DAN POWER
Rangkai ketukan sempurna untuk menyalakan mode Demam dan melipatgandakan skor. Isi bar energi dan tekan POWER agar setiap nada lebih mudah.

🌍 DUNIA DAN LEVEL
Jelajahi dunia musik, raih bintang, kumpulkan koin, dan buka lagu baru. Setiap lagu punya level Mudah, Normal, dan Sulit: untuk pemula dan jagoan.

🏆 PERINGKAT DUNIA
Setiap lagu punya peringkat dunianya sendiri. Bertanding dengan pemain dari semua negara, lihat posisimu dengan bendera, dan tantang temanmu.
• Tantangan harian berhadiah.
• Papan skor dan pencapaian.

✨ KENAPA KAMU AKAN SUKA
• Gameplay mulus dan responsif.
• Grafis neon dan lampu konser.
• Piano santai untuk rileks, rock cepat saat ingin tantangan.
• Banyak lagu bisa dimainkan offline: main tanpa internet dan tanpa Wi-Fi.
• Ringan dan dioptimalkan untuk HP dan tablet.

Kalau kamu suka game musik, game piano, piano tiles, dan game gitar, Piano Game 3 cocok untukmu. Ikuti iramanya, temukan band baru, dan jadilah master musik!

Band baru dan peringkat dunia memerlukan koneksi internet.""")

N["ko"] = dict(
subtitle="피아노 타일 & 기타 밴드 리듬",
keywords="음악,노래,오프라인,인터넷없이,음표,멜로디,비트,터치,건반,락,클래식,인디,일렉기타",
promo="새로운 밴드가 계속 추가돼요! 일렉기타로 앨범을 연주하고, 세계 랭킹에 도전하고, 피아노 타일로 리듬을 타세요.",
description="""Piano Game 3는 네온 음악 게임이에요. 리듬에 맞춰 피아노 타일을 터치하고, 클래식 멜로디를 한 음 한 음 연주하고, 실제 신인 밴드와 함께 일렉기타로 신나게 연주하세요. 시작은 쉽지만 마스터는 어려워요. 리듬을 따라 모든 음을 정확히 맞추고 손끝으로 음악을 느껴 보세요!

🎹 리듬
네온 길을 따라 음표가 날아와요. 박자에 맞춰 터치하고, 긴 음은 꾹 누르고, 엄청난 콤보를 만드세요. 터치할 때마다 손맛이 살아 있는 피아노 타일 리듬 게임이에요.

🎼 피아노
피아노를 좋아하나요? 터치하는 모든 음이 곡의 음이 되는 아름다운 클래식 멜로디를 연주하세요. 오직 피아노 소리만, 나와 음악뿐이에요.

🎸 밴드
일렉기타를 잡으세요! 실제 인디 밴드의 앨범 전체를 기타 지판 위에서 연주하고, 색깔 버튼을 박자에 맞춰 누르며 관객의 환호를 느껴 보세요. 음을 놓치면 곡이 멈칫하니 리듬을 놓치지 마세요!
• 새로운 밴드와 앨범이 계속 추가돼요.
• 음악 플레이어로 앨범 전체를 들을 수 있어요.
• 밴드를 하고 있나요? 곡을 보내면 전 세계 플레이어가 연주해요.

🎵 플레이 방법
• 음표가 선에 닿으면 터치하세요.
• 긴 음은 끝까지 누르세요.
• 박자를 놓치지 말고 콤보를 이어가세요.
• 퍼펙트를 맞춰 더 많은 점수와 별을 얻으세요.

🔥 피버와 파워
퍼펙트를 연속으로 맞춰 피버 모드를 켜고 점수를 몇 배로 올리세요. 에너지 바를 채우고 파워를 누르면 모든 음을 맞추기 쉬워져요.

🌍 월드와 레벨
음악 월드를 여행하며 별을 얻고 코인을 모아 새로운 곡을 열어 보세요. 모든 곡에 쉬움, 보통, 어려움 단계가 있어 초보자도 고수도 즐길 수 있어요.

🏆 세계 랭킹
곡마다 세계 랭킹이 있어요. 모든 나라의 플레이어와 겨루고, 국기와 함께 내 순위를 확인하고, 친구에게 도전하세요.
• 보상이 있는 일일 도전.
• 리더보드와 업적.

✨ 이런 점이 좋아요
• 부드럽고 반응이 빠른 플레이.
• 네온 그래픽과 콘서트 조명.
• 쉬고 싶을 땐 잔잔한 피아노, 도전하고 싶을 땐 빠른 락.
• 많은 곡을 오프라인으로 플레이: 인터넷, 와이파이 없이도 OK.
• 휴대폰과 태블릿에 맞게 가볍고 최적화됐어요.

음악 게임, 피아노 게임, 피아노 타일, 기타 게임을 좋아한다면 Piano Game 3가 딱이에요. 리듬을 타고, 새로운 밴드를 발견하고, 음악 마스터가 되어 보세요!

새로운 밴드와 세계 랭킹은 인터넷 연결이 필요해요.""")

LIM = {"subtitle": 30, "keywords": 100, "promo": 170, "description": 4000}
mal = []
for loc, v in N.items():
    for k, lim in LIM.items():
        if len(v[k]) > lim: mal.append(f"{loc} {k} {len(v[k])}>{lim}")
    if loc not in T["loc"]: mal.append(f"{loc} no existe en listing.json")
if mal: print("\n".join(mal)); raise SystemExit(1)
for loc, v in N.items(): T["loc"][loc].update(v)
json.dump(T, open(F, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for loc, v in N.items(): print(loc, len(T["loc"][loc]["name"]), len(v["subtitle"]), len(v["keywords"]), len(v["promo"]), len(v["description"]))
