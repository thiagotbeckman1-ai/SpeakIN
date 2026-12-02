// Lições com vocabulário e frases nos 8 idiomas. Funcionam sem internet e sem IA.
// Cada item: [pt-BR, en, es, fr, de, it, ja, ja (romaji), zh, zh (pinyin), pt-PT]
const COLS = ["br", "en", "es", "fr", "de", "it", "ja", "jaR", "zh", "zhR", "pt"];
const row = (a) => Object.fromEntries(COLS.map((k, i) => [k, a[i]]));

export const TRACKS = [
  { id: "viagens", name: "Viagens", desc: "Do aeroporto ao hotel, sem aperto." },
  { id: "diaadia", name: "Dia a dia", desc: "Apresentar-se e jogar conversa fora." },
  { id: "trabalho", name: "Trabalho e carreira", desc: "Reuniões, entrevistas e tecnologia." },
];

const L = (id, track, title, level, icon, words, phrases) => ({ id, track, title, level, icon, words: words.map(row), phrases: phrases.map(row) });

export const LESSONS = [
  L("aeroporto", "viagens", "No aeroporto", "A1", "plane", [
    ["passaporte", "passport", "pasaporte", "passeport", "Reisepass", "passaporto", "パスポート", "pasupōto", "护照", "hùzhào", "passaporte"],
    ["cartão de embarque", "boarding pass", "tarjeta de embarque", "carte d'embarquement", "Bordkarte", "carta d'imbarco", "搭乗券", "tōjōken", "登机牌", "dēngjīpái", "cartão de embarque"],
    ["bagagem", "luggage", "equipaje", "bagages", "Gepäck", "bagaglio", "荷物", "nimotsu", "行李", "xíngli", "bagagem"],
    ["portão de embarque", "gate", "puerta de embarque", "porte d'embarquement", "Gate", "gate", "ゲート", "gēto", "登机口", "dēngjīkǒu", "porta de embarque"],
    ["voo", "flight", "vuelo", "vol", "Flug", "volo", "便", "bin", "航班", "hángbān", "voo"],
    ["atrasado", "delayed", "retrasado", "en retard", "verspätet", "in ritardo", "遅延", "chien", "延误", "yánwù", "atrasado"],
  ], [
    ["Onde fica o portão 12?", "Where is gate 12?", "¿Dónde está la puerta 12?", "Où se trouve la porte 12 ?", "Wo ist Gate 12?", "Dov'è il gate 12?", "12番ゲートはどこですか？", "Jūni-ban gēto wa doko desu ka?", "12号登机口在哪里？", "Shí'èr hào dēngjīkǒu zài nǎlǐ?", "Onde fica a porta 12?"],
    ["Quero despachar esta mala.", "I'd like to check this bag.", "Quiero facturar esta maleta.", "Je voudrais enregistrer cette valise.", "Ich möchte diesen Koffer aufgeben.", "Vorrei imbarcare questa valigia.", "このスーツケースを預けたいです。", "Kono sūtsukēsu o azuketai desu.", "我想托运这个箱子。", "Wǒ xiǎng tuōyùn zhège xiāngzi.", "Queria despachar esta mala."],
    ["Meu voo está atrasado?", "Is my flight delayed?", "¿Mi vuelo está retrasado?", "Mon vol est-il en retard ?", "Hat mein Flug Verspätung?", "Il mio volo è in ritardo?", "私の便は遅れていますか？", "Watashi no bin wa okurete imasu ka?", "我的航班延误了吗？", "Wǒ de hángbān yánwù le ma?", "O meu voo está atrasado?"],
  ]),
  L("hotel", "viagens", "No hotel", "A1", "bed", [
    ["reserva", "reservation", "reserva", "réservation", "Reservierung", "prenotazione", "予約", "yoyaku", "预订", "yùdìng", "reserva"],
    ["quarto", "room", "habitación", "chambre", "Zimmer", "camera", "部屋", "heya", "房间", "fángjiān", "quarto"],
    ["chave", "key", "llave", "clé", "Schlüssel", "chiave", "鍵", "kagi", "钥匙", "yàoshi", "chave"],
    ["café da manhã", "breakfast", "desayuno", "petit-déjeuner", "Frühstück", "colazione", "朝食", "chōshoku", "早餐", "zǎocān", "pequeno-almoço"],
    ["recepção", "front desk", "recepción", "réception", "Rezeption", "reception", "フロント", "furonto", "前台", "qiántái", "receção"],
    ["toalha", "towel", "toalla", "serviette", "Handtuch", "asciugamano", "タオル", "taoru", "毛巾", "máojīn", "toalha"],
  ], [
    ["Tenho uma reserva em nome de Silva.", "I have a reservation under Silva.", "Tengo una reserva a nombre de Silva.", "J'ai une réservation au nom de Silva.", "Ich habe eine Reservierung auf den Namen Silva.", "Ho una prenotazione a nome Silva.", "シルバの名前で予約しています。", "Shiruba no namae de yoyaku shite imasu.", "我用席尔瓦的名字预订了房间。", "Wǒ yòng Xí'ěrwǎ de míngzi yùdìng le fángjiān.", "Tenho uma reserva em nome de Silva."],
    ["A que horas é o café da manhã?", "What time is breakfast?", "¿A qué hora es el desayuno?", "À quelle heure est le petit-déjeuner ?", "Wann gibt es Frühstück?", "A che ora è la colazione?", "朝食は何時ですか？", "Chōshoku wa nanji desu ka?", "早餐几点？", "Zǎocān jǐ diǎn?", "A que horas é o pequeno-almoço?"],
    ["O ar-condicionado não funciona.", "The air conditioning isn't working.", "El aire acondicionado no funciona.", "La climatisation ne fonctionne pas.", "Die Klimaanlage funktioniert nicht.", "L'aria condizionata non funziona.", "エアコンが動きません。", "Eakon ga ugokimasen.", "空调坏了。", "Kōngtiáo huài le.", "O ar condicionado não funciona."],
  ]),
  L("restaurante", "viagens", "No restaurante", "A1", "food", [
    ["cardápio", "menu", "carta", "carte", "Speisekarte", "menù", "メニュー", "menyū", "菜单", "càidān", "ementa"],
    ["conta", "bill", "cuenta", "addition", "Rechnung", "conto", "お会計", "okaikei", "账单", "zhàngdān", "conta"],
    ["garçom", "waiter", "camarero", "serveur", "Kellner", "cameriere", "ウェイター", "ueitā", "服务员", "fúwùyuán", "empregado de mesa"],
    ["água", "water", "agua", "eau", "Wasser", "acqua", "水", "mizu", "水", "shuǐ", "água"],
    ["sobremesa", "dessert", "postre", "dessert", "Nachtisch", "dolce", "デザート", "dezāto", "甜点", "tiándiǎn", "sobremesa"],
    ["gorjeta", "tip", "propina", "pourboire", "Trinkgeld", "mancia", "チップ", "chippu", "小费", "xiǎofèi", "gorjeta"],
  ], [
    ["Uma mesa para dois, por favor.", "A table for two, please.", "Una mesa para dos, por favor.", "Une table pour deux, s'il vous plaît.", "Einen Tisch für zwei, bitte.", "Un tavolo per due, per favore.", "二人です。お願いします。", "Futari desu. Onegai shimasu.", "两位，谢谢。", "Liǎng wèi, xièxie.", "Uma mesa para dois, por favor."],
    ["A conta, por favor.", "Could we have the bill, please?", "La cuenta, por favor.", "L'addition, s'il vous plaît.", "Die Rechnung, bitte.", "Il conto, per favore.", "お会計をお願いします。", "Okaikei o onegai shimasu.", "请结账。", "Qǐng jiézhàng.", "A conta, por favor."],
    ["Sou alérgico a amendoim.", "I'm allergic to peanuts.", "Soy alérgico al cacahuete.", "Je suis allergique aux arachides.", "Ich bin allergisch gegen Erdnüsse.", "Sono allergico alle arachidi.", "ピーナッツアレルギーです。", "Pīnattsu arerugī desu.", "我对花生过敏。", "Wǒ duì huāshēng guòmǐn.", "Sou alérgico a amendoins."],
  ]),
  L("direcoes", "viagens", "Pedindo direções", "A1", "map", [
    ["esquerda", "left", "izquierda", "gauche", "links", "sinistra", "左", "hidari", "左", "zuǒ", "esquerda"],
    ["direita", "right", "derecha", "droite", "rechts", "destra", "右", "migi", "右", "yòu", "direita"],
    ["em frente", "straight ahead", "todo recto", "tout droit", "geradeaus", "dritto", "まっすぐ", "massugu", "直走", "zhí zǒu", "em frente"],
    ["esquina", "corner", "esquina", "coin", "Ecke", "angolo", "角", "kado", "拐角", "guǎijiǎo", "esquina"],
    ["perto", "near", "cerca", "près", "nah", "vicino", "近い", "chikai", "近", "jìn", "perto"],
    ["longe", "far", "lejos", "loin", "weit", "lontano", "遠い", "tōi", "远", "yuǎn", "longe"],
  ], [
    ["Com licença, onde fica a estação?", "Excuse me, where is the station?", "Disculpe, ¿dónde está la estación?", "Excusez-moi, où est la gare ?", "Entschuldigung, wo ist der Bahnhof?", "Scusi, dov'è la stazione?", "すみません、駅はどこですか？", "Sumimasen, eki wa doko desu ka?", "请问，车站在哪里？", "Qǐngwèn, chēzhàn zài nǎlǐ?", "Desculpe, onde fica a estação?"],
    ["Vire à esquerda na esquina.", "Turn left at the corner.", "Gire a la izquierda en la esquina.", "Tournez à gauche au coin.", "Biegen Sie an der Ecke links ab.", "Giri a sinistra all'angolo.", "角を左に曲がってください。", "Kado o hidari ni magatte kudasai.", "在拐角处左转。", "Zài guǎijiǎo chù zuǒ zhuǎn.", "Vire à esquerda na esquina."],
    ["É longe daqui?", "Is it far from here?", "¿Está lejos de aquí?", "C'est loin d'ici ?", "Ist es weit von hier?", "È lontano da qui?", "ここから遠いですか？", "Koko kara tōi desu ka?", "离这里远吗？", "Lí zhèlǐ yuǎn ma?", "É longe daqui?"],
  ]),
  L("compras", "viagens", "Compras", "A2", "bag", [
    ["preço", "price", "precio", "prix", "Preis", "prezzo", "値段", "nedan", "价格", "jiàgé", "preço"],
    ["tamanho", "size", "talla", "taille", "Größe", "taglia", "サイズ", "saizu", "尺码", "chǐmǎ", "tamanho"],
    ["barato", "cheap", "barato", "bon marché", "billig", "economico", "安い", "yasui", "便宜", "piányi", "barato"],
    ["caro", "expensive", "caro", "cher", "teuer", "caro", "高い", "takai", "贵", "guì", "caro"],
    ["provador", "fitting room", "probador", "cabine d'essayage", "Umkleidekabine", "camerino", "試着室", "shichakushitsu", "试衣间", "shìyījiān", "provador"],
    ["desconto", "discount", "descuento", "réduction", "Rabatt", "sconto", "割引", "waribiki", "折扣", "zhékòu", "desconto"],
  ], [
    ["Quanto custa isto?", "How much is this?", "¿Cuánto cuesta esto?", "Combien ça coûte ?", "Was kostet das?", "Quanto costa questo?", "これはいくらですか？", "Kore wa ikura desu ka?", "这个多少钱？", "Zhège duōshao qián?", "Quanto custa isto?"],
    ["Vocês têm um tamanho maior?", "Do you have a larger size?", "¿Tienen una talla más grande?", "Vous avez une taille au-dessus ?", "Haben Sie das eine Nummer größer?", "Avete una taglia più grande?", "もっと大きいサイズはありますか？", "Motto ōkii saizu wa arimasu ka?", "有大一号的吗？", "Yǒu dà yí hào de ma?", "Têm um tamanho maior?"],
    ["Posso pagar com cartão?", "Can I pay by card?", "¿Puedo pagar con tarjeta?", "Je peux payer par carte ?", "Kann ich mit Karte zahlen?", "Posso pagare con la carta?", "カードで払えますか？", "Kādo de haraemasu ka?", "可以刷卡吗？", "Kěyǐ shuākǎ ma?", "Posso pagar com cartão?"],
  ]),
  L("transporte", "viagens", "Transporte", "A2", "train", [
    ["passagem", "ticket", "billete", "billet", "Fahrkarte", "biglietto", "切符", "kippu", "票", "piào", "bilhete"],
    ["trem", "train", "tren", "train", "Zug", "treno", "電車", "densha", "火车", "huǒchē", "comboio"],
    ["ônibus", "bus", "autobús", "bus", "Bus", "autobus", "バス", "basu", "公交车", "gōngjiāochē", "autocarro"],
    ["metrô", "subway", "metro", "métro", "U-Bahn", "metropolitana", "地下鉄", "chikatetsu", "地铁", "dìtiě", "metro"],
    ["táxi", "taxi", "taxi", "taxi", "Taxi", "taxi", "タクシー", "takushī", "出租车", "chūzūchē", "táxi"],
    ["ponto de parada", "stop", "parada", "arrêt", "Haltestelle", "fermata", "停留所", "teiryūjo", "车站", "chēzhàn", "paragem"],
  ], [
    ["Uma passagem de ida e volta para Paris.", "A round-trip ticket to Paris, please.", "Un billete de ida y vuelta a París.", "Un aller-retour pour Paris.", "Eine Hin- und Rückfahrkarte nach Paris.", "Un biglietto di andata e ritorno per Parigi.", "パリまで往復切符を一枚ください。", "Pari made ōfuku kippu o ichi-mai kudasai.", "一张去巴黎的往返票。", "Yì zhāng qù Bālí de wǎngfǎn piào.", "Um bilhete de ida e volta para Paris."],
    ["Este ônibus vai para o centro?", "Does this bus go downtown?", "¿Este autobús va al centro?", "Ce bus va au centre-ville ?", "Fährt dieser Bus ins Zentrum?", "Questo autobus va in centro?", "このバスは中心街に行きますか？", "Kono basu wa chūshingai ni ikimasu ka?", "这路车去市中心吗？", "Zhè lù chē qù shì zhōngxīn ma?", "Este autocarro vai para o centro?"],
    ["Em qual parada devo descer?", "Which stop should I get off at?", "¿En qué parada me bajo?", "À quel arrêt dois-je descendre ?", "An welcher Haltestelle muss ich aussteigen?", "A quale fermata devo scendere?", "どこで降りればいいですか？", "Doko de orireba ii desu ka?", "我应该在哪站下车？", "Wǒ yīnggāi zài nǎ zhàn xià chē?", "Em que paragem devo sair?"],
  ]),
  L("emergencia", "viagens", "Saúde e emergências", "A2", "cross", [
    ["ajuda", "help", "ayuda", "aide", "Hilfe", "aiuto", "助け", "tasuke", "帮助", "bāngzhù", "ajuda"],
    ["farmácia", "pharmacy", "farmacia", "pharmacie", "Apotheke", "farmacia", "薬局", "yakkyoku", "药店", "yàodiàn", "farmácia"],
    ["médico", "doctor", "médico", "médecin", "Arzt", "medico", "医者", "isha", "医生", "yīshēng", "médico"],
    ["dor", "pain", "dolor", "douleur", "Schmerz", "dolore", "痛み", "itami", "疼", "téng", "dor"],
    ["remédio", "medicine", "medicamento", "médicament", "Medikament", "medicina", "薬", "kusuri", "药", "yào", "medicamento"],
    ["polícia", "police", "policía", "police", "Polizei", "polizia", "警察", "keisatsu", "警察", "jǐngchá", "polícia"],
  ], [
    ["Preciso de um médico.", "I need a doctor.", "Necesito un médico.", "J'ai besoin d'un médecin.", "Ich brauche einen Arzt.", "Ho bisogno di un medico.", "医者が必要です。", "Isha ga hitsuyō desu.", "我需要看医生。", "Wǒ xūyào kàn yīshēng.", "Preciso de um médico."],
    ["Estou com dor de cabeça.", "I have a headache.", "Me duele la cabeza.", "J'ai mal à la tête.", "Ich habe Kopfschmerzen.", "Ho mal di testa.", "頭が痛いです。", "Atama ga itai desu.", "我头疼。", "Wǒ tóu téng.", "Tenho dores de cabeça."],
    ["Perdi meu passaporte.", "I lost my passport.", "Perdí mi pasaporte.", "J'ai perdu mon passeport.", "Ich habe meinen Pass verloren.", "Ho perso il passaporto.", "パスポートをなくしました。", "Pasupōto o nakushimashita.", "我的护照丢了。", "Wǒ de hùzhào diū le.", "Perdi o meu passaporte."],
  ]),
  L("apresentacoes", "diaadia", "Apresentar-se", "A1", "hand", [
    ["nome", "name", "nombre", "nom", "Name", "nome", "名前", "namae", "名字", "míngzi", "nome"],
    ["trabalho", "job", "trabajo", "travail", "Arbeit", "lavoro", "仕事", "shigoto", "工作", "gōngzuò", "trabalho"],
    ["cidade", "city", "ciudad", "ville", "Stadt", "città", "町", "machi", "城市", "chéngshì", "cidade"],
    ["família", "family", "familia", "famille", "Familie", "famiglia", "家族", "kazoku", "家人", "jiārén", "família"],
    ["muito prazer", "nice to meet you", "encantado", "enchanté", "freut mich", "piacere", "はじめまして", "hajimemashite", "很高兴认识你", "hěn gāoxìng rènshi nǐ", "muito prazer"],
    ["passatempo", "hobby", "pasatiempo", "loisir", "Hobby", "hobby", "趣味", "shumi", "爱好", "àihào", "passatempo"],
  ], [
    ["Meu nome é Ana e sou do Brasil.", "My name is Ana and I'm from Brazil.", "Me llamo Ana y soy de Brasil.", "Je m'appelle Ana et je viens du Brésil.", "Ich heiße Ana und komme aus Brasilien.", "Mi chiamo Ana e sono brasiliana.", "アナです。ブラジルから来ました。", "Ana desu. Burajiru kara kimashita.", "我叫安娜，我来自巴西。", "Wǒ jiào Ānnà, wǒ láizì Bāxī.", "Chamo-me Ana e sou do Brasil."],
    ["Eu trabalho com tecnologia.", "I work in tech.", "Trabajo en tecnología.", "Je travaille dans la tech.", "Ich arbeite in der IT-Branche.", "Lavoro nel settore tecnologico.", "IT関係の仕事をしています。", "Aitī kankei no shigoto o shite imasu.", "我在科技行业工作。", "Wǒ zài kējì hángyè gōngzuò.", "Trabalho na área de tecnologia."],
    ["O que você gosta de fazer no tempo livre?", "What do you like to do in your free time?", "¿Qué te gusta hacer en tu tiempo libre?", "Qu'est-ce que tu aimes faire pendant ton temps libre ?", "Was machst du gern in deiner Freizeit?", "Cosa ti piace fare nel tempo libero?", "暇なときは何をするのが好きですか？", "Hima na toki wa nani o suru no ga suki desu ka?", "你空闲时喜欢做什么？", "Nǐ kòngxián shí xǐhuan zuò shénme?", "O que gostas de fazer nos tempos livres?"],
  ]),
  L("conversa", "diaadia", "Conversa casual", "A2", "chat", [
    ["tempo (clima)", "weather", "tiempo", "météo", "Wetter", "tempo", "天気", "tenki", "天气", "tiānqì", "tempo"],
    ["fim de semana", "weekend", "fin de semana", "week-end", "Wochenende", "fine settimana", "週末", "shūmatsu", "周末", "zhōumò", "fim de semana"],
    ["amigo", "friend", "amigo", "ami", "Freund", "amico", "友達", "tomodachi", "朋友", "péngyou", "amigo"],
    ["filme", "movie", "película", "film", "Film", "film", "映画", "eiga", "电影", "diànyǐng", "filme"],
    ["cansado", "tired", "cansado", "fatigué", "müde", "stanco", "疲れた", "tsukareta", "累", "lèi", "cansado"],
    ["feliz", "happy", "feliz", "heureux", "glücklich", "felice", "嬉しい", "ureshii", "开心", "kāixīn", "feliz"],
  ], [
    ["Como foi o seu fim de semana?", "How was your weekend?", "¿Qué tal tu fin de semana?", "Ton week-end s'est bien passé ?", "Wie war dein Wochenende?", "Com'è andato il fine settimana?", "週末はどうでしたか？", "Shūmatsu wa dō deshita ka?", "你周末过得怎么样？", "Nǐ zhōumò guò de zěnmeyàng?", "Como foi o teu fim de semana?"],
    ["Que dia lindo hoje!", "What a beautiful day today!", "¡Qué día tan bonito hoy!", "Quelle belle journée aujourd'hui !", "Was für ein schöner Tag heute!", "Che bella giornata oggi!", "今日はいい天気ですね！", "Kyō wa ii tenki desu ne!", "今天天气真好！", "Jīntiān tiānqì zhēn hǎo!", "Que dia tão bonito hoje!"],
    ["Vamos tomar um café?", "Shall we grab a coffee?", "¿Vamos a tomar un café?", "On va prendre un café ?", "Wollen wir einen Kaffee trinken?", "Andiamo a prendere un caffè?", "コーヒーでも飲みに行きませんか？", "Kōhī demo nomi ni ikimasen ka?", "我们去喝杯咖啡吧？", "Wǒmen qù hē bēi kāfēi ba?", "Vamos tomar um café?"],
  ]),
  L("reunioes", "trabalho", "Reuniões", "B1", "chart", [
    ["reunião", "meeting", "reunión", "réunion", "Besprechung", "riunione", "会議", "kaigi", "会议", "huìyì", "reunião"],
    ["prazo", "deadline", "plazo", "échéance", "Frist", "scadenza", "締め切り", "shimekiri", "截止日期", "jiézhǐ rìqī", "prazo"],
    ["relatório", "report", "informe", "rapport", "Bericht", "rapporto", "報告書", "hōkokusho", "报告", "bàogào", "relatório"],
    ["equipe", "team", "equipo", "équipe", "Team", "squadra", "チーム", "chīmu", "团队", "tuánduì", "equipa"],
    ["orçamento", "budget", "presupuesto", "budget", "Budget", "budget", "予算", "yosan", "预算", "yùsuàn", "orçamento"],
    ["cliente", "client", "cliente", "client", "Kunde", "cliente", "顧客", "kokyaku", "客户", "kèhù", "cliente"],
  ], [
    ["Podemos remarcar a reunião?", "Can we reschedule the meeting?", "¿Podemos reprogramar la reunión?", "Pouvons-nous reporter la réunion ?", "Können wir das Meeting verschieben?", "Possiamo spostare la riunione?", "会議の日程を変更できますか？", "Kaigi no nittei o henkō dekimasu ka?", "我们可以改一下会议时间吗？", "Wǒmen kěyǐ gǎi yíxià huìyì shíjiān ma?", "Podemos remarcar a reunião?"],
    ["Vou enviar o relatório até sexta.", "I'll send the report by Friday.", "Enviaré el informe antes del viernes.", "J'enverrai le rapport d'ici vendredi.", "Ich schicke den Bericht bis Freitag.", "Invierò il rapporto entro venerdì.", "金曜日までに報告書を送ります。", "Kin'yōbi made ni hōkokusho o okurimasu.", "我周五前发送报告。", "Wǒ zhōuwǔ qián fāsòng bàogào.", "Vou enviar o relatório até sexta-feira."],
    ["Concordo, mas tenho uma sugestão.", "I agree, but I have a suggestion.", "Estoy de acuerdo, pero tengo una sugerencia.", "Je suis d'accord, mais j'ai une suggestion.", "Ich stimme zu, habe aber einen Vorschlag.", "Sono d'accordo, ma ho un suggerimento.", "賛成ですが、一つ提案があります。", "Sansei desu ga, hitotsu teian ga arimasu.", "我同意，但我有一个建议。", "Wǒ tóngyì, dàn wǒ yǒu yí gè jiànyì.", "Concordo, mas tenho uma sugestão."],
  ]),
  L("entrevista", "trabalho", "Entrevista de emprego", "B1", "briefcase", [
    ["vaga", "position", "puesto", "poste", "Stelle", "posizione", "職位", "shokui", "职位", "zhíwèi", "vaga"],
    ["experiência", "experience", "experiencia", "expérience", "Erfahrung", "esperienza", "経験", "keiken", "经验", "jīngyàn", "experiência"],
    ["pontos fortes", "strengths", "fortalezas", "points forts", "Stärken", "punti di forza", "強み", "tsuyomi", "优势", "yōushì", "pontos fortes"],
    ["salário", "salary", "salario", "salaire", "Gehalt", "stipendio", "給料", "kyūryō", "薪水", "xīnshui", "salário"],
    ["currículo", "résumé", "currículum", "CV", "Lebenslauf", "curriculum", "履歴書", "rirekisho", "简历", "jiǎnlì", "currículo"],
    ["liderança", "leadership", "liderazgo", "leadership", "Führung", "leadership", "リーダーシップ", "rīdāshippu", "领导力", "lǐngdǎolì", "liderança"],
  ], [
    ["Fale um pouco sobre você.", "Tell me a little about yourself.", "Háblame un poco de ti.", "Parlez-moi un peu de vous.", "Erzählen Sie mir etwas über sich.", "Mi parli un po' di lei.", "自己紹介をお願いします。", "Jiko shōkai o onegai shimasu.", "请简单介绍一下你自己。", "Qǐng jiǎndān jièshào yíxià nǐ zìjǐ.", "Fale-me um pouco de si."],
    ["Liderei uma equipe de cinco pessoas.", "I led a team of five people.", "Lideré un equipo de cinco personas.", "J'ai dirigé une équipe de cinq personnes.", "Ich habe ein Team von fünf Personen geleitet.", "Ho guidato una squadra di cinque persone.", "5人のチームを率いました。", "Gonin no chīmu o hikiimashita.", "我领导过一个五人团队。", "Wǒ lǐngdǎo guò yí gè wǔ rén tuánduì.", "Liderei uma equipa de cinco pessoas."],
    ["Por que você quer trabalhar aqui?", "Why do you want to work here?", "¿Por qué quiere trabajar aquí?", "Pourquoi voulez-vous travailler ici ?", "Warum möchten Sie hier arbeiten?", "Perché vuole lavorare qui?", "なぜ当社で働きたいのですか？", "Naze tōsha de hatarakitai no desu ka?", "你为什么想在这里工作？", "Nǐ wèishénme xiǎng zài zhèlǐ gōngzuò?", "Porque quer trabalhar aqui?"],
  ]),
  L("tecnologia", "trabalho", "Tecnologia e inovação", "B1", "chip", [
    ["inteligência artificial", "artificial intelligence", "inteligencia artificial", "intelligence artificielle", "künstliche Intelligenz", "intelligenza artificiale", "人工知能", "jinkō chinō", "人工智能", "réngōng zhìnéng", "inteligência artificial"],
    ["dados", "data", "datos", "données", "Daten", "dati", "データ", "dēta", "数据", "shùjù", "dados"],
    ["aplicativo", "app", "aplicación", "application", "App", "app", "アプリ", "apuri", "应用", "yìngyòng", "aplicação"],
    ["nuvem", "cloud", "nube", "cloud", "Cloud", "cloud", "クラウド", "kuraudo", "云", "yún", "nuvem"],
    ["inovação", "innovation", "innovación", "innovation", "Innovation", "innovazione", "イノベーション", "inobēshon", "创新", "chuàngxīn", "inovação"],
    ["segurança", "security", "seguridad", "sécurité", "Sicherheit", "sicurezza", "セキュリティ", "sekyuriti", "安全", "ānquán", "segurança"],
  ], [
    ["A IA está mudando o nosso trabalho.", "AI is changing the way we work.", "La IA está cambiando nuestro trabajo.", "L'IA transforme notre façon de travailler.", "KI verändert unsere Arbeit.", "L'IA sta cambiando il nostro lavoro.", "AIは私たちの働き方を変えています。", "Ēai wa watashitachi no hatarakikata o kaete imasu.", "人工智能正在改变我们的工作方式。", "Réngōng zhìnéng zhèngzài gǎibiàn wǒmen de gōngzuò fāngshì.", "A IA está a mudar o nosso trabalho."],
    ["Os dados ficam salvos na nuvem.", "The data is stored in the cloud.", "Los datos se guardan en la nube.", "Les données sont stockées dans le cloud.", "Die Daten werden in der Cloud gespeichert.", "I dati sono salvati nel cloud.", "データはクラウドに保存されます。", "Dēta wa kuraudo ni hozon saremasu.", "数据保存在云端。", "Shùjù bǎocún zài yúnduān.", "Os dados ficam guardados na nuvem."],
    ["Precisamos proteger as informações dos clientes.", "We need to protect our customers' information.", "Necesitamos proteger la información de los clientes.", "Nous devons protéger les informations des clients.", "Wir müssen die Kundendaten schützen.", "Dobbiamo proteggere le informazioni dei clienti.", "顧客の情報を守る必要があります。", "Kokyaku no jōhō o mamoru hitsuyō ga arimasu.", "我们需要保护客户的信息。", "Wǒmen xūyào bǎohù kèhù de xìnxī.", "Precisamos de proteger as informações dos clientes."],
  ]),
];

export const lessonById = (id) => LESSONS.find((l) => l.id === id);

// Texto do item no idioma estudado e a leitura (romaji/pinyin), quando houver.
export function itemIn(item, lang) {
  return { text: item[lang] || item.en, reading: lang === "ja" ? item.jaR : lang === "zh" ? item.zhR : "", br: item.br };
}
