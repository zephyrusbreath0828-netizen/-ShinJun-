import { Shrine, Deity, DeityRelationship, ThemeRoute, Mission } from '../types';

export const DEITIES: Deity[] = [
  {
    id: 'amaterasu',
    name: 'Amaterasu-Omikami',
    kanjiName: '天照大御神',
    title: '八百万の神々の最高位、太陽を司る女神',
    story: '伊邪那岐命が禊（みそぎ）をした際、左目を洗ったときに誕生した神。太陽の神であり、高天原（たかまがはら）の統治者。天岩戸（あまのいわと）に隠れて世界を暗闇に包んだエピソードで有名。伊勢神宮の内宮（ないくう）に祀られており、日本の大祖神として尊ばれています。',
    benefits: ['国家安泰', '所願成就', '厄除開運'],
    lineage: '伊勢系 (神明)',
    relatedShrineIds: ['ise_jingu', 'atsuta_jingu', 'meiji_jingu'],
    spouseIds: [],
    siblingIds: ['susanoo'],
    parentIds: ['izanagi']
  },
  {
    id: 'ukanomitama',
    name: 'Ukanomitama-no-Mikoto',
    kanjiName: '宇迦之御魂神',
    title: '「お稲荷様」として親しまれる、五穀豊穣と商業の神',
    story: '須佐之男命（すさのおのみこと）と神大市比売（かむおおいちひめ）の間に生まれた神。別名「御倉神（みくらのかみ）」。稲の精霊・食物の神であり、のちに商売繁盛、家内安全の守護神として広く全国の稲荷神社で信仰されるようになりました。白い狐は神の使い（眷属）とされます。',
    benefits: ['商売繁盛', '五穀豊穣', '家内安全', '諸芸上達'],
    lineage: '稲荷系',
    relatedShrineIds: ['fushimi_inari'],
    parentIds: ['susanoo']
  },
  {
    id: 'okuninushi',
    name: 'Okuninushi-no-Mikoto',
    kanjiName: '大国主大神',
    title: '縁結びの国づくり神、出雲の優しき主神',
    story: '因幡の白兎（いなばのしろうさぎ）を助けた「大国様（だいこくさま）」としても高名な神。少彦名命と協力して日本の国づくりを成し遂げました。のちに天照大御神の使者に国を譲り（国譲り）、目に見えない世界（縁や霊力）を治める神となり、出雲大社に鎮座しました。男女の縁だけでなく、あらゆる人や仕事の良き縁を結びます。',
    benefits: ['縁結び', '夫婦和合', '商売繁盛', '病気平癒'],
    lineage: '出雲系',
    relatedShrineIds: ['izumo_taisha', 'kanda_myojin', 'oarai_isozaki', 'kotohira_gu'],
    spouseIds: ['suserihime'],
    parentIds: ['susanoo']
  },
  {
    id: 'ojin',
    name: 'Emperor Ojin (Hachiman-shin)',
    kanjiName: '応神天皇 (八幡神)',
    title: '戦国武将も崇敬した、勝運と文武両道の神',
    story: '第15代天皇である誉田別命（ほむたわけのみこと）。神功皇后の息子として生まれ、大陸の文化を取り入れ国力を大きく発展させました。後に「八幡大菩薩」として仏教と融合し、源氏を始めとする武家に武運の神として熱狂的に信仰され、全国に無数の八幡宮が建てられました。現在は子育てや厄除けの神としても親しまれています。',
    benefits: ['勝負運', '出世開運', '文武両道', '安産守護'],
    lineage: '八幡系',
    relatedShrineIds: ['tsurugaoka_hachiman', 'usa_jingu', 'todaiji_hachiman']
  },
  {
    id: 'michizane',
    name: 'Sugawara no Michizane',
    kanjiName: '菅原道真公',
    title: '「天神様」と称えられる、学問・至誠の神',
    story: '平安時代の優れた学者、漢詩人、政治家。右大臣に上り詰めましたが、政敵の策略により大宰府へ左遷され、無念の死を遂げました。その死後、京都に天変地異が相次いだため、人々は彼の怒りを鎮めるために北野天満宮を創建して神として祀りました。現在では受験生の心の拠り所「学問の神様」として絶大な信仰を集めます。',
    benefits: ['学業成就', '合格祈願', '厄除開運', '書道上達'],
    lineage: '天神系',
    relatedShrineIds: ['kitano_tenmangu', 'dazaifu_tenmangu']
  },
  {
    id: 'ichikishimahime',
    name: 'Ichikishimahime-no-Mikoto',
    kanjiName: '市杵島姫命',
    title: '弁財天と習合した、美と芸能・海上交通の女神',
    story: '天照大御神と須佐之男命が誓約（うけい）をした際に、須佐之男命の十拳剣（とつかのつるぎ）から生まれた宗像三女神の一柱。海の神、水の神として厳島神社等に祀られています。仏教の芸能の神「弁財天（べんざいてん）」と同一視され、音楽、芸術、美を司る美しい女神として愛されています。',
    benefits: ['芸事上達', '海上交通安全', '金運上昇', '美人祈願'],
    lineage: '宗像・厳島系',
    relatedShrineIds: ['itsukushima_jinja', 'kifune_jinja'],
    parentIds: ['susanoo', 'amaterasu']
  },
  {
    id: 'sukunabikona',
    name: 'Sukunabikona-no-Mikoto',
    kanjiName: '少彦名命',
    title: '一寸法師のモデル、医療と常世国からの知恵神',
    story: '天の逆手（あめのさかて）を叩いて小さなガガイモの船に乗り、蛾の皮の衣を着て現れた手のひらサイズの極小神。大国主大神と出会い、義兄弟となって国づくりに貢献しました。温泉 of 効能の発見、医薬の創設、お酒造りの技術などを伝授したのち、常世国（とこよのくに）へ去っていったとされています。一寸法師のモデルです。',
    benefits: ['病気平癒', '健康長寿', '醸造安全', '国土開発'],
    lineage: '出雲系',
    relatedShrineIds: ['kanda_myojin'],
    parentIds: []
  },
  {
    id: 'susanoo',
    name: 'Susanoo-no-Mikoto',
    kanjiName: '須佐之男命',
    title: 'ヤマタノオロチを退治した、武勇と暴風の荒ぶる神',
    story: '伊邪那岐命が鼻を洗ったときに生まれた神。天照大御神の弟。若かりし頃は暴れん坊で高天原を追放されましたが、出雲に降り立ち、人々を苦しめていた怪物「八岐大蛇（ヤマタノオロチ）」を見事な知略で退治しました。そこで救った奇稲田姫（くしなだひめ）を妻とし、平穏な家を建て、英雄神・和歌の神となりました。',
    benefits: ['厄除開運', '家内安全', '縁結び', '学業成就'],
    lineage: '津島・祇園系',
    relatedShrineIds: ['yasaka_jinja'],
    siblingIds: ['amaterasu'],
    parentIds: ['izanagi'],
    spouseIds: ['kushinadahime']
  },
  {
    id: 'izanagi',
    name: 'Izanagi-no-Mikoto',
    kanjiName: '伊邪那岐命',
    title: '日本の国土と神々を生み出した、創造の父神',
    story: '日本神話における国産み・神産みの男神。伊邪那美命（いざなみ）と共に、カオスの海を「天の沼矛（あめのぬぼこ）」でかき混ぜて最初の島をつくり、日本列島や多くの山、海、川、植物の神々を生み出しました。のちに黄泉の国から帰還した際の禊において、天照大御神、月読命、須佐之男命の「三貴子」を誕生させました。',
    benefits: ['延命長寿', '縁結び', '事業繁栄'],
    lineage: '創生・伊弉諾系',
    relatedShrineIds: [],
    spouseIds: ['izanami']
  },
  {
    id: 'izanami',
    name: 'Izanami-no-Mikoto',
    kanjiName: '伊邪那美命',
    title: '国土の創造を共に支えた、偉大なる母神',
    story: '日本神話における国産み・神産みの女神。夫の伊邪那岐命と共に多くの神々を産みましたが、火の神「迦具土神（かぐつち）」を産んだ際、大火傷を負って亡くなってしまいます。悲しんだ夫が黄泉の国（死後の世界）まで追ってきますが、変わり果てた姿を見られたことに怒り、のちに黄泉国の主宰神（黄泉津大神）となりました。',
    benefits: ['夫婦和合', '安産守護', '子孫繁栄'],
    lineage: '創生・伊弉諾系',
    relatedShrineIds: [],
    spouseIds: ['izanagi']
  },
  {
    id: 'ieyasu',
    name: 'Tokugawa Ieyasu (Tosho Daigongen)',
    kanjiName: '徳川家康公 (東照大権現)',
    title: '戦乱の世を終わらせ、江戸260年の太平を築いた東照大権現',
    story: '戦国時代の混乱を勝ち抜き、征夷大将軍となって江戸幕府を開いた武将。没後、朝廷より「東照大権現」の神号を贈られ、神格化されました。平和と安寧、産業の発展、文教の興隆をもたらした徳の神として、日光東照宮をはじめ全国の東照宮で祀られています。',
    benefits: ['出世開運', '勝負運', '平和安泰', '家内安全'],
    lineage: '東照宮系',
    relatedShrineIds: ['yashima_jinja', 'nikko_toshogu'],
    parentIds: []
  },
  {
    id: 'takemikazuchi',
    name: 'Takemikazuchi-no-Kami',
    kanjiName: '武甕槌大神',
    title: '最強の武神・雷神、国譲りを成し遂げた至高の剣神',
    story: '伊邪那岐命が十拳剣で火の神カグツチを斬った際、その血から生まれた神。雷と剣の神であり、国譲り神話では高天原の使者として地上に降り立ち、圧倒的な力と知略で日本の国づくりを完結させました。香取神宮のフツヌシと共に、最強の戦神、必勝の神、武道の神として古来より武家に深く尊崇されています。',
    benefits: ['勝負運', '武芸上達', '決断力', '厄除け'],
    lineage: '鹿島系',
    relatedShrineIds: ['kashima_jingu', 'kasuga_taisha']
  },
  {
    id: 'futsunushi',
    name: 'Futsunushi-no-Kami',
    kanjiName: '経津主神',
    title: '国譲りを支えた、荒ぶる国土を平定した至高の剣神',
    story: '日本書紀に登場する剣の神、または刀剣の威力を神格化した存在。天照大御神の命を受け、タケミカヅチと共に地上に降り立ち、荒ぶる神々や国々を見事に平定しました。香取神宮に祀られており、国家守護の神、平和への道を切り拓く開運・必勝の守護神として熱く信仰されています。',
    benefits: ['勝負運', '災難除け', '起業・必勝', '交通安全'],
    lineage: '香取系',
    relatedShrineIds: ['katori_jingu', 'kasuga_taisha']
  },
  {
    id: 'takeminakata',
    name: 'Takeminakata-no-Kami',
    kanjiName: '建御名方神',
    title: '諏訪大社に鎮座する、力比べに挑んだ風と大地の軍神',
    story: '大国主大神の息子。国譲り神話において、高天原の使者タケミカヅチに力比べ（相撲の起源とも言われる）を挑みましたが敗れ、信濃国の諏訪湖まで逃れ、その地から出ないことを誓って諏訪大社に鎮座しました。諏訪の地で風や水、農業 of 守護神として崇敬され、のちに武田信玄など多くの東国武将に戦神（軍神）として熱狂的に信仰されました。',
    benefits: ['勝負運', '五穀豊穣', '雨乞い守護', '開運招福'],
    lineage: '諏訪系',
    relatedShrineIds: ['suwa_taisha'],
    parentIds: ['okuninushi']
  },
  {
    id: 'konohanasakuya',
    name: 'Konohanasakuya-hime',
    kanjiName: '木花之佐久夜毘売',
    title: '富士山の守護女神、桜のように美しく凛とした生命の神',
    story: '大山津見神の娘で、天孫ニニギノミコトの妻。桜の花が咲き誇るような比類なき美貌を持ちますが、一夜で身ごもったことを夫に疑われた際、貞節を証明するため出入り口のない産屋に火を放ち、その燃え盛る火の中で無事に三柱の神を産み落としたという、非常に強い意志と生命力を持った女神。富士山の火山を鎮める浅間大社に祀られています。',
    benefits: ['安産守護', '子育て', '火災除け', '美人祈願', '縁結び'],
    lineage: '浅間・富士系',
    relatedShrineIds: ['shirakawa_sengen']
  },
  {
    id: 'tajikarao',
    name: 'Ame-no-Tajikarao-no-Mikoto',
    kanjiName: '天手力雄命',
    title: '天岩戸をこじ開けた、圧倒的な腕力を誇る剛力の神',
    story: '天照大御神が天岩戸の奥に隠れて世界が暗闇に包まれた際、戸の脇に隠れて静かに控えていました。アメノウズメの踊りで岩戸がわずかに開いた瞬間、その無双の剛腕で岩戸を力強く引き開け、天照大御神を引き出して世界に光を取り戻しました。その時投げ飛ばした岩戸が長野県に落ちて戸隠山になったと伝えられており、スポーツや力仕事の神として信仰されています。',
    benefits: ['身体健全', '勝負運', 'スポーツ上達', '開運招福'],
    lineage: '戸隠系',
    relatedShrineIds: ['togakushi_jinja']
  },
  {
    id: 'takaokami',
    name: 'Takaokami-no-Kami',
    kanjiName: '高龗神',
    title: '恵みの雨を降らせ、川の源流を司る大いなる龍神',
    story: '伊邪那岐命が火の神カグツチを斬った際の血、あるいは剣の柄から生まれた、山上の水源・雲雨を司る強力な龍神（龗は龍の古語）。京都の鴨川の源流である貴船神社に祀られており、雨を降らせる「祈雨」、大雨を止める「止雨」の力を持つ。古来より皇室から干ばつや大雨の度に祈願が捧げられた、生きていくのに不可欠な水を守る至高 of 生命神です。',
    benefits: ['水商売繁盛', '運気隆昌', '商売繁盛', '良縁成就'],
    lineage: '貴船・龍神系',
    relatedShrineIds: ['kifune_jinja']
  },
  {
    id: 'amenouzume',
    name: 'Ame-no-Uzume-no-Mikoto',
    kanjiName: '天宇受売命',
    title: '天岩戸を笑いと熱気に導いた、芸能・演劇の始祖女神',
    story: '天照大御神が天岩戸に隠れて世界が暗闇に包まれた際、岩戸の前で情熱的かつユーモラスに踊り狂い、八百万の神々を大爆笑させました。その騒ぎに興味を持った天照大御神が岩戸をわずかに開くきっかけを作り、世界に光を取り戻した、神話随一の踊り子であり芸能・演劇の祖神です。',
    benefits: ['芸能上達', '芸事繁栄', '縁結び', '魔除け'],
    lineage: '芸能・猿女系',
    relatedShrineIds: ['togakushi_jinja', 'sarutahiko_jinja'],
    spouseIds: ['sarutahiko']
  },
  {
    id: 'sarutahiko',
    name: 'Sarutahiko-Okami',
    kanjiName: '猿田彦大神',
    title: '天孫降臨の道を照らし導いた、万事「みちひらき」の神',
    story: '瓊瓊杵尊（ニニギノミコト）が天孫降臨する際、天の八衢（やちまた：多くの分かれ道）で出迎え、地上までの一路をその光り輝く姿で先導したとされる国津神。ものごとを良い方向へと導く「みちひらき」の祖神として、旅路の安全や人生の大きな決断・起業を力強く守護してくださいます。',
    benefits: ['交通安全', '事業繁栄', '開運招福', '旅立守護'],
    lineage: '導き・猿田彦系',
    relatedShrineIds: ['samukawa_jinja'],
    spouseIds: ['amenouzume']
  },
  {
    id: 'tsukuyomi',
    name: 'Tsukuyomi-no-Mikoto',
    kanjiName: '月読命',
    title: '夜の国を優しく照らし静まり返らせる、神秘的な月の男神',
    story: '伊邪那岐命が禊をした際、右目を洗ったときに誕生した神。天照大御神の弟であり、夜の食国（おすくに：夜の国）を治めるよう命じられました。神話上では沈黙が多く、謎めいた神秘的な存在。潮の満ち引きや時の経過（暦）を司る、農耕・漁業および静かなる祈りの守護神です。',
    benefits: ['海上安全', '五穀豊穣', '眼病平癒', '諸願成就'],
    lineage: '伊勢・月読系',
    relatedShrineIds: ['ise_jingu'],
    siblingIds: ['amaterasu', 'susanoo'],
    parentIds: ['izanagi']
  },
  {
    id: 'kotoshironushi',
    name: 'Kotoshiro-Nushi-no-Kami',
    kanjiName: '事代主神 (えびす様)',
    title: '海より福を呼び込む、商売繁盛・大漁のえびす様',
    story: '大国主大御神の息子。国譲り神話において、父の代わりに真っ先に「国をお譲りしましょう」と清々しく承諾し、青柴垣の船を引っくり返して海に隠れました。この海や魚にまつわる伝承から、のちに七福神の「えびす様」と習合し、鯛と釣り竿を持った姿で、商売繁盛や大漁の福神として絶大なる信仰を集めています。',
    benefits: ['商売繁盛', '大漁満足', '家内安全', '福徳開運'],
    lineage: '出雲・えびす系',
    relatedShrineIds: ['kotohira_gu', 'izumo_taisha'],
    parentIds: ['okuninushi']
  },
  {
    id: 'ninigi',
    name: 'Amatsuhiko-Ninigi-no-Mikoto',
    kanjiName: '邇邇芸命',
    title: '稲穂を携え地上へ降り立った、天孫降臨の主役たる神',
    story: '天照大御神の孫。天上の高天原より地上（高千穂の峰）へと三種の神器と稲穂を携えて降り立つ「天孫降臨（てんそんこうりん）」を果たしました。この国に初めて稲作を広め、豊かな実りと平和な暮らしをもたらしたと伝えられ、皇室の直接の祖神として、また農業・国土繁栄の神として深く祀られています。',
    benefits: ['五穀豊穣', '国家安泰', '家内安全', '厄除守護'],
    lineage: '天孫・日向系',
    relatedShrineIds: ['meiji_jingu', 'atsuta_jingu'],
    spouseIds: ['konohanasakuya'],
    parentIds: []
  }
];

