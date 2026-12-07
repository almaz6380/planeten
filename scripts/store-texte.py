"""Store-Texte beider Stores in allen 13 Sprachen.

Aufruf:  python3 scripts/store-texte.py   → store-assets/texte/<code>.json

Hier liegt die Wahrheit, nicht in den Konsolen. Wer in der Play Console oder in
App Store Connect einen Text von Hand aendert, zieht ihn hier nach.
Die Laengen prueft src/lib/store.test.ts (Play: Titel 30, Kurztext 80,
Volltext 4000; App Store: Name 30, Untertitel 30, Stichworte 100,
Werbetext 170, Beschreibung 4000).

⚠ Apple 4.3(a) (LoonPop wurde 30.10.2026 deswegen abgelehnt, „ähnliches
Konzept“): Zuerst steht, was es so nur hier gibt: das drehende Sonnensystem,
in das man vom Rand aus wirft, und das Planeten-Album. „Gleiche verschmelzen“
allein klingt wie hundert andere Spiele. Das Glas heisst nur „Klassisch“ und
kommt zuletzt.
⚠ Nie den Namen des Frucht-Spiels nennen, das als Anstoss diente.
"""
import json
from pathlib import Path

T = {}

T['de'] = dict(
 titel='Planeten-Fusion: Sonnensystem',
 kurz='Wirf Planeten in ein drehendes Sonnensystem – gleiche verschmelzen zur Sonne!',
 untertitel='Wirf, verschmelze, entdecke',
 stichworte='planeten,weltraum,sonne,verschmelzen,physik,puzzle,casual,offline,mond,erde,jupiter,saturn,sterne',
 werbung='Ein Sonnensystem, das sich dreht: Wirf Planeten vom Rand zur Sonne, lass gleiche verschmelzen und sammle alle zwölf Himmelskörper im Album.',
 text=[
  'In der Mitte leuchtet die Sonne, rundherum dreht sich langsam dein Sonnensystem – und du wirfst die Planeten hinein.',
  'Tippe auf den Rand: Von dort fliegt der Planet zur Sonne und bleibt an ihr oder an anderen Planeten liegen. Treffen sich zwei gleiche, verschmelzen sie zum nächstgrößeren: aus Sternenstaub wird ein Komet, aus dem Kometen ein Asteroid, dann Mond, Merkur, Mars, Venus, Erde, Neptun, Saturn und Jupiter. Und zwei Jupiter? Die werden zu einer Sonne – mit Lichtblitz, Druckwelle und Bonuspunkten. Weil sich das ganze System dreht, kommen Planeten zueinander, die du nie direkt erreicht hättest. Aber pass auf: Bleibt ein Planet zu lange außerhalb des Rings, ist das System voll.',
  'PLANETEN-ALBUM\nJeder neue Himmelskörper landet in deinem Album, mit Bild und einer kurzen, spannenden Tatsache: Warum ist der Mars rot? Wie viele Erden passen in den Jupiter? Wer findet alle zwölf?',
  'ZWEI SPIELARTEN\n• Sonnensystem: rundherum stapeln, mit Schwerkraft zur Mitte und langsamer Drehung\n• Klassisch: Planeten fallen von oben in ein Glas',
  'AUSSERDEM\n• Freundliche Planeten mit Gesichtern – sie bekommen Angst, wenn es eng wird\n• Kurze Anleitung in der ersten Runde\n• Ein Rekord je Spielart\n• Ist alles voll, einmal Platz schaffen – mit einem freiwilligen Video\n• 13 Sprachen\n• Spielt offline, ohne Internetverbindung\n• Kein Konto nötig\n• Werbung lässt sich mit einem einmaligen Kauf entfernen\n• Ton und Vibration, beides abschaltbar',
 ])

