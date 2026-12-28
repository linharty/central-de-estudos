// Conteúdo inicial de japonês. Cada estação: id, cidade, kanji do carimbo, tema, cartões.
// Cartão: frente | leitura | romaji | significado | exemplo | tradução do exemplo
const kana = s => s.trim().split(/\s+/).map(x => { const [k, r] = x.split('='); return [k, '', r, r, '', ''] });
const voc = s => s.trim().split('\n').map(l => l.split('|'));
window.JA = [
['h1','Kagoshima','鹿','Hiragana: あ até そ',kana(`あ=a い=i う=u え=e お=o か=ka き=ki く=ku け=ke こ=ko さ=sa し=shi す=su せ=se そ=so`)],
['h2','Kumamoto','熊','Hiragana: た até ほ',kana(`た=ta ち=chi つ=tsu て=te と=to な=na に=ni ぬ=nu ね=ne の=no は=ha ひ=hi ふ=fu へ=he ほ=ho`)],
['h3','Fukuoka','福','Hiragana: ま até ん',kana(`ま=ma み=mi む=mu め=me も=mo や=ya ゆ=yu よ=yo ら=ra り=ri る=ru れ=re ろ=ro わ=wa を=o/wo ん=n`)],
['h4','Kokura','倉','Hiragana com ゛ e ゜',kana(`が=ga ぎ=gi ぐ=gu げ=ge ご=go ざ=za じ=ji ず=zu ぜ=ze ぞ=zo だ=da ぢ=ji/di づ=zu/du で=de ど=do ば=ba び=bi ぶ=bu べ=be ぼ=bo ぱ=pa ぴ=pi ぷ=pu ぺ=pe ぽ=po`)],
['h5','Hiroshima','広','Sons combinados: きゃ, しゅ, ちょ',kana(`きゃ=kya きゅ=kyu きょ=kyo しゃ=sha しゅ=shu しょ=sho ちゃ=cha ちゅ=chu ちょ=cho にゃ=nya にゅ=nyu にょ=nyo ひゃ=hya ひゅ=hyu ひょ=hyo みゃ=mya みゅ=myu みょ=myo りゃ=rya りゅ=ryu りょ=ryo ぎゃ=gya ぎゅ=gyu ぎょ=gyo じゃ=ja じゅ=ju じょ=jo びゃ=bya びゅ=byu びょ=byo ぴゃ=pya ぴゅ=pyu ぴょ=pyo`)],
['k1','Okayama','岡','Katakana: ア até ソ',kana(`ア=a イ=i ウ=u エ=e オ=o カ=ka キ=ki ク=ku ケ=ke コ=ko サ=sa シ=shi ス=su セ=se ソ=so`)],
['k2','Himeji','姫','Katakana: タ até ホ',kana(`タ=ta チ=chi ツ=tsu テ=te ト=to ナ=na ニ=ni ヌ=nu ネ=ne ノ=no ハ=ha ヒ=hi フ=fu ヘ=he ホ=ho`)],
['k3','Kobe','神','Katakana: マ até ン',kana(`マ=ma ミ=mi ム=mu メ=me モ=mo ヤ=ya ユ=yu ヨ=yo ラ=ra リ=ri ル=ru レ=re ロ=ro ワ=wa ヲ=o/wo ン=n`)],
['k4','Osaka','阪','Katakana com ゛ e ゜',kana(`ガ=ga ギ=gi グ=gu ゲ=ge ゴ=go ザ=za ジ=ji ズ=zu ゼ=ze ゾ=zo ダ=da ヂ=ji/di ヅ=zu/du デ=de ド=do バ=ba ビ=bi ブ=bu ベ=be ボ=bo パ=pa ピ=pi プ=pu ペ=pe ポ=po`)],
['v1','Quioto','京','Cumprimentos',voc(`おはようございます||ohayou gozaimasu|bom dia||
こんにちは||konnichiwa|olá, boa tarde||
こんばんは||konbanwa|boa noite (ao chegar)||
おやすみなさい||oyasuminasai|boa noite (ao ir dormir)||
ありがとうございます||arigatou gozaimasu|obrigado||
すみません||sumimasen|com licença, desculpe||
ごめんなさい||gomennasai|me desculpe||
はい||hai|sim||
いいえ||iie|não||
はじめまして||hajimemashite|prazer em conhecer||
よろしくおねがいします||yoroshiku onegaishimasu|conto com você, prazer||
さようなら||sayounara|adeus||
またあした||mata ashita|até amanhã||
いただきます||itadakimasu|dito antes de comer||
ごちそうさまでした||gochisousama deshita|dito depois de comer||
いってきます||ittekimasu|estou saindo (de casa)||
ただいま||tadaima|cheguei (em casa)||
おかえりなさい||okaerinasai|bem-vindo de volta||
おねがいします||onegaishimasu|por favor||
だいじょうぶ||daijoubu|tudo bem, sem problema||`)],
['v2','Nagoia','名','Números e tempo',voc(`一|いち|ichi|um||
二|に|ni|dois||
三|さん|san|três||
四|よん / し|yon / shi|quatro||
五|ご|go|cinco||
六|ろく|roku|seis||
七|なな / しち|nana / shichi|sete||
八|はち|hachi|oito||
九|きゅう / く|kyuu / ku|nove||
十|じゅう|juu|dez||
百|ひゃく|hyaku|cem||
千|せん|sen|mil||
今日|きょう|kyou|hoje|今日はひまです。|Hoje estou livre.
明日|あした|ashita|amanhã|明日いきます。|Vou amanhã.
昨日|きのう|kinou|ontem|昨日ねました。|Ontem dormi.
今|いま|ima|agora|今なんじですか。|Que horas são agora?
朝|あさ|asa|manhã||
昼|ひる|hiru|meio-dia, tarde||
夜|よる|yoru|noite||
毎日|まいにち|mainichi|todo dia|毎日べんきょうします。|Estudo todo dia.
月曜日|げつようび|getsuyoubi|segunda-feira||
土曜日|どようび|doyoubi|sábado||
日曜日|にちようび|nichiyoubi|domingo||`)],
['v3','Shizuoka','静','Pessoas e casa',voc(`私|わたし|watashi|eu|私はブラジルじんです。|Eu sou brasileiro(a).
人|ひと|hito|pessoa||
友達|ともだち|tomodachi|amigo|友達とあそびます。|Saio com meus amigos.
先生|せんせい|sensei|professor||
学生|がくせい|gakusei|estudante||
家族|かぞく|kazoku|família||
母|はは|haha|minha mãe||
お母さん|おかあさん|okaasan|mãe (dos outros, ou chamando a sua)||
父|ちち|chichi|meu pai||
お父さん|おとうさん|otousan|pai (dos outros, ou chamando o seu)||
子供|こども|kodomo|criança||
名前|なまえ|namae|nome|名前はなんですか。|Qual é o seu nome?
家|いえ|ie|casa||
部屋|へや|heya|quarto||
犬|いぬ|inu|cachorro||
猫|ねこ|neko|gato|猫がいます。|Tem um gato.
本|ほん|hon|livro|本をよみます。|Leio um livro.
机|つくえ|tsukue|mesa, escrivaninha||
電話|でんわ|denwa|telefone||
仕事|しごと|shigoto|trabalho||`)],
['v4','Yokohama','横','Comida e bebida',voc(`水|みず|mizu|água|水をください。|Água, por favor.
お茶|おちゃ|ocha|chá|お茶をのみます。|Bebo chá.
ご飯|ごはん|gohan|arroz, refeição||
パン||pan|pão|パンをたべます。|Como pão.
肉|にく|niku|carne||
魚|さかな|sakana|peixe||
野菜|やさい|yasai|verdura, legume||
果物|くだもの|kudamono|fruta||
卵|たまご|tamago|ovo||
りんご||ringo|maçã||
コーヒー||koohii|café|コーヒーがすきです。|Gosto de café.
牛乳|ぎゅうにゅう|gyuunyuu|leite||
お酒|おさけ|osake|bebida alcoólica||
朝ご飯|あさごはん|asagohan|café da manhã||
晩ご飯|ばんごはん|bangohan|jantar||
おいしい||oishii|gostoso|とてもおいしいです。|Está muito gostoso.
レストラン||resutoran|restaurante||
メニュー||menyuu|cardápio|メニューをください。|O cardápio, por favor.`)],
['v5','Tóquio','東','Lugares e viagem',voc(`駅|えき|eki|estação|駅はどこですか。|Onde fica a estação?
電車|でんしゃ|densha|trem|電車でいきます。|Vou de trem.
車|くるま|kuruma|carro||
学校|がっこう|gakkou|escola||
病院|びょういん|byouin|hospital||
店|みせ|mise|loja||
銀行|ぎんこう|ginkou|banco||
トイレ||toire|banheiro|トイレはどこですか。|Onde fica o banheiro?
ホテル||hoteru|hotel||
町|まち|machi|cidade, bairro||
国|くに|kuni|país||
日本|にほん|nihon|Japão|日本にいきたいです。|Quero ir ao Japão.
道|みち|michi|caminho, rua||
右|みぎ|migi|direita||
左|ひだり|hidari|esquerda||
上|うえ|ue|em cima||
下|した|shita|embaixo||
山|やま|yama|montanha||
川|かわ|kawa|rio||
海|うみ|umi|mar||
ここ||koko|aqui||
そこ||soko|aí||
あそこ||asoko|lá||
どこ||doko|onde||`)],
['v6','Sendai','仙','Verbos',voc(`食べる|たべる|taberu|comer|すしを食べます。|Como sushi.
飲む|のむ|nomu|beber|みずを飲みます。|Bebo água.
行く|いく|iku|ir|がっこうに行きます。|Vou à escola.
来る|くる|kuru|vir|ともだちが来ます。|Meu amigo vem.
帰る|かえる|kaeru|voltar para casa|いえに帰ります。|Volto para casa.
見る|みる|miru|ver, assistir|アニメを見ます。|Assisto anime.
聞く|きく|kiku|ouvir, perguntar|おんがくを聞きます。|Ouço música.
話す|はなす|hanasu|falar|にほんごを話します。|Falo japonês.
読む|よむ|yomu|ler|まんがを読みます。|Leio mangá.
書く|かく|kaku|escrever|なまえを書きます。|Escrevo o nome.
買う|かう|kau|comprar|ほんを買います。|Compro um livro.
寝る|ねる|neru|dormir|11じに寝ます。|Durmo às 11h.
起きる|おきる|okiru|acordar|7じに起きます。|Acordo às 7h.
待つ|まつ|matsu|esperar|ここで待ちます。|Espero aqui.
会う|あう|au|encontrar (alguém)|ともだちに会います。|Encontro um amigo.
分かる|わかる|wakaru|entender|分かりません。|Não entendo.
する||suru|fazer|しごとをします。|Trabalho.
ある||aru|existir, ter (coisas)|じかんがあります。|Tenho tempo.
いる||iru|existir, estar (seres vivos)|いぬがいます。|Tem um cachorro.
作る|つくる|tsukuru|fazer, criar|ごはんを作ります。|Faço comida.`)],
['v7','Aomori','青','Adjetivos',voc(`大きい|おおきい|ookii|grande|大きいいえです。|É uma casa grande.
小さい|ちいさい|chiisai|pequeno||
新しい|あたらしい|atarashii|novo||
古い|ふるい|furui|velho (coisas)||
高い|たかい|takai|caro, alto|これは高いです。|Isto é caro.
安い|やすい|yasui|barato|この店は安いです。|Esta loja é barata.
暑い|あつい|atsui|quente (clima)|きょうは暑いです。|Hoje está quente.
寒い|さむい|samui|frio (clima)||
いい||ii|bom||
悪い|わるい|warui|ruim||
早い|はやい|hayai|cedo||
難しい|むずかしい|muzukashii|difícil|かんじは難しいです。|Kanji é difícil.
面白い|おもしろい|omoshiroi|interessante, engraçado||
楽しい|たのしい|tanoshii|divertido||
忙しい|いそがしい|isogashii|ocupado||
好き|すき|suki|gostar de|ゲームが好きです。|Gosto de jogos.
きれい||kirei|bonito, limpo||
元気|げんき|genki|bem, animado|元気ですか。|Tudo bem?
静か|しずか|shizuka|silencioso||
有名|ゆうめい|yuumei|famoso||`)],
['v8','Hakodate','函','Partículas e perguntas',voc(`は||wa|marca o assunto da frase (escreve-se は, lê-se wa)|わたしはがくせいです。|Eu sou estudante.
を||o|marca o objeto direto|みずをのみます。|Bebo água.
が||ga|marca o sujeito; usado com すき e ある|ねこがすきです。|Gosto de gatos.
に||ni|destino, hora, lugar onde algo está|7じにおきます。|Acordo às 7h.
で||de|lugar da ação, meio usado|いえでべんきょうします。|Estudo em casa.
へ||e|direção (escreve-se へ, lê-se e)|にほんへいきます。|Vou para o Japão.
の||no|posse, ligação entre nomes|わたしのほんです。|É o meu livro.
と||to|e, com|ともだちといきます。|Vou com um amigo.
も||mo|também|わたしもいきます。|Eu também vou.
か||ka|transforma a frase em pergunta|がくせいですか。|Você é estudante?
から||kara|desde, a partir de|9じからです。|É a partir das 9h.
まで||made|até|5じまでです。|É até as 5h.
何|なに / なん|nani / nan|o quê|これは何ですか。|O que é isto?
誰|だれ|dare|quem|あのひとは誰ですか。|Quem é aquela pessoa?
いつ||itsu|quando|いついきますか。|Quando você vai?
いくら||ikura|quanto custa|これはいくらですか。|Quanto custa isto?
どうして||doushite|por quê||
どれ||dore|qual||`)]
].map(([id, , , theme, cards]) => ({ id, theme, cards: cards.map((c, i) => ({ id: id + '-' + i, f: c[0], y: c[1] || '', r: c[2] || '', m: c[3] || '', x: c[4] || '', xt: c[5] || '' })) }));