export const SHRINES: Shrine[] = [
  {
    id: 'ise_jingu',
    name: 'Ise Jingu (Naiku)',
    kanjiName: '伊勢神宮 (内宮)',
    latitude: 34.4550,
    longitude: 136.7258,
    mainDeityIds: ['amaterasu'],
    benefits: ['国家安泰', '心願成就', '家内安全', '開運招福'],
    history: '皇室の御祖神であり、日本国民の総氏神とされる天照大御神をお祀りする、我が国で最も尊いお社。五十鈴川の川辺に鎮座し、2000年以上の歴史を持ちます。式年遷宮の制度により、20年ごとにすべて新しく建て替えられ、悠久の歴史を今に伝えています。',
    description: '神聖な五十鈴川を渡る宇治橋から、深い森に包まれた参道が始まります。内宮正宮の静謐な佇まいは、言葉を超えた清らかな霊気と感動を与えます。',
    imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=600&auto=format&fit=crop',
    region: '東海 (三重)',
    lineage: '伊勢系 (神明)',
    address: '三重県伊勢市宇治館町1',
    search_keywords: ['いせじんぐう', 'イセジングウ', '内宮', '三重', 'お伊勢さん', '伊勢', '神宮']
  },
  {
    id: 'meiji_jingu',
    name: 'Meiji Jingu',
    kanjiName: '明治神宮',
    latitude: 35.6764,
    longitude: 139.6993,
    mainDeityIds: ['ninigi'],
    benefits: ['皇室弥栄', '世界平和', '家内安全', '縁結び'],
    history: '明治天皇と昭憲皇太后をお祀りする神社。1920年に創建。全国から献木された約10万本もの木々から成る壮大な代々木の杜は、100年の歳月を経て人工林とは思えない極めて自然豊かな生態系を築き上げています。',
    description: '都会の喧騒から隔絶された、広大で深遠な代々木の杜。大鳥居をくぐると現れる玉砂利の参道と神聖な木立は、訪れる人々に無上の安らぎをもたらします。',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600&auto=format&fit=crop',
    region: '関東 (東京)',
    lineage: '天孫・日向系',
    address: '東京都渋谷区代々木神園町1-1',
    search_keywords: ['めいじじんぐう', 'メイジジングウ', '東京', '原宿', '代々木']
  },
  {
    id: 'atsuta_jingu',
    name: 'Atsuta Jingu',
    kanjiName: '熱田神宮',
    latitude: 35.1257,
    longitude: 136.9091,
    mainDeityIds: ['amaterasu'],
    benefits: ['国家安泰', '家内安全', '無病息災', '必勝祈願'],
    history: '三種の神器の一つである「草薙神剣（くさなぎのみつるぎ）」をお祀りする、由緒極めて深い大社。古来より織田信長公が桶狭間の戦いの前に必勝祈願をしたことでも有名です。',
    description: '熱田の広大な森に囲まれ、地元では「熱田さま」と呼び親しまれています。神聖な静寂の中に草薙神剣の強力な武徳と霊気が漂う、尊厳極まりないお社です。',
    imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=600&auto=format&fit=crop',
    region: '東海 (愛知)',
    lineage: '伊勢系 (神明)',
    address: '愛知県名古屋市熱田区神宮一丁目1-1',
    search_keywords: ['あつたじんぐう', 'アツタジングウ', '名古屋', '三種の神器', '草薙剣']
  },
  {
    id: 'iwaseo_hachiman',
    name: 'Iwaseo Hachiman Shrine',
    kanjiName: '石清尾八幡神社',
    latitude: 34.3359,
    longitude: 134.0322,
    mainDeityIds: ['ojin'],
    benefits: ['家内安全', '厄除開運', '安産守護', '交通安全'],
    history: '香川県高松市に鎮座する、高松の氏神・総鎮守として深く崇敬される歴史ある八幡宮。延喜年間（901年〜923年）の創祀とされ、のちに高松藩主松平家をはじめ歴代領主から厚い保護を受けました。',
    description: '「いわせをさん」と親しまれ、厄除けや子供の健やかな成長を祈る参拝客で賑わう、高松市宮脇町の清らかなお社。境内は豊かな緑と静寂に包まれています。',
    imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
    region: '四国 (香川)',
    lineage: '八幡系',
    address: '香川県高松市宮脇町一丁目30-3',
    search_keywords: ['いわせをはちまんじんじゃ', 'イワセオハチマンジンジャ', 'いわせをさん', '高松']
  },
  {
    id: 'yashima_jinja',
    name: 'Yashima Shrine',
    kanjiName: '屋島神社',
    latitude: 34.3411,
    longitude: 134.1018,
    mainDeityIds: ['ieyasu'],
    benefits: ['家内安全', '商売繁盛', '学業成就', '厄除開運'],
    history: '高松藩主・松平頼重公（徳川光圀の兄）が、徳川家康公を祀る讃岐の東照宮として創建しました。歴代藩主や領民から深く崇敬されてきた、歴史ある社殿。',
    description: '日光東照宮と同じ権現造で、極彩色の美しい装飾が施されています。屋島の山麓に佇み、境内からは高松市街や瀬戸内海を一望できます。',
    imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=300&auto=format&fit=crop',
    region: '四国 (香川)',
    lineage: '東照宮系',
    address: '香川県高松市屋島中町140',
    search_keywords: ['やしまじんじゃ', 'ヤシマジンジャ', '東照宮', '屋島', '香川']
  },
  {
    id: 'kasuga_taisha',
    name: 'Kasuga Taisha',
    kanjiName: '春日大社',
    latitude: 34.6814,
    longitude: 135.8484,
    mainDeityIds: ['amaterasu'],
    benefits: ['良縁成就', '家内安全', '厄除開運', '交通安全'],
    history: '奈良の都の守護として藤原氏の氏神を祀ったのが始まり。無数の朱色の灯篭と、神の使いとされる野生の鹿が平和に暮らす悠久の森です。',
    description: '世界遺産「古都奈良の文化財」の一部。朱塗りの回廊と無数の石灯籠、吊り灯籠の灯りが調和し、神秘的な王朝の美しさを伝えます。',
    imageUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=600&auto=format&fit=crop',
    region: '関西 (奈良)',
    lineage: '春日系',
    address: '奈良県奈良市春日野町160',
    search_keywords: ['かすがたいしゃ', 'カスガタイシャ', '鹿', '奈良', '世界遺産']
  },
  {
    id: 'suwa_taisha',
    name: 'Suwa Taisha',
    kanjiName: '諏訪大社',
    latitude: 35.9976,
    longitude: 138.1215,
    mainDeityIds: ['takeminakata'],
    benefits: ['五穀豊穣', '勝負運', '武運長久', '交通安全'],
    history: '日本最古の神社の一つ。長野県の諏訪湖を挟んで上社と下社があり、6年に一度開催される「御柱祭」は巨木を坂から落とす壮絶な神事。',
    description: '本殿を持たず、背後の御山（守屋山など）をご神体として拝む古代の信仰形態を遺す。武田信玄をはじめとする多くの東国武将が崇敬。',
    imageUrl: 'https://images.unsplash.com/photo-1610366398516-43bf68600122?q=80&w=600&auto=format&fit=crop',
    region: '東海 (長野)',
    lineage: '諏訪系',
    address: '長野県諏訪市中洲宮山1',
    search_keywords: ['すわたいしゃ', 'スワタイシャ', '御柱祭', '長野', '諏訪湖']
  },
  {
    id: 'kashima_jingu',
    name: 'Kashima Jingu',
    kanjiName: '鹿島神宮',
    latitude: 35.9685,
    longitude: 140.6314,
    mainDeityIds: ['takemikazuchi'],
    benefits: ['勝負運', '決断力', '出世開運', '旅立守護'],
    history: '神武天皇元年の創建と伝わる東国随一の古社。日本神話で最強とされる武神・武甕槌大神を祀り、古来より防人たちが旅立ちの前に安全を祈願しました。',
    description: '「旅立ちの地」としても名高い勝負事の聖域。透き通る美しい御手洗池や、地震を起こす大ナマズを押さえつける要石があります。',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600&auto=format&fit=crop',
    region: '関東 (茨城)',
    lineage: '鹿島・香取系',
    address: '茨城県鹿嶋市宮中2306-1',
    search_keywords: ['かしまじんぐう', 'カシマジングウ', '東国三社', '茨城']
  },
  {
    id: 'katori_jingu',
    name: 'Katori Jingu',
    kanjiName: '香取神宮',
    latitude: 35.8856,
    longitude: 140.5284,
    mainDeityIds: ['futsunushi'],
    benefits: ['勝負運', '家内安全', '事業繁栄', '厄除開運'],
    history: '香取神宮は、鹿島神宮と一対をなし、国家守護の最強武神・経津主大神を祀る。利根川を挟んで対峙する二社は、東国の平和を守る要でした。',
    description: '黒を基調とした極彩色の本殿（重要文化財）は壮麗の一言。静寂極まる杉林のなかに堂々と佇み、強力な「決断と勝運」の気が宿ります。',
    imageUrl: 'https://images.unsplash.com/photo-1578637387939-43c525550085?q=80&w=600&auto=format&fit=crop',
    region: '関東 (千葉)',
    lineage: '鹿島・香取系',
    address: '千葉県香取市香取1696',
    search_keywords: ['かとりじんぐう', 'カトリジングウ', '東国三社', '千葉']
  },
  {
    id: 'usa_jingu',
    name: 'Usa Jingu',
    kanjiName: '宇佐神宮',
    latitude: 33.5258,
    longitude: 131.3736,
    mainDeityIds: ['ojin'],
    benefits: ['勝負運', '国家安泰', '厄除開運', '安産守護'],
    history: '全国4万社を超える八幡宮の総本宮。725年に応神天皇の神霊が祀られたのが始まり。伊勢神宮に次ぐ「我が朝の第二の宗廟」として崇敬を受けます。',
    description: '神仏習合文化が生まれた八幡信仰発祥の地。朱塗りの壮大な社殿と緑の社叢が織りなす空間は、他を圧倒する神々しさに満ちています。',
    imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=600&auto=format&fit=crop',
    region: '中国・四国・九州 (大分)',
    lineage: '八幡系',
    address: '大分県宇佐市南宇佐2244',
    search_keywords: ['うさじんぐう', 'ウサジングウ', '八幡総本宮', '大分']
  },
  {
    id: 'kifune_jinja',
    name: 'Kifune Jinja',
    kanjiName: '貴船神社',
    latitude: 35.1217,
    longitude: 135.7632,
    mainDeityIds: ['takaokami'],
    benefits: ['縁結び', '諸願成就', '水商売守護', '運気隆昌'],
    history: '鴨川の水源を守る水の神の総本宮。平安時代の歌人・和泉式部が夫との復縁を願い、見事叶ったことから縁結びの神として広く親しまれています。',
    description: '京都の北山に佇む、絵馬発祥の社。川沿いの静寂のなかに、朱色の灯篭がずらりと並ぶ石段参道は息を呑む美しさ。水占みくじが有名。',
    imageUrl: 'https://images.unsplash.com/photo-1610366398516-43bf68600122?q=80&w=600&auto=format&fit=crop',
    region: '関西 (京都)',
    lineage: '貴船・鞍馬系',
    address: '京都府京都市左京区鞍馬貴船町180',
    search_keywords: ['きふねじんじゃ', 'キフネジンジャ', '貴船', '縁結び', '京都']
  },
  {
    id: 'togakushi_jinja',
    name: 'Togakushi Jinja',
    kanjiName: '戸隠神社',
    latitude: 36.7423,
    longitude: 138.0851,
    mainDeityIds: ['tajikarao'],
    benefits: ['開運守護', '五穀豊穣', '芸能上達', '心願成就'],
    history: '天照大御神が隠れた天岩戸が飛んできて出来たという霊峰・戸隠山に位置する。奥社、中社、宝光社など五社からなり、2000年以上の歴史を誇る。',
    description: '奥社へ続く約2kmの参道には、樹齢400年を超える巨大な杉並木がそびえ立ち、歩くだけで深い神聖さに包まれる、日本最強のパワースポット。',
    imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=600&auto=format&fit=crop',
    region: '東海 (長野)',
    lineage: '戸隠系',
    address: '長野県長野市戸隠3690',
    search_keywords: ['とがくしじんじゃ', 'トガクシジンジャ', '戸隠山', '長野', '杉並木']
  },
  {
    id: 'kumano_hongu',
    name: 'Kumano Hongu Taisha',
    kanjiName: '熊野本宮大社',
    latitude: 33.8402,
    longitude: 135.7738,
    mainDeityIds: ['susanoo'],
    benefits: ['大願成就', '夫婦和合', '無病息災', '旅立ちの守護'],
    history: 'ユネスコ世界遺産「紀伊山地の霊場と参詣道」の中核。熊野三山（本宮、速玉、那智）の首座で、神の使いである「八咫烏」が信仰されます。',
    description: '「よみがえりの聖地」として何世代もの日本人が困難な山道を歩いた目的地。大鳥居が立つ大斎原は、神秘的な静寂に満ちた原点の地。',
    imageUrl: 'https://images.unsplash.com/photo-1498036882173-b41c28a8ba34?q=80&w=600&auto=format&fit=crop',
    region: '関西 (和歌山)',
    lineage: '熊野系',
    address: '和歌山県田辺市本宮町本宮1110',
    search_keywords: ['くまのほんぐうたいしゃ', 'クマノホングウタイシャ', '熊野古道', '八咫烏', '和歌山']
  },
  {
    id: 'kotohira_gu',
    name: 'Kotohira-gu',
    kanjiName: '金刀比羅宮',
    latitude: 34.1852,
    longitude: 133.8129,
    mainDeityIds: ['okuninushi'],
    benefits: ['大漁追福', '海上安全', '五穀豊穣', '商売繁盛'],
    history: '香川県琴平町に鎮座し、古くから「さぬきのこんぴらさん」の名で親しまれる。「一生に一度はこんぴら参り」と言われた、江戸時代憧れの聖地。',
    description: '本宮まで785段、奥社までは1368段という果てしない石段が有名。参道を登りきった本宮からの讃岐平野の眺めは、登頂の疲れを吹き飛ばします。',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600&auto=format&fit=crop',
    region: '中国・四国・九州 (香川)',
    lineage: '金刀比羅系',
    address: '香川県仲多度郡琴平町892-1',
    search_keywords: ['ことひらぐう', 'コトヒラグウ', 'こんぴらさん', '香川', '琴平']
  },
  {
    id: 'kamigamo_jinja',
    name: 'Kamigamo Jinja',
    kanjiName: '上賀茂神社',
    latitude: 35.0594,
    longitude: 135.7523,
    mainDeityIds: ['amaterasu'],
    benefits: ['厄除開運', '必勝守護', '電気守護', '災難除け'],
    history: '正式名は「賀茂別雷神社」。京都最古の歴史を誇る神社の一つで、下鴨神社とともに、古来皇室から極めて深く崇敬されてきた世界遺産です。',
    description: '白砂が円錐形に盛られた「立砂」が象徴的。広い芝生と美しい小川、朱色の楼門が調和した境内は、京都屈指の格式と清澄さを備えています。',
    imageUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=600&auto=format&fit=crop',
    region: '関西 (京都)',
    lineage: '賀茂系',
    address: '京都府京都市北区上賀茂本山339',
    search_keywords: ['かみがもじんじゃ', 'カミガモジンジャ', '賀茂別雷神社', '京都']
  },
  {
    id: 'shimogamo_jinja',
    name: 'Shimogamo Jinja',
    kanjiName: '下鴨神社',
    latitude: 35.0392,
    longitude: 135.7731,
    mainDeityIds: ['amaterasu'],
    benefits: ['縁結び', '美人祈願', '家内安全', '厄除開運'],
    history: '正式名は「賀茂御祖神社」。糺の森（ただすのもり）と呼ばれる古代からの広大な原生林に守られた、世界遺産指定の京都最古参の一社。',
    description: '糺の森の長い参道を歩くことで、日常の汚れが清められます。縁結びの連理の賢木や、ラグビー・サッカーなどの球技にゆかりの神が鎮座。',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop',
    region: '関西 (京都)',
    lineage: '賀茂系',
    address: '京都府京都市左京区下鴨泉川町59',
    search_keywords: ['しもがもじんじゃ', 'シモガモジンジャ', '賀茂御祖神社', '糺の森', '京都']
  },
  {
    id: 'heian_jingu',
    name: 'Heian Jingu',
    kanjiName: '平安神宮',
    latitude: 35.0160,
    longitude: 135.7824,
    mainDeityIds: ['amaterasu'],
    benefits: ['厄除開運', '縁結び', '家内安全', '商売繁盛'],
    history: '1895年、平安遷都1100年を記念して創建。平安京の大極殿を約8分の5の規模で再現した、極彩色の美しい社殿が広がります。',
    description: '京都の近代復興を象徴する、息を呑む巨大な朱色鳥居と社殿。広大な日本庭園「神苑」は四季折々の美しさがあり、特にしだれ桜が見事。',
    imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=600&auto=format&fit=crop',
    region: '関西 (京都)',
    lineage: '平安系',
    address: '京都府京都市左京区岡崎西天王町97',
    search_keywords: ['へいあんじんぐう', 'ヘイアンジングウ', '京都']
  },
  {
    id: 'mitsumine_jinja',
    name: 'Mitsumine Jinja',
    kanjiName: '三峯神社',
    latitude: 35.9220,
    longitude: 138.9288,
    mainDeityIds: ['izanagi', 'izanami'],
    benefits: ['家内安全', '事業繁栄', '厄除開運', '神使守護'],
    history: '秩父三山の一つ、標高約1100mの山頂に鎮座。お使いの神（眷属）がオオカミ（お犬様）であり、古来より魔除けや火難盗難よけに強い霊験を持ちます。',
    description: '雲海が眼下に広がることもあり、霊気溢れる秩父の聖域。極彩色の社殿と「気」を授かる巨大なご神木があり、多くの熱狂的な参拝者が登山します。',
    imageUrl: 'https://images.unsplash.com/photo-1610366398516-43bf68600122?q=80&w=600&auto=format&fit=crop',
    region: '関東 (埼玉)',
    lineage: '山岳信仰系',
    address: '埼玉県秩父市三峰298-1',
    search_keywords: ['みつみねじんじゃ', 'ミツミネジンジャ', 'お犬様', '秩父', '埼玉']
  },
  {
    id: 'samukawa_jinja',
    name: 'Samukawa Jinja',
    kanjiName: '寒川神社',
    latitude: 35.3785,
    longitude: 139.3814,
    mainDeityIds: ['amaterasu'],
    benefits: ['八方除', '厄除開運', '交通安全', '大願成就'],
    history: '全国で唯一の「八方除（はっぽうよけ）」の守護神。源頼朝や武田信玄など、歴代の名将が必勝を祈願した相模国一之宮。',
    description: 'すべての厄災を取り除き、あらゆる方位からの吉兆を呼び寄せる最強の厄除け名社。広大で手入れの行き届いた整然とした社殿が美しい。',
    imageUrl: 'https://images.unsplash.com/photo-1578637387939-43c525550085?q=80&w=600&auto=format&fit=crop',
    region: '関東 (神奈川)',
    lineage: '寒川系',
    address: '神奈川県高座郡寒川町宮山3916',
    search_keywords: ['さむかわじんじゃ', 'サムカワジンジャ', '八方除', '神奈川']
  },
  {
    id: 'todaiji_hachiman',
    name: 'Tamukeyama Hachiman-gu',
    kanjiName: '手向山八幡宮',
    latitude: 34.6888,
    longitude: 135.8436,
    mainDeityIds: ['ojin'],
    benefits: ['勝負運', '文芸上達', '安産守護', '学業成就'],
    history: '749年、東大寺の大仏建立の守護神として大分県の宇佐神宮より勧請された。古くから紅葉の名所として菅原道真公ら多くの文人に愛されました。',
    description: '東大寺三月堂の隣に位置し、奈良公園の深い自然と寺院の神仏習合が融合した風情ある社。勝運や芸術向上のご利益を持ちます。',
    imageUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=600&auto=format&fit=crop',
    region: '関西 (奈良)',
    lineage: '八幡系',
    address: '奈良県奈良市雑司町434',
    search_keywords: ['たむけやまはちまんぐう', 'タムケヤマハチマングウ', '東大寺', '奈良']
  },
  {
    id: 'oarai_isozaki',
    name: 'Oarai Isozaki Jinja',
    kanjiName: '大洗磯前神社',
    latitude: 36.3156,
    longitude: 140.5878,
    mainDeityIds: ['okuninushi'],
    benefits: ['家内安全', '海上安全', '良縁成就', '病気平癒'],
    history: '856年、祭神が「大洗の海」の磯の上に光り輝き降臨したことを祝い創建。太平洋を望む高台に位置し、海上の岩礁の上に鳥居が立っています。',
    description: '荒波に立ち向かうように佇む「神磯の鳥居」が世界的に有名。神聖な日の出の瞬間はスピリチュアルな感動を与えてくれます。',
    imageUrl: 'https://images.unsplash.com/photo-1498036882173-b41c28a8ba34?q=80&w=600&auto=format&fit=crop',
    region: '関東 (茨城)',
    lineage: '出雲系',
    address: '茨城県東茨城郡大洗町磯浜町6890',
    search_keywords: ['おおあらいいそさきじんじゃ', 'オオアライイソサキジンジャ', '神磯の鳥居', '大洗', '茨城']
  },
  {
    id: 'shirakawa_sengen',
    name: 'Kitaguchi Hongu Fuji Sengen Jinja',
    kanjiName: '北口本宮冨士浅間神社',
    latitude: 35.4789,
    longitude: 138.7946,
    mainDeityIds: ['amaterasu'],
    benefits: ['美成就', '夫婦和合', '安産守護', '登山安全'],
    history: '世界遺産「富士山」の構成資産。火山としての富士山の怒りを鎮めるため、木花開耶姫命を祀り、吉田口登山道の起点となった神域です。',
    description: '本殿の威容は圧巻で、樹齢千年の巨木「冨士太郎杉」に守られている。富士登山の安全と恋愛成就の強力な霊気がみなぎります。',
    imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=600&auto=format&fit=crop',
    region: '東海 (山梨)',
    lineage: '浅草・浅間系',
    address: '山梨県富士吉田市上吉田5558',
    search_keywords: ['きたぐちほんぐうふじせんげんじんじゃ', 'キタグチホングウフジセンゲンジンジャ', '浅間神社', '富士山', '山梨']
  }
];