T['en'] = dict(
 titel='Planet Fusion: Solar System',
 kurz='Throw planets into a spinning solar system – merge matching ones into a sun!',
 untertitel='Throw, merge, discover',
 stichworte='planets,space,sun,merge,physics,puzzle,casual,offline,moon,earth,jupiter,saturn,stars,galaxy',
 werbung='A solar system that spins: throw planets from the edge towards the sun, merge matching ones and collect all twelve celestial bodies in your album.',
 text=[
  'The sun shines in the middle, your solar system slowly turns around it – and you throw the planets in.',
  'Tap the edge: from there the planet flies towards the sun and settles against it or against other planets. When two of the same meet, they merge into the next bigger one: stardust becomes a comet, the comet an asteroid, then Moon, Mercury, Mars, Venus, Earth, Neptune, Saturn and Jupiter. And two Jupiters? They turn into a sun – with a flash of light, a shock wave and bonus points. Because the whole system turns, planets meet that you could never have reached directly. But watch out: if a planet stays outside the ring for too long, the system is full.',
  'PLANET ALBUM\nEvery new celestial body goes into your album, with a picture and a short, fascinating fact: Why is Mars red? How many Earths fit into Jupiter? Can you find all twelve?',
  'TWO GAME MODES\n• Solar System: stack all the way around, with gravity pulling to the centre and a slow spin\n• Classic: planets drop from the top into a jar',
  'ALSO\n• Friendly planets with faces – they get scared when it gets tight\n• Short tutorial in your first round\n• A high score for each mode\n• When everything is full, make room once – with an optional video\n• 13 languages\n• Plays offline, no internet connection needed\n• No account needed\n• Remove ads with a one-time purchase\n• Sound and haptics, both can be switched off',
 ])

# --- weitere Sprachen (gleiche Felder) ---

T['es'] = dict(
 titel='Fusión Planetaria',
 kurz='Lanza planetas a un sistema solar que gira: ¡une los iguales hasta crear un Sol!',
 untertitel='Lanza, fusiona, descubre',
 stichworte='planetas,espacio,sol,fusionar,física,puzzle,rompecabezas,casual,offline,luna,tierra,júpiter,saturno',
 werbung='Un sistema solar que gira: lanza planetas desde el borde hacia el Sol, fusiona los iguales y colecciona los doce cuerpos celestes en tu álbum.',
 text=[
  'En el centro brilla el Sol, a su alrededor gira lentamente tu sistema solar… y tú lanzas los planetas dentro.',
  'Toca el borde: desde allí el planeta vuela hacia el Sol y se queda junto a él o junto a otros planetas. Cuando se encuentran dos iguales, se fusionan en el siguiente más grande: el polvo estelar se convierte en cometa, el cometa en asteroide, y luego vienen Luna, Mercurio, Marte, Venus, Tierra, Neptuno, Saturno y Júpiter. ¿Y dos Júpiter? Se convierten en un Sol, con destello de luz, onda expansiva y puntos extra. Como todo el sistema gira, se juntan planetas a los que nunca habrías llegado directamente. Pero cuidado: si un planeta se queda demasiado tiempo fuera del anillo, el sistema está lleno.',
  'ÁLBUM DE PLANETAS\nCada nuevo cuerpo celeste entra en tu álbum, con imagen y un dato breve y fascinante: ¿por qué Marte es rojo? ¿Cuántas Tierras caben en Júpiter? ¿Encontrarás los doce?',
  'DOS MODOS DE JUEGO\n• Sistema Solar: apila alrededor, con gravedad hacia el centro y un giro lento\n• Clásico: los planetas caen desde arriba en un tarro',
  'ADEMÁS\n• Planetas simpáticos con caras: se asustan cuando falta espacio\n• Tutorial breve en tu primera partida\n• Un récord por cada modo\n• Si todo está lleno, haz sitio una vez con un vídeo opcional\n• 13 idiomas\n• Juega sin conexión, sin internet\n• No necesitas cuenta\n• Elimina los anuncios con una única compra\n• Sonido y vibración, ambos desactivables',
 ])

T['fr'] = dict(
 titel='Fusion Planètes',
 kurz='Lance des planètes dans un système solaire qui tourne, fusionne-les en Soleil !',
 untertitel='Lance, fusionne, découvre',
 stichworte='planètes,espace,soleil,fusion,physique,puzzle,casse-tête,hors ligne,lune,terre,jupiter,saturne',
 werbung='Un système solaire qui tourne : lance des planètes depuis le bord vers le Soleil, fusionne les identiques et collectionne les douze corps célestes dans ton album.',
 text=[
  'Au centre brille le Soleil, autour tourne lentement ton système solaire – et c’est toi qui y lances les planètes.',
  'Touche le bord : de là, la planète file vers le Soleil et s’arrête contre lui ou contre d’autres planètes. Quand deux identiques se rencontrent, elles fusionnent en la suivante, plus grande : la poussière d’étoiles devient comète, la comète un astéroïde, puis viennent Lune, Mercure, Mars, Vénus, Terre, Neptune, Saturne et Jupiter. Et deux Jupiter ? Ils deviennent un Soleil – avec éclair de lumière, onde de choc et points bonus. Comme tout le système tourne, des planètes se rencontrent alors que tu n’aurais jamais pu les atteindre directement. Mais attention : si une planète reste trop longtemps hors de l’anneau, le système est plein.',
  'ALBUM DES PLANÈTES\nChaque nouveau corps céleste rejoint ton album, avec une image et un fait court et fascinant : pourquoi Mars est-elle rouge ? Combien de Terres tiennent dans Jupiter ? Trouveras-tu les douze ?',
  'DEUX MODES DE JEU\n• Système solaire : empile tout autour, avec une gravité vers le centre et une rotation lente\n• Classique : les planètes tombent d’en haut dans un bocal',
  'ET AUSSI\n• Des planètes sympas avec des visages – elles ont peur quand ça se resserre\n• Petit tutoriel lors de ta première partie\n• Un record par mode\n• Quand tout est plein, fais de la place une fois – avec une vidéo facultative\n• 13 langues\n• Joue hors ligne, sans connexion Internet\n• Aucun compte requis\n• Supprime les pubs avec un achat unique\n• Son et vibrations, tous deux désactivables',
 ])

T['it'] = dict(
 titel='Fusione Planetaria',
 kurz='Lancia pianeti in un sistema solare che ruota: unisci gli uguali fino al Sole!',
 untertitel='Lancia, unisci, scopri',
 stichworte='pianeti,spazio,sole,unire,fisica,puzzle,rompicapo,casual,offline,luna,terra,giove,saturno,stelle',
 werbung='Un sistema solare che ruota: lancia pianeti dal bordo verso il Sole, unisci quelli uguali e colleziona tutti i dodici corpi celesti nel tuo album.',
 text=[
  'Al centro splende il Sole, intorno ruota lentamente il tuo sistema solare – e tu ci lanci dentro i pianeti.',
  'Tocca il bordo: da lì il pianeta vola verso il Sole e si ferma contro di lui o contro altri pianeti. Quando due uguali si incontrano, si fondono nel successivo più grande: la polvere di stelle diventa una cometa, la cometa un asteroide, poi Luna, Mercurio, Marte, Venere, Terra, Nettuno, Saturno e Giove. E due Giove? Diventano un Sole – con lampo di luce, onda d’urto e punti bonus. Poiché l’intero sistema ruota, si incontrano pianeti che non avresti mai potuto raggiungere direttamente. Ma attenzione: se un pianeta resta troppo a lungo fuori dall’anello, il sistema è pieno.',
  'ALBUM DEI PIANETI\nOgni nuovo corpo celeste finisce nel tuo album, con un’immagine e una curiosità breve e affascinante: perché Marte è rosso? Quante Terre entrano in Giove? Riuscirai a trovarli tutti e dodici?',
  'DUE MODALITÀ DI GIOCO\n• Sistema solare: impila tutto intorno, con la gravità verso il centro e una rotazione lenta\n• Classico: i pianeti cadono dall’alto in un barattolo',
  'INOLTRE\n• Pianeti simpatici con le facce – si spaventano quando lo spazio si stringe\n• Breve tutorial nella prima partita\n• Un record per ogni modalità\n• Quando è tutto pieno, fai spazio una volta – con un video facoltativo\n• 13 lingue\n• Si gioca offline, senza connessione internet\n• Nessun account necessario\n• Rimuovi la pubblicità con un unico acquisto\n• Suoni e vibrazione, entrambi disattivabili',
 ])