export const DEITY_RELATIONSHIPS: DeityRelationship[] = [
  {
    id: 'rel_izanagi_amaterasu',
    fromId: 'izanagi',
    toId: 'amaterasu',
    type: 'parent-child',
    description: '伊邪那岐命の禊（みそぎ）の左目から天照大御神が誕生したため、父と娘の関係。'
  },
  {
    id: 'rel_izanagi_susanoo',
    fromId: 'izanagi',
    toId: 'susanoo',
    type: 'parent-child',
    description: '伊邪那岐命の禊の鼻から須佐之男命が誕生したため、父と息子の関係。'
  },
  {
    id: 'rel_izanagi_izanami',
    fromId: 'izanagi',
    toId: 'izanami',
    type: 'spouse',
    description: '神話における「国造り」と「神生み」を共に行った夫婦神。'
  },
  {
    id: 'rel_amaterasu_susanoo',
    fromId: 'amaterasu',
    toId: 'susanoo',
    type: 'sibling',
    description: '姉と弟の関係。荒ぶる須佐之男命に困惑した天照大御神が天岩戸に隠れるエピソードは有名。'
  },
  {
    id: 'rel_susanoo_ukanomitama',
    fromId: 'susanoo',
    toId: 'ukanomitama',
    type: 'parent-child',
    description: '須佐之男命を父とし、神大市比売を母として生まれた娘。'
  },
  {
    id: 'rel_susanoo_okuninushi',
    fromId: 'susanoo',
    toId: 'okuninushi',
    type: 'parent-child',
    description: '神話により世代に諸説あるが、須佐之男命は国譲り前の大国主大神に試練を与え、国づくりを継承させた先祖・父的存在。'
  },
  {
    id: 'rel_okuninushi_sukunabikona',
    fromId: 'okuninushi',
    toId: 'sukunabikona',
    type: 'alliance',
    description: '義兄弟となり、力を合わせて日本の「国づくり（医療、農業、温泉）」を成し遂げた盟友。'
  },
  {
    id: 'rel_amaterasu_ichikishima',
    fromId: 'amaterasu',
    toId: 'ichikishima',
    type: 'parent-child',
    description: '天照大御神と須佐之男命の「誓約（うけい）」の際、須佐之男の剣を天照大御神が噛み砕いて息から産まれた「娘」にあたる。'
  },
  {
    id: 'rel_susanoo_ichikishima',
    fromId: 'susanoo',
    toId: 'ichikishima',
    type: 'parent-child',
    description: '天照大御神との誓約（うけい）における、須佐之男の剣由来の神。'
  },
  {
    id: 'rel_sarutahiko_uzume',
    fromId: 'sarutahiko',
    toId: 'amenouzume',
    type: 'spouse',
    description: '天孫降臨の先導を務めた猿田彦大神を伊勢まで送り届けた天宇受売命が、のちに結ばれて夫婦となった関係。'
  },
  {
    id: 'rel_amaterasu_tsukuyomi',
    fromId: 'amaterasu',
    toId: 'tsukuyomi',
    type: 'sibling',
    description: '伊邪那岐命の禊の際、左目から生まれた天照大御神と、右目から生まれた月読命の姉弟関係。'
  },
  {
    id: 'rel_susanoo_tsukuyomi',
    fromId: 'susanoo',
    toId: 'tsukuyomi',
    type: 'sibling',
    description: '伊邪那岐命の禊の際、鼻から生まれた須佐之男命と、右目から生まれた月読命の兄弟関係。'
  },
  {
    id: 'rel_okuninushi_kotoshironushi',
    fromId: 'okuninushi',
    toId: 'kotoshironushi',
    type: 'parent-child',
    description: '大国主大神を父とし、神屋楯比売命を母として生まれた親子関係。国譲りの一番の立役者。'
  },
  {
    id: 'rel_ninigi_konohanasakuya',
    fromId: 'ninigi',
    toId: 'konohanasakuya',
    type: 'spouse',
    description: '天孫降臨した瓊瓊杵尊（ニニギ）が、地上の国津神・木花之佐久夜毘売に一目惚れして結婚した夫婦関係。'
  }
];