T['pt'] = dict(
 titel='Fusão Planetária',
 kurz='Lance planetas em um sistema solar que gira e junte os iguais até formar um Sol!',
 untertitel='Lance, junte, descubra',
 stichworte='planetas,espaço,sol,juntar,fusão,física,quebra-cabeça,casual,offline,lua,terra,júpiter,saturno',
 werbung='Um sistema solar que gira: lance planetas da borda em direção ao Sol, junte os iguais e colecione todos os doze corpos celestes no seu álbum.',
 text=[
  'No centro brilha o Sol, ao redor dele o seu sistema solar gira devagar – e você lança os planetas lá dentro.',
  'Toque na borda: de lá o planeta voa em direção ao Sol e para junto dele ou de outros planetas. Quando dois iguais se encontram, eles se fundem no próximo maior: a poeira estelar vira cometa, o cometa vira asteroide, depois vêm Lua, Mercúrio, Marte, Vênus, Terra, Netuno, Saturno e Júpiter. E dois Júpiteres? Eles viram um Sol – com clarão de luz, onda de choque e pontos de bônus. Como o sistema inteiro gira, planetas que você nunca alcançaria diretamente acabam se encontrando. Mas cuidado: se um planeta ficar tempo demais fora do anel, o sistema está cheio.',
  'ÁLBUM DE PLANETAS\nCada novo corpo celeste vai para o seu álbum, com imagem e uma curiosidade curta e fascinante: por que Marte é vermelho? Quantas Terras cabem em Júpiter? Você consegue encontrar todos os doze?',
  'DOIS MODOS DE JOGO\n• Sistema Solar: empilhe ao redor, com gravidade puxando para o centro e um giro lento\n• Clássico: os planetas caem do alto dentro de um pote',
  'ALÉM DISSO\n• Planetas simpáticos com rostinhos – eles ficam com medo quando o espaço aperta\n• Tutorial curto na primeira partida\n• Um recorde para cada modo\n• Quando tudo estiver cheio, abra espaço uma vez – com um vídeo opcional\n• 13 idiomas\n• Funciona offline, sem conexão com a internet\n• Não precisa de conta\n• Remova os anúncios com uma compra única\n• Som e vibração, ambos podem ser desligados',
 ])

T['tr'] = dict(
 titel='Gezegen Füzyonu: Güneş Sistemi',
 kurz='Dönen bir güneş sistemine gezegen fırlat, aynı olanları birleştirip Güneş yap!',
 untertitel='Fırlat, birleştir, keşfet',
 stichworte='gezegen,uzay,güneş,birleştirme,fizik,bulmaca,puzzle,casual,çevrimdışı,ay,dünya,jüpiter,satürn,yıldız',
 werbung='Dönen bir güneş sistemi: Gezegenleri kenardan Güneş’e doğru fırlat, aynı olanları birleştir ve on iki gök cisminin hepsini albümünde topla.',
 text=[
  'Ortada Güneş parlıyor, etrafında güneş sistemin yavaşça dönüyor – ve gezegenleri içeri sen fırlatıyorsun.',
  'Kenara dokun: Gezegen oradan Güneş’e doğru uçar ve ona ya da diğer gezegenlere yaslanıp kalır. İki aynı gezegen buluşunca bir sonraki büyük gök cismine dönüşür: Yıldız tozu kuyruklu yıldız olur, kuyruklu yıldız asteroit, ardından Ay, Merkür, Mars, Venüs, Dünya, Neptün, Satürn ve Jüpiter gelir. Peki iki Jüpiter? Onlar bir Güneş’e dönüşür – ışık parlaması, şok dalgası ve bonus puanlarla. Bütün sistem döndüğü için asla doğrudan ulaşamayacağın gezegenler bir araya gelir. Ama dikkat: Bir gezegen halkanın dışında çok uzun kalırsa sistem dolmuş demektir.',
  'GEZEGEN ALBÜMÜ\nHer yeni gök cismi resmi ve kısa, ilginç bir bilgiyle albümüne eklenir: Mars neden kırmızı? Jüpiter’e kaç Dünya sığar? On ikisini de bulabilecek misin?',
  'İKİ OYUN MODU\n• Güneş Sistemi: Her yöne yığ, yerçekimi merkeze çeker ve sistem yavaşça döner\n• Klasik: Gezegenler yukarıdan bir kavanoza düşer',
  'AYRICA\n• Yüzü olan sevimli gezegenler – yer daralınca korkarlar\n• İlk turda kısa bir eğitim\n• Her mod için ayrı rekor\n• Her yer dolunca bir kez yer aç – isteğe bağlı bir videoyla\n• 13 dil\n• Çevrimdışı oynanır, internet bağlantısı gerekmez\n• Hesap gerekmez\n• Reklamları tek seferlik bir satın alımla kaldır\n• Ses ve titreşim, ikisi de kapatılabilir',
 ])

T['pl'] = dict(
 titel='Fuzja Planet: Układ Słoneczny',
 kurz='Rzucaj planety do wirującego Układu Słonecznego – łącz takie same aż w Słońce!',
 untertitel='Rzucaj, łącz, odkrywaj',
 stichworte='planety,kosmos,słońce,łączenie,fizyka,puzzle,łamigłówka,casual,offline,księżyc,ziemia,jowisz,saturn',
 werbung='Układ Słoneczny, który się obraca: rzucaj planety z krawędzi w stronę Słońca, łącz takie same i zbierz w albumie wszystkie dwanaście ciał niebieskich.',
 text=[
  'W środku świeci Słońce, wokół niego powoli obraca się twój Układ Słoneczny – a ty wrzucasz do niego planety.',
  'Dotknij krawędzi: stamtąd planeta leci w stronę Słońca i zatrzymuje się przy nim albo przy innych planetach. Gdy spotkają się dwie takie same, łączą się w następną, większą: pył gwiezdny zmienia się w kometę, kometa w planetoidę, potem przychodzą Księżyc, Merkury, Mars, Wenus, Ziemia, Neptun, Saturn i Jowisz. A dwa Jowisze? Stają się Słońcem – z błyskiem światła, falą uderzeniową i punktami bonusowymi. Ponieważ cały układ się obraca, spotykają się planety, do których nigdy nie dotarłbyś bezpośrednio. Ale uwaga: jeśli planeta zbyt długo zostaje poza pierścieniem, układ jest pełny.',
  'ALBUM PLANET\nKażde nowe ciało niebieskie trafia do twojego albumu, z obrazkiem i krótką, ciekawą informacją: Dlaczego Mars jest czerwony? Ile Ziem zmieści się w Jowiszu? Kto znajdzie wszystkie dwanaście?',
  'DWA TRYBY GRY\n• Układ Słoneczny: układaj dookoła, z grawitacją ciągnącą do środka i powolnym obrotem\n• Klasyczny: planety spadają z góry do słoika',
  'PONADTO\n• Sympatyczne planety z buziami – boją się, gdy robi się ciasno\n• Krótki samouczek w pierwszej rundzie\n• Osobny rekord dla każdego trybu\n• Gdy wszystko jest pełne, zrób raz miejsce – dzięki dobrowolnemu filmikowi\n• 13 języków\n• Działa offline, bez połączenia z internetem\n• Bez zakładania konta\n• Reklamy usuniesz jednorazowym zakupem\n• Dźwięk i wibracje, oba można wyłączyć',
 ])