// Curated theme routes combining the 30 famous national shrines, categorized by region
export const THEME_ROUTES: ThemeRoute[] = [
  // National Routes (Select from 30 famous shrines)
  {
    id: 'route_japan_imperial',
    title: '日本三神宮・大日本祖神巡り',
    description: '日本の大祖神・天照大御神の光に包まれる、最も高貴な神宮を巡拝する最高峰の国魂活性ルート。',
    shrineIds: ['ise_jingu', 'meiji_jingu', 'atsuta_jingu', 'usa_jingu', 'kamigamo_jinja'],
    benefits: ['国家安泰', '大願成就', '家内安全', '事業繁栄'],
    badgeReward: '大元の光を継ぐ者'
  },
  {
    id: 'route_japan_enmusubi',
    title: '極みの縁結び・神和五社めぐり',
    description: '良縁・夫婦和合を司る大国主大神と美しい女神を祀る出雲・厳島など五大縁結びの神殿を紡ぐ旅。',
    shrineIds: ['izumo_taisha', 'kasuga_taisha', 'itsukushima_jinja', 'kifune_jinja', 'yasaka_jinja'],
    benefits: ['良縁成就', '夫婦和合', '美人祈願', '金運上昇'],
    badgeReward: '良縁結びの達人'
  },
  {
    id: 'route_japan_scholars',
    title: '日本三大天神・学業至誠ルート',
    description: '学問の最高峰「菅原道真公」の生前の叡智と死後の神徳を巡り、最高の合格運と知性を開花する旅。',
    shrineIds: ['kitano_tenmangu', 'dazaifu_tenmangu', 'kanda_myojin'],
    benefits: ['学業成就', '合格祈願', '文芸上達', '厄除開運'],
    badgeReward: '至誠叡智の学徒'
  },
  {
    id: 'route_japan_shogun',
    title: '開運勝運・天下統一武将ルート',
    description: '徳川家康、源頼朝ら天下を統一した名将たちが全幅の信頼を置いた、最強の武運と勝負運を授かる。',
    shrineIds: ['tsurugaoka_hachiman', 'nikko_toshogu', 'kashima_jingu', 'katori_jingu', 'samukawa_jinja'],
    benefits: ['勝負運', '出世開運', '武運長久', '決断力'],
    badgeReward: '覇王の勝運'
  },
  {
    id: 'route_japan_mountains',
    title: '古道と霊峰・山岳信仰の旅',
    description: '富士山、戸隠山、諏訪湖、熊野の深い霊気を纏い、原始の自然への信仰とつながる魂の覚醒ルート。',
    shrineIds: ['suwa_taisha', 'togakushi_jinja', 'kumano_hongu', 'mitsumine_jinja', 'shirakawa_sengen'],
    benefits: ['五穀豊穣', '病気平癒', '満願成就', '厄除開運'],
    badgeReward: '修験の極み'
  },

  // Regional Routes (Predefined Area routes)
  // 関東エリア
  {
    id: 'route_kanto_gosha',
    title: '【関東】武蔵国開運・満願五社',
    description: '関東の歴史を見守ってきた主要社を巡り、都会の喧騒のなかで強い邪気を払い事業と生活を繁栄。',
    shrineIds: ['kanda_myojin', 'meiji_jingu', 'tsurugaoka_hachiman', 'samukawa_jinja', 'mitsumine_jinja'],
    benefits: ['厄除開運', '家内安全', '事業繁栄', 'IT守護'],
    badgeReward: '武蔵開拓の盟主'
  },
  {
    id: 'route_kanto_ocean',
    title: '【関東】東国水郷・三社と海風の道',
    description: '東国を守る最強武神（鹿島・香取）と、荒波の岩礁に鳥居がそびえる大洗磯前を巡る神秘的な海路。',
    shrineIds: ['kashima_jingu', 'katori_jingu', 'oarai_isozaki'],
    benefits: ['勝負運', '決断力', '海上安全', '旅立守護'],
    badgeReward: '東国三尊の勇者'
  },

  // 関西エリア
  {
    id: 'route_kansai_miyabi',
    title: '【関西】古都千年の雅・京都山城四社',
    description: 'お稲荷さんの総本宮と学問の最高峰、そして賀茂の清流と原生林を守る最高格式の世界遺産めぐり。',
    shrineIds: ['fushimi_inari', 'kitano_tenmangu', 'kamigamo_jinja', 'shimogamo_jinja'],
    benefits: ['商売繁盛', '五穀豊穣', '学業成就', '縁結び'],
    badgeReward: '京雅の雅人'
  },
  {
    id: 'route_kansai_yamato',
    title: '【関西】大和大阪・福徳縁結びの道',
    description: '大阪の反橋・住吉大社と奈良の回廊・春日大社、さらに復縁・貴船の美しき神域を結ぶ豊穣ルート。',
    shrineIds: ['sumiyoshi_taisha', 'kasuga_taisha', 'kifune_jinja', 'heian_jingu'],
    benefits: ['良縁成就', '夫婦和合', '海上安全', '厄除開運'],
    badgeReward: '大和路の語り部'
  },

  // 東海エリア
  {
    id: 'route_tokai_shinmei',
    title: '【東海】神宮回廊・熱田と伊勢の尊道',
    description: '草薙神剣を祀る熱田神宮と日本最高峰の伊勢神宮を巡り、天照大御神の最も強力なご神徳をいただく旅。',
    shrineIds: ['ise_jingu', 'atsuta_jingu', 'shirakawa_sengen'],
    benefits: ['国家安泰', '家内安全', '必勝守護', '美成就'],
    badgeReward: '神宮守護の将星'
  },

  // 中国・四国・九州エリア
  {
    id: 'route_west_saigoku',
    title: '【西国】西日本鎮護・神話と聖地巡礼',
    description: '日本発祥の神話に彩られた、出雲・厳島・太宰府、さらに四国の金刀比羅と九州の総本宮宇佐を巡る贅沢な旅。',
    shrineIds: ['izumo_taisha', 'itsukushima_jinja', 'dazaifu_tenmangu', 'kotohira_gu', 'usa_jingu'],
    benefits: ['良縁成就', '芸事上達', '合格祈願', '大漁追福'],
    badgeReward: '西国鎮護の大司祭'
  }
];