T['ru'] = dict(
 titel='Слияние планет',
 kurz='Бросай планеты во вращающуюся Солнечную систему и сливай одинаковые в Солнце!',
 untertitel='Бросай, сливай, открывай',
 stichworte='планеты,космос,солнце,слияние,физика,головоломка,пазл,казуальная,офлайн,луна,земля,юпитер,сатурн',
 werbung='Солнечная система, которая вращается: бросай планеты с края к Солнцу, сливай одинаковые и собери в альбоме все двенадцать небесных тел.',
 text=[
  'В центре сияет Солнце, вокруг него медленно вращается твоя Солнечная система – а ты бросаешь в неё планеты.',
  'Коснись края: оттуда планета летит к Солнцу и останавливается у него или у других планет. Когда встречаются две одинаковые, они сливаются в следующую, более крупную: звёздная пыль становится кометой, комета – астероидом, затем идут Луна, Меркурий, Марс, Венера, Земля, Нептун, Сатурн и Юпитер. А два Юпитера? Они превращаются в Солнце – со вспышкой света, ударной волной и бонусными очками. Поскольку вся система вращается, встречаются планеты, до которых ты никогда не добрался бы напрямую. Но будь осторожен: если планета слишком долго остаётся за пределами кольца, система заполнена.',
  'АЛЬБОМ ПЛАНЕТ\nКаждое новое небесное тело попадает в твой альбом – с картинкой и коротким увлекательным фактом: почему Марс красный? Сколько Земель поместится в Юпитере? Сможешь найти все двенадцать?',
  'ДВА РЕЖИМА ИГРЫ\n• Солнечная система: складывай со всех сторон, гравитация тянет к центру, система медленно вращается\n• Классика: планеты падают сверху в банку',
  'А ТАКЖЕ\n• Милые планеты с лицами – они пугаются, когда становится тесно\n• Короткое обучение в первом раунде\n• Отдельный рекорд для каждого режима\n• Когда всё заполнено, можно один раз освободить место – с помощью видео по желанию\n• 13 языков\n• Играй офлайн, без подключения к интернету\n• Аккаунт не нужен\n• Рекламу можно убрать разовой покупкой\n• Звук и вибрация, оба отключаются',
 ])

T['ja'] = dict(
 titel='惑星フュージョン: 太陽系',
 kurz='回る太陽系に惑星を投げ入れよう。同じ惑星を合体させて太陽を目指せ！',
 untertitel='投げて、合体して、発見しよう',
 stichworte='惑星,宇宙,太陽,合体,マージ,物理,パズル,カジュアル,オフライン,月,地球,木星,土星,星,太陽系,落ち物',
 werbung='回り続ける太陽系。ふちから太陽に向かって惑星を投げ、同じものを合体させて、12の天体すべてを図鑑に集めよう。',
 text=[
  '真ん中で太陽が輝き、そのまわりをあなたの太陽系がゆっくり回っています。そこへ惑星を投げ入れましょう。',
  'ふちをタップすると、そこから惑星が太陽に向かって飛び、太陽やほかの惑星にくっつきます。同じもの同士がぶつかると、ひとつ大きなものに合体。星くずはすい星に、すい星は小惑星に、そして月、水星、火星、金星、地球、海王星、土星、木星へ。木星がふたつ合わさると？　太陽になります。まばゆい光、衝撃波、そしてボーナスポイント付き。太陽系全体が回っているので、直接はとても届かなかった惑星同士が出会うことも。でも気をつけて。惑星がリングの外に長くとどまると、太陽系がいっぱいになってしまいます。',
  '惑星図鑑\n新しい天体はすべて図鑑に登録され、イラストと短くておもしろい豆知識がつきます。火星はなぜ赤いの？　木星には地球がいくつ入る？　12個すべて見つけられるかな？',
  '2つのゲームモード\n• 太陽系：重力で中心に引き寄せられ、ゆっくり回る中で、まわり全体に積み上げる\n• クラシック：惑星が上からビンの中に落ちてくる',
  'そのほか\n• 顔のあるかわいい惑星たち。せまくなると怖がります\n• 最初のラウンドに短いチュートリアル\n• モードごとにハイスコアを記録\n• いっぱいになったら、任意の動画を見て一度だけスペースを空けられます\n• 13言語に対応\n• オフラインで遊べて、インターネット接続は不要\n• アカウント登録不要\n• 1回の購入で広告を削除できます\n• サウンドと振動、どちらもオフにできます',
 ])

T['ko'] = dict(
 titel='행성 퓨전: 태양계',
 kurz='회전하는 태양계에 행성을 던지고, 같은 행성을 합쳐 태양을 만드세요!',
 untertitel='던지고, 합치고, 발견하세요',
 stichworte='행성,우주,태양,합치기,머지,물리,퍼즐,캐주얼,오프라인,달,지구,목성,토성,별,태양계',
 werbung='빙글빙글 도는 태양계: 가장자리에서 태양을 향해 행성을 던지고, 같은 행성을 합쳐 12개의 천체를 모두 도감에 모아 보세요.',
 text=[
  '한가운데에서 태양이 빛나고, 그 주위로 당신의 태양계가 천천히 돌아갑니다. 그리고 당신이 행성을 던져 넣습니다.',
  '가장자리를 탭하세요. 거기서 행성이 태양을 향해 날아가 태양이나 다른 행성 옆에 자리를 잡습니다. 같은 천체 두 개가 만나면 한 단계 더 큰 천체로 합쳐집니다. 별먼지는 혜성이 되고, 혜성은 소행성이 되고, 그다음은 달, 수성, 화성, 금성, 지구, 해왕성, 토성, 목성입니다. 목성 두 개가 만나면? 섬광, 충격파, 보너스 점수와 함께 태양이 됩니다! 태양계 전체가 돌기 때문에 직접은 절대 닿을 수 없던 행성들끼리 만나기도 합니다. 하지만 조심하세요. 행성이 고리 밖에 너무 오래 머물면 태양계가 가득 찬 것입니다.',
  '행성 도감\n새로운 천체는 모두 그림과 짧고 흥미로운 사실과 함께 도감에 담깁니다. 화성은 왜 붉을까요? 목성 안에 지구가 몇 개나 들어갈까요? 12개를 모두 찾을 수 있을까요?',
  '두 가지 게임 모드\n• 태양계: 중심으로 끌어당기는 중력과 느린 회전 속에서 사방으로 쌓기\n• 클래식: 행성이 위에서 유리병 속으로 떨어짐',
  '그 밖에\n• 얼굴이 있는 귀여운 행성들 – 자리가 좁아지면 겁을 먹어요\n• 첫 판에 짧은 튜토리얼\n• 모드별 최고 기록\n• 가득 차면 선택형 동영상으로 한 번 공간 확보\n• 13개 언어\n• 인터넷 연결 없이 오프라인 플레이\n• 계정 불필요\n• 한 번 구매로 광고 제거\n• 사운드와 진동, 모두 끌 수 있음',
 ])

T['zh'] = dict(
 titel='星球融合: 太阳系',
 kurz='把星球投进旋转的太阳系，相同的星球合并升级，一路合成太阳！',
 untertitel='投掷、合并、探索',
 stichworte='星球,太空,太阳,合成,合并,物理,益智,休闲,单机,离线,月球,地球,木星,土星,星星,太阳系,宇宙',
 werbung='一个会旋转的太阳系：从边缘把星球投向太阳，让相同的星球合并，把全部十二种天体收进你的图鉴。',
 text=[
  '太阳在中央闪耀，你的太阳系绕着它缓缓旋转——而你负责把星球投进去。',
  '点击边缘：星球从那里飞向太阳，停靠在太阳或其他星球旁。两个相同的星球相遇，就会合并成更大的下一级：星尘变成彗星，彗星变成小行星，接着是月球、水星、火星、金星、地球、海王星、土星和木星。那两个木星呢？它们会变成一颗太阳——伴随闪光、冲击波和奖励分数。因为整个太阳系都在旋转，那些你永远无法直接够到的星球也会相遇。但要小心：如果有星球在圆环外停留太久，太阳系就满了。',
  '星球图鉴\n每发现一种新天体，它就会收进你的图鉴，附带图片和一条简短有趣的小知识：火星为什么是红色的？木星里能装下多少个地球？你能集齐全部十二种吗？',
  '两种玩法\n• 太阳系：在四周堆叠，引力把星球拉向中心，整体缓慢旋转\n• 经典：星球从上方落入玻璃罐',
  '此外\n• 长着表情的可爱星球——空间变挤时会害怕\n• 第一局有简短教程\n• 每种玩法各有一项最高纪录\n• 全满时，可自愿观看一段视频，腾出一次空间\n• 13 种语言\n• 支持离线游玩，无需联网\n• 无需注册账号\n• 一次性购买即可去除广告\n• 声音和振动均可关闭',
 ])