export const DEFAULT_MISSIONS: Mission[] = [
  {
    id: 'mission_3_visits',
    title: '三尊参拝 (3社巡り)',
    description: 'いずれかの神社を3社、訪問して記録を保存する。',
    targetCount: 3,
    currentCount: 0,
    type: 'total_visits',
    isCompleted: false,
    badgeName: '三尊の巡礼者',
    badgeIcon: 'Compass'
  },
  {
    id: 'mission_inari_complete',
    title: '稲荷神の恵み',
    description: '稲荷系列の神社を訪問して記録を残す。',
    targetCount: 1,
    currentCount: 0,
    type: 'lineage_complete',
    targetLineage: '稲荷系',
    isCompleted: false,
    badgeName: 'お稲荷さんの友',
    badgeIcon: 'FlameKindling'
  },
  {
    id: 'mission_izumo_complete',
    title: '大国主との縁結び',
    description: '出雲系列の神社を2社訪問して記録を残す。',
    targetCount: 2,
    currentCount: 0,
    type: 'lineage_complete',
    targetLineage: '出雲系',
    isCompleted: false,
    badgeName: '赤い糸の紡ぎ手',
    badgeIcon: 'Heart'
  },
  {
    id: 'mission_emotional_variety',
    title: '感情の神和（かんなぎ）',
    description: '異なる3つの感情タグ（例：「静か」「神聖」「活気」など）で記録を残す。',
    targetCount: 3,
    currentCount: 0,
    type: 'emotional_diversity',
    isCompleted: false,
    badgeName: '心の同調者',
    badgeIcon: 'Smile'
  }
];