T['ar'] = dict(
 titel='اندماج الكواكب',
 kurz='ارمِ الكواكب في مجموعة شمسية تدور، وادمج المتشابهة حتى تصنع شمساً!',
 untertitel='ارمِ، ادمج، اكتشف',
 stichworte='كواكب,فضاء,شمس,دمج,فيزياء,ألغاز,لغز,بدون انترنت,القمر,الأرض,المشتري,زحل,نجوم,المجموعة الشمسية',
 werbung='مجموعة شمسية تدور: ارمِ الكواكب من الحافة نحو الشمس، وادمج المتشابهة، واجمع الأجرام السماوية الاثني عشر كلها في ألبومك.',
 text=[
  'في المنتصف تسطع الشمس، ومن حولها تدور مجموعتك الشمسية ببطء – وأنت من يرمي الكواكب فيها.',
  'المس الحافة: من هناك ينطلق الكوكب نحو الشمس ويستقر بجانبها أو بجانب كواكب أخرى. وعندما يلتقي اثنان متشابهان يندمجان في الجرم الأكبر التالي: غبار النجوم يصبح مذنّباً، والمذنّب كويكباً، ثم يأتي القمر وعطارد والمريخ والزهرة والأرض ونبتون وزحل والمشتري. وماذا عن اثنين من المشتري؟ يتحولان إلى شمس – مع ومضة ضوء وموجة صدمية ونقاط إضافية. ولأن المجموعة كلها تدور، تلتقي كواكب ما كنت لتصل إليها مباشرة أبداً. لكن انتبه: إذا بقي كوكب خارج الحلقة مدة طويلة، تمتلئ المجموعة.',
  'ألبوم الكواكب\nكل جرم سماوي جديد ينضم إلى ألبومك، مع صورة ومعلومة قصيرة ومدهشة: لماذا المريخ أحمر؟ كم أرضاً تتسع داخل المشتري؟ هل تجد الاثني عشر كلها؟',
  'طريقتان للعب\n• المجموعة الشمسية: كدّس من كل الجهات، مع جاذبية نحو المركز ودوران بطيء\n• كلاسيكي: تسقط الكواكب من الأعلى في وعاء زجاجي',
  'وأيضاً\n• كواكب لطيفة بوجوه – تخاف عندما يضيق المكان\n• شرح قصير في جولتك الأولى\n• رقم قياسي لكل طريقة لعب\n• عندما يمتلئ كل شيء، أفسح المجال مرة واحدة – بمقطع فيديو اختياري\n• 13 لغة\n• تعمل دون اتصال، بلا حاجة إلى الإنترنت\n• لا حاجة إلى حساب\n• أزل الإعلانات بعملية شراء واحدة\n• الصوت والاهتزاز، ويمكن إيقاف كليهما',
 ])

# Welcher Store-Code zu welcher Sprache gehoert. ⚠ Apple und Google nennen
# dieselbe Sprache verschieden (es-419 ↔ es-MX, zh-CN ↔ zh-Hans, it-IT ↔ it).
STORE_CODES = {
 'de': (['de-DE'], ['de-DE']), 'en': (['en-US', 'en-GB'], ['en-US', 'en-GB']),
 'es': (['es-ES', 'es-419'], ['es-ES', 'es-MX']), 'fr': (['fr-FR'], ['fr-FR']),
 'it': (['it-IT'], ['it']), 'pt': (['pt-BR', 'pt-PT'], ['pt-BR', 'pt-PT']),
 'tr': (['tr-TR'], ['tr']), 'pl': (['pl-PL'], ['pl']), 'ru': (['ru-RU'], ['ru']),
 'ja': (['ja-JP'], ['ja']), 'ko': (['ko-KR'], ['ko']), 'zh': (['zh-CN'], ['zh-Hans']),
 'ar': (['ar'], ['ar-SA']),
}

ziel = Path('store-assets/texte')
ziel.mkdir(parents=True, exist_ok=True)
for code, t in T.items():
    voll = '\n\n'.join(t['text'])
    play, apple = STORE_CODES[code]
    daten = {
        'storeCodes': {'play': play, 'appstore': apple},
        'play': {'title': t['titel'], 'shortDescription': t['kurz'], 'fullDescription': voll},
        'appstore': {'name': t['titel'], 'subtitle': t['untertitel'], 'keywords': t['stichworte'],
                     'promotionalText': t['werbung'], 'description': voll},
    }
    (ziel / f'{code}.json').write_text(json.dumps(daten, ensure_ascii=False, indent=2) + '\n')
print(len(T), 'Sprachen nach', ziel)
