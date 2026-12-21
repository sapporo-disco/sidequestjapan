// Side Quest Japan - Sapporo underground 3D (prototype, noindex)
// Shared by /underground/ (zh-Hant), /ja/underground/ (ja) and /en/underground/ (en). Config via window.UG_CFG.
// Coordinates: same system as /sky/ (origin 43.059,141.352; x east m, z south m).
// Underground geometry is schematic along the real avenues; exit numbers only
// where verified against official sources listed on the page.
(function(){
'use strict';
var CFG=window.UG_CFG||{}, S=Object.assign({},CFG.strings||{},CFG), qp=new URLSearchParams(location.search);
// realism trial hooks: only the test page /ja/underground-real/ sets UG_REAL (ug-real.js); live never does
var UGR=window.UG_REAL||null;
// follow camera stays inside the corridor at bends (ugSafeBack): trial page on
// (?camfix=0 off), live page only with ?camfix=1 until it is switched on there
var UG_CAMFIX=!/[?&]camfix=0/.test(location.search); // both pages (v189); ?camfix=0 shows the old camera
// ---------- languages: ja / zh-Hant / en ----------
// The map was built as Japanese vs Traditional Chinese. English is the
// third branch: L3(ja,zh) picks ja, zh, or English. English comes from
// the zh text when that is already an English sign, otherwise from
// trEn(ja), a phrase table for station/exit/hotel wording. Facility
// labels (Japanese only in the data) use exact tables for zh and en.
var LANG=(CFG.lang==='ja'||CFG.lang==='en'||CFG.lang==='ko'||CFG.lang==='zh-cn')?CFG.lang:'zh';
var EN_EXACT={
 'ラウンドワン':'ROUND ONE','かに将軍':'KANI SHOGUN','千歳鶴':'CHITOSETSURU',
 '六花亭':'ROKKATEI','明治安田生命':'MEIJI YASUDA','三越':'MITSUKOSHI',
 '大丸札幌店':'DAIMARU SAPPORO','狸小路':'TANUKIKOJI','狸小路商店街':'TANUKIKOJI',
 '地下直結':'Direct underground connection','地下直結・外に出ずに着く':'Direct underground connection - no need to go outside',
 '地下で歩ける範囲を見る':'See where you can walk underground',
 'リストを引っ込める':'Hide the list','引っ込める':'Hide','ホテルリストを閉じる':'Close the hotel list',
 '案内の詳細を開閉':'Show or hide route details','開關路線詳細':'Show or hide route details',
 '500m美術館':'Sapporo Odori 500-m Underground Walkway Gallery','バスセンター前駅':'Bus Center-mae Station','バスセンター':'Bus Center',
 '西2丁目地下歩道':'Nishi 2-chome Underground Walkway','大通30・西2丁目地下歩道':'Odori Exit 30 / Nishi 2-chome Walkway',
 'さっぽろ創世スクエア':'Sapporo Sosei Square','東豊線さっぽろ駅':'Sapporo Station (Toho Line)',
 'さっぽろ駅':'Sapporo Station','すすきの駅':'Susukino Station','大通駅':'Odori Station',
 '出口':'Exit','地上へ':'To street level','のりば':'Platforms','改札':'Gates',
 'チ・カ・ホ':'Chi-Ka-Ho','オーロラタウン':'Aurora Town','ポールタウン':'Pole Town',
 'アピア':'APIA','札幌駅':'Sapporo Station','JR札幌駅':'JR Sapporo Station',
 'JRタワーホテル日航札幌 入口':'JR Tower Hotel Nikko Sapporo entrance',
 '駅直結・東改札から徒歩約3分':'Directly connected to the station, about 3 min walk from the East Gates',
 'チ・カ・ホ8番出口横の専用口':'Dedicated entrance beside Chi-Ka-Ho Exit 8',
 '狸小路を西へ徒歩約6分':'About 6 min walk west along Tanukikoji',
 'オーロラタウンとポールタウンには、地上に出るエレベーターがありません（さっぽろ地下街公式）。':'Aurora Town and Pole Town have no elevator to street level (Sapporo Chikagai, official).',
 '「免税あり」はサツドラ公式に書いてある店です。ほかのチェーンの免税は、お店で確認してください。':'"Tax-free" marks stores listed as tax-free on the official SATUDORA site. For other chains, please check in store.',
 '北海道ビル':'Hokkaido Building','東急':'Tokyu','りそな銀行':'Resona Bank',
 '大通ビッセ':'Odori BISSE','ヒューリックスクエア札幌':'Hulic Square Sapporo',
 '札幌国際ビル・北海道林業会館':'Sapporo Kokusai Building / Hokkaido Forestry Hall',
 '閉鎖中（2024年8月3日から）':'Closed (since 3 Aug 2024)',
 '時計台・市役所':'Clock Tower / City Hall','札幌ノースプラザ':'Sapporo North Plaza',
 '大同生命ビル miredo':'Daido Life Building miredo','大同生命札幌ビル miredo':'Daido Life Sapporo Building miredo',
 '朝日生命ビル・敷島ビル':'Asahi Life Building / Shikishima Building','朝日生命ビル':'Asahi Life Building','敷島ビル':'Shikishima Building',
 '井門札幌ビル':'Imon Sapporo Building','北一条地下駐車場':'Kita 1-jo Underground Parking',
 'サンメモリアビル':'Sun Memoria Building','出口22 サンメモリアビル ↓':'Exit 22, Sun Memoria Building ↓',
 '北3条広場・道庁':'Kita 3-jo Plaza / Hokkaido Government Office',
 '北3条広場・赤れんが庁舎':'Kita 3-jo Plaza / Red Brick Government Building',
 '大通ビッセ・大通公園':'Odori BISSE / Odori Park',
 '北海道庁・D-LIFEPLACE札幌ビル':'Hokkaido Government Office / D-LIFEPLACE Sapporo Building',
 '北4条西4丁目 伊藤・加藤共同ビル':'Kita 4-jo Nishi 4-chome, Ito-Kato Building',
 '北4条西4丁目 伊藤ビル':'Kita 4-jo Nishi 4-chome, Ito Building'};
var FAC_ZH={
 '三越':'三越','丸井今井':'丸井今井','狸小路商店街':'狸小路商店街','時計台':'時計台',
 'ステラプレイス':'Stellar Place','大丸':'大丸','MEGAドン・キホーテ狸小路本店':'MEGA唐吉訶德狸小路本店',
 'ドン・キホーテすすきの店':'唐吉訶德薄野店','赤れんが庁舎':'紅磚廳舍','北海道庁':'北海道廳',
 '大通公園 噴水':'大通公園 噴泉','創成川公園':'創成川公園','大通公園西12丁目 バラ園':'大通公園西12丁目 玫瑰園',
 '薄野交番':'薄野派出所','大通交番':'大通派出所','札幌駅前交番':'札幌站前派出所','南三条交番':'南三條派出所',
 '豊平館':'豐平館','二条市場':'二條市場','札幌市天文台':'札幌市天文台','菖蒲池':'菖蒲池',
 'ベガスベガス':'Vegas Vegas','ベガスベガス狸小路店':'Vegas Vegas狸小路店','ベガスベガス札幌店':'Vegas Vegas札幌店',
 'ひまわりタワー':'Himawari Tower','東急百貨店':'東急百貨店','ニューオータニイン札幌':'新大谷Inn札幌',
 '赤れんがテラス':'紅磚Terrace','日本生命札幌ビル':'日本生命札幌大樓','北3条広場':'北3條廣場',
 '紀伊國屋書店':'紀伊國屋書店','旧住友生命札幌ビル跡地':'舊住友生命札幌大樓舊址','アスティ45':'ASTY 45',
 '札幌グランドホテル':'札幌格蘭大飯店','中央警察署':'中央警察署','道銀ビル跡地（再開発中）':'道銀大樓舊址（再開發中）',
 'ラウンドワンすすきの':'ROUND ONE薄野','かに将軍 札幌本店':'螃蟹將軍 札幌本店',
 'フェアフィールド・バイ・マリオット札幌':'Fairfield by Marriott札幌','さっぽろ創世スクエア・hitaru':'札幌創世廣場・hitaru',
 'カナモトホール':'Kanamoto Hall','インターコンチネンタル札幌':'札幌洲際酒店','共済ホール':'共濟廳',
 'ホテルモントレエーデルホフ札幌':'Monterey Edelhof札幌飯店','札幌市役所':'札幌市政府',
 '中央バス札幌ターミナル':'中央巴士札幌總站','サッポロファクトリー':'札幌工廠','鴨々川':'鴨鴨川',
 'JRタワー展望室T38':'JR塔展望室T38','北海道立文学館':'北海道立文學館','八窓庵・日本庭園':'八窓庵・日本庭園',
 '北海道大学植物園':'北海道大學植物園','北海道立アイヌ総合センター':'北海道立愛努綜合中心',
 '道新ホール':'道新廳','シアターキノ':'Theater Kino','ブラック・スライド・マントラ':'Black Slide Mantra',
 'TOHOシネマズすすきの':'TOHO影城薄野','札幌シネマフロンティア':'札幌Cinema Frontier',
 '快活CLUB 札幌狸小路店':'快活CLUB 札幌狸小路店','快活CLUB 札幌狸小路2号店':'快活CLUB 札幌狸小路2號店',
 '快活CLUB すすきの店':'快活CLUB 薄野店','快活CLUB 札幌駅南口店':'快活CLUB 札幌站南口店',
 '日之出ビル前（大通駅）':'日之出大樓前（大通站）'};
var FAC_EN={
 '三越':'Mitsukoshi','丸井今井':'Marui Imai','狸小路商店街':'Tanukikoji Shopping Arcade','時計台':'Clock Tower',
 'ステラプレイス':'Stellar Place','大丸':'Daimaru','MEGAドン・キホーテ狸小路本店':'MEGA Don Quijote Tanukikoji',
 'ドン・キホーテすすきの店':'Don Quijote Susukino','赤れんが庁舎':'Red Brick Government Building','北海道庁':'Hokkaido Government Office',
 '大通公園 噴水':'Odori Park Fountain','創成川公園':'Sosei River Park','大通公園西12丁目 バラ園':'Odori Park Rose Garden (Nishi 12)',
 '薄野交番':'Susukino Police Box','大通交番':'Odori Police Box','札幌駅前交番':'Sapporo Station Police Box','南三条交番':'Minami 3-jo Police Box',
 '豊平館':'Hoheikan','二条市場':'Nijo Market','札幌市天文台':'Sapporo City Observatory','菖蒲池':'Shobu Pond',
 'ベガスベガス':'Vegas Vegas','ベガスベガス狸小路店':'Vegas Vegas Tanukikoji','ベガスベガス札幌店':'Vegas Vegas Sapporo',
 'ひまわりタワー':'Himawari Tower','東急百貨店':'Tokyu Department Store','ニューオータニイン札幌':'New Otani Inn Sapporo',
 '赤れんがテラス':'Akarenga Terrace','日本生命札幌ビル':'Nissei Sapporo Building','北3条広場':'Kita 3-jo Plaza',
 '紀伊國屋書店':'Kinokuniya Bookstore','旧住友生命札幌ビル跡地':'Former Sumitomo Life Building site','アスティ45':'ASTY 45',
 '札幌グランドホテル':'Sapporo Grand Hotel','中央警察署':'Chuo Police Station','道銀ビル跡地（再開発中）':'Former Dogin Building site (redevelopment)',
 'ラウンドワンすすきの':'Round One Susukino','かに将軍 札幌本店':'Kani Shogun Sapporo',
 'フェアフィールド・バイ・マリオット札幌':'Fairfield by Marriott Sapporo','さっぽろ創世スクエア・hitaru':'Sapporo Sosei Square / hitaru',
 'カナモトホール':'Kanamoto Hall','インターコンチネンタル札幌':'InterContinental Sapporo','共済ホール':'Kyosai Hall',
 'ホテルモントレエーデルホフ札幌':'Hotel Monterey Edelhof Sapporo','札幌市役所':'Sapporo City Hall',
 '中央バス札幌ターミナル':'Chuo Bus Sapporo Terminal','サッポロファクトリー':'Sapporo Factory','鴨々川':'Kamo-Kamo River',
 'JRタワー展望室T38':'JR Tower Observatory T38','北海道立文学館':'Hokkaido Museum of Literature','八窓庵・日本庭園':'Hassokan / Japanese Garden',
 '北海道大学植物園':'Hokkaido University Botanic Garden','北海道立アイヌ総合センター':'Hokkaido Ainu Center',
 '道新ホール':'Doshin Hall','シアターキノ':'Theater Kino','ブラック・スライド・マントラ':'Black Slide Mantra',
 'TOHOシネマズすすきの':'TOHO Cinemas Susukino','札幌シネマフロンティア':'Sapporo Cinema Frontier',
 '快活CLUB 札幌狸小路店':'Kaikatsu CLUB Sapporo Tanukikoji','快活CLUB 札幌狸小路2号店':'Kaikatsu CLUB Sapporo Tanukikoji 2',
 '快活CLUB すすきの店':'Kaikatsu CLUB Susukino','快活CLUB 札幌駅南口店':'Kaikatsu CLUB Sapporo Station South Exit',
 '日之出ビル前（大通駅）':'Hinode Building (Odori Station)'};
var EN_PHRASES=[
 ['通路の通行時間は現地案内','passage hours: see signs on site'],['通道通行時間以現場告示為準','passage hours: see signs on site'],
 ['通行時間は現地案内','hours: see signs on site'],['500m美術館 照明','Sapporo Odori 500-m Underground Walkway Gallery lighting'],
 ['500m美術館照明','Sapporo Odori 500-m Underground Walkway Gallery lighting'],
 ['500m美術館','Sapporo Odori 500-m Underground Walkway Gallery'],
 ['サツドラ','SATUDORA'],['ツルハドラッグ','Tsuruha Drug'],['マツモトキヨシ','Matsumoto Kiyoshi'],
 ['コクミンドラッグ','Kokumin Drug'],['薬マツモトキヨシ','Matsumoto Kiyoshi'],
 ['北海道','Hokkaido'],['東急百貨店','Tokyu Department Store'],['東急','Tokyu'],
 ['改札の外のコンコース','concourse outside the gates'],['改札外のコンコース','concourse outside the gates'],
 ['三越前','in front of Mitsukoshi'],['駅事務室前','in front of the station office'],
 ['4プラ前','in front of 4PLA'],['北農ビル前','in front of Hokuno Building'],['グランドホテル前','in front of Sapporo Grand Hotel'],
 ['札幌グランドホテル','Sapporo Grand Hotel'],['木漏れ日の広場','Komorebi Plaza'],['木漏れ廣場','Komorebi Plaza'],
 ['札幌駅前通地下歩行空間','Sapporo Ekimae-dori Underground Walkway'],['札幌站前通地下步行空間','Sapporo Ekimae-dori Underground Walkway'],
 ['チ・カ・ホ','Chi-Ka-Ho'],['オーロラタウン','Aurora Town'],['ポールタウン','Pole Town'],['アピア','APIA'],
 ['さっぽろ創世スクエア','Sapporo Sosei Square'],['札幌創世廣場','Sapporo Sosei Square'],
 ['サッポロファクトリー','Sapporo Factory'],['札幌工廠','Sapporo Factory'],
 ['ココノ ススキノ','COCONO SUSUKINO'],['ココノ','COCONO'],['ススキノ','Susukino'],['すすきの','Susukino'],['薄野','Susukino'],
 ['狸小路商店街','Tanukikoji Shopping Arcade'],['狸小路','Tanukikoji'],
 ['大通公園','Odori Park'],['中島公園','Nakajima Park'],['創成川','Sosei River'],['鴨々川','Kamo-Kamo River'],
 ['南北線','Namboku Line'],['東西線','Tozai Line'],['東豊線','Toho Line'],['東豐線','Toho Line'],
 ['さっぽろ駅','Sapporo Station'],['札幌站（地鐵）','Sapporo Station (subway)'],['札幌駅','Sapporo Station'],['札幌站','Sapporo Station'],
 ['大通駅','Odori Station'],['大通站','Odori Station'],['すすきの駅','Susukino Station'],['薄野站','Susukino Station'],
 ['バスセンター前駅','Bus Center-mae Station'],['巴士中心前站','Bus Center-mae Station'],['バスセンター前','Bus Center-mae'],['巴士中心前','Bus Center-mae'],
 ['豊水すすきの','Hosui-Susukino'],['豐水薄野','Hosui-Susukino'],['西11丁目','Nishi 11-chome'],['麻生','Asabu'],['真駒内','Makomanai'],['真駒內','Makomanai'],['栄町','Sakaemachi'],['榮町','Sakaemachi'],['福住','Fukuzumi'],
 ['札幌','Sapporo'],['大通','Odori'],
 ['セブン銀行','Seven Bank'],['7-Eleven銀行','Seven Bank'],['ゆうちょ銀行','Japan Post Bank'],['郵局銀行','Japan Post Bank'],
 ['北洋銀行','Hokuyo Bank'],['イオン銀行','AEON Bank'],['AEON銀行','AEON Bank'],['ローソン銀行','Lawson Bank'],['LAWSON銀行','Lawson Bank'],
 ['三菱UFJ銀行','MUFG Bank'],['みずほ銀行','Mizuho Bank'],['瑞穗銀行','Mizuho Bank'],['北海道銀行','Hokkaido Bank'],
 ['サツドラ','SATUDORA'],['ツルハドラッグ','Tsuruha Drug'],['ツルハ','Tsuruha'],['鶴羽','Tsuruha'],
 ['薬マツモトキヨシ','Matsumoto Kiyoshi'],['マツモトキヨシ','Matsumoto Kiyoshi'],['松本清','Matsumoto Kiyoshi'],
 ['コクミンドラッグ','Kokumin Drug'],['コクミン','Kokumin'],['シティドラッグ','City Drug'],
 ['ドン・キホーテ','Don Quijote'],['唐吉訶德','Don Quijote'],['ステラプレイス','Stellar Place'],
 ['グランドホテル','Grand Hotel'],['大飯店','Grand Hotel'],['シタッテ札幌','Sitatte Sapporo'],['木漏れ日','Komorebi'],['オーロラ','Aurora'],['ファクトリー','Factory'],['シティドラッグ','City Drug'],['ミレド','miredo'],
 ['日之出ビル','Hinode Building'],['日之出大樓','Hinode Building'],['北農ビル','Hokuno Building'],['北農大樓','Hokuno Building'],
 ['小鳥の広場','Kotori no Hiroba'],['小鳥廣場','Kotori no Hiroba'],['木漏れ日の広場','Komorebi Plaza'],['木漏れ日廣場','Komorebi Plaza'],
 ['ギャラリーステラ','Gallery Stella'],['オーロラスクエア','Aurora Square'],['総合案内所','information desk'],['綜合服務台','information desk'],
 ['防災センター','Disaster Prevention Center'],['防災中心','Disaster Prevention Center'],
 ['定期券発売所','commuter pass office'],['定期票售票處','commuter pass office'],['駅事務室','station office'],['站務室','station office'],['駅員室','station office'],
 ['きっぷうりば','Ticket office'],['售票處','Ticket office'],['精算機・ICチャージ','Fare adjustment / IC card charge'],['補票機・IC加值','Fare adjustment / IC card charge'],
 ['お忘れ物・ご案内','Lost & found / Information'],['遺失物・詢問','Lost & found / Information'],
 ['案内所','Information'],['詢問處','Information'],['みどりの窓口','JR ticket office'],['綠色窗口','JR ticket office'],
 ['西改札口','West Gates'],['西剪票口','West Gates'],['北改札口','North Gates'],['北剪票口','North Gates'],['南改札口','South Gates'],['南剪票口','South Gates'],
 ['東改札口','East Gates'],['東剪票口','East Gates'],['改札口','gates'],['剪票口','gates'],['改札','gates'],
 ['のりば','platforms'],['月台','platforms'],['乗り場','stand'],['タクシー乗り場','TAXI'],
 ['地下鉄','Subway'],['地鐵','Subway'],['地下街','underground mall'],['地下道','underground walkway'],['地下歩道','underground walkway'],['地下步道','underground walkway'],
 ['連絡通路','connecting passage'],['連絡通道','connecting passage'],['連絡口','connecting entrance'],['出入口','entrance/exit'],
 ['専用口','dedicated entrance'],['專用入口','dedicated entrance'],['入口','entrance'],['出口','Exit'],
 ['南口広場','South Exit plaza'],['南口廣場','South Exit plaza'],['南口','South Exit'],['北口','North Exit'],['東口','East Exit'],['西口','West Exit'],
 ['地上へ','to street level'],['往地面','to street level'],['地上','street level'],['地面','street level'],
 ['直結','direct connection'],['直達','direct connection'],['直通','direct connection'],
 ['徒歩','walk'],['步行','walk'],['約','about '],['分',' min'],['分鐘',' min'],['時間','hours'],['通行','open'],
 ['大きなスーツケース可','large suitcases OK'],['可放大型行李箱','large suitcases OK'],
 ['大きなスーツケースが入るかは未確認','large suitcase fit unconfirmed'],['大型行李箱可否未確認','large suitcase fit unconfirmed'],
 ['多目的トイレ（車いす・オストメイト）','accessible toilet (wheelchair / ostomate)'],['多功能廁所（輪椅・人工肛門設備）','accessible toilet (wheelchair / ostomate)'],
 ['免税あり','tax-free'],['可免稅','tax-free'],['免税','tax-free'],['免稅','tax-free'],
 ['コインロッカー','Coin lockers'],['投幣置物櫃','Coin lockers'],['ロッカー','Lockers'],['置物櫃','Lockers'],
 ['トイレ','Toilets'],['廁所','Toilets'],['エレベーター','Elevators'],['電梯','Elevators'],
 ['ドラッグストア','Drugstores'],['藥妝店','Drugstores'],
 ['海外のカードが使える','overseas cards accepted'],['可用海外卡','overseas cards accepted'],
 ['改札の外','outside the gates'],['剪票口外','outside the gates'],['改札内','inside the gates'],['剪票口內','inside the gates'],
 ['大きな','large '],['大型','large '],['特大','extra-large '],['大サイズ','large size'],['目安','guide'],
 ['男女別と多目的トイレ','separate toilets and accessible toilets'],['男女廁與多功能廁所','separate toilets and accessible toilets'],
 ['か所',' places'],['處',' places'],['個',''],
 ['通れる時間','open'],['通行時間','open'],['平日・土曜','Mon-Sat'],['平日・週六','Mon-Sat'],['日曜・休日','Sun/holidays'],['週日・假日','Sun/holidays'],
 ['土日祝','Sat/Sun/holidays'],['週六日假日','Sat/Sun/holidays'],['土日','Sat/Sun'],['週六日','Sat/Sun'],['日祝','Sun/holidays'],['週日假日','Sun/holidays'],
 ['24時間','24 hours'],['24小時','24 hours'],['円',' yen'],['日圓',' yen'],
 ['階段','Stairs'],['樓梯','Stairs'],['エスカレーター','Escalator'],['電扶梯','Escalator'],['手扶梯','escalator'],
 ['方向','direction'],['方面','direction'],['行き','bound'],['往','for '],['へ',' '],['から',' from '],['まで',' to '],['経由','via '],['經','via '],
 ['近く','nearby'],['附近','nearby'],['付近','nearby'],['横','beside'],['旁','beside'],['隣','next to'],['前','in front'],['の中','inside'],['內','inside'],
 ['西側','west side'],['東側','east side'],['北側','north side'],['南側','south side'],['西端','west end'],['東端','east end'],
 ['この先左','ahead on the left'],['前方左側','ahead on the left'],['この先右','ahead on the right'],['前方右側','ahead on the right'],['この先','ahead'],
 ['先','ahead'],['交差点','intersection'],['十字路口','intersection'],['交番','police box'],['派出所','police box'],
 ['ホテル','Hotel'],['飯店','Hotel'],['ビル','Building'],['大樓','Building'],['本店','Main Store'],['店','store'],
 ['公園','Park'],['市場','Market'],['神社','Shrine'],['学校','School'],['病院','Hospital'],['銀行','Bank'],
 ['郵便局','Post Office'],['中央郵便局','Central Post Office'],['中央郵局','Central Post Office'],
 ['警察署','Police Station'],['市役所','City Hall'],['市政府','City Hall'],['図書館','Library'],['圖書館','Library'],
 ['美術館','Museum'],['博物館','Museum'],['展望室','Observatory'],['展望台','Observatory'],['噴水','Fountain'],['噴泉','Fountain'],
 ['バラ園','Rose Garden'],['玫瑰園','Rose Garden'],['庭園','Garden'],['植物園','Botanic Garden'],['文学館','Museum of Literature'],['文學館','Museum of Literature'],
 ['天文台','Observatory'],['シネマ','Cinema'],['影城','Cinema'],['ホール','Hall'],['スクエア','Square'],['廣場','Plaza'],['広場','Plaza'],
 ['タワー','Tower'],['センター','Center'],['中心','Center'],['ターミナル','Terminal'],['總站','Terminal'],
 ['バスセンター','Bus Center'],['巴士中心','Bus Center'],['空港','Airport'],['庁舎','Government Building'],['廳舍','Government Building'],['庁','Government Office'],['廳','Government Office'],
 ['百貨店','Department Store'],['書店','Bookstore'],['市場','Market'],['横丁','Yokocho'],['橫丁','Yokocho'],
 ['地下','underground '],['通路','passage'],['通道','passage'],['店舗','shops'],['店舖','shops'],['飲食','restaurants'],['餐飲','restaurants'],
 ['照明','lights'],['現地案内','see signs on site'],['現場告示為準','see signs on site'],['以現場告示為準','see signs on site'],
 ['未確認','unconfirmed'],['未確認です','unconfirmed'],['公式','official'],['官網','official site'],
 ['雪の日は','On snowy days, take '],['下雪天搭','On snowy days, take '],['雪なし','no snow'],['不用走雪地','no snow'],
 ['出てすぐ','right outside'],['出口旁邊','right outside'],['すぐ','right there'],['頃','around '],['點左右',' or so'],
 ['地下街通行は23時頃まで','underground mall open until around 23:00'],['地下街通行至23點左右','underground mall open until around 23:00'],
 ['公式交通資訊','official access information'],['各飯店官方交通資訊（地址・最近出口）','Official hotel access pages (address / nearest exit)'],
 ['出典（公式）：','Sources (official): '],['資料來源（官方）：','Sources (official): '],['出處（官方資料）','Sources (official)'],
 ['札幌市交通事業振興公社','Sapporo City Transportation Promotion Corporation'],['さっぽろ地下街','Sapporo Chikagai'],['札幌地下街','Sapporo Chikagai'],
 ['札幌市交通局','Sapporo City Transportation Bureau'],['札幌市','City of Sapporo'],['JR北海道','JR Hokkaido'],['JRタワー','JR Tower'],
 ['らくらくおでかけネット','Rakuraku Odekake Net'],['セブン銀行','Seven Bank'],
 ['マツキヨ','Matsukiyo'],['オーロラ','Aurora'],['大王','Daio'],['ファクトリー','Factory'],['シティドラッグ','City Drug'],['出口の方','exit direction'],
 ['大丸','Daimaru'],['イランカラプテ像','Irankarapte statue'],['人魚姫の像','Little Mermaid statue'],
 ['白いオブジェ「妙夢」','White sculpture "Myomu"'],['エスタ','ESTA'],['アイヌ空間','Ainu space'],['改 札','Gates'],
 ['さっぽろ','Sapporo'],['市電','tram'],['停留場','stop'],['のりかえ','transfer'],['三越','Mitsukoshi'],
 ['本館','main building'],['地下鉄口','subway entrance'],['丸井今井','Marui Imai'],['大通館','Odori Building'],
 ['小鳥のひろば','Kotori no Hiroba'],['玄関','entrance'],['玉光堂','Gyokkodo'],['文教堂','Bunkyodo'],
 ['すすきのの2次会に特化した公式LINEはじめました','Official LINE for after-party spots (second venue) in Susukino'],
 ['十字街','Jujigai'],['ホーム','platform'],['リスト','list'],['キャッシュサービスコーナー','cash service corner'],
 ['ATMコーナー','ATM corner'],['コーナー','corner'],['ローソン','Lawson'],['手前','before'],['4プラ','4PLA'],
 ['バリアフリー','barrier-free'],['車いす','wheelchair'],['オストメイト','ostomate'],['ベビーベッド','baby bed'],
 ['地上に出るエレベーターはここだけ','the only elevator to street level at this station'],
 ['地上に出るエレベーターがありません','have no elevator to street level'],
 ['イースト','East'],['フロンティア館','Frontier Building'],['側','side'],['間','between'],['線','Line'],
 ['「免税あり」はサツドラ公式に書いてある店です。ほかのチェーンの免税は、お店で確認してください。','"Tax-free" marks stores listed as tax-free on the official SATUDORA site. For other chains, please check in store.'],
 ['⌄ リストを引っ込める','⌄ Hide the list'],['⌄ 引っ込める','⌄ Hide'],
 ['地下で歩ける範囲を見る','See where you can walk underground'],['地下で歩ける範囲','Underground walking area'],
 ['地下道はここまで（南は地上／地下鉄）','Underground walkway ends here (south: street level / subway)'],
 ['地下道到此為止（往南走地面／搭地鐵）','Underground walkway ends here (south: street level / subway)'],
 ['地下道はここまで','Underground walkway ends here'],['地下道到此為止','Underground walkway ends here'],
 ['東豊線連絡','Toho Line connection'],['東豐線連絡','Toho Line connection'],['金色','Gold'],['緑破線','green dashed line'],['綠虛線','green dashed line'],
 ['歩けない','cannot walk'],['不可步行','cannot walk'],['コンコース','concourse'],['大廳','concourse'],
 ['創世スクエア','Sosei Square'],['創世廣場','Sosei Square'],['連絡','connection'],['連絡口','connecting entrance'],
 ['から直結','direct connection'],['西側の階段から地上へ','west stairs up to street level'],['駅から徒歩','from the station, walk'],
 ['シタッテ札幌経由','via Sitatte Sapporo'],['チ・カ・ホ経由','via Chi-Ka-Ho'],['ポールタウン経由','via Pole Town'],
 ['上がればアーケード','up to the arcade'],['上がれば噴水','up to the fountain'],['上がれば公園','up to the park'],['上がればテレビ塔','up to the TV Tower'],
 ['豊水すすきの駅','Hosui-Susukino Station'],['中島公園駅','Nakajima-koen Station'],['幌平橋駅','Horohirabashi Station'],['西11丁目駅','Nishi 11-chome Station'],
 ['徒歩分は公式記載なし','walking time not stated on the official page'],['徒歩分は公式表記に差あり','official walking times differ'],
 ['交差点を右折して直進','turn right at the intersection and go straight'],['館内エレベーターでロビーへ','elevator inside the building to the lobby'],
 ['外に出ずに着く','arrive without going outside'],['上がれば','up to'],['アーケード','arcade'],['テレビ塔','TV Tower'],['中央バス','Chuo Bus'],
 ['荷物は','luggage:'],['荷物','luggage'],['ピヴォ','PIVOT'],['右方向','to the right'],['左方向','to the left'],['左','left'],['右','right'],['館',' building'],
 ['駅','Station'],['東','East'],['西','West'],['南','South'],['北','North'],
 ['より','from'],['は',' '],['を',' '],['に',' '],['で',' '],['の',' '],['が',' '],['も',' '],['と','and'],
];
EN_PHRASES.sort(function(a,b){return b[0].length-a[0].length;});
function trEn(s){
 if(s==null)return s;s=String(s);
 if(EN_EXACT[s])return EN_EXACT[s];
 if(FAC_EN[s])return FAC_EN[s];
 s=s.replace(/大通駅(\d+)番出口から大通公園西(\d+)丁目/g,'Odori Park Nishi $2-chome, from Odori Station Exit $1')
    .replace(/地下から(\d+)番出口/g,'Exit $1 from the underground walkway')
    .replace(/(\d+)・(\d+)・(\d+)番出口/g,'Exits $1, $2 and $3')
    .replace(/(\d+)・(\d+)番出口/g,'Exits $1 and $2')
    .replace(/(\d+)番・(\d+[A-Z])番出口/g,'Exits $1 and $2').replace(/(\d+)・(\d+[A-Z])番出口/g,'Exits $1 and $2')
    .replace(/丁目(\d)/g,'-chome $1')
    .replace(/、/g,', ').replace(/。/g,'. ').replace(/＝/g,' = ')
    .replace(/地下(\d+)階/g,'B$1').replace(/地下(\d+)樓/g,'B$1')
    .replace(/地上(\d+)階/g,'$1F').replace(/(\d+)階/g,'$1F').replace(/(\d+)樓/g,'$1F')
    .replace(/(\d+)番出口の方/g,'towards Exit $1').replace(/(\d+B)番出口/g,'Exit $1').replace(/(\d+)番出口/g,'Exit $1').replace(/特大(\d+)口/g,'extra-large $1 lockers').replace(/大(\d+)口/g,'large $1 lockers').replace(/(\d+)號出口/g,'Exit $1')
    .replace(/(\d+)號・(\d+[A-Z])號出口/g,'Exits $1 and $2').replace(/(\d+)號・(\d+)號出口/g,'Exits $1 and $2')
    .replace(/(\d+)番出入口/g,'Entrance/Exit $1').replace(/(\d+)號出入口/g,'Entrance/Exit $1')
    .replace(/(\d+)番/g,'No. $1').replace(/(\d+)號/g,'No. $1')
    .replace(/へ徒歩約(\d+)分/g,', about $1 min walk').replace(/へ徒歩(\d+)分/g,', $1 min walk').replace(/徒歩約(\d+)〜(\d+)分/g,'about $1-$2 min walk').replace(/徒歩約(\d+)分/g,'about $1 min walk').replace(/徒歩(\d+)分/g,'$1 min walk')
    .replace(/步行約(\d+)分鐘/g,'about $1 min walk').replace(/步行(\d+)分鐘/g,'$1 min walk')
    .replace(/約(\d+)分/g,'about $1 min').replace(/約(\d+)分鐘/g,'about $1 min')
    .replace(/北(\d+)条西(\d+)丁目/g,'Kita $1-jo Nishi $2-chome').replace(/北(\d+)條西(\d+)丁目/g,'Kita $1-jo Nishi $2-chome')
    .replace(/南(\d+)条西(\d+)丁目/g,'Minami $1-jo Nishi $2-chome').replace(/南(\d+)條西(\d+)丁目/g,'Minami $1-jo Nishi $2-chome')
    .replace(/北(\d+)条東(\d+)丁目/g,'Kita $1-jo Higashi $2-chome').replace(/北(\d+)條東(\d+)丁目/g,'Kita $1-jo Higashi $2-chome')
    .replace(/南(\d+)条東(\d+)丁目/g,'Minami $1-jo Higashi $2-chome').replace(/南(\d+)條東(\d+)丁目/g,'Minami $1-jo Higashi $2-chome')
    .replace(/北(\d+)条西(\d+)/g,'Kita $1-jo Nishi $2').replace(/南(\d+)条西(\d+)/g,'Minami $1-jo Nishi $2')
    .replace(/北(\d+)条東(\d+)/g,'Kita $1-jo Higashi $2').replace(/南(\d+)条東(\d+)/g,'Minami $1-jo Higashi $2')
    .replace(/大通西(\d+)丁目/g,'Odori Nishi $1-chome').replace(/大通西(\d+)/g,'Odori Nishi $1')
    .replace(/西(\d+)丁目/g,'Nishi $1-chome').replace(/東(\d+)丁目/g,'Higashi $1-chome')
    .replace(/北(\d+)条/g,'Kita $1-jo').replace(/南(\d+)条/g,'Minami $1-jo')
    .replace(/北(\d+)條/g,'Kita $1-jo').replace(/南(\d+)條/g,'Minami $1-jo')
    .replace(/(\d+)丁目/g,'$1-chome').replace(/(\d+)条/g,'$1-jo').replace(/(\d+)條/g,'$1-jo');
 s=s.replace(/([^\s　]+)と([^\s　]+)の間/g,' between $1 and $2 ')
    .replace(/([^\s　]+)の横/g,' beside $1 ').replace(/([^\s　]+)の隣/g,' next to $1 ')
    .replace(/([^\s　]+)の手前/g,' before $1 ')
    .replace(/([^\s　]+)の付近/g,' near $1 ').replace(/([^\s　]+)付近/g,' near $1 ')
    .replace(/([^\s　]+)の近く/g,' near $1 ');
 for(var i=0;i<EN_PHRASES.length;i++)s=s.split(EN_PHRASES[i][0]).join(' '+EN_PHRASES[i][1]+' ');
 s=s.replace(/・/g,' / ').replace(/（/g,' (').replace(/）/g,') ').replace(/，/g,', ').replace(/／/g,' / ')
    .replace(/\s+/g,' ').replace(/ ([,.])/g,'$1').replace(/\( /g,'(').replace(/ \)/g,')').trim();
 s=s.replace(/Exit near (\d+[A-Z]?)/g,'near Exit $1').replace(/Entrance\/Exit near (\d+)/g,'near Entrance/Exit $1')
    .replace(/before \(([^)]+) entrance\)/g,'(before the $1 entrance)').replace(/，/g,', ')
    .replace(/^(.+?) from (about \d+ min walk|\d+ min walk)$/,'$2 from $1')
    .replace(/\s+([,.])/g,'$1').replace(/\s+/g,' ').trim();
 if(/^[a-z]/.test(s))s=s.charAt(0).toUpperCase()+s.slice(1);
 return s;}
var ZH_PHRASES=[
 ['木漏れ日の広場','林間陽光廣場'],['木漏れ日','Komorebi'],['オーロラ','Aurora'],['ファクトリー','Factory'],['シティドラッグ','City Drug'],
 ['チ・カ・ホ','札幌站前大道地下步行街（Chi-Ka-Ho）'],['オーロラタウン','極光城（Aurora Town）'],['ポールタウン','北極城（Pole Town）'],['アピア','APIA'],
 ['さっぽろ創世スクエア','札幌創世廣場'],['サッポロファクトリー','札幌工廠'],['すすきの','薄野'],['ススキノ','薄野'],
 ['さっぽろ駅','札幌站'],['札幌駅','札幌站'],['大通駅','大通站'],['バスセンター前駅','巴士中心前站'],['バスセンター','巴士中心'],
 ['南北線','南北線'],['東西線','東西線'],['東豊線','東豐線'],['地下鉄','地鐵'],['改札口','剪票口'],['改札','剪票口'],['のりば','月台'],
 ['ホテル','飯店'],['ビル','大樓'],['スクエア','廣場'],['プラザ','廣場'],['タワー','塔'],['センター','中心'],['ターミナル','總站'],
 ['ステラプレイス','Stellar Place'],['ドン・キホーテ','唐吉訶德'],['サツドラ','SATUDORA'],['ツルハドラッグ','鶴羽藥妝'],['ツルハ','鶴羽'],
 ['薬マツモトキヨシ','松本清藥妝'],['マツモトキヨシ','松本清'],['コクミンドラッグ','KOKUMIN藥妝'],['コクミン','KOKUMIN'],['セブン銀行','7-Eleven銀行'],
 ['ゆうちょ銀行','郵局銀行'],['イオン銀行','AEON銀行'],['ローソン銀行','LAWSON銀行'],['ローソン','LAWSON'],
 ['シタッテ札幌','Sitatte Sapporo'],['木漏れ日','Komorebi'],['オーロラ','Aurora'],['ファクトリー','Factory'],['シティドラッグ','City Drug'],['ミレド','miredo'],['グランドホテル','格蘭大飯店'],
 ['庁舎','廳舍'],['庁','廳'],['広場','廣場'],['図書館','圖書館'],['文学館','文學館'],['噴水','噴泉'],['バラ園','玫瑰園'],
 ['シネマ','影城'],['ホール','廳'],['交番','派出所'],['駅','站'],['条','條'],['徒歩','步行'],['分','分鐘'],
 ['直結','直達'],['専用口','專用入口'],['階段','樓梯'],['エスカレーター','電扶梯'],['タクシー乗り場','計程車招呼站'],
 ['大きなスーツケース可','可放大型行李箱'],['多目的トイレ','多功能廁所'],['トイレ','廁所'],['エレベーター','電梯'],
 ['コインロッカー','投幣置物櫃'],['ロッカー','置物櫃'],['ドラッグストア','藥妝店'],['免税あり','可免稅'],
 ['地下歩道','地下步道'],['連絡通路','連絡通道'],['総合案内所','綜合服務台'],['案内所','詢問處'],['駅事務室','站務室'],['駅員室','站務室'],
 ['きっぷうりば','售票處'],['精算機・ICチャージ','補票機・IC加值'],['お忘れ物・ご案内','遺失物・詢問'],
 ['みどりの窓口','綠色窗口'],['方向','方向'],['方面','方向'],['地上へ','往地面'],['交差点','十字路口'],
 ['出てすぐ','出口旁邊'],['未確認','未確認'],['公式','官方'],['札幌','札幌'],['大通','大通']];
ZH_PHRASES.sort(function(a,b){return b[0].length-a[0].length;});
function trZh(s){
 if(s==null)return s;s=String(s);
 if(FAC_ZH[s])return FAC_ZH[s];
 s=s.replace(/(\d+)番出口/g,'$1號出口').replace(/(\d+)番出入口/g,'$1號出入口').replace(/(\d+)番/g,'$1號')
    .replace(/地下(\d+)階/g,'地下$1樓').replace(/(\d+)階/g,'$1樓')
    .replace(/徒歩約(\d+)分/g,'步行約$1分鐘').replace(/徒歩(\d+)分/g,'步行$1分鐘').replace(/約(\d+)分/g,'約$1分鐘');
 for(var i=0;i<ZH_PHRASES.length;i++)s=s.split(ZH_PHRASES[i][0]).join(ZH_PHRASES[i][1]);
 return s;}

// Korean: route sentences are built in Korean word order from the
// Japanese patterns (station -> exit -> hotel, walk minutes, direct
// connection), not word-for-word substitution. Hotel names stay in
// English (no confirmed official Korean names); station names use
// the official Korean line-map spellings.
var KO_EXACT={'駅直結':'역 직결','地下直結':'지하 직결', // short hotel-label tags (v219)

 'JRタワーホテル日航札幌 入口':'JR Tower Hotel Nikko Sapporo 입구',
 '北海道ビル':'홋카이도 빌딩','東急':'도큐','りそな銀行':'리소나은행','大通ビッセ':'오도리 BISSE',
 'ヒューリックスクエア札幌':'훌릭 스퀘어 삿포로','札幌国際ビル・北海道林業会館':'삿포로 국제 빌딩 · 홋카이도 임업회관',
 '閉鎖中（2024年8月3日から）':'폐쇄 중 (2024년 8월 3일부터)','時計台・市役所':'시계탑 · 시청',
 '札幌ノースプラザ':'삿포로 노스 플라자','大同生命ビル miredo':'다이도생명 빌딩 miredo',
 '大同生命札幌ビル miredo':'다이도생명 삿포로 빌딩 miredo','朝日生命ビル・敷島ビル':'아사히생명 빌딩 · 시키시마 빌딩','朝日生命ビル':'아사히생명 빌딩',
 '敷島ビル':'시키시마 빌딩','井門札幌ビル':'이몬 삿포로 빌딩','北一条地下駐車場':'기타1조 지하 주차장',
 'サンメモリアビル':'선 메모리아 빌딩','出口22 サンメモリアビル ↓':'22번 출구 선 메모리아 빌딩 ↓',
 '北3条広場・道庁':'기타3조 광장 · 홋카이도청','北3条広場・赤れんが庁舎':'기타3조 광장 · 붉은 벽돌 청사',
 '大通ビッセ・大通公園':'오도리 BISSE · 오도리 공원','北海道庁・D-LIFEPLACE札幌ビル':'홋카이도청 · D-LIFEPLACE 삿포로 빌딩',
 '北4条西4丁目 伊藤・加藤共同ビル':'기타4조 니시4초메 이토 · 가토 공동 빌딩',
 '北4条西4丁目 伊藤ビル':'기타4조 니시4초메 이토 빌딩','JR札幌病院':'JR 삿포로 병원',
 'この先左':'앞에서 왼쪽으로','この先右':'앞에서 오른쪽으로',
 '4丁目十字街出入口':'4초메 십자로 출입구',
 '案内の詳細を開閉':'안내 상세 열기/닫기',
 '⌄ リストを引っ込める':'⌄ 목록 접기','リストを引っ込める':'목록 접기',
 '地下で歩ける範囲を見る':'지하로 걸을 수 있는 범위 보기',
 '地下で歩ける範囲':'지하로 걸을 수 있는 범위',
 '駅直結・東改札から徒歩約3分':'역 직결 · 동쪽 개찰구에서 도보 약 3분',
 '地下直結・外に出ずに着く':'지하 직결 · 밖에 나가지 않고 도착',
 '500m美術館':'삿포로 오도리 500m 지하보도 갤러리',
 '西2丁目地下歩道':'니시2초메 지하보도',
 '大通30・西2丁目地下歩道':'오도리 30번 출구 · 니시2초메 지하보도',
 'さっぽろ創世スクエア':'삿포로 소세이 스퀘어',
 '東豊線さっぽろ駅':'삿포로역 (도호선)','さっぽろ駅':'삿포로역',
 '大通駅':'오도리역','すすきの駅':'스스키노역','札幌駅':'삿포로역',
 'バスセンター前駅':'바스센타마에역','バスセンター':'바스센타마에',
 'イルミネーション':'일루미네이션','クリスマス市':'크리스마스 마켓',
 'ホワイトイルミネーション 大通':'삿포로 화이트 일루미네이션 오도리',
 'ミュンヘン・クリスマス市':'뮌헨 크리스마스 마켓',
 '三越':'미쓰코시','丸井今井':'마루이 이마이','狸小路商店街':'다누키코지 상점가',
 '時計台':'시계탑','ステラプレイス':'스텔라플레이스','大丸':'다이마루',
 'MEGAドン・キホーテ狸小路本店':'메가 돈키호테 다누키코지 본점',
 'ドン・キホーテすすきの店':'돈키호테 스스키노점',
 '赤れんが庁舎':'붉은 벽돌 청사','北海道庁':'홋카이도청',
 '大通公園 噴水':'오도리 공원 분수','創成川公園':'소세이강 공원',
 '大通公園西12丁目 バラ園':'오도리 공원 니시12초메 장미원',
 '薄野交番':'스스키노 파출소','大通交番':'오도리 파출소',
 '札幌駅前交番':'삿포로역 앞 파출소','南三条交番':'미나미3조 파출소',
 '豊平館':'호헤이칸','二条市場':'니조 시장','札幌市天文台':'삿포로시 천문대',
 '菖蒲池':'쇼부 연못','ベガスベガス':'베가스베가스',
 'ベガスベガス狸小路店':'베가스베가스 다누키코지점','ベガスベガス札幌店':'베가스베가스 삿포로점',
 'ひまわりタワー':'히마와리 타워','東急百貨店':'도큐 백화점',
 'ニューオータニイン札幌':'뉴오타니 인 삿포로','赤れんがテラス':'아카렌가 테라스',
 '日本生命札幌ビル':'일본생명 삿포로 빌딩','北3条広場':'기타3조 광장',
 '紀伊國屋書店':'기노쿠니야 서점','旧住友生命札幌ビル跡地':'옛 스미토모생명 삿포로 빌딩 부지',
 'アスティ45':'아스티 45','札幌グランドホテル':'삿포로 그랜드 호텔',
 '中央警察署':'중앙경찰서','道銀ビル跡地（再開発中）':'도긴 빌딩 부지 (재개발 중)',
 'ラウンドワンすすきの':'라운드원 스스키노','かに将軍 札幌本店':'카니 쇼군 삿포로 본점',
 'フェアフィールド・バイ・マリオット札幌':'페어필드 바이 메리어트 삿포로',
 'さっぽろ創世スクエア・hitaru':'삿포로 소세이 스퀘어 · hitaru',
 'カナモ토ホール':'카나모토 홀','インターコンチネンタル札幌':'인터컨티넨탈 삿포로',
 '共済ホール':'공제 홀','ホテルモントレエーデルホフ札幌':'호텔 몬트레 에델호프 삿포로',
 '札幌市役所':'삿포로 시청','中央バス札幌ターミナル':'중앙버스 삿포로 터미널',
 'サッポロファクトリー':'삿포로 팩토리','鴨々川':'카모카모강',
 'JRタワー展望室T38':'JR타워 전망실 T38','北海道立文学館':'홋카이도립 문학관',
 '八窓庵・日本庭園':'핫소안 · 일본 정원','北海道大学植物園':'홋카이도대학 식물원',
 '北海道立アイヌ総合センター':'홋카이도립 아이누 종합센터',
 '道新ホール':'도신 홀','シアターキノ':'시어터 키노',
 'ブラック・スライド・マントラ':'블랙 슬라이드 만트라',
 'TOHOシネマズすすきの':'TOHO 시네마즈 스스키노',
 '札幌シネマフロンティア':'삿포로 시네마 프론티어',
 '快活CLUB 札幌狸小路店':'카이카쓰 CLUB 삿포로 다누키코지점',
 '快活CLUB 札幌狸小路2号店':'카이카쓰 CLUB 삿포로 다누키코지 2호점',
 '快活CLUB すすきの店':'카이카쓰 CLUB 스스키노점',
 '快活CLUB 札幌駅南口店':'카이카쓰 CLUB 삿포로역 남쪽 출구점',
 '日之出ビル前（大通駅）':'히노데 빌딩 앞 (오도리역)',
 '百貨店':'백화점','商業施設':'상업시설','博物館':'박물관','官公庁':'관공서',
 '庭園':'정원','交番・警察':'파출소 · 경찰','観光名所':'관광 명소',
 '劇場・ホール':'극장 · 홀','書店':'서점','水族館':'수족관','展望台':'전망대',
 '映画館':'영화관','屋外アート':'야외 아트','量販店':'대형 할인점'};
var KO_PHRASES=[
 ['札幌駅前通地下歩行空間','삿포로역 앞 지하보행공간'],
 ['チ・カ・ホ','치카호'],['オーロラタウン','오로라타운'],['ポールタウン','폴타운'],
 ['アピア','아피아 '],['さっぽろ創世スクエア','삿포로 소세이 스퀘어'],
 ['創世スクエア','소세이 스퀘어'],['サッポロファクトリー','삿포로 팩토리'],
 ['ココノ ススキノ','COCONO SUSUKINO'],['すすきの','스스키노'],['ススキノ','스스키노'],
 ['狸小路商店街','다누키코지 상점가'],['狸小路','다누키코지'],
 ['大通公園','오도리 공원'],['中島公園駅','나카지마코엔역'],['中島公園','나카지마 공원'],
 ['幌平橋駅','호로히라바시역'],['豊水すすきの駅','호스이스스키노역'],
 ['豊水すすきの','호스이스스키노'],['西11丁目駅','니시11초메역'],
 ['南北線','난보쿠선'],['東西線','도자이선'],['東豊線','도호선'],
 ['JR札幌駅','JR 삿포로역'],['さっぽろ駅','삿포로역'],['札幌駅','삿포로역'],
 ['大通駅','오도리역'],['すすきの駅','스스키노역'],
 ['バスセンター前駅','바스센타마에역'],['バスセンター前','바스센타마에'],
 ['バスセンター','바스센타마에'],['中央バス','중앙버스'],
 ['札幌','삿포로'],['大通','오도리'],
 ['西改札口','서쪽 개찰구'],['北改札口','북쪽 개찰구'],['南改札口','남쪽 개찰구'],
 ['東改札口','동쪽 개찰구'],['西改札','서쪽 개찰구'],['東改札','동쪽 개찰구'],
 ['北改札','북쪽 개찰구'],['南改札','남쪽 개찰구'],['改札口','개찰구'],['改札','개찰구'],
 ['地下鉄','지하철'],['地下街','지하상가'],['地下道','지하보도'],['地下歩道','지하보도'],
 ['連絡通路','연결통로'],['連絡口','연결 입구'],['専用口','전용 입구'],
 ['出入口','출입구'],['入口','입구'],['出口','출구'],
 ['南口広場','남쪽 출구 광장'],['南口','남쪽 출구'],['北口','북쪽 출구'],
 ['東口','동쪽 출구'],['西口','서쪽 출구'],
 ['コンコース','대합실'],['のりば','승강장'],
 ['大きなスーツケースが入るかは未確認','큰 캐리어가 들어가는지는 미확인'],
 ['大きなスーツケース可','큰 캐리어 가능'],
 ['多目的トイレ（車いす・オストメイト）','다목적 화장실 (휠체어 · 오스토메이트)'],
 ['多目的トイレ','다목적 화장실'],['男女別と多目的トイレ','남녀 화장실과 다목적 화장실'],
 ['車いす','휠체어'],['オストメイト','오스토메이트'],['ベビーベッド','아기 침대'],
 ['バリアフリー','배리어프리'],
 ['セブン銀行','세븐은행 '],['ゆうちょ銀行','유초은행 '],['イオン銀行','이온은행 '],
 ['北洋銀行','호쿠요은행 '],['三菱UFJ銀行','미쓰비시UFJ은행'],['みずほ銀行','미즈호은행'],
 ['ローソン銀行','로손은행'],['ローソン','로손'],
 ['サツドラ','사쓰도라 '],['ツルハドラッグ','쓰루하 드럭'],['ツルハ','쓰루하'],
 ['薬マツモトキヨシ','마쓰모토키요시'],['マツモトキヨシ','마쓰모토키요시'],
 ['コクミンドラッグ','고쿠민 드럭'],['コクミン','고쿠민'],['シティドラッグ','시티 드럭'],
 ['ドン・キホーテ','돈키호테'],['ステラプレイス','스텔라플레이스'],
 ['シタッテ札幌','시탓테 삿포로'],['ミレド','미레도'],['ピヴォ','피보'],
 ['木漏れ日の広場','고모레비 광장'],['小鳥の広場','고토리 광장'],
 ['オーロラスクエア','오로라 스퀘어'],['ギャラリーステラ','갤러리 스텔라'],
 ['総合案内所','종합 안내소'],['案内所','안내소'],['防災センター','방재센터'],
 ['定期券発売所','정기권 판매소'],['駅事務室','역무실'],['駅員室','역무실'],
 ['きっぷうりば','매표소'],['精算機・ICチャージ','정산기 · IC 충전'],
 ['お忘れ物・ご案内','분실물 · 안내'],['みどりの窓口','JR 매표소'],
 ['キャッシュサービスコーナー','ATM 코너'],['ATMコーナー','ATM 코너'],['コーナー','코너'],
 ['コインロッカー','코인 로커'],['ロッカー','로커'],['トイレ','화장실'],
 ['エレベーター','엘리베이터'],['エスカレーター','에스컬레이터'],['階段','계단'],
 ['ドラッグストア','드럭스토어'],['免税あり','면세 가능'],['免税','면세'],
 ['海外のカードが使える','해외 카드 사용 가능'],
 ['札幌市交通事業振興公社','삿포로시 교통사업진흥공사'],
 ['さっぽろ地下街','삿포로 지하상가'],['札幌市交通局','삿포로시 교통국'],
 ['JR北海道','JR 홋카이도'],['JRタワー','JR타워'],
 ['らくらくおでかけネット','라쿠라쿠 오데카케 넷'],
 ['出典（公式）：','출처 (공식): '],['公式','공식'],
 ['通路の通行時間は現地案内','통로 통행 시간은 현지 안내 확인'],
 ['通行時間は現地案内','통행 시간은 현지 안내 확인'],['現地案内','현지 안내 확인'],
 ['通れる時間','통행 가능 시간'],['通行','통행'],['店舗','점포'],['飲食','음식점'],
 ['照明','조명'],['500m美術館','삿포로 오도리 500m 지하보도 갤러리'],['美術館','미술관'],
 ['交差点を右折して直進','교차로에서 우회전해 직진'],
 ['館内エレベーターでロビーへ','건물 내 엘리베이터로 로비로'],
 ['上がればアーケード','올라가면 아케이드'],['上がれば噴水','올라가면 분수'],
 ['上がれば公園','올라가면 공원'],['上がればテレビ塔','올라가면 TV타워'],
 ['上がれば中央バス札幌ターミナル','올라가면 중앙버스 삿포로 터미널'],
 ['西へ徒歩','서쪽으로 도보'],['東へ徒歩','동쪽으로 도보'],['上がれば','올라가면 '],['アーケード','아케이드'],['テレビ塔','TV타워'],['噴水','분수'],
 ['出てすぐ','나가면 바로'],['雪なし','눈길 없음'],
 ['徒歩分は公式記載なし','도보 시간은 공식 표기 없음'],
 ['徒歩分は公式表記に差あり','도보 시간은 공식 표기에 차이 있음'],
 ['地下街通行は23時頃まで','지하상가 통행은 23시경까지'],
 ['交差点','교차로'],['右折','우회전'],['直進','직진'],['ロビー','로비'],
 ['荷物は','짐은 '],['荷物','짐'],
 ['地下道はここまで','지하보도는 여기까지'],
 ['南は地上／地下鉄','남쪽은 지상 / 지하철'],
 ['大通駅西側コンコース','오도리역 서쪽 대합실'],
 ['金色＝地下直結','금색 = 지하 직결'],['緑破線＝地下鉄（歩けない）','초록 점선 = 지하철 (걸을 수 없음)'],
 ['東豊線連絡','도호선 연결'],
 ['雪の日は','눈 오는 날은 '],['外に出ずに着く','밖에 나가지 않고 도착'],
 ['地下で歩ける範囲を見る','지하로 걸을 수 있는 범위 보기'],
 ['地下で歩ける範囲','지하로 걸을 수 있는 범위'],
 ['直結','직결'],['徒歩','도보'],['約','약 '],
 ['方向','방향'],['方面','방면'],['近く','근처'],['付近','부근'],
 ['横','옆'],['隣','옆'],['手前','앞쪽'],['前','앞'],
 ['西側','서쪽'],['東側','동쪽'],['北側','북쪽'],['南側','남쪽'],
 ['西端','서쪽 끝'],['東端','동쪽 끝'],
 ['ホテル','호텔'],['ビル','빌딩'],['公園','공원'],['市場','시장'],
 ['銀行','은행'],['郵便局','우체국'],['交番','파출소'],['広場','광장'],
 ['タワー','타워'],['センター','센터'],['ターミナル','터미널'],
 ['スクエア','스퀘어'],['ホール','홀'],['店','점'],
 ['地下','지하 '],['地上','지상'],['通路','통로'],['未確認','미확인'],
 ['元祖さっぽろラーメン横丁','간소 삿포로 라멘 요코초'],['元祖 さっぽろ','간소 삿포로'],
 ['ラーメン横丁','라멘 요코초'],['大丸札幌店','다이마루 삿포로점'],['さっぽろテレビ塔','삿포로 TV타워'],
 ['驚安の殿堂','돈키호테'],['MEGAドンキ','메가 돈키'],['札幌パークホテル','삿포로 파크 호텔'],
 ['ライラックスクエア','라일락 스퀘어'],['札幌ダイビル（工事中）','삿포로 다이빌딩 (공사 중)'],
 ['旧住友生命札幌ビル跡地（再開発予定）','옛 스미토모생명 삿포로 빌딩 부지 (재개발 예정)'],
 ['札幌東急REIホテル','삿포로 도큐 REI 호텔'],['ホテルリソルトリニティ札幌','호텔 리솔 트리니티 삿포로'],
 ['三井ガーデンホテル札幌ウエスト','미쓰이 가든 호텔 삿포로 웨스트'],['三井ガーデンホテル札幌','미쓰이 가든 호텔 삿포로'],
 ['ホテルフォルツァ札幌駅前','호텔 포르차 삿포로역 앞'],['札幌ガーデンパレス','삿포로 가든 팰리스'],
 ['ラウンドワン','라운드원'],['かに将軍','카니 쇼군'],['北海道銀行','홋카이도은행'],['北海道','홋카이도'],
 ['本店','본점'],['千歳鶴 酒ミュージアム','지토세쓰루 술 뮤지엄'],['千歳鶴','지토세쓰루'],['酒ミュージアム','술 뮤지엄'],
 ['六花亭','롯카테이'],['明治安田生命','메이지야스다생명'],['カナモトホール','카나모토 홀'],
 ['読売北海道ビル','요미우리 홋카이도 빌딩'],['大同生命札幌ビル','다이도생명 삿포로 빌딩'],
 ['札幌フコク生命越山ビル','삿포로 후코쿠생명 고시야마 빌딩'],['再開発（工事中）','재개발 (공사 중)'],
 ['タクシー乗り場','택시 승강장'],['ヨドバシカメラ','요도바시 카메라'],['札幌エルプラザ','삿포로 엘프라자'],
 ['資生館小学校','시세이칸 초등학교'],['北海道信用金庫','홋카이도 신용금고'],
 ['ばらと北一条ビル','바라토 기타1조 빌딩'],['桂和北1条ビル','게이와 기타1조 빌딩'],
 ['札幌市図書・情報館','삿포로시 도서 · 정보관'],['ホワイトイルミネーション','화이트 일루미네이션'],
 ['会場','회장'],['ボートハウス','보트하우스'],['JR線','JR선'],['線','선'],
 ['イランカラプテ像','이랑카랍테 상'],['人魚姫の像','인어공주 상'],['像','상'],
 ['白いオブジェ「妙夢」','흰 오브제 「묘무」'],['アイヌ空間','아이누 공간'],['アイヌ','아이누'],
 ['中央郵便局','중앙우체국'],['郵便局','우체국'],['改 札','개찰구'],
 ['真駒内','마코마나이'],['栄町','사카에마치'],['福住','후쿠즈미'],['麻生','아사부'],
 ['市電','노면전차'],['停留場','정류장'],['のりかえ','환승'],['薄野','스스키노'],
 ['札幌三越','삿포로 미쓰코시'],['三越','미쓰코시'],['本館','본관'],['地下鉄口','지하철 입구'],
 ['丸井今井 札幌本店','마루이 이마이 삿포로 본점'],['丸井今井','마루이 이마이'],
 ['大通館','오도리관'],['小鳥のひろば','고토리 광장'],['ひろば','광장'],['玄関','현관'],
 ['玉光堂','교코도'],['文教堂','분쿄도'],['楽器','악기'],['日之出ビル','히노데 빌딩'],
 ['アデランス','아데란스'],['ハナビ','하나비'],['マツキヨ','마쓰키요'],
 ['すすきのの2次会に特化した公式LINEはじめました','스스키노 2차에 특화된 공식 LINE 시작'],
 ['この先左','앞에서 왼쪽으로'],['この先右','앞에서 오른쪽으로'],['この先','앞에서'],['先','앞'],
 ['地上を歩く','지상으로 걷기'],['ホテルリストを閉じる','호텔 목록 닫기'],['リスト','목록'],
 ['ウエスト','웨스트'],['イースト','이스트'],['フロンティア館','프론티어관'],['西館','서관'],['館','관'],
 ['北農ビル','호쿠노 빌딩'],['北農','호쿠노'],['大王ビル','다이오 빌딩'],['大王','다이오'],
 ['ファクトリー','팩토리'],['オーロラ','오로라'],['4プラ','4PLA'],
 ['改札の外','개찰구 밖'],['改札内','개찰구 안'],['外','밖'],['内','안'],['側','쪽'],['間','사이'],['中','안'],
 ['番','번'],['号','호'],
 ['出口の方','출구 방향'],['札幌グランドホテル','삿포로 그랜드 호텔'],['グランドホテル','그랜드 호텔'],
 ['地上に出るエレベーターはここだけ','지상으로 나가는 엘리베이터는 여기뿐'],
 ['地上に出るエレベーターがありません','지상으로 나가는 엘리베이터가 없습니다'],
 ['「免税あり」はサツドラ公式に書いてある店です。ほかのチェーンの免税は、お店で確認してください。','「면세 가능」은 사쓰도라 공식 사이트에 적힌 매장입니다. 다른 체인의 면세 여부는 매장에서 확인해 주세요.'],
 ['桂和','게이와'],['さっぽろ','삿포로'],['ミュンヘン・クリスマス市','뮌헨 크리스마스 마켓'],
 ['ミュンヘン','뮌헨'],['クリスマス市','크리스마스 마켓'],['大通西','오도리 니시'],
 ['駅','역'],['東','동'],['西','서'],['南','남'],['北','북'],
 ['左','왼쪽'],['右','오른쪽'],['条','조'],['分','분']];
KO_PHRASES.sort(function(a,b){return b[0].length-a[0].length;});
function trKo(s){
 if(s==null)return s;s=String(s);
 if(KO_EXACT[s])return KO_EXACT[s];
 s=s.replace(/雪の日は地下鉄(南北線|東西線|東豊線)で\s*/g,'눈 오는 날은 지하철 $1로 ')
    .replace(/地下道は(.+?)まで。そこから先は地上を歩きます（約(\d+)m）。/g,'지하보도는 $1까지입니다. 그 뒤는 지상으로 걷습니다 (약 $2m). ')
    .replace(/地下鉄(南北線|東西線|東豊線)で(.+?)へ行く方法もあります。/g,'지하철 $1로 $2까지 가는 방법도 있습니다.')
    .replace(/(\d+)番出口の方/g,'$1번 출구 방향').replace(/(\d+)番出口から地上へ/g,'$1번 출구로 지상으로')
    .replace(/地下から(\d+)番出口/g,'지하에서 $1번 출구')
    .replace(/地下出口(\d+)番/g,'지하 출구 $1번')
    .replace(/(\d+)・(\d+)・(\d+)番出口/g,'$1·$2·$3번 출구')
    .replace(/(\d+)・(\d+)番出口/g,'$1·$2번 출구')
    .replace(/(\d+)・(\d+[A-Z])番出口/g,'$1·$2번 출구')
    .replace(/(\d+B)番出口/g,'$1번 출구').replace(/(\d+)番出口/g,'$1번 출구')
    .replace(/(\d+)番出入口/g,'$1번 출입구')
    .replace(/大通公園西(\d+)丁目/g,'오도리 공원 니시$1초메')
    .replace(/大通西(\d+)丁目/g,'오도리 니시$1초메')
    .replace(/北(\d+)条西(\d+)丁目/g,'기타$1조 니시$2초메')
    .replace(/南(\d+)条西(\d+)丁目/g,'미나미$1조 니시$2초메')
    .replace(/北(\d+)条東(\d+)丁目/g,'기타$1조 히가시$2초메')
    .replace(/南(\d+)条東(\d+)丁目/g,'미나미$1조 히가시$2초메')
    .replace(/北(\d+)条西(\d+)/g,'기타$1조 니시$2')
    .replace(/南(\d+)条西(\d+)/g,'미나미$1조 니시$2')
    .replace(/北(\d+)条東(\d+)/g,'기타$1조 히가시$2')
    .replace(/南(\d+)条東(\d+)/g,'미나미$1조 히가시$2')
    .replace(/大通東(\d+)丁目/g,'오도리 히가시$1초메')
    .replace(/西(\d+)丁目/g,'니시$1초메').replace(/東(\d+)丁目/g,'히가시$1초메')
    .replace(/北(\d+)条/g,'기타$1조').replace(/南(\d+)条/g,'미나미$1조')
    .replace(/(\d+)丁目/g,'$1초메').replace(/(\d+)条/g,'$1조')
    .replace(/地下(\d+)階/g,'지하 $1층').replace(/地上(\d+)階/g,'지상 $1층')
    .replace(/(\d+)階/g,'$1층')
    .replace(/徒歩約(\d+)〜(\d+)分/g,'도보 약 $1~$2분')
    .replace(/徒歩約(\d+)分/g,'도보 약 $1분').replace(/徒歩(\d+)分/g,'도보 $1분')
    .replace(/約(\d+)分/g,'약 $1분')
    .replace(/特大(\d+)口/g,'특대 $1개').replace(/大(\d+)口/g,'대형 $1개')
    .replace(/(\d+)か所/g,'$1곳').replace(/(\d+)円/g,'$1엔')
    .replace(/平日・土曜/g,'평일 · 토요일').replace(/日曜・休日/g,'일요일 · 휴일')
    .replace(/土日祝/g,'토 · 일 · 공휴일').replace(/土日/g,'토 · 일')
    .replace(/日祝/g,'일 · 공휴일').replace(/24時間/g,'24시간')
    .replace(/大サイズ/g,'대형 사이즈').replace(/目安/g,'기준');
 for(var i=0;i<KO_PHRASES.length;i++)s=s.split(KO_PHRASES[i][0]).join(KO_PHRASES[i][1]);
 s=s.replace(/を西へ/g,'를 서쪽으로 ').replace(/を東へ/g,'를 동쪽으로 ')
    .replace(/から/g,'에서 ').replace(/より/g,'에서 ')
    .replace(/経由/g,'경유').replace(/まで/g,'까지')
    .replace(/へ/g,'로 ').replace(/の(옆|근처|부근|사이|앞|남쪽|북쪽|동쪽|서쪽|밖|안)/g,' $1').replace(/의 (옆|근처|부근|사이)/g,'$1').replace(/の/g,'의 ')
    .replace(/を/g,'를 ').replace(/は/g,'은 ').replace(/が/g,'이 ')
    .replace(/に/g,'에 ').replace(/で/g,'에서 ').replace(/と/g,'와 ')
    .replace(/・/g,' · ').replace(/（/g,' (').replace(/）/g,') ')
    .replace(/。/g,'. ').replace(/、/g,', ').replace(/＝/g,' = ')
    .replace(/역(\d)/g,'역 $1').replace(/역(남쪽|북쪽)/g,'역 $1').replace(/(폴타운|치카호|오로라타운)([가-힣0-9])/g,'$1 $2').replace(/출구(옆|직결)/g,'출구 $1')
    .replace(/\s+/g,' ').replace(/ (에서|으로|까지|의|은|이|에|와) /g,'$1 ').replace(/ ([,.])/g,'$1').trim();
 s=s.replace(/(난보쿠선|도자이선|도호선)로/g,'$1으로')
    .replace(/([가-힣])와 /g,function(m,c){return c+(((c.charCodeAt(0)-0xAC00)%28)?'과 ':'와 ');})
    .replace(/([가-힣])은 /g,function(m,c){return c+(((c.charCodeAt(0)-0xAC00)%28)?'은 ':'는 ');})
    .replace(/([가-힣])이 /g,function(m,c){return c+(((c.charCodeAt(0)-0xAC00)%28)?'이 ':'가 ');})
    .replace(/([가-힣])를 /g,function(m,c){return c+(((c.charCodeAt(0)-0xAC00)%28)?'을 ':'를 ');})
    .replace(/에 은,/g,'에는').replace(/지하상가공식/g,'지하상가 공식')
    .replace(/(개찰구|출구|안내소|판매소|센터|호텔|역|공원|광장)(옆|근처|부근|앞|사이)/g,'$1 $2')
    .replace(/(\d+m)앞/g,'$1 앞').replace(/(스스키노|오도리|삿포로)방면/g,'$1 방면')
    .replace(/니시2초메지하보도/g,'니시2초메 지하보도').replace(/그랜드 호텔앞/g,'그랜드 호텔 앞')
    .replace(/(출구|쪽|선|서쪽|동쪽|북쪽|남쪽)(개찰구)/g,'$1 $2')
    .replace(/(미쓰코시|역무실|4PLA|호텔)(앞)/g,'$1 $2')
    .replace(/(오도리)(정기권)/g,'$1 $2').replace(/(북쪽|남쪽)(연결통로)/g,'$1 $2')
    .replace(/(동|서)(대합실)/g,'$1쪽 $2').replace(/로손삿포로오로라타운 점/g,'로손 삿포로 오로라타운점')
    .replace(/(에스컬레이터|출입구)(부근)/g,'$1 $2').replace(/서쪽의 계단에서 지상로/g,'서쪽 계단으로 지상으로')
    .replace(/옆의 전용/g,'옆 전용').replace(/^서로 도보/g,'서쪽으로 도보').replace(/^동로 도보/g,'동쪽으로 도보')
    .replace(/\s+/g,' ').trim();
 return s;}
function hasCJK(s){return /[぀-ヿ㐀-鿿]/.test(String(s));}

var SC_PAIRS='準准側侧橫横舊旧濟济歲岁確确沒没補补會会爾尔別别國国構构訊讯藥药妝妆廣广場场樓楼層层條条線线鐵铁門门開开關关閉闭東东豐丰舖铺麗丽現现場场東东約约鐘钟從从點点鐵铁號号樓楼車车專专邊边經经條条轉转達达館馆內内電电廳厅農农載载豐丰島岛園园橋桥記记視视術术創创廣广詢询問问處处綠绿魚鱼夢梦郵邮愛爱樂乐務务遺遗鳥鸟關关榮荣為为範范圍围虛虚燈灯樹树節节聖圣誕诞詳详細细單单閉闭飯饭廁厕輪轮門门設设備备稅税動动區区週周綜综櫃柜幣币圓圆參参個个災灾訶诃業业興兴無无礙碍嬰婴兒儿蘭兰藥药妝妆廠厂網网標标鎖锁請请鶴鹤資资來来溫温歸归銀银體体開开間间線线鴨鸭麵面飲饮醫医學学圖图書书藝艺劇剧場场層层帶带庫库戶户於于發发禮礼築筑籤签紀纪紅红結结絡络編编繪绘讀读變变貝贝貨货販贩跡迹連连進进選选還还錯错階阶際际隣邻隱隐雙双頃顷顧顾顯显驚惊與与噴喷計计麼么時时話话語语說说認认識识讓让誰谁課课調调談谈謝谢證证評评詞词試试詩诗誠诚該该詣诣誣诬誤误誦诵誨诲調调諂谄諄谆諉诿請请諍诤諏诹諒谅論论諗谂諘谘諙谙諚谚諛谀諜谍諝谞諞谝諟谛諠谖諡谥諢诨諣谔諤谔諥谥諦谛諧谐諨谙諩谝諪谡諫谏諬谬諭谕諮咨諯谞諰谖諱讳諲谟諳谙諴谌諵谙諶谌諷讽諸诸諹谝諺谚諻谎諼谖諽谍諾诺諿谡謀谋謁谒謂谓謄誊謅诌謆诌謊谎謋谍謌歌謎谜謏谡謐谧謒谘謓谌謔谑謕谛謖谡謗谤謘谥謙谦謚谥講讲謜谖謝谢謞谑謟谟謠谣謡谣謢谘謣谣謤谤謥谥謧谧謨谟謩谟謪谠謫谪謬谬謭谗謮谮謯谫謰谰謱谲謲谳謴谴謵谶谶謷谸謸谹谹謺谺謻谻謼谼謽谽謾谩謿谿譀谿譁哗譂谫譃调譄谮譅谅譆谆譇谇譈谩證证譊谲譋谫譌讹譍谘譎谪譏讥譐谮譑谑譒谆譓谘譔谇譕谕譖谮譗谮識识譙谯譚谭譛谮譜谱譝谝譞谖譟谮譠谇譡谡譢谚譣谮譤谮譥谚警谚譧谚譨谮譩谙譪谚譫谵譬譬譭毁譯译議议譴谴護护譽誉讀读讁谪讃赞變变讌宴讎仇讐仇讒谗讓让讖谶讙欢讚赞讜谠極极繁繁曆历歷历壓压濕湿錄录錢钱銅铜鋼钢鍵键鍊炼鎮镇鏡镜鑄铸鑒鉴鑲镶鑽钻臺台灣湾萬万両两並并丟丢亂乱爭争亞亚產产親亲億亿僅仅僕仆儀仪價价儉俭償偿優优儲储兌兑兇凶養养冊册軍军寫写寬宽實实寧宁寶宝將将尋寻對对導导屆届屬属屢屡峽峡嶺岭巖岩幣币幫帮幹干幾几廟庙彈弹彌弥彎弯彙汇彥彦徹彻徵征徑径復复懷怀態态慣惯慶庆憂忧憐怜憑凭應应懶懒戲戏拋抛挾挟掃扫掙挣採采換换揮挥損损搖摇搶抢摟搂撐撑撓挠撥拨撫抚撲扑撿捡擁拥擋挡據据擠挤擊击擰拧擱搁擲掷擴扩擺摆擾扰攔拦攙搀攜携攝摄攢攒攤摊攪搅敵敌數数斂敛斃毙斬斩斷断晝昼曉晓曖暧曠旷曬晒畫画畝亩畢毕異异當当疊叠痙痉瘋疯瘍疡療疗癆痨癒愈癡痴癢痒癤疖癥症癩癞癬癣癭瘿癮瘾癰痈癱瘫癲癫盜盗盞盏盡尽監监盤盘盧卢眾众睏困睜睁瞇眯瞞瞒瞭了瞼睑瞻瞻矇蒙矯矫礦矿礪砺礫砾祕秘禍祸禎祯禦御禪禅禱祷禿秃種种稱称穀谷積积穎颖穩稳獲获穰穰竊窃窯窑窩窝窪洼窮穷競竞筆笔筍笋篩筛篤笃簡简簾帘籃篮籌筹籐藤籟籁籠笼籬篱籮箩籲吁粵粤糧粮糾纠紆纡紇纥紈纨紉纫紋纹納纳紐纽紓纾純纯紕纰紖纼紗纱紘纮紙纸級级紛纷紜纭紝纴紞纩紟纟紡纺紣纣紥扎緊紧紬绸紮扎細细紱绂紲绁紳绅紵苎紹绍紺绀紼绋紿绐絀绌終终絃弦組组絆绊絒绸絕绝絖纩絛绦絝绔絞绞絢绚絣绷給给絨绒絫累絰绖統统絲丝絳绛絵绘絷执絹绢絺绤綁绑綃绡綆绠綈绨綉绣綏绥綑捆經经繼继續续綢绸綣绻綫线綬绶維维綮綮綯绦綰绾綱纲網网綴缀綵彩綸纶綹绺綺绮綻绽綽绰綾绫綿绵緄绲緇缁緊紧緋绯緍缗總总緑绿緒绪緔绱緖绪緗缃緘缄緙缂線线緜绵緝缉緞缎締缔緡缗緣缘緦缌編编緩缓緬缅緯纬緱缑緲缈練练緶缏緹缇緻致緼缊縈萦縉缙縊缢縋缒縐绉縑缣縕缊縗缞縚绦縛缚縝缜縞缟縟缛縠縠縢腾縣县縦纵縫缝縭缡縮缩縱纵縴纤縵缦縷缕縹缥縻縻總总績绩繁繁繃绷繅缫繆缪繊纤繋系繍绣繒缯織织繕缮繖伞繙翻繚缭繞绕繡绣繢绘繩绳繪绘繫系繭茧繮缰繯缳繰缲繳缴繹绎繼继繽缤繾缱纂纂纈缬纊纩續续纍累纎纤纏缠纐纐纒缠纓缨纔才纖纤纘缵纛纛纜缆';
var SC_TERMS=[['剪票口','检票口'],['剪票','检票'],['月台','站台'],['置物柜','储物柜'],['询问处','问讯处'],['绿色窗口','JR售票处'],['计程车','出租车'],['饭店','酒店'],['手扶梯','自动扶梯'],['电扶梯','自动扶梯'],['资讯','信息'],['捷运','地铁'],['喷水池','喷泉'],['时计台','钟楼'],['时钟台','钟楼'],['人工肛门设备','造口设备'],['遗失物','失物招领'],['以现场告示为准','以现场告示为准'],['现场告示为准','以现场告示为准'],['新大谷Inn札幌','新大谷酒店札幌'],['日圆','日元'],['IC加值','IC充值'],['加值','充值'],['车站构内图','车站内地图'],['交通信息','交通信息'],['木漏れ日广场','林间阳光广场'],['木漏れ广场','林间阳光广场'],];
function trSc(s){if(s==null)return s;s=String(s);
 var m=trSc._m;if(!m){m={};for(var i=0;i<SC_PAIRS.length-1;i+=2){if(!(SC_PAIRS[i] in m))m[SC_PAIRS[i]]=SC_PAIRS[i+1];}trSc._m=m;}
 var out='';for(var j=0;j<s.length;j++)out+=m[s[j]]||s[j];
 SC_TERMS.forEach(function(t){out=out.split(t[0]).join(t[1]);});
 return out;}
var ZH_CN_EXACT={'元祖 さっぽろ':'元祖札幌','ラーメン横丁':'拉面横丁','さっぽろテレビ塔':'札幌电视塔',
 '驚安の殿堂':'惊安殿堂（唐吉诃德）','MEGAドンキ':'MEGA唐吉诃德','札幌パークホテル':'札幌Park酒店',
 'ライラックスクエア':'丁香广场','札幌ダイビル（工事中）':'札幌大同大楼（施工中）',
 'ホテルリソルトリニティ札幌':'Hotel Resol Trinity札幌','三井ガーデンホテル札幌':'三井花园酒店札幌',
 '三井ガーデンホテル札幌ウエスト':'三井花园酒店札幌West','ホテルフォルツァ札幌駅前':'Hotel Forza札幌站前',
 '札幌ガーデンパレス':'札幌花园皇宫酒店','ラウンドワン':'ROUND ONE','かに将軍':'螃蟹将军',
 '酒ミュージアム':'酒博物馆','千歳鶴 酒ミュージアム':'千岁鹤 酒博物馆',
 '札幌フコク生命越山ビル':'札幌富国生命越山大楼','ヨドバシカメラ':'友都八喜',
 '札幌エルプラザ':'札幌L-Plaza','ばらと北一条ビル':'Barato北一条大楼',
 'ホワイトイルミネーション 大通会場':'白色灯饰 大通会场','ボートハウス':'Boathouse',
 'アデランス':'Aderans','ハナビ':'Hanabi','アピア ウエスト':'APIA West','アピア ウエスト　':'APIA West',
 'らくらくおでかけネット':'Rakuraku Odekake Net','木漏れ日の広場':'林间阳光广场'};
function L3(ja,zh,en){
 if(LANG==='ja')return ja;
 if(LANG==='zh')return (zh==null?trZh(ja):zh);
 if(LANG==='ko')return Array.isArray(ja)?ja.map(function(x){return trKo(x);}):trKo(ja);
 if(LANG==='zh-cn'){if(!Array.isArray(ja)&&ZH_CN_EXACT[ja])return ZH_CN_EXACT[ja];if(Array.isArray(ja))return ja.map(function(x,i){return trSc(zh&&zh[i]!=null?zh[i]:trZh(x));});var base=(zh!=null&&/[\u4e00-\u9fff]/.test(zh))?zh:trZh(ja);return trSc(base);}
 if(Array.isArray(ja))return ja.map(function(x,i){return L3(x,zh&&zh[i]!=null?zh[i]:null,en&&en[i]!=null?en[i]:null);});
 if(en!=null)return en;
 if(zh==='')return '';
 if(ja!=null&&EN_EXACT[ja])return EN_EXACT[ja];
 if(zh!=null&&!hasCJK(zh))return zh;
 return trEn(ja!=null?ja:zh);}
if(!S.gallery500)S.gallery500=L3('500m美術館','500m美術館');
if(!S.busConc)S.busConc=L3('バスセンター前駅','巴士中心前站');
if(!S.stBusCenter)S.stBusCenter=S.busConc;
for(var bci=1;bci<=10;bci++)if(!S['BC'+bci])S['BC'+bci]=(L3('バスセンター','巴士中心'))+bci;
if(!S.nishi2)S.nishi2=L3('西2丁目地下歩道','西2丁目地下步道');
if(!S.O30)S.O30=L3('大通30・西2丁目地下歩道','大通30・西2丁目地下步道');
CFG.destNames=CFG.destNames||{};if(!CFG.destNames.soseiSquare)CFG.destNames.soseiSquare=L3('さっぽろ創世スクエア','札幌創世廣場');
if(!S.tohoConc)S.tohoConc=L3('東豊線さっぽろ駅','東豐線 札幌站');
if(!S.sapporoConc)S.sapporoConc=S.stSapporo||(L3('さっぽろ駅','札幌站（地鐵）'));
var IS_PHONE=innerWidth<700||(innerWidth<1100&&matchMedia('(pointer:coarse)').matches);
if(IS_PHONE&&window.THREE){
 var OrigCanvasTexture=THREE.CanvasTexture;
 THREE.CanvasTexture=function(canvas,mapping,wrapS,wrapT,magFilter,minFilter,format,type,anisotropy){
  var img=canvas;
  if(canvas&&canvas.width>128&&canvas.width<1400&&canvas.height>64){
   img=document.createElement('canvas');
   img.width=Math.max(64,canvas.width>>1);
   img.height=Math.max(32,canvas.height>>1);
   img.getContext('2d').drawImage(canvas,0,0,img.width,img.height);}
  var tex=new OrigCanvasTexture(img,mapping,wrapS,wrapT,magFilter,minFilter,format,type,anisotropy);
  tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.anisotropy=Math.max(tex.anisotropy||0,8);
  return tex;};
 THREE.CanvasTexture.prototype=OrigCanvasTexture.prototype;}
var DEPTH=-8; // staged shallowing (v150): real B1 floor is a few m down; was -16
var AZ0=0.184+Math.PI; // camera north of the city: Sapporo Station in the foreground, Susukino beyond (grid stays straight)

// ---------- network graph ----------
var N={
 jr:[100,-845], apia:[100,-760], sapporoSta:[100,-640],
 k3:[100,-500], k2:[100,-370], k1:[100,-240],
 odori:[100,-95], odoriW:[-170,-45], aurora3:[210,-112], aurora2:[300,-128], aurora1:[385,-143],
 nan1:[100,65], nan2:[100,165], tanuki:[100,205], nan3:[100,285], susukino:[104,366],
 hosui:[373,735], nakajima:[257,1172]
};
// ---- Underground at its real position (2026-12-10) ----
// The walkway network was drawn as a straight schematic line (x=100),
// about 200 m east of the real Ekimae-dori at Sapporo Station. It is
// kept in that local frame but (1) its distances along the street are
// rescaled to the real cross streets (measured on the road data:
// Kita-5 -1261, Kita-4 -1128, Kita-3 -992, Kita-2 -859, Kita-1 -730,
// Odori -598/-517, Minami-1 -386, -2 -257, -3 -128, -4 -11 m from the
// Susukino crossing), and (2) the whole frame is turned onto the street
// grid (0.184 rad) under Ekimae-dori. ugRemap: old schematic -> local
// frame; ugW: local frame -> world; ugApply: same as a THREE transform.
var UG_TH=0.184,UG_CO=Math.cos(UG_TH),UG_SI=Math.sin(UG_TH);
var UG_ANCH=[[-845,-919.5],[-760,-869.5],[-640,-739.5],[-500,-611.5],[-370,-478.5],
 [-240,-349.5],[-168,-217.5],[-95,-176.5],[65,-5.5],[165,123.5],[205,188.5],[285,252.5],[366,369.5]];
function ugZ(z){var A=UG_ANCH;
 if(z<=A[0][0])return A[0][1]+(z-A[0][0]);
 for(var i=1;i<A.length;i++)if(z<=A[i][0]){var a=A[i-1],b=A[i];
  return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);}
 return A[A.length-1][1]+(z-A[A.length-1][0]);}
function ugOdLine(x){return -95-0.178*(x-100);}
function ugRemap(x,z){
 // along Odori (Aurora Town east, the Tozai concourse west): keep the
 // offset from the Odori line, stretch the east side to reach the TV tower
 if(Math.abs(x-100)>50&&Math.abs(z-ugOdLine(x))<45){
  var a=x-100;if(a>0)a*=1.1;return [100+a,-176.5+(z-ugOdLine(x))];}
 return [x,ugZ(z)];}
var UG_TX=110.5-(100*UG_CO+380.5*UG_SI),UG_TZ=380.5-(-100*UG_SI+380.5*UG_CO);
function ugW(p){return [UG_TX+p[0]*UG_CO+p[1]*UG_SI,UG_TZ-p[0]*UG_SI+p[1]*UG_CO];}
function ugApply(o){o.rotation.y=UG_TH;o.position.set(UG_TX,0,UG_TZ);return o;}
Object.keys(N).forEach(function(k){N[k]=ugRemap(N[k][0],N[k][1]);});
// Toho Line Sapporo station (official station map, city.sapporo.jp):
// a passage runs east under Kita-4-jo-dori from the Namboku concourse to
// the Toho concourse, which runs north-south under the street between
// Nishi-1 and Nishi-2 (260 m east of Ekimae-dori on the road data).
// Local frame: x = 100 + metres east of Ekimae-dori, z = 380.5 + s.
N.p13=[233,-745];N.toho=[360,-747.5];N.toho22=[360,-639.5];
// Bus Center-mae (Tozai Line), official station map: from the east end of
// Aurora Town the 500m Bijutsukan passage runs under the Sosei River to the
// station concourse under Odori-higashi (s=-524 on the road data), which
// runs east from Higashi 1 to Higashi 6 (blocks measured on the road data:
// Higashi 1 a 430-558, 2 558-687, 3 687-816, 4 816-945, 5 945-1074, 6 1074-1201).
N.bcW=[540,-143.5];N.bcSta=[850,-143.5];N.bcE=[1210,-143.5];
// Nishi-2 underground walkway (official: Aurora Town/Odori Sta. exit 30
// to Sapporo Sosei Square, City Hall and Hokkaido Economic Center).
// Local frame measured against city2.json building centres (Sosei Square
// world 254,-438 -> local 391,-398); junction on Aurora Town at Nishi-2.
N.nishi2=[345,-285];N.soseiSq=[391,-398];

var EDGES=[['jr','apia'],['apia','sapporoSta'],['sapporoSta','k3'],['k3','k2'],['k2','k1'],
 ['k1','odori'],['odori','odoriW'],['odori','aurora3'],['aurora3','aurora2'],['aurora2','aurora1'],
 ['odori','nan1'],['nan1','nan2'],['nan2','tanuki'],['tanuki','nan3'],['nan3','susukino'],
 ['sapporoSta','p13'],['p13','toho'],['toho','toho22'],
 ['aurora1','bcW'],['bcW','bcSta'],['bcSta','bcE'],
 ['aurora2','nishi2'],['nishi2','soseiSq']];
// South of Susukino there is NO underground walkway (official: Chi-ka-ho
// Sapporo St-Odori, Pole Town Odori-Susukino). The Namboku subway line is
// drawn separately, as a thin green dashed line, never as a walkway.
var SUBWAY_EDGES=[['susukino','hosui'],['hosui','nakajima']];
function isSouth(dest){return dest.node==='hosui'||dest.node==='nakajima';}
function exitNodeOf(dest){return isSouth(dest)?'susukino':dest.node;}
// Hotels whose own station is on a line this map does not draw as a
// walkway (Tozai Nishi-11-chome, Toho Hosui-Susukino, Namboku
// Nakajima-koen / Horohirabashi). The drawn route surfaces at the end
// of the walkway; the subway is offered too, on the correct line.
var WEST11={grandMercure:1,apaOdoriWest:1,livemaxPremiumOdori:1,prince:1,fungate:1,tetra:1,granbellTanuki:1};
var LINE_NAME={tozai:{ja:'東西線',zh:'東西線',en:'Tozai Line',ko:'도자이선'},toho:{ja:'東豊線',zh:'東豐線',en:'Toho Line',ko:'도호선'},namboku:{ja:'南北線',zh:'南北線',en:'Namboku Line',ko:'난보쿠선'}};
function altLine(dest){
 if(WEST11[dest.id])return 'tozai';
 if(dest.node==='hosui')return 'toho';
 if(dest.node==='nakajima')return 'namboku';
 return null;}
var EXIT_ST={S:{ja:'すすきの駅',zh:'薄野站',en:'Susukino Station'},O:{ja:'大通駅',zh:'大通站',en:'Odori Station'}};
// Where the walkway ends for those hotels: the verified exit (EXITS)
// of the end station with the shortest walk on the surface. Computed
// from the road data, never guessed from the hotel's position.
function pickExit(dest){
 if(!isSouth(dest)&&!WEST11[dest.id])return null;
 var node=exitNodeOf(dest),best=null,bm=1e18;
 EXITS.forEach(function(ex){
  if(ex[3]!==node)return;
  var m=/^([SO])(\d+)$/.exec(ex[2]);if(!m)return;
  var sr=surfaceRoute(ugW([ex[0],ex[1]]),dest.pos),len=0;
  for(var i=1;i<sr.length;i++)len+=Math.hypot(sr[i][0]-sr[i-1][0],sr[i][1]-sr[i-1][1]);
  if(len<bm){bm=len;best={x:ex[0],z:ex[1],key:ex[2],num:m[2],st:m[1]};}});
 return best;}
function exitPointOf(dest){return dest._exit?[dest._exit.x,dest._exit.z]:(dest._spExit||N[exitNodeOf(dest)]);}
// hotels whose own directions name a Sapporo-station exit we know: walk
// to that exit (Toho concourse etc.) instead of surfacing on Ekimae-dori
function bindSapporoExits(){DESTS.forEach(function(d){
 var m=/さっぽろ駅(\d+)番出口/.exec(d.exJa||''),mb=/バスセンター前駅(\d+)番出口/.exec(d.exJa||''),
     ms=/すすきの駅(\d+)番出口/.exec(d.exJa||''),mo=/大通駅(\d+)番出口/.exec(d.exJa||''),
     mc=/チ・カ・ホ(\d+)番/.exec(d.exJa||''),cand=[];
 if(m)cand=EXITS.filter(function(ex){return ex[2]==='SP'+m[1];});
 else if(mb)cand=EXITS.filter(function(ex){return ex[2]==='BC'+mb[1];});
 else if(ms)cand=EXITS.filter(function(ex){return ex[2]==='S'+ms[1];});
 else if(mo)cand=EXITS.filter(function(ex){return ex[2]==='O'+mo[1];});
 else if(mc)cand=EXITS.filter(function(ex){return ex[2]==='C'+mc[1];});
 else if(/さっぽろ駅（東豊線）/.test(d.exJa||''))cand=EXITS.filter(function(ex){return /^SP2[123]$/.test(ex[2]);});
 if(!cand.length)return;
 cand.sort(function(a,b){var A=ugW(a),B=ugW(b);
  return Math.hypot(A[0]-d.pos[0],A[1]-d.pos[1])-Math.hypot(B[0]-d.pos[0],B[1]-d.pos[1]);});
 d.node=cand[0][3];d._spExit=[cand[0][0],cand[0][1]];});}
var SEG_NAME={ // segment label key by edge
 'jr-apia':'apia','apia-sapporoSta':'sapporoConc','sapporoSta-k3':'chikaho','k3-k2':'chikaho',
 'k2-k1':'chikaho','k1-odori':'chikaho','odori-odoriW':'odoriSta','odori-aurora3':'aurora',
 'aurora3-aurora2':'aurora','aurora2-aurora1':'aurora','odori-nan1':'pole','nan1-nan2':'pole',
 'nan2-tanuki':'pole','tanuki-nan3':'pole','nan3-susukino':'pole',
 'sapporoSta-p13':'tohoConc','p13-toho':'tohoConc','toho-toho22':'tohoConc',
 'aurora1-bcW':'gallery500','bcW-bcSta':'busConc','bcSta-bcE':'busConc',
 'aurora2-nishi2':'nishi2','nishi2-soseiSq':'nishi2',
 };
// Pole Town shops, north to south, in the order of the official floor map
// (sapporo-chikagai.jp chikamap_j.pdf, Nov 2026; tools/shops_place.json by Muse).
// The map gives order and side only, no metres: drawPoleShops spreads them evenly.
var POLE_SHOPS={W:["ジュアン", "POPUP SHOP", "Laline", "natural couture", "an-zu", "L'OCCITANE", "one after another NICE CLAUP", "&Candy.r", "FUJIMEGANE KIDS COLLECTION", "可否茶館", "CHARLES & KEITH", "生活の木", "POPUP SHOP", "Marché de Bleuet plus", "BRADELIS New York", "Atsugi", "Maison de FLEUR", "Dr.Martens SAPPORO", "cassetto Plus", "COSMETICS SHIMOZUMA", "ロシェ", "SAPPOROギフトショップようこそ", "クィールサックスバー", "サーティワンアイスクリーム", "HTBコーナー", "DREAM DOLCE", "クリスピー・クリーム・ドーナツ", "北海道銀行ATM", "HABA", "WACOAL minette", "TOKYO SHIRTS", "FONTAINE COUTURE", "リサイクル着物 和ものや傳", "Raffine", "Bánh mì Saigon Fresh", "とんかつ和幸", "セブン銀行ATM", "牛たん焼き仙台辺見", "アシックスウォーキング", "ローソン", "Mark工房 by UNIFORUM", "atelier haruka"],
E:["靴下屋なかの", "GALA", "きものやまと", "宝くじ売場", "ROPÉ PICNIC", "シューズショップIWAI/ハッシュパピー", "SM2 ehkä söpö", "SATELLITE", "果汁工房果琳", "ペンギンベーカリーCoco", "COMME CA ISM", "VIBRAND Sparkl", "Heart dance", "3COINS", "urnis/C", "WWS", "KINOTOYA BAKE", "NATURAL KITCHEN and select", "富澤商店", "Lumiere", "LUDIC PARK PALEMO STORE", "MISTER MINIT", "PRONTO", "JUPITER", "STONE MARKET", "楽天モバイル", "ルーハシモト", "カフェ・バザール", "てもみん", "すき家", "ヴァンクールMAKI", "CAFE工房 MISUZU"]};
// Aurora Town shops, west to east, and Apia shops by walk (Joyful, Food,
// Culture, Fashion, Market; north-side shops on the east wall of the drawn
// north-south passage, south-side on the west, avenue shops on their own
// side), in the order of the official floor maps (sapporo-chikagai.jp
// chikamap_j.pdf and apiadome.com/floor_map_1; tools/shops_place.json).
// The maps give order and side only, no metres: spread evenly, gaps at junctions.
var AURORA_SHOPS={"N": ["flatand due", "Té chichi/Lugnoncure", "Jalan Sriwijaya/G.H.BASS/Paraboot 札幌店", "GRAPEFRUIT MOON", "OSMOSIS", "gigot", "Quark", "Alphabet's alphabet", "キャトル・セゾン", "OFUON/MK MICHEL KLEIN", "ローソン", "コクミンドラッグ", "tutuanna", "auショップ", "咖喱＆カレーパン 天馬", "LUPICIA", "UCC CAFE PLAZA", "ヴィ・ド・フランス", "おにぎりのありんこ", "そばとお酒 八雲", "3COINS OOOPS!", "菓子ろんど", "農家の息子", "札幌わしたショップ", "宝くじ売場", "マクドナルド", "洋麺屋 五右衛門", "コクミン 札幌オーロラ店"], "S": ["NEMIKA", "NATURAL BEAUTY BASIC", "私の部屋", "as know as de base", "POLA THE BEAUTY", "ORIHICA", "REGAL SHOES", "AMPHI/une nana cool", "ILC", "Kent Ave", "パウダーパレット", "富士メガネ", "b.c.ミネットbyワコール", "tumugu工房", "ヘルシー ネイルサロン", "Nature", "CAFÉ de CRIÉ", "TULLY'S COFFEE & TEA", "とんかつ新宿さぼてんデリカ", "粥餐庁", "札幌革職人館", "STONE MARKET", "きたキッチン", "コミュニケーションスペース（札幌商工会議所）", "MUJIcom", "SHOO・LA・RUE", "ほけんの窓口", "QBハウス", "POPUP SHOP", "北海道銀行ATM", "三菱UFJ銀行ATMコーナー/ワールドカレンシーショップ札幌店", "Dr.stretch", "Raffine", "吉野家×はなまるうどん", "JUPITER"]};
var APIA_SHOPS={"W": ["くるくる寿し", "自家製麺 杵屋", "開運館E＆E", "路地裏カリィ侍.", "ろばた・焼鳥＆串カツ たま", "そば うどん 霧の下", "洋麺屋 五右衛門", "カフェクロワッサン", "おにぎりのありんこ", "ミスターミニット", "ローソン", "カレーのちから", "ほけんの窓口", "モバイル端末修理専門店スマートクリア", "白洋舎", "らーめん青竜", "𠮷野家", "そば処 つゆ", "欧風菓子コートドール", "わかさいも", "スターバックス コーヒー", "防災センター", "アピアインフォメーション", "コクミン", "3コインズ", "オンデーズ", "サリュ", "ごまそば・天ぷら・酒処 遊鶴", "時計・貴金属 とくなが", "ソフトバンク", "イーボル", "エンパイアー", "マクドナルド", "オペーク ドット クリップ", "アパートバイ", "フリーズマート", "レトロガール", "エルーラ", "エメ", "富士メガネ", "アテニア", "DHC", "とみおかクリーニング LIFE LAB.", "サンアイリゾート ノーザリー", "レコルト", "銀座マギー", "アース ミュージック ＆ エコロジー スーパー プレミアム ストア", "Pasco夢パン工房", "アクセサリーズ ブラッサム", "バッグのムラタ", "メーカーズシャツ鎌倉", "時計・ZIPPO まつむら", "ファンケル", "メラーンジュ", "果汁工房果琳", "タビオ メン", "ラリン", "靴下屋"], "E": ["ヱビスバー", "なんぼや", "みそラーメンのよし乃", "ラーメンの寳龍", "ゴンチャ", "とうまん冨士屋", "ビアードパパ", "ステラおばさんのクッキー", "おみやげ工房 なとり屋", "卵と私", "中国麺飯店 万豚記", "ナナズグリーンティー", "居酒屋 山の猿", "なか卯", "シティドラッグ", "魚活鮮とあぶり焼 海へ", "ケンタッキーフライドチキン", "リンツ ショコラ ブティック", "上島珈琲店", "ニコアンド", "ローリーズファーム", "ドコモショップ", "ジョイポート", "マザーガーデン", "ハートダンス", "ヴィ・ド・フランス", "キャッシュサービスコーナー", "カルディコーヒーファーム", "トリンプ", "プールスタジオ アリヴィエ", "ストラ", "ラコレ", "オリエンタルトラフィック", "三本珈琲店", "マリークワント", "ルーニィ", "ナチュラルビューティーベーシック", "ナチュラルキッチン アンド", "クイーンズウェイ", "スーツセレクト", "キデイランド POP UP SHOP", "ラ・モードプラス", "ビーハウス星の国", "アクシーズファム", "マルシェドブルーエプリュス", "ゾフ", "リブ", "Sanrio", "久世福商店", "a.v.v", "ビス"]};
var SEG_COLOR={apia:0x9a6ad8,sapporoConc:0x7fb2d9,chikaho:0x19b8a6,odoriSta:0x5b8fd6,aurora:0xf09a2e,gallery500:0xd65a7a,busConc:0xe8862e,tohoConc:0x2a8fc8,pole:0x35b56a,nishi2:0xe65aa0};
// Official hours only. Shop hours are NOT passage hours: where the
// passage closing time was not confirmed on an official page, say so.
var SEG_HOURS={
 chikaho:{ja:'チ・カ・ホ通行 5:45–0:30',zh:'札幌站前大道地下步行街（Chi-Ka-Ho）通行 5:45–0:30'},
 pole:{ja:'ポールタウン店舗 10:00–20:00（通路の通行時間は現地案内）',zh:'北極城（Pole Town）店舖 10:00–20:00（通道通行時間以現場告示為準）'},
 aurora:{ja:'オーロラタウン店舗 10:00–20:00（通路の通行時間は現地案内）',zh:'極光城（Aurora Town）店舖 10:00–20:00（通道通行時間以現場告示為準）'},
 apia:{ja:'アピア店舗 10:00–20:00・飲食 11:00–21:30（通路の通行時間は現地案内）',zh:'APIA店舖 10:00–20:00・餐飲 11:00–21:30（通道通行時間以現場告示為準）'},
 gallery500:{ja:'500m美術館 照明 7:30–22:00（通路の通行時間は現地案内）',zh:'500m美術館照明 7:30–22:00（通道通行時間以現場告示為準）'},
 nishi2:{ja:'西2丁目地下歩道の通行時間は現地案内',zh:'西2丁目地下步道通行時間以現場告示為準'}};
var DIRECT_DEST={nikko:1,gracery:1,grand:1,stream:1,soseiSquare:1};
function adj(){var a={};EDGES.forEach(function(e){
 var d=Math.hypot(N[e[0]][0]-N[e[1]][0],N[e[0]][1]-N[e[1]][1]);
 (a[e[0]]=a[e[0]]||[]).push([e[1],d]);(a[e[1]]=a[e[1]]||[]).push([e[0],d]);});return a;}
var ADJ=adj();
function routeNodes(a,b){
 var dist={},prev={},Q=Object.keys(N);Q.forEach(function(k){dist[k]=1e18;});dist[a]=0;
 while(Q.length){Q.sort(function(x,y){return dist[x]-dist[y];});var u=Q.shift();
  if(u===b)break;(ADJ[u]||[]).forEach(function(e){var nd=dist[u]+e[1];
   if(nd<dist[e[0]]){dist[e[0]]=nd;prev[e[0]]=u;}});}
 var path=[],c=b;while(c){path.unshift(c);c=prev[c];}return{path:path,meters:Math.round(dist[b])};
}

// exits: [x,z,labelKey or literal, node]  -- numbers verified (see sources)
var EXITS=[
 [138,-500,'C1','k3'],[62,-478,'C2','k3'],[138,-370,'C3','k2'],[62,-348,'C4','k2'],
 [138,-262,'C5','k1'],[138,-240,'C7','k1'],[62,-240,'C8','k1'],[138,-218,'C9','k1'],[62,-196,'C11','k1'],
 [138,-140,'C13','odori'],[62,-128,'C14','odori'],
 [-170,-45,'O2','odoriW'],[86,-171,'O5','odori'], // 5: Odori Park 4-chome, NW stairs past the station office
 [210,-88,'park3','aurora3'],[300,-104,'park2','aurora2'],
 [138,65,'parco','nan1'],[62,88,'plaza4','nan1'],[62,205,'tanuki4','tanuki'],
 [138,285,'moyuk','nan3'],[142,340,'S1','susukino'],[142,388,'S3','susukino'],[66,388,'S4','susukino'],[104,402,'S5','susukino'],
 [250,-640,'SP22','sapporoSta'],[250,-600,'SP21','sapporoSta'],[195,-560,'SP24','sapporoSta'],
 [180,-520,'SP13','k3'],[62,-170,'C12','odori'],[62,-262,'C6','k1'],
 [170,40,'O36','nan1'],[185,205,'tanuki3','tanuki'],[66,340,'S2','susukino'],[300,-112,'O30','aurora2']
];
EXITS.forEach(function(ex){var r=ugRemap(ex[0],ex[1]);ex[0]=r[0];ex[1]=r[1];});
// Sapporo station exits from the official station map (already in the
// local frame, so added after the remap): 13 Kita-4 Nishi-2 (north side
// of the passage), 24 Kita-3 Nishi-2 (south side), 21/22 Kita-3 Nishi-1,
// 23 Kita-4 Nishi-1 (east side of the Toho concourse).
EXITS=EXITS.filter(function(ex){return !/^SP/.test(ex[2]);}).concat([
 [233,-764.5,'SP13','p13'],[313,-729.5,'SP24','toho'],[370,-719.5,'SP21','toho'],
 [370,-639.5,'SP22','toho22'],[370,-789.5,'SP23','toho'],
 // Namboku concourse exits drawn from the official station map (STN_EXITS:
 // 6/8/10 west wall, 9 east wall). They were drawn but not in this list, so
 // a hotel naming exit 10 (Solaria) surfaced elsewhere (2026-12-16).
 // Point = foot of the stairs just outside the wall (half width 15 m).
 [84,-819.7,'SP6','sapporoSta'],[84,-796,'SP8','sapporoSta'],[116,-745,'SP9','sapporoSta'],[84,-741.6,'SP10','sapporoSta'],
 // Bus Center-mae exits by address block: north side = Odori-higashi,
 // south side = Minami 1 Higashi (local x = 100 + metres east of Ekimae-dori)
 [570,-133.5,'BC1','bcW'],[620,-153.5,'BC2','bcW'],[690,-133.5,'BC3','bcW'],[800,-133.5,'BC4','bcSta'],
 [740,-153.5,'BC5','bcSta'],[880,-133.5,'BC6','bcSta'],[940,-133.5,'BC7','bcSta'],[1000,-153.5,'BC8','bcSta'],
 [1100,-133.5,'BC9','bcE'],[1210,-153.5,'BC10','bcE']]);
var CHIKAHO_EXITS=[
 {n:1,y:590,side:1,ja:'大同生命ビル miredo',zh:'大同生命大樓 miredo'},
 {n:2,y:690,side:-1,ja:'北3条広場・道庁',zh:'北3條廣場・道廳'},
 {n:4,y:888,side:-1,ja:'北3条広場・赤れんが庁舎',zh:'北3條廣場・紅磚廳舍'},
 {n:3,y:952,side:1,ja:'sitatte sapporo方面',zh:'sitatte sapporo方向'},
 {n:6,y:1250,side:-1,ja:'北海道ビル',zh:'北海道大樓'},
 {n:5,y:1265,side:1,ja:'朝日生命ビル',zh:'朝日生命大樓'}, // 敷島ビル is exit 9 (official Chi-ka-ho map, Muse list checked 2026-12-20)
 {n:8,y:1430,side:-1,ja:'札幌グランドホテル',zh:'札幌格蘭大飯店'},
 {n:7,y:1460,side:1,ja:'北1条西3丁目',zh:'北1條西3丁目'},
 {n:10,y:1748,side:-1,ja:'札幌ノースプラザ',zh:'札幌North Plaza'},
 {n:9,y:1768,side:1,ja:'時計台・市役所',zh:'鐘樓・市政府'},
 {n:12,y:2015,side:-1,ja:'りそな銀行',zh:'理索那銀行'},
 {n:11,y:2040,side:1,ja:'井門札幌ビル',zh:'井門札幌大樓'},
 {n:14,y:2250,side:-1,ja:'大通西4ビル',zh:'大通西4大樓'},
 {n:13,y:2360,side:1,ja:'大通ビッセ・大通公園',zh:'大通BISSE・大通公園'}];
// Chi-ka-ho exits for routing = the stairs drawn from the official map
// (sidewalk, about 14 m off the street centre), not the old guesses.
EXITS.forEach(function(ex){var m=/^C(\d+)$/.exec(ex[2]);if(!m)return;
 CHIKAHO_EXITS.forEach(function(c){if(c.n===+m[1]){ex[0]=100+c.side*18;ex[1]=chikahoZ(c.y);}});});
// trial: exits moved to their place on the official station maps
if(UGR&&UGR.exitsFix)UGR.exitsFix(EXITS,N);
var STATIONS=[['jr','stJR'],['sapporoSta','stSapporo'],['odori','stOdori'],['susukino','stSusukino'],['hosui','stHosui'],['nakajima','stNakajima'],['bcSta','stBusCenter']];
var FACILITY_LABELS=[ // [x,y,z,text] shown only when zoomed in; real positions
 [94,44,27,'PARCO'],[83,50,-44,'三越'],[245,52,-74,'丸井今井'],
 [122,120,144,'moyuk SAPPORO'],[-40,22,213,'狸小路商店街'],
 [132,26,-394,'時計台'],[46,46,-991,'ステラプレイス'],[-215,58,-961,'大丸'],[25,88,425,'COCONO SUSUKINO'],
 [34,46,236,'MEGAドン・キホーテ狸小路本店'],[151,40,463,'ドン・キホーテすすきの店'],
 [-327,42,-546,'赤れんが庁舎'],[-419,62,-586,'北海道庁'],[41,14,-172,'大通公園 噴水'],[423,16,-176,'創成川公園'],[-1071,16,-380,'大通公園西12丁目 バラ園'],
 [167,10,392,'薄野交番'],[346,10,-255,'大通交番'],[-173,10,-863,'札幌駅前交番'],[-307,10,343,'南三条交番'],
 [46,24,1411,'豊平館'],[606,16,165,'二条市場'],[24,34,1628,'Kitara'],[36,22,1520,'札幌市天文台'],[196,16,1433,'菖蒲池'],
 [293,40,115,'ベガスベガス'],[36,38,160,'ベガスベガス狸小路店'],[244,44,-885,'ベガスベガス札幌店'],
 [32,60,-859,'ひまわりタワー'],[95,52,-845,'東急百貨店'],[240,56,-600,'ニューオータニイン札幌'],
 [-136,110,-545,'赤れんがテラス'],[-165,110,-666,'日本生命札幌ビル'],[-149,16,-604,'北3条広場'],[-309,38,-925,'紀伊國屋書店'],[-297,18,-854,'旧住友生命札幌ビル跡地'],
 [-306,80,-784,'アスティ45'],[-78,58,-372,'札幌グランドホテル'],[-185,36,-350,'中央警察署'],
 [-75,24,-65,'道銀ビル跡地（再開発中）'],[165,42,530,'ラウンドワンすすきの'],[254,48,311,'かに将軍 札幌本店'],[561,56,197,'フェアフィールド・バイ・マリオット札幌'],[254,124,-438,'さっぽろ創世スクエア・hitaru'],[288,30,-363,'カナモトホール'],[428,70,1232,'インターコンチネンタル札幌'],[244,38,-812,'共済ホール'],[290,104,-603,'ホテルモントレエーデルホフ札幌'],[194,88,-337,'札幌市役所'],[488,36,-282,'中央バス札幌ターミナル'],[855,50,-693,'サッポロファクトリー'],
 [97,26,1074,'Zepp Sapporo'],[300,16,880,'鴨々川'],
 [124,44,152,'AOAO SAPPORO'],[-40,182,-990,'JRタワー展望室T38'],
 [-70,24,1750,'北海道立文学館'],[170,20,1330,'八窓庵・日本庭園'],
 [-987,24,-516,'北海道大学植物園'],[-554,42,-470,'北海道立アイヌ総合センター'],
 [55,40,-170,'道新ホール'],[-190,30,270,'シアターキノ'],
 [-680,18,-180,'ブラック・スライド・マントラ'],[25,62,425,'TOHOシネマズすすきの'],
 [80,66,-991,'札幌シネマフロンティア'],
 // Kaikatsu CLUB (2026-12-11): tenants inside other buildings
 // (Nanairo 6F / Kinichikan 5F / Daiichi Green Bldg 9F /
 // Kita Court Trade Bldg 4F, official shop pages), so label and
 // sign only, no second building. Positions are the PLATEAU
 // building centres at the official addresses.
 [39,47,168,'快活CLUB 札幌狸小路店'],[298,54,120,'快活CLUB 札幌狸小路2号店'],
 [134,40,433,'快活CLUB すすきの店'],[119,33,-875,'快活CLUB 札幌駅南口店'],
 // Kokumin underground shops (2026-12-11): under Apia / Aurora Town,
 // no building above the shop for the registry tool to stand on, so
 // the label sits at the shop's own point (Google Maps, name and
 // official URL matched). Other drugstores are in the registry.
]; // underground drugstores get no surface label (v146: the
 // KoKuMiN Chika label sat in Odori Park; list data is elsewhere)
var AREA_LABELS=[ // [x,z,key]
 [-45,-770,'apia'],[205,-435,'chikaho'],[195,125,'pole'],[295,-105,'aurora'],
 [-170,-970,'daimaru'],[-15,245,'tanukiA'],[368,-340,'nishi2']];

// destinations: node = nearest underground node; pos = surface position
var DESTS=[
 {id:'nikko',area:'sapporo',node:'jr',pos:[-63,-1002],addr:'北5条西2丁目5',exJa:'JR札幌駅南口・東改札から直結',exZh:'JR札幌站南口・東剪票口直達',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'gracery',area:'sapporo',node:'apia',pos:[-165,-754],addr:'北4条西4-1',exJa:'アピアから直結',exZh:'從APIA地下街直達',wJa:'地下街通行は23時頃まで',wZh:'地下街通行至23點左右'},
 {id:'solaria',area:'sapporo',node:'sapporoSta',pos:[-305,-796],addr:'北4条西5丁目1-2',exJa:'さっぽろ駅10番出口',exZh:'札幌站（地鐵）10號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'mitsui',area:'sapporo',node:'apia',pos:[-407,-838],addr:'北5条西6-18-3',exJa:'アピア西側の階段から地上へ',exZh:'從APIA西側樓梯上地面',wJa:'駅から徒歩約4分',wZh:'距車站步行約4分鐘'},
 {id:'keio',area:'sapporo',node:'jr',pos:[-571,-823],addr:'北5条西7丁目2-1',exJa:'JR札幌駅南口',exZh:'JR札幌站南口',wJa:'西へ徒歩約5分',wZh:'向西步行約5分鐘'},
 {id:'forza',area:'sapporo',node:'sapporoSta',pos:[68,-694],addr:'北3条西2-1-1',exJa:'さっぽろ駅24番出口',exZh:'札幌站（地鐵）24號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'richEkimae',area:'sapporo',node:'sapporoSta',pos:[206,-702],addr:'北3条西1-1-7',exJa:'さっぽろ駅22番出口（荷物は23番）',exZh:'札幌站（地鐵）22號出口（行李多用23號）',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'monterey',area:'sapporo',node:'sapporoSta',pos:[292,-595],addr:'北2条西1丁目1',exJa:'さっぽろ駅22番出口',exZh:'札幌站（地鐵）22號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'cross',area:'odori',via:'chikaho',node:'k2',pos:[105,-563],addr:'北2条西2丁目23',exJa:'チ・カ・ホ3番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'grand',area:'odori',via:'chikaho',node:'k1',pos:[-67,-367],addr:'北1条西4丁目',exJa:'チ・カ・ホ8番出口横の専用口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）8號出口旁專用入口',wJa:'直結（雪なし）',wZh:'直達（不用走雪地）'},
 {id:'kokoEkimae',area:'odori',via:'chikaho',node:'k1',pos:[16,-450],addr:'北1条西3丁目3-10',exJa:'チ・カ・ホ7番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）7號出口',wJa:'徒歩1分',wZh:'步行1分鐘'},
 {id:'tokeidai',area:'odori',via:'chikaho',node:'k2',pos:[23,-547],addr:'北2条西3丁目1-35',exJa:'チ・カ・ホ3番出入口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）3號出入口',wJa:'出てすぐ',wZh:'出口旁邊'},
 {id:'hokke',area:'odori',via:'chikaho',node:'k2',pos:[42,-562],addr:'北2条西3丁目',exJa:'チ・カ・ホ3番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）3號出口',wJa:'シタッテ札幌経由',wZh:'經Sitatte Sapporo'},
 {id:'apaTkp',area:'odori',via:'chikaho',node:'k2',pos:[107,-594],addr:'北2条西2丁目19-1',exJa:'チ・カ・ホ3番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）3號出口',wJa:'徒歩3分',wZh:'步行3分鐘'},
 {id:'gate',area:'sapporo',via:'chikaho',node:'k3',pos:[-49,-699],addr:'北3条西3丁目1-44',exJa:'チ・カ・ホ経由',exZh:'經札幌站前大道地下步行街（Chi-Ka-Ho）',wJa:'JR札幌駅から徒歩4分',wZh:'JR札幌站步行4分鐘'},
 {id:'resol',area:'odori',node:'odoriW',pos:[-168,-60],addr:'大通西5-3',exJa:'大通駅2番出口',exZh:'大通站2號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'kokoOdori',area:'odori',node:'odoriW',pos:[-289,97],addr:'南1条西6丁目8-1',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'tokyuStaySapporo',area:'odori',via:'aurora',node:'aurora1',pos:[411,-25],addr:'南1条西1-13-4',exJa:'大通駅34番出口',exZh:'大通站34號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'royalCanvas',area:'odori',via:'aurora',node:'aurora1',pos:[314,-148],addr:'大通西1-12',exJa:'オーロラタウン東端・大通駅23番出口',exZh:'極光城（Aurora Town）東端・大通站23號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'wbfChuo',area:'odori',via:'aurora',node:'aurora1',pos:[364,48],addr:'南2条西1丁目2-2',exJa:'オーロラタウン東端・大通駅35番出口',exZh:'極光城（Aurora Town）東端・大通站35號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'hashimoto',area:'odori',via:'aurora',node:'aurora1',pos:[568,-22],addr:'南2条東2丁目4',exJa:'オーロラタウン34番出口',exZh:'極光城（Aurora Town） 34號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'sosei',area:'odori',via:'aurora',node:'bcSta',pos:[702,-667],entrance:[683,-661],addr:'北2条東3丁目 サッポロファクトリー西館',exJa:'バスセンター前駅8番出口',exZh:'巴士中心前站8號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'richmond',area:'odori',via:'pole',node:'tanuki',pos:[17,171],addr:'南2条西4丁目4-1',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'tokyuStayOdori',area:'odori',via:'pole',node:'tanuki',pos:[-139,122],addr:'南2条西5-26-2',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'西へ徒歩約3分',wZh:'向西步行約3分鐘'},
 {id:'lagent',area:'odori',via:'pole',node:'nan2',pos:[-101,122],addr:'南2条西5丁目26-5',exJa:'ポールタウン南2条西4丁目（ピヴォ）出口',exZh:'北極城（Pole Town）南2條西4丁目（PIVOT）出口',wJa:'交差点を右折して直進',wZh:'路口右轉直走'},
 {id:'dormy',area:'odori',via:'pole',node:'tanuki',pos:[-250,220],addr:'南2条西6丁目4-1',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'狸小路を西へ徒歩約6分',wZh:'沿狸小路向西步行約6分鐘'},
 {id:'stream',area:'susukino',node:'susukino',pos:[25,425],addr:'南4条西4丁目1-1',exJa:'すすきの駅5番出口直結（COCONO SUSUKINO）',exZh:'薄野站5號出口直達（COCONO SUSUKINO）',wJa:'館内エレベーターでロビーへ',wZh:'搭館內電梯到大廳'},
 {id:'tokurei',area:'susukino',node:'susukino',pos:[-77,445],addr:'南4条西5-1',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'apa',area:'susukino',node:'susukino',pos:[347,372],addr:'南4条西2丁目2-5',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'東へ徒歩約3分',wZh:'向東步行約3分鐘'},
 {id:'daiwa',area:'susukino',node:'susukino',pos:[406,347],addr:'南4条西1丁目2-1',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'右方向へ徒歩約4分',wZh:'向右步行約4分鐘'},
 {id:'kokoSusukino',area:'susukino',node:'susukino',pos:[-140,712],addr:'南6条西6丁目2-2',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約6分',wZh:'步行約6分鐘'},
 {id:'ana',area:'sapporo',node:'sapporoSta',pos:[270,-731],addr:'北3条西1丁目2-9',exJa:'さっぽろ駅21番出口',exZh:'札幌站（地鐵）21號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'pearl',area:'sapporo',node:'k3',pos:[73,-665],addr:'北3条西2丁目1-26',exJa:'地下出口13番',exZh:'地下出口13號',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'rb',area:'sapporo',node:'k3',pos:[74,-644],addr:'北3条西2丁目1-30',exJa:'さっぽろ駅13番出口',exZh:'札幌站（地鐵）13號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'regionia',area:'sapporo',node:'k2',pos:[150,-556],addr:'北2条西2丁目9',exJa:'さっぽろ駅3番出口',exZh:'札幌站（地鐵）3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'newotani',area:'sapporo',node:'sapporoSta',pos:[231,-598],addr:'北2条西1丁目1-1',exJa:'さっぽろ駅22番出口',exZh:'札幌站（地鐵）22號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'sangran',area:'odori',via:'chikaho',node:'odori',pos:[-60,-261],addr:'北1条西4丁目1-1',exJa:'チ・カ・ホ12番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）12號出口',wJa:'大通駅より徒歩約2分',wZh:'大通站步行約2分鐘'},
 {id:'gardenpalace',area:'odori',via:'chikaho',node:'k1',pos:[-350,-339],addr:'北1条西6丁目3-1',exJa:'チ・カ・ホ8番出口',exZh:'札幌站前大道地下步行街（Chi-Ka-Ho）8號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'jrinnSouth',area:'sapporo',node:'sapporoSta',pos:[260,-687],addr:'北3条西1丁目10',exJa:'地下から23番出口（JA北農ビル入口）',exZh:'地下23號出口（JA北農大樓入口）',wJa:'徒歩分は公式記載なし',wZh:'官方未載步行分鐘'},
 {id:'jrinnNorth2',area:'sapporo',node:'k2',pos:[172,-574],addr:'北2条西2丁目8-1',exJa:'地下から24番出口',exZh:'地下24號出口',wJa:'徒歩分は公式記載なし',wZh:'官方未載步行分鐘'},
 {id:'toyokoSouth',area:'sapporo',node:'sapporoSta',pos:[213,-738],addr:'北3条西1丁目1-16',exJa:'さっぽろ駅（東豊線）',exZh:'札幌站（東豐線）',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'jrinn',area:'sapporo',node:'jr',pos:[-432,-917],addr:'北5条西6丁目',exJa:'JR札幌駅西改札口',exZh:'JR札幌站西剪票口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'mitsuiWest',area:'sapporo',node:'apia',pos:[-435,-834],addr:'北5条西6丁目2-4',exJa:'さっぽろ駅',exZh:'札幌站（地鐵）',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'polestar',area:'sapporo',node:'apia',pos:[-419,-707],addr:'北4条西6丁目2',exJa:'JR札幌駅南口',exZh:'JR札幌站南口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'nakatono',area:'odori',node:'odoriW',pos:[-403,34],addr:'南1条西7丁目',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'大通駅より徒歩約3分',wZh:'大通站步行約3分鐘'},
 {id:'abest',area:'odori',via:'pole',node:'tanuki',pos:[-215,212],addr:'南2条西6丁目1-1',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'lamplight',area:'odori',via:'pole',node:'tanuki',pos:[-399,250],addr:'南2条西7丁目5-1',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'viainn',area:'odori',via:'pole',node:'nan3',pos:[269,200],addr:'南3条西2丁目10-1',exJa:'ポールタウン狸小路3丁目出口',exZh:'北極城（Pole Town）狸小路3丁目出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'knot',area:'odori',via:'pole',node:'nan3',pos:[109,224],addr:'南3条西3丁目16-2',exJa:'すすきの駅1番出口',exZh:'薄野站1號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'vista',area:'odori',via:'pole',node:'tanuki',pos:[-90,257],addr:'南3条西5丁目16',exJa:'ポールタウン経由（狸小路4丁目方面）',exZh:'經北極城（Pole Town）（狸小路4丁目方向）',wJa:'すすきの駅から徒歩約4分',wZh:'薄野站步行約4分鐘'},
 {id:'theb',area:'susukino',via:'pole',node:'nan3',pos:[229,207],addr:'南3条西2丁目17-17',exJa:'すすきの駅1番出口',exZh:'薄野站1號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'karaksa',area:'susukino',via:'pole',node:'nan3',pos:[-142,262],addr:'南3条西5丁目24',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'newbudget',area:'susukino',via:'pole',node:'nan3',pos:[-272,346],addr:'南3条西6丁目7-1',exJa:'すすきの駅2番出口',exZh:'薄野站2號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'smilePremium',area:'susukino',node:'susukino',pos:[447,269],addr:'南4条西1丁目13-1',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'mercure',area:'susukino',node:'susukino',pos:[279,388],addr:'南4条西2丁目2-4',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'toyokoSusukino',area:'susukino',node:'susukino',pos:[202,315],addr:'南4条西3丁目4-1',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'apaWest',area:'susukino',node:'susukino',pos:[-302,483],addr:'南4条西7丁目1-1',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'comfort',area:'susukino',node:'susukino',pos:[409,396],addr:'南5条西1丁目2-10',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'granbell',area:'susukino',node:'susukino',pos:[322,450],addr:'南5条西2丁目6-2',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'sotetsu',area:'susukino',node:'susukino',pos:[303,378],addr:'南5条西2丁目6-1',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'anaHoliday',area:'susukino',node:'susukino',pos:[190,475],addr:'南5条西3丁目7',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'routeinn',area:'susukino',node:'susukino',pos:[-56,507],addr:'南5条西5丁目13-1',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'vessel',area:'susukino',node:'susukino',pos:[-191,539],addr:'南5条西6丁目16-1',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'holidayExpress',area:'susukino',node:'susukino',pos:[-232,535],addr:'南5条西6丁目14-1',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'frame',area:'susukino',node:'susukino',pos:[-302,547],addr:'南5条西7丁目8-1',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'super',area:'susukino',node:'susukino',pos:[343,571],addr:'南6条西2丁目8-1',exJa:'すすきの駅3番出口',exZh:'薄野站3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'quintessa63',area:'susukino',node:'susukino',pos:[196,673],addr:'南6条西3丁目1-11',exJa:'すすきの駅3番出口方向',exZh:'薄野站3號出口方向',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'quintessa',area:'susukino',node:'susukino',pos:[96,681],addr:'南6条西4丁目1-2',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'axia',area:'susukino',node:'susukino',pos:[-73,718],addr:'南6条西5丁目8-6',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'koko2nd',area:'susukino',node:'susukino',pos:[-7,630],addr:'南6条西5丁目12-1',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'swanky',area:'susukino',node:'susukino',pos:[-199,717],addr:'南6条西6丁目6-14',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'nets',area:'susukino',node:'susukino',pos:[121,747],addr:'南7条西4丁目2-1',exJa:'すすきの駅5番出口',exZh:'薄野站5號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'dormyAnnex',area:'odori',via:'pole',node:'tanuki',pos:[-239,279],addr:'南3条西6丁目10-6',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'徒歩約6分',wZh:'步行約6分鐘'},
 {id:'fairfield',area:'susukino',node:'hosui',pos:[548,201],addr:'南4条東1丁目',exJa:'豊水すすきの駅3番出口',exZh:'豐水薄野站3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'ronshan',area:'susukino',node:'hosui',pos:[582,384],addr:'南5条東1丁目',exJa:'豊水すすきの駅5番出口',exZh:'豐水薄野站5號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'androoms',area:'susukino',node:'hosui',pos:[535,651],addr:'南7条西1丁目1-9',exJa:'豊水すすきの駅6番出口',exZh:'豐水薄野站6號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'apaSouth',area:'susukino',node:'hosui',pos:[463,731],addr:'南7条西1丁目19-1',exJa:'豊水すすきの駅6番出口',exZh:'豐水薄野站6號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'smileSouth',area:'susukino',node:'hosui',pos:[563,778],addr:'南7条西1丁目13-7',exJa:'豊水すすきの駅6番出口',exZh:'豐水薄野站6號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'jasmac',area:'nakajima',node:'hosui',pos:[286,803],addr:'南7条西3丁目425',exJa:'豊水すすきの駅6・7番出口',exZh:'豐水薄野站6・7號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'jalcity',area:'nakajima',node:'nakajima',pos:[305,967],addr:'南8条西3丁目1-25',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'ibis',area:'nakajima',node:'nakajima',pos:[257,970],addr:'南8条西3丁目10-10',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'relief',area:'nakajima',node:'nakajima',pos:[282,906],addr:'南8条西3丁目1-4',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'tiara',area:'nakajima',node:'nakajima',pos:[213,818],addr:'南8条西3丁目7-19',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'oriental',area:'nakajima',node:'nakajima',pos:[144,990],addr:'南8条西4丁目422-41',exJa:'中島公園駅2番出口',exZh:'中島公園站2號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'excel',area:'nakajima',node:'nakajima',pos:[8,1072],addr:'南8条西5丁目420',exJa:'中島公園駅2番出口',exZh:'中島公園站2號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'quintessaNakajima',area:'nakajima',node:'nakajima',pos:[-11,1009],addr:'南8条西5丁目289-103',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'unwind',area:'nakajima',node:'nakajima',pos:[32,1020],addr:'南8条西5丁目289-111',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'classe',area:'nakajima',node:'nakajima',pos:[370,922],addr:'南8条西2丁目5-90',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'northcity',area:'nakajima',node:'nakajima',pos:[456,1050],addr:'南9条西1丁目',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'mystaysPremier',area:'nakajima',node:'nakajima',pos:[407,1047],addr:'南9条西2丁目2-10',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'livemax',area:'nakajima',node:'nakajima',pos:[287,1021],addr:'南9条西3丁目1-26',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'vesselInn',area:'nakajima',node:'nakajima',pos:[207,1041],addr:'南9条西4丁目1-2',exJa:'中島公園駅2番出口',exZh:'中島公園站2號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'resolNakajima',area:'nakajima',node:'nakajima',pos:[88,1127],addr:'南9条西4丁目4-10',exJa:'中島公園駅2番出口',exZh:'中島公園站2號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'vistaNakajima',area:'nakajima',node:'nakajima',pos:[65,1177],addr:'南9条西4丁目5',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'daiwaNakajima',area:'nakajima',node:'nakajima',pos:[23,1175],addr:'南9条西5丁目1-1',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'lifort',area:'nakajima',node:'nakajima',pos:[410,1324],addr:'南10条西1丁目',exJa:'中島公園駅3番出口',exZh:'中島公園站3號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'courtyard',area:'nakajima',node:'nakajima',pos:[539,1020],addr:'南10条西1丁目1-57',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'parkHotel',area:'nakajima',node:'nakajima',pos:[345,1235],addr:'南10条西3丁目1-1',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'premierNakajima',area:'nakajima',node:'nakajima',pos:[-7,1255],addr:'南10条西6丁目1-21',exJa:'中島公園駅3番出口',exZh:'中島公園站3號出口',wJa:'徒歩約3〜4分',wZh:'步行約3〜4分鐘'},
 {id:'keikyu',area:'sapporo',node:'jr',pos:[-259,-1076],addr:'北6条西4丁目2-6',exJa:'JR札幌駅北口（西改札）',exZh:'JR札幌站北口（西剪票口）',wJa:'徒歩約1分',wZh:'步行約1分鐘'},
 {id:'keihan',area:'sapporo',node:'jr',pos:[-470,-970],addr:'北6条西6丁目1-9',exJa:'JR札幌駅西口',exZh:'JR札幌站西口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'livemaxBudgetEkimae',area:'sapporo',node:'jr',pos:[-569,-955],addr:'北6条西7丁目5-7',exJa:'JR札幌駅西口',exZh:'JR札幌站西口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'washingtonPlaza',area:'sapporo',node:'jr',pos:[152,-1148],addr:'北6条西1丁目3-9',exJa:'JR札幌駅北口',exZh:'JR札幌站北口',wJa:'徒歩約2分',wZh:'步行約2分鐘'},
 {id:'toyokoNorth',area:'sapporo',node:'jr',pos:[175,-1149],addr:'北6条西1丁目4-3',exJa:'JR札幌駅・さっぽろ駅',exZh:'JR札幌站・札幌站（地鐵）',wJa:'JRから徒歩3分',wZh:'JR站步行3分鐘'},
 {id:'granbellBy',area:'sapporo',node:'jr',pos:[458,-1199],addr:'北6条東2丁目2-2',exJa:'JR札幌駅北口・さっぽろ駅16番出口',exZh:'JR札幌站北口・札幌站16號出口',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'nakamuraya',area:'odori',node:'odoriW',pos:[-536,-532],addr:'北3条西7丁目',exJa:'大通駅方面',exZh:'大通站方向',wJa:'徒歩分は公式記載なし',wZh:'官方未載步行分鐘'},
 {id:'hyattCentric',area:'odori',node:'odoriW',pos:[-242,-395],addr:'北1条西5丁目1-4',exJa:'大通駅',exZh:'大通站',wJa:'徒歩約6分',wZh:'步行約6分鐘'},
 {id:'yuen',area:'odori',node:'odoriW',pos:[-516,-351],addr:'北1条西7丁目6',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩約8分',wZh:'步行約8分鐘'},
 {id:'grandMercure',area:'odori',node:'odoriW',pos:[-993,-212],addr:'北1条西11丁目1-1',exJa:'西11丁目駅',exZh:'西11丁目站',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'apaOdoriWest',area:'odori',node:'odoriW',pos:[-655,86],addr:'南1条西9丁目1-5',exJa:'西11丁目駅3番出口',exZh:'西11丁目站3號出口',wJa:'徒歩4分',wZh:'步行4分鐘'},
 {id:'viewOdori',area:'odori',node:'odoriW',pos:[-572,16],addr:'大通西8丁目1',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩約5分',wZh:'步行約5分鐘'},
 {id:'bespoke',area:'odori',node:'aurora1',pos:[346,94],addr:'南2条西1丁目7-9',exJa:'大通駅',exZh:'大通站',wJa:'徒歩5分',wZh:'步行5分鐘'},
 {id:'apaOdoriSouth',area:'odori',node:'odoriW',pos:[-407,179],addr:'南2条西7丁目10-1',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'bougainvillea',area:'odori',node:'odoriW',pos:[-418,269],addr:'南2条西7丁目6-1',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩10分',wZh:'步行10分鐘'},
 {id:'tmarkOdori',area:'odori',node:'odoriW',pos:[-428,198],addr:'南2条西7丁目',exJa:'大通駅1番出口',exZh:'大通站1號出口',wJa:'徒歩約7分',wZh:'步行約7分鐘'},
 {id:'wyndham',area:'odori',node:'odoriW',pos:[-346,161],addr:'南2条西7丁目7-1',exJa:'大通駅',exZh:'大通站',wJa:'徒歩分は公式表記に差あり',wZh:'官方步行分鐘表記不一'},
 {id:'holidaySuites',area:'odori',node:'odoriW',pos:[-521,271],addr:'南2条西8丁目6-1',exJa:'大通駅',exZh:'大通站',wJa:'徒歩約10分',wZh:'步行約10分鐘'},
 {id:'livemaxPremiumOdori',area:'odori',node:'odoriW',pos:[-639,212],addr:'南2条西9丁目1-20',exJa:'西11丁目駅',exZh:'西11丁目站',wJa:'徒歩約6分',wZh:'步行約6分鐘'},
 {id:'prince',area:'odori',node:'odoriW',pos:[-912,350],addr:'南2条西11丁目',exJa:'西11丁目駅2番出口',exZh:'西11丁目站2號出口',wJa:'徒歩約3分',wZh:'步行約3分鐘'},
 {id:'fungate',area:'odori',node:'odoriW',pos:[-597,357],addr:'南3条西9丁目998-6',exJa:'西11丁目駅3番出口',exZh:'西11丁目站3號出口',wJa:'徒歩約7分',wZh:'步行約7分鐘'},
 {id:'tetra',area:'odori',node:'odoriW',pos:[-669,347],addr:'南3条西9丁目',exJa:'西11丁目駅',exZh:'西11丁目站',wJa:'徒歩5分',wZh:'步行5分鐘'},
 {id:'granbellTanuki',area:'odori',node:'odoriW',pos:[-501,328],addr:'南3条西8丁目10-1',exJa:'西11丁目駅3番出口',exZh:'西11丁目站3號出口',wJa:'徒歩9分',wZh:'步行9分鐘'},
 {id:'cabin',area:'susukino',node:'susukino',pos:[-343,642],addr:'南5条西7丁目',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約7分',wZh:'步行約7分鐘'},
 {id:'dansetsu',area:'susukino',node:'hosui',pos:[664,490],addr:'南6条東2丁目1-1',exJa:'豊水すすきの駅6番出口',exZh:'豐水薄野站6號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'favlux',area:'susukino',node:'susukino',pos:[-279,732],addr:'南6条西7丁目2-2',exJa:'すすきの駅4番出口',exZh:'薄野站4號出口',wJa:'徒歩約10分',wZh:'步行約10分鐘'},
 {id:'globalview',area:'susukino',node:'susukino',pos:[-377,707],addr:'南6条西8丁目',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約9分',wZh:'步行約9分鐘'},
 {id:'mystaysSusukino',area:'susukino',node:'susukino',pos:[18,768],addr:'南7条西5丁目1-7',exJa:'すすきの駅5番出口',exZh:'薄野站5號出口',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'rembrandt',area:'susukino',node:'susukino',pos:[-62,771],addr:'南7条西5丁目1-1',exJa:'すすきの駅4番出口方向',exZh:'薄野站4號出口方向',wJa:'徒歩約7分',wZh:'步行約7分鐘'},
 {id:'annex',area:'susukino',node:'susukino',pos:[2,823],addr:'南7条西5丁目289-56',exJa:'すすきの駅5番出口',exZh:'薄野站5號出口',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'livemaxSusukino',area:'susukino',node:'susukino',pos:[-147,805],addr:'南7条西6丁目4-1',exJa:'すすきの駅5番出口',exZh:'薄野站5號出口',wJa:'徒歩約7分',wZh:'步行約7分鐘'},
 {id:'intercontinental',area:'nakajima',node:'nakajima',pos:[428,1232],addr:'南10条西1丁目1-48',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約4分',wZh:'步行約4分鐘'},
 {id:'line',area:'nakajima',node:'nakajima',pos:[-79,906],addr:'南8条西6丁目289-193',exJa:'中島公園駅',exZh:'中島公園站',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'norte',area:'nakajima',node:'nakajima',pos:[470,1392],addr:'南11条西1丁目1-1',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩約6分',wZh:'步行約6分鐘'},
 {id:'mystaysAnnex',area:'nakajima',node:'nakajima',pos:[427,1445],addr:'南11条西1丁目4-3',exJa:'中島公園駅1番出口',exZh:'中島公園站1號出口',wJa:'徒歩7分',wZh:'步行7分鐘'},
 {id:'mystaysNakajima',area:'nakajima',node:'nakajima',pos:[405,1826],addr:'南14条西1丁目1-20',exJa:'幌平橋駅',exZh:'幌平橋站',wJa:'徒歩3分',wZh:'步行3分鐘'},
 {id:'maki',area:'nakajima',node:'nakajima',pos:[-241,1778],addr:'南13条西7丁目1-20',exJa:'幌平橋駅方面',exZh:'幌平橋站方向',wJa:'徒歩分は公式記載なし',wZh:'官方未載步行分鐘'},
 {id:'soseiSquare',area:'spot',node:'soseiSq',pos:[254,-438],addr:'北1条西1丁目6',exJa:'大通駅30番出口・西2丁目地下歩道から直結',exZh:'大通站30號出口・西2丁目地下步道直達',wJa:'外に出ずに着く',wZh:'不用到地面即可抵達'},
 {id:'tanukikoji',area:'spot',node:'tanuki',pos:[-40,213],addr:'',exJa:'ポールタウン狸小路4丁目出口',exZh:'北極城（Pole Town）狸小路4丁目出口',wJa:'上がればアーケード',wZh:'上去就是拱廊商店街'},
 {id:'odoripark',area:'spot',node:'odori',pos:[41,-172],addr:'大通公園西3丁目',exJa:'大通駅5番出口から大通公園西3丁目',exZh:'從大通站5號出口到大通公園西3丁目',wJa:'上がれば噴水',wZh:'上去就是噴水池'},
 {id:'busTerminal',area:'spot',node:'bcW',pos:[485,-283],addr:'大通東1丁目',exJa:'バスセンター前駅2番出口',exZh:'巴士中心前站2號出口',wJa:'上がれば中央バス札幌ターミナル',wZh:'上去就是中央巴士札幌總站'},
 {id:'tvtower',area:'spot',node:'aurora1',pos:[358,-230],h:144,addr:'',exJa:'オーロラタウン東端・大通公園1丁目',exZh:'極光城（Aurora Town）東端・大通公園1丁目',wJa:'上がればテレビ塔',wZh:'上去就是電視塔'},
 {id:'nakajimapark',area:'spot',node:'nakajima',pos:[180,1230],addr:'中島公園',exJa:'中島公園駅',exZh:'中島公園站',wJa:'上がれば公園',wZh:'上去就是公園'}
];
bindSapporoExits();
var STARTS={sapporo:'jr',odori:'odori',susukino:'susukino'};

// Hotel exteriors checked 2026-12-10 against official facility pages,
// developer/REIT releases and exterior photos (135 hotels).
// floors = above-ground storeys of the building the rooms are in;
// color/accent = wall and sign colours; form/style/sign as drawn.
// Confidence: high 42 / mid 69 / low 24 (low = floor count estimated
// from room-floor listings or room count, colour from brand/photo).
var HOTEL_LOOK={
 nikko:{color:'#b8a88f',accent:'#3a4a5a',floors:38,form:'complex',style:'glass',sign:'roof'},
 gracery:{color:'#c9c2b4',accent:'#2e3a4a',floors:16,form:'complex',style:'glass',sign:'wall'},
 solaria:{color:'#8a6a52',accent:'#3a2e26',floors:14,form:'slab',style:'fin',sign:'entrance'},
 mitsui:{color:'#e8e2d6',accent:'#7a5a44',floors:14,form:'tower',style:'tile',sign:'wall'},
 keio:{color:'#8a6a52',accent:'#2e4a6b',floors:22,form:'podium',style:'brick',sign:'roof'},
 forza:{color:'#f2f2ee',accent:'#2b2b2b',floors:19,form:'tower',style:'fin',sign:'wall'},
 richEkimae:{color:'#cfc8bb',accent:'#7a1f2b',floors:14,form:'tower',style:'tile',sign:'wall'},
 monterey:{color:'#8a7a68',accent:'#c9a86a',floors:22,form:'podium',style:'stone',sign:'entrance'},
 cross:{color:'#e8e8e6',accent:'#2e3238',floors:18,form:'tower',style:'fin',sign:'wall'},
 grand:{color:'#7a5a44',accent:'#c8a45c',floors:17,form:'complex',style:'tile',sign:'wall'},
 kokoEkimae:{color:'#e8e9ea',accent:'#2b2b2b',floors:12,form:'slab',style:'fin',sign:'entrance'},
 tokeidai:{color:'#d8cfc0',accent:'#8c2f2f',floors:7,form:'slab',style:'plain',sign:'vertical'},
 hokke:{color:'#cfc4ae',accent:'#b03a2e',floors:10,form:'slab',style:'tile',sign:'vertical'},
 apaTkp:{color:'#d8cfc0',accent:'#f2c200',floors:10,form:'complex',style:'plain',sign:'vertical'},
 gate:{color:'#4b4238',accent:'#9a4a34',floors:20,form:'complex',style:'glass',sign:'entrance'},
 resol:{color:'#e3c8b8',accent:'#7a2e4a',floors:14,form:'slab',style:'plain',sign:'entrance'},
 kokoOdori:{color:'#d8d5cc',accent:'#1f3a4d',floors:10,form:'slab',style:'plain',sign:'entrance'},
 tokyuStaySapporo:{color:'#4a4a4c',accent:'#8a6d4f',floors:14,form:'tower',style:'plain',sign:'wall'},
 royalCanvas:{color:'#9a7b5a',accent:'#5a4632',floors:11,form:'tower',style:'fin',sign:'entrance'},
 wbfChuo:{color:'#6e6259',accent:'#c8b48a',floors:9,form:'slab',style:'plain',sign:'wall'},
 hashimoto:{color:'#cbb99a',accent:'#6b4a2f',floors:7,form:'slab',style:'plain',sign:'vertical'},
 sosei:{color:'#8f8b7d',accent:'#4a2c24',floors:6,form:'low',style:'brick',sign:'wall'},
 richmond:{color:'#b8a48c',accent:'#2e4a3a',floors:11,form:'slab',style:'tile',sign:'wall'},
 tokyuStayOdori:{color:'#eceae6',accent:'#005bac',floors:13,form:'tower',style:'plain',sign:'roof'},
 lagent:{color:'#8b8d90',accent:'#2f4a3a',floors:14,form:'tower',style:'plain',sign:'entrance'},
 dormy:{color:'#4a4038',accent:'#d9b23c',floors:9,form:'slab',style:'tile',sign:'vertical'},
 stream:{color:'#3a4148',accent:'#d9dee2',floors:18,form:'complex',style:'glass',sign:'wall'},
 tokurei:{color:'#f0ece6',accent:'#a85a48',floors:12,form:'podium',style:'plain',sign:'vertical'},
 apa:{color:'#e6e0d4',accent:'#ff7a00',floors:10,form:'slab',style:'tile',sign:'roof'},
 daiwa:{color:'#dcd8d0',accent:'#24365e',floors:13,form:'slab',style:'tile',sign:'roof'},
 kokoSusukino:{color:'#e8e6e0',accent:'#1f3a5f',floors:12,form:'tower',style:'plain',sign:'wall'},
 ana:{color:'#3d4a57',accent:'#c8102e',floors:26,form:'tower',style:'glass',sign:'roof'},
 pearl:{color:'#cfc4b0',accent:'#5a6b7a',floors:9,form:'slab',style:'tile',sign:'wall'},
 rb:{color:'#d6cbb4',accent:'#c0392b',floors:11,form:'slab',style:'plain',sign:'vertical'},
 regionia:{color:'#cbb99e',accent:'#24344d',floors:11,form:'slab',style:'plain',sign:'wall'},
 newotani:{color:'#8a4a3c',accent:'#c9a86a',floors:13,form:'podium',style:'brick',sign:'wall'},
 sangran:{color:'#b8b0a2',accent:'#2e4a3a',floors:7,form:'complex',style:'glass',sign:'entrance'},
 gardenpalace:{color:'#c9b797',accent:'#5a4632',floors:14,form:'podium',style:'stone',sign:'roof'},
 jrinnSouth:{color:'#d9d9d6',accent:'#2e6b4f',floors:10,form:'slab',style:'plain',sign:'wall'},
 jrinnNorth2:{color:'#c9ccd0',accent:'#1f5fa8',floors:13,form:'tower',style:'plain',sign:'vertical'},
 toyokoSouth:{color:'#ece8e0',accent:'#0058a8',floors:10,form:'slab',style:'tile',sign:'vertical'},
 jrinn:{color:'#e3e0d8',accent:'#2e7d4f',floors:10,form:'slab',style:'plain',sign:'wall'},
 mitsuiWest:{color:'#8f8f8f',accent:'#9a4a38',floors:13,form:'podium',style:'brick',sign:'wall'},
 polestar:{color:'#eeece8',accent:'#6e4a3a',floors:13,form:'podium',style:'plain',sign:'roof'},
 nakatono:{color:'#8a4a38',accent:'#e8dcc8',floors:5,form:'low',style:'brick',sign:'entrance'},
 abest:{color:'#b49b78',accent:'#3a2e22',floors:10,form:'slab',style:'tile',sign:'wall'},
 lamplight:{color:'#d6c9ae',accent:'#3a3128',floors:9,form:'slab',style:'stone',sign:'entrance'},
 viainn:{color:'#d9cfc0',accent:'#4a3a30',floors:14,form:'slab',style:'plain',sign:'wall'},
 knot:{color:'#9a5a44',accent:'#2b2b2b',floors:13,form:'complex',style:'brick',sign:'wall'},
 vista:{color:'#4b4f57',accent:'#e8e8e8',floors:13,form:'tower',style:'fin',sign:'vertical'},
 theb:{color:'#55575a',accent:'#222222',floors:11,form:'tower',style:'plain',sign:'wall'},
 karaksa:{color:'#d7d7d5',accent:'#222222',floors:13,form:'tower',style:'tile',sign:'wall'},
 newbudget:{color:'#d9d2c4',accent:'#2e7d4f',floors:12,form:'slab',style:'plain',sign:'vertical'},
 smilePremium:{color:'#e6e2d8',accent:'#e67e22',floors:13,form:'slab',style:'plain',sign:'roof'},
 mercure:{color:'#3a3230',accent:'#d81e7a',floors:15,form:'complex',style:'plain',sign:'roof'},
 toyokoSusukino:{color:'#c8a583',accent:'#00479d',floors:14,form:'slab',style:'tile',sign:'roof'},
 apaWest:{color:'#ddd6c8',accent:'#ff7a00',floors:9,form:'slab',style:'tile',sign:'roof'},
 comfort:{color:'#ddd6c4',accent:'#1f6f8b',floors:12,form:'tower',style:'plain',sign:'roof'},
 granbell:{color:'#f4f4f2',accent:'#222222',floors:17,form:'tower',style:'glass',sign:'wall'},
 sotetsu:{color:'#3c4148',accent:'#7fb3d5',floors:13,form:'tower',style:'plain',sign:'roof'},
 anaHoliday:{color:'#e8e6e0',accent:'#5aa13c',floors:9,form:'slab',style:'plain',sign:'wall'},
 routeinn:{color:'#c8b490',accent:'#1f4e79',floors:14,form:'complex',style:'tile',sign:'wall'},
 vessel:{color:'#c9beb0',accent:'#3f4448',floors:13,form:'podium',style:'stone',sign:'wall'},
 holidayExpress:{color:'#453d38',accent:'#0057a8',floors:13,form:'slab',style:'plain',sign:'entrance'},
 frame:{color:'#2a2a2c',accent:'#ffffff',floors:7,form:'slab',style:'plain',sign:'wall'},
 super:{color:'#e8e4da',accent:'#2e8b57',floors:15,form:'tower',style:'plain',sign:'vertical'},
 quintessa63:{color:'#d3c5ab',accent:'#24344d',floors:10,form:'slab',style:'plain',sign:'vertical'},
 quintessa:{color:'#343a40',accent:'#b9975b',floors:13,form:'tower',style:'fin',sign:'entrance'},
 axia:{color:'#4a4a4e',accent:'#c8a86a',floors:9,form:'slab',style:'plain',sign:'wall'},
 koko2nd:{color:'#3f444b',accent:'#e8e8e8',floors:14,form:'tower',style:'fin',sign:'wall'},
 swanky:{color:'#e3ddd2',accent:'#2a5a8a',floors:10,form:'slab',style:'plain',sign:'vertical'},
 nets:{color:'#ddd2c2',accent:'#b03a3a',floors:10,form:'tower',style:'plain',sign:'wall'},
 dormyAnnex:{color:'#7a5c42',accent:'#d9c9a8',floors:9,form:'slab',style:'tile',sign:'entrance'},
 fairfield:{color:'#c4ad8a',accent:'#2a5a8a',floors:13,form:'slab',style:'stone',sign:'roof'},
 ronshan:{color:'#bfae94',accent:'#7a3b2e',floors:9,form:'slab',style:'tile',sign:'wall'},
 androoms:{color:'#3a3f45',accent:'#a67c52',floors:13,form:'tower',style:'plain',sign:'entrance'},
 apaSouth:{color:'#e2dccf',accent:'#ff7a00',floors:10,form:'slab',style:'tile',sign:'roof'},
 smileSouth:{color:'#e6e2d8',accent:'#e67e22',floors:8,form:'slab',style:'plain',sign:'wall'},
 jasmac:{color:'#c4b096',accent:'#b08d4a',floors:11,form:'podium',style:'stone',sign:'wall'},
 jalcity:{color:'#e9e9e7',accent:'#c8102e',floors:13,form:'tower',style:'plain',sign:'roof'},
 ibis:{color:'#d8d2c6',accent:'#7ab648',floors:16,form:'tower',style:'plain',sign:'roof'},
 relief:{color:'#cbb99a',accent:'#7a5a3a',floors:9,form:'slab',style:'plain',sign:'entrance'},
 tiara:{color:'#ddd3c0',accent:'#b04a5a',floors:10,form:'slab',style:'plain',sign:'vertical'},
 oriental:{color:'#d8d5cc',accent:'#1f6fb2',floors:10,form:'complex',style:'plain',sign:'vertical'},
 excel:{color:'#cbbfa8',accent:'#7a2e2e',floors:20,form:'tower',style:'stone',sign:'wall'},
 quintessaNakajima:{color:'#d8cfba',accent:'#2c3e50',floors:11,form:'slab',style:'tile',sign:'wall'},
 unwind:{color:'#4a3b30',accent:'#a67c52',floors:10,form:'tower',style:'plain',sign:'entrance'},
 classe:{color:'#8f9296',accent:'#c8a87a',floors:10,form:'tower',style:'tile',sign:'entrance'},
 northcity:{color:'#9a8a76',accent:'#4a3a2a',floors:9,form:'slab',style:'stone',sign:'wall'},
 mystaysPremier:{color:'#c9b18c',accent:'#333333',floors:26,form:'tower',style:'balcony',sign:'roof'},
 livemax:{color:'#cfc0a8',accent:'#2456a6',floors:9,form:'slab',style:'plain',sign:'vertical'},
 vesselInn:{color:'#d9d9d6',accent:'#009444',floors:13,form:'slab',style:'plain',sign:'wall'},
 resolNakajima:{color:'#d6c4a4',accent:'#8a5a3a',floors:12,form:'podium',style:'stone',sign:'entrance'},
 vistaNakajima:{color:'#555a62',accent:'#e8e8e8',floors:13,form:'tower',style:'plain',sign:'vertical'},
 daiwaNakajima:{color:'#d8d2c6',accent:'#2a3a5a',floors:11,form:'slab',style:'plain',sign:'wall'},
 lifort:{color:'#cbb99e',accent:'#7a5c40',floors:17,form:'tower',style:'stone',sign:'roof'},
 courtyard:{color:'#f0ece4',accent:'#8a6a4a',floors:13,form:'podium',style:'plain',sign:'wall'},
 parkHotel:{color:'#e0d6bc',accent:'#3f6b4f',floors:11,form:'podium',style:'balcony',sign:'roof'},
 premierNakajima:{color:'#d9cbb2',accent:'#5a4632',floors:25,form:'tower',style:'plain',sign:'wall'},
 keikyu:{color:'#b99b78',accent:'#333333',floors:13,form:'slab',style:'plain',sign:'entrance'},
 keihan:{color:'#e4ded2',accent:'#8c1d40',floors:14,form:'tower',style:'tile',sign:'wall'},
 livemaxBudgetEkimae:{color:'#e3ded2',accent:'#c0392b',floors:8,form:'slab',style:'plain',sign:'vertical'},
 washingtonPlaza:{color:'#e9e7e1',accent:'#1f4e79',floors:14,form:'tower',style:'plain',sign:'wall'},
 toyokoNorth:{color:'#c2a37e',accent:'#00479d',floors:14,form:'slab',style:'tile',sign:'roof'},
 granbellBy:{color:'#9fc3d4',accent:'#3a4a52',floors:26,form:'tower',style:'glass',sign:'wall'},
 nakamuraya:{color:'#d9cdb2',accent:'#5a4632',floors:3,form:'low',style:'plain',sign:'entrance'},
 hyattCentric:{color:'#4b5258',accent:'#e8a33d',floors:26,form:'complex',style:'glass',sign:'wall'},
 yuen:{color:'#b8ab98',accent:'#4a3a2c',floors:13,form:'podium',style:'fin',sign:'entrance'},
 grandMercure:{color:'#c9bda6',accent:'#5a4a6a',floors:21,form:'podium',style:'stone',sign:'roof'},
 apaOdoriWest:{color:'#2f3338',accent:'#f2c200',floors:14,form:'tower',style:'tile',sign:'roof'},
 viewOdori:{color:'#cbb99c',accent:'#2a5a8a',floors:14,form:'slab',style:'stone',sign:'wall'},
 bespoke:{color:'#ececea',accent:'#1c1c1c',floors:13,form:'tower',style:'plain',sign:'roof'},
 apaOdoriSouth:{color:'#e0d8ca',accent:'#ff7a00',floors:11,form:'slab',style:'tile',sign:'entrance'},
 bougainvillea:{color:'#d6c8ac',accent:'#c94f7c',floors:7,form:'slab',style:'plain',sign:'entrance'},
 tmarkOdori:{color:'#5a4a3e',accent:'#c0a062',floors:11,form:'slab',style:'fin',sign:'entrance'},
 wyndham:{color:'#aeb6bc',accent:'#222222',floors:9,form:'slab',style:'plain',sign:'entrance'},
 holidaySuites:{color:'#e8e4dc',accent:'#5aa13c',floors:10,form:'slab',style:'plain',sign:'wall'},
 livemaxPremiumOdori:{color:'#e6e2d8',accent:'#c0392b',floors:12,form:'tower',style:'plain',sign:'wall'},
 prince:{color:'#f2f0ea',accent:'#274b73',floors:28,form:'tower',style:'tile',sign:'roof'},
 fungate:{color:'#ece9e2',accent:'#232a35',floors:10,form:'slab',style:'plain',sign:'vertical'},
 tetra:{color:'#cfc8bc',accent:'#b03a2e',floors:6,form:'low',style:'plain',sign:'vertical'},
 granbellTanuki:{color:'#3a3430',accent:'#c9a86a',floors:13,form:'tower',style:'fin',sign:'wall'},
 cabin:{color:'#d6c8ae',accent:'#2e5a4a',floors:10,form:'slab',style:'plain',sign:'vertical'},
 dansetsu:{color:'#7d6656',accent:'#5a4632',floors:12,form:'slab',style:'fin',sign:'entrance'},
 favlux:{color:'#3c3f42',accent:'#d9c9a8',floors:13,form:'tower',style:'fin',sign:'entrance'},
 globalview:{color:'#cfc0a0',accent:'#2a5a8a',floors:10,form:'slab',style:'tile',sign:'wall'},
 mystaysSusukino:{color:'#d9d7d2',accent:'#1f3a5f',floors:11,form:'tower',style:'plain',sign:'wall'},
 rembrandt:{color:'#e6e7e5',accent:'#3f4448',floors:11,form:'slab',style:'plain',sign:'roof'},
 annex:{color:'#6a5a4e',accent:'#c8b48a',floors:8,form:'slab',style:'plain',sign:'wall'},
 livemaxSusukino:{color:'#e8e4da',accent:'#c0392b',floors:9,form:'slab',style:'plain',sign:'roof'},
 intercontinental:{color:'#b9c0c4',accent:'#1a2e4a',floors:14,form:'complex',style:'glass',sign:'wall'},
 line:{color:'#e8e2d8',accent:'#6e2230',floors:6,form:'low',style:'balcony',sign:'vertical'},
 norte:{color:'#d8cfc0',accent:'#2e5a8a',floors:8,form:'slab',style:'plain',sign:'vertical'},
 mystaysAnnex:{color:'#d2c2a2',accent:'#2c3e50',floors:10,form:'slab',style:'tile',sign:'wall'},
 mystaysNakajima:{color:'#5a5d60',accent:'#1f3a5f',floors:7,form:'slab',style:'plain',sign:'wall'},
 maki:{color:'#d8cbb8',accent:'#6b4a2f',floors:3,form:'low',style:'plain',sign:'entrance'}
};
function hexCss(c){return typeof c==='string'?c:'#'+('000000'+c.toString(16)).slice(-6);}
function shadeCss(c,f){var h=hexCss(c).slice(1),n=parseInt(h,16);
 var r=Math.min(255,Math.round(((n>>16)&255)*f)),g=Math.min(255,Math.round(((n>>8)&255)*f)),b=Math.min(255,Math.round((n&255)*f));
 return 'rgb('+r+','+g+','+b+')';}
function seedOf(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
// Facade drawn from the checked exterior: wall colour and material
// (glass curtain / tile / brick / stone / balcony rows / vertical fins),
// real floor count as window rows, and the sign in its real position
// (roof band, wall band, vertical blade, or entrance only).
function facadeTexture(dest,look,face){
 var cv=document.createElement('canvas');cv.width=512;cv.height=1024;
 var g=cv.getContext('2d'),style=look.style||'plain';
 var seed=seedOf(dest.id);
 g.fillStyle=hexCss(look.color);g.fillRect(0,0,512,1024);
 if(style==='glass'){
  var gg=g.createLinearGradient(0,0,512,1024);
  gg.addColorStop(0,shadeCss(look.color,1.25));gg.addColorStop(0.5,shadeCss(look.color,0.8));
  gg.addColorStop(1,shadeCss(look.color,1.05));g.fillStyle=gg;g.fillRect(0,0,512,1024);
 }
 if(style==='tile'||style==='stone'){
  g.strokeStyle='rgba(0,0,0,0.16)';g.lineWidth=1;
  var th=style==='tile'?16:34;
  for(var ty=0;ty<1024;ty+=th){g.beginPath();g.moveTo(0,ty);g.lineTo(512,ty);g.stroke();}
  for(var tx=0;tx<512;tx+=42){g.beginPath();g.moveTo(tx,0);g.lineTo(tx,1024);g.stroke();}
 }
 if(style==='brick'){
  g.strokeStyle='rgba(0,0,0,0.22)';g.lineWidth=1;
  for(var by=0;by<1024;by+=11){g.beginPath();g.moveTo(0,by);g.lineTo(512,by);g.stroke();
   for(var bx=((by/11)%2)*21;bx<512;bx+=42){g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by+11);g.stroke();}}
 }
 // fine material grain so walls do not read as flat colour
 for(var gi=0;gi<2600;gi++){var gx0=(seed*97+gi*173)%512,gy0=(seed*57+gi*271)%1024;
  g.fillStyle=gi%2?'rgba(255,255,255,0.045)':'rgba(0,0,0,0.05)';
  g.fillRect(gx0,gy0,3,2);}
 var grad=g.createLinearGradient(0,0,512,0);
 grad.addColorStop(0,'rgba(0,0,0,0.20)');grad.addColorStop(0.5,'rgba(255,255,255,0.05)');
 grad.addColorStop(1,'rgba(0,0,0,0.24)');g.fillStyle=grad;g.fillRect(0,0,512,1024);
 var floors=Math.max(2,Math.min(40,look.floors||10));
 var topBand=(look.sign==='roof'||look.sign==='wall')&&face!=='side'?86:26;
 var groundH=Math.max(46,1024/floors*1.15);
 var rows=floors,cols=style==='glass'?(face==='side'?8:12):(face==='side'?5:8);
 var wh=(1024-topBand-groundH)/rows,ww=512/cols;
 for(var r=0;r<rows;r++){
  var y0=topBand+r*wh;
  g.fillStyle='rgba(0,0,0,0.20)';g.fillRect(0,y0+wh-3,512,3); // slab line
  g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(0,y0,512,2); // floor highlight
  if(style==='balcony'){
   g.fillStyle=shadeCss(look.color,0.72);g.fillRect(0,y0+wh*0.62,512,wh*0.34);
   g.fillStyle='rgba(20,26,36,0.55)';
   for(var bx2=4;bx2<512;bx2+=14)g.fillRect(bx2,y0+wh*0.62,3,wh*0.34);
  }
  for(var c=0;c<cols;c++){
   var lit=((seed+r*7+c*13)%10)<(style==='glass'?3:5);
   var wx=c*ww+ww*0.20,wy=y0+wh*0.18,wwd=ww*0.60,whd=wh*0.58;
   if(style==='glass'){wx=c*ww+3;wwd=ww-6;wy=y0+3;whd=wh-6;}
   g.fillStyle='rgba(12,16,24,0.85)';g.fillRect(wx-2,wy-2,wwd+4,whd+4);
   g.fillStyle=lit?'rgba(255,205,130,0.96)':(style==='glass'?'rgba(70,96,122,0.95)':'rgba(52,72,98,0.95)');
   g.fillRect(wx,wy,wwd,whd);
   if(lit){g.fillStyle='rgba(255,240,205,0.55)';g.fillRect(wx,wy,wwd,whd*0.35);}
   // centre mullion, transom and sill: windows read as real openings
   g.fillStyle='rgba(14,18,26,0.75)';
   g.fillRect(wx+wwd/2-1.5,wy,3,whd);
   g.fillRect(wx,wy+whd*0.34,wwd,2);
   g.fillStyle='rgba(255,255,255,0.20)';
   g.fillRect(wx-3,wy+whd+2,wwd+6,3);
  }
 }
 if(style==='fin'){
  g.fillStyle=shadeCss(look.color,0.62);
  for(var fx=0;fx<512;fx+=32)g.fillRect(fx,topBand,9,1024-topBand-groundH);
  g.fillStyle='rgba(255,255,255,0.14)';
  for(var fx2=9;fx2<512;fx2+=32)g.fillRect(fx2,topBand,3,1024-topBand-groundH);
 }
 // ground floor: lit entrance glass + name over the door
 var gy=1024-groundH;
 g.fillStyle=shadeCss(look.color,0.55);g.fillRect(0,gy,512,groundH);
 g.fillStyle='rgba(255,214,150,0.95)';
 for(var gx=18;gx<512-40;gx+=64)g.fillRect(gx,gy+groundH*0.34,48,groundH*0.62);
 g.fillStyle='rgba(20,26,36,0.8)';
 for(var gx2=18;gx2<512-40;gx2+=64)g.fillRect(gx2+22,gy+groundH*0.34,4,groundH*0.62);
 // storefront piers between the ground-floor glass
 g.fillStyle=shadeCss(look.color,0.42);
 for(var gx3=0;gx3<512;gx3+=64)g.fillRect(gx3,gy+groundH*0.30,10,groundH*0.70);
 var nm=(CFG.destNames||{})[dest.id]||dest.id;
 function nameBand(y,h,bg,fg){
  g.fillStyle=bg;g.fillRect(0,y,512,h);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  var fs=Math.min(46,h*0.62);g.font='700 '+fs+'px sans-serif';
  while(g.measureText(nm).width>486&&fs>13){fs-=2;g.font='700 '+fs+'px sans-serif';}
  g.fillText(nm,256,y+h/2+1);
 }
 if(face!=='side'&&(look.sign==='roof'||look.sign==='wall'))
  nameBand(0,86,hexCss(look.accent),'#ffffff');
 else {g.fillStyle=shadeCss(look.color,0.7);g.fillRect(0,0,512,26);}
 if(face==='front')nameBand(gy,Math.max(30,groundH*0.30),hexCss(look.accent),'#ffffff');
 if(look.sign==='vertical'&&face==='front'){
  g.fillStyle=hexCss(look.accent);g.fillRect(430,topBand,62,1024-topBand-groundH);
  g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';
  var chars=nm.replace(/\s/g,'').split('');
  var step=Math.min(54,(1024-topBand-groundH-30)/Math.max(1,chars.length));
  g.font='700 '+Math.min(40,step*0.8)+'px sans-serif';
  chars.forEach(function(ch,i){g.fillText(ch,461,topBand+26+i*step);});
 }
 var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;
}
function hotelDims(look){
 var f=look.form||'standard';
 if(f==='tower')return{w:26,d:26};
 if(f==='slab')return{w:42,d:22};
 if(f==='low')return{w:38,d:24};
 if(f==='podium'||f==='complex')return{w:30,d:26,pw:44,pd:34};
 return{w:34,d:24};
}
// Hotel positions stay at their address point. Only the selected
// hotel body is drawn, so pushing neighbours apart only shifted the
// pin, label and route away from the real building (46 hotels moved
// up to 44m). Do not move dest.pos.
 // Remaining 88 hotels redrawn as permanent buildings
 // (2026-12-10): exterior photos and map positions checked for
 // every hotel; [id,cx,cz,w,d,h,kind,base,accent,sign,signBg,
 // signFg,podH]. Centres are the map building centres.
var HOTEL_PERM=[
 ['kokoEkimae',16,-450,26,26,38,'stripes','#e8e9ea','#3a4048','KOKO HOTEL','#1d2733','#ffffff',7],
 ['apaTkp',107,-594,24,35,34,'darkgrid','#23272c','#c8a15a','APA HOTEL','#c8a15a','#111111',15],
 ['hashimoto',568,-22,38,17,22,'balc','#cbb99a','#2a6db0','ホテルハシモト','#ffffff','#1a5a9c',4],
 ['rb',74,-644,26,19,36,'grid','#d6cbb4','#0a6b3a','R&B HOTEL','#0a5a34','#ffffff',4],
 ['jrinnSouth',260,-687,21,35,34,'vfin','#d9d9d6','#2e6b4f','JR INN','#222222','#ffffff',4],
 ['jrinn',-432,-917,55,14,33,'vfin','#e3e6e8','#333333','JR INN','#2b2b2b','#ffffff',4],
 ['lamplight',-399,250,8,44,30,'dark','#3a3f44','#c9a86a','LAMP LIGHT BOOKS','#222222','#ffffff',4],
 ['newbudget',-272,346,14,29,38,'darkgrid','#3c4147','#1a3a7a','NEW BUDGET','#14306e','#ffffff',0],
 ['apaWest',-302,483,42,28,30,'grid','#d9b8ac','#0a7a5c','APA HOTEL','#0a6b4f','#ffffff',4],
 ['quintessa63',196,673,22,26,33,'darkgrid','#343a42','#e8e8e8','QUINTESSA','#111111','#ffffff',8],
 ['swanky',-199,717,22,13,32,'grid','#e3ddd2','#c0392b','SWANKY HOTEL','#d94f6a','#ffffff',4],
 ['ronshan',582,384,46,12,30,'grid','#e6e8e6','#8a6a3a','Hotel Ronshan','#e8e0cc','#7a3b2e',7],
 ['smileSouth',563,778,20,24,27,'fins','#e6e2d8','#d9232e','Smile Hotel','#222222','#ffffff',9],
 ['tiara',213,818,19,9,32,'grid','#ddd3c0','#6b3a44','ティアラホテル','#6b3a44','#ffffff',4],
 ['unwind',32,1020,16,22,32,'dark','#4a3b30','#d94f30','Unwind','#3a2a20','#ff6a4a',4],
 ['mystaysPremier',407,1047,29,21,85,'grid','#c9b18c','#333333','MYSTAYS PREMIER','#333333','#ffffff',8],
 ['resolNakajima',88,1127,35,22,40,'grid','#d8d2c4','#8a4a3a','HOTEL RESOL','#5a3428','#4a90ff',11],
 ['lifort',410,1324,40,26,56,'grid','#cbb99e','#2a5a8a','ホテルライフォート札幌','#2a5a8a','#ffffff',6],
 ['keihan',-470,-970,36,23,46,'brick','#c4a08e','#8c3a2e','HOTEL KEIHAN','#e8e8e8','#333333',7],
 ['toyokoNorth',175,-1149,26,30,45,'grid','#c2a37e','#00479d','toyoko inn','#ffffff','#00479d',4],
 ['apaOdoriWest',-655,86,10,24,44,'darkgrid','#2f3338','#f06414','APA HOTEL','#f06414','#ffffff',8],
 ['apaOdoriSouth',-407,179,33,48,36,'brick','#b0704f','#f06414','APA HOTEL','#e85a10','#ffffff',6],
 ['wyndham',-346,161,15,33,30,'grid','#aeb6bc','#222222','WYNDHAM GARDEN','#111111','#ffffff',4],
 ['fungate',-597,357,19,25,33,'grid','#ece9e2','#232a35','FUN GATE HOTEL','#232a35','#ffffff',0],
 ['cabin',-343,642,30,26,33,'brick','#b8734a','#5a3428','CABIN','#ffffff','#333333',7],
 ['globalview',-377,707,16,30,33,'grid','#cfc0a0','#8a2a3a','HOTEL GLOBAL VIEW','#333333','#ffffff',7],
 ['annex',2,823,21,22,26,'grid','#6a5a4e','#c8b48a','Hotel annex','#333333','#ffffff',0],
 ['norte',470,1392,34,24,34,'balc','#e0d4c0','#b03a3a','ノルテ','#a02a2a','#ffffff',8],
 ['maki',-241,1778,27,15,10,'grid','#e8e9e7','#2a5a4a','ホテル牧','#ffffff','#1a3a5a',0],
 ['tokeidai',23,-547,18,10,24,'brick','#9c4a36','#6e2f22','HOTEL時計台','#2a2a2a','#ffffff',0],
 ['kokoOdori',-289,97,20,42,34,'stripes','#ccd1d8','#343a42','KOKO HOTEL','#1c2126','#ffffff',6],
 ['kokoSusukino',-140,712,34,20,40,'grid','#e9e7e1','#22262c','KOKO HOTEL','#22262c','#ffffff',5],
 ['regionia',150,-556,22,35,38,'grid','#d6d3ce','#20242a','REGIONIA','#20242a','#e8dcc8',7],
 ['jrinnNorth2',172,-574,24,25,44,'vfin','#c9ccd0','#1f5fa8','JR INN','#ffffff','#1f5fa8',8],
 ['nakatono',-403,34,16,16,18,'grid','#8d857c','#5a534c','','#3a3632','#e8dcc8',0],
 ['theb',229,207,18,19,38,'stripes','#e8e4dc','#8a6a52','the b','#222222','#ffffff',5],
 ['smilePremium',447,269,37,29,44,'stripes','#e9e6e0','#7a5a5e','Smile Hotel PREMIUM','#1e1e22','#ffffff',9],
 ['holidayExpress',-232,535,28,22,44,'grid','#cdb2a2','#0057a8','Holiday Inn Express','#0057a8','#ffffff',6],
 ['axia',-76.3,700.9,13,18,31,'grid','#c9b8a2','#c0392b','アクシアイン','#c0392b','#ffffff',6],
 ['nets',121,747,15,28,34,'balc','#e3d5c0','#b07a4a','NETS','#ffffff','#b03a3a',0],
 ['androoms',535,651,26,14,46,'dark','#3d4249','#a67c52','androoms','#22262c','#e8dcc8',5],
 ['ibis',257,970,49,41,54,'grid','#eef0ee','#7ab648','ibis styles','#7ab648','#ffffff',8],
 ['oriental',144,990,40,37,34,'grid','#dcdad2','#1f6fb2','オリエンタル','#1f6fb2','#ffffff',5],
 ['classe',370,922,36,10,34,'grid','#9a9da0','#c8a87a','CLASSE STAY','#eceae6','#555555',5],
 ['livemax',287,1021,21,19,32,'glass','#a8bcc8','#2456a6','LIVEMAX','#2456a6','#ffffff',6],
 ['vistaNakajima',65,1177,17,25,44,'grid','#f0efec','#3a3f45','HOTEL VISTA','#ffffff','#333333',5],
 ['premierNakajima',-7,1255,38,32,100,'grid','#e8e4da','#5a4632','PREMIER','#5a4632','#ffffff',10],
 ['livemaxBudgetEkimae',-569,-955,17,16,28,'balc','#cfcbc4','#c0392b','LIVEMAX','#e8e4da','#2456a6',5],
 ['granbellBy',458,-1199,44,36,100,'glass','#b9d2de','#3a4a52','GRANBELL','#1e2a32','#ffffff',10],
 ['yuen',-516,-351,34,28,44,'fins','#c4b8a6','#4a3a2c','由縁','#efe8dc','#4a3a2c',10],
 ['viewOdori',-572,16,60,37,52,'grid','#cbb99c','#2a5a8a','VIEW HOTEL','#2a3a4a','#ffffff',10],
 ['bougainvillea',-418,269,16,15,26,'grid','#d8c8ae','#2e7d6b','ブーゲンビリア','#f2efe8','#2e7d6b',5],
 ['holidaySuites',-521,271,34,47,38,'glass','#bcc0c4','#2a4a6a','Holiday Inn & Suites','#222222','#ffffff',12],
 ['tetra',-669,347,16,24,22,'grid','#c9beb2','#1f6fb2','テトラスピリット','#1f6fb2','#ffffff',5],
 ['dansetsu',664,490,43,26,42,'fins','#8a6f5c','#3a3230','暖雪','#3a3230','#ffffff',8],
 ['mystaysSusukino',18,768,32,23,38,'grid','#e9e7e2','#1f3a5f','MYSTAYS','#1f3a5f','#ffffff',5],
 ['livemaxSusukino',-147,805,10,17,32,'darkgrid','#8f9296','#c96a2e','LIVEMAX','#ffffff','#333333',6],
 ['mystaysAnnex',427,1445,18,15,34,'glass','#ccd2d6','#2c3e50','MYSTAYS','#1c2126','#ffffff',5],
 ['hokke',42,-562,25,20,32,'grid','#cfc4ae','#2456a6','法華クラブ','#1e4f9c','#ffffff',4],
 ['wbfChuo',364,48,22,26,29,'grid','#d8cbb8','#4a423c','WBF','#3a332e','#ffffff',7],
 ['pearl',73,-665,22,22,29,'grid','#cfc4b0','#3f7a5a','パールシティ','#2456a6','#ffffff',4],
 ['sangran',-60,-261,30,36,26,'brick','#8a5a4a','#3a4a52','SAN GRAN','#ffffff','#5a3a6a',12],
 ['toyokoSouth',213,-738,20,20,32,'balc','#e3d5bd','#0058a8','toyoko inn','#ffffff','#0058a8',4],
 ['abest',-215,212,34,28,34,'brick','#d9c3a5','#4f7a68','HOTEL ABEST','#222222','#ffffff',5],
 ['karaksa',-142,262,13,48,42,'fins','#e8e8e6','#2e9e5b','karaksa hotel','#6a6d70','#ffffff',10],
 ['toyokoSusukino',202,315,33,22,45,'grid','#c8a583','#00479d','東横イン','#ffffff','#00479d',5],
 ['frame',-302,547,18,31,24,'dark','#555a5e','#c0272d','FRAME HOTEL','#b02020','#f2c14e',4],
 ['koko2nd',-7,630,12,46,45,'fins','#9a8d7c','#3f444b','KOKO HOTEL','#2e3238','#ffffff',9],
 ['dormyAnnex',-239,279,17,48,30,'brick','#8a5f4d','#2e7a4a','dormy inn ANNEX','#4a382c','#ffffff',5],
 ['apaSouth',463,731,22,20,32,'grid','#e8d9c8','#ff7a00','APA HOTEL','#1c1c1c','#f2c14e',5],
 ['relief',282,906,13,35,30,'stripes','#c9bda6','#c0272d','HOTEL RELIEF','#3a3d40','#ffffff',5],
 ['quintessaNakajima',-11,1009,45,32,36,'grid','#d8cfba','#4a382c','QUINTESSA','#3a2e26','#ffffff',9],
 ['northcity',456,1050,20,18,30,'grid','#d6c6a8','#4a3a2a','HOTEL NORTH CITY','#3a332c','#ffffff',5],
 ['vesselInn',207,1041,23,43,42,'balc','#d9d9d6','#009444','VESSEL INN','#e8e8e6','#009444',4],
 ['daiwaNakajima',23,1175,53,24,36,'grid','#eceae4','#2a3a5a','Daiwa Roynet','#3a3d40','#ffffff',6],
 ['keikyu',-259,-1076,37,20,42,'brick','#b99b78','#5a4632','KEIKYU EX HOTEL','#5a4632','#ffffff',5],
 ['washingtonPlaza',152,-1148,18,30,45,'grid','#e9e7e1','#3a3d40','WASHINGTON HOTEL PLAZA','#e9e7e1','#333333',5],
 ['nakamuraya',-536,-532,30,22,11,'grid','#d9cdb2','#5a4632','旅館中村屋','#3a2e26','#e8e8e8',4],
 ['grandMercure',-993,-212,52,40,68,'grid','#c9bda6','#3a3d40','Grand Mercure','#2e2a33','#ffffff',12],
 ['bespoke',346,94,21,18,42,'grid','#ececea','#1c1c1c','BESPOKE HOTEL','#ececea','#1c1c1c',5],
 ['tmarkOdori',-428,198,28,26,36,'darkgrid','#6a6d70','#c9ccce','Tmark City Hotel','#2e2a26','#ffffff',5],
 ['livemaxPremiumOdori',-639,212,12,23,39,'balc','#d9d9d6','#c0392b','HOTEL LIVEMAX','#4a4d50','#ffffff',8],
 ['granbellTanuki',-501,328,16,43,42,'dark','#4a4d50','#b08a5a','GRANBELL HOTEL','#2e2a26','#ffffff',6],
 ['favlux',-279,732,21,20,42,'brick','#7a5a4e','#d9c9a8','FAV','#3a2e26','#ffffff',5],
 ['rembrandt',-62,771,14,48,36,'stripes','#e6e7e5','#3f4448','REMBRANDT','#e6e7e5','#222222',6],
 ['line',-79,906,21,10,20,'balc','#ece6da','#6e2230','ライン','#6e2230','#a8c8e8',4],
 ['mystaysNakajima',405,1826,36,28,24,'grid','#c9ccce','#1f3a5f','HOTEL MYSTAYS','#1c1c1c','#ffffff',4],
];
function inHotelPerm(x,z){
 var CS=0.9831,SN=0.1830;
 for(var i=0;i<HOTEL_PERM.length;i++){var p=HOTEL_PERM[i];
  var dx=x-p[1],dz=z-p[2];
  if(Math.abs(dx)>70||Math.abs(dz)>70)continue;
  var lx=CS*dx-SN*dz,lz=SN*dx+CS*dz;
  if(Math.abs(lx)<p[3]/2+3&&Math.abs(lz)<p[4]/2+3)return true;}
 // Batch / landmark hotels too: generic PLATEAU/fill buildings left
 // inside them spilled over the street and hid the real building
 // (user photos 2026-12-10, Susukino / Nakajima Park).
 if(typeof LANDMARK_HOTEL!=='undefined'){
  for(var j=0;j<DESTS.length;j++){var d=DESTS[j],lm=LANDMARK_HOTEL[d.id];
   if(!lm)continue;
   var dx2=x-d.pos[0],dz2=z-d.pos[1];
   if(Math.abs(dx2)>80||Math.abs(dz2)>80)continue;
   var lx2=CS*dx2-SN*dz2,lz2=SN*dx2+CS*dz2;
   if(Math.abs(lx2)<lm.w/2+2&&Math.abs(lz2)<lm.d/2+2)return true;}}
 return false;}
// Hotels that are already drawn as detailed landmarks: no second body,
// the pin sits on the landmark. h = height, w/d = landmark footprint.
var LANDMARK_HOTEL={stream:{h:79,w:66,d:54},parkHotel:{h:42,w:84,d:96},
 intercontinental:{h:60,w:72,d:44},grand:{h:58,w:44,d:40},
 monterey:{h:94,w:58,d:52},newotani:{h:46,w:50,d:70},fairfield:{h:46,w:56,d:44},tokurei:{h:50,w:112,d:48},nikko:{h:173,w:60,d:60},cross:{h:66,w:35,d:22},resol:{h:46,w:46,d:34},mercure:{h:52,w:52,d:40},granbell:{h:44,w:48,d:38},gracery:{h:70,w:45,d:41},mitsui:{h:46,w:28,d:36},mitsuiWest:{h:44,w:28,d:36},keio:{h:85,w:64,d:48},forza:{h:62,w:34,d:34},ana:{h:86,w:44,d:40},
 richEkimae:{h:48,w:38,d:34},gate:{h:72,w:52,d:44},tokyuStaySapporo:{h:48,w:36,d:34},royalCanvas:{h:40,w:44,d:36},richmond:{h:40,w:42,d:34},tokyuStayOdori:{h:46,w:38,d:34},gardenpalace:{h:50,w:48,d:38},sotetsu:{h:46,w:42,d:36},anaHoliday:{h:34,w:46,d:36},super:{h:52,w:24,d:30},vessel:{h:48,w:42,d:36},polestar:{h:46,w:64,d:58},prince:{h:107,w:50,d:50},solaria:{h:50,w:44,d:36},
 dormy:{h:30,w:42,d:34},lagent:{h:48,w:44,d:36},viainn:{h:48,w:40,d:34},knot:{h:45,w:26,d:34},vista:{h:44,w:34,d:32},apa:{h:34,w:46,d:36},daiwa:{h:44,w:44,d:36},comfort:{h:42,w:40,d:34},routeinn:{h:48,w:46,d:38},quintessa:{h:47,w:40,d:34},jasmac:{h:38,w:56,d:44},jalcity:{h:44,w:42,d:36},excel:{h:82,w:48,d:40},courtyard:{h:44,w:52,d:40},sosei:{h:20,w:29,d:104},hyattCentric:{h:111,w:58,d:42}};
HOTEL_PERM.forEach(function(p){LANDMARK_HOTEL[p[0]]={h:p[5],w:p[3],d:p[4],pod:p[12]||0};});
// Hand-drawn ground landmarks that replace generic city/PLATEAU bodies:
// [cx,cz,w,d] on the street grid, sized from dist/sky/city2.json
// footprints (Chuo Bus terminal; Sapporo Factory north and south blocks).
var HAND_GROUND=[[136.9,409.1,22,34],[203.1,398.9,53,35],[154.4,403.8,20,27],[147,430.2,27,23],[488,-282,88,74],[855,-693,198,98],[880,-578,196,112],[-70,1750,56,40],[170,1330,76,56]];
function inHandGround(x,z){
 var CS=0.9831,SN=0.1830;
 for(var i=0;i<HAND_GROUND.length;i++){var p=HAND_GROUND[i];
  var dx=x-p[0],dz=z-p[1];
  if(Math.abs(dx)>130||Math.abs(dz)>130)continue;
  var lx=CS*dx-SN*dz,lz=SN*dx+CS*dz;
  if(Math.abs(lx)<p[2]/2+3&&Math.abs(lz)<p[3]/2+3)return true;}
 return false;}
// Every hand-drawn building body (landmarks, hotels, tenants ...) wins
// over the generic data building (PLATEAU / OSM fill) on the same lot.
// Before 2026-12-11 this relied on hand-listed uZones circles, which
// left tall data buildings poking out of the top of landmarks and data
// buildings standing inside hotels. The bodies are read from the scene
// once (after landmarks are built, before the data arrives): solid boxes
// standing on the ground, 8 m or taller, 60 m2 or more. A data building
// is hidden when at least half of its roof lies inside such bodies.
// tools/check_overlap.js reports what is left.
var HAND_BODIES=null;
function collectHandBodies(){
 if(HAND_BODIES)return HAND_BODIES;
 var list=[],grid={},v=new THREE.Vector3(),m4=new THREE.Matrix4();
 function hullOf(pts){pts.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
  function cr(o,a,b){return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
  var lo=[],up=[],i;
  for(i=0;i<pts.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],pts[i])<=0)lo.pop();lo.push(pts[i]);}
  for(i=pts.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],pts[i])<=0)up.pop();up.push(pts[i]);}
  up.pop();lo.pop();return lo.concat(up);}
 function add(o,mw){
  var g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();var bb=g.boundingBox;
  var pts=[],y0=1e9,y1=-1e9,xs=[bb.min.x,bb.max.x],ys=[bb.min.y,bb.max.y],zs=[bb.min.z,bb.max.z];
  for(var a=0;a<2;a++)for(var b=0;b<2;b++)for(var c=0;c<2;c++){
   v.set(xs[a],ys[b],zs[c]).applyMatrix4(mw);pts.push([v.x,v.z]);if(v.y<y0)y0=v.y;if(v.y>y1)y1=v.y;}
  if(y0<-1||y0>1.5||y1-y0<8)return;
  var h=hullOf(pts),ar=0,mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
  for(var i=0;i<h.length;i++){var p=h[i],q=h[(i+1)%h.length];ar+=p[0]*q[1]-q[0]*p[1];
   mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mnz=Math.min(mnz,p[1]);mxz=Math.max(mxz,p[1]);}
  if(Math.abs(ar)/2<60)return;
  var bi=list.length;list.push(h);
  for(var gx=Math.floor(mnx/50);gx<=Math.floor(mxx/50);gx++)for(var gz=Math.floor(mnz/50);gz<=Math.floor(mxz/50);gz++)
   (grid[gx+','+gz]=grid[gx+','+gz]||[]).push(bi);}
 (function walk(o){
  if(!o.visible||o===buildingGroup)return;
  if(o.isMesh&&o.geometry&&(o.geometry.type==='BoxGeometry'||o.geometry.type==='ExtrudeGeometry'||
     (o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radiusBottom>=5))){
   var mats=[].concat(o.material),op=0;
   mats.forEach(function(m){op=Math.max(op,m.transparent?m.opacity:1);});
   if(op>=0.8&&mats[0].depthTest!==false){
    if(o.isInstancedMesh){for(var i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);add(o,m4);}}
    else add(o,o.matrixWorld);}}
  for(var k=0;k<o.children.length;k++)walk(o.children[k]);})(scene.updateMatrixWorld(true)||scene);
 return HAND_BODIES={list:list,grid:grid};}
function inHandBody(x,z){
 var hb=collectHandBodies(),lst=hb.grid[Math.floor(x/50)+','+Math.floor(z/50)];
 if(!lst)return false;
 for(var i=0;i<lst.length;i++){var h=hb.list[lst[i]],inside=true;
  for(var j=0;j<h.length&&inside;j++){var p=h[j],q=h[(j+1)%h.length];
   if((q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])<0)inside=false;}
  if(inside)return true;}
 return false;}
// share (0..1) of a flat roof given as triangles [ax,az,bx,bz,cx,cz,...]
// that lies inside hand-drawn bodies, by area
function handShare(tris){
 var tot=0,inn=0;
 for(var i=0;i<tris.length;i+=6){
  var a=Math.abs((tris[i+2]-tris[i])*(tris[i+5]-tris[i+1])-(tris[i+4]-tris[i])*(tris[i+3]-tris[i+1]))/2;
  if(a<=0)continue;tot+=a;
  var gx=(tris[i]+tris[i+2]+tris[i+4])/3,gz=(tris[i+1]+tris[i+3]+tris[i+5])/3;
  if(inHandBody(gx,gz))inn+=a/4;
  for(var k=0;k<6;k+=2)if(inHandBody((tris[i+k]+gx)/2,(tris[i+k+1]+gz)/2))inn+=a/4;}
 return tot>0?inn/tot:0;}
function makeHotelBuilding(dest){
 // Drawn permanently as part of a landmark: no second body.
 if(LANDMARK_HOTEL[dest.id]){dest._h=LANDMARK_HOTEL[dest.id].h;
   // trial page only: entrance in front of the hand-drawn body (body untouched)
   if(UGR&&UGR.hotelEntrance&&dest.area!=='spot'){
    var lm=LANDMARK_HOTEL[dest.id],eg=new THREE.Group();
    var emat=function(map){var m=new THREE.MeshLambertMaterial({map:map,transparent:true,opacity:0});
     m.userData.baseOpacity=1;return m;};
    var esolid=function(color,op){var m=new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:0});
     m.userData.baseOpacity=op===undefined?1:op;return m;};
    UGR.hotelEntrance(eg,{W:lm.w,D:lm.d+(lm.pod?2:0),H:lm.h,look:HOTEL_LOOK[dest.id]||{},
     dest:dest,mat:emat,solid:esolid,parts:destPinParts,
     name:(CFG.destNames||{})[dest.id]||dest.id});
    eg.position.set(dest.pos[0],0,dest.pos[1]);eg.rotation.y=0.184;return eg;}
   return new THREE.Group();}
 // Spot landmark drawn permanently (TV Tower: 144 m, official FAQ;
 // the drawn tower already stands 144 m): no second body, but the
 // real height drives the arrival framing instead of the 40 m default.
 if(dest.h){dest._h=dest.h;return new THREE.Group();}
 var look=HOTEL_LOOK[dest.id];if(!look)return null;
 var floors=Math.max(2,look.floors||10);
 var H=Math.max(9,Math.min(140,floors*3.3+2));
 dest._h=H;
 var grp=new THREE.Group();
 var dim=hotelDims(look),W=dim.w,D=dim.d;
 dest._hideR=Math.max(31,(dim.pw||W)*0.64);
 function mat(map){var m=new THREE.MeshLambertMaterial({map:map,transparent:true,opacity:0});
  m.userData.baseOpacity=1;return m;}
 function solid(color,op){var m=new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:0});
  m.userData.baseOpacity=op===undefined?1:op;return m;}
 var front=mat(facadeTexture(dest,look,'front'));
 var back=mat(facadeTexture(dest,look,'back'));
 var side=mat(facadeTexture(dest,look,'side'));
 var roofMat=solid(0xdfe7f0); // snow roof
 var body=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),
  [side,side,roofMat,roofMat,front,back]);
 body.position.y=H/2;body.renderOrder=9;grp.add(body);destPinParts.push(body);
 // parapet + rooftop plant, so the top reads as a real roof
 var par=new THREE.Mesh(new THREE.BoxGeometry(W+1.2,1.6,D+1.2),solid(look.color));
 par.position.y=H+0.6;par.renderOrder=9;grp.add(par);destPinParts.push(par);
 var cornice=new THREE.Mesh(new THREE.BoxGeometry(W+2.4,1.1,D+2.4),solid(look.accent));
 cornice.position.y=H-0.4;cornice.renderOrder=9;grp.add(cornice);destPinParts.push(cornice);
 if(floors>=8){ // setback top floor behind the parapet, as on real towers
  var topF=new THREE.Mesh(new THREE.BoxGeometry(W*0.82,3.0,D*0.82),
   solid(0x46586a));
  topF.position.y=H+1.5;topF.renderOrder=9;grp.add(topF);destPinParts.push(topF);}
 var plant=new THREE.Mesh(new THREE.BoxGeometry(W*0.34,3.2,D*0.3),solid(0x8b95a2));
 plant.position.set(-W*0.18,H+2.2,-D*0.14);plant.renderOrder=9;
 grp.add(plant);destPinParts.push(plant);
 if(look.sign==='roof'){
  var signTexC=document.createElement('canvas');signTexC.width=1024;signTexC.height=128;
  var sg=signTexC.getContext('2d');
  sg.fillStyle=hexCss(look.accent);sg.fillRect(0,0,1024,128);
  sg.fillStyle='#ffffff';sg.textAlign='center';sg.textBaseline='middle';
  var snm=(CFG.destNames||{})[dest.id]||dest.id,sfs=76;
  sg.font='700 '+sfs+'px sans-serif';
  while(sg.measureText(snm).width>980&&sfs>24){sfs-=4;sg.font='700 '+sfs+'px sans-serif';}
  sg.fillText(snm,512,68);
  var signMat=mat(new THREE.CanvasTexture(signTexC));
  var signEdge=solid(look.accent);
  var roofSign=new THREE.Mesh(new THREE.BoxGeometry(Math.min(W*1.15,46),4.6,1.2),
   [signEdge,signEdge,signEdge,signEdge,signMat,signMat]);
  roofSign.position.set(0,H+4.4,D/2-1.2);roofSign.renderOrder=10;
  grp.add(roofSign);destPinParts.push(roofSign);
 }
 // low-rise podium with shopfronts for complex / podium hotels
 if(dim.pw){
  var podH=Math.min(13,H*0.34);
  var podLook=Object.assign({},look,{floors:3,sign:'entrance'});
  var podFront=mat(facadeTexture(dest,podLook,'front'));
  var podSide=mat(facadeTexture(dest,podLook,'side'));
  var pod=new THREE.Mesh(new THREE.BoxGeometry(dim.pw,podH,dim.pd),
   [podSide,podSide,roofMat,roofMat,podFront,podSide]);
  pod.position.y=podH/2;pod.renderOrder=9;grp.add(pod);destPinParts.push(pod);
 }
 // grounded plinth + snow apron so the building never floats
 var shadow=new THREE.Mesh(new THREE.PlaneGeometry(W+14,D+14),
  new THREE.MeshBasicMaterial({color:0x1a2436,transparent:true,opacity:0,depthWrite:false}));
 shadow.material.userData.baseOpacity=0.38;
 shadow.rotation.x=-Math.PI/2;shadow.position.y=0.18;shadow.renderOrder=6;
 grp.add(shadow);destPinParts.push(shadow);
 var plinth=new THREE.Mesh(new THREE.BoxGeometry(W+3,2.2,UGR&&UGR.hotelEntrance?D+0.6:D+3),solid(0x6e7884));
 plinth.position.y=1.1;plinth.renderOrder=8;grp.add(plinth);destPinParts.push(plinth);
 var apron=new THREE.Mesh(new THREE.BoxGeometry(W+6,0.5,D+6),solid(0xe8eef4,0.97));
 apron.position.y=0.25;apron.renderOrder=7;grp.add(apron);destPinParts.push(apron);
 if(UGR&&UGR.hotelEntrance)UGR.hotelEntrance(grp,{W:W,D:D,H:H,look:look,dest:dest,mat:mat,solid:solid,parts:destPinParts,name:(CFG.destNames||{})[dest.id]||dest.id});
 else{
 var canopy=new THREE.Mesh(new THREE.BoxGeometry(17,0.8,6.5),solid(look.accent,0.98));
 canopy.position.set(0,5.0,D/2+2.2);canopy.renderOrder=9;
 grp.add(canopy);destPinParts.push(canopy);
 var door=new THREE.Mesh(new THREE.PlaneGeometry(12,8.5),
  new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false}));
 door.material.userData.baseOpacity=0.95;
 door.position.set(0,4.2,D/2+0.4);door.renderOrder=10;grp.add(door);destPinParts.push(door);
 }
 grp.position.set(dest.pos[0],0,dest.pos[1]);
 grp.rotation.y=0.184; // street-grid alignment: never angled across a road
 return grp;
}

// ---------- scene ----------
var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x141c30,2200,5600);
// near 0.35, not 1: at walking eye level signs and walls pass within
// a metre, and a 1 m near plane clipped through them (owner 2026-12-12)
var camera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,0.35,9000);
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(IS_PHONE?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
document.getElementById('scene').appendChild(renderer.domElement);
// black cover for the tour opening (fade out, place at the gate, fade in)
var tourFadeEl=document.createElement('div'),tourFadeOp=0,tourFadeShown=0;
tourFadeEl.style.cssText='position:absolute;inset:0;background:#000;opacity:0;display:none;pointer-events:none';
document.getElementById('scene').appendChild(tourFadeEl);
// Big turn-direction arrow shown in mid-air at screen centre while
// approaching a corner / escalator / stairs (owner 2026-12-13:
// the walk was too fast to tell which way it turned). A DOM overlay
// so walls and signs can never bury it.
var turnArrowEl=document.createElement('div');
turnArrowEl.style.cssText='position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);'+
 'font-size:112px;line-height:1;font-weight:700;color:#e8c87a;opacity:0;display:none;'+
 'pointer-events:none;text-shadow:0 2px 0 #14202e,0 -2px 0 #14202e,2px 0 0 #14202e,-2px 0 0 #14202e,0 6px 22px rgba(0,0,0,.55)';
document.getElementById('scene').appendChild(turnArrowEl);
// Owner 2026-12-16 picked B on the trial page (a filled thick arrow in
// see-through red, under the ceiling at 56%); 2026-12-17 「黄色の矢印に
// なってるな」 on the live page, so live uses it too.
var ARW_ROT={right:0,down:90,left:180,up:-90};
function redArrowStyle(el){
 el.style.top='56%';el.style.fontSize='0';el.style.textShadow='none';el.style.color='transparent';
 el.style.width='min(190px,44vw)';el.style.filter='drop-shadow(0 4px 10px rgba(0,0,0,.35))';}
function redArrowSet(el,dir){
 if(el._dir===dir)return;el._dir=dir;
 if(!(dir in ARW_ROT)){el.innerHTML='';return;}
 el.innerHTML='<svg viewBox="0 0 200 200" width="100%" style="display:block">'+
  '<g transform="rotate('+ARW_ROT[dir]+' 100 100)">'+
  '<polygon points="8,70 112,70 112,22 194,100 112,178 112,130 8,130" fill="#E24B4A" fill-opacity="0.55"/>'+
  '</g></svg>';}
if(UGR&&UGR.turnArrowStyle)UGR.turnArrowStyle(turnArrowEl);else redArrowStyle(turnArrowEl);
var TURN_GLYPH={left:'\u2190',right:'\u2192',down:'\u2193',up:'\u2191'};
function showTurnArrow(dir,op){
 if(op<=0.01){turnArrowEl.style.display='none';return;}
 if(UGR&&UGR.turnArrowSet)UGR.turnArrowSet(turnArrowEl,dir);
 else redArrowSet(turnArrowEl,dir);
 turnArrowEl.style.display='block';
 turnArrowEl.style.opacity=String(Math.min(1,op));}
// Walking guide during the tour (owner 2026-12-17, after comparing
// with an Umeda underground walk): the area name top-left, the next
// turn with its distance ("◯m先 左に曲がる") bottom-left, and a
// heading-up mini map on the right. DOM overlays like the turn arrow,
// so the passage geometry can never cover them.
var HUD_PANEL='position:absolute;pointer-events:none;display:none;z-index:5;'+
 'background:rgba(16,26,40,.84);color:#fff;border-radius:12px;'+
 'box-shadow:0 2px 10px rgba(0,0,0,.35);font-weight:700;';
var hudArea=document.createElement('div');
hudArea.style.cssText=HUD_PANEL+'left:10px;top:104px;padding:6px 12px;font-size:15px;'+
 'border-left:5px solid #19b8a6;max-width:62%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
var hudTurn=document.createElement('div');
hudTurn.style.cssText=HUD_PANEL+'left:10px;bottom:276px;padding:8px 14px 8px 10px;font-size:17px;'+
 'display:none;align-items:center;gap:8px;max-width:70%';
var hudTurnIcon=document.createElement('span');
hudTurnIcon.style.cssText='font-size:28px;line-height:1;color:#ff6a5c';
var hudTurnText=document.createElement('span');
hudTurn.appendChild(hudTurnIcon);hudTurn.appendChild(hudTurnText);
var HUD_MAP=108,hudMap=document.createElement('canvas');
hudMap.style.cssText=HUD_PANEL+'right:10px;top:228px;width:'+HUD_MAP+'px;height:'+HUD_MAP+'px;border-radius:50%;'+
 'border:2px solid rgba(255,255,255,.75)';
var hudDpr=Math.min(2,window.devicePixelRatio||1);
hudMap.width=hudMap.height=Math.round(HUD_MAP*hudDpr);
[hudArea,hudTurn,hudMap].forEach(function(e){document.getElementById('scene').appendChild(e);});
var HUD_TX={
 ja:{left:'左に曲がる',right:'右に曲がる',down:'エスカレーターで下へ',up:'階段で地上へ',back:'引き返す',
  turn:function(d,a){return d+'m先　'+a;},straight:function(d){return 'まっすぐ　'+d+'m';},goal:function(d){return '目的地まで '+d+'m';},
  area:{sapporoConc:'さっぽろ駅',busConc:'バスセンター前駅',tohoConc:'さっぽろ駅（東豊線）',gallery500:'500m美術館',nishi2:'西2丁目地下歩道'}},
 en:{left:'turn left',right:'turn right',down:'escalator down',up:'stairs up to the street',back:'turn back',
  turn:function(d,a){return 'In '+d+' m, '+a;},straight:function(d){return 'Straight on for '+d+' m';},goal:function(d){return d+' m to go';},area:{}},
 zh:{left:'左轉',right:'右轉',down:'搭手扶梯往下',up:'走樓梯上地面',back:'往回走',
  turn:function(d,a){return d+' 公尺後'+a;},straight:function(d){return '直走 '+d+' 公尺';},goal:function(d){return '距離目的地 '+d+' 公尺';},
  area:{sapporoConc:'札幌站（地鐵）',busConc:'巴士中心前站',tohoConc:'札幌站（東豐線）',gallery500:'500m美術館',nishi2:'西2丁目地下步道'}},
 'zh-cn':{left:'左转',right:'右转',down:'乘扶梯向下',up:'走楼梯上地面',back:'往回走',
  turn:function(d,a){return d+' 米后'+a;},straight:function(d){return '直走 '+d+' 米';},goal:function(d){return '距离目的地 '+d+' 米';},
  area:{sapporoConc:'札幌站（地铁）',busConc:'巴士中心前站',tohoConc:'札幌站（东丰线）',gallery500:'500m美术馆',nishi2:'西2丁目地下步道'}},
 ko:{left:'좌회전',right:'우회전',down:'에스컬레이터로 아래로',up:'계단으로 지상으로',back:'되돌아가기',
  turn:function(d,a){return d+'m 앞 '+a;},straight:function(d){return d+'m 직진';},goal:function(d){return '목적지까지 '+d+'m';},area:{}}}[LANG]||null;
if(!HUD_TX)HUD_TX={left:'左轉',right:'右轉',down:'搭手扶梯往下',up:'走樓梯上地面',back:'往回走',
 turn:function(d,a){return d+' 公尺後'+a;},straight:function(d){return '直走 '+d+' 公尺';},goal:function(d){return '距離目的地 '+d+' 公尺';},
 area:{sapporoConc:'札幌站（地鐵）',busConc:'巴士中心前站',tohoConc:'札幌站（東豐線）',gallery500:'500m美術館',nishi2:'西2丁目地下步道'}};
var HUD_ICON={left:'↰',right:'↱',down:'↓',up:'↑',back:'↶'};
function hudAreaName(k){return k==='stJR'?(S.stJR||'JR'):(S[k]||HUD_TX.area[k]||'');}
function hudRound(d){return d<10?Math.max(1,Math.round(d)):Math.round(d/5)*5;}
function hudHide(){hudArea.style.display=hudTurn.style.display=hudMap.style.display='none';}
// area key of every tour path point (set in startTour from the route's segment tags)
function tourAreaKeys(path,lastUnder,dense,tags){
 var wd=dense.map(function(p){return ugW(p);});
 return path.map(function(q,i){
  if(i>lastUnder&&q.y>-2)return null; // street level
  if(q.y>-2)return 'stJR';            // JR station ground floor
  var best=null,bd=1e18;
  for(var j=0;j<wd.length;j++){var d=Math.hypot(wd[j][0]-q.x,wd[j][1]-q.z);if(d<bd){bd=d;best=tags[j];}}
  return best||'chikaho';});}
var hudNet=null;
function hudDrawMap(pos,hx,hz){
 var g=hudMap.getContext('2d'),W=hudMap.width,R=W/2,s=R/130;
 if(!hudNet){hudNet=[];EDGES.forEach(function(e){if(N[e[0]]&&N[e[1]])hudNet.push([ugW(N[e[0]]),ugW(N[e[1]])]);});}
 function P(x,z){var dx=x-pos.x,dz=z-pos.z;return [R+(dx*-hz+dz*hx)*s,R-(dx*hx+dz*hz)*s];}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);
 g.save();g.beginPath();g.arc(R,R,R,0,6.2832);g.clip();
 g.fillStyle='rgba(16,26,40,.9)';g.fillRect(0,0,W,W);
 g.lineCap=g.lineJoin='round';
 g.strokeStyle='rgba(170,190,215,.55)';g.lineWidth=7*hudDpr;g.beginPath();
 hudNet.forEach(function(e){var a=P(e[0][0],e[0][1]),b=P(e[1][0],e[1][1]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);});
 g.stroke();
 g.strokeStyle='#ff5a4c';g.lineWidth=4*hudDpr;g.beginPath();
 tour.path.forEach(function(q,i){var p=P(q.x,q.z);if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});
 g.stroke();
 var ex=tour.path[tour.path.length-1],ep=P(ex.x,ex.z);
 g.fillStyle='#e8c87a';g.beginPath();g.arc(ep[0],ep[1],5*hudDpr,0,6.2832);g.fill();
 g.fillStyle='#fff';g.strokeStyle='#14202e';g.lineWidth=2*hudDpr;g.beginPath();
 g.moveTo(R,R-9*hudDpr);g.lineTo(R+6*hudDpr,R+6*hudDpr);g.lineTo(R,R+2*hudDpr);g.lineTo(R-6*hudDpr,R+6*hudDpr);g.closePath();
 g.stroke();g.fill();g.restore();}
function updateTourHud(){
 if(!tour||tour.skip||!tour.path||tour.phase==='arrival'||tour.phase==='overview'||tourFadeOp>0.5||(tour.phase==='surface'&&tour.exitArc-tour.underLen<1)){hudHide();return;}
 var arc=tour.arc||0,i,k=null;
 for(i=1;i<tour.lens.length;i++)if(tour.lens[i]>=arc)break;
 if(tour.areaKeys)k=tour.areaKeys[Math.min(i,tour.areaKeys.length-1)];
 var nm=k?hudAreaName(k):'';
 if(nm){hudArea.textContent=nm;hudArea.style.borderLeftColor='#'+(('00000'+(SEG_COLOR[k]||0x19b8a6).toString(16)).slice(-6));
  hudArea.style.display='block';}else hudArea.style.display='none';
 var nt=null;
 for(i=0;i<(tour.turns||[]).length;i++)if(tour.turns[i].arc>arc-2||(tour.turns[i].dir==='up'&&arc<tour.exitArc-0.5)){nt=tour.turns[i];break;} // keep "stairs up" on the stairs (critique 2026-12-17)
 var txt,icon;
 if(nt){var dd=nt.arc-arc,act=HUD_TX[nt.dir]||'';icon=HUD_ICON[nt.dir]||'↑';
  txt=dd<4?act:(dd>250?HUD_TX.straight(hudRound(dd)):HUD_TX.turn(hudRound(dd),act));
  if(dd>250)icon='\u2191';}
 else{icon='⚑';txt=HUD_TX.goal(hudRound(Math.max(0,tour.total-arc)));}
 hudTurnIcon.textContent=icon;hudTurnText.textContent=txt;hudTurn.style.display='flex';
 var a=tourPoint(Math.max(0,arc-12)).pos,b=tourPoint(Math.min(tour.total,arc+12)).pos;
 var hx=b.x-a.x,hz=b.z-a.z,hl=Math.hypot(hx,hz);
 if(hl>0.5){tour.hudH=[hx/hl,hz/hl];}
 var h=tour.hudH||[0,-1];
 hudDrawMap(tourPoint(arc).pos,h[0],h[1]);hudMap.style.display='block';}
var hemi=new THREE.HemisphereLight(0xbdd0ee,0x2c3448,1.05);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xffc9a0,0.55);sun.position.set(-800,900,600);scene.add(sun);
var skyUni={top:{value:new THREE.Color(0x101a33)},mid:{value:new THREE.Color(0x27355c)},low:{value:new THREE.Color(0x4c4258)}};
scene.add(new THREE.Mesh(new THREE.SphereGeometry(4200,24,12),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyUni,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 low;varying vec3 vP;'+
  'void main(){float h=normalize(vP).y;vec3 c=h>0.16?mix(mid,top,smoothstep(0.16,0.62,h)):mix(low,mid,smoothstep(-0.05,0.16,h));gl_FragColor=vec4(c,1.0);}'})));

// snow ground (translucent so underground shows through)
function snowTexture(){
 var cv=document.createElement('canvas');cv.width=cv.height=256;
 var g=cv.getContext('2d');g.fillStyle='#d9e4f1';g.fillRect(0,0,256,256);
 for(var i=0;i<5200;i++){var x=Math.random()*256,y=Math.random()*256,r=Math.random()*2.2+0.4;
  g.fillStyle=Math.random()<0.5?'rgba(255,255,255,0.20)':'rgba(120,145,180,0.16)';
  g.beginPath();g.arc(x,y,r,0,6.29);g.fill();}
 for(var j=0;j<130;j++){g.strokeStyle='rgba(150,170,200,0.10)';g.lineWidth=1;
  var sx=Math.random()*256,sy=Math.random()*256;
  g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+20-Math.random()*40,sy+6-Math.random()*12);g.stroke();}
 var tex=new THREE.CanvasTexture(cv);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(90,72);tex.anisotropy=4;return tex;}
var ground=new THREE.Mesh(new THREE.PlaneGeometry(5200,4200),
 new THREE.MeshLambertMaterial({map:snowTexture(),color:0xe9eff8,transparent:true,opacity:0.62,depthWrite:false}));
ground.rotation.x=-Math.PI/2;ground.position.set(100,0,-220);ground.renderOrder=2;scene.add(ground);
// dark under-plane for contrast
var under=new THREE.Mesh(new THREE.PlaneGeometry(5200,4200),
 new THREE.MeshBasicMaterial({color:0x0d1526}));
under.rotation.x=-Math.PI/2;under.position.set(100,DEPTH-14,-220);scene.add(under);



// ---------- instanced batches (phones) ----------
// Repeated street furniture (about 800 trees, median shrubs, lamps,
// park benches) used to be one mesh -- one draw call -- each. They are
// collected here and drawn as a few InstancedMesh objects: same shapes,
// same colours, same places, a fraction of the draw calls.
var BATCHES={},LINE_BATCHES={},_GEO={},MAT_CACHE={},SURFACE_HIDE=[],surfaceHidden=null;
var _bm=new THREE.Matrix4(),_bq=new THREE.Quaternion(),_be=new THREE.Euler(),
    _bp=new THREE.Vector3(),_bs=new THREE.Vector3(),_bv=new THREE.Vector3();
function unitGeo(kind){
 if(_GEO[kind])return _GEO[kind];var g;
 switch(kind){
  case 'box':g=new THREE.BoxGeometry(1,1,1);break;
  case 'trunk':g=new THREE.CylinderGeometry(0.66,1,1,6);break;
  case 'cone9':g=new THREE.ConeGeometry(1,1,9);break;
  case 'cone8':g=new THREE.ConeGeometry(1,1,8);break;
  case 'ico':g=new THREE.IcosahedronGeometry(1,0);break;
  case 'sph108':g=new THREE.SphereGeometry(1,10,8);break;
  case 'sph106':g=new THREE.SphereGeometry(1,10,6);break;
  case 'sph97':g=new THREE.SphereGeometry(1,9,7);break;
  case 'cyl5':g=new THREE.CylinderGeometry(1,1,1,5);break;
  default:g=new THREE.SphereGeometry(1,8,6);} // 'sph86'
 return _GEO[kind]=g;}
// shared material per look (colour, opacity, depth write, lit or flat)
function bMat(color,op,depthWrite,basic){
 var key=color+'|'+op+'|'+(depthWrite?1:0)+'|'+(basic?1:0);
 if(MAT_CACHE[key])return MAT_CACHE[key];
 var prm={color:color,transparent:true,opacity:op,depthWrite:!!depthWrite};
 return MAT_CACHE[key]=basic?new THREE.MeshBasicMaterial(prm):new THREE.MeshLambertMaterial(prm);}
function parentMatrix(parent){
 if(!parent||parent===scene)return null;
 parent.updateMatrixWorld(true);return parent.matrixWorld;}
function batchAdd(kind,mat,order,pm,x,y,z,sx,sy,sz,rx,ry,rz){
 var key=kind+'|'+mat.uuid+'|'+order,bt=BATCHES[key];
 if(!bt)bt=BATCHES[key]={kind:kind,mat:mat,order:order,list:[]};
 _be.set(rx||0,ry||0,rz||0,'XYZ');_bq.setFromEuler(_be);
 _bm.compose(_bp.set(x,y,z),_bq,_bs.set(sx,sy,sz));
 if(pm)_bm.premultiply(pm);
 bt.list.push(_bm.clone());}
function batchLines(mat,order,pts,pm){
 var key=mat.uuid+'|'+order,bt=LINE_BATCHES[key];
 if(!bt)bt=LINE_BATCHES[key]={mat:mat,order:order,pos:[]};
 for(var i=0;i<pts.length;i+=3){
  _bv.set(pts[i],pts[i+1],pts[i+2]);if(pm)_bv.applyMatrix4(pm);
  bt.pos.push(_bv.x,_bv.y,_bv.z);}}
var TREE_MESHES=[],TREE_MATS=[],WI_MATS=[]; // tree batches, hidden in cutaway (v154); WI_MATS = illumination point materials, faded by day
function flushBatches(){
 Object.keys(BATCHES).forEach(function(k){
  var bt=BATCHES[k],geo=unitGeo(bt.kind);
  var done=false;
  if(THREE.InstancedMesh)try{
   var im=new THREE.InstancedMesh(geo,bt.mat,bt.list.length);
   for(var i=0;i<bt.list.length;i++)im.setMatrixAt(i,bt.list[i]);
   im.instanceMatrix.needsUpdate=true;
   im.frustumCulled=false; // instances span the whole city
   im.renderOrder=bt.order;scene.add(im);SURFACE_HIDE.push(im);done=true;
   if(bt.mat===_trunkMat||bt.mat===_twigMat||bt.mat===_snowCapMat||_spruceMats.indexOf(bt.mat)>=0||TREE_MATS.indexOf(bt.mat)>=0)TREE_MESHES.push(im);
  }catch(err){done=false;}
  if(!done)bt.list.forEach(function(m){ // old three.js: plain meshes
   var mesh=new THREE.Mesh(geo,bt.mat);mesh.matrixAutoUpdate=false;
   mesh.matrix.copy(m);mesh.renderOrder=bt.order;scene.add(mesh);SURFACE_HIDE.push(mesh);});});
 Object.keys(LINE_BATCHES).forEach(function(k){
  var bt=LINE_BATCHES[k],g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(bt.pos,3));
  var ls=new THREE.LineSegments(g,bt.mat);ls.frustumCulled=false;
  ls.renderOrder=bt.order;scene.add(ls);SURFACE_HIDE.push(ls);
  if(bt.mat===_branchMat)TREE_MESHES.push(ls);});
 BATCHES={};LINE_BATCHES={};}

// Winter trees: bare deciduous (trunk + branching lines) or spruce
// (layered, offset, squashed tiers). No plain cones. Deterministic
// variation from position so sizes and shapes differ tree to tree.
var _trunkMat=new THREE.MeshLambertMaterial({color:0x5d4c3c,transparent:true,opacity:0.96,depthWrite:false});
var _branchMat=new THREE.LineBasicMaterial({color:0x4a3d31,transparent:true,opacity:0.9,depthWrite:false});
var _spruceMats=[0x33523e,0x3d5c46,0x2c4636].map(function(c){
 return new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:0.96,depthWrite:false});});
var _snowCapMat=new THREE.MeshLambertMaterial({color:0xeaf1f8,transparent:true,opacity:0.92,depthWrite:false});
var _twigMat=new THREE.MeshLambertMaterial({color:0x5a4a3c,transparent:true,opacity:0.55,depthWrite:false}); // bare twig clusters, dark like the branches (winter photos); white here read as snow lumps
function winterTree(parent,x,z,h,seed,spruce,noTwig){
 var pm=parentMatrix(parent);
 var rnd=function(n){var v=Math.sin(seed*127.1+n*311.7)*43758.5453;return v-Math.floor(v);};
 var trunkH=h*(spruce?0.22:0.42),tr=0.55+h*0.02;
 batchAdd('trunk',_trunkMat,5,pm,x,trunkH/2,z,tr,trunkH,tr);
 if(spruce){
  var tiers=4;
  for(var i=0;i<tiers;i++){
   var t=i/(tiers-1), r=(1-t*0.72)*h*0.30*(0.9+rnd(i)*0.25);
   batchAdd('cone9',_spruceMats[i%3],5,pm,
    x+(rnd(i+3)-0.5)*1.6,trunkH+h*0.16+i*h*0.19,z+(rnd(i+5)-0.5)*1.6,
    r,h*0.34,r*(0.82+rnd(i+9)*0.3),0,rnd(i+7)*3.14,0);
}
  batchAdd('cone8',_snowCapMat,6,pm,x,h*0.98,z,h*0.07,h*0.12,h*0.07);
 }else{
  var pts=[];
  function branch(bx,by,bz,dx,dy,dz,len,depth,n){
   var ex=bx+dx*len,ey=by+dy*len,ez=bz+dz*len;
   pts.push(bx,by,bz,ex,ey,ez);
   if(depth<=0)return;
   var kids=depth>1?3:2;
   for(var k=0;k<kids;k++){
    var a=rnd(n*7+k)*6.28, tilt=0.45+rnd(n*13+k)*0.55;
    var ndx=dx*Math.cos(tilt)+Math.cos(a)*Math.sin(tilt);
    var ndz=dz*Math.cos(tilt)+Math.sin(a)*Math.sin(tilt);
    var ndy=Math.abs(dy)*Math.cos(tilt)+0.35;
    var nl=Math.hypot(ndx,ndy,ndz)||1;
    branch(ex,ey,ez,ndx/nl,ndy/nl,ndz/nl,len*(0.62+rnd(n+k)*0.18),depth-1,n*3+k+1);}}
  branch(x,trunkH*0.75,z,(rnd(1)-0.5)*0.3,1,(rnd(2)-0.5)*0.3,h*0.30,3,1);
  batchLines(_branchMat,5,pts,pm);
  // a few snow-dusted twig clusters so the crown reads at distance
  for(var c=0;c<(noTwig?0:3);c++)
   batchAdd('ico',_twigMat,5,pm,
    x+(rnd(c+20)-0.5)*h*0.34,h*(0.72+rnd(c+24)*0.22),z+(rnd(c+28)-0.5)*h*0.34,
    h*0.034,h*0.026,h*0.034);
 }
}

// OSM boundary polygon as a flat shape (real map outline, not a band)
function osmPolygon(pts,color,op,y,order){
 var sh=new THREE.Shape();
 pts.forEach(function(pt,i){
  if(i===0)sh.moveTo(pt[0],-pt[1]);else sh.lineTo(pt[0],-pt[1]);});
 sh.closePath();
 var m=new THREE.Mesh(new THREE.ShapeGeometry(sh),
  new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:op,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.y=y;m.renderOrder=order||3;scene.add(m);SURFACE_HIDE.push(m);return m;}
// Odori Park blocks, taken from the map: each block runs between the
// city2 roads that cross the park (local x of the crossing, minus half
// the road width), and the park lies between the north and south side
// roads (local z -36 to +31). The old formula (W1 at 299, every 129m,
// 108m long, centred on z 0) sat about 36m east, so every lawn ran
// across a cross street. W8 and W9 have no cross road in the map data,
// so that span is split in half. [local x centre, length]
var ODORI_BLK=[[335.2,112.1],[202.4,115.4],[77.5,103],[-61.9,106.6],[-185.3,115.4],
 [-316.2,115.1],[-443.8,115.4],[-577.7,121],[-698.7,121],[-829.4,109],[-969.5,95.4],[-1089.5,113.3]];
var ODORI_LZ=-2.4,ODORI_D=67;
// what else stands inside the park blocks (world x, z, half sizes along
// the grid): the TV Tower on the east part of W1 and the Odori koban.
// Park trees, lamps, hedges and the winter market keep off them.
var ODORI_KEEP=[[358,-230,25,23],[346,-255,10,8]].map(function(o){
 var oz=o[1]+164.5;return [o[0]*Math.cos(0.184)-oz*Math.sin(0.184),
  o[0]*Math.sin(0.184)+oz*Math.cos(0.184)-ODORI_LZ,o[2],o[3]];});
function odoriFree(lx,lz,pad){pad=pad||0;
 for(var i=0;i<ODORI_KEEP.length;i++){var k=ODORI_KEEP[i];
  if(Math.abs(lx-k[0])<k[2]+pad&&Math.abs(lz-k[1])<k[3]+pad)return false;}
 return true;}
// Odori Park: W1-W12, about 1.5km, 68m wide, 12 blocks (official).
// W1 TV Tower, W3 fountain (24.2m pond), W12 rose garden + canal.
// Local x: W1 centre 299, blocks every 129m westward; group tilted
// -10.54deg like the street grid.
(function(){
 osmPolygon([[-1260,32],[-1247,99],[-1142,77],[-991,50],[125,-159],[153,-169],[178,-171],[183,-178],[219,-184],[220,-180],[256,-187],[285,-188],[336,-196],[347,-201],[384,-208],[388,-214],[378,-267],[330,-258],[329,-260],[275,-250],[245,-242],[221,-237],[217,-229],[177,-222],[176,-229],[-866,-41],[-1260,32]],0x9db8a4,0.55,0.45,3); // OSM way 64733385 outline
 var g=new THREE.Group();g.position.set(ODORI_LZ*Math.sin(0.184),0,-164.5+ODORI_LZ*Math.cos(0.184));g.rotation.y=0.184; // park centre line z=-164.6-0.186x (road data)
 var lawnMat=new THREE.MeshLambertMaterial({color:0xa9c2ae,transparent:true,opacity:0.88,depthWrite:false});
 var snowMat=new THREE.MeshBasicMaterial({color:0xeef3f8,transparent:true,opacity:0.9,depthWrite:false});
 var pathMat=new THREE.MeshBasicMaterial({color:0xd8c9a8,transparent:true,opacity:0.9,depthWrite:false});
 var treeMat=new THREE.MeshLambertMaterial({color:0xdfe9e2,transparent:true,opacity:0.9,depthWrite:false});
 var trunkMat=new THREE.MeshLambertMaterial({color:0x6b5a48,transparent:true,opacity:0.95,depthWrite:false});
 var lampMat=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false});
 var gm=parentMatrix(g);
 function box(w,h,d,x,y,z,mat,order){
  batchAdd('box',mat,order||3,gm,x,y,z,w,h,d);}
 var roseMat=new THREE.MeshLambertMaterial({color:0xa89878,transparent:true,opacity:0.95,depthWrite:false}); // winter: roses under straw matting (park association winter protection)
 for(var b=0;b<12;b++){
  var cx=ODORI_BLK[b][0],bl=ODORI_BLK[b][1];
  box(bl,1.6,ODORI_D,cx,0.8,0,lawnMat);                // lawn block
  box(bl,0.5,ODORI_D,cx,1.85,0,snowMat);               // snow cover
  box(bl,0.7,9,cx,2.0,0,pathMat,4);                    // central path E-W
  box(9,0.7,ODORI_D,cx,2.0,0,pathMat,4);               // cross path N-S
  box(bl,0.6,4,cx,1.95,-30,pathMat,4);                 // edge paths
  box(bl,0.6,4,cx,1.95,30,pathMat,4);
  // tree rows along both edges + inner rows
  var thw=bl/2-7;   // 7 trees per edge row, kept 7m inside the block ends so crowns stay off the cross streets
  for(var ti=0;ti<7;ti++){var tx=-thw+ti*thw/3;[-26,26].forEach(function(tz){
   if(odoriFree(cx+tx,tz,4))winterTree(g,cx+tx,tz,15+(ti%3)*2.5,cx+tx+tz,((ti-3+b)%4===0));});}
  for(var tx2=-40;tx2<=40;tx2+=20){[-13,13].forEach(function(tz){
   if(odoriFree(cx+tx2,tz,4))winterTree(g,cx+tx2,tz,12+((tx2+40)/20%2)*3,cx-tx2+tz,((tx2/20+b)%5===0));});}
  // lamps + benches along central path
  for(var lx=-40;lx<=40;lx+=20){
   if(odoriFree(cx+lx,-7,1)){
    box(0.6,9,0.6,cx+lx,4.5,-7,trunkMat,5);
    batchAdd('sph86',lampMat,6,gm,cx+lx,9.6,-7,1.4,1.4,1.4);}
   if(odoriFree(cx+lx+10,7,2))box(6,1,2,cx+lx+10,2.6,7,trunkMat,5);}              // bench
  if(b===11){ // W12 rose garden + canal (82m x 2.1m, official)
   // sunken garden: canal on the east-west axis (82m x 2.1m official),
   // rose beds on both sides, frozen in winter
   box(82,0.8,2.1,cx,2.3,0,
    new THREE.MeshBasicMaterial({color:0xbdd3e8,transparent:true,opacity:0.95,depthWrite:false}),5);
   box(86,0.5,5,cx,2.05,0,pathMat,4);
   [-1,1].forEach(function(sd){
    box(84,1.1,20,cx,2.2,sd*15,roseMat,4);
    for(var rx=-38;rx<=38;rx+=6.5)for(var rz=8;rz<=22;rz+=5)
     batchAdd('ico',roseMat,5,gm,cx+rx,3.1,sd*rz,2.0,1.1,2.0);});}
 }
 // --- Per-block landmarks, from the park association's official guide
 // (odori-park.jp/guide): W2 wall fountain 33m x 1.8m, W4 fountain,
 // W5 Seionhi 16.34m in its pond, W6 outdoor stage + sundial +
 // Kaitaku monument 2.7m, W7 fountain + information centre, W8 Black
 // Slide Mantra, W9 play slope + waterway, W10 Kuroda/Kepuron statues,
 // W11 fountain pond 15.0m with central dome + Maibaum 23m + Olympic
 // symbol. Winter: fountains frozen/drained, play equipment closed.
 var stoneMat=new THREE.MeshLambertMaterial({color:0x9aa4ac,transparent:true,opacity:0.97,depthWrite:false});
 var darkStone=new THREE.MeshLambertMaterial({color:0x2c2e33,transparent:true,opacity:0.97,depthWrite:false});
 var bronzeMat=new THREE.MeshLambertMaterial({color:0x4a5a50,transparent:true,opacity:0.97,depthWrite:false});
 var iceMat=new THREE.MeshBasicMaterial({color:0xcfe0ee,transparent:true,opacity:0.95,depthWrite:false});
 var hedgeMat=new THREE.MeshLambertMaterial({color:0x3d5c46,transparent:true,opacity:0.95,depthWrite:false});
 function cxOf(chome){return ODORI_BLK[chome-1][0];}
 function cyl(r,h,x,y,z,mat){batchAdd('trunk',mat,6,gm,x,y,z,r,h,r);}
 function statue(x,z,h,mat){
  box(4.5,2.2,4.5,x,3.1,z,stoneMat,6);
  cyl(0.85,h*0.62,x,4.2+h*0.31,z,mat||bronzeMat);
  batchAdd('sph86',mat||bronzeMat,6,gm,x,4.6+h*0.68,z,1.0,1.25,1.0);
  box(3.2,0.7,1.4,x,4.2+h*0.52,z,mat||bronzeMat,6);}
 function frozenFountain(cx,r,dome){
  cyl(r,1.5,cx,2.6,0,stoneMat);
  cyl(r-1.1,0.35,cx,3.45,0,iceMat);
  if(dome){batchAdd('sph108',stoneMat,6,gm,cx,3.6,0,r*0.42,r*0.30,r*0.42);
   cyl(0.5,2.4,cx,3.6+r*0.30,0,stoneMat);}
  else{cyl(r*0.24,1.6,cx,4.1,0,stoneMat);cyl(0.55,3.6,cx,6.2,0,stoneMat);
   batchAdd('cone8',stoneMat,6,gm,cx,8.6,0,2.2,1.8,2.2);}}
 // border flower beds + low hedges along both edges, every block
 for(var b2=0;b2<12;b2++){var bx=cxOf(b2+1);
  [-1,1].forEach(function(sd){
   // hedge in 10m pieces, left out where the tower or koban stands
   for(var hp=-45;hp<=45;hp+=10)if(odoriFree(bx+hp,sd*21.5,6))
    box(10,0.9,3.2,bx+hp,2.35,sd*21.5,hedgeMat,5);
   for(var fx2=-46;fx2<=46;fx2+=7.5)if(odoriFree(bx+fx2,sd*21.5,2))
    batchAdd('ico',hedgeMat,5,gm,bx+fx2,3.0,sd*21.5,2.3,1.0,1.7);});
  // snow drifts piled along the paths, cleared centre
  for(var dx=-42;dx<=42;dx+=21)[-1,1].forEach(function(sd){
   if(odoriFree(bx+dx,sd*8.5,4))batchAdd('ico',snowMat,5,gm,bx+dx+((b2*7)%5),2.5,sd*8.5,7.5,1.5,2.6);});}
 // W2: wall fountain (33m long, 1.8m high) + border beds
 box(33,1.8,1.6,cxOf(2),3.0,-12,stoneMat,6);
 box(33,0.5,3.4,cxOf(2),2.25,-9.5,iceMat,5);
 statue(cxOf(2)+30,14,4.2);            // Kaitaku no haha / mother statue area
 // W4 fountain, W5 Seionhi in its pond
 frozenFountain(cxOf(4),10.5,false);
 cyl(17,1.2,cxOf(5),2.5,0,stoneMat);cyl(15.8,0.35,cxOf(5),3.2,0,iceMat);
 box(7,13.5,7,cxOf(5),9.8,0,stoneMat,6);
 batchAdd('cone8',darkStone,6,gm,cxOf(5),18.2,0,5.2,3.4,5.2); // top ~16.3m + cap
 // W6: outdoor stage (west end), seating lawn, sundial, monument
 box(20,2.0,34,cxOf(6)-38,3.0,0,stoneMat,6);
 box(3,7,36,cxOf(6)-49,5.5,0,stoneMat,6);
 for(var sr=0;sr<5;sr++)box(4,0.8+sr*0.55,40,cxOf(6)-22+sr*6,2.4+sr*0.28,0,pathMat,5);
 cyl(4.2,0.8,cxOf(6)+28,2.6,14,stoneMat);
 box(0.5,3.4,2.6,cxOf(6)+28,4.4,14,bronzeMat,6);       // sundial gnomon
 box(3.4,2.7,1.6,cxOf(6)+38,3.6,-14,stoneMat,6);       // Kaitaku monument
 statue(cxOf(6)+18,-16,4.6);                            // Houshi no michi
 // W7: fountain + information centre / official shop (north side)
 frozenFountain(cxOf(7)+8,11.5,false);
 box(24,6.5,11,cxOf(7)-30,5.2,-24,
  new THREE.MeshLambertMaterial({color:0xe8e0d0,transparent:true,opacity:0.97,depthWrite:false}),6);
 box(26,0.8,13,cxOf(7)-30,8.9,-24,darkStone,6);
 box(20,2.6,0.5,cxOf(7)-30,4.6,-18.2,lampMat,7);
 statue(cxOf(7)+34,16,4.4);                             // Gyomin statue
 // W8: Black Slide Mantra (dark stone slide sculpture)
 batchAdd('ico',darkStone,6,gm,cxOf(8),5.2,0,11,5.2,7.5);
 box(15,1.4,4.2,cxOf(8)+13,3.4,0,darkStone,6);
 batchAdd('ico',snowMat,6,gm,cxOf(8)-2,9.6,0,6.5,1.4,4.5);
 // W9: play slope (white whale-like mound) + frozen waterway
 batchAdd('ico',new THREE.MeshLambertMaterial({color:0xe4e8ea,transparent:true,opacity:0.97,depthWrite:false}),
  6,gm,cxOf(9)-12,4.6,6,17,4.6,8.5);
 box(46,0.6,4.5,cxOf(9)+22,2.35,-10,iceMat,5);
 box(46,0.9,1.2,cxOf(9)+22,2.5,-13,stoneMat,5);
 box(46,0.9,1.2,cxOf(9)+22,2.5,-7,stoneMat,5);
 // W10: Kuroda (north) and Kepuron (south) statues, centre
 statue(cxOf(10),-11,6.2);statue(cxOf(10),11,6.2);
 // W11: fountain dome pond 15m, corner mini-fountains, Maibaum 23m,
 // Olympic symbol on the west lawn
 frozenFountain(cxOf(11)+14,7.5,true);
 [[-30,-22],[-30,22],[44,-22],[44,22]].forEach(function(off){
  var fx=cxOf(11)+Math.max(-ODORI_BLK[10][1]/2+4,Math.min(ODORI_BLK[10][1]/2-4,off[0]+14)); // kept inside the block
  cyl(3.0,1.1,fx,2.5,off[1],stoneMat);
  cyl(2.3,0.3,fx,3.1,off[1],iceMat);});
 var maiX=cxOf(11)-34;
 cyl(0.55,23,maiX,13.5,-13,new THREE.MeshLambertMaterial({color:0x7a4a30,transparent:true,opacity:0.97,depthWrite:false}));
 for(var ml=0;ml<5;ml++){
  box(7.5-ml*0.9,0.55,0.55,maiX,9+ml*3.4,-13,bronzeMat,6);
  batchAdd('sph86',lampMat,7,gm,maiX-(3.6-ml*0.45),9+ml*3.4,-13,0.8,0.8,0.8);
  batchAdd('sph86',lampMat,7,gm,maiX+(3.6-ml*0.45),9+ml*3.4,-13,0.8,0.8,0.8);}
 batchAdd('cone8',hedgeMat,6,gm,maiX,26.6,-13,2.0,3.2,2.0);
 // Olympic rings: five torus rings on posts, west lawn
 var ringCols=[0x2a6ab0,0x222222,0xc0392b,0xe8b400,0x2e8e4e];
 ringCols.forEach(function(rc,ri){
  var ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,0.42,8,24),
   new THREE.MeshBasicMaterial({color:rc,transparent:true,opacity:0.97,depthWrite:false}));
  ring.position.set(0,0,0);
  var holder=new THREE.Group();holder.add(ring);
  ring.position.set(maiX-6+ri*5.4,7.2-(ri%2)*2.6,15);
  g.add(ring);ring.renderOrder=7;
  box(0.45,4.6,0.45,maiX-6+ri*5.4,4.3,15,darkStone,6);});
 scene.add(g);
})();

// Sosei River: runs north-south between Higashi 1 and Higashi 2 chome,
// east of the TV Tower. Water channel with promenades on both banks and
// bridges where the avenues cross. Course from OSM.
(function soseiRiver(){
 // centreline from OSM waterway=stream 創成川; the old line sat
 // 60-120m east of the real course, under the buildings.
 var pts=[[259,-1068],[281,-945],[304,-822],[334,-659],[355,-551],
  [359,-531],[376,-437],[389,-367],[404,-291],[408,-272],[419,-220],
  [443,-92],[474,83],[489,169],[509,282],[542,467],[562,573]];
 function strip(width,y,color,op,order,off){
  off=off||0;
  var pos=[],idx=[];
  for(var i=0;i<pts.length;i++){
   var p=pts[i],q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];
   var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1;
   var ux=-dz/ln,uz=dx/ln,nx=ux*width/2,nz=uz*width/2;
   var cx=p[0]+ux*off,cz=p[1]+uz*off;
   pos.push(cx+nx,y,cz+nz,cx-nx,y,cz-nz);
   if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:color,
   transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}));
  m.renderOrder=order;scene.add(m);return m;}
 // Real cross-section (Soseigawa Park works): 56.82m in total --
 // sidewalk 4.5 + roadway 9.0 + park 29.82 + roadway 9.0 + sidewalk
 // 4.5. Building faces sit about 28.4m from the river centre. The
 // roadways and sidewalks are drawn explicitly so the gap between
 // the buildings and the park reads at overview distance; without
 // them the tall bank-side buildings looked as if they stood on
 // the river.
 [-1,1].forEach(function(sd){
  strip(4.5,0.35,0xcdd9e6,0.98,4,sd*26.2);   // sidewalks (packed snow)
  strip(9.0,0.5,0x5e6f87,0.99,4,sd*19.4);    // roadways (wet ploughed asphalt, v207 tone)
  strip(0.5,0.62,0xe8eef4,0.9,5,sd*15.2);    // kerb lines at park edge
  strip(0.4,0.62,0xd8e2ec,0.75,5,sd*23.6);   // outer edge lines
 });
 strip(29.82,0.55,0x5c6e52,0.96,5);    // park ground (grass under snow)
 strip(12,0.75,0x7c848c,0.96,5);       // stone embankment walls
 strip(10,0.95,0x1e4258,0.98,6);       // water (about 10m wide)
 strip(5,1.1,0x356a86,0.9,6);          // lighter centre flow
 // bridges where avenues cross the river
 // real bridges from OSM (北五条橋・北四条橋・北三条橋・北二条橋・
 // 北大通橋・南大通橋・創成橋・南二条橋・南三条橋・月寒通・南五条橋・鴨江橋)
 [[284,-937],[308,-806],[333,-672],[358,-541],[406,-284],[422,-203],
  [445,-75],[468,52],[491,180],[510,288],[538,436],[560,563]].forEach(function(bp){
  var deck=new THREE.Mesh(new THREE.BoxGeometry(30,1.6,11),
   new THREE.MeshLambertMaterial({color:0x565e68,transparent:true,opacity:0.97,depthWrite:false}));
  deck.position.set(bp[0],2.2,bp[1]);deck.rotation.y=0.184;deck.renderOrder=6;scene.add(deck);
  [-5.5,5.5].forEach(function(off){
   var rail=new THREE.Mesh(new THREE.BoxGeometry(30,1.0,0.8),
    new THREE.MeshLambertMaterial({color:0xd6dee6,transparent:true,opacity:0.95,depthWrite:false}));
   rail.position.set(bp[0]+Math.sin(0.184)*off,3.6,bp[1]+Math.cos(0.184)*off);
   rail.rotation.y=0.184;rail.renderOrder=6;scene.add(rail);});});
 // bank trees + lamps
 var trunkMat=new THREE.MeshLambertMaterial({color:0x6b5a48,transparent:true,opacity:0.95,depthWrite:false});
 var crownMat=new THREE.MeshLambertMaterial({color:0xdfe9e2,transparent:true,opacity:0.9,depthWrite:false});
 for(var i=0;i<pts.length-1;i++){
  for(var t=0;t<1;t+=0.14){
   var x=pts[i][0]+(pts[i+1][0]-pts[i][0])*t;
   var z=pts[i][1]+(pts[i+1][1]-pts[i][1])*t;
   [-13,13].forEach(function(off){
    winterTree(scene,x+off,z,13+((i*7+t*40)%4),x+z+off,off>0&&i%3===0);});}}
 // --- Soseigawa Park (official: Minami 4 to Kita 1, 820m, 18,000m2,
 // both banks; sapporo-park.or.jp/sousei). Paved promenades, stone
 // embankment walls, railings, lilac shrubs, benches, lamps and the
 // block sculptures named in the official park map. Outside this
 // range the river stays a plain channel between the avenues.
 var paveMat=new THREE.MeshLambertMaterial({color:0xa89880,transparent:true,opacity:0.96,depthWrite:false});
 var wallMat=new THREE.MeshLambertMaterial({color:0x6e767e,transparent:true,opacity:0.97,depthWrite:false});
 var railMat=new THREE.MeshLambertMaterial({color:0x3a444e,transparent:true,opacity:0.97,depthWrite:false});
 var lilacMat=new THREE.MeshLambertMaterial({color:0x24402c,transparent:true,opacity:0.95,depthWrite:false});
 var benchMat=new THREE.MeshLambertMaterial({color:0x7a5c42,transparent:true,opacity:0.97,depthWrite:false});
 var lampMat2=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false});
 function riverAt(z){
  for(var i=0;i<pts.length-1;i++){
   if(z>=pts[i][1]&&z<=pts[i+1][1]){
    var t=(z-pts[i][1])/(pts[i+1][1]-pts[i][1]);
    return [pts[i][0]+(pts[i+1][0]-pts[i][0])*t,
            Math.atan2(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])];}}
  return [pts[pts.length-1][0],0.18];}
 for(var pz=-405;pz<=305;pz+=14){
  var rp=riverAt(pz),rx=rp[0],ra=rp[1];
  var nx=Math.cos(ra),nz=-Math.sin(ra);
  [-1,1].forEach(function(sd){
   // promenade paving + stone wall down to the water + railing
   batchAdd('box',paveMat,6,null,rx+nx*sd*10,1.45,pz+nz*sd*10,9.8,1.1,14.5,0,ra,0);
   batchAdd('box',wallMat,7,null,rx+nx*sd*5.6,1.0,pz+nz*sd*5.6,1.6,3.0,14.5,0,ra,0);
   batchAdd('box',railMat,7,null,rx+nx*sd*6.8,3.4,pz+nz*sd*6.8,0.6,0.6,14.5,0,ra,0);
   batchAdd('box',lilacMat,7,null,rx+nx*sd*13.8,2.4,pz+nz*sd*13.8,2.2,3.8,14.5,0,ra,0);
   if(((pz+405)/14)%2===0)
    batchAdd('box',railMat,6,null,rx+nx*sd*6.8,2.2,pz+nz*sd*6.8,0.4,1.6,0.4,0,ra,0);
   // lilac shrubs + snow caps along the outer edge
   if(((pz+405)/14)%3===0){
    batchAdd('ico',lilacMat,7,null,rx+nx*sd*12.6,3.2,pz+nz*sd*12.6,3.6,3.0,3.6);
    batchAdd('ico',_snowCapMat,6,null,rx+nx*sd*12.6,4.2,pz+nz*sd*12.6,1.2,0.55,1.2);}
   // benches facing the water, lamps between them
   if(((pz+405)/14)%6===2)
    batchAdd('box',benchMat,7,null,rx+nx*sd*11,2.3,pz+nz*sd*11,2.8,1.2,8.0,0,ra,0);
   if(((pz+405)/14)%6===5){
    batchAdd('box',railMat,6,null,rx+nx*sd*13,5.2,pz+nz*sd*13,0.45,7.5,0.45);
    batchAdd('sph86',lampMat2,8,null,rx+nx*sd*13,9.4,pz+nz*sd*13,2.4,2.4,2.4);}});}
 // spruce rows on both banks inside the park: bare winter branches
 // alone vanish at overview distance, the dark crowns mark the park
 for(var tz=-392;tz<=292;tz+=28){
  var tp=riverAt(tz),tnx=Math.cos(tp[1]),tnz=-Math.sin(tp[1]);
  [-1,1].forEach(function(sd){
   winterTree(scene,tp[0]+tnx*sd*12.4,tz+tnz*sd*12.4,
    11+((tz/28+sd+40)%4),tz*3+sd*17,true);});}
 // block sculptures / monuments (official park map, by block):
 // abstract stone forms, no invented detail
 function sculpture(z,sd,h,mat){
  var rp=riverAt(z),nx=Math.cos(rp[1]),nz=-Math.sin(rp[1]);
  var x=rp[0]+nx*sd*11,zz=z+nz*sd*11;
  batchAdd('box',wallMat,6,null,x,1.7,zz,4.5,1.0,4.5,0,rp[1],0);
  batchAdd('ico',mat||wallMat,6,null,x,2.2+h/2,zz,3.4,h/2,3.4);}
 sculpture(250,-1,4.5);          // SASABUNE / invisible bridge, Minami 3-4
 sculpture(250,1,4.5);
 sculpture(120,1,5.5,new THREE.MeshLambertMaterial({color:0xf2eee6,transparent:true,opacity:0.97,depthWrite:false})); // Seitan white marble
 sculpture(-15,-1,6.5);          // Tenpi A, Minami 1-2
 sculpture(-60,1,6.5);           // Tenpi B
 sculpture(-140,1,5.0);          // Otomo Kametaro statue / Kaitaku plaza
 sculpture(-245,-1,4.0);         // Odori block artwork
 sculpture(-350,1,4.5);          // Kita 1 block artwork
 // Tanuki Nijo plaza: paved event square on the east bank, Minami 2-3
 (function(){
  var rp=riverAt(115);
  batchAdd('box',new THREE.MeshLambertMaterial({color:0xc4b096,transparent:true,opacity:0.97,depthWrite:false}),
   7,null,rp[0],1.7,115,29.8,1.1,44,0,rp[1],0);
  for(var i=0;i<6;i++){
   batchAdd('ico',lilacMat,7,null,rp[0]-12.5,2.8,96+i*8,3.0,2.0,3.0);
   batchAdd('ico',lilacMat,7,null,rp[0]+12.5,2.8,96+i*8,3.0,2.0,3.0);}})();
 // Sosei Bridge (Minami 1): stone arch form restored to the 1910 look,
 // red-brick Kaitaku plaza on the east bank
 (function(){
  var rp=riverAt(-75),bx=rp[0];
  batchAdd('box',new THREE.MeshLambertMaterial({color:0xb8a898,transparent:true,opacity:0.97,depthWrite:false}),
   7,null,bx,2.9,-75,34,1.8,12.5,0,0.184,0);
  [-1,1].forEach(function(sd){
   batchAdd('box',wallMat,7,null,bx+Math.sin(0.184)*sd*6,4.6,-75+Math.cos(0.184)*sd*6,
    34,1.7,1.1,0,0.184,0);
   for(var i=0;i<7;i++)
    batchAdd('box',railMat,7,null,bx-15+i*5+Math.sin(0.184)*sd*6,5.9,
     -75+Math.cos(0.184)*sd*6-(i-3)*0.9,0.5,1.6,0.5);});
  batchAdd('box',new THREE.MeshLambertMaterial({color:0xa85a44,transparent:true,opacity:0.96,depthWrite:false}),
   4,null,bx,1.25,-75,29.8,0.8,64,0,rp[1],0);})();
})();

function ribbon(pts,width,y,mat){
 var pos=[],idx=[];
 for(var i=0;i<pts.length;i++){
  var p=pts[i],q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];
  var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln*width/2,nz=dx/ln*width/2;
  pos.push(p[0]+nx,y,p[1]+nz,p[0]-nx,y,p[1]-nz);
  if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 g.computeVertexNormals();return new THREE.Mesh(g,mat);
}
var ugStaticMats=[],markingMats=[],subwayMats=[],roadMats=[],wallMats=[]; // wallMats: unlit facade textures, dimmed at night in fxApplyLight (signs stay bright)
function wallMat(m){m.userData.baseColor=m.color.clone();wallMats.push(m);return m;}
var VISION_MATS=[],NEON_GROUPS=[[],[],[],[]],fxDayEff=1; // large visions (screen texture, brightness in fxFrame) / neon sign groups (night blink)
// Large-vision screen face, drawn once: dark bezel, saturated gradient,
// abstract shapes, LED scanlines and a sheen, so it reads as a lit
// screen in daylight and from far away instead of a blank colour slab
// (v215 flat colour at 0.55 daytime opacity looked like a hoarding).
// No photo, no invented text. fxFrame only scales material colour
// (brightness) - no lights added, no per-frame canvas redraw.
function visionTex(w,h,phase){
 var v=Math.abs(Math.round(phase||0))%4;
 var pal=[['#0b2a6b','#0e7fd8','#7fe3ff','#ffffff'],
          ['#5b0f4d','#c2185b','#ff7a3c','#ffe9b0'],
          ['#063b3a','#0a9b7a','#8ee63c','#fff6c9'],
          ['#1b1050','#5b2ee5','#ff4fa3','#ffd7ef']][v];
 var W=512,H=Math.max(160,Math.min(1024,Math.round(512*h/w)));
 var cv=document.createElement('canvas');cv.width=W;cv.height=H;
 var g=cv.getContext('2d');
 g.fillStyle='#0c0f16';g.fillRect(0,0,W,H); // bezel
 var bx=W*0.035,by=H*0.035,bw=W-bx*2,bh=H-by*2;
 var gr=g.createLinearGradient(bx,by,bx+bw,by+bh);
 gr.addColorStop(0,pal[0]);gr.addColorStop(0.45,pal[1]);
 gr.addColorStop(0.8,pal[2]);gr.addColorStop(1,pal[3]);
 g.fillStyle=gr;g.fillRect(bx,by,bw,bh);
 g.save();g.beginPath();g.rect(bx,by,bw,bh);g.clip();
 // abstract programme shapes (different per screen)
 g.globalAlpha=0.85;g.fillStyle=pal[3];
 if(v===0){g.beginPath();g.arc(bx+bw*0.68,by+bh*0.30,bw*0.34,0,7);g.fill();
  g.globalAlpha=0.5;g.fillStyle=pal[0];
  for(var i=0;i<5;i++)g.fillRect(bx,by+bh*(0.58+i*0.085),bw*(0.9-i*0.13),bh*0.045);}
 else if(v===1){for(var i=0;i<6;i++){g.globalAlpha=0.28+0.1*i;
   g.save();g.translate(bx+bw*i/5,by+bh);g.rotate(-0.6);
   g.fillRect(0,0,bw*0.09,bh*1.4);g.restore();}}
 else if(v===2){for(var r=0;r<4;r++)for(var c=0;c<6;c++){
   g.globalAlpha=((r+c)%2)?0.55:0.18;
   g.fillRect(bx+bw*c/6+3,by+bh*r/4+3,bw/6-6,bh/4-6);}}
 else{g.lineWidth=bw*0.05;g.strokeStyle=pal[3];
  for(var i=0;i<4;i++){g.globalAlpha=0.75-i*0.15;g.beginPath();
   g.arc(bx+bw*0.28,by+bh*0.78,bw*(0.16+i*0.15),Math.PI,2*Math.PI);g.stroke();}}
 // bottom ticker band with blocks (no letters)
 g.globalAlpha=0.92;g.fillStyle='rgba(5,8,18,0.85)';
 g.fillRect(bx,by+bh*0.90,bw,bh*0.10);g.fillStyle=pal[3];
 for(var i=0;i<9;i++)g.fillRect(bx+bw*(0.04+i*0.105),by+bh*0.935,
  bw*(0.05+((i*37+v*13)%3)*0.018),bh*0.03);
 // LED scanlines + dot grid
 g.globalAlpha=0.16;g.fillStyle='#000000';
 for(var y=by;y<by+bh;y+=4)g.fillRect(bx,y,bw,1.4);
 g.globalAlpha=0.10;
 for(var x=bx;x<bx+bw;x+=6)g.fillRect(x,by,1.2,bh);
 // diagonal sheen
 var sh=g.createLinearGradient(bx,by,bx+bw,by+bh);
 sh.addColorStop(0,'rgba(255,255,255,0.34)');sh.addColorStop(0.35,'rgba(255,255,255,0)');
 sh.addColorStop(0.75,'rgba(255,255,255,0.14)');sh.addColorStop(1,'rgba(255,255,255,0)');
 g.globalAlpha=1;g.fillStyle=sh;g.fillRect(bx,by,bw,bh);
 g.restore();
 g.strokeStyle='rgba(255,255,255,0.55)';g.lineWidth=3;
 g.strokeRect(bx,by,bw,bh); // lit inner edge
 var t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t;}
function visionMat(w,h,phase){var m=new THREE.MeshBasicMaterial({map:visionTex(w,h,phase),
  transparent:true,opacity:0.97,depthWrite:false});
 m.userData.phase=phase||0;VISION_MATS.push(m);return m;}
function visionPlane(w,h,x,y,z,ry,phase,parent){
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),visionMat(w,h,phase));
 m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=10;
 (parent||scene).add(m);if(!parent)SURFACE_HIDE.push(m);return m;}
// Neon signs (Susukino): register the sign material in one of 4 blink
// groups. fxFrame only scales material colour/opacity at night
// (MeshBasic has no emissive; colour is its brightness) - no lights
// added, no canvas redrawn, positions/sizes untouched.
var neonSeq=0;
function neonMat(m){m.userData.baseColor=m.color.clone();
 m.userData.baseOpacity=m.opacity;
 NEON_GROUPS[neonSeq++%4].push(m);return m;} // roadMats: unlit road/snow bands, dimmed at night in fxApplyLight
// The underground range (coloured passage bands, station boxes, shafts,
// exit spurs) lies DEPTH under the translucent ground. Seen from above it
// read as paint on the roads and park and as grey slabs floating over
// the intersections (owner's iPhone photos, 2026-12-11), so it is drawn
// only in the cross-section view or while the range legend is open.
// The exit dots on the surface stay (marked userData.surface).
var rangeShow=false,rangeFade=0;
var UGS=ugApply(new THREE.Group());scene.add(UGS);
function ugStatic(mesh){mesh.material.userData.baseOpacity=mesh.material.opacity;
 ugStaticMats.push(mesh.material);UGS.add(mesh);return mesh;}
// underground bands at rest: calm paper-coloured shape only, no glow.
// Only the selected route lights up (see drawRoute).
EDGES.forEach(function(e){
 var pts=[N[e[0]],N[e[1]]];
 var segK=SEG_NAME[e[0]+'-'+e[1]]||SEG_NAME[e[1]+'-'+e[0]]||'chikaho';
 var segC=SEG_COLOR[segK]||0xd6c8a8;
 var edge=ribbon(pts,21,DEPTH-0.4,new THREE.MeshBasicMaterial({color:0xffffff,
  transparent:true,opacity:0.75,depthWrite:false,side:THREE.DoubleSide}));
 edge.renderOrder=4;ugStatic(edge);
 var band=ribbon(pts,17,DEPTH,new THREE.MeshBasicMaterial({color:segC,
  transparent:true,opacity:0.72,depthWrite:false,side:THREE.DoubleSide,
  blending:THREE.AdditiveBlending})); // neon glow in cutaway/range view (v154: not blown white)
 band.renderOrder=5;ugStatic(band);
 var core=ribbon(pts,3.5,DEPTH+0.6,new THREE.MeshBasicMaterial({color:0xffffff,
  transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide,
  blending:THREE.AdditiveBlending}));
 core.renderOrder=6;ugStatic(core);
});
SUBWAY_EDGES.forEach(function(e){
 var pts=subdivide([N[e[0]],N[e[1]]],18);
 for(var i=1;i<pts.length;i+=2){
  var seg=ribbon([pts[i-1],pts[i]],4.5,DEPTH-7,new THREE.MeshBasicMaterial(
   {color:0x2e9e5e,transparent:true,opacity:0.85,depthWrite:false,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  seg.renderOrder=4;seg.material.userData.baseOpacity=seg.material.opacity;
  subwayMats.push(seg.material);UGS.add(seg);}});
// station boxes underground
STATIONS.forEach(function(st){
 var p=N[st[0]];
 var box=new THREE.Mesh(new THREE.BoxGeometry(84,9,44),
  new THREE.MeshBasicMaterial({color:0xd8cbb0,transparent:true,opacity:0.85,depthWrite:false}));
 box.position.set(p[0],DEPTH+2,p[1]);box.renderOrder=6;ugStatic(box);
 var shaft=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,-DEPTH,8),
  new THREE.MeshBasicMaterial({color:0xd8cbb0,transparent:true,opacity:0.35,depthWrite:false}));
 shaft.position.set(p[0],DEPTH/2,p[1]);shaft.renderOrder=6;ugStatic(shaft);
});
// exit shafts + dots
// the 8 m white ball marks an exit on the map from above; seen from
// street height it was a big white blob (すすきの3, owner 2026-12-19)
var EXIT_DOTS=[];
EXITS.forEach(function(ex){
 var shaft=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,-DEPTH,6),
  new THREE.MeshBasicMaterial({color:0xb9c4c9,transparent:true,opacity:0.4,depthWrite:false}));
 shaft.position.set(ex[0],DEPTH/2,ex[1]);shaft.renderOrder=6;ugStatic(shaft);
 var dot=new THREE.Mesh(new THREE.SphereGeometry(4.2,10,8),
  new THREE.MeshBasicMaterial({color:0xdfe8ee,transparent:true,opacity:0.85,depthWrite:false}));
 dot.position.set(ex[0],1.5,ex[1]);dot.renderOrder=7;dot.material.userData.surface=true;ugStatic(dot);
 EXIT_DOTS.push(dot); // hidden when the camera is near street level (frame loop)
 // spur from spine to exit
 var np=N[ex[3]];
 var spur=ribbon([[np[0],np[1]],[ex[0],ex[1]]],8,DEPTH+0.3,
  new THREE.MeshBasicMaterial({color:0xb9c4c9,transparent:true,opacity:0.45,depthWrite:false,side:THREE.DoubleSide}));
 spur.renderOrder=5;ugStatic(spur);
});

// ---------- buildings (PLATEAU, translucent, fully automatic) ----------
var buildingMats=[],buildingGroup=new THREE.Group();scene.add(buildingGroup);
var buildOpacity=0.85,buildTarget=0.85;
// Realistic facade shader: procedural window grid (lit at dusk, dark glass
// reflecting the sky), per-building colour variation, snow roofs. Alpha is
// driven by uOpacity so the auto-fade / cross-section behaviour is kept.
function buildingMaterial(isRoof){var m=buildingMaterial0(isRoof);if(UGR&&UGR.bldMat)UGR.bldMat(m,isRoof);return m;} // trial: city look
function buildingMaterial0(isRoof){
 return new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,extensions:{derivatives:true},
  // [0,0,0,-99]: was [190,468,34,38], the old Don Quijote box; the store moved to Ekimae-dori on 2026-12-16 but its cut stayed and carved a circle out of the buildings beside ANA Holiday Inn (owner 2026-12-19 「半分崩れたビル」). Kept as a no-op so the count stays 79. Same for [190,475,27,36] (ANA Holiday Inn): its PLATEAU body is already dropped at load (inHotelPerm), the 27 m circle only cut the neighbours (v217).
  uniforms:{uOpacity:{value:buildOpacity},uRoof:{value:isRoof?1:0},uDetail:{value:1},uDay:{value:1},uHotel:{value:new THREE.Vector4(0,0,0,0)},uZones:{value:[
    [52,433,58,82],[136.9,409.1,13,45],[45,228,30,40],[0,0,0,-99],
    [94,27,40,40],[83,-44,42,46],[245,-74,42,48],[124,152,46,115],
    [-182,-974,85,62],[-50,-999,85,62],[55,-1013,48,62],[27,-1026,40,180],[358,-230,30,160],
    [-327,-546,40,38],[-419,-586,58,58],[-80,320,22,84],
    [345,1235,64,46],[412,1232,54,64],[132,-394,27,26],
    [297,119,30,34],[38,167,28,32],[244,-885,42,38],[32,-859,26,56],
    [90,-842,62,46],[231,-598,42,50],[-136,-545,58,104],[-151,-669,62,104],
    [-313,-924,54,34],[-297,-854,50,95],[-77,445,64,52],[105,-563,24,68],[-168,-60,38,48],[279,388,10,54],[326.6,509,23,57],[-420,-834,52,52],[-571,-823,51,87],[72.3,-714.3,23,72],[270,-731,38,88],[-306,-784,58,74],[-100,-355,52,62],[-195,-349,34,30],
    [697,-692,32,24],[707,-642,32,24],[-75,-65,48,30],[165,530,32,36],[251,307,17,36],[548,201,32,50],[290,-470,72,135],[288,-351,45,24],[244,-812,21,32],[292,-595,45,98],[194,-337,26,80],
    [-37,-633,34,62],[488,-282,58,27],[855,-693,108,46],[880,-578,108,34],[-25,-564,36,61],[-132,-692,34,62],[-204,-809,28,72],[0,-805,82,70],
    [206,-702,29,50],[-49,-699,35,74],[411,-25,13,50],[314,-148,33,42],[17,171,26,42],[-139,122,18,48],[-350,-339,19,52],[303,378,30,48],[0,0,0,-99],[343,571,32,54],[-191,539,19,50],[-419,-707,40,48],[-912,350,26,109],[-289,-730,32,52],
    [-250,220,26,34],[-101,122,32,52],[269,200,11,52],[103,217,36,49],[-90,257,21,48],[347,372,27,38],[406,347,26,48],[409,396,18,46],[-56,507,32,52],[96,681,26,48],[286,803,36,42],[305,967,22,48],[8,1072,40,86],[539,1020,21,48],[42,-270,48,100],[-371,275,56,24]].map(function(z){return new THREE.Vector4(z[0],z[1],z[2],z[3]);})},
   uFogNear:{value:2200},uFogFar:{value:5600}},
  vertexShader:[
   'attribute vec3 aCol;',
   'varying vec3 vW;varying vec3 vC;varying float vDepth;',
   'void main(){vC=aCol;',
   ' vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;',
   ' vec4 mv=viewMatrix*wp;vDepth=-mv.z;',
   ' gl_Position=projectionMatrix*mv;}'].join('\n'),
  fragmentShader:[
   'precision highp float;',
   'uniform float uOpacity;uniform float uRoof;uniform float uDetail;uniform float uDay;uniform float uFogNear;uniform float uFogFar;uniform vec4 uHotel;uniform vec4 uZones[79];',
   'varying vec3 vW;varying vec3 vC;varying float vDepth;',
   'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
   'void main(){',
   ' if(uHotel.z>0.5&&vW.y<uHotel.w+2.0&&distance(vW.xz,uHotel.xy)<uHotel.z)discard;',
   ' float plx=0.9831*vW.x-0.1830*(vW.z+176.0);',
   ' float plz=0.1830*vW.x+0.9831*(vW.z+176.0);',
   ' if(plx>-1190.0&&plx<322.0&&abs(plz)<37.0)discard;', // Odori Park: no buildings in the park (TV Tower at plx~360 kept)
   ' for(int zi=0;zi<79;zi++){vec4 zn=uZones[zi];',
   '  if(vW.y<zn.w+2.0&&distance(vW.xz,zn.xy)<zn.z)discard;}',
   ' vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));',
   ' if(dot(n,cameraPosition-vW)<0.0)n=-n;',
   ' vec3 base=clamp((vC-0.55)*1.55+0.60,0.05,1.0);',
   ' float lum=dot(base,vec3(0.333));',
   ' base=mix(vec3(lum),base,1.02);',
   ' vec3 sunDir=normalize(vec3(-0.48,0.72,0.38));',
   ' float dif=max(dot(n,sunDir),0.0)*uDay;',
   ' vec3 hemi=mix(vec3(0.30,0.33,0.42),vec3(0.62,0.68,0.82),n.y*0.5+0.5)*mix(0.30,1.0,uDay);', // night walls dark, lit windows/signs below stay
   ' vec3 col;',
   ' if(uRoof>0.5){', // roofs from aerial photos (Claude 14:00 item 4)
   '  float rpatch=hash(floor(vW.xz/11.0));',
   '  vec3 bq=floor(base*6.0+0.5);', // roof kind from the colour in 6 steps: hashing the raw interpolated vertex colour gave every pixel its own roof kind wherever the colour changes across a roof (grainy roofs, v217)
   '  float rb=hash(vec2(bq.r*13.7+bq.g*7.1,bq.b*17.3+bq.r*3.9));',
   '  float warm=clamp((base.r-base.b)*3.0+0.35,0.0,1.0);',
   '  vec3 membrane=mix(vec3(0.22,0.24,0.27),vec3(0.38,0.32,0.26),warm);',
   '  vec3 concrete=mix(vec3(0.42,0.46,0.50),vec3(0.55,0.50,0.44),warm);',
   '  vec3 greenish=vec3(0.36,0.44,0.40);',
   '  vec3 roof=rb<0.45?membrane:(rb<0.82?concrete:greenish);',
   '  roof=mix(roof,base*0.62,0.28);',
   '  float snowAmt=0.38+0.34*hash(vec2(rb*91.7,bq.g*57.3));',
   '  float spatch=smoothstep(1.0-snowAmt-0.45,1.0-snowAmt+0.45,rpatch);',
   '  vec3 snow=mix(vec3(0.80,0.86,0.93),vec3(0.92,0.94,0.98),rpatch);',
   '  col=mix(roof,snow,spatch*0.68);',
   '  float plant=hash(floor(vec2(vW.x/6.0,vW.z/4.5)));',
   '  if(plant>0.93)col*=0.66;', // rooftop plant / dark units
   '  float gravel=hash(floor(vW.xz/2.3));',
   '  col*=0.97+0.05*gravel;',
   '  col*=hemi+vec3(1.0,0.82,0.62)*dif*0.55;',
   ' }else{',
   '  col=base*(hemi+vec3(1.0,0.80,0.58)*dif*0.75);',
   '  col*=0.72+0.28*smoothstep(0.0,14.0,vW.y);',
   '  vec2 tang=normalize(vec2(-n.z,n.x)+vec2(0.0001));',
   '  vec2 gA=vec2(0.98312,-0.18296),gB=vec2(0.18296,0.98312);', // city street grid axes (rotation 0.184 rad, as every hand-built box)
   '  float dA=dot(tang,gA),dB=dot(tang,gB);',
   '  float u=abs(dA)>abs(dB)?dot(vW.xz,gA)*sign(dA):dot(vW.xz,gB)*sign(dB);', // along-wall coordinate on a FIXED axis: dot(vW.xz,tang) multiplied the tiny per-pixel noise of the derivative normal by the ~400 m distance from the origin (1 m jitter at 8 m away), which broke windows and sign bands into speckle (koban / Green Bldg, owner 2026-12-19)
   '  float plane=dot(vW.xz,normalize(n.xz+vec2(0.0001)));',
   '  float bk=floor((atan(n.z,n.x)+3.14159)/0.785398)*7.0;', // key per wall direction: the old wall-plane key flipped between the triangles of one wall and broke the colour bands / windows into ragged patches (owner 2026-12-19); city walls run about 10 deg off north, far from the 45 deg bucket edges
   '  float bh=hash(vec2(floor(bk),floor(bk*0.31)));',
   '  float sta=step(vW.z,-450.0);', // Sapporo Sta. district facades (v193)
   '  float odo=step(-450.0,vW.z)*step(vW.z,150.0);', // Odori facades (v193)
   '  float sus=step(150.0,vW.z)*step(vW.z,750.0);', // Susukino facades (v193)
   '  float nak=step(750.0,vW.z);', // Nakajima Park facades (v193)
   '  float floorH=mix(3.6,3.3+0.7*bh,max(sta,odo)),colW=mix(4.3,3.6+1.8*bh,max(sta,odo));',
   '  float fy=vW.y/floorH,fx=u/colW;',
   '  vec2 cell=vec2(floor(fx),floor(fy));',
   '  vec2 f=vec2(fract(fx),fract(fy));',
   '  float aaW=1.0-smoothstep(0.12,0.35,max(fwidth(fx),fwidth(fy)));', // windows smaller than ~3 px: fade to an even tone (the speckle seen on walls at a slant or far off, check 2026-12-19)
   '  float slab=smoothstep(0.0,0.06,f.y)*smoothstep(1.0,0.94,f.y);',
   '  col*=0.82+0.18*slab;',
   '  float pil=smoothstep(0.0,0.05,fract(u/10.2))*smoothstep(1.0,0.95,fract(u/10.2));',
   '  col*=0.90+0.10*pil;',
   '  float wx0=mix(0.22,0.10+0.18*bh,max(sta,odo)),wx1=mix(0.80,0.90-0.14*bh,max(sta,odo));',
   '  float wy0=mix(0.30,0.16+0.16*bh,max(sta,odo)),wy1=mix(0.86,0.92-0.08*bh,max(sta,odo));',
   '  float win=step(wx0,f.x)*step(f.x,wx1)*step(wy0,f.y)*step(f.y,wy1);',
   '  float mull=step(abs(f.x-0.5),0.018)*win;',
   '  float h=hash(cell+vec2(floor(bk),floor(bk*0.31)));',
   '  vec3 glass=mix(vec3(0.16,0.22,0.30),vec3(0.42,0.52,0.62),f.y);',
   '  vec3 lit=mix(vec3(0.98,0.82,0.58),vec3(1.0,0.90,0.72),h);',
   '  vec3 winCol=h<0.15?lit*(0.85+0.35*h):glass*mix(0.35,1.0,uDay);',
   '  float frame=step(0.17,f.x)*step(f.x,0.85)*step(0.24,f.y)*step(f.y,0.91);',
   '  col=mix(col,vec3(0.08,0.09,0.11),frame*(1.0-win)*0.8*aaW);',
   '  float wfade=1.0-smoothstep(900.0,2100.0,vDepth)*0.55;',
   '  col=mix(col,winCol,win*wfade*uDetail*aaW);',
   '  col=mix(col,mix(col*0.78,lit,0.10+0.06*(1.0-uDay)),(1.0-aaW)*wfade*uDetail*0.6);',
   '  col=mix(col,vec3(0.10,0.12,0.15),mull*max(sta,odo)*0.85*aaW);', // window mullions, station glass
   '  float grain=hash(floor(vec2(u*2.2,vW.y*2.2)));',
   '  col*=1.0+max(sta,odo)*(grain-0.5)*0.07;', // stone/tile grain
   '  float tile=step(fract(vW.y/0.9),0.045)+step(fract(u/1.8),0.03);',
   '  col*=1.0-max(sta,odo)*clamp(tile,0.0,1.0)*0.10;',
   '  if(vW.y<4.6){',
   '   float shop=step(0.08,fract(u/6.8))*step(fract(u/6.8),0.92)*step(0.25,vW.y/4.6);',
   '   float sh=hash(vec2(floor(u/6.8),floor(bk)));',
   '   vec3 shopCol=sh<0.75?vec3(0.98,0.86,0.66):vec3(0.58,0.68,0.80);',
   '   col=mix(col,shopCol,shop*0.9);}',
   '  if(sta>0.5&&vW.y>=4.6&&vW.y<6.1){', // muted sign band over station shopfronts
   '   float sb=hash(vec2(floor(u/9.0),floor(bk)));',
   '   vec3 band=mix(vec3(0.16,0.20,0.26),vec3(0.42,0.36,0.28),step(0.6,sb));',
   '   col=mix(col,band,0.92);}',
   '  if(odo>0.5&&vW.y>=4.6&&vW.y<6.4){', // Odori dept-store sign band
   '   float sb2=hash(vec2(floor(u/11.0),floor(bk)));',
   '   vec3 band2=mix(vec3(0.30,0.24,0.18),vec3(0.55,0.16,0.14),step(0.72,sb2));',
   '   col=mix(col,band2,0.92);}',
   '  if(sus>0.5&&vW.y>=4.6&&vW.y<9.2){', // Susukino tenant sign bands (no text)
   '   float sb3=hash(vec2(floor(u/7.0),floor(bk)+floor(vW.y/4.6)));',
   '   vec3 neon=sb3<0.25?vec3(0.85,0.16,0.22):sb3<0.5?vec3(0.10,0.35,0.75):sb3<0.75?vec3(0.95,0.72,0.12):vec3(0.12,0.55,0.45);',
   '   float slit=step(0.12,fract(u/7.0))*step(fract(u/7.0),0.88);',
   '   col=mix(col,neon,slit*0.88);}',
   '  float balc=step(0.68,bh)*sus*step(0.78,f.y)*step(f.y,0.97)*step(9.2,vW.y);',
   '  col=mix(col,col*0.62,balc*0.8);', // balcony slabs
   '  float balc2=step(0.45,bh)*nak*step(0.74,f.y)*step(f.y,0.97)*step(4.6,vW.y);',
   '  col=mix(col,col*0.66,balc2*0.85);', // residential balconies
   '  if(nak>0.5&&vW.y<4.6){', // quiet entrance, no shopfront glow
   '   float door=step(0.42,fract(u/12.0))*step(fract(u/12.0),0.58);',
   '   col=mix(col*0.82,vec3(0.55,0.62,0.70),door*0.7);}',
   ' }',
   ' float fogF=smoothstep(uFogNear,uFogFar,vDepth);',
   ' col=mix(col,vec3(0.078,0.11,0.19),fogF*0.85);',
   ' gl_FragColor=vec4(col,uOpacity);',
   '}'].join('\n')});}

// Fill building-data gaps: PLATEAU LOD2 tiles leave unnatural empty lots
// (notably west/north-west of Odori Park, where real blocks stand). OSM
// footprints from city2.json are extruded only where the PLATEAU roof
// occupancy grid is empty, so real buildings are never doubled and real
// open spaces (parks, the Akarenga garden) stay open.
var plateauOcc=null,cityBuildings=null,fillDone=false,fillExtra=null;

// ---------- camera collision with buildings ----------
// Height grid rasterised from the real OSM footprints (city2 + fill),
// so the camera can be pulled in before it passes through a building
// when surfacing at an exit, walking the street, arriving, pulling
// back to the overview, or free-orbiting at street level.
var colGrid=null,COL_X0=-1900,COL_Z0=-1800,COL_CELL=3,COL_W=1000,COL_H=1300;
function buildCollisionGrid(){
 if(colGrid||!cityBuildings||!fillExtra)return;
 colGrid=new Uint8Array(COL_W*COL_H);
 function stamp(cx,cz,h){
  var gx=Math.floor((cx-COL_X0)/COL_CELL),gz=Math.floor((cz-COL_Z0)/COL_CELL);
  if(gx<0||gx>=COL_W||gz<0||gz>=COL_H)return;
  var i=gz*COL_W+gx,hh=Math.min(250,Math.round(h));
  if(hh>colGrid[i])colGrid[i]=hh;}
 function inPoly(x,z,poly){
  var inside=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
   var xi=poly[i][0],zi=poly[i][1],xj=poly[j][0],zj=poly[j][1];
   if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))inside=!inside;}
  return inside;}
 cityBuildings.concat(fillExtra).forEach(function(b){
  var poly=b.p;if(!poly||poly.length<3)return;
  var h=Math.max(4,Math.min(220,b.h||12));
  var minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;
  poly.forEach(function(q){minX=Math.min(minX,q[0]);maxX=Math.max(maxX,q[0]);
   minZ=Math.min(minZ,q[1]);maxZ=Math.max(maxZ,q[1]);});
  if(maxX<COL_X0||minX>COL_X0+COL_W*COL_CELL||
     maxZ<COL_Z0||minZ>COL_Z0+COL_H*COL_CELL)return;
  for(var z=minZ;z<=maxZ;z+=COL_CELL)
   for(var x=minX;x<=maxX;x+=COL_CELL)
    if(inPoly(x,z,poly))stamp(x,z,h);});
 // hand-built corner buildings at the Susukino crossing
 SUSU_FOOT.forEach(function(f){
  for(var b=f.b0;b<=f.b1;b+=COL_CELL/2)for(var a=f.a0;a<=f.a1;a+=COL_CELL/2)
   stamp(SUSU_C[0]+a*SUSU_U[0]+b*SUSU_V[0],SUSU_C[1]+a*SUSU_U[1]+b*SUSU_V[1],f.h);});
 // hand-built hotel towers can stand proud of their footprint
 if(typeof DESTS!=='undefined')DESTS.forEach(function(d){
  if(!d.pos)return;var h=d._h||50;
  for(var dz=-27;dz<=27;dz+=COL_CELL)
   for(var dx=-27;dx<=27;dx+=COL_CELL)
    if(dx*dx+dz*dz<=729)stamp(d.pos[0]+dx,d.pos[1]+dz,h);});
}
// trial page: is there a building right here (one cell, no margin)?
var prGrid=null,PR_N=1500,PR_C=2,PR_O=1500;
function buildingAt(x,z){var m=0;
 if(prGrid){var gx=Math.floor((x+PR_O)/PR_C),gz=Math.floor((z+PR_O)/PR_C);
  if(gx>=0&&gx<PR_N&&gz>=0&&gz<PR_N)m=prGrid[gz*PR_N+gx];}
 if(colGrid){var cx=Math.floor((x-COL_X0)/COL_CELL),cz=Math.floor((z-COL_Z0)/COL_CELL);
  if(cx>=0&&cx<COL_W&&cz>=0&&cz<COL_H)m=Math.max(m,colGrid[cz*COL_W+cx]);}
 // Odori Park: the raised lawn blocks (2 m with snow), as drawn below
 var oc=Math.cos(0.184),os=Math.sin(0.184),ox=x,oz=z+164.5,lx=ox*oc-oz*os,lz=ox*os+oz*oc;
 if(Math.abs(lz-ODORI_LZ)<ODORI_D/2)for(var ob=0;ob<12;ob++)if(Math.abs(lx-ODORI_BLK[ob][0])<ODORI_BLK[ob][1]/2){m=Math.max(m,2);break;}
 return m;}
window.__UG_BAT=function(x,z){return [buildingAt(x,z),!!prGrid,!!colGrid];}; // for headless checks
window.__UG_HUD=function(){return{area:hudArea.style.display==='none'?'':hudArea.textContent,turn:hudTurn.style.display==='none'?'':hudTurnText.textContent,icon:hudTurnIcon.textContent,map:hudMap.style.display!=='none'};};
window.__UG_CAMX=function(){return{zoomAt:zoomAt,orbitCamPos:orbitCamPos,buildingH:buildingH,resolve:resolveCameraCollision,camera:camera,target:target,orbit:orbit,setDist:function(d){targetDist=d;orbit.dist=d;}};}; // tools/check_camera.js
window.__UG_SCENE=function(){return scene;};window.__UG_H1=function(x,z){return buildingH1(x,z);}; // headless probes (z-fight check)
function buildingH(x,z){
 if(!colGrid)return 0;
 var gx=Math.floor((x-COL_X0)/COL_CELL),gz=Math.floor((z-COL_Z0)/COL_CELL),m=0;
 for(var dz=-1;dz<=1;dz++)for(var dx=-1;dx<=1;dx++){
  var ix=gx+dx,iz=gz+dz;
  if(ix>=0&&ix<COL_W&&iz>=0&&iz<COL_H){
   var v=colGrid[iz*COL_W+ix];if(v>m)m=v;}}
 return m;}
var camColDist=null,camOverrideActive=false,camLift=0,userCam=false;
function resolveCameraCollision(dt){
 if(camOverrideActive){camColDist=null;return;}
 // The tour's opening glide and the walk are choreographed: the walk
 // starts inside JR Sapporo station and the glide drops through the
 // roofs on purpose. Pulling the camera in here made it jump back and
 // forth every frame right after a hotel was picked (2026-12-11).
 if(tour&&(tour.phase==='approach'||tour.phase==='follow')){camColDist=null;return;}
 // Underground the buildings are overhead by design (cross-section);
 // the corridor clamp below handles walls there instead.
 if(camera.position.y<-3||!colGrid){camColDist=null;return;}
 var dx=camera.position.x-target.x,dy=camera.position.y-target.y,
     dz=camera.position.z-target.z;
 var dist=Math.hypot(dx,dy,dz);if(dist<2)return;
 dx/=dist;dy/=dist;dz/=dist;
 // Overview / home framing sits far above the roofs: the sight line
 // only grazes buildings near the target, and pulling in there
 // dragged the whole city view down to street level. Pull-in is
 // for close orbit work only.
 if(dist>320){camColDist=null;
  var rh1=buildingH(camera.position.x,camera.position.z);
  if(rh1>0&&camera.position.y<rh1+1.2)camera.position.y=rh1+6;
  return;}
 // Walk the sight line from the target outward. A blocked run right
 // at the target is the target's own building (hotel arrival), so
 // checking starts once the line is clear; the first later building
 // caps how far back the camera may sit.
 // Arrival framing looks at the facade from the street and the
 // overview rises over the roofs: pull-in would drag the camera
 // into the hotel, so those phases use the roof lift only.
 // Free operation (no tour): never pull the camera along the sight line.
 // That snapped the camera in and out every frame while pinching
 // (2026-12-16 アニキ「近づいたら飛ぶ」). Only lift it smoothly over the
 // roof under it.
 if(tour)userCam=false;
 // Only once the visitor moves the map themselves (pan/pinch/wheel):
 // the framing left by a finished tour keeps the pull-in.
 if(!tour&&userCam){camColDist=null;
  var rhF=buildingH(camera.position.x,camera.position.z),
      needF=rhF>0?Math.max(0,rhF+4-camera.position.y):0;
  camLift+=(needF-camLift)*Math.min(1,dt*(needF>camLift?9:2.5));
  if(camLift>0.01)camera.position.y+=camLift;
  return;}
 camLift=0;
 if(tour&&(tour.phase==='arrival'||tour.phase==='overview')){
  var rh0=buildingH(camera.position.x,camera.position.z);
  if(rh0>0&&camera.position.y<rh0+1.2)camera.position.y=rh0+6;
  camColDist=null;return;}
 var blockedAt=dist,clear=false,step=2;
 for(var d=6;d<dist;d+=step){
  var px=target.x+dx*d,py=target.y+dy*d,pz=target.z+dz*d;
  if(py<buildingH(px,pz)+1.2){
   if(clear){blockedAt=Math.max(9,d-step*1.6);break;}
  }else clear=true;}
 if(clear&&camera.position.y<buildingH(camera.position.x,camera.position.z)+1.2)
  blockedAt=Math.min(blockedAt,Math.max(9,dist-step*1.6));
 // Pull in instantly so a wall never fills the screen; release
 // slowly so the framing does not pop when the way opens up.
 if(camColDist===null||blockedAt<camColDist)camColDist=blockedAt;
 else camColDist=Math.min(blockedAt,camColDist+dt*55);
 if(camColDist<dist){
  var candX=target.x+dx*camColDist,candY=target.y+dy*camColDist,
      candZ=target.z+dz*camColDist;
  // Never pull the camera into another building (e.g. the hotel
  // itself at arrival); the roof lift below handles that case.
  if(candY>=buildingH(candX,candZ)+1.2)
   camera.position.set(candX,candY,candZ);}
 // Free operation can still pan the target into a block and leave
 // the camera inside a building facing a wall. Lift it above the
 // roof instead, so the city is never lost.
 var roofH=buildingH(camera.position.x,camera.position.z);
 if(roofH>0&&camera.position.y<roofH+1.2){
  // Rising to the overview / resetting: go straight over the roofs.
  if(tour&&tour.phase==='overview')camera.position.y=roofH+6;
  else camera.position.y+=(roofH+4-camera.position.y)*Math.min(1,dt*10);}}
// Hand-built corner buildings at the Susukino crossing. Rectangles in
// the crossing frame: a = metres east along the street grid, b = metres
// south, from the crossing centre (110.5,380.5), grid tilt 0.184 rad.
// The data buildings inside them are dropped so the two never overlap,
// and the camera treats them as solid up to h.
var SUSU_C=[110.5,380.5],SUSU_U=[0.983,-0.183],SUSU_V=[0.183,0.983];
var SUSU_FOOT=[{a0:-40,a1:-17.5,b0:-60,b1:-32,h:44},   // NW Keiai Bldg
               {a0:18.5,a1:56,b0:-63,b1:-32,h:44}];      // NE corner + next bldg
function susuAB(x,z){var dx=x-SUSU_C[0],dz=z-SUSU_C[1];
 return [dx*SUSU_U[0]+dz*SUSU_U[1],dx*SUSU_V[0]+dz*SUSU_V[1]];}
function inSusuFoot(x,z,pad){var p=susuAB(x,z);pad=pad||0;
 for(var i=0;i<SUSU_FOOT.length;i++){var f=SUSU_FOOT[i];
  if(p[0]>f.a0-pad&&p[0]<f.a1+pad&&p[1]>f.b0-pad&&p[1]<f.b1+pad)return true;}
 return false;}
// Road clearance: metres from a point to the edge of the drawn asphalt
// (negative = inside the road). Built from city2 roads at the same
// widths the asphalt ribbons use, so generic data buildings that sit
// on a road can be dropped instead of drawn over it.
var roadFilter=null;
function buildRoadFilter(roads){
 var scale={trunk:1.05,primary:1.05,secondary:1.05,tertiary:1.05,
  residential:1.15,unclassified:1.15,pedestrian:1.05};
 var segs=[],grid={};
 (roads||[]).forEach(function(r){
  var hw=Math.max(4,Math.min(30,r.w||8))*(scale[r.c]||1)/2;
  for(var i=1;i<r.p.length;i++){
   var a=r.p[i-1],b=r.p[i],si=segs.length;segs.push([a,b,hw]);
   for(var gx=Math.floor(Math.min(a[0],b[0])/50)-1;gx<=Math.floor(Math.max(a[0],b[0])/50)+1;gx++)
    for(var gz=Math.floor(Math.min(a[1],b[1])/50)-1;gz<=Math.floor(Math.max(a[1],b[1])/50)+1;gz++){
     var k=gx+','+gz;(grid[k]=grid[k]||[]).push(si);}}});
 roadFilter={segs:segs,grid:grid};}
function roadClearance(x,z){
 if(!roadFilter)return 99;
 var lst=roadFilter.grid[Math.floor(x/50)+','+Math.floor(z/50)]||[],best=99;
 for(var i=0;i<lst.length;i++){var sg=roadFilter.segs[lst[i]],a=sg[0],b=sg[1];
  var vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1;
  var t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/L2));
  var d=Math.hypot(x-(a[0]+vx*t),z-(a[1]+vz*t))-sg[2];
  if(d<best)best=d;}
 return best;}
// Remove whole data buildings (connected vertex groups) whose middle is
// inside a hand-built corner, so no half walls are left behind.
function dropSusuBlocks(pos,idx){
 var nv=pos.length/3,par=new Int32Array(nv);for(var i=0;i<nv;i++)par[i]=i;
 function f(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
 for(var t=0;t<idx.length;t+=3){var r0=f(idx[t]);par[f(idx[t+1])]=r0;par[f(idx[t+2])]=r0;}
 var sx={},sz={},n={},mnx={},mxx={},mnz={},mxz={};
 for(var v=0;v<nv;v++){var r=f(v),x=pos[v*3],z=pos[v*3+2];
  if(n[r]===undefined){n[r]=0;sx[r]=0;sz[r]=0;mnx[r]=mxx[r]=x;mnz[r]=mxz[r]=z;}
  n[r]++;sx[r]+=x;sz[r]+=z;
  if(x<mnx[r])mnx[r]=x;if(x>mxx[r])mxx[r]=x;if(z<mnz[r])mnz[r]=z;if(z>mxz[r])mxz[r]=z;}
 var drop={},any=false;
 for(var k in n){var cx=(mnx[k]+mxx[k])/2,cz=(mnz[k]+mxz[k])/2;
  if(mxx[k]-mnx[k]<90&&mxz[k]-mnz[k]<90&&(inSusuFoot(cx,cz,0)||inHotelPerm(cx,cz)||inHandGround(cx,cz)||roadClearance(cx,cz)<-2)){drop[k]=1;any=true;}}
 if(!any)return idx;
 var out=[];
 for(var t2=0;t2<idx.length;t2+=3)if(!drop[f(idx[t2])])out.push(idx[t2],idx[t2+1],idx[t2+2]);
 return new Uint32Array(out);}
// connected vertex groups of an indexed mesh: {root:[tri start ...]}
function meshGroups(pos,idx){
 var nv=pos.length/3,par=new Int32Array(nv);for(var i=0;i<nv;i++)par[i]=i;
 function f(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
 for(var t=0;t<idx.length;t+=3){var r0=f(idx[t]);par[f(idx[t+1])]=r0;par[f(idx[t+2])]=r0;}
 var grp={};for(var t2=0;t2<idx.length;t2+=3){var r=f(idx[t2]);(grp[r]=grp[r]||[]).push(t2);}
 return grp;}
function groupBox(pos,idx,tl){
 var b=[1e9,1e9,-1e9,-1e9];
 for(var i=0;i<tl.length;i++)for(var k=0;k<3;k++){var v=idx[tl[i]+k]*3;
  if(pos[v]<b[0])b[0]=pos[v];if(pos[v+2]<b[1])b[1]=pos[v+2];if(pos[v]>b[2])b[2]=pos[v];if(pos[v+2]>b[3])b[3]=pos[v+2];}
 return b;}
// PLATEAU buildings (a wall group with the roof pieces whose middle is
// inside its box) that lie at least half inside hand bodies, by roof
// area. Walls and roofs are separate meshes and their vertex groups do
// not match one to one (a building's walls are one group, its roof is
// often several), so both are decided together here.
function handDropPlateau(wPos,wIdx,rPos,rIdx){
 var wg=meshGroups(wPos,wIdx),rg=meshGroups(rPos,rIdx),W=[],G={},VX={};
 for(var k in wg){var b=groupBox(wPos,wIdx,wg[k]);if(b[2]-b[0]>150||b[3]-b[1]>150)continue;
  var wi=W.length;W.push({k:k,b:b,tot:0,inn:0,roofs:[]});
  for(var vi=0;vi<wg[k].length;vi++)for(var vq=0;vq<3;vq++){var wv0=wIdx[wg[k][vi]+vq]*3,vkey=Math.round(wPos[wv0]*10)+','+Math.round(wPos[wv0+2]*10),vl=VX[vkey]||(VX[vkey]=[]);if(vl[vl.length-1]!==wi)vl.push(wi);}
  for(var gx=Math.floor(b[0]/50);gx<=Math.floor(b[2]/50);gx++)for(var gz=Math.floor(b[1]/50);gz<=Math.floor(b[3]/50);gz++)(G[gx+','+gz]=G[gx+','+gz]||[]).push(wi);}
 var lone=[],wTouch={};
 for(var rk in rg){var tl=rg[rk],rb=groupBox(rPos,rIdx,tl),cx=(rb[0]+rb[2])/2,cz=(rb[1]+rb[3])/2;
  var tris=[];for(var i=0;i<tl.length;i++)for(var q=0;q<3;q++){var v=rIdx[tl[i]+q]*3;tris.push(rPos[v],rPos[v+2]);}
  var ar=0;for(var t=0;t<tris.length;t+=6)ar+=Math.abs((tris[t+2]-tris[t])*(tris[t+5]-tris[t+1])-(tris[t+4]-tris[t])*(tris[t+3]-tris[t+1]))/2;
  var sh=handShare(tris),best=-1,ba=1e18,votes={},bv=0;
  // the roof outline sits on its own walls' top corners
  for(var i2=0;i2<tris.length;i2+=2){var wl=VX[Math.round(tris[i2]*10)+','+Math.round(tris[i2+1]*10)];
   if(wl)for(var j2=0;j2<wl.length;j2++){var wv=wl[j2];votes[wv]=(votes[wv]||0)+1;if(votes[wv]>bv){bv=votes[wv];best=wv;}}}
  for(var vw in votes)if(votes[vw]>=3)(wTouch[vw]=wTouch[vw]||[]).push(rk);
  if(best<0){var cand=G[Math.floor(cx/50)+','+Math.floor(cz/50)]||[];
   for(var c=0;c<cand.length;c++){var w=W[cand[c]],bb=w.b;
    if(cx>=bb[0]-0.5&&cx<=bb[2]+0.5&&cz>=bb[1]-0.5&&cz<=bb[3]+0.5){var a2=(bb[2]-bb[0])*(bb[3]-bb[1]);if(a2<ba){ba=a2;best=cand[c];}}}}
  if(best>=0){W[best].tot+=ar;W[best].inn+=ar*sh;W[best].roofs.push(rk);}
  else if(sh>=0.5&&rb[2]-rb[0]<=150&&rb[3]-rb[1]<=150)lone.push(rk);}
 var wDrop={},rDrop={};
 W.forEach(function(w){
  var share;
  if(w.tot>0)share=w.inn/w.tot;
  else{ // walls with no roof of their own (stacked tiers share corners): wall corners, pulled 0.6 m inward
   var tl=wg[w.k],n=0,inn=0,mx=(w.b[0]+w.b[2])/2,mz=(w.b[1]+w.b[3])/2;
   for(var i=0;i<tl.length;i++)for(var q=0;q<3;q++){var v=wIdx[tl[i]+q]*3,dx=mx-wPos[v],dz=mz-wPos[v+2],L=Math.hypot(dx,dz)||1;
    n++;if(inHandBody(wPos[v]+dx/L*0.6,wPos[v+2]+dz/L*0.6))inn++;}
   share=n?inn/n:0;}
  if(share>=0.5){wDrop[w.k]=1;w.roofs.forEach(function(r){rDrop[r]=1;});}});
 lone.forEach(function(r){rDrop[r]=1;});
 // walls whose every touching roof was dropped would stand as an open
 // shell: drop them too
 W.forEach(function(w,wi){var tr=wTouch[wi];
  if(wDrop[w.k]||!tr||!tr.length)return;
  for(var i=0;i<tr.length;i++)if(!rDrop[tr[i]])return;
  wDrop[w.k]=1;});
 function keep(idx,grp,drop){var out=[];for(var r in grp)if(!drop[r])grp[r].forEach(function(t){out.push(idx[t],idx[t+1],idx[t+2]);});return new Uint32Array(out);}
 return{walls:keep(wIdx,wg,wDrop),roofs:keep(rIdx,rg,rDrop)};}
function tryFillBuildings(){
 if(fillDone||!plateauOcc||!cityBuildings||!fillExtra)return;fillDone=true;
 cityBuildings=cityBuildings.concat(fillExtra);
 var wallPos=[],wallCol=[],roofPos=[],roofCol=[],roofStarts=[];
 var pal=[[0.44,0.41,0.37],[0.48,0.43,0.38],[0.40,0.41,0.45],[0.50,0.45,0.40],[0.42,0.45,0.50]];
 cityBuildings.forEach(function(b,bi){
  var poly=b.p;if(!poly||poly.length<3)return;
  var cx=0,cz=0;poly.forEach(function(q){cx+=q[0];cz+=q[1];});
  cx/=poly.length;cz/=poly.length;
  if(cx<-1750||cx>950||cz<-1650||cz>1950)return;
  // real open spaces stay open
  var plx=0.9831*cx-0.1830*(cz+176),plz=0.1830*cx+0.9831*(cz+176);
  if(plx>-1190&&plx<322&&Math.abs(plz)<42)return;          // Odori Park (diagonal band)
  if(cx>-520&&cx<-160&&cz>-720&&cz<-400)return;          // Akarenga garden
  if(inSusuFoot(cx,cz,2))return;                          // hand-built corners
  if(inHotelPerm(cx,cz))return;                           // permanent hotels
  if(inHandGround(cx,cz))return;                          // hand-drawn landmarks
  var ftris=[];for(var fi=0;fi<poly.length;fi++){var fa=poly[fi],fc=poly[(fi+1)%poly.length];ftris.push(cx,cz,fa[0],fa[1],fc[0],fc[1]);}
  if(handShare(ftris)>=0.5)return;                       // inside a hand-drawn body
  // Chuo Bus Sapporo Terminal (Odori Higashi 1): buses drive through its
  // ground floor, so OSM has a lane under it. It is a real building.
  var busTerm=Math.hypot(cx-485,cz+283)<12;
  if(roadClearance(cx,cz)<-1.5&&!busTerm)return;                    // centred on a road
  for(var vi=0;vi<poly.length;vi++)
   if(!busTerm&&roadClearance(poly[vi][0],poly[vi][1])<-5)return;  // corner deep in a road
  var gx=Math.floor((cx+1500)/25),gz=Math.floor((cz+1500)/25);
  if(gx>=0&&gx<120&&gz>=0&&gz<120&&plateauOcc[gz*120+gx]>60)return; // PLATEAU here
  var h=Math.max(4,Math.min(90,b.h||12));
  var col=pal[bi%pal.length];
  var pts=poly.slice();
  if(pts.length>1&&pts[0][0]===pts[pts.length-1][0]&&pts[0][1]===pts[pts.length-1][1])pts.pop();
  // Faces are drawn from one side only. OSM outlines come in either
  // direction, and south of the PLATEAU data most are the other way,
  // so walls faced inward and roofs faced down (broken shells near
  // Kitara, 2026-12-11 photo). Turn every outline the same way, and
  // cut the roof properly: a fan from the centre broke on L- and
  // zig-zag-shaped houses.
  var sa=0;for(var si=0;si<pts.length;si++){var s0=pts[si],s1=pts[(si+1)%pts.length];sa+=s0[0]*s1[1]-s1[0]*s0[1];}
  if(sa>0)pts.reverse();
  for(var i=0;i<pts.length;i++){
   var a=pts[i],c=pts[(i+1)%pts.length];
   wallPos.push(a[0],0,a[1],c[0],0,c[1],c[0],h,c[1],a[0],0,a[1],c[0],h,c[1],a[0],h,a[1]);
   for(var k=0;k<6;k++)wallCol.push(col[0],col[1],col[2]);
  }
  roofStarts.push(roofPos.length/9);   // first roof triangle of this building (tools/check_overlap.js)
  var rt=THREE.ShapeUtils.triangulateShape(pts.map(function(q){return new THREE.Vector2(q[0],q[1]);}),[]);
  rt.forEach(function(t){
   var A=pts[t[0]],B=pts[t[1]],C=pts[t[2]];
   // up-facing: (B-A)x(C-A) must have y > 0
   if((B[1]-A[1])*(C[0]-A[0])-(B[0]-A[0])*(C[1]-A[1])<0){var T=B;B=C;C=T;}
   roofPos.push(A[0],h,A[1],B[0],h,B[1],C[0],h,C[1]);
   for(var k2=0;k2<3;k2++)roofCol.push(col[0]+0.08,col[1]+0.08,col[2]+0.08);});
 });
 function mesh(pos,col,isRoof){
  if(!pos.length)return;
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('aCol',new THREE.Float32BufferAttribute(col,3));
  var m=buildingMaterial(isRoof);buildingMats.push(m);
  var mm=new THREE.Mesh(g,m);mm.renderOrder=8;buildingGroup.add(mm);
  if(isRoof)mm.userData.starts=roofStarts;
 }
 mesh(wallPos,wallCol,false);mesh(roofPos,roofCol,true);
}
// Buildings: compact cropped data (1.9MB gzipped, was 9.4MB raw).
// Indexed geometry is kept as-is; flat faces come from screen-space
// derivatives in the shader, so phones hold a third of the vertices.
function loadBuildings(){
 var useGz=typeof DecompressionStream!=='undefined';
 var url=useGz?'/underground/buildings3.bin.gz':'/sky/plateau2.bin';
 return fetch(url).then(function(r){
  if(useGz&&r.body)return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return r.arrayBuffer();});
}
Promise.all([loadBuildings(),
 fetch('/sky/city2.json').then(function(r){return r.json();})
  .then(function(city){buildRoadFilter(city.roads);}).catch(function(){})]
).then(function(res){var buf=res[0];
 var dv=new DataView(buf),magic=String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3)),
     wv=dv.getUint32(4,true),wi=dv.getUint32(8,true),
     rv=dv.getUint32(12,true),ri=dv.getUint32(16,true),scale=dv.getFloat32(24,true),off=28;
 function read(nv,ni,isRoof){
  var q=new Int16Array(buf.slice(off,off+nv*6));off+=nv*6;
  var c=new Uint8Array(buf,off,nv*3);off+=nv*3;
  var idx;
  if(magic==='SQJ3'){
   idx=new Uint32Array(ni);var prev=0;
   for(var k=0;k<ni;k++){var v=0,sh=0,b;
    do{b=dv.getUint8(off++);v|=(b&127)<<sh;sh+=7;}while(b&128);
    prev+=(v>>>1)^-(v&1);idx[k]=prev;}
  }else{idx=new Uint32Array(buf.slice(off,off+ni*4));off+=ni*4;}
  var pos=new Float32Array(nv*3),col=new Float32Array(nv*3);
  for(var i=0;i<nv*3;i++){pos[i]=q[i]*scale;col[i]=0.40+c[i]/255*0.42;}
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('aCol',new THREE.BufferAttribute(col,3));
  idx=dropSusuBlocks(pos,idx);
  g.setIndex(new THREE.BufferAttribute(idx,1));
  var m=buildingMaterial(isRoof);
  buildingMats.push(m);
  var mesh=new THREE.Mesh(g,m);mesh.renderOrder=8;buildingGroup.add(mesh);
  return {pos:pos,g:g};
 }
 var wallsR=read(wv,wi,false);
 var roofsR=read(rv,ri,true),roofPosAll=roofsR.pos;
 // data buildings standing inside hand-drawn bodies (see collectHandBodies)
 var hd=handDropPlateau(wallsR.pos,wallsR.g.index.array,roofsR.pos,roofsR.g.index.array);
 wallsR.g.setIndex(new THREE.BufferAttribute(hd.walls,1));
 roofsR.g.setIndex(new THREE.BufferAttribute(hd.roofs,1));
 plateauOcc=new Uint16Array(120*120);
 for(var oi=0;oi<roofPosAll.length;oi+=3){
  var ogx=Math.floor((roofPosAll[oi]+1500)/25),ogz=Math.floor((roofPosAll[oi+2]+1500)/25);
  if(ogx>=0&&ogx<120&&ogz>=0&&ogz<120)plateauOcc[ogz*120+ogx]++;
 }
 // trial page: PLATEAU roofs rasterised at 2 m, to tell whether an exit
 // top or the first street steps stand inside a building
 if(UGR){prGrid=new Uint8Array(PR_N*PR_N);var rp=roofPosAll,ri2=hd.roofs;
  for(var rt=0;rt+2<ri2.length;rt+=3){var ia=ri2[rt]*3,ib=ri2[rt+1]*3,ic=ri2[rt+2]*3;
   var ax=rp[ia],az=rp[ia+2],bx=rp[ib],bz=rp[ib+2],cx2=rp[ic],cz2=rp[ic+2],hy=Math.max(rp[ia+1],rp[ib+1],rp[ic+1]);
   if(hy<2.5)continue;var den=(bz-cz2)*(ax-cx2)+(cx2-bx)*(az-cz2);if(Math.abs(den)<1e-6)continue;
   var x0=Math.floor((Math.min(ax,bx,cx2)+PR_O)/PR_C),x1=Math.floor((Math.max(ax,bx,cx2)+PR_O)/PR_C);
   var z0=Math.floor((Math.min(az,bz,cz2)+PR_O)/PR_C),z1=Math.floor((Math.max(az,bz,cz2)+PR_O)/PR_C);
   for(var gz2=Math.max(0,z0);gz2<=Math.min(PR_N-1,z1);gz2++)for(var gx2=Math.max(0,x0);gx2<=Math.min(PR_N-1,x1);gx2++){
    var px=gx2*PR_C-PR_O+PR_C/2,pz=gz2*PR_C-PR_O+PR_C/2;
    var l1=((bz-cz2)*(px-cx2)+(cx2-bx)*(pz-cz2))/den,l2=((cz2-az)*(px-cx2)+(ax-cx2)*(pz-cz2))/den;
    if(l1>=0&&l2>=0&&l1+l2<=1){var k2=gz2*PR_N+gx2,hv=Math.min(250,Math.round(hy));if(hv>prGrid[k2])prGrid[k2]=hv;}}}}
 tryFillBuildings();
 var l=document.getElementById('loading');if(l)l.style.display='none';
}).catch(function(){var l=document.getElementById('loading');if(l)l.style.display='none';});

// roads (city2): asphalt ribbons with snowy shoulders, streetlights, car lights
var carSegs=[],carPts=null,carData=[],roadGraph=null;
var TRAMS=[];
window.__UG_TRAMS=function(){return TRAMS;}; // for headless checks
function updateTrams(dt){
 TRAMS.forEach(function(c){
  if(c.wait>0){c.wait-=dt;}
  else{
   c.s+=c.dir*7*dt;
   if(c.s<=0||c.s>=c.total){c.s=Math.max(0,Math.min(c.total,c.s));c.dir*=-1;c.wait=12;c.lastStop=-1;}
   for(var k=0;k<c.stops.length;k++){
    if(k!==c.lastStop&&Math.abs(c.s-c.stops[k])<0.6){c.wait=15;c.lastStop=k;c.s=c.stops[k];break;}}}
  var i=1;while(i<c.lens.length-1&&c.lens[i]<c.s)i++;
  var a=c.pts[i-1],b=c.pts[i],seg=c.lens[i]-c.lens[i-1]||1,f=(c.s-c.lens[i-1])/seg;
  c.g.position.set(a[0]+(b[0]-a[0])*f,0.15,a[1]+(b[1]-a[1])*f);
  c.g.rotation.y=Math.atan2((b[0]-a[0])*c.dir,(b[1]-a[1])*c.dir);});}
fetch('/underground/fill_buildings.json').then(function(r){return r.json();})
 .then(function(extra){fillExtra=extra;buildCollisionGrid();tryFillBuildings();})
 .catch(function(){fillExtra=[];buildCollisionGrid();tryFillBuildings();});
fetch('/sky/city2.json').then(function(r){return r.json();}).then(function(city){
 cityBuildings=city.buildings||[];if(!roadFilter)buildRoadFilter(city.roads);
 buildCollisionGrid();tryFillBuildings();
 // Road graph for the surface walk: exit -> hotel follows real streets
 // (OSM centrelines), never a straight line through buildings.
 (function buildRoadGraph(){
  var nodes=[],index={},adj=[],segs=[];
  function nodeId(p){
   var k=Math.round(p[0]*2)+','+Math.round(p[1]*2);
   if(index[k]===undefined){index[k]=nodes.length;nodes.push(p);adj.push([]);}
   return index[k];}
  city.roads.forEach(function(r){
   for(var i=1;i<r.p.length;i++){
    var a=r.p[i-1],b=r.p[i];
    // Cover every hotel: Nakajima Park and south of it (z up to ~1824)
    // were clipped at z=950, so southern routes snapped to a far node
    // and cut straight across blocks with no road under the red band.
    if(Math.abs(a[0])>1250||Math.abs(b[0])>1250||a[1]<-1350||a[1]>1950||b[1]<-1350||b[1]>1950)continue;
    var ia=nodeId(a),ib=nodeId(b),d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    adj[ia].push([ib,d]);adj[ib].push([ia,d]);segs.push([ia,ib]);}});
  // OSM centrelines sometimes cross without a shared node, leaving
  // small isolated components (station plaza loops, side streets).
  // Bridge each one to the main network at its closest point when the
  // gap is short, so no hotel falls back to a straight L-shaped line.
  var comp=new Array(nodes.length).fill(-1),sizes=[];
  for(var s0=0;s0<nodes.length;s0++){
   if(comp[s0]>=0)continue;
   var stack=[s0];comp[s0]=sizes.length;var cnt=0;
   while(stack.length){var u=stack.pop();cnt++;
    adj[u].forEach(function(e){
     if(comp[e[0]]<0){comp[e[0]]=comp[s0];stack.push(e[0]);}});}
   sizes.push(cnt);}
  var mainC=sizes.indexOf(Math.max.apply(null,sizes));
  var mainNodes=[];
  nodes.forEach(function(p,i){if(comp[i]===mainC)mainNodes.push(i);});
  sizes.forEach(function(sz,ci){
   if(ci===mainC)return;
   var best=null,bd=1e18;
   nodes.forEach(function(p,i){
    if(comp[i]!==ci)return;
    mainNodes.forEach(function(j){
     var d=Math.hypot(p[0]-nodes[j][0],p[1]-nodes[j][1]);
     if(d<bd){bd=d;best=[i,j];}});});
   if(best&&bd<80){
    adj[best[0]].push([best[1],bd]);adj[best[1]].push([best[0],bd]);
    segs.push(best);}});
  // OSM centrelines also cross WITHOUT a shared node at real junctions
  // (divided avenues, the Sosei river bridges). Without splitting, the
  // east-side hotels routed 2 km around through buildings. Split every
  // segment at its crossings and rebuild adjacency (135-hotel audit).
  (function splitCrossings(){
   var grid={},splits={};
   segs.forEach(function(sg,si){
    var A=nodes[sg[0]],B=nodes[sg[1]];
    for(var gx=Math.floor(Math.min(A[0],B[0])/60);gx<=Math.floor(Math.max(A[0],B[0])/60);gx++)
     for(var gz=Math.floor(Math.min(A[1],B[1])/60);gz<=Math.floor(Math.max(A[1],B[1])/60);gz++){
      var k=gx+','+gz;(grid[k]=grid[k]||[]).push(si);}});
   var seenPair={};
   Object.keys(grid).forEach(function(k){
    var lst=grid[k];
    for(var i=0;i<lst.length;i++)for(var j=i+1;j<lst.length;j++){
     var a=Math.min(lst[i],lst[j]),b=Math.max(lst[i],lst[j]),pk=a+'_'+b;
     if(seenPair[pk])continue;seenPair[pk]=1;
     var A=nodes[segs[a][0]],B=nodes[segs[a][1]];
     var C=nodes[segs[b][0]],D=nodes[segs[b][1]];
     var vx=B[0]-A[0],vz=B[1]-A[1],wx=D[0]-C[0],wz=D[1]-C[1];
     var den=vx*wz-vz*wx;if(Math.abs(den)<1e-9)return;
     var t=((C[0]-A[0])*wz-(C[1]-A[1])*wx)/den;
     var u=((C[0]-A[0])*vz-(C[1]-A[1])*vx)/den;
     if(t>0.001&&t<0.999&&u>0.001&&u<0.999){
      var p=[A[0]+vx*t,A[1]+vz*t];
      (splits[a]=splits[a]||[]).push([t,p]);
      (splits[b]=splits[b]||[]).push([u,p]);}}});
   adj=nodes.map(function(){return[];});
   segs.forEach(function(sg,si){
    var mid=(splits[si]||[]).sort(function(x,y){return x[0]-y[0];});
    var ids=[sg[0]];
    mid.forEach(function(m){ids.push(nodeId(m[1]));});
    ids.push(sg[1]);
    for(var i=1;i<ids.length;i++){
     var x=ids[i-1],y=ids[i];
     if(x===y)continue;
     var d=Math.hypot(nodes[y][0]-nodes[x][0],nodes[y][1]-nodes[x][1]);
     adj[x].push([y,d]);adj[y].push([x,d]);}});
  })();
  roadGraph={nodes:nodes,adj:adj,segs:segs};
 })();
 // Winter Sapporo roads (Claude 14:00 item 3). Street View cannot be
 // fetched here, so colours were checked on winter street photos of
 // central Sapporo instead: ploughed carriageways are mid blue-grey
 // with wet sheen (not black: at street height the v204 tone read as
 // near-black, Claude 20:14 item 2; winter photos show a mid tone), paler slush gathers toward the kerbs, sidewalks are
 // near-white packed snow, and cleared snow is piled in banks along the
 // carriageway / sidewalk boundary (Sapporo City snow-removal pages:
 // sidewalk snow is stacked at that boundary, carriageway snow is pushed
 // to the sidewalk side). Sources:
 //  https://www.pexels.com/photo/winter-street-scene-in-sapporo-japan-36477214
 //  https://www.pexels.com/photo/winter-street-scene-in-sapporo-hokkaido-39062419
 //  https://www.pexels.com/photo/snowy-winter-street-in-sapporo-japan-36464542
 //  https://www.city.sapporo.jp/kensetsu/yuki/sagyou/type/04.html
 // The underground stays the lead: markings sit under the buildings and
 // under the gold route, and the palette is flat, not glowing.
 var ASPHALT_SCALE={trunk:1.05,primary:1.05,secondary:1.05,tertiary:1.05,
  residential:1.15,unclassified:1.15,pedestrian:1.05};
 function roadW(r,scale,add){
  var base=Math.max(4,Math.min(30,r.w||8));
  var sc=typeof scale==='object'?(scale[r.c]||1):scale;
  return base*sc+(add?(add[r.c]||0):0);}
 function roadGeo(widthScale,y,cols,add,slush){
  var pos=[],col=[],idx=[],vi=0;
  city.roads.forEach(function(r){
   var w=roadW(r,widthScale,add);
   var c=cols[r.c]||cols.residential;
   for(var i=0;i<r.p.length;i++){
    var a=r.p[Math.max(i-1,0)],b=r.p[Math.min(i+1,r.p.length-1)],p=r.p[i];
    var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz)||1;
    var nx=-dz/ln*w/2,nz=dx/ln*w/2;
    pos.push(p[0]+nx,y,p[1]+nz,p[0]-nx,y,p[1]-nz);
    // edge vertices pale toward slush / packed snow; a deterministic
    // wobble along the street stops the ribbon reading as flat paint
    var hv=Math.sin(p[0]*12.9898+p[1]*78.233)*43758.5453;
    var vf=0.94+0.12*(hv-Math.floor(hv)),ef=slush?1.32:1.0;
    col.push(Math.min(1,c[0]*vf*ef),Math.min(1,c[1]*vf*ef),Math.min(1,c[2]*vf*ef),
             Math.min(1,c[0]*vf*ef),Math.min(1,c[1]*vf*ef),Math.min(1,c[2]*vf*ef));
    if(i>0){var v=vi+(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
   vi+=r.p.length*2;});
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx);return g;}
 // Sidewalks are near-white packed snow (photos above), a step brighter
 // than the translucent snow ground so the street edge still reads, and
 // the asphalt is wet dark blue-grey: at overview distance the old pale
 // residential roads vanished into the snow ("ここに道路が見えない"), so
 // side streets stay darker than the sidewalk snow, just not black.
 var shoulder=new THREE.Mesh(roadGeo(
   {trunk:1.18,primary:1.18,secondary:1.18,tertiary:1.18,residential:1.30,unclassified:1.30,pedestrian:1.15},0.25,{
   trunk:[0.70,0.76,0.85],primary:[0.70,0.76,0.85],secondary:[0.68,0.74,0.83],
   tertiary:[0.66,0.73,0.82],residential:[0.64,0.71,0.80],unclassified:[0.64,0.71,0.80],
   pedestrian:[0.72,0.78,0.86]},
   {trunk:3,primary:3,secondary:3,tertiary:3,residential:3,unclassified:3,pedestrian:2}),
  new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.98,depthWrite:false,side:THREE.DoubleSide})); // roadGeo winding faces down on southbound polylines: without DoubleSide the asphalt vanished and buildings looked like they stood on the pale snow band (user photo 2026-12-10)
 shoulder.renderOrder=3;scene.add(shoulder);roadMats.push(shoulder.material);
 var asphalt=new THREE.Mesh(roadGeo(ASPHALT_SCALE,0.45,{
   trunk:[0.280,0.330,0.400],primary:[0.300,0.350,0.420],secondary:[0.320,0.370,0.440],
   tertiary:[0.340,0.390,0.460],residential:[0.360,0.400,0.460],unclassified:[0.360,0.400,0.460],
   pedestrian:[0.400,0.440,0.500]},null,true), // packed-snow street, darker than the sidewalk
  new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.99,depthWrite:false,side:THREE.DoubleSide}));
 asphalt.renderOrder=4;scene.add(asphalt);roadMats.push(asphalt.material);
 // --- road markings: edge lines, dashed centre / lane lines, zebras ---
 (function markings(){
  var solid=[],dash=[],lane=[],zebra=[],slush=[];
  function quad(arr,cx,cz,dx,dz,len,wid,y){
   var nx=-dz*wid/2,nz=dx*wid/2,hx=dx*len/2,hz=dz*len/2,vi=arr.pos.length/3;
   arr.pos.push(cx-hx+nx,y,cz-hz+nz,cx-hx-nx,y,cz-hz-nz,cx+hx+nx,y,cz+hz+nz,cx+hx-nx,y,cz+hz-nz);
   arr.idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2);}
  function bucket(){return{pos:[],idx:[]};}
  solid=bucket();dash=bucket();lane=bucket();zebra=bucket();slush=bucket();
  var majorSegs=[];
  city.roads.forEach(function(r){
   if(r.c==='pedestrian')return;
   var W=roadW(r,ASPHALT_SCALE);
   var major=(r.c==='trunk'||r.c==='primary'||r.c==='secondary'||r.c==='tertiary');
   for(var i=1;i<r.p.length;i++){
    var a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<3)continue;
    var ux=dx/len,uz=dz/len,nx=-uz,nz=ux;
    majorSegs.push({a:a,b:b,ux:ux,uz:uz,w:W,road:r,major:major});
    // trim near intersections so lines break at crossings like real paint
    var trim=len>30?Math.min(11,len*0.22):0,t0=trim,t1=len-trim;
    if(t1-t0<4)continue;
    var mx=a[0]+ux*(t0+t1)/2,mz=a[1]+uz*(t0+t1)/2,segLen=t1-t0;
    { // pale slush / packed snow between the wheel tracks, both halves
     [-1,1].forEach(function(sd){
      var off=W/4*sd;
      quad(slush,mx+nx*off,mz+nz*off,ux,uz,segLen,W*0.30,0.56);});}
    { // white edge lines just inside the kerb, side streets too
     [-1,1].forEach(function(sd){
      var off=(W/2-0.9)*sd;
      quad(solid,mx+nx*off,mz+nz*off,ux,uz,segLen,major?0.6:0.5,0.62);});}
    { // dashed centre line on every street, so the road grid reads
     for(var d=t0+3;d+6<=t1;d+=12)
      quad(dash,a[0]+ux*(d+3),a[1]+uz*(d+3),ux,uz,6,major?0.65:0.55,0.62);}
    if(r.l&&r.l>=4){ // lane dividers on the wide avenues
     [-1,1].forEach(function(sd){
      var off=W/4*sd;
      for(var d2=t0+2.5;d2+5<=t1;d2+=12)
       quad(lane,a[0]+ux*(d2+2.5)+nx*off,a[1]+uz*(d2+2.5)+nz*off,ux,uz,5,0.45,0.62);});}
   }});
  // zebra crossings where major avenues cross
  var cell=70,hash={};
  majorSegs.forEach(function(sg,si){
   var x0=Math.floor(Math.min(sg.a[0],sg.b[0])/cell),x1=Math.floor(Math.max(sg.a[0],sg.b[0])/cell);
   var z0=Math.floor(Math.min(sg.a[1],sg.b[1])/cell),z1=Math.floor(Math.max(sg.a[1],sg.b[1])/cell);
   for(var gx=x0;gx<=x1;gx++)for(var gz=z0;gz<=z1;gz++){
    var k=gx+','+gz;(hash[k]=hash[k]||[]).push(si);}});
  var crossings=[];
  Object.keys(hash).forEach(function(k){
   var list=hash[k];
   for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
    var s1=majorSegs[list[i]],s2=majorSegs[list[j]];
    if(s1.road===s2.road)continue;
    if(!s1.major&&!s2.major)continue; // zebras where an avenue meets a street
    var den=s1.ux*s2.uz-s1.uz*s2.ux;
    if(Math.abs(den)<0.42)continue; // near-parallel: not a crossing
    var ex=s2.a[0]-s1.a[0],ez=s2.a[1]-s1.a[1];
    var t=(ex*s2.uz-ez*s2.ux)/den,u=(ex*s1.uz-ez*s1.ux)/den;
    var l1=Math.hypot(s1.b[0]-s1.a[0],s1.b[1]-s1.a[1]);
    var l2=Math.hypot(s2.b[0]-s2.a[0],s2.b[1]-s2.a[1]);
    if(t<-2||t>l1+2||u<-2||u>l2+2)continue;
    var px=s1.a[0]+s1.ux*t,pz=s1.a[1]+s1.uz*t;
    if(px<-700||px>850||pz<-1050||pz>1500)continue;
    var dup=false;
    for(var c=0;c<crossings.length;c++){
     if(Math.hypot(crossings[c].x-px,crossings[c].z-pz)<30){dup=true;break;}}
    if(!dup&&crossings.length<900)
     crossings.push({x:px,z:pz,d1:[s1.ux,s1.uz],w1:s1.w,d2:[s2.ux,s2.uz],w2:s2.w});
   }});
  crossings.forEach(function(cr){
   [[cr.d1,cr.w1,cr.w2],[cr.d2,cr.w2,cr.w1]].forEach(function(arm){
    var d=arm[0],w=arm[1],wo=arm[2],nx=-d[1],nz=d[0];
    [-1,1].forEach(function(sd){
     var cx=cr.x+d[0]*(wo/2+4.6)*sd,cz=cr.z+d[1]*(wo/2+4.6)*sd;
     for(var s=-w/2+1.7;s<w/2-1.2;s+=2.5)
      quad(zebra,cx+nx*s,cz+nz*s,d[0],d[1],3.8,1.2,0.66);});});});
  function addMark(arr,opacity,color){
   if(!arr.idx.length)return;
   var g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(arr.pos,3));
   g.setIndex(arr.idx);
   var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:color||0xe8edf2,
    transparent:true,opacity:opacity,depthWrite:false,side:THREE.DoubleSide}));
   m.material.userData.baseOpacity=opacity;m.material.userData.baseColor=m.material.color.clone();markingMats.push(m.material);
   m.renderOrder=5;scene.add(m);}
  addMark(slush,0.20,0xaebfd2); // slush under the paint
  addMark(solid,0.60);addMark(dash,0.63);addMark(lane,0.36);addMark(zebra,0.72); // paint dimmed by snow
 })();
 // Snowbanks along both kerbs of the avenues: cleared snow piled at the
 // carriageway / sidewalk boundary, broken at crossings (trimmed segment
 // ends) and entrances (deterministic gaps), dirty grey in patches where
 // traffic throws slush onto it. Positions come from the road data only;
 // nothing existing moves. Instanced through the batches (flushed below).
 (function winterRoads(){
  var bankM=bMat(0xe8eef5,0.97,true),dirtyM=bMat(0xc3cedb,0.97,true);
  city.roads.forEach(function(r){
   if(r.c!=='trunk'&&r.c!=='primary'&&r.c!=='secondary')return;
   var W=roadW(r,ASPHALT_SCALE);
   for(var i=1;i<r.p.length;i++){
    var a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<34)continue;
    var ux=dx/len,uz=dz/len,nx=-uz,nz=ux,ang=Math.atan2(dx,dz);
    for(var d=18;d<len-15;d+=17){
     [-1,1].forEach(function(sd){
      var x=a[0]+ux*d+nx*(W/2+2.0)*sd,z=a[1]+uz*d+nz*(W/2+2.0)*sd;
      if(Math.abs(x)>950||z<-1200||z>1650)return;
      if(roadClearance(x,z)<1.3)return; // never on a carriageway / crossing
      if(Math.hypot(x+659,z+174)<22)return; // Odori W8 sculpture plaza
      var hv=Math.sin(x*12.9898+z*78.233+sd*37.7)*43758.5453,h=hv-Math.floor(hv);
      if(h<0.14)return; // gap: crossing, entrance, bus stop
      var hh=0.78+h*0.55;
      batchAdd('ico',h>0.58?dirtyM:bankM,5,null,x,hh*0.72,z,
       1.30+h*0.30,hh,8.0,0,ang,0);});}}});
 })();
 // --- Sapporo streetcar, laid on the real streets. Facts used
 // (Sapporo City / Hokkaido Shimbun): Susukino stop at Minami 4 Nishi 4
 // on Tsukisamu-dori, the line runs west along it (Shiseikan-shogakko-mae
 // stop, Minami 4 Nishi 7); since 2015-12-20 the loop section runs about
 // 400m north up Ekimae-dori beside the pavements (side reservation) to
 // the Nishi 4-chome stop (Minami 1 Nishi 4), with Tanukikoji stop
 // between; from Nishi 4-chome the line runs west along Minami 1-jo.
 // Centre lines follow the street grid from the Susukino crossing and
 // are snapped onto the OSM carriageways, so rails sit on the asphalt.
 (function buildTram(){
  var GA=0.184,E=[Math.cos(GA),-Math.sin(GA)],NV=[-Math.sin(GA),-Math.cos(GA)];
  var Wd=[-E[0],-E[1]],Sd=[-NV[0],-NV[1]];
  var C=[110.5,380.5],J=[C[0]+NV[0]*419,C[1]+NV[1]*419];
  var major=[];
  city.roads.forEach(function(r){
   if(r.c!=='trunk'&&r.c!=='primary'&&r.c!=='secondary'&&r.c!=='tertiary')return;
   for(var i=1;i<r.p.length;i++)major.push({a:r.p[i-1],b:r.p[i],w:roadW(r,ASPHALT_SCALE)});});
  function snap(p,dir){
   var best=null,bd=28;
   major.forEach(function(sg){
    var vx=sg.b[0]-sg.a[0],vz=sg.b[1]-sg.a[1],L=Math.hypot(vx,vz);if(L<1)return;
    if(Math.abs((vx*dir[0]+vz*dir[1])/L)<0.85)return; // same direction only
    var t=Math.max(0,Math.min(1,((p[0]-sg.a[0])*vx+(p[1]-sg.a[1])*vz)/(L*L)));
    var q=[sg.a[0]+vx*t,sg.a[1]+vz*t],d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d<bd){bd=d;best={q:q,w:sg.w};}});
   return best;}
  var path=[];
  function leg(from,dir,len,side){
   for(var s=(path.length?4:0);s<=len;s+=4){
    var p=[from[0]+dir[0]*s,from[1]+dir[1]*s],sn=snap(p,dir);
    path.push({p:sn?sn.q:p,w:sn?Math.max(14,sn.w):30,side:side});}}
  leg([J[0]+Wd[0]*700,J[1]+Wd[1]*700],E,700,false); // Minami 1-jo, eastbound
  leg(J,Sd,419,true);                                // Ekimae-dori, southbound
  leg(C,Wd,760,false);                               // Tsukisamu-dori, westbound
  // round the corners, then blend the track spacing
  for(var it=0;it<4;it++){
   path=path.map(function(o,i){
    if(i<2||i>path.length-3)return o;
    var sx=0,sz=0;for(var k=-2;k<=2;k++){sx+=path[i+k].p[0];sz+=path[i+k].p[1];}
    return{p:[sx/5,sz/5],w:o.w,side:o.side};});}
  var off=path.map(function(o){return o.side?Math.max(2.6,o.w/2-3.0):2.6;});
  for(var it2=0;it2<6;it2++)off=off.map(function(v,i){
   var a=off[Math.max(0,i-1)],b=off[Math.min(off.length-1,i+1)];return (a+v*2+b)/4;});
  function normalAt(pts,i){
   var a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
   var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return[-dz/L,dx/L];}
  var centre=path.map(function(o){return o.p;});
  function offsetLine(pts,d){return pts.map(function(p,i){var n=normalAt(pts,i);
   var dd=Array.isArray(d)?d[i]:d;return[p[0]+n[0]*dd,p[1]+n[1]*dd];});}
  var tracks=[offsetLine(centre,off),offsetLine(centre,off.map(function(v){return -v;}))];
  var bedMat=new THREE.MeshBasicMaterial({color:0x2b3038,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide});
  var railMat=new THREE.MeshBasicMaterial({color:0xc3ccd5,transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide});
  var wireMat=new THREE.LineBasicMaterial({color:0x3a434e,transparent:true,opacity:0.8,depthWrite:false});
  var poleMat=bMat(0x5a6470,0.95,true);
  tracks.forEach(function(tr){
   var bed=ribbon(tr,2.0,0.56,bedMat);bed.renderOrder=5;scene.add(bed);
   [-0.54,0.54].forEach(function(d){
    var rl=ribbon(offsetLine(tr,d),0.16,0.68,railMat);rl.renderOrder=6;scene.add(rl);});
   var wg=new THREE.BufferGeometry().setFromPoints(tr.map(function(p){return new THREE.Vector3(p[0],6.2,p[1]);}));
   var wl=new THREE.Line(wg,wireMat);wl.renderOrder=6;wl.frustumCulled=false;scene.add(wl);});
  // catenary poles every ~40m: beside the pavement on the side-running
  // section, between the tracks where the line runs in the road centre
  for(var pi=0;pi<centre.length;pi+=10){
   var n=normalAt(centre,pi),c0=centre[pi];
   if(path[pi].side)[1,-1].forEach(function(sd){var d=(off[pi]+2.4)*sd;
    batchAdd('box',poleMat,7,null,c0[0]+n[0]*d,3.6,c0[1]+n[1]*d,0.4,7.2,0.4);});
   else batchAdd('box',poleMat,7,null,c0[0],3.6,c0[1],0.45,7.2,0.45);}
  // stops (names and blocks from the City): shelters on both sides
  var shelterRoof=bMat(0x2e3944,0.97,true),shelterGlass=bMat(0xa8c8dc,0.5,false);
  var STOPS=[[C[0]+Wd[0]*55,C[1]+Wd[1]*55,'すすきの','SUSUKINO'],
   [C[0]+Wd[0]*330,C[1]+Wd[1]*330,'資生館小学校前','SHISEIKAN SHOGAKKO-MAE'],
   [C[0]+NV[0]*235,C[1]+NV[1]*235,'狸小路','TANUKIKOJI'],
   [J[0]+Wd[0]*40,J[1]+Wd[1]*40,'西4丁目','NISHI 4-CHOME']];
  var stopArcs=[];
  STOPS.forEach(function(st){
   var bi=0,bd=1e9;centre.forEach(function(p,i){var d=Math.hypot(p[0]-st[0],p[1]-st[1]);if(d<bd){bd=d;bi=i;}});
   stopArcs.push(bi);
   var n=normalAt(centre,bi),c0=centre[bi],a=Math.atan2(n[0],n[1]);
   [1,-1].forEach(function(sd){var d=(off[bi]+2.3)*sd,x=c0[0]+n[0]*d,z=c0[1]+n[1]*d;
    batchAdd('box',bMat(0x9aa2a8,0.97,true),7,null,x,0.45,z,2.2,0.3,18,0,a+Math.PI/2,0);
    batchAdd('box',shelterRoof,7,null,x+n[0]*sd*0.6,3.3,z+n[1]*sd*0.6,2.0,0.25,9,0,a+Math.PI/2,0);
    batchAdd('box',shelterGlass,8,null,x+n[0]*sd*1.4,1.7,z+n[1]*sd*1.4,0.1,2.8,8,0,a+Math.PI/2,0);});
   signPlane(L3(st[2],st[3]),CFG.lang==='ja'?8:12,1.6,c0[0],4.6,c0[1],a,'#1e7a4c','#ffffff');});
  flushBatches();
  // the cars: low-floor body, white with a green band, one per track,
  // running opposite ways and stopping at each stop
  function makeTram(){
   var g=new THREE.Group();
   function part(w,h,d,y,z,color,op,basic){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?
     new THREE.MeshBasicMaterial({color:color,transparent:op<1,opacity:op}):
     new THREE.MeshLambertMaterial({color:color,transparent:op<1,opacity:op}));
    m.position.set(0,y,z||0);m.renderOrder=8;g.add(m);return m;}
   part(2.4,1.3,16,1.05,0,0xe9edf0,1);          // lower body
   part(2.42,0.38,16.05,1.45,0,0x2e8b57,1);      // green band
   part(2.42,1.0,15.4,2.35,0,0x1c2631,0.95,true);// window band
   for(var w=-6;w<=6;w+=2.4)part(2.44,0.95,0.18,2.35,w,0xe9edf0,1); // pillars
   part(2.3,0.45,15.6,3.1,0,0xdfe4e8,1);         // roof
   part(1.4,0.35,3.2,3.5,0,0x9aa3ab,1);          // roof equipment
   var pan=part(0.08,1.1,1.6,4.1,0,0x2b2f36,1);pan.rotation.x=0.5; // pantograph
   [-8.05,8.05].forEach(function(z){
    part(2.3,1.9,0.1,1.9,z,0x2a3440,0.9,true);   // windscreens
    part(1.6,0.3,0.12,3.0,z*1.002,0xffb020,1,true); // destination board
    [-0.8,0.8].forEach(function(x){
     var l=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6),
      new THREE.MeshBasicMaterial({color:z>0?0xfff1c8:0xff4030}));
     l.position.set(x,0.9,z*1.004);g.add(l);});});
   scene.add(g);return g;}
  tracks.forEach(function(tr,ti){
   var lens=[0];for(var i=1;i<tr.length;i++)lens.push(lens[i-1]+Math.hypot(tr[i][0]-tr[i-1][0],tr[i][1]-tr[i-1][1]));
   var car={g:makeTram(),pts:tr,lens:lens,total:lens[lens.length-1],
    s:ti?lens[lens.length-1]*0.35:lens[lens.length-1]*0.7,dir:ti?-1:1,wait:0,lastStop:-1,
    stops:stopArcs.map(function(i){return lens[i];})};
   TRAMS.push(car);});
 })();

 // streetlights + moving car lights along major roads
 var lampPos=[];
 city.roads.forEach(function(r){
  if(r.c!=='trunk'&&r.c!=='primary'&&r.c!=='secondary')return;
  for(var i=0;i<r.p.length-1;i++){
   var a=r.p[i],b=r.p[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(len<8)continue;
   carSegs.push({a:a,b:b,len:len});
   for(var d=20;d<len;d+=55){
    var f=d/len,nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len,side=((d/55)|0)%2?1:-1;
    lampPos.push(a[0]+(b[0]-a[0])*f+nx*side*9,7,a[1]+(b[1]-a[1])*f+nz*side*9);}}});
 var lampGeo=new THREE.BufferGeometry();
 lampGeo.setAttribute('position',new THREE.Float32BufferAttribute(lampPos,3));
 var lamps=new THREE.Points(lampGeo,new THREE.PointsMaterial({color:0xffc98a,size:3.2,
  transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending}));
 // Not added (2026-12-16, アニキ「黄色の点々が宙に浮いてる」): square points
 // floated over the roads and grew into big squares when zoomed in.
 lamps.renderOrder=4;
 // moving car lights removed 2026-12-16 (アニキ 「いらないぞ」「本番も外して」: lighter, buildings first)
 var NC=0,carPos=new Float32Array(NC*3),carCol=new Float32Array(NC*3);
 for(var ci=0;ci<NC;ci++){
  var seg=carSegs[(Math.random()*carSegs.length)|0];
  carData.push({seg:seg,t:Math.random(),sp:(14+Math.random()*16)/seg.len,
   dir:Math.random()<0.5?1:-1});
  var warm=Math.random()<0.55;
  carCol[ci*3]=warm?1:0.85;carCol[ci*3+1]=warm?0.82:0.20;carCol[ci*3+2]=warm?0.55:0.16;}
 var carGeo=new THREE.BufferGeometry();
 carGeo.setAttribute('position',new THREE.BufferAttribute(carPos,3));
 carGeo.setAttribute('color',new THREE.BufferAttribute(carCol,3));
 if(NC)carPts=new THREE.Points(carGeo,new THREE.PointsMaterial({size:3.6,vertexColors:true,
  transparent:true,opacity:0.9,depthWrite:false,blending:THREE.AdditiveBlending}));
 if(carPts){carPts.renderOrder=4;scene.add(carPts);}
}).catch(function(){});

// snow particles
var SNOW_N=900,snowPos=new Float32Array(SNOW_N*3);
for(var i=0;i<SNOW_N;i++){snowPos[i*3]=100+(Math.random()-0.5)*2600;
 snowPos[i*3+1]=Math.random()*420;snowPos[i*3+2]=-220+(Math.random()-0.5)*2200;}
var snowGeo=new THREE.BufferGeometry();
snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
// Snowflakes are soft round dots, at most 5 px: plain square points
// turned a flake passing close to the camera into a big white square
// floating over the street (v224, Susukino night shot).
function snowFlakeMat(m){
 if(!snowFlakeMat.tex){var cv=document.createElement('canvas');cv.width=cv.height=32;
  var cg=cv.getContext('2d'),gr=cg.createRadialGradient(16,16,1,16,16,15);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,0.6)');
  gr.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=gr;cg.fillRect(0,0,32,32);
  snowFlakeMat.tex=new THREE.CanvasTexture(cv);}
 m.map=snowFlakeMat.tex;m.transparent=true;m.depthWrite=false;
 m.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>','gl_PointSize=min(gl_PointSize,5.0);\n#include <fog_vertex>');};
 return m;}
var snowMat=snowFlakeMat(new THREE.PointsMaterial({color:0xffffff,size:2.2,
 transparent:true,opacity:0.75,depthWrite:false}));
var snowPts=new THREE.Points(snowGeo,snowMat);snowPts.userData.pointsOk='falling snow';scene.add(snowPts);

// ---------- station landmarks (readable even in the overview) ----------
var signTexCache={};
function signTexture(text,bg,fg){
 var key=text+'|'+bg+'|'+fg;
 if(signTexCache[key])return signTexCache[key];
 var cv=document.createElement('canvas');cv.width=512;cv.height=96;
 var g=cv.getContext('2d');g.scale(0.5,0.5);g.fillStyle=bg;g.fillRect(0,0,1024,192);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 var fs=92;g.font='700 '+fs+'px sans-serif';
 while(g.measureText(text).width>950&&fs>20){fs-=4;g.font='700 '+fs+'px sans-serif';}
 g.fillText(text,512,100);
 var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;signTexCache[key]=tex;return tex;}
// Plain grid-aligned box. Goes into the instanced batches; use
// lmBoxMesh when the caller needs the object itself (to tilt it etc).
function lmBox(w,h,d,x,y,z,color,op){
 batchAdd('box',bMat(color,op===undefined?0.94:op,true),7,null,x,y,z,w,h,d,0,0.184,0);}
function lmBoxMesh(w,h,d,x,y,z,color,op){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
  new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:op===undefined?0.94:op,depthWrite:true}));
 m.position.set(x,y,z);m.rotation.y=0.184;m.renderOrder=7;scene.add(m);SURFACE_HIDE.push(m);return m;}
function facadeTex(w,h,base,win,cols,rows,litRatio){
 var cv=document.createElement('canvas');cv.width=512;cv.height=256;
 var g=cv.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,256);
 var cw=512/cols,ch=256/rows;
 for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
  var lit=((r*31+c*17)%100)/100<litRatio;
  g.fillStyle=lit?'rgba(255,205,130,0.95)':win;
  g.fillRect(c*cw+cw*0.18,r*ch+ch*0.22,cw*0.64,ch*0.56);}
 g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(0,246,512,10);
 var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;}
function texBox(w,h,d,x,y,z,tex,roofColor){
 var side=wallMat(new THREE.MeshBasicMaterial({map:tex,color:0xd8e0e8,transparent:true,opacity:0.97,depthWrite:true}));
 var top=new THREE.MeshLambertMaterial({color:roofColor,transparent:true,opacity:0.97,depthWrite:true});
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,side,side]);
 m.position.set(x,y,z);m.rotation.y=0.184;m.renderOrder=7;scene.add(m);return m;}
var _beamUp=new THREE.Vector3(0,1,0);
function beam(a,b,r,color){ // steel member between two points, batched
 var va=new THREE.Vector3(a[0],a[1],a[2]),vb=new THREE.Vector3(b[0],b[1],b[2]);
 var dir=vb.clone().sub(va),len=dir.length();
 var mid=va.clone().add(vb).multiplyScalar(0.5);
 var q=new THREE.Quaternion().setFromUnitVectors(_beamUp,dir.normalize());
 var mat=bMat(color,0.97,false),key='cyl5|'+mat.uuid+'|8',bt=BATCHES[key];
 if(!bt)bt=BATCHES[key]={kind:'cyl5',mat:mat,order:8,list:[]};
 bt.list.push(new THREE.Matrix4().compose(mid,q,new THREE.Vector3(r,len,r)));}
var tramObj=null;
// Clock faces on landmarks redraw each minute (they used to freeze at
// the time the page was opened).
var LIVE_CLOCKS=[],lastClockMin=-1;
function signPlane(text,w,h,x,y,z,ry,bg,fg){
 var tex=signTexture(text,bg,fg),m=null;
 [ry,ry+Math.PI].forEach(function(r){
  m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
   new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.FrontSide}));
  m.position.set(x,y,z);m.rotation.y=r;m.renderOrder=9;scene.add(m);SURFACE_HIDE.push(m);});
 return m;}
// Canvas texture from a draw callback (landmark facades/signs).
function canvasTex(w,h,draw){
 var cv=document.createElement('canvas');cv.width=w;cv.height=h;
 draw(cv.getContext('2d'),w,h);
 var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;}
// Single textured plane (facade-attached signs, glass corners).
function texPlane(tex,w,h,x,y,z,ry){
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=9;scene.add(m);SURFACE_HIDE.push(m);return m;}
// Box with a different texture per face: [east,west,roof,roof,south,north]
function faceBox(w,h,d,x,y,z,texE,texW,texS,texN,roofColor){
 function mat(t){return wallMat(new THREE.MeshBasicMaterial({map:t,color:0xe8edf2,
  transparent:true,opacity:0.98,depthWrite:true}));}
 var top=new THREE.MeshLambertMaterial({color:roofColor,transparent:true,
  opacity:0.98,depthWrite:true});
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
  [mat(texE),mat(texW),top,top,mat(texS),mat(texN)]);
 m.position.set(x,y,z);m.rotation.y=0.184;m.renderOrder=7;scene.add(m);return m;}
// Snowy roof plane with patches and parapet shadow, for hand landmarks
// whose plain roof slab looked like a white board from above.
function roofSnow(w,d,x,y,z,tone,seed){
 // tone/seed from aerial photos: membrane colour differs per building,
 // snow in patches, plant boxes in rows, parapet shadow at the edge.
 seed=seed||0;
 var tex=canvasTex(512,384,function(g){
  g.fillStyle=tone||'#8b95a0';g.fillRect(0,0,512,384);
  for(var i=0;i<70;i++){
   var px=(i*137+seed*61)%512,py=(i*89+seed*37)%384,pr=10+((i*53)%38);
   g.fillStyle=i%3?'rgba(230,237,244,0.50)':'rgba(196,206,216,0.42)';
   g.beginPath();g.ellipse(px,py,pr,pr*0.55,(i%7)*0.4,0,Math.PI*2);g.fill();}
  for(var b=0;b<9;b++){ // rooftop plant units
   var bx=36+((b*173+seed*97)%420),by=30+((b*113+seed*53)%300);
   g.fillStyle='rgba(52,58,64,0.88)';g.fillRect(bx,by,44+(b%3)*18,26+(b%2)*14);
   g.fillStyle='rgba(232,238,244,0.75)';g.fillRect(bx,by,44+(b%3)*18,7);}
  g.strokeStyle='rgba(58,64,70,0.65)';g.lineWidth=12;g.strokeRect(6,6,500,372);
  g.strokeStyle='rgba(90,100,110,0.35)';g.lineWidth=2;
  for(var l=0;l<6;l++){g.beginPath();g.moveTo(0,l*64);g.lineTo(512,l*64);g.stroke();}});
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.98,depthWrite:true}));
 m.rotation.x=-Math.PI/2;m.rotation.z=0.184;
 m.position.set(x,y,z);m.renderOrder=7;scene.add(m);return m;}
// Local (grid) offset -> world, for a building centred at cx,cz.
function gridP(cx,cz,lx,lz){
 var CS=Math.cos(0.184),SN=Math.sin(0.184);
 return[cx+CS*lx+SN*lz,cz-SN*lx+CS*lz];}
// Landmarks placed from real data (tools/landmarks.json ->
// node tools/build_landmarks.js). Position, size and height come from
// the PLATEAU / OSM building, never typed by hand. Hand-made models read
// them with LM('id'); model "block" rows are drawn here from the outline.
// ==== LANDMARKS BUILT (generated by tools/build_landmarks.js from tools/landmarks.json; do not edit by hand) ====
var LM_BUILT={"zepp":{"name":"Zepp Sapporo","model":"hand","cx":100.7,"cz":1066.2,"w":31.4,"d":52.2,"rot":-0.1827,"h":20.1,"parts":[{"poly":[[110.5,1061.5],[112.5,1066],[109,1090.5],[80.5,1089],[90.5,1057.5],[96,1055.5]],
"h":20.1,"src":"PLATEAU"},{"poly":[[120,1048],[112.5,1071.5],[107,1058],[102,1055.5],[87,1061],[86,1062.5],[89,1043],[113.5,1042]],
"h":13.3,"src":"PLATEAU"}]},
"crossHotel":{"name":"クロスホテル札幌","model":"hand","cx":104,"cz":-562.5,"w":33.2,"d":20.3,"rot":0.1826,"h":68.4,"parts":[{"poly":[[118.5,-575.5],[122,-555.5],[89.5,-549.5],[87,-564],[94.5,-565],[94.5,-566.5],[103,-567],[103.5,-569],[102.5,-569],[102,-572.5]],
"h":68.4,"src":"PLATEAU"}]},
"cityHall":{"name":"札幌市役所","model":"hand","cx":195.4,"cz":-329.5,"w":69.6,"d":64.2,"rot":0.1808,"h":87.2,"parts":[{"poly":[[224,-366.5],[232.5,-320],[209.5,-316],[212.5,-300],[190.5,-296],[187.5,-311.5],[164,-307.5],[156,-354],[214,-364.5],[214,-365.5]],
"h":87.2,"src":"PLATEAU"}],
"cover_min":0.5},
"prince":{"name":"札幌プリンスホテル","model":"hand","cx":-910.4,"cz":348.9,"w":34.7,"d":36.1,"rot":-0.2783,"h":106.1,"parts":[{"poly":[[-896.5,336],[-892.5,342.5],[-891.5,346],[-897.5,365.5],[-904,369.5],[-928.5,362.5],[-931,358],[-924,333.5],[-918,330.5],[-912.5,329.5]],
"h":106.1,"src":"PLATEAU"}]},
"asty45":{"name":"アスティ45","model":"hand","cx":-303.8,"cz":-789.3,"w":106.8,"d":44.1,"rot":0.1735,"h":72.7,"parts":[{"poly":[[-286.5,-814],[-291,-806],[-289.5,-805.5],[-289,-797.5],[-273.5,-786.5],[-256.5,-790],[-251,-797.5],[-256.5,-789],[-255.5,-784],[-253,-782.5],[-253,-777.5],[-254,-777.5],[-254.5,-775.5],[-351.5,-758.5],[-353,-769],[-354.5,-769.5],[-357.5,-787],[-356.5,-787],[-359,-801],[-290.5,-814]],
"h":72.7,"src":"PLATEAU"}]},
"yodobashi":{"name":"ヨドバシカメラ札幌","model":"hand","cx":-351.1,"cz":-1032.2,"w":106,"d":75.7,"rot":0.1793,"h":34.6,"parts":[{"poly":[[-309,-1076.5],[-308.5,-1074.5],[-305,-1075],[-299,-1042],[-303,-1040.5],[-302.5,-1039],[-323.5,-1027.5],[-324,-1026],[-346.5,-1013.5],[-346.5,-1011],[-396.5,-985.5],[-410,-1060],[-357.5,-1069.5],[-357.5,-1068],[-314,-1076.5]],
"h":34.6,"src":"PLATEAU"}]},
"northBldg":{"name":"札幌北ビル","model":"hand","cx":121.1,"cz":-1202.3,"w":48.5,"d":42.9,"rot":0.1478,"h":54,"parts":[{"poly":[[94,-1220],[141,-1227],[148,-1186],[130,-1182],[96,-1206]],
"h":54,"src":"OSM fill"}]},
"elPlaza":{"name":"札幌エルプラザ","model":"hand","cx":-7,"cz":-1331,"w":90.6,"d":37.7,"rot":0.1887,"h":18,"parts":[{"poly":[[-48,-1305],[-55,-1341],[34,-1358],[41,-1321]],
"h":18,"src":"OSM fill"}]},
"megaDonki":{"name":"MEGAドン・キホーテ狸小路本店","model":"hand","cx":44.9,"cz":228,"w":35.5,"d":49.4,"rot":0.1835,"h":53.3,"parts":[{"poly":[[58.5,204],[63.5,249.5],[32,255.5],[23,207],[52.5,201.5]],
"h":53.3,"src":"PLATEAU"}]},
"donkiSusukino":{"name":"ドン・キホーテすすきの店","model":"hand","cx":150.9,"cz":462.6,"w":26.5,"d":22.5,"rot":0.1696,"h":32,"parts":[{"poly":[[137.3,461.3],[146.6,459.5],[145.2,452.2],[161.8,449.3],[165.8,471.1],[147.3,474.6],[147.2,473.5],[139.6,474.9]],
"h":25.6,"src":"OSM city2"},{"poly":[[145.2,452.2],[146.6,459.5],[137.3,461.3],[136.1,453.7]],
"h":32,"src":"OSM city2"}]},
"kaniShogun":{"name":"かに将軍 札幌本店","model":"hand","cx":251.3,"cz":307.3,"w":25.1,"d":22.8,"rot":0.1866,"h":27,"parts":[{"poly":[[251.2,295.7],[251.8,298.5],[262.1,296.5],[265.8,316.1],[241.2,320.8],[240.1,315.5],[252.2,313.3],[248.9,296.1]],
"h":27,"src":"OSM city2"}]},
"norbesa":{"name":"ノルベサ","model":"hand","cx":-80,"cz":320.5,"w":75.9,"d":46.4,"rot":0.1799,"h":82.3,"parts":[{"poly":[[-48,293.5],[-46,302.5],[-45,303],[-60.5,305.5],[-57,325],[-41,323],[-42,324],[-40.5,335],[-49.5,338.5],[-57.5,338.5],[-57.5,340],[-113,350],[-121.5,304.5],[-66,295.5],[-55.5,292.5]],
"h":82.3,"src":"PLATEAU"}]},
"yomiuri":{"name":"読売北海道ビル（ホテルグレイスリー）","model":"hand","cx":-203.8,"cz":-809,"w":43,"d":39.1,"rot":0.1762,"h":69.8,"parts":[{"poly":[[-186,-832],[-184,-820],[-189,-819],[-186,-805],[-182,-805.5],[-180.5,-796.5],[-185.5,-795.5],[-185,-792.5],[-221.5,-786],[-228,-824.5]],
"h":69.8,"src":"PLATEAU"}]},
"gate":{"name":"ザ ゲートホテル（仮）","model":"hand","cx":-46.2,"cz":-712.5,"w":44.8,"d":26.7,"rot":0.1707,"h":46.2,"parts":[{"poly":[[-29,-729],[-27,-729],[-24.5,-712.5],[-23.5,-712.5],[-22.5,-703],[-66,-695.5]],
"h":46.2,"src":"PLATEAU"}]},
"chitosetsuru":{"name":"千歳鶴酒ミュージアム","model":"hand","cx":1027,"cz":-29.5,"w":35.5,"d":22.6,"rot":0.1816,"h":13.1,"parts":[{"poly":[[1042.5,-43.5],[1045,-28.5],[1018.5,-24],[1019,-16.5],[1011.5,-15.5],[1008,-37.5],[1030,-41.5],[1030.5,-37.5],[1032,-38.5],[1032.5,-42]],
"h":13.1,"src":"PLATEAU"}],
"label":"千歳鶴酒ミュージアム","label_zh":"千歲鶴酒博物館","label_en":"Chitosetsuru Sake Museum"},
"lovePharaoh":{"name":"HOTEL Pharaoh's","model":"block","cx":254.1,"cz":189.7,"w":16.4,"d":47.9,"rot":0.1582,"h":38.3,"parts":[{"poly":[[258.5,165],[266,212],[250.5,214.5],[246,191],[255,189.5],[250.5,166]],
"h":38.3,"src":"PLATEAU"}],
"label":"HOTEL Pharaoh's","label_zh":"HOTEL Pharaoh's","label_en":"HOTEL Pharaoh's","color":"#e8e4da"},
"loveA1":{"name":"ホテルA-1","model":"block","cx":-662.3,"cz":442.3,"w":18.4,"d":14.1,"rot":0.0867,"h":19,"parts":[{"poly":[[-656,435.5],[-655.5,437],[-653.5,437],[-652.5,448.5],[-670.5,450],[-672,436.5],[-659.5,435]],
"h":19,"src":"PLATEAU"}],
"label":"ホテルA-1","label_zh":"A-1飯店","label_en":"Hotel A-1","color":"#8a7364"},
"loveEs":{"name":"HOTEL es'","model":"block","cx":770.4,"cz":437.5,"w":18.4,"d":17.6,"rot":0.1877,"h":8.3,"parts":[{"poly":[[777.6,427.2],[781.1,444.4],[763,447.7],[759.7,430.6]],
"h":8.3,"src":"OSM city2"}],
"label":"HOTEL es'","label_zh":"HOTEL es'","label_en":"HOTEL es'","color":"#b8c4cc"},
"loveWatergate":{"name":"ウォーターゲート札幌","model":"block","cx":-332.2,"cz":685.9,"w":33.8,"d":40.5,"rot":0.1992,"h":36.1,"parts":[{"poly":[[-320,666],[-315,695.5],[-329,698],[-330,690.5],[-336,691.5],[-337,687],[-348.5,689],[-350,680.5],[-348,680.5],[-349.5,671.5]],
"h":36.1,"src":"PLATEAU"},{"poly":[[-347.8,686.4],[-349.3,686.7],[-351.1,677.8],[-349.7,677.5],[-351.4,669.1],[-319.7,662.7],[-315.7,682.7],[-320.9,683.7],[-321.3,681.5],[-347.8,686.9]],
"h":19.3,"src":"OSM city2"},{"poly":[[-341.4,691.2],[-333.1,689.8],[-329,692.5],[-326.2,705.3],[-336.1,707.1],[-339.8,704.5],[-341.3,695.5],[-340.8,695.2]],
"h":8.7,"src":"OSM city2"}],
"label":"ウォーターゲート札幌","label_zh":"Watergate札幌","label_en":"Watergate Sapporo","color":"#4a4a4e"},
"loveSjuprim":{"name":"Blue Hotel Sju(:)pri:m","model":"block","cx":322.5,"cz":690.4,"w":21.3,"d":23.9,"rot":0.1722,"h":36.4,"parts":[{"poly":[[331,678],[334,694.5],[327.5,695.5],[328.5,701.5],[314,704],[310,681],[330,677]],
"h":36.4,"src":"PLATEAU"}],
"label":"Blue Hotel Sju(:)pri:m","label_zh":"Blue Hotel Sju(:)pri:m","label_en":"Blue Hotel Sju(:)pri:m","color":"#c9b299"},
"loveAffetto":{"name":"C-HOTEL affetto","model":"block","cx":-30.8,"cz":834.5,"w":31.5,"d":38.9,"rot":0.1471,"h":36,"parts":[{"poly":[[-35.5,816],[-35.5,818],[-24,816],[-24,818],[-18.5,817],[-13,847.5],[-23,849],[-22.5,853],[-26.5,853.5],[-27.5,850.5],[-44,853],[-46,839.5],[-39.5,838.5],[-39.5,837.5],[-37.5,836.5],[-37.5,833],[-36.5,833],[-38.5,816]],
"h":36,"src":"PLATEAU"}],
"label":"C-HOTEL affetto","label_zh":"C-HOTEL affetto","label_en":"C-HOTEL affetto","color":"#e8e6e1"},
"loveZ":{"name":"ラヴホテルZ","model":"block","cx":102.5,"cz":929,"w":15.1,"d":22.3,"rot":0.1326,"h":22.9,"parts":[{"poly":[[108,917],[111.5,939],[96.5,941],[96.5,923],[98,923],[97.5,918.5]],
"h":22.9,"src":"PLATEAU"}],
"label":"ラヴホテルZ","label_zh":"Love Hotel Z","label_en":"Love Hotel Z","color":"#cbb8ac"},
"loveLaMer":{"name":"ラ・メール","model":"block","cx":174.7,"cz":911.3,"w":40.7,"d":16.5,"rot":0.1559,"h":39.5,"parts":[{"poly":[[193.5,900],[193,903],[192,903],[190,915],[169.5,916],[169.5,920.5],[155.5,920.5],[154.5,913.5],[159.5,913],[158.5,905.5]],
"h":39.5,"src":"PLATEAU"}],
"label":"ラ・メール","label_zh":"La Mer","label_en":"La Mer","color":"#3a4a55"},
"loveLaMerJunior":{"name":"ラ・メールジュニア","model":"block","cx":87.8,"cz":872.3,"w":23.8,"d":11.6,"rot":0.1722,"h":22.9,"parts":[{"poly":[[98.5,864.5],[100,876],[77,880],[75.5,869.5]],
"h":22.9,"src":"PLATEAU"}],
"label":"ラ・メールジュニア","label_zh":"La Mer Junior","label_en":"La Mer Junior","color":"#edeef0"},
"loveRimaLuxe":{"name":"Rima Style LUXE","model":"block","cx":121.5,"cz":990.5,"w":21,"d":30,"rot":0,"h":24.7,"parts":[{"poly":[[132,975.5],[132,985.5],[126,985.5],[126,1005.5],[111,1005.5],[111,977.5],[116.5,977.5],[116.5,975.5]],
"h":24.7,"src":"PLATEAU"}],
"label":"Rima Style LUXE","label_zh":"Rima Style LUXE","label_en":"Rima Style LUXE","color":"#e8e6df"},
"loveSusukino1":{"name":"ススキノラヴホテル1","model":"block","cx":104.1,"cz":889.4,"w":11.4,"d":23.8,"rot":0.1932,"h":32.3,"parts":[{"poly":[[107.5,877],[112,900],[103.5,900],[103.5,897.5],[100,898],[103,877.5]],
"h":32.3,"src":"PLATEAU"}],
"label":"ススキノラヴホテル1","label_zh":"薄野Love Hotel 1","label_en":"Susukino Love Hotel 1","color":"#101114"},
"loveSusukino2":{"name":"ススキノラヴホテル2","model":"block","cx":88.5,"cz":901.2,"w":18.1,"d":13,"rot":0.0768,"h":23.9,"parts":[{"poly":[[97,894],[98,907],[80,908],[79,895.5]],
"h":23.9,"src":"PLATEAU"}],
"label":"ススキノラヴホテル2","label_zh":"薄野Love Hotel 2","label_en":"Susukino Love Hotel 2","color":"#8fa3b0"},
"loveLuminar":{"name":"ルミナール","model":"block","cx":88.2,"cz":921.5,"w":15.2,"d":8.7,"rot":0.1651,"h":22.5,"parts":[{"poly":[[95,916],[94,925],[81.5,927],[80,918.5]],
"h":22.5,"src":"PLATEAU"}],
"label":"ルミナール","label_zh":"Luminar","label_en":"Luminar","color":"#d97bb8"},
"loveRimaStyle":{"name":"RIMA STYLE","model":"block","cx":64.1,"cz":945.5,"w":21.1,"d":21.8,"rot":0.1698,"h":23.2,"parts":[{"poly":[[72.5,933],[74.5,944.5],[72,944.5],[72,946.5],[75,946.5],[76,954.5],[58.5,957],[57,947.5],[54.5,948],[54.5,946],[53.5,946],[52.5,939],[55,939],[55,936]],
"h":23.2,"src":"PLATEAU"}],
"label":"RIMA STYLE","label_zh":"RIMA STYLE","label_en":"RIMA STYLE","color":"#8a4a56"},
"loveLets":{"name":"HOTEL LET'S SUSUKINO","model":"block","cx":52.1,"cz":864.9,"w":17.7,"d":8,"rot":0.1371,"h":29.1,"parts":[{"poly":[[60.5,860.5],[60,865],[58.5,868],[44,870],[43,863.5],[51,861]],
"h":29.1,"src":"PLATEAU"}],
"label":"HOTEL LET'S SUSUKINO","label_zh":"HOTEL LET'S SUSUKINO","label_en":"HOTEL LET'S SUSUKINO","color":"#9b9b97"},
"loveCrx":{"name":"CRX","model":"block","cx":-5.1,"cz":962.8,"w":11.7,"d":17.3,"rot":0.1489,"h":37.2,"parts":[{"poly":[[-8,954.5],[-8,956],[-0.5,955],[2,970.5],[-6,971.5],[-6,969.5],[-10,969.5],[-11.5,959.5],[-10,959.5],[-10.5,955]],
"h":37.2,"src":"PLATEAU"}],
"label":"CRX","label_zh":"CRX","label_en":"CRX","color":"#c8a06b"},
"loveLL":{"name":"L&L","model":"block","cx":29.5,"cz":991.5,"w":17.4,"d":25.5,"rot":0.1651,"h":25.4,"parts":[{"poly":[[36,977.5],[38.5,992.5],[35,993],[36.5,1001],[31.5,1002],[31.5,1004],[23,1005.5],[19,980.5]],
"h":25.4,"src":"PLATEAU"}],
"label":"L&L","label_zh":"L&L","label_en":"L&L","color":"#f2f2ef"},
"rokkatei":{"name":"六花亭 札幌本店","model":"hand","cx":-441.6,"cz":-773.9,"w":18.9,"d":28.5,"rot":0.1587,"h":48.8,"parts":[{"poly":[[-434.5,-789.5],[-430.5,-764.5],[-436,-763.5],[-435.5,-760.5],[-448,-758.5],[-448,-760.5],[-449,-760.5],[-452.5,-786.5]],
"h":48.8,"src":"PLATEAU"}],
"label":"六花亭 札幌本店","label_zh":"六花亭札幌本店","label_en":"Rokkatei Sapporo Main Store"},
"ramenYokocho":{"name":"元祖さっぽろラーメン横丁","model":"block","cx":178.5,"cz":470,"w":15.2,"d":41.2,"rot":0.1711,"h":36.2,"parts":[{"poly":[[182.5,448.5],[189.5,489],[174.5,491.5],[167.5,451]],
"h":36.2,"src":"PLATEAU"}],
"label":"元祖さっぽろラーメン横丁","label_zh":"元祖札幌拉麵橫丁","label_en":"Ganso Sapporo Ramen Yokocho","color":"#9a948a"},
"linkTower":{"name":"アーバンネット札幌リンクタワー","model":"hand","cx":-242.9,"cz":-365.6,"w":76.3,"d":99.8,"rot":0.1912,"h":110.9,"parts":[{"poly":[[-215.9,-320],[-234.6,-316.6],[-246.8,-376.2],[-282.4,-369.6],[-289.8,-407.3],[-214.8,-421.3],[-205.1,-371.2],[-224.4,-367.3]],
"h":110.9,"src":"OSM city2"}],
"label":"アーバンネット札幌リンクタワー","label_zh":"Urban Net札幌Link Tower","label_en":"Urban Net Sapporo Link Tower"},
"meijiYasuda":{"name":"明治安田生命札幌大通ビル","model":"hand","cx":56.3,"cz":-115,"w":38.5,"d":17.3,"rot":0.1845,"h":60,"parts":[{"poly":[[73.5,-127],[75.5,-112],[76.5,-112],[76.5,-110],[39,-103],[37.5,-112.5],[42.5,-113],[41.5,-121]],
"h":60,"src":"PLATEAU"}],
"label":"明治安田生命ビル","label_zh":"明治安田生命大樓","label_en":"Meiji Yasuda Life Building"},
"parco":{"name":"札幌PARCO","model":"hand","cx":93.5,"cz":27.6,"w":60.9,"d":46.4,"rot":0.192,"h":36,"parts":[{"poly":[[119,-1],[126.5,38],[127,44.5],[79,53],[79,54],[68,56],[62.5,15],[63.5,15],[62.5,14.5],[65,9.5]],
"h":42.5,"src":"PLATEAU"}]},
"mitsukoshi":{"name":"札幌三越","model":"hand","cx":82.7,"cz":-43.9,"w":64.5,"d":45.9,"rot":0.1788,"h":42,"parts":[{"poly":[[110.3,-72.2],[118.4,-27],[60.3,-16.5],[54,-21.1],[47.1,-60.2]],
"h":32,"src":"OSM city2"}]},
"maruiImai":{"name":"丸井今井札幌本店","model":"hand","cx":245.1,"cz":-74,"w":64.3,"d":43.9,"rot":0.1751,"h":44,"parts":[{"poly":[[272.9,-101.2],[280.6,-58],[232.4,-49.5],[228.7,-70.5],[213.6,-67.9],[209.6,-90]],
"h":28.8,"src":"OSM city2"}]},
"pivotCross":{"name":"PIVOT CROSS","model":"hand","cx":196.6,"cz":7.5,"w":26.9,"d":44.8,"rot":0.1872,"h":32,"parts":[{"poly":[[214,27],[187.6,32],[181.1,-4],[185.4,-4.8],[183.9,-12.9],[205.6,-17]],
"h":25.6,"src":"OSM city2"}],
"label":"PIVOT CROSS","label_zh":"PIVOT CROSS","label_en":"PIVOT CROSS"},
"drugSatudoraUGStellar":{"name":"サツドラ札幌ステラプレイス店","model":"hand","cx":81,"cz":-1025.7,"w":17.4,"d":56.4,"rot":0.1783,"h":44.1,"parts":[{"poly":[[84.5,-1055],[94.5,-999.5],[92.5,-999.5],[92.5,-1000.5],[77.5,-996.5],[67.5,-1051.5]],
"h":44.1,"src":"PLATEAU"}],
"label":"サツドラ札幌ステラプレイス店","color":"#174ea6","cover_min":0},
"drugSatudoraUGFactory":{"name":"サツドラファクトリー店","model":"hand","cx":834.3,"cz":-542,"w":67.6,"d":58.4,"rot":0.1872,"h":32.9,"parts":[{"poly":[[862,-577],[870,-534],[854,-531],[855.5,-523],[847.5,-521.5],[848.5,-515],[806.5,-507],[796,-564.5]],
"h":32.9,"src":"PLATEAU"}],
"label":"サツドラファクトリー店","color":"#174ea6","cover_min":0},
"drugSatudoraUGMoyuk":{"name":"サツドラmoyuk SAPPORO","model":"hand","cx":123.6,"cz":151.5,"w":73.1,"d":46.7,"rot":0.178,"h":117.1,"parts":[{"poly":[[155.4,122.1],[163.7,168],[93.1,180.7],[91.2,178.1],[84.5,136.8],[85.2,134.7]],
"h":117.1,"src":"OSM city2"}],
"label":"サツドラmoyuk SAPPORO","color":"#174ea6","cover_min":0},
"drugSatudoraTanukiDaio":{"name":"サツドラ狸小路大王ビル店","model":"hand","cx":-75.3,"cz":201.8,"w":21.8,"d":24.3,"rot":0.1614,"h":45.9,"parts":[{"poly":[[-66.5,188],[-63,212],[-84,215.5],[-88,191.5]],
"h":45.9,"src":"PLATEAU"}],
"label":"サツドラ狸小路大王ビル店","color":"#174ea6","cover_min":0},
"drugSatudoraTanuki5":{"name":"サツドラ狸小路5丁目店","model":"hand","cx":-100.7,"cz":255.2,"w":19.3,"d":49.2,"rot":0.1618,"h":39.8,"parts":[{"poly":[[-95,230],[-91,254.5],[-94.5,255],[-91,278.5],[-104,280.5],[-105,274],[-102.5,273.5],[-103.5,265],[-106,265],[-105.5,262.5],[-104.5,262.5],[-105,257],[-110,257.5],[-112,245.5],[-111,245.5],[-113,232.5],[-96,229.5]],
"h":39.8,"src":"PLATEAU"}],
"label":"サツドラ狸小路5丁目店","color":"#1b2a6b","cover_min":0},
"drugSatudoraSusukino":{"name":"サツドラすすきの店","model":"hand","cx":154.3,"cz":403.8,"w":20.3,"d":26.6,"rot":0.1732,"h":37,"parts":[{"poly":[[162,389],[166,412],[164,412],[164,415.5],[159,416.5],[158.5,411],[156.5,411],[157.5,416],[146.5,417.5],[142,392.5]],
"h":37,"src":"PLATEAU"}],
"label":"サツドラすすきの店","color":"#174ea6","cover_min":0},
"drugSatudoraMinami11":{"name":"サツドラ南11条店","model":"hand","cx":-634.8,"cz":1560.5,"w":42.2,"d":37.1,"rot":0.095,"h":12,"parts":[{"poly":[[-654,1581],[-657,1544],[-616,1541],[-612,1577]],
"h":12,"src":"OSM fill"}],
"label":"サツドラ南11条店","color":"#f2f2f2","cover_min":0},
"drugTsuruhaKita6":{"name":"ツルハドラッグ北6条店","model":"hand","cx":563.6,"cz":-1155.1,"w":27,"d":50.1,"rot":0.1776,"h":14.6,"parts":[{"poly":[[564.5,-1180],[564.5,-1177.5],[573,-1179],[580,-1140],[573,-1139],[574,-1131.5],[567.5,-1130.5],[566,-1137.5],[561.5,-1137],[561.5,-1135.5],[554,-1134],[546.5,-1174],[560.5,-1177],[560.5,-1180]],
"h":14.6,"src":"PLATEAU"}],
"label":"ツルハドラッグ北6条店","color":"#d22630","cover_min":0},
"drugTsuruhaTanuki5":{"name":"ツルハドラッグ狸小路5丁目店","model":"hand","cx":-137.5,"cz":212,"w":7.9,"d":23.3,"rot":0.168,"h":9.1,"parts":[{"poly":[[-135.6,199.8],[-131.7,222.8],[-139.3,224.1],[-141.8,210.5],[-138.9,209.9],[-140.6,200.7]],
"h":9.1,"src":"OSM city2"}],
"label":"ツルハドラッグ狸小路5丁目店","color":"#d22630","cover_min":0},
"drugTsuruhaMinami6":{"name":"ツルハドラッグ南6条店","model":"hand","cx":-619.2,"cz":718.3,"w":30.5,"d":22.5,"rot":0.1052,"h":11.4,"parts":[{"poly":[[-635.5,708.7],[-605.2,705.5],[-602.9,727.9],[-633,731.1]],
"h":11.4,"src":"OSM city2"}],
"label":"ツルハドラッグ南6条店","color":"#d22630","cover_min":0},
"drugTsuruhaMinami8":{"name":"ツルハドラッグ南8条店","model":"hand","cx":-240.6,"cz":1110,"w":27.8,"d":46.2,"rot":0.0739,"h":12,"parts":[{"poly":[[-253,1130],[-256,1088],[-229,1086],[-225,1132],[-241,1133],[-241,1129]],
"h":12,"src":"OSM fill"}],
"label":"ツルハドラッグ南8条店","color":"#d22630","cover_min":0},
"drugMatsukiyoNan1":{"name":"マツモトキヨシ札幌南1条店","model":"hand","cx":143.9,"cz":-39.6,"w":16.3,"d":16.4,"rot":0.19,"h":39.6,"parts":[{"poly":[[150.5,-48.5],[150.5,-32.5],[137.5,-30],[134.5,-45.5],[144.5,-48]],
"h":39.6,"src":"PLATEAU"}],
"label":"マツモトキヨシ札幌南1条店","color":"#ffd400","cover_min":0},
"drugMatsukiyoTanuki":{"name":"マツモトキヨシ札幌狸小路店","model":"hand","cx":172.3,"cz":156,"w":17.1,"d":23.9,"rot":0.1587,"h":13.2,"parts":[{"poly":[[179,144],[182.5,166.5],[172,168],[170,157.5],[164,158.5],[162,146],[178,143]],
"h":13.2,"src":"PLATEAU"}],
"label":"マツモトキヨシ札幌狸小路店","color":"#ffd400","cover_min":0},
"drugMatsukiyoTanukiPart2":{"name":"マツモトキヨシ札幌狸小路Part2店","model":"hand","cx":148,"cz":195.2,"w":9.6,"d":22.4,"rot":0.1578,"h":14.4,"parts":[{"poly":[[151,184],[154.5,205.5],[145,207],[141.5,185],[150,183.5]],
"h":14.4,"src":"PLATEAU"}],
"label":"マツモトキヨシ札幌狸小路Part2店","color":"#174ea6","cover_min":0},
"drugMatsukiyoSusukino":{"name":"マツモトキヨシ札幌すすきの店","model":"hand","cx":123.8,"cz":332,"w":10.1,"d":24.7,"rot":0.1489,"h":45.7,"parts":[{"poly":[[127,319],[130,343.5],[120,340],[117,320.5]],
"h":45.7,"src":"PLATEAU"}],
"label":"マツモトキヨシ札幌すすきの店","color":"#ffd400","cover_min":0},
"drugKokuminTanuki5":{"name":"コクミンドラッグ狸小路5丁目店","model":"hand","cx":-146.5,"cz":214.7,"w":15.8,"d":24.5,"rot":0.1489,"h":13.2,"parts":[{"poly":[[-144.5,202],[-143.5,204.5],[-140.5,204.5],[-140,212],[-142,212],[-141,215],[-138.5,215],[-137,225],[-152.5,228],[-154.5,210.5],[-152,210.5],[-153,203.5]],
"h":13.2,"src":"PLATEAU"}],
"label":"コクミンドラッグ狸小路5丁目店","color":"#ffffff","cover_min":0},
"drugKokuminTanuki":{"name":"コクミンドラッグ狸小路店","model":"hand","cx":134,"cz":199,"w":18.2,"d":24.4,"rot":0.1651,"h":21.5,"parts":[{"poly":[[140.5,185.5],[145,209.5],[127,212.5],[123,188.5]],
"h":21.5,"src":"PLATEAU"}],
"label":"コクミンドラッグ狸小路店","color":"#ffffff","cover_min":0},
"nissei":{"name":"日本生命札幌ビル","model":"hand","cx":-152.8,"cz":-655.4,"w":97.2,"d":94.5,"rot":0.1837,"h":100.6,"parts":[{"poly":[[-161,-701.5],[-161,-698.5],[-159,-698.5],[-156,-686.5],[-155,-677.5],[-110.5,-685],[-109.5,-680.5],[-108,-680.5],[-106,-666],[-107,-666],[-106,-660],[-104.5,-659.5],[-98,-617.5],[-189.5,-600.5],[-195,-630],[-197.5,-630],[-206,-677.5],[-203.5,-678.5],[-205.5,-690.5],[-168,-697],[-168.5,-700.5]],
"h":100.6,"src":"PLATEAU"}]}};
// ==== END LANDMARKS BUILT ====
function LM(id){var f=LM_BUILT[id];if(!f)throw new Error('landmark "'+id+'" is not in tools/landmarks.json (run node tools/build_landmarks.js)');return f;}
// point on a built landmark: lx east-west, lz north-south of its centre,
// turned with the building
function lmP(f,lx,lz){var c=Math.cos(f.rot),s=Math.sin(f.rot);return[f.cx+c*lx+s*lz,f.cz-s*lx+c*lz];}
// ==== Attach helpers (2026-12-13, Claude) ====
// Put things ON a building without typing world x/z or angles: the piece
// takes the building's centre and turn, so it cannot be turned or shifted
// against it (the cause of the roof snow / sign drifts found by
// tools/check_attach.js). Nothing calls these yet; new code should.
//   var b=BLD('parco');            // registry building (tools/landmarks.json)
//   var b=BLD({cx:..,cz:..,w:..,d:..,h:..}); // a box drawn with faceBox/texBox/lmBox
//   bAt(b,lx,lz) -> [x,z]   lx along the width (east +), lz along the depth (south +)
//   wallSign(b,'S',along,y,w,h,tex)    picture on a wall ('S','N','E','W'), 0.15 m out
//   wallText(b,'S',along,y,w,h,text,bg,fg)   text board on a wall
//   roofPlate(b,tex,inset)            flat plate the size of the roof (snow, deck)
//   roofBox(b,lx,lz,w,h,d,color)      box standing on the roof
//   roofSign(b,lx,lz,w,h,text,bg,fg,face)  board on a pole on the roof, facing 'S' etc
//   bTop(b) -> {x,y,z}                centre of the roof (pins, labels)
// along: for 'S'/'N' it is lx, for 'E'/'W' it is lz.
var GRID_ROT=0.184; // the street grid: faceBox, texBox, lmBox and lmBoxMesh all turn by this
var FACE_RY={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2};
function BLD(src){
 var f=typeof src==='string'?LM(src):src;
 // hand models are drawn with faceBox/texBox/lmBox (GRID_ROT); registry
 // "block" models are drawn from their outline at the outline's own turn
 var rot=(typeof src==='string'&&f.model!=='hand')?f.rot:(src.rot!==undefined&&typeof src!=='string'?src.rot:GRID_ROT);
 return{cx:f.cx,cz:f.cz,w:f.w,d:f.d,h:f.h,rot:rot,y0:(typeof src!=='string'&&src.y0)||0};}
function bAt(b,lx,lz){var c=Math.cos(b.rot),s=Math.sin(b.rot);return[b.cx+c*lx+s*lz,b.cz-s*lx+c*lz];}
function bFace(b,face,along,out){
 var o=out===undefined?0.15:out,lx,lz;
 if(face==='S'){lx=along;lz=b.d/2+o;}else if(face==='N'){lx=along;lz=-b.d/2-o;}
 else if(face==='E'){lx=b.w/2+o;lz=along;}else if(face==='W'){lx=-b.w/2-o;lz=along;}
 else throw new Error('face must be S, N, E or W: '+face);
 var p=bAt(b,lx,lz);return{x:p[0],z:p[1],ry:b.rot+FACE_RY[face]};}
function bTop(b){return{x:b.cx,y:b.y0+b.h,z:b.cz};}
function wallSign(b,face,along,y,w,h,tex){var p=bFace(b,face,along);return texPlane(tex,w,h,p.x,y,p.z,p.ry);}
function wallText(b,face,along,y,w,h,text,bg,fg){var p=bFace(b,face,along);return signPlane(text,w,h,p.x,y,p.z,p.ry,bg,fg);}
function roofPlate(b,tex,inset){
 var i=inset===undefined?0.5:inset;
 var m=new THREE.Mesh(new THREE.PlaneGeometry(b.w-2*i,b.d-2*i),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.98,depthWrite:true}));
 m.rotation.set(-Math.PI/2,0,b.rot); // flat, turned like the building
 m.position.set(b.cx,b.y0+b.h+0.15,b.cz);m.renderOrder=7;scene.add(m);return m;}
function roofBox(b,lx,lz,w,h,d,color){
 var p=bAt(b,lx,lz);
 batchAdd('box',bMat(color,0.94,true),7,null,p[0],b.y0+b.h+h/2,p[1],w,h,d,0,b.rot,0);}
function roofSign(b,lx,lz,w,h,text,bg,fg,face){
 var p=bAt(b,lx,lz),y=b.y0+b.h;
 roofBox(b,lx,lz,0.5,1.2,0.5,0x3a3f45);
 return signPlane(text,w,h,p[0],y+1.2+h/2,p[1],b.rot+FACE_RY[face||'S'],bg,fg);}
// Love-hotel facades (2026-12-11): the registry block alone was a plain
// box, so each hotel gets facade planes on its four faces drawn from its
// official exterior photo (wall colour, window pattern, bands, sign
// colours, lit entrance). Position/shape/height stay the registry's.
// win: 'grid' small windows, 'glass' glass curtain, 'slit' vertical
// slits, 'few' almost no windows. band: lower-floor colour, bandH its
// share of the height. stripe: vertical accent colour. sign: roof sign
// [bg,fg,text]. Hotels whose official exterior photo could not be
// confirmed (A-1, affetto, Luminar, RIMA STYLE, CRX, L&L) keep a neutral
// wall but still get windows/entrance/sign; LUXE and Susukino 2 use the
// supplementary photo noted in the work memo (official unconfirmed).
var LOVE_FACADE={
 lovePharaoh:{wall:'#e8e4da',win:'few',winC:'#3a3f4a',band:'#d8cbb2',bandH:0.22,tex:'stripedBand',signYF:0.30,signW:11,sign:['#14181f','#e8c96a',"Pharaoh's Hotel"]},
 loveA1:{wall:'#8a7364',win:'grid',winC:'#3e342c',sign:['#ffffff','#d22630','ホテル A-1']},
 loveEs:{wall:'#8fa8b8',win:'slit',winC:'#46525f',band:'#5a4a72',bandH:0.18,stripe:'#2e6fd8',signYF:0.24,sign:['#2e3440','#ff5040',"e' HOTEL"]},
 loveWatergate:{wall:'#c9ccd0',win:'grid',winC:'#5a646e',band:'#2b2622',bandH:0.35,tex:'louver',signYF:0.30,sign:['#23201d','#ffffff','HOTEL WATER GATE']},
 loveSjuprim:{wall:'#c9b299',win:'band',winC:'#2e3a44',band:'#2a2624',bandH:0.20,vert:1,signYF:0.48,sign:['#c9b299','#1e5fd8','Blue Hotel']},
 loveAffetto:{wall:'#e8e6e1',win:'few',winC:'#46545e',band:'#8a8d90',bandH:0.16,stripe:'#4a5568',signYF:0.62,sign:['#e8e6e1','#3fae8a','a affetto']},
 loveZ:{wall:'#cbb8ac',win:'few',winC:'#6a554c',band:'#3a3436',bandH:0.16,signYF:0.15,signW:4.5,sign:['#f2ecec','#d81b7a','Z']},
 loveLaMer:{wall:'#3a4a55',win:'glass',winC:'#5a7484',band:'#c9b299',bandH:0.22,stripe:'#3a8a96',lowSign:['#ffffff','#23252a','Hotel LaMer'],lowSignY:4,sign:['#ffffff','#c0272d','Hotel LaMer']},
 loveLaMerJunior:{wall:'#edeef0',win:'slit',winC:'#46525f',band:'#1c1e22',bandH:0.16,signYF:0.55,sign:['#19b8c4','#d22630','LaMerJr']},
 loveRimaLuxe:{wall:'#e8e6df',win:'grid',winC:'#33383e',band:'#1c1e22',bandH:0.30,stripe:'#8e5a6b',sign:['#8e5a6b','#ffffff','LUXE']},
 loveSusukino1:{wall:'#101114',win:'few',winC:'#101114',band:'#101114',bandH:0.55,tex:'louverV',signY:5.4,lowSign:['#ffffff','#14161a','LOVE HOTEL ONE ENTRANCE'],lowSignY:2.6,sign:['#101114','#ff6a2e','LOVE HOTEL ONE']},
 loveSusukino2:{wall:'#8fa3b0',win:'few',winC:'#40464e',band:'#d81f26',bandH:0.16,tex:'piloti',sign:['#8fa3b0','#d81f26','LOVE ♡2']},
 loveLuminar:{wall:'#d97bb8',win:'grid',winC:'#5a2a44',band:'#2a2026',bandH:0.14,tex:'waveV',vert:1,signYF:0.5,sign:['#ffffff','#23252a','プチホテルルミナール']},
 loveRimaStyle:{wall:'#8a4a56',win:'few',winC:'#23252a',band:'#23252a',bandH:0.35,tex:'dots',sign:['#a02030','#ffffff','HOTEL Rima style']},
 loveLets:{wall:'#9b9b97',win:'few',winC:'#2e3438',band:'#3a7bd5',bandH:0.08,signYF:0.55,sign:['#9b9b97','#f2c400',"HOTEL LET'S"]},
 loveCrx:{wall:'#c8a06b',win:'slit',winC:'#3a2e22',band:'#b08a54',bandH:0.18,tex:'brick',signYF:0.15,sign:['#b08a54','#ffffff','Hotel Crx']},
 loveLL:{wall:'#f2f2ef',win:'few',winC:'#2e4a5e',band:'#2e7fc2',bandH:0.10,stripe:'#2e7fc2',sign:['#ffffff','#c0272d','HOTEL LL']}
};
function loveFacadeTex(st,fw,fh,front){
 return canvasTex(512,512,function(g){
  g.fillStyle=st.wall;g.fillRect(0,0,512,512);
  if(st.band){g.fillStyle=st.band;
   g.fillRect(0,512*(1-(st.bandH||0.25)),512,512*(st.bandH||0.25));}
  if(st.stripe){g.fillStyle=st.stripe;g.fillRect(512*0.86,0,512*0.09,512);}
  var floors=Math.max(2,Math.round(fh/3.1)),cols=Math.max(2,Math.round(fw/3.4));
  var top=26,bottom=front?512*0.80:512*0.94;
  for(var r=0;r<floors;r++)for(var c=0;c<cols;c++){
   var x=18+c*(512-36)/cols,y=top+r*(bottom-top)/floors;
   var cw=(512-36)/cols,ch=(bottom-top)/floors;
   var lit=((r*31+c*17)%100)<22;
   g.fillStyle=lit?'rgba(255,205,130,0.96)':st.winC;
   if(st.win==='band')g.fillRect(x+1,y+ch*0.28,cw-2,ch*0.44);
   else if(st.win==='glass')g.fillRect(x+2,y+2,cw-4,ch-4);
   else if(st.win==='slit')g.fillRect(x+cw*0.38,y+ch*0.12,cw*0.24,ch*0.76);
   else if(st.win==='few'){if((r+c)%3===0)g.fillRect(x+cw*0.28,y+ch*0.24,cw*0.44,ch*0.5);}
   else g.fillRect(x+cw*0.2,y+ch*0.2,cw*0.6,ch*0.58);}
  // surface patterns from the exterior photos
  if(st.tex==='stripedBand'||st.tex==='louverV'||st.tex==='piloti'){
   var by=512*(1-(st.bandH||0.25));
   if(st.tex==='piloti'){g.fillStyle='#14161a';g.fillRect(0,by,512,512-by);
    g.fillStyle=st.band;for(var px=0;px<512;px+=86)g.fillRect(px,by,20,512-by);}
   else for(var sx=0;sx<512;sx+=24){
    g.fillStyle=st.tex==='stripedBand'?((sx/24)%2?'#1c1e22':'#e8e6e1'):'rgba(0,0,0,0.45)';
    g.fillRect(sx,by,st.tex==='stripedBand'?24:7,512-by);}}
  if(st.tex==='louver'){var ly=512*(1-(st.bandH||0.25));
   g.fillStyle='rgba(0,0,0,0.5)';
   for(var yy=ly;yy<512;yy+=14)g.fillRect(0,yy,512,5);}
  if(st.tex==='waveV'){for(var vx=0;vx<512;vx+=18){
   g.fillStyle=(vx/18)%2?'rgba(255,255,255,0.13)':'rgba(0,0,0,0.13)';
   g.fillRect(vx,0,9,512);}}
  if(st.tex==='brick'){g.strokeStyle='rgba(90,64,40,0.45)';g.lineWidth=2;
   for(var byy=0;byy<512;byy+=22){g.beginPath();g.moveTo(0,byy);g.lineTo(512,byy);g.stroke();}
   for(var bxx=0;bxx<512;bxx+=64){g.beginPath();g.moveTo(bxx+(Math.floor(byy/22)%2)*32,0);g.lineTo(bxx,512);g.stroke();}}
  if(st.tex==='dots'){g.fillStyle='#1c1a1e';g.fillRect(0,150,512,150);
   g.fillStyle='rgba(255,255,255,0.75)';
   for(var dy=166;dy<292;dy+=26)for(var dx=14;dx<512;dx+=30){
    g.beginPath();g.arc(dx,dy,4,0,Math.PI*2);g.fill();}
   g.fillStyle='rgba(0,0,0,0.35)';
   for(var wy2=320;wy2<400;wy2+=16)g.fillRect(0,wy2,512,7);}
  g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(0,0,512,14);
  if(front){ // lit entrance with the hotel name over it
   g.fillStyle='#241a1e';g.fillRect(512*0.22,512*0.80,512*0.56,512*0.20);
   g.fillStyle='rgba(255,216,150,0.97)';
   g.fillRect(512*0.27,512*0.845,512*0.46,512*0.155);
   g.fillStyle='rgba(36,26,30,0.9)';g.fillRect(512*0.49,512*0.845,10,512*0.155);
   g.fillStyle=st.sign[0];g.fillRect(512*0.22,512*0.80,512*0.56,512*0.04);
   g.fillStyle=st.sign[1];g.textAlign='center';g.textBaseline='middle';
   var fs=30;g.font='700 '+fs+'px sans-serif';
   while(g.measureText(st.sign[2]).width>512*0.52&&fs>12){fs-=2;g.font='700 '+fs+'px sans-serif';}
   g.fillText(st.sign[2],256,512*0.82);}
 });}
// Long edges of a registry outline (world coords): midpoint, length,
// plane rotation along the edge, outward normal. Facades/signs on
// non-rectangular buildings follow these instead of the bbox.
function outlineEdges(f,minLen){
 var out=[];
 (f.parts||[]).forEach(function(pt){
  var poly=pt.poly,cx=0,cz=0;
  poly.forEach(function(q){cx+=q[0];cz+=q[1];});
  cx/=poly.length;cz/=poly.length;
  for(var i=0;i<poly.length;i++){
   var a=poly[i],b=poly[(i+1)%poly.length];
   var dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   if(len<(minLen||8))continue;
   var mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   var nx=dz/len,nz=-dx/len;
   if((mx-cx)*nx+(mz-cz)*nz<0){nx=-nx;nz=-nz;}
   out.push({mx:mx,mz:mz,len:len,ry:Math.atan2(nx,nz),nx:nx,nz:nz,h:pt.h||f.h});}}); // ry: plane normal (sin,cos) must point outward, else facade is back-facing and invisible (La Mer plain navy, 2026-12-16)
 return out;}
function loveFacade(id,f){
 var st=LOVE_FACADE[id];if(!st)return;
 var edges=outlineEdges(f,5);
 if(!edges.length)edges=[{mx:f.cx,mz:f.cz+f.d/2,len:f.w,ry:-f.rot,nx:0,nz:1,h:f.h}];
 var front=edges.reduce(function(a,e){return e.mz>a.mz?e:a;},edges[0]);
 // loveRimaLuxe sits inside the oriental hotel block; wall planes
 // there would be buried in that box, so it keeps only the roof sign.
 if(id!=='loveRimaLuxe')edges.forEach(function(e){
  texPlane(loveFacadeTex(st,e.len,e.h,e===front),e.len,e.h,
   e.mx+e.nx*0.18,e.h/2,e.mz+e.nz*0.18,e.ry);});
 var sw=st.signW||Math.max(9,Math.min(front.len,32));
 // Photo audit: most of these signs are on the wall, not the roof.
 var sy=st.signY||(st.signYF?f.h*st.signYF:f.h+2.2);
 var so=sy<f.h?(st.signOut===undefined?0.45:st.signOut):-1.2;
 if(st.vert){
  var vTex=canvasTex(128,640,function(g){
   g.fillStyle=st.sign[0];g.fillRect(0,0,128,640);
   g.fillStyle=st.sign[1];g.textAlign='center';g.font='700 52px sans-serif';
   var word=st.sign[2].replace(/ /g,'');
   for(var k=0;k<word.length&&k<11;k++)g.fillText(word[k],64,72+k*56);});
  texPlane(vTex,2.6,13,front.mx+front.nx*so,sy,front.mz+front.nz*so,front.ry);
 }else{
  signPlane(st.sign[2],sw,3.4,front.mx+front.nx*so,sy,front.mz+front.nz*so,
   front.ry,st.sign[0],st.sign[1]);}
 if(st.lowSign)signPlane(st.lowSign[2],Math.min(sw,16),2.2,
  front.mx+front.nx*0.45,st.lowSignY||3,front.mz+front.nz*0.45,
  front.ry,st.lowSign[0],st.lowSign[1]);}
(function builtBlocks(){
 Object.keys(LM_BUILT).forEach(function(id){var f=LM_BUILT[id];if(f.model!=='block')return;
  f.parts.forEach(function(pt){
   var sh=new THREE.Shape();pt.poly.forEach(function(p,i){if(i)sh.lineTo(p[0],-p[1]);else sh.moveTo(p[0],-p[1]);});
   var g=new THREE.ExtrudeGeometry(sh,{depth:pt.h||f.h,bevelEnabled:false});
   var m=new THREE.Mesh(g,[new THREE.MeshLambertMaterial({color:0xdfe5ea,transparent:true,opacity:0.98,depthWrite:true}),
    new THREE.MeshLambertMaterial({color:f.color?parseInt(String(f.color).replace('#',''),16):0xc9ced6,transparent:true,opacity:0.94,depthWrite:true})]); // caps=snowy roof, sides=wall colour
   m.rotation.x=-Math.PI/2;m.renderOrder=7;m.userData.lm=id;scene.add(m);});
  // Love hotels (2026-12-11): the block alone does not say which hotel
  // it is, so each gets a roof sign with its name (both sides). The
  // building itself is the PLATEAU outline from the registry; the
  // name label above it appears when zoomed in.
  if(id.indexOf('love')===0)loveFacade(id,f);
  // Ganso Sapporo Ramen Yokocho (Minami 5 Nishi 3, N-Grande Bldg 1F):
  // the 42 m alley itself is too narrow to draw, so the yellow sign
  // from the photos goes on the south end, over the alley mouth.
  if(id==='ramenYokocho'){
   // the N-Grande building above the alley (PLATEAU, 36 m) had blank
   // grey walls: windows on every wall of 5 m or more, like its neighbours
   outlineEdges(f,5).forEach(function(e){
    // Photo audit: dark grey panels, irregular windows above.
    var panelTex=canvasTex(512,512,function(g){
     g.fillStyle='#5a5e62';g.fillRect(0,0,512,512);
     g.strokeStyle='rgba(0,0,0,0.3)';g.lineWidth=2;
     for(var py=0;py<512;py+=64){g.beginPath();g.moveTo(0,py);g.lineTo(512,py);g.stroke();}
     for(var i=0;i<46;i++){
      var wx=(i*97+40)%460,wy=(i*61+24)%430;
      g.fillStyle=(i%4===0)?'rgba(255,214,150,0.92)':'rgba(34,42,52,0.94)';
      g.fillRect(wx,wy,34+(i%3)*12,26);}});
    texPlane(panelTex,e.len,e.h,e.mx+e.nx*0.18,e.h/2,e.mz+e.nz*0.18,e.ry);});
   // log storefront under the yellow sign, alley mouth in the middle
   var southE=outlineEdges(f,5).reduce(function(a,e){return e.mz>a.mz?e:a;});
   var logTex=canvasTex(512,128,function(g){
    g.fillStyle='#7a5c3e';g.fillRect(0,0,512,128);
    for(var ly=0;ly<128;ly+=16){g.fillStyle=(ly/16)%2?'#8a6a48':'#6a4f34';
     g.fillRect(0,ly,512,13);}
    g.fillStyle='#14100c';g.fillRect(216,18,80,110);
    g.fillStyle='rgba(255,220,165,0.95)';
    g.fillRect(40,34,90,70);g.fillRect(382,34,90,70);});
   texPlane(logTex,Math.min(southE.len*0.9,20),4.4,
    southE.mx+southE.nx*0.35,2.2,southE.mz+southE.nz*0.35,southE.ry);
   var rTex=canvasTex(1024,320,function(g){
    g.fillStyle='#f2c400';g.fillRect(0,0,1024,320);
    g.strokeStyle='#c8102e';g.lineWidth=18;g.strokeRect(9,9,1006,302);
    g.fillStyle='#ffffff';g.fillRect(70,150,884,130);
    g.strokeStyle='#c8102e';g.lineWidth=6;g.strokeRect(70,150,884,130);
    g.textAlign='center';
    g.fillStyle='#0a7a3d';g.font='900 84px sans-serif';
    g.fillText(L3('元祖 さっぽろ','GANSO SAPPORO'),512,112);
    g.fillStyle='#c8102e';g.font='900 118px sans-serif';
    g.fillText(L3('ラーメン横丁','RAMEN YOKOCHO'),512,262);});
   var rp=lmP(f,5,f.d/2+0.75); // clear of the Holiday Inn podium face next door
   texPlane(rTex,22,6.9,rp[0],7.5,rp[1],f.rot);
   texPlane(rTex,22,6.9,rp[0],7.5,rp[1],Math.PI+f.rot);}
 });})();
// Drugstores (2026-12-11): tenants in buildings already drawn, so
// no second building. Each row of tools/landmarks.json (id drug*,
// model "hand", cover_min 0) gives the host building's real
// footprint/centre from PLATEAU/OSM; the name label comes from the
// registry label and a short chain sign sits on the host's south
// face. Shops underground / inside a mall (id drug*UG*) get the
// label only, so the sign does not pretend they are on the street.
(function drugstoreSigns(){
 var chain={drugSatudora:['サツドラ','#ffffff'],drugTsuruha:['ツルハドラッグ','#ffffff'],
  drugMatsukiyo:['マツモトキヨシ','#1a1a1a'],drugKokumin:['コクミン','#ffffff'],
  drugCityDrug:['シティドラッグ','#ffffff']};
 Object.keys(LM_BUILT).forEach(function(id){
  if(id.indexOf('drug')!==0||/^drug\w+UG/.test(id))return;
  var f=LM_BUILT[id],key=Object.keys(chain).filter(function(k){return id.indexOf(k)===0;})[0];
  if(!key)return;
  var fg={drugSatudoraMinami11:'#174ea6',drugMatsukiyoTanukiPart2:'#ffd400'}[id]||chain[key][1];
  // Exterior-photo audit 2026-12-16: Tsuruha Kita6 sign is red/white
  // with the branch name, over the in-building entrance (not black
  // at y=10 on the outer wall).
  var OV={drugTsuruhaKita6:{text:'ツルハドラッグ 北6条店',bg:'#d22630',fg:'#ffffff',y:4},
   drugKokuminTanuki5:{text:'コクミンドラッグ',bg:'#ffffff',fg:'#d22630'},
   drugKokuminTanuki:{text:'コクミンドラッグ',bg:'#ffffff',fg:'#d22630'}}[id];
  // Only the hosts whose bbox south face was off the outline wall
  // (check_attach) get the sign on the street-facing outline edge;
  // the rest already sit right on the bbox face.
  var EDGE={drugSatudoraSusukino:1,drugSatudoraTanuki5:1,drugKokuminTanuki5:1,
   drugTsuruhaKita6:1,drugTsuruhaTanuki5:1,drugTsuruhaMinami8:1,
   drugMatsukiyoTanukiPart2:1};
  var y=OV&&OV.y?OV.y:Math.min(10,Math.max(5,f.h-2));
  if(!EDGE[id]){
   var sp=lmP(f,0,f.d/2+0.3);
   signPlane(OV?OV.text:chain[key][0],Math.max(12,Math.min(f.w*0.8,24)),3.2,sp[0],y,sp[1],
    f.rot,OV?OV.bg:(f.color||'#333a40'),OV?OV.fg:fg);return;}
  var north=(id==='drugSatudoraSusukino'); // Green Bldg 2: sign faces Route 36
  var edges=outlineEdges(f,8).filter(function(e){return north?e.nz<-0.3:e.nz>0.3;});
  if(!edges.length)edges=outlineEdges(f,8);
  if(!edges.length)return;
  var e=edges.reduce(function(a,x){return north?(x.mz<a.mz?x:a):(x.mz>a.mz?x:a);},edges[0]);
  signPlane(OV?OV.text:chain[key][0],Math.max(7,Math.min(e.len*0.4,9)),3.2,
   e.mx+e.nx*0.3,y,e.mz+e.nz*0.3,e.ry,OV?OV.bg:(f.color||'#333a40'),OV?OV.fg:fg);
  if(id==='drugTsuruhaMinami8'){
   // Photo audit: white board (black letters) and yellow
   // prescription board beside/below the red main sign.
   var rx=Math.cos(e.ry),rz=-Math.sin(e.ry);
   var board=function(text,bg,fg){return canvasTex(512,128,function(g){
     g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle=fg;
     g.textAlign='center';g.font='700 52px sans-serif';g.fillText(text,256,82);});};
   var boardBox=function(tex,w,h,x,y,z){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.25),
     new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
    m.position.set(x,y,z);m.rotation.y=e.ry;m.renderOrder=9;scene.add(m);};
   boardBox(board('くすり 化粧品 日用品 酒・食品','#ffffff','#23252a'),7,2.4,
    e.mx-rx*e.len*0.16+e.nx*0.1,4.5,e.mz-rz*e.len*0.16+e.nz*0.1);
   boardBox(board('処方せん受付','#f5c400','#23252a'),6,1.8,
    e.mx+e.nx*0.1,2.6,e.mz+e.nz*0.1);}});})();
// Kaikatsu CLUB signs on the host buildings' south faces
// (label positions in FACILITY_LABELS; tenants, no second building).
[[44,20,193,'快活CLUB 狸小路店'],[303,20,145,'快活CLUB 狸小路2号店'],
].forEach(function(a){signPlane(a[3],20,3.6,a[0],a[1],a[2],0.184,'#26221f','#ffffff');});
wallText(BLD({cx:90,cz:-842,w:96,d:92,h:42}),'S',32,16,20,3.6,'快活CLUB 札幌駅南口店','#26221f','#ffffff');
(function landmarks(){
 // --- Sapporo Station: station shed, elevated platforms + trains to the
 // north, JR Tower (173m) at the east end, Stellar Place / Daimaru podium.
 // South facade: glass curtain wall, entrance canopy, station sign.
 // South facade from photos: white walls, vertical slits above, a
 // row of windows, brown panels below, and the big blue clock panel.
 function staTexFn(clock){
  return canvasTex(2048,256,function(g){
   g.fillStyle='#e9e6dd';g.fillRect(0,0,2048,256);
   for(var i=0;i<90;i++){g.fillStyle='rgba(70,80,92,0.85)';
    g.fillRect(20+i*22.4,18,7,52);}
   for(var w2=0;w2<46;w2++){
    g.fillStyle=(w2%4===1)?'rgba(255,220,165,0.97)':'rgba(96,130,158,0.92)';
    g.fillRect(24+w2*44,86,32,44);}
   for(var b=0;b<14;b++){
    g.fillStyle=(b%3===0)?'#a98a68':'#b59a76';
    g.fillRect(18+b*146,148,128,92);
    g.fillStyle='rgba(255,232,190,0.9)';
    g.fillRect(18+b*146,214,128,26);}
   if(clock){
    g.fillStyle='#1d4a7a';g.fillRect(1180,60,150,180);
    g.fillStyle='#10283f';g.beginPath();g.arc(1255,140,56,0,Math.PI*2);g.fill();
    g.strokeStyle='#ffffff';g.lineWidth=7;
    for(var t=0;t<12;t++){var a=t*Math.PI/6;
     g.beginPath();
     g.moveTo(1255+40*Math.cos(a),140+40*Math.sin(a));
     g.lineTo(1255+52*Math.cos(a),140+52*Math.sin(a));g.stroke();}
    g.lineWidth=9;g.beginPath();g.moveTo(1255,140);g.lineTo(1255,102);g.stroke();
    g.beginPath();g.moveTo(1255,140);g.lineTo(1288,156);g.stroke();
    g.fillStyle='#d22630';g.textAlign='center';
    g.font='700 30px sans-serif';g.fillText('JR 札幌駅',1255,228);}});}
 // leaning glass cone in the south plaza in front of Daimaru (owner's photos)
 (function(){var CS=Math.cos(0.184),SN=Math.sin(0.184),a=-8,s2=-1318;
  var x=110.5+CS*a+SN*s2,z=380.5-SN*a+CS*s2;
  var cone=new THREE.Mesh(new THREE.CylinderGeometry(9,13,12,32,1,false),
   new THREE.MeshLambertMaterial({color:0x6fa7c0,transparent:true,opacity:0.7,depthWrite:false}));
  cone.position.set(x,6,z);cone.rotation.set(0.22,0.184,0);cone.renderOrder=8;scene.add(cone);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(9.2,0.35,6,32),new THREE.MeshLambertMaterial({color:0xe8edf2}));
  rim.position.set(x,12,z);rim.rotation.set(Math.PI/2+0.22,0,0);rim.renderOrder=8;scene.add(rim);})();
 // Station complex rebuilt 2026-12-11 from the PLATEAU massing (heights
 // per 10 m cell, street-grid metres a = east of Ekimae-dori, s = south of
 // the Susukino crossing): Daimaru west wing a -120..-30 to 51 m reaching
 // south to s -1342; the station building a -30..140, s -1420..-1376,
 // 46-56 m; the low glass-roofed south entrance in front of it; the Stellar
 // Place podium a 140..235 to ~40 m; JR Tower on its north part, a wider
 // lower tier to 104 m and the shaft to 174 m. Walls are lit (Lambert),
 // opaque, and use small repeating window textures so the window size is
 // the same on every building (metres per bay below).
 (function sapporoStation(){
  var CS=Math.cos(0.184),SN=Math.sin(0.184);
  function W(a,s2){return[110.5+CS*a+SN*s2,380.5-SN*a+CS*s2];}
  function bay(wpx,hpx,bw,bh,draw){return{tex:canvasTex(wpx,hpx,draw),bw:bw,bh:bh};}
  function M(f,len,h){if(!f||f.color!==undefined)return new THREE.MeshLambertMaterial({color:f?f.color:0x8a949e});
   var t=f.tex.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;
   t.repeat.set(Math.max(1,Math.round(len/f.bw)),Math.max(1,Math.round(h/f.bh)));
   return new THREE.MeshLambertMaterial({map:t});}
  // box between a0..a1 / s0..s1, from y0 up h; faces: east, west, roof,
  // bottom, south (front), north (back)
  function block(a0,a1,s0,s1,y0,h,side,front,back,roof){
   var w=a1-a0,dd=s1-s0,c=W((a0+a1)/2,(s0+s1)/2);
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),[M(side,dd,h),M(side,dd,h),
    new THREE.MeshLambertMaterial({color:roof||0xdfe5ea}),new THREE.MeshLambertMaterial({color:0x39434e}),
    M(front,w,h),M(back||side,w,h)]);
   m.position.set(c[0],y0+h/2,c[1]);m.rotation.y=0.184;m.renderOrder=7;scene.add(m);return m;}
  function plate(tex,w,h,a,s2,y){var c=W(a,s2);   // flat panel on a south face
   var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide}));
   m.position.set(c[0],y,c[1]);m.rotation.y=0.184;m.renderOrder=8;scene.add(m);return m;}
  // window bays (one bay = one floor high)
  var stone=bay(64,48,8,4.5,function(g,w,h){g.fillStyle='#d8cfbf';g.fillRect(0,0,w,h);
   g.fillStyle='#3e4c5a';g.fillRect(10,8,10,30);g.fillRect(44,8,10,30);
   g.fillStyle='#c9bfae';g.fillRect(0,44,w,4);});
  var grey=bay(64,48,6,4.5,function(g,w,h){g.fillStyle='#c8ced3';g.fillRect(0,0,w,h);
   g.fillStyle='#425466';g.fillRect(0,14,w,20);g.fillStyle='#b5bcc2';g.fillRect(0,44,w,4);});
  var glass=bay(64,48,6,4.5,function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);
   gr.addColorStop(0,'#4c6880');gr.addColorStop(1,'#2e4458');g.fillStyle=gr;g.fillRect(0,0,w,h);
   g.fillStyle='#9fb0bf';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);});
  var lobby=bay(64,48,6,6,function(g,w,h){g.fillStyle='#f3d9a8';g.fillRect(0,0,w,h);
   g.fillStyle='#8a98a6';g.fillRect(0,0,3,h);g.fillRect(0,0,w,3);
   g.fillStyle='rgba(90,70,50,0.35)';g.fillRect(6,30,52,18);});
  var tower=bay(32,40,3.2,3.6,function(g,w,h){g.fillStyle='#ece8de';g.fillRect(0,0,w,h);
   g.fillStyle='#4a6178';g.fillRect(9,10,14,20);});
  var towerTop=bay(64,48,4,4.5,function(g,w,h){g.fillStyle='#3c566e';g.fillRect(0,0,w,h);
   g.fillStyle='#c9d3dc';g.fillRect(0,0,3,h);g.fillRect(0,0,w,3);});
  var deck={color:0x7c8794};
  // Daimaru (west wing), from the owner's photos: warm brown stone with
  // tall paired windows, cream arcade of arches on the two lower floors,
  // cream top band, a round glass tower on the south-east corner (a bit
  // higher, DAIMARU in teal at the top, cream cap), the green round logo
  // on cream panels either side of it, and long banners beside it.
  (function daimaru(){
   var ja=CFG.lang==='ja';
   var wall=bay(96,96,6,4.5,function(g,w,h){g.fillStyle='#9c8672';g.fillRect(0,0,w,h);
    g.fillStyle='#b19b86';g.fillRect(0,0,6,h);g.fillRect(w-6,0,6,h);       // pilaster edges
    [[22,0],[52,1]].forEach(function(o,i){var x=o[0];
     g.fillStyle='#e6dccd';g.fillRect(x-3,10,26,74);                       // light frame
     g.fillStyle=i?'#3e4f5e':'#2f4050';g.fillRect(x,13,9,68);g.fillRect(x+11,13,9,68);
     g.fillStyle='rgba(255,214,150,0.55)';g.fillRect(x,13,9,68);});
    g.fillStyle='#8c7764';g.fillRect(0,88,w,8);});
   var arch=bay(128,96,8,10,function(g,w,h){g.fillStyle='#e9e1d3';g.fillRect(0,0,w,h);
    g.fillStyle='#53636f';g.beginPath();g.moveTo(16,h);g.lineTo(16,44);g.arc(64,44,48,Math.PI,0);g.lineTo(112,h);g.fill();
    g.fillStyle='rgba(255,224,170,0.8)';g.fillRect(24,52,80,h-52);
    g.fillStyle='#cfc4b2';g.fillRect(0,0,w,8);g.fillRect(0,0,10,h);g.fillRect(w-10,0,10,h);});
   var top=bay(64,48,6,4,function(g,w,h){g.fillStyle='#ece6da';g.fillRect(0,0,w,h);
    g.fillStyle='#6f7e8a';g.fillRect(14,14,36,18);});
   var round=bay(64,48,3,4.5,function(g,w,h){g.fillStyle='#e8e0d0';g.fillRect(0,0,w,h);  // cream spandrel
    var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#cfe0e6');gr.addColorStop(1,'#7f9fb0');
    g.fillStyle=gr;g.fillRect(4,8,w-8,h-14);g.fillStyle='#e8e0d0';g.fillRect(w/2-1,8,2,h-14);});
   // body with the south-east corner cut for the round tower (r 14)
   block(-120,-44,-1415,-1342,10,37,wall,wall,wall,0x6b5f52); // Daimaru roof: dark warm membrane (aerial)
   block(-44,-30,-1415,-1356,10,37,wall,wall,wall,0x6b5f52);
   block(-120,-44,-1415,-1342,47,4,top,top,top,0x7d6f5e);
   block(-44,-30,-1415,-1356,47,4,top,top,top,0x7d6f5e);
   block(-121,-44,-1416,-1341,0,10,arch,arch,arch,0xd9d2c4);
   block(-44,-29,-1416,-1356,0,10,arch,arch,arch,0xd9d2c4);
   // round glass corner tower
   var cc=W(-44,-1356),R=14,H=56,rt=round.tex.clone();rt.needsUpdate=true;
   rt.wrapS=rt.wrapT=THREE.RepeatWrapping;rt.repeat.set(Math.round(2*Math.PI*R/3),Math.round((H-10)/4.5));
   var cyl=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H-10,40,1,true),new THREE.MeshLambertMaterial({map:rt}));
   cyl.position.set(cc[0],10+(H-10)/2,cc[1]);cyl.renderOrder=7;scene.add(cyl);
   var cbase=new THREE.Mesh(new THREE.CylinderGeometry(R+0.6,R+0.6,10,40),new THREE.MeshLambertMaterial({color:0xe9e1d3}));
   cbase.position.set(cc[0],5,cc[1]);cbase.renderOrder=7;scene.add(cbase);
   var cap=new THREE.Mesh(new THREE.CylinderGeometry(R+0.8,R+0.8,2.4,40),new THREE.MeshLambertMaterial({color:0xefe6d2}));
   cap.position.set(cc[0],H+1.2,cc[1]);cap.renderOrder=7;scene.add(cap);
   // DAIMARU on the top of the round tower, facing the plaza (south-east)
   function txt(t,col,bg){return canvasTex(512,96,function(g,w,h){if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='800 64px sans-serif';g.fillText(t,w/2,h/2+3,w-20);});}
   function face(tex,w,h,a,s2,y,ry,basic){var c=W(a,s2);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}):
     new THREE.MeshLambertMaterial({map:tex,transparent:true}));
    m.position.set(c[0],y,c[1]);m.rotation.y=0.184+ry;m.renderOrder=9;scene.add(m);SURFACE_HIDE.push(m);return m;}
   var dir=Math.PI/4,da=Math.sin(dir)*(R+0.3),ds=Math.cos(dir)*(R+0.3);
   face(txt('DAIMARU','#2fa39a'),18,3.2,-44+da,-1356+ds,H-3,dir,true);
   face(txt('DAIMARU','#2fa39a'),12,2.2,-44+da,-1356+ds,12.2,dir,true);
   // green round logo on cream panels, south face and east face
   var logo=canvasTex(128,160,function(g){g.fillStyle='#efe9dd';g.fillRect(0,0,128,160);
    g.fillStyle='#1f8f6a';g.beginPath();g.arc(64,64,44,0,Math.PI*2);g.fill();
    g.strokeStyle='#efe9dd';g.lineWidth=5;for(var k=0;k<4;k++){g.beginPath();g.arc(64,96,30+k*9,Math.PI*1.15,Math.PI*1.85);g.stroke();}
    g.fillStyle='#1f8f6a';g.font='700 26px sans-serif';g.textAlign='center';g.fillText('大丸',64,142);});
   face(logo,7,8.75,-64,-1341.7,46,0);
   face(logo,7,8.75,-29.7,-1376,46,Math.PI/2);
   // the long banners in the dark strip beside the tower
   face(canvasTex(64,512,function(g){g.fillStyle='#2b3138';g.fillRect(0,0,64,512);
    g.fillStyle='#f0e7c8';g.fillRect(8,10,22,480);g.fillStyle='#3a5a9a';g.fillRect(34,10,22,480);}),5.5,30,-63,-1341.6,27,0);
   face(txt(L3('大丸札幌店','DAIMARU SAPPORO'),'#2b6f5c','#ece6da'),24,3,-95,-1341.6,49,0);
   // rooftop plant rows (aerial: dark units in rows on the membrane)
   [[-112,-92,-1402,-1392],[-84,-66,-1402,-1392],[-112,-94,-1382,-1372],
    [-86,-64,-1382,-1372],[-108,-88,-1362,-1352]].forEach(function(q){
    block(q[0],q[1],q[2],q[3],51,2.6,deck,deck,deck,0xb8c0c8);});
  })();
  // Station building and Stellar Place podium, south faces from the
  // owner's photos, in bands from the street up: lit shop glass; big tan
  // panels between white pilasters; a row of square windows; white with
  // thin vertical slits; a green glass band at the top. The blue glass
  // panel with the star clock is on the west part, the glass atrium of
  // the main entrance (JR TOWER / STELLAR PLACE) on the east part.
  var plain=bay(64,48,6,4.5,function(g,w,h){g.fillStyle='#e9e5dc';g.fillRect(0,0,w,h);
   g.fillStyle='#55697c';g.fillRect(18,16,28,18);});
  var shop=bay(64,64,6,10,function(g,w,h){g.fillStyle='#f2c983';g.fillRect(0,0,w,h);
   g.fillStyle='#e9e5dc';g.fillRect(0,0,4,h);g.fillRect(0,0,w,6);
   g.fillStyle='rgba(120,90,60,0.35)';g.fillRect(8,38,48,26);g.fillStyle='#d9d3c6';g.fillRect(0,22,w,3);});
  var panel=bay(112,128,14,16,function(g,w,h){g.fillStyle='#ece8df';g.fillRect(0,0,w,h);
   g.fillStyle='#b59a78';g.fillRect(12,8,88,112);g.fillStyle='rgba(255,255,255,0.08)';
   for(var y=12;y<120;y+=6)g.fillRect(12,y,88,1);});
  var winRow=bay(48,40,6,5,function(g,w,h){g.fillStyle='#ece8df';g.fillRect(0,0,w,h);
   g.fillStyle='#f4cf86';g.fillRect(9,7,30,26);g.fillStyle='#d6d0c3';g.fillRect(0,36,w,4);});
  var slits=bay(24,96,3,12,function(g,w,h){g.fillStyle='#ece8df';g.fillRect(0,0,w,h);
   g.fillStyle='#8d97a0';g.fillRect(10,6,4,84);});
  var green=bay(48,32,6,4,function(g,w,h){g.fillStyle='#7fa79a';g.fillRect(0,0,w,h);
   g.fillStyle='#d8e0dc';g.fillRect(0,0,3,h);g.fillRect(0,0,w,3);g.fillStyle='#5f7f78';g.fillRect(0,h-6,w,6);});
  function front(a0,a1,sf,bands){bands.forEach(function(b){       // thin facade layers
   block(a0,a1,sf-0.2,sf+(b[3]||0.6),b[0],b[1]-b[0],plain,b[2],plain,0xe4e0d6);});}
  block(-30,140,-1420,-1376,0,47,plain,plain,plain,0x707880); // station roof: mid grey (aerial)
  block(-26,136,-1416,-1380,47,4,green,green,green,0x6d7d78);          // top glass band (set back), muted green-grey roof
  front(-30,140,-1376,[[0,10,shop],[10,26,panel],[26,31,winRow],[31,43,slits],[43,47,green,0.2]]);
  block(140,235,-1420,-1342,0,40,plain,plain,plain,0xa8adb2); // Stellar podium roof: pale grey (aerial)
  front(140,235,-1342,[[0,10,shop],[10,22,panel],[22,27,winRow],[27,37,slits],[37,40,green,0.2]]);
  // rooftop plaza on the exposed south strip of the podium
  // (aerial: pink-red paving with a green edge; Stellar Place 9F
  //  "sora no hiroba Stella 9" rooftop plaza)
  block(148,232,-1373,-1346,40,0.5,{color:0xc08574},{color:0xc08574},{color:0xc08574},0xc98d7c);
  block(148,232,-1373,-1369,40.5,0.4,{color:0x5d7a58},{color:0x5d7a58},{color:0x5d7a58},0x6d8a64);
  [[156,-1362],[186,-1362],[214,-1362]].forEach(function(q){
   block(q[0],q[0]+12,q[1]-4,q[1]+4,40.5,2.2,deck,deck,deck,0xb8c0c8);}); // plant on the plaza roof
  block(205,233,-1418,-1376,40,0.5,{color:0xc08574},{color:0xc08574},{color:0xc08574},0xc98d7c); // east strip of the plaza
  // blue glass panel with the star clock (west part of the station)
  var blueGrid=bay(48,48,3,3,function(g,w,h){g.fillStyle='#1c3f7a';g.fillRect(0,0,w,h);
   g.fillStyle='#4a6ea6';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);});
  block(12,34,-1376,-1374.4,8,40,blueGrid,blueGrid,blueGrid,0x1c3f7a);
  plate(canvasTex(160,160,function(g){g.fillStyle='#f4f1ea';g.fillRect(0,0,160,160);
   g.fillStyle='#16305e';g.beginPath();g.arc(80,80,66,0,Math.PI*2);g.fill();
   g.fillStyle='#ffffff';for(var t2=0;t2<12;t2++){var an=t2*Math.PI/6,x=80+54*Math.cos(an),y=80+54*Math.sin(an);
    g.beginPath();for(var k=0;k<10;k++){var r=k%2?3:7,aa=an+k*Math.PI/5;g.lineTo(x+r*Math.cos(aa),y+r*Math.sin(aa));}g.fill();}
   g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(80,80);g.lineTo(80,34);g.stroke();
   g.lineWidth=9;g.beginPath();g.moveTo(80,80);g.lineTo(104,94);g.stroke();}),13,13,23,-1374.2,38);
  // glass atrium of the main entrance, with its vertical signs
  var truss=bay(64,64,4,4,function(g,w,h){g.fillStyle='rgba(150,190,205,0.9)';g.fillRect(0,0,w,h);
   g.fillStyle='rgba(255,230,180,0.5)';g.fillRect(6,6,52,52);g.strokeStyle='#f0f0ec';g.lineWidth=4;
   g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.stroke();});
  block(110,138,-1377,-1373.5,0,26,truss,truss,truss,0xe4e0d6);
  function vsign(t,a,y,bg,fg,z){plate(canvasTex(96,384,function(g,w,h){g.fillStyle=bg;g.fillRect(0,0,w,h);
   g.fillStyle=fg;g.font='800 54px sans-serif';g.textAlign='center';
   for(var c=0;c<t.length;c++)g.fillText(t[c],w/2,58+c*(320/Math.max(t.length,1)));}),2.4,9.6,a,z===undefined?-1376.1:z,y);}
  vsign('JRTOWER',106,17,'#2a3440','#ffffff');vsign('STELLAR',142,17,'#2a3440','#ffffff',-1341.9);
  // JR Tower: beige grid with a dark blue glass strip down the middle of
  // each face, lower tier to 104 m, shaft to 174 m, lit crown
  var tw=bay(32,40,3.2,3.6,function(g,w,h){g.fillStyle='#e7dfcf';g.fillRect(0,0,w,h);
   g.fillStyle='#55697c';g.fillRect(8,10,16,20);g.fillStyle='rgba(255,216,150,0.5)';g.fillRect(8,10,16,20);});
  var strip=bay(48,48,3,3.6,function(g,w,h){g.fillStyle='#1f3a66';g.fillRect(0,0,w,h);
   g.fillStyle='#3e5f92';g.fillRect(0,0,w,3);g.fillRect(0,0,2,h);});
  block(142,202,-1420,-1376,40,64,tw,tw,tw,0x8a8d90); // JR Tower lower tier roof
  block(150,200,-1420,-1385,104,58,tw,tw,tw,0x7d8288); // JR Tower shaft roof
  [[167,185,-1376.8,-1375.6,40,64],[167,183,-1385.8,-1384.6,104,58],[142.6+0,143.8,-1406,-1392,40,64],
   [149.4,150.6,-1410,-1396,104,58],[199.4,200.6,-1410,-1396,104,58],[201.4,202.6,-1406,-1392,40,64]].forEach(function(q){
   block(q[0],q[1],q[2],q[3],q[4],q[5],strip,strip,strip,0x1f3a66);});
  block(150,200,-1420,-1385,162,10,towerTop,towerTop,towerTop,0x4a5058);
  var crown=W(175,-1402.5);lmBox(50,2.4,35,crown[0],173.2,crown[1],0xd8d2c4,0.97);
  // helipad on the JR Tower roof (official floor list: rooftop heliport)
  (function(){var hp=W(175,-1402.5);
   var tex=canvasTex(256,256,function(g){
    g.fillStyle='#3c4248';g.fillRect(0,0,256,256);
    g.strokeStyle='#e8e4da';g.lineWidth=10;
    g.beginPath();g.arc(128,128,104,0,Math.PI*2);g.stroke();
    g.fillStyle='#e8e4da';g.textAlign='center';g.textBaseline='middle';
    g.font='900 120px sans-serif';g.fillText('H',128,134);});
   var m=new THREE.Mesh(new THREE.PlaneGeometry(24,24),
    new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.98,depthWrite:true}));
   m.rotation.x=-Math.PI/2;m.rotation.z=0.184;
   m.position.set(hp[0],174.55,hp[1]);m.renderOrder=8;scene.add(m);})();
  // plant on the exposed lower-tier roof strip (south of the shaft)
  [[146,-1381],[164,-1381],[186,-1381]].forEach(function(q){
   block(q[0],q[0]+10,q[1]-3,q[1]+3,104,3,deck,deck,deck,0xb8c0c8);});
  // names on the south faces (lit panels, readable from the plaza)
  var ja=CFG.lang==='ja';
  function nameTex(t,bg,fg){return canvasTex(512,128,function(g,w,h){g.fillStyle=bg;g.fillRect(0,0,w,h);
   g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 64px sans-serif';g.fillText(t,w/2,h/2+4,w-40);});}
  plate(nameTex(L3('JR 札幌駅','JR SAPPORO STATION'),'#1d2733','#ffffff'),30,7.5,60,-1375.1,6.5);
  plate(nameTex(L3('ステラプレイス','STELLAR PLACE'),'#24303c','#ffffff'),40,7,188,-1341.6,32);
  plate(nameTex('JR TOWER','#ece8de','#39434e'),26,6,175,-1384.4,166);
 })();
 // elevated platforms, canopies, tracks and trains (north side)
 var platZ=[-1046,-1064,-1082,-1100];
 platZ.forEach(function(z,pi){
  lmBox(620,2.4,9,-90,7,z,0x7c8794,0.95);              // platform deck
  lmBox(620,0.8,11,-90,14.5,z,0x46525e,0.95);          // canopy roof
  lmBox(620,0.5,11.4,-90,15.1,z,0xdfe7ef,0.85);        // snow line
  for(var cx=-380;cx<=210;cx+=42)lmBox(1.6,7,1.6,cx,10.5,z,0x5a6672,0.95);
 });
 var trackPos=[];
 [-1037,-1055,-1073,-1091,-1109].forEach(function(z){
  trackPos.push(-560,6.4,z-1.5,760,6.4,z-1.5,-560,6.4,z+1.5,760,6.4,z+1.5);});
 var tg=new THREE.BufferGeometry();
 tg.setAttribute('position',new THREE.Float32BufferAttribute(trackPos,3));
 var tracks=new THREE.LineSegments(tg,new THREE.LineBasicMaterial(
  {color:0xd4dde6,transparent:true,opacity:0.7,depthWrite:false}));
 tracks.renderOrder=4;scene.add(tracks);
 // trains: silver bodies, window band, green stripe (JR Hokkaido colours)
 function train(x,z,len){
  var g=new THREE.Group();
  var body=new THREE.Mesh(new THREE.BoxGeometry(len,4.6,4.4),
   new THREE.MeshLambertMaterial({color:0xc9d2da,transparent:true,opacity:0.98,depthWrite:false}));
  body.position.y=10.4;body.renderOrder=8;g.add(body);
  var band=new THREE.Mesh(new THREE.BoxGeometry(len,1.5,4.55),
   new THREE.MeshBasicMaterial({color:0x2c3e50,transparent:true,opacity:0.95,depthWrite:false}));
  band.position.y=11.2;band.renderOrder=9;g.add(band);
  var stripe=new THREE.Mesh(new THREE.BoxGeometry(len,0.7,4.55),
   new THREE.MeshBasicMaterial({color:0x1e7a4c,transparent:true,opacity:0.95,depthWrite:false}));
  stripe.position.y=9.6;stripe.renderOrder=9;g.add(stripe);
  var roof=new THREE.Mesh(new THREE.BoxGeometry(len,0.7,4.0),
   new THREE.MeshLambertMaterial({color:0xe6edf4,transparent:true,opacity:0.98,depthWrite:false}));
  roof.position.y=13;roof.renderOrder=8;g.add(roof);
  g.position.set(x,0,z);scene.add(g);}
 train(-200,-1055,190);train(60,-1073,150);train(-120,-1091,220);
 // --- Odori Station: entrances + TV Tower at the east end of the park ---
 // (a 54x18m tan block at 100,-82 was removed: it stood on the
 // street north of Mitsukoshi and was not a real building)
 lmBox(24,8,24,-170,4,-45,0xb8a888,0.85);
 // Sapporo TV Tower: 144m red steel lattice (147.2m before 2005), observatory at 90m with
 // clock, antenna mast, 3-storey base building in Odori Park 1-chome.
 (function tvTower(){
  var cx=358,cz=-230,RED=0xe63a1e,TEAL=0x0e8fa3;
  // Base building: teal 3-storey block carried on splayed red legs,
  // white annex underneath (real form from the user's photo).
  var signs=[[1,1],[1,-1],[-1,-1],[-1,1]];
  signs.forEach(function(sg){
   beam([cx+sg[0]*21,0,cz+sg[1]*19],[cx+sg[0]*13,30,cz+sg[1]*12],2.2,RED);
   beam([cx+sg[0]*21,0,cz+sg[1]*19],[cx+sg[0]*6,17,cz+sg[1]*17],1.1,RED);});
  signs.forEach(function(sg,i){var sg2=signs[(i+1)%4];
   beam([cx+sg[0]*17,12,cz+sg[1]*15.5],[cx+sg2[0]*17,12,cz+sg2[1]*15.5],0.8,RED);
   beam([cx+sg[0]*21,1,cz+sg[1]*19],[cx+sg2[0]*14,26,cz+sg2[1]*13],0.7,RED);});
  lmBox(20,9,16,cx,4.5,cz,0xeef0ee,0.97);                 // white annex
  var baseTex=facadeTex(52,15,'#0e8fa3','rgba(225,242,245,0.95)',14,3,0.75);
  texBox(42,13,34,cx,23.5,cz,baseTex,0x0f5a66);           // teal base block
  lmBox(44,1.6,36,cx,30.6,cz,0x0f5a66,0.97);
  lmBox(44,1.2,36,cx,17.2,cz,0xdfe7ef,0.9);               // snow line under block
  var tvS=gridP(cx,cz,0,17.4),tvN=gridP(cx,cz,0,-17.4);
  signPlane(L3('さっぽろテレビ塔','SAPPORO TV TOWER'),30,6,tvS[0],23.5,tvS[1],Math.PI+0.184,'#0f5a66','#ffffff');
  signPlane(L3('さっぽろテレビ塔','SAPPORO TV TOWER'),30,6,tvN[0],23.5,tvN[1],0.184,'#0f5a66','#ffffff');
  // red lattice from the base roof to the observatory
  var levels=7,yBot=30,topY=84;
  function halfW(y){return 12-(12-5)*((y-yBot)/(topY-yBot));}
  function corner(y,sx,sz){var hw=halfW(y);return[cx+sx*hw,y,cz+sz*hw];}
  for(var li=0;li<levels;li++){
   var y0=yBot+(topY-yBot)*li/levels,y1=yBot+(topY-yBot)*(li+1)/levels;
   signs.forEach(function(sg,i){
    var sg2=signs[(i+1)%4];
    beam(corner(y0,sg[0],sg[1]),corner(y1,sg[0],sg[1]),1.7,RED);
    beam(corner(y0,sg[0],sg[1]),corner(y0,sg2[0],sg2[1]),0.65,RED);
    beam(corner(y0,sg[0],sg[1]),corner(y1,sg2[0],sg2[1]),0.55,RED);
    beam(corner(y0,sg2[0],sg2[1]),corner(y1,sg[0],sg[1]),0.55,RED);});
  }
  // central shaft (lift core) visible through the lattice
  lmBox(4.5,54,4.5,cx,57,cz,0xd8d2c8,0.9);
  // digital clock panel (yellow digits on black) on both faces
  function clockPanel(z,ry){
   var cv=document.createElement('canvas');cv.width=384;cv.height=224;
   var g=cv.getContext('2d');
   function draw(){g.fillStyle='#101216';g.fillRect(0,0,384,224);
    var now=new Date(),hh=now.getHours(),mm=('0'+now.getMinutes()).slice(-2);
    g.fillStyle='#ffb400';g.font='700 118px "Courier New",monospace';
    g.textAlign='center';g.fillText(hh+':'+mm,192,128);
    g.fillStyle='#ffffff';g.font='700 54px sans-serif';
    g.fillText('Panasonic',192,198);}
   draw();var ctex=new THREE.CanvasTexture(cv);ctex.image=cv;LIVE_CLOCKS.push({draw:draw,tex:ctex});
   var m=new THREE.Mesh(new THREE.PlaneGeometry(17,10),
    new THREE.MeshBasicMaterial({map:ctex,
     transparent:true,opacity:0.99,depthWrite:false}));
   var cp=gridP(cx,cz,0,z-cz);m.position.set(cp[0],63,cp[1]);m.rotation.y=ry+0.184;m.renderOrder=10;scene.add(m);
   lmBox(17.6,10.6,0.8,cx,63,z+(ry?0.5:-0.5),0x24282e,0.97);}
  // each face looks outward (south panel to the south, north panel to the north) and is
  // drawn from the front only: before, both faced into the tower and showed their
  // mirrored backs (アニキ 2026-12-16 「テレビ塔の時計が変」)
  clockPanel(cz+8.6,0);clockPanel(cz-8.6,Math.PI);
  // observatory: teal octagonal deck at 90.38m with a glass band
  var obs=new THREE.Mesh(new THREE.CylinderGeometry(11.5,10,7.5,8),
   new THREE.MeshLambertMaterial({color:TEAL,transparent:true,opacity:0.98,depthWrite:false}));
  obs.position.set(cx,90.38,cz);obs.rotation.y=Math.PI/8;obs.renderOrder=8;scene.add(obs);
  var glass=new THREE.Mesh(new THREE.CylinderGeometry(11.7,11.7,3,8),
   new THREE.MeshBasicMaterial({color:0xbfe0e8,transparent:true,opacity:0.95,depthWrite:false}));
  glass.position.set(cx,91.6,cz);glass.rotation.y=Math.PI/8;glass.renderOrder=9;scene.add(glass);
  var roof=new THREE.Mesh(new THREE.CylinderGeometry(12.6,12.6,1.8,8),
   new THREE.MeshLambertMaterial({color:0x0f5a66,transparent:true,opacity:0.98,depthWrite:false}));
  roof.position.set(cx,95,cz);roof.rotation.y=Math.PI/8;roof.renderOrder=8;scene.add(roof);
  lmBox(24,2.4,24,cx,85.2,cz,RED);                        // deck underside
  // lattice spire above the observatory, tapering to the antenna
  var spireLevels=5;
  function spireHalf(y){return 4.6-(4.6-0.9)*((y-96)/42);}
  for(var si=0;si<spireLevels;si++){
   var sy0=96+42*si/spireLevels,sy1=96+42*(si+1)/spireLevels;
   signs.forEach(function(sg,i){
    var sg2=signs[(i+1)%4];
    beam([cx+sg[0]*spireHalf(sy0),sy0,cz+sg[1]*spireHalf(sy0)],
         [cx+sg[0]*spireHalf(sy1),sy1,cz+sg[1]*spireHalf(sy1)],0.85,RED);
    beam([cx+sg[0]*spireHalf(sy0),sy0,cz+sg[1]*spireHalf(sy0)],
         [cx+sg2[0]*spireHalf(sy0),sy0,cz+sg2[1]*spireHalf(sy0)],0.4,RED);
    beam([cx+sg[0]*spireHalf(sy0),sy0,cz+sg[1]*spireHalf(sy0)],
         [cx+sg2[0]*spireHalf(sy1),sy1,cz+sg2[1]*spireHalf(sy1)],0.35,RED);});
  }
  beam([cx,138,cz],[cx,144,cz],0.5,RED);                  // antenna to 144m
  var beacon=new THREE.Mesh(new THREE.SphereGeometry(1.3,10,8),
   new THREE.MeshBasicMaterial({color:0xff5a3c,transparent:true,opacity:0.95,depthWrite:false}));
  beacon.position.set(cx,144.4,cz);beacon.renderOrder=9;scene.add(beacon);
 })();
 // --- Susukino Station: NIKKA sign + ferris wheel ---
 // NIKKA sign (Susukino crossing): pale board, red cap and beard,
 // wheat sheaf and glass, red NIKKA letters, ad panel below.
 (function nikkaSign(){
  // Susukino Building (Minami 4 Nishi 3-3, SE corner of the crossing):
  // 8 storeys above ground, 2 below (official building site tenant
  // list B2F-8F). Dark bronze metal facade with vertical fins and
  // narrow pointed-arch windows; the north-west corner is chamfered
  // and the NIKKA board stack sits on that chamfered wall, facing
  // the crossing. Footprint 48m x 54m, height 29m, aligned to the
  // street grid; NW corner at about (128,392) in map coordinates.
  var grp=new THREE.Group();grp.position.set(136.9,0,409.1);
  grp.rotation.y=0.184;scene.add(grp);
  var BH=34,fp=[[7.9,-14.4],[7.8,13.6],[-7.7,14.7],[-7.4,-9.1],[-2.8,-9.3],[-2.7,-14.9]]; // PLATEAU outline, NW notch
  // facade texture: bronze bays, pointed-arch windows, 8 floors
  var fcv=document.createElement('canvas');fcv.width=512;fcv.height=512;
  var fg=fcv.getContext('2d');
  fg.fillStyle='#574a3c';fg.fillRect(0,0,512,512);
  for(var fl=0;fl<8;fl++){
   var fy=fl*64;
   fg.fillStyle='rgba(0,0,0,0.35)';fg.fillRect(0,fy+58,512,6);
   for(var bay=0;bay<8;bay++){
    var fx=bay*64;
    fg.fillStyle='#71614e';fg.fillRect(fx,fy,7,64);       // fin
    fg.fillStyle='rgba(255,240,210,0.10)';fg.fillRect(fx+7,fy,3,64);
    var lit=((fl*13+bay*7)%10)<3;
    fg.fillStyle=lit?'rgba(255,196,110,0.95)':'rgba(22,26,30,0.96)';
    fg.beginPath();                                        // pointed arch
    fg.moveTo(fx+22,fy+52);fg.lineTo(fx+22,fy+24);
    fg.lineTo(fx+32,fy+10);fg.lineTo(fx+42,fy+24);
    fg.lineTo(fx+42,fy+52);fg.closePath();fg.fill();
    fg.strokeStyle='rgba(20,16,12,0.8)';fg.lineWidth=3;fg.stroke();
   }
  }
  var fTex=new THREE.CanvasTexture(fcv);
  fTex.wrapS=THREE.RepeatWrapping;fTex.anisotropy=4;
  // chamfered prism sides + roof
  var sPos=[],sUv=[],uAcc=0;
  for(var ei=0;ei<fp.length;ei++){
   var a=fp[ei],b=fp[(ei+1)%fp.length];
   var elen=Math.hypot(b[0]-a[0],b[1]-a[1]),u0=uAcc/24;uAcc+=elen;
   var u1=uAcc/24;
   sPos.push(a[0],0,a[1], b[0],0,b[1], b[0],BH,b[1],
             a[0],0,a[1], b[0],BH,b[1], a[0],BH,a[1]);
   sUv.push(u0,0, u1,0, u1,1, u0,0, u1,1, u0,1);
  }
  var sGeo=new THREE.BufferGeometry();
  sGeo.setAttribute('position',new THREE.Float32BufferAttribute(sPos,3));
  sGeo.setAttribute('uv',new THREE.Float32BufferAttribute(sUv,2));
  sGeo.computeVertexNormals();
  var sides=new THREE.Mesh(sGeo,wallMat(new THREE.MeshBasicMaterial(
   {map:fTex,color:0xd8e0e8,transparent:true,opacity:0.98,depthWrite:true})));
  sides.renderOrder=7;grp.add(sides);
  var rPos=[];
  for(var ri2=1;ri2<fp.length-1;ri2++)
   rPos.push(fp[0][0],BH,fp[0][1],fp[ri2][0],BH,fp[ri2][1],
             fp[ri2+1][0],BH,fp[ri2+1][1]);
  var rGeo=new THREE.BufferGeometry();
  rGeo.setAttribute('position',new THREE.Float32BufferAttribute(rPos,3));
  rGeo.computeVertexNormals();
  var roof=new THREE.Mesh(rGeo,new THREE.MeshLambertMaterial(
   {color:0x6e7c88,transparent:true,opacity:0.97,depthWrite:true,
    side:THREE.DoubleSide}));
  roof.renderOrder=7;grp.add(roof);
  function gBox(w,h,d,x,y,z,color,op){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({color:color,transparent:true,
     opacity:op===undefined?0.97:op,depthWrite:true}));
   m.position.set(x,y,z);m.renderOrder=7;grp.add(m);return m;}
  gBox(12,2.2,20,0,BH+1.1,2,0x3a352e);                    // rooftop setback
  gBox(12.6,0.5,20.6,0,BH+2.45,2,0xb9c8d6,0.85);           // snow on roof
  // ground floor: dark glass / shutter storefronts, north and west
  var gcv=document.createElement('canvas');gcv.width=512;gcv.height=64;
  var gg=gcv.getContext('2d');gg.fillStyle='#241f1a';gg.fillRect(0,0,512,64);
  for(var gx2=0;gx2<8;gx2++){
   gg.fillStyle=gx2%2?'rgba(255,205,130,0.85)':'rgba(90,105,120,0.9)';
   gg.fillRect(gx2*64+6,8,52,48);
   gg.fillStyle='rgba(0,0,0,0.45)';
   for(var sl=0;sl<6;sl++)gg.fillRect(gx2*64+6,12+sl*8,52,2);
  }
  var gTex=new THREE.CanvasTexture(gcv);gTex.wrapS=THREE.RepeatWrapping;
  function storefront(w,x,z,ry){
   var m=new THREE.Mesh(new THREE.PlaneGeometry(w,4.2),
    new THREE.MeshBasicMaterial({map:gTex,transparent:true,
     opacity:0.98,depthWrite:false}));
   m.position.set(x,2.1,z);m.rotation.y=ry;m.renderOrder=8;grp.add(m);}
  storefront(10.6,2.6,-14.85,Math.PI);                         // north face
  storefront(23,-7.55,2.8,-Math.PI/2);                      // west face
  // vertical building sign on the west facade near the corner
  var vcv=document.createElement('canvas');vcv.width=128;vcv.height=640;
  var vg=vcv.getContext('2d');vg.fillStyle='#2c2822';vg.fillRect(0,0,128,640);
  vg.fillStyle='#e8e2d2';vg.textAlign='center';
  vg.font='700 74px sans-serif';
  'すすきのビル'.split('').forEach(function(ch,ci){
   vg.fillText(ch,64,92+ci*88);});
  var vTex=new THREE.CanvasTexture(vcv);
  [-0.22,0.22].forEach(function(dz,vi){
   var vm=new THREE.Mesh(new THREE.PlaneGeometry(3.4,15),
    new THREE.MeshBasicMaterial({map:vTex,transparent:true,
     opacity:0.98,depthWrite:false}));
   vm.position.set(-8.6,17,-6+dz*1.8); // clear of the 0.5 m box faces (they shared a plane)
   vm.rotation.y=vi?0:Math.PI;vm.renderOrder=9;grp.add(vm);});
  gBox(3.6,15.4,0.5,-8.6,17,-6,0x2c2822);
  var cv=document.createElement('canvas');cv.width=640;cv.height=1024;
  var g=cv.getContext('2d');
  // 5th-generation board (2026): pale ground, King of Blenders in a
  // red flat cap with a blue band, orange-red beard, red robe, white
  // ruff collar, blue sleeves, glass raised to his mouth in one hand
  // and a wheat sheaf in the other; red NIKKA letters on a cream band
  // below. No crown, no navy ground, no bulb border on the real board.
  var bg=g.createLinearGradient(0,0,0,860);
  bg.addColorStop(0,'#eef4f8');bg.addColorStop(1,'#cfdde8');
  g.fillStyle=bg;g.fillRect(0,0,640,860);
  g.lineJoin='round';
  function poly(pts,fill,stroke,lw){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
   for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
   g.closePath();if(fill){g.fillStyle=fill;g.fill();}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||6;g.stroke();}}
  // blue sleeves / shoulders behind the robe
  poly([[70,860],[90,600],[190,500],[250,860]],'#2c4a8e','#1c2c50',7);
  poly([[570,860],[545,590],[445,500],[390,860]],'#2c4a8e','#1c2c50',7);
  // red robe with fold shading
  poly([[170,860],[205,560],[320,505],[435,560],[470,860]],'#c22e22','#7e1a12',7);
  poly([[250,860],[275,585],[320,560],[300,860]],'rgba(0,0,0,0.16)');
  poly([[360,860],[345,575],[395,600],[420,860]],'rgba(255,255,255,0.13)');
  g.strokeStyle='rgba(90,15,10,0.65)';g.lineWidth=5;
  [235,320,405].forEach(function(x){g.beginPath();g.moveTo(x,600);
   g.quadraticCurveTo(x-12,730,x-6,855);g.stroke();});
  // white ruff collar (zigzag)
  var ruff=[];for(var ri=0;ri<=12;ri++){var ra=Math.PI*(ri/12);
   ruff.push([320+Math.cos(ra)*128,505+Math.sin(ra)*62+(ri%2?16:-6)]);}
  ruff.push([448,470],[192,470]);
  poly(ruff,'#f6f2e8','#8a7a5c',6);
  // face, three-quarter, looking down-left
  var face=g.createLinearGradient(210,180,430,480);
  face.addColorStop(0,'#f0c8a0');face.addColorStop(1,'#d99e6e');
  g.fillStyle=face;g.beginPath();
  g.moveTo(228,300);g.quadraticCurveTo(235,185,330,175);
  g.quadraticCurveTo(425,185,420,305);g.quadraticCurveTo(415,420,330,445);
  g.quadraticCurveTo(245,425,228,300);g.fill();
  g.strokeStyle='#7a4a28';g.lineWidth=6;g.stroke();
  g.fillStyle='rgba(200,110,70,0.35)';
  g.beginPath();g.ellipse(262,360,34,24,0.3,0,6.29);g.fill();   // cheek
  // ear
  g.fillStyle='#e2ac7c';g.beginPath();g.ellipse(414,330,20,30,0,0,6.29);g.fill();
  g.strokeStyle='#7a4a28';g.lineWidth=5;g.stroke();
  // brows, eyes (glancing left), nose
  g.strokeStyle='#5a3418';g.lineWidth=11;g.lineCap='round';
  g.beginPath();g.moveTo(238,282);g.quadraticCurveTo(272,268,304,280);g.stroke();
  g.beginPath();g.moveTo(332,276);g.quadraticCurveTo(362,264,390,276);g.stroke();
  g.fillStyle='#fff';
  g.beginPath();g.ellipse(272,302,23,12,0,0,6.29);g.fill();
  g.beginPath();g.ellipse(360,298,21,11,0,0,6.29);g.fill();
  g.fillStyle='#26303c';
  g.beginPath();g.arc(262,303,8,0,6.29);g.arc(350,299,8,0,6.29);g.fill();
  g.strokeStyle='rgba(122,74,40,0.9)';g.lineWidth=7;
  g.beginPath();g.moveTo(316,300);g.quadraticCurveTo(300,345,292,362);
  g.quadraticCurveTo(306,376,326,368);g.stroke();
  // orange-red beard, long and pointed, with strand strokes
  var beard=g.createLinearGradient(0,350,0,700);
  beard.addColorStop(0,'#d8542a');beard.addColorStop(1,'#a83a18');
  g.fillStyle=beard;g.beginPath();
  g.moveTo(232,340);g.quadraticCurveTo(240,520,292,640);
  g.quadraticCurveTo(315,700,338,640);g.quadraticCurveTo(405,540,416,345);
  g.quadraticCurveTo(370,430,322,432);g.quadraticCurveTo(272,430,232,340);
  g.fill();g.strokeStyle='#6e2810';g.lineWidth=6;g.stroke();
  g.strokeStyle='rgba(255,170,90,0.55)';g.lineWidth=5;
  for(var bs=-3;bs<=3;bs++){g.beginPath();g.moveTo(322+bs*24,445);
   g.quadraticCurveTo(318+bs*30,560,330+bs*9,655);g.stroke();}
  g.strokeStyle='rgba(110,40,16,0.6)';
  for(var bs2=-2;bs2<=2;bs2++){g.beginPath();g.moveTo(334+bs2*26,450);
   g.quadraticCurveTo(336+bs2*28,555,338+bs2*8,640);g.stroke();}
  // moustache over the mouth
  g.fillStyle='#c24820';g.beginPath();
  g.moveTo(252,408);g.quadraticCurveTo(320,378,392,406);
  g.quadraticCurveTo(360,448,320,442);g.quadraticCurveTo(282,448,252,408);g.fill();
  g.strokeStyle='#6e2810';g.lineWidth=5;g.stroke();
  // red flat cap with blue band, tilted
  g.save();g.translate(322,168);g.rotate(-0.10);
  g.fillStyle='#2c4a8e';g.beginPath();g.ellipse(0,26,122,34,0,0,6.29);g.fill();
  g.strokeStyle='#16264a';g.lineWidth=6;g.stroke();
  var cap=g.createLinearGradient(-120,-70,120,30);
  cap.addColorStop(0,'#e0483a');cap.addColorStop(1,'#b02820');
  g.fillStyle=cap;g.beginPath();
  g.moveTo(-128,18);g.quadraticCurveTo(-118,-62,-20,-78);
  g.quadraticCurveTo(95,-88,128,-30);g.quadraticCurveTo(138,8,110,24);
  g.quadraticCurveTo(0,52,-128,18);g.fill();
  g.strokeStyle='#6e1a12';g.lineWidth=6;g.stroke();
  g.fillStyle='rgba(255,255,255,0.20)';g.beginPath();
  g.ellipse(-38,-48,58,17,-0.18,0,6.29);g.fill();
  g.restore();
  // right hand (viewer left) raising a small glass to his mouth
  g.strokeStyle='rgba(210,228,240,0.98)';g.lineWidth=7;
  poly([[196,392],[252,392],[244,452],[204,452]],'rgba(240,170,70,0.92)','rgba(120,90,60,0.9)',5);
  g.fillStyle='#e8b184';g.beginPath();g.ellipse(218,478,40,52,0.35,0,6.29);g.fill();
  g.strokeStyle='#7a4a28';g.lineWidth=5;g.stroke();
  [448,474,500].forEach(function(y){g.beginPath();
   g.ellipse(238,y,30,14,0.25,0,6.29);g.fillStyle='#eec096';g.fill();g.stroke();});
  // wheat sheaf in the other hand (viewer right)
  g.strokeStyle='#c9922e';g.lineWidth=6;
  for(var wi=-3;wi<=3;wi++){g.beginPath();g.moveTo(452,640);
   g.quadraticCurveTo(470+wi*22,470,478+wi*30,300+Math.abs(wi)*26);g.stroke();}
  for(var wg=0;wg<26;wg++){var wa2=(wg%7)-3,wrow=Math.floor(wg/7);
   var wx=478+wa2*30+(wrow%2?9:-9),wy=300+Math.abs(wa2)*26+wrow*44;
   g.fillStyle=wg%2?'#e8b84a':'#d8a032';g.beginPath();
   g.ellipse(wx,wy,13,24,wa2*0.22,0,6.29);g.fill();
   g.strokeStyle='rgba(140,95,20,0.7)';g.lineWidth=3;g.stroke();}
  g.fillStyle='#e8b184';g.beginPath();g.ellipse(452,652,42,50,-0.3,0,6.29);g.fill();
  g.strokeStyle='#7a4a28';g.lineWidth=5;g.stroke();
  [622,648,674].forEach(function(y){g.beginPath();
   g.ellipse(430,y,29,14,-0.2,0,6.29);g.fillStyle='#eec096';g.fill();g.stroke();});
  // cream band with red NIKKA lettering
  g.fillStyle='#f4efe2';g.fillRect(0,860,640,164);
  g.fillStyle='#c22e22';g.textAlign='center';
  g.font='italic 900 128px Georgia,"Times New Roman",serif';
  g.fillText('NIKKA',320,988);
  g.strokeStyle='#3a3f46';g.lineWidth=8;g.strokeRect(4,4,632,1016);
  // board stack on the chamfered NW wall, facing the crossing.
  // Real board is about 7.5m wide; drawn 11m wide so it reads at
  // map scale, but stacked within the 29m building height:
  // king board + NIKKA band, ad panel, SUSUKINO BLD. band, shops.
  var boardG=new THREE.Group();
  boardG.position.set(-5.05,0,-12);
  boardG.rotation.y=-Math.PI*0.75;
  var board=new THREE.Mesh(new THREE.PlaneGeometry(7.4,11.8),
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),
    transparent:true,opacity:0.99,depthWrite:false}));
  board.position.set(0,17.4,0.6);board.renderOrder=10;boardG.add(board); // 0.2 m in front of the back box face
  var back=new THREE.Mesh(new THREE.BoxGeometry(7.9,12.3,0.8),
   new THREE.MeshLambertMaterial({color:0x3a352e,transparent:true,opacity:0.98,depthWrite:false}));
  back.position.set(0,17.4,0);back.renderOrder=9;boardG.add(back);
  // advertisement panel below the board (BLACK highball) and the
  // SUSUKINO BLD. band, as in the real building frontage
  var acv=document.createElement('canvas');acv.width=640;acv.height=384;
  var ag=acv.getContext('2d');
  ag.fillStyle='#f2f4f6';ag.fillRect(0,0,640,384);
  ag.fillStyle='#c97a1e';ag.beginPath();                    // bottle
  ag.moveTo(215,60);ag.lineTo(245,60);ag.lineTo(248,120);
  ag.quadraticCurveTo(285,150,285,210);ag.lineTo(285,340);
  ag.quadraticCurveTo(285,362,262,362);ag.lineTo(198,362);
  ag.quadraticCurveTo(175,362,175,340);ag.lineTo(175,210);
  ag.quadraticCurveTo(175,150,212,120);ag.closePath();ag.fill();
  ag.fillStyle='#2c2c2c';ag.fillRect(212,42,36,22);
  ag.fillStyle='#1c1c1c';ag.fillRect(188,215,84,105);
  ag.fillStyle='#f2c230';ag.font='700 26px sans-serif';ag.textAlign='center';
  ag.fillText('BLACK',230,262);
  ag.fillStyle='rgba(240,225,190,0.85)';                   // highball glass
  ag.beginPath();ag.moveTo(320,110);ag.lineTo(420,110);ag.lineTo(408,350);
  ag.lineTo(332,350);ag.closePath();ag.fill();
  ag.strokeStyle='rgba(150,160,170,0.9)';ag.lineWidth=5;ag.stroke();
  ag.fillStyle='#1c1c1c';ag.font='900 58px sans-serif';ag.textAlign='left';
  ag.fillText('BLACK',440,240);
  ag.font='italic 700 44px Georgia,serif';ag.fillStyle='#b08a4e';
  ag.fillText('Clear',445,300);
  ag.fillStyle='#333';ag.font='700 30px sans-serif';
  ag.fillText('クセのない',36,120);ag.fillText('クリアな味わい',36,162);
  ag.strokeStyle='#3a3f46';ag.lineWidth=6;ag.strokeRect(3,3,634,378);
  var ad=new THREE.Mesh(new THREE.PlaneGeometry(7.4,4.4),
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(acv),
    transparent:true,opacity:0.99,depthWrite:false}));
  ad.position.set(0,8.6,0.45);ad.renderOrder=10;boardG.add(ad);
  var bcv=document.createElement('canvas');bcv.width=640;bcv.height=80;
  var bg2=bcv.getContext('2d');
  bg2.fillStyle='#3a332a';bg2.fillRect(0,0,640,80);
  bg2.fillStyle='#d8c9a8';bg2.font='700 52px sans-serif';bg2.textAlign='center';
  bg2.fillText('SUSUKINO BLD.',320,58);
  var band=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.3),
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bcv),
    transparent:true,opacity:0.99,depthWrite:false}));
  band.position.set(0,5.2,0.45);band.renderOrder=10;boardG.add(band);
  grp.add(boardG);
  // roof: red KIRIN box + building name board (attach helpers)
  var bs=BLD({cx:136.9,cz:409.1,w:16,d:29,h:34});
  roofBox(bs,0,-4,11,3.4,2.4,0xd81f26);
  var kpN=bAt(bs,0,-5.35),kpS=bAt(bs,0,-2.65);
  signPlane('KIRIN 一番搾り',11,3.4,kpN[0],35.4,kpN[1],bs.rot+Math.PI,'#d81f26','#ffffff');
  signPlane('KIRIN 一番搾り',11,3.4,kpS[0],35.4,kpS[1],bs.rot,'#d81f26','#ffffff');
  wallText(bs,'N',2.6,31.5,10,2.6,'すすきのビル','#2c2822','#e8e2d2');
 })();
 var wheel=new THREE.Group();wheel.position.set(-89,55.75,323);wheel.rotation.y=0.184; // nORIA: diameter 44.5m, top 78m, on Norbesa roof
 var rim=new THREE.Mesh(new THREE.TorusGeometry(22.25,0.85,8,56),
  new THREE.MeshBasicMaterial({color:0xe8edf2,transparent:true,opacity:0.98,depthWrite:false}));
 rim.renderOrder=10;rim.material.depthWrite=true;wheel.add(rim);
 var rim2=new THREE.Mesh(new THREE.TorusGeometry(20.6,0.4,6,48),
  new THREE.MeshBasicMaterial({color:0xb9c4ce,transparent:true,opacity:0.95,depthWrite:false}));
 rim2.renderOrder=10;wheel.add(rim2);
 var hub=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,3.4,14),
  new THREE.MeshLambertMaterial({color:0x8a94a2,transparent:true,opacity:0.98,depthWrite:false}));
 hub.rotation.x=Math.PI/2;hub.renderOrder=10;wheel.add(hub);
 var spokePos=[],cabCols=[0xd81f26,0xf2f4f6]; // nORIA cabins are red and white
 for(var wi=0;wi<16;wi++){var wa=wi*Math.PI/8;
  spokePos.push(0,0,0,Math.cos(wa)*22.25,Math.sin(wa)*22.25,0);
  var cab=new THREE.Mesh(new THREE.BoxGeometry(3.6,3.1,3.0),
   new THREE.MeshLambertMaterial({color:cabCols[wi%2],transparent:true,opacity:0.98,depthWrite:false}));
  cab.position.set(Math.cos(wa)*22.25,Math.sin(wa)*22.25-1.6,0);cab.renderOrder=10;cab.material.depthWrite=true;wheel.add(cab);
  var cabRoof=new THREE.Mesh(new THREE.BoxGeometry(3.9,0.5,3.3),
   new THREE.MeshLambertMaterial({color:0xe8edf2,transparent:true,opacity:0.98,depthWrite:false}));
  cabRoof.position.set(Math.cos(wa)*22.25,Math.sin(wa)*22.25+0.1,0);cabRoof.renderOrder=10;wheel.add(cabRoof);}
 var sg=new THREE.BufferGeometry();
 sg.setAttribute('position',new THREE.Float32BufferAttribute(spokePos,3));
 wheel.add(new THREE.LineSegments(sg,new THREE.LineBasicMaterial(
  {color:0xd8dee6,transparent:true,opacity:0.9,depthWrite:false})));
 scene.add(wheel);
 lmBox(3.4,34,3.4,-102.8,17,325.6,0x8a94a2);lmBox(3.4,34,3.4,-75.2,17,320.4,0x8a94a2);
 // Norbesa (Minami 4 Nishi 3): from the photos, pink/white vertical
 // stripe panels, a curved blue-glass north-east corner, a dark navy
 // roof tower with red NORBESA letters, the red/white nORIA wheel
 // behind it. It was a plain grey box with two flat signs.
 (function norbesa(){
  // Footprint from OSM/PLATEAU (74x46m, centre -80,320; nORIA ring on
  // the roof at -89,323 in PLATEAU). The old 48x32 box sat 18m
  // south-west and reached onto the street.
  var f=LM('norbesa'),cx=f.cx,cz=f.cz,w=f.w,h=30,d=f.d; // tools/landmarks.json (h: podium)
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function stripeTex(){
   return canvasTex(640,512,function(g){
    var cols=['#e8d8dc','#d9a7b4','#f2ecec','#c98a9c','#e2cdd2','#f6f2f0'];
    for(var i=0;i<16;i++){g.fillStyle=cols[i%6];g.fillRect(i*40,0,40,512);}
    for(var r=0;r<6;r++)for(var c=0;c<10;c++){
     var lit=((r*13+c*7)%5)<2;
     g.fillStyle=lit?'rgba(255,220,165,0.95)':'rgba(46,70,96,0.92)';
     g.fillRect(18+c*62,36+r*66,40,44);}
    g.fillStyle='#2a2028';g.fillRect(0,452,640,60);
    for(var e=0;e<6;e++){
     g.fillStyle=(e%2)?'#c8102e':'rgba(255,232,190,0.97)';
     g.fillRect(24+e*104,466,80,46);}});}
  var westTex=canvasTex(640,512,function(g){
   g.fillStyle='#eef0f2';g.fillRect(0,0,640,512);
   for(var r=0;r<6;r++)for(var c=0;c<8;c++){
    g.fillStyle=((r*7+c*3)%5<2)?'rgba(255,220,165,0.95)':'rgba(70,100,128,0.92)';
    g.fillRect(20+c*78,30+r*72,56,52);}
   g.fillStyle='#2a2028';g.fillRect(0,452,640,60);});
  faceBox(w,h,d,cx,h/2,cz,stripeTex(),westTex,stripeTex(),stripeTex(),0x8a7a82);
  var glassTex=canvasTex(512,512,function(g){
   var gr=g.createLinearGradient(0,0,0,512);
   gr.addColorStop(0,'#7fb8dc');gr.addColorStop(0.5,'#3a7ab0');gr.addColorStop(1,'#274a6e');
   g.fillStyle=gr;g.fillRect(0,0,512,512);
   for(var r=0;r<7;r++)for(var c=0;c<8;c++){
    var lit=((r*11+c*5)%6)<2;
    g.fillStyle=lit?'rgba(255,226,175,0.95)':'rgba(190,222,244,0.75)';
    g.fillRect(10+c*64,14+r*64,52,50);}
   g.fillStyle='#8a1f2e';g.fillRect(0,452,512,60);
   g.fillStyle='#ffd76a';g.font='900 44px sans-serif';g.textAlign='center';
   g.fillText('TOY',256,496);});
  var gc=P(w/2-11,-d/2+11);
  var curve=new THREE.Mesh(new THREE.CylinderGeometry(13.5,13.5,h,24,1,false),
   wallMat(new THREE.MeshBasicMaterial({map:glassTex,color:0xe8edf2,transparent:true,
    opacity:0.98,depthWrite:true})));
  curve.position.set(gc[0],h/2,gc[1]);curve.rotation.y=0.184;
  curve.renderOrder=7;scene.add(curve);
  lmBox(w-10,0.8,d-8,cx-4,h+0.4,cz,0xdfe7ef,0.7);
  var tw=P(-6,-4);
  lmBox(30,13,24,tw[0],h+6.5,tw[1],0x14263e,0.98);
  var tn=P(-6,-16.5);
  signPlane('NORBESA',28,6,tn[0],h+9.5,tn[1],Math.PI+0.184,'#14263e','#e0232a');
  var te=P(9.5,-4);
  signPlane('NORBESA',22,6,te[0],h+9.5,te[1],Math.PI/2+0.184,'#14263e','#e0232a');
  var ts=P(-6,8.5); // south tower face also carries NORBESA (photo)
  signPlane('NORBESA',28,6,ts[0],h+9.5,ts[1],0.184,'#14263e','#e0232a');
  var tq=P(-9,-d/2-0.6);
  signPlane('nORIA',20,5.5,tq[0],24,tq[1],Math.PI+0.184,'#14263e','#ffffff');
 })();
 // --- COCONO SUSUKINO (Minami 4 Nishi 4, SW of the Susukino crossing):
 // 18 storeys, ~79m. Commercial B2-4F, TOHO Cinemas 5-7F, SAPPORO STREAM
 // HOTEL 7-18F (lobby 7F, rooftop terrace 18F). Hokkaido's largest
 // billboards on the north/east upper walls and a tall digital sign on
 // the lower wall (official Tokyu Land / Takenaka releases).
 (function cocono(){
  // COCONO SUSUKINO (Minami 4 Nishi 4-1-1, SW corner of the crossing).
  // Official: 18 storeys above ground, 2 below, about 79m; building area
  // about 4,725m2; SAPPORO STREAM HOTEL on 7-18F; billboards of about
  // 400m2 and 250m2 high on the outer wall and a 230m2 digital screen
  // lower down (Tokyu Land / press, 2023). Massing and finishes follow the
  // owner's photos (2026-12): rust-brown stone corner tower at the
  // crossing carrying the USEN boards (north face: tall LED screen under a
  // black "USEN" board; east face: black text board, glass bays below
  // with CASINO / HUB / DAISO THREEPPY); dark gridded hotel slab with
  // staggered bronze panels along Tsukisamu-dori; beige box with light
  // horizontal bands along Ekimae-dori, tenant tiles and the dark tenant
  // list; tall shop glass at street level; glass atrium with the grand
  // stair beside the tower on the crossing side.
  var cx=52,cz=433;
  var grp=new THREE.Group();grp.position.set(cx,0,cz);grp.rotation.y=0.184;
  scene.add(grp);
  // canvas helpers: k = pixels per metre, y measured up from the ground
  function tex(wm,hm,draw){
   var W=Math.min(2048,Math.max(64,Math.round(wm*12))),H=Math.min(2048,Math.max(64,Math.round(hm*12)));
   var cv=document.createElement('canvas');cv.width=W;cv.height=H;
   var g=cv.getContext('2d'),kx=W/wm,ky=H/hm;
   var api={g:g,W:W,H:H,
    rect:function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*kx,H-(y+h)*ky,w*kx,h*ky);},
    text:function(t,x,y,size,c,font,align,maxW){g.fillStyle=c;g.textAlign=align||'center';
     g.textBaseline='middle';g.font=(font||'700')+' '+Math.round(size*ky)+'px sans-serif';
     if(maxW)g.fillText(t,x*kx,H-y*ky,maxW*kx);else g.fillText(t,x*kx,H-y*ky);},
    vtext:function(t,x,y0,step,size,c){var ch=t.split('');
     for(var i=0;i<ch.length;i++)api.text(ch[i],x,y0-i*step,size,c);},
    kx:kx,ky:ky};
   draw(api,wm,hm);
   var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
  // tall shop glass at street level: lit interiors, mullions, shop bands
  function storefront(a,x0,x1,top){
   a.rect(x0,0,x1-x0,top,'#2a2420');
   for(var x=x0+0.4;x<x1-0.4;x+=3.2){
    var w=Math.min(2.8,x1-0.4-x);
    var gr=a.g.createLinearGradient(0,a.H-top*a.ky,0,a.H);
    gr.addColorStop(0,'#fff0d2');gr.addColorStop(0.55,'#ffe1ad');gr.addColorStop(1,'#d9b07a');
    a.g.fillStyle=gr;a.g.fillRect(x*a.kx,a.H-(top-0.6)*a.ky,w*a.kx,(top-1.0)*a.ky);
    // shelves / goods inside
    for(var s=1;s<4;s++)a.rect(x+0.2,s*top/4.6,w-0.4,0.12,'rgba(90,64,40,0.45)');
    a.rect(x+w*0.15,1.0,w*0.12,top*0.45,'rgba(120,150,170,0.35)');}
   a.rect(x0,top-0.6,x1-x0,0.6,'#1c1a18');}
  function stone(a,wm,hm,base){ // rust-brown stone with joints
   a.rect(0,0,wm,hm,base);
   for(var y=0;y<hm;y+=3.3)a.rect(0,y,wm,0.08,'rgba(0,0,0,0.25)');
   for(var x=0;x<wm;x+=1.6)a.rect(x,0,0.05,hm,'rgba(0,0,0,0.12)');
   var gr=a.g.createLinearGradient(0,0,0,a.H);
   gr.addColorStop(0,'rgba(255,220,190,0.10)');gr.addColorStop(1,'rgba(0,0,0,0.18)');
   a.g.fillStyle=gr;a.g.fillRect(0,0,a.W,a.H);}
  function beige(a,wm,hm,y0){ // beige panels, light horizontal bands
   a.rect(0,y0,wm,hm-y0,'#a8967c');
   var y=y0+1.2,i=0;
   while(y<hm-0.8){var bh=[0.5,0.9,0.6,1.3,0.7][i%5];
    a.rect(0,y,wm,bh,'#cdbd9f');y+=bh+[2.4,1.6,3.1,2.0,1.4,2.7][i%6];i++;}
   for(var x=0;x<wm;x+=4.5)a.rect(x,y0,0.06,hm-y0,'rgba(0,0,0,0.10)');
   a.rect(0,hm-0.8,wm,0.8,'#8f7f68');}
  function hotelGrid(a,wm,y0,y1,seed){ // dark frame, staggered 2-storey bays
   a.rect(0,y0,wm,y1-y0,'#1c1c1f');
   var fl=3.35,col=3.0,r=0;
   for(var y=y0;y<y1-0.5;y+=fl,r++){
    for(var c=0,x=0.15;x<wm-0.15;x+=col,c++){
     var w=Math.min(col-0.35,wm-0.15-x),h=((r*7+c*13+seed*3)%23),lit=h<5,dim=h>=5&&h<8;
     a.rect(x+0.1,y+0.35,w,fl-0.7,lit?'#e6bf86':(dim?'#5d5446':'#232a33'));
     if(lit)a.rect(x+0.1,y+fl-1.0,w,0.35,'rgba(255,240,210,0.55)');}
    a.rect(0,y,wm,0.3,'#141416');}
   for(var x2=0;x2<wm;x2+=col)a.rect(x2,y0,0.15,y1-y0,'#141416');
   // staggered vertical bays outlined in pale bronze (two storeys, offset)
   a.g.strokeStyle='rgba(176,150,120,0.85)';a.g.lineWidth=Math.max(1,0.22*a.kx);
   for(var rr=0,yy=y0;yy<y1-fl*2;yy+=fl*2,rr++)
    for(var cc=(rr%2),xx=cc*col*2;xx<wm-col*2;xx+=col*4)
     a.g.strokeRect((xx+0.05)*a.kx,a.H-(yy+fl*2)*a.ky,col*2*a.kx,fl*2*a.ky);}
  function dots(a,x,y,s){ // two-dot mark beside the name
   a.g.fillStyle='#f2c230';a.g.beginPath();a.g.arc(x*a.kx,a.H-y*a.ky,s*a.ky,0,6.29);a.g.fill();
   a.g.fillStyle='#2f6fd0';a.g.beginPath();a.g.arc((x+s*1.9)*a.kx,a.H-y*a.ky,s*a.ky,0,6.29);a.g.fill();}
  function tenantList(a,x,y,w,h){ // dark tenant list panel (names only)
   a.rect(x,y,w,h,'#17181c');
   var items=[['COCONO SUSUKINO','#ffffff',1.25],['-STREAM HOTEL-','#e8e8e8',0.95],
    ['TOHO CINEMAS','#ffffff',1.05],['アインズ&トルペ','#ffffff',1.05],['ダイイチ','#ff3b30',1.15],['GiGO','#3f8cff',1.25]];
   var step=h/(items.length+0.6);
   items.forEach(function(it,i){a.text(it[0],x+w/2+(i?0:0.6),y+h-step*(i+0.8),it[2],it[1],'700','center',w-(i?1.2:2.6));});
   dots(a,x+0.9,y+h-step*0.8,0.35);}
  function tiles(a,x,y,tw,cols,rows){ // tenant logo tiles: colour + plain mark
   var cs=['#ffffff','#f2c230','#ffffff','#ffffff','#ffffff','#ffffff','#e8457a','#2a6fd6','#ffffff','#ff8a1e'];
   for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
    var i=r*cols+c,xx=x+c*(tw+0.25),yy=y+(rows-1-r)*(tw+0.25);
    a.rect(xx,yy,tw,tw,'#f6f4ef');a.rect(xx+0.25,yy+0.25,tw-0.5,tw-0.5,cs[i%cs.length]);
    a.rect(xx+tw*0.3,yy+tw*0.35,tw*0.4,tw*0.3,['#1f6b4f','#5a3a20','#c8102e','#3b3b3b','#e86a2a'][i%5]);}}
  // ---- faces ----
  var T={w:14,h:82,x:45,z:-15.5};           // corner tower at the crossing
  var Hs={w:90,h:79,x:-7,z:-12.25,d:20.5};  // hotel slab along Tsukisamu-dori
  var C={w:58,h:44,x:23,z:7,d:31};          // beige box along Ekimae-dori
  var P={w:46,h:26,x:-29,z:10.25,d:24.5};   // lower block, south-west
  var towerN=tex(T.w,T.h,function(a,w,h){stone(a,w,h,'#74503f');
   storefront(a,0,w,9);
   // ~230m2 digital screen (bright, changing content)
   a.rect(1.4,13,11.2,27,'#0d0f14');
   var gr=a.g.createLinearGradient(0,a.H-39.6*a.ky,0,a.H-13.4*a.ky);
   gr.addColorStop(0,'#cfe9ff');gr.addColorStop(0.45,'#ffffff');gr.addColorStop(1,'#eaf3ff');
   a.g.fillStyle=gr;a.g.fillRect(1.8*a.kx,a.H-39.6*a.ky,10.4*a.kx,26.2*a.ky);
   a.rect(4.6,18,4.8,16,'rgba(40,80,140,0.30)');
   // ~400m2 black board with white frame
   a.rect(0.5,42,13,31,'#f4f4f4');a.rect(0.9,42.4,12.2,30.2,'#0c0d10');
   a.text('USEN',7,66,3.4,'#ffffff');a.text('USEN-NEXT GROUP',7,62.6,0.9,'#d8d8d8');
   a.g.strokeStyle='#ffffff';a.g.lineWidth=1.5*a.kx;a.g.beginPath();
   a.g.moveTo(4.6*a.kx,a.H-58*a.ky);a.g.lineTo(4.6*a.kx,a.H-50*a.ky);
   a.g.quadraticCurveTo(7*a.kx,a.H-46*a.ky,9.4*a.kx,a.H-50*a.ky);
   a.g.lineTo(9.4*a.kx,a.H-58*a.ky);a.g.stroke();
   // name on the crown
   dots(a,3.2,79.2,0.45);a.text('cocono',8.2,79.6,1.5,'#ffffff','800');
   a.text('SUSUKINO',8.2,78.0,0.8,'#ffffff');});
  var towerE=tex(T.w,T.h,function(a,w,h){stone(a,w,h,'#7a5444');
   // glass bays with neon behind (CASINO / HUB / DAISO THREEPPY)
   a.rect(1.2,0,11.6,35,'#1d1a18');
   [[10,8.5,'DAISO','#ff6fa8'],[19.5,8.5,'HUB','#ff4040'],[29,5,'CASINO','#fff4dc']].forEach(function(b){
    a.rect(1.8,b[0]-0.2,10.4,b[1],'#3b3530');
    for(var x=2;x<12;x+=2.6)a.rect(x,b[0],2.3,b[1]-0.6,'rgba(255,214,160,0.55)');
    a.text(b[2],7,b[0]+b[1]/2,b[2]==='CASINO'?1.6:2.2,b[3],'800');});
   a.text('BRITISH PUB',7,21.2,0.8,'#ffd0c0');a.text('THREEPPY',7,12.2,0.9,'#ff9ccc');
   a.rect(5,38,3,6,'#141418'); // narrow window slot
   // ~250m2 black text board
   a.rect(1.2,46,11.6,30,'#f4f4f4');a.rect(1.6,46.4,10.8,29.2,'#0c0d10');
   a.vtext('お店の未来を創造する。',4.4,73,2.0,1.6,'#ffffff');
   a.rect(6.6,48,0.12,26,'#ffffff');
   [['USEN レジ',57],['USEN PAY',53],['USEN MUSIC',49]].forEach(function(l){
    a.text(l[0],9.6,l[1],0.9,'#ffffff','700');});});
  var towerSW=tex(T.w,T.h,function(a,w,h){stone(a,w,h,'#704c3d');});
  var hotelN=tex(Hs.w,Hs.h,function(a,w,h){
   a.rect(0,0,w,h,'#1f1f22');
   hotelGrid(a,w,25,h-2.5,3);
   a.rect(0,h-2.5,w,2.5,'#2c2b2e');
   a.text('— STREAM HOTEL —',13,h-1.3,1.5,'#f4efe4','600');
   // commercial floors: dark band with narrow lit slots
   a.rect(0,9,w,16,'#1b1b1e');
   for(var x=24;x<w-1;x+=6)a.rect(x,12,4.6,9,'rgba(255,214,160,0.28)');
   // glass atrium with the grand stair, beside the tower (east end = left)
   a.rect(0,0,22,19,'#2a2622');
   var at=a.g.createLinearGradient(0,a.H-19*a.ky,0,a.H);
   at.addColorStop(0,'#f6e6c6');at.addColorStop(1,'#e9c88f');a.g.fillStyle=at;
   a.g.fillRect(0.5*a.kx,a.H-18.4*a.ky,21*a.kx,18*a.ky);
   for(var s=0;s<14;s++)a.rect(4+s*1.0,1+s*0.9,6,0.25,'rgba(90,70,50,0.65)'); // stair treads
   for(var m=0.5;m<22;m+=2.2)a.rect(m,0,0.18,19,'#3a332c');
   for(var tt=0;tt<19;tt+=3.2)a.rect(0,tt,22,0.12,'#3a332c');
   a.rect(0,19,22,3,'#16171a');dots(a,4,20.5,0.55);
   a.text('COCONO SUSUKINO',13,20.5,1.6,'#ffffff');
   // street-level shops along Tsukisamu-dori
   storefront(a,22,w,9);
   tenantList(a,24,10,9,13);});
  var hotelS=tex(Hs.w,Hs.h,function(a,w,h){a.rect(0,0,w,h,'#1f1f22');hotelGrid(a,w,25,h-2.5,7);});
  var hotelW=tex(Hs.d,Hs.h,function(a,w,h){a.rect(0,0,w,h,'#1f1f22');hotelGrid(a,w,25,h-2.5,11);
   a.rect(0,0,w,25,'#6e5a4a');for(var y=3;y<25;y+=3.3)a.rect(0,y,w,0.1,'rgba(0,0,0,0.25)');});
  var beigeE=tex(C.d,C.h,function(a,w,h){beige(a,w,h,9);
   storefront(a,0,w,9);
   tenantList(a,1.2,10,10,19);
   tiles(a,13.5,15,3.0,5,2);});
  var beigeS=tex(C.w,C.h,function(a,w,h){beige(a,w,h,9);storefront(a,0,w,9);});
  var beigeW=tex(C.d,C.h,function(a,w,h){beige(a,w,h,0);});
  var lowS=tex(P.w,P.h,function(a,w,h){a.rect(0,0,w,h,'#6e5a4a');
   for(var y=9;y<h;y+=3.3)a.rect(0,y,w,0.1,'rgba(0,0,0,0.25)');storefront(a,0,w,9);});
  var lowW=tex(P.d,P.h,function(a,w,h){a.rect(0,0,w,h,'#6e5a4a');
   for(var y=3;y<h;y+=3.3)a.rect(0,y,w,0.1,'rgba(0,0,0,0.25)');
   for(var x=2;x<w-2;x+=5)a.rect(x,2,3,4,'rgba(255,214,160,0.35)');});
  function snowRoofTex(){
   var cv=document.createElement('canvas');cv.width=256;cv.height=256;
   var g=cv.getContext('2d');g.fillStyle='#a9bccd';g.fillRect(0,0,256,256);
   for(var i=0;i<900;i++){var v=150+((i*37)%70);
    g.fillStyle='rgb('+v+','+(v+12)+','+(v+28)+')';
    g.fillRect((i*53)%256,(i*97)%256,3,3);}
   g.fillStyle='rgba(70,88,106,0.55)';
   g.fillRect(18,30,52,34);g.fillRect(170,150,64,42);g.fillRect(60,190,40,26);
   var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
  var roofTex=snowRoofTex();
  function fMat(t){return wallMat(new THREE.MeshBasicMaterial({map:t,color:0xdfe5ec,
   transparent:true,opacity:0.98,depthWrite:true}));}
  var roofMat=new THREE.MeshLambertMaterial({map:roofTex,transparent:true,opacity:0.97,depthWrite:true});
  // faces: [+x east, -x west, top, bottom, +z south, -z north]
  function faceBox(w,h,d,x,z,f){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    [fMat(f.e),fMat(f.w),roofMat,roofMat,fMat(f.s),fMat(f.n)]);
   m.position.set(x,h/2,z);m.renderOrder=7;grp.add(m);return m;}
  faceBox(T.w,T.h,T.w,T.x,T.z,{e:towerE,w:towerSW,s:towerSW,n:towerN});
  // COCONO digital signage (official: about 26m x 9m, 230m2, lower
  // north wall; Tokyu Land release 2023-05-08): glowing colour plane
  // over the drawn screen, colour changes slowly in fxFrame.
  visionPlane(9,26,T.x,26.5,T.z-T.w/2-0.18,Math.PI,0,grp);
  faceBox(Hs.w,Hs.h,Hs.d,Hs.x,Hs.z,{e:hotelW,w:hotelW,s:hotelS,n:hotelN});
  faceBox(C.w,C.h,C.d,C.x,C.z,{e:beigeE,w:beigeW,s:beigeS,n:beigeW});
  faceBox(P.w,P.h,P.d,P.x,P.z,{e:lowW,w:lowW,s:lowS,n:lowW});
  // parapets / crown edges
  function lBox(w,h,d,x,y,z,color,op){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:op===undefined?0.97:op,depthWrite:true}));
   m.position.set(x,y,z);m.renderOrder=7;grp.add(m);return m;}
  lBox(Hs.w+0.6,1.2,Hs.d+0.6,Hs.x,Hs.h+0.6,Hs.z,0x2c2b2e);
  lBox(Hs.w-2,0.6,Hs.d-2,Hs.x,Hs.h+1.4,Hs.z,0xc7d3de,0.95);      // snow
  lBox(18,3.2,10,Hs.x-20,Hs.h+2.8,Hs.z,0x4a5058);                 // rooftop plant
  lBox(T.w+0.4,1.0,T.w+0.4,T.x,T.h+0.5,T.z,0x5e3e32);
  lBox(C.w+0.4,1.0,C.d+0.4,C.x,C.h+0.5,C.z,0x8f7f68);
  lBox(C.w-1,0.5,C.d-1,C.x,C.h+1.2,C.z,0xc7d3de,0.95);
  lBox(P.w+0.4,1.0,P.d+0.4,P.x,P.h+0.5,P.z,0x5a4a3e);
  // warm light spilling from the shop glass onto the pavement
  var spill=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.22,
   blending:THREE.AdditiveBlending,depthWrite:false});
  [[52+3.2,0,6,45,Math.PI/2],[0,-22.5-3.2,104,6,0]].forEach(function(s){
   var pl=new THREE.Mesh(new THREE.PlaneGeometry(s[2],s[3]),spill);
   pl.rotation.x=-Math.PI/2;pl.position.set(s[0],0.25,s[1]);pl.renderOrder=6;grp.add(pl);});
  // street lamps with the curved arm along Ekimae-dori (from the photos)
  [-14,2,18].forEach(function(z){
   lBox(0.45,9,0.45,57.5,4.5,z,0x6b5a48);
   var arm=lBox(0.3,0.3,2.6,57.5,9.2,z-1.1,0x6b5a48);arm.rotation.x=0.35;
   var lamp=new THREE.Mesh(new THREE.SphereGeometry(0.75,10,8),
    new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false}));
   lamp.position.set(57.5,8.8,z-2.2);lamp.renderOrder=9;grp.add(lamp);});
 })();
 // --- Susukino crossing, north corners (owner's photos, 2026-12) ---
 // NW: Keiai Building (Minami 4 Nishi 4-16; tenants by floor from shop
 // listings: McDonald's 1F, Jankara 4F, Jingisukan 5F, Hokkai
 // Shabu-Shabu 7F). Dark gridded block, floor signs across the south
 // face, the white TERAOKA board and LED screen on the corner bay under
 // the black "恵愛ビル" name band, and a lit billboard on the roof.
 // NE: corner building at Minami 4 Nishi 3-1 with the huge Asahi board on
 // the south face, the orange band under it, vertical shop signs on the
 // west face and the SAMTY board on the roof. The white clock monument
 // stands on the corner pavement. Heights follow the PLATEAU blocks
 // here (about 32m to the roof, 44m with the roof boards).
 // Names are drawn as plain lettering; no logos are reproduced.
 (function susukinoNorth(){
  var grp=new THREE.Group();grp.position.set(SUSU_C[0],0,SUSU_C[1]);grp.rotation.y=0.184;
  scene.add(grp); // local x = a (east along the grid), local z = b (south)
  function tex(wm,hm,draw){
   var W=Math.min(2048,Math.max(64,Math.round(wm*14))),H=Math.min(2048,Math.max(64,Math.round(hm*14)));
   var cv=document.createElement('canvas');cv.width=W;cv.height=H;
   var g=cv.getContext('2d'),kx=W/wm,ky=H/hm;
   var api={g:g,W:W,H:H,kx:kx,ky:ky,
    rect:function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*kx,H-(y+h)*ky,w*kx,h*ky);},
    text:function(t,x,y,size,c,font,align,maxW){g.fillStyle=c;g.textAlign=align||'center';
     g.textBaseline='middle';g.font=(font||'700')+' '+Math.round(size*ky)+'px sans-serif';
     if(maxW)g.fillText(t,x*kx,H-y*ky,maxW*kx);else g.fillText(t,x*kx,H-y*ky);},
    vtext:function(t,x,y0,step,size,c,font){var ch=t.split('');
     for(var i=0;i<ch.length;i++)api.text(ch[i],x,y0-i*step,size,c,font);}};
   draw(api,wm,hm);
   var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
  // window floors: dark frame, mullions, some rooms lit
  function windows(a,x0,x1,y0,y1,fl,col,seed,frame){
   a.rect(x0,y0,x1-x0,y1-y0,frame||'#22262c');
   for(var y=y0,r=0;y<y1-0.6;y+=fl,r++)
    for(var x=x0+0.25,c=0;x<x1-0.4;x+=col,c++){
     var w=Math.min(col-0.3,x1-0.25-x),k=(r*11+c*7+seed*5)%17,lit=k<6,dim=k>=6&&k<9;
     a.rect(x,y+0.45,w,fl-0.9,lit?'#f0c98e':(dim?'#6a6050':'#2c3540'));
     if(lit)a.rect(x,y+fl-1.0,w,0.3,'rgba(255,244,220,0.6)');}}
  function storefront(a,x0,x1,top,warm){
   a.rect(x0,0,x1-x0,top,'#1e1b19');
   for(var x=x0+0.3;x<x1-0.3;x+=2.8){var w=Math.min(2.4,x1-0.3-x);
    a.rect(x,0.3,w,top-1.3,warm||'#ffe2b2');
    a.rect(x,top*0.35,w,0.12,'rgba(90,64,40,0.4)');}
   a.rect(x0,top-0.9,x1-x0,0.9,'#141414');}
  function snowRoofTex(){
   var cv=document.createElement('canvas');cv.width=256;cv.height=256;
   var g=cv.getContext('2d');g.fillStyle='#a9bccd';g.fillRect(0,0,256,256);
   for(var i=0;i<900;i++){var v=150+((i*41)%70);
    g.fillStyle='rgb('+v+','+(v+12)+','+(v+28)+')';g.fillRect((i*59)%256,(i*83)%256,3,3);}
   g.fillStyle='rgba(70,88,106,0.55)';g.fillRect(30,40,60,30);g.fillRect(150,140,56,48);
   var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
  var roofMat=new THREE.MeshLambertMaterial({map:snowRoofTex(),transparent:true,opacity:0.97,depthWrite:true});
  function fMat(t){return wallMat(new THREE.MeshBasicMaterial({map:t,color:0xdfe5ec,
   transparent:true,opacity:0.98,depthWrite:true}));}
  // faces: [+x east, -x west, top, bottom, +z south, -z north]
  function faceBox(w,h,d,x,z,f,y0){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    [fMat(f.e),fMat(f.w),roofMat,roofMat,fMat(f.s),fMat(f.n)]);
   m.position.set(x,(y0||0)+h/2,z);m.renderOrder=7;grp.add(m);return m;}
  function lBox(w,h,d,x,y,z,color,op){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({color:color,transparent:true,opacity:op===undefined?0.97:op,depthWrite:true}));
   m.position.set(x,y,z);m.renderOrder=7;grp.add(m);return m;}
  function bulb(x,y,z){
   var m=new THREE.Mesh(new THREE.SphereGeometry(0.28,6,5),
    new THREE.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:0.95,depthWrite:false}));
   m.position.set(x,y,z);m.renderOrder=9;grp.add(m);}
  function board(w,h,x,y,z,ry,t){ // flat sign on a frame
   var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.98,depthWrite:true,side:THREE.DoubleSide}));
   m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=8;grp.add(m);return m;}

  // ================= NW: Keiai Building =================
  var K={a0:-39,a1:-18.5,b0:-59,b1:-34,h:32,bay:7.5};   // corner bay at the east end
  var kMainW=(K.a1-K.bay)-K.a0,kD=K.b1-K.b0;
  var FL=3.5; // 1F is taller (shop), floors above about 3.5m
  function floorY(n){return n===1?0:5.2+(n-2)*FL;}  // bottom of floor n
  var keiaiS=tex(kMainW,K.h,function(a,w,h){
   windows(a,0,w,5.2,h-1.2,FL,2.2,1);
   a.rect(0,h-1.2,w,1.2,'#191b1f');
   storefront(a,0,w,5.2);
   a.rect(0,3.9,w,1.3,'#202020');a.text("McDonald's",w*0.42,4.55,1.05,'#ffffff','700');
   // floor signs across the face (white / orange bands)
   function band(n,bg,txt,fg,sz){var y=floorY(n)+0.35;a.rect(0.4,y,w-0.8,FL-0.7,bg);
    a.rect(0.4,y,2.2,FL-0.7,'#111111');a.text(n+'F',1.5,y+(FL-0.7)/2,1.2,'#ffffff');
    a.text(txt,(w+2.6)/2,y+(FL-0.7)/2,sz||1.9,fg,'800','center',w-3.4);}
   band(4,'#ffffff','ジャンカラ','#e5162a',2.0);
   band(5,'#ff7a1c','夜空のジンギスカン','#ffffff',1.4);
   band(7,'#ffffff','北海しゃぶしゃぶ','#1d1d1d',1.4);});
  var keiaiBayS=tex(K.bay,K.h+3,function(a,w,h){
   a.rect(0,0,w,h,'#1e2126');
   storefront(a,0,w,5.2);a.rect(0,3.9,w,1.3,'#202020');a.text("McDonald's",w/2,4.55,1.0,'#ffffff');
   // small shop signs and the LED screen
   a.rect(0.4,5.6,w-0.8,2.6,'#ffcf3a');a.text('SABRO',w/2,6.9,1.2,'#1d1d1d','800');
   var gr=a.g.createLinearGradient(0,a.H-14.6*a.ky,0,a.H-8.6*a.ky);
   gr.addColorStop(0,'#0f6f5c');gr.addColorStop(0.5,'#38e0b0');gr.addColorStop(1,'#123c48');
   a.rect(0.2,8.4,w-0.4,6.4,'#0a0c0e');a.g.fillStyle=gr;a.g.fillRect(0.5*a.kx,a.H-14.5*a.ky,(w-1)*a.kx,5.9*a.ky);
   for(var i=0;i<5;i++)a.rect(1+i*1.5,10+((i*3)%4)*0.6,1.1,1.8,'rgba(255,255,255,0.55)');
   // the white TERAOKA board
   a.rect(0.2,15.2,w-0.4,14.4,'#f3f5f2');
   a.text('はかり・POS・eco',w/2,28.2,0.8,'#2c2c2c','600');
   a.rect(1.6,22.2,w-3.2,4.6,'#13a07c');
   for(var j=0;j<6;j++)a.rect(1.6+j*0.35,22.2+j*0.8,w-3.2-j*0.7,0.35,'#f3f5f2');
   a.text('TERAOKA',w/2,19.4,1.5,'#14866a','800');
   a.text('寺岡グループ',w/2,17.0,0.8,'#2c2c2c','600');
   // black name band on the crown
   a.rect(0,30.3,w,4.7,'#0c0d10');a.text('恵愛ビル',w/2,32.6,2.4,'#ffffff','800');});
  var keiaiE=tex(kD,K.h+3,function(a,w,h){  // Ekimae-dori side (south = left)
   windows(a,0,w,5.2,h-4.2,FL,2.3,4);a.rect(0,h-4.2,w,4.2,'#191b1f');
   storefront(a,0,w,5.2);a.rect(0,3.9,12,1.3,'#202020');a.text("McDonald's",6,4.55,1.0,'#ffffff');
   a.rect(3.7,15.4,2.3,14,'#ffffff');a.vtext('ジャンカラ',4.85,28.2,2.6,2.0,'#e5162a','800');
   a.rect(13,8.2,2,12,'#18a0d8');a.vtext('カラオケ',14,18.8,2.8,1.6,'#ffffff','800');});
  var keiaiBack=tex(kMainW,K.h,function(a,w,h){windows(a,0,w,0,h-1.2,FL,2.3,9,'#2a2d33');});
  var keiaiW=tex(kD,K.h,function(a,w,h){a.rect(0,0,w,h,'#3a3d42');
   for(var y=3;y<h;y+=FL)a.rect(0,y,w,0.12,'rgba(0,0,0,0.3)');});
  faceBox(kMainW,K.h,kD,K.a0+kMainW/2,(K.b0+K.b1)/2,{e:keiaiW,w:keiaiW,s:keiaiS,n:keiaiBack});
  faceBox(K.bay,K.h+3,kD,K.a1-K.bay/2,(K.b0+K.b1)/2,{e:keiaiE,w:keiaiW,s:keiaiBayS,n:keiaiW});
  lBox(kMainW+0.4,0.8,kD+0.4,K.a0+kMainW/2,K.h+0.4,(K.b0+K.b1)/2,0x24262a);
  lBox(kMainW-1.5,0.4,kD-1.5,K.a0+kMainW/2,K.h+1.0,(K.b0+K.b1)/2,0xc7d3de,0.95);  // snow
  lBox(8,4.5,6,-33,K.h+2.25,-53,0x2e3136);                                         // roof plant
  // roof billboard facing the crossing (green board, lamps on arms)
  var bbT=tex(16,8.5,function(a,w,h){
   var gr=a.g.createLinearGradient(0,0,a.W,0);gr.addColorStop(0,'#2f8a3c');gr.addColorStop(1,'#bfe0b0');
   a.g.fillStyle=gr;a.g.fillRect(0,0,a.W,a.H);
   a.text('やっぱり',3.2,6.6,1.3,'#ffffff','800');a.text('イナバ',3.6,4.6,2.2,'#ffffff','800');
   a.rect(7.4,1.6,7.6,5.6,'#e9f0e4');a.rect(7.9,2.1,6.6,4.6,'#8a9a8e');
   for(var i=0;i<8;i++)for(var j=0;j<3;j++)a.rect(8.1+i*0.8,4.6+j*0.6,0.5,0.5,'#f2c58a');
   a.text('100人乗っても大丈夫',11.2,0.9,0.75,'#1d3a22','800');
   a.text('イナバ物置',3.4,1.6,0.9,'#d41f2a','800');});
  var bbRy=0.35,bnx=Math.sin(bbRy),bnz=Math.cos(bbRy); // faces south-east, toward the crossing
  board(16,8.5,-29,K.h+3+4.6,-45,bbRy,bbT);
  [-6,0,6].forEach(function(o){
   lBox(0.35,4,0.35,-29+o*Math.cos(bbRy)-0.6*bnx,K.h+2+1.2,-45-o*Math.sin(bbRy)-0.6*bnz,0x3a3d42);});
  for(var bi=0;bi<7;bi++){var ox=-7+bi*2.33;
   bulb(-29+ox*Math.cos(bbRy)+1.6*bnx,K.h+3+9.4,-45-ox*Math.sin(bbRy)+1.6*bnz);}

  // ================= NE: Asahi / SAMTY corner =================
  var A={a0:19.5,a1:38,b0:-62,b1:-34,h:32};
  var aW=A.a1-A.a0,aD=A.b1-A.b0,BX=4.2; // board starts BX m from the west corner
  var asahiS=tex(aW,A.h,function(a,w,h){
   a.rect(0,0,w,h,'#2a2c31');
   windows(a,0,BX,4.2,h,3.4,1.4,2);
   storefront(a,0,w,4.2,'#fff0cf');
   // lower floors: pale facade with a lit shop sign
   a.rect(BX,4.2,w-BX,6.4,'#dcdcd6');
   for(var x=BX+0.5;x<w-0.6;x+=2.4)a.rect(x,5.1,1.9,1.8,'#9fb2c2');
   a.rect(BX+2.5,7.6,6,2.4,'#ff8fb0');a.text('PIA',BX+5.5,8.8,1.3,'#ffffff','800');
   // orange band
   a.rect(BX,10.6,w-BX,3.2,'#f3561d');
   a.text('“SUPER DRY”',BX+(w-BX)/2,12.2,2.0,'#ffffff','italic 800','center',w-BX-0.6);
   // the big board: gold field, silver can, lettering
   var gr=a.g.createLinearGradient(0,a.H-(h-0.4)*a.ky,0,a.H-14*a.ky);
   gr.addColorStop(0,'#ffcf1e');gr.addColorStop(0.5,'#ffe25a');gr.addColorStop(1,'#f5b70d');
   a.g.fillStyle=gr;a.g.fillRect(BX*a.kx,0,(w-BX)*a.kx,a.H-14*a.ky);
   for(var s2=0;s2<12;s2++)a.rect(BX,14.4+s2*1.35,w-BX,0.18,'rgba(255,255,255,0.28)');
   var cx0=BX+2.4,cw=7.2,cy0=15,ch=14.8;
   a.rect(cx0-0.2,cy0-0.2,cw+0.4,ch+0.4,'#8d8f92');
   var cg=a.g.createLinearGradient(cx0*a.kx,0,(cx0+cw)*a.kx,0);
   cg.addColorStop(0,'#a9adb2');cg.addColorStop(0.3,'#ffffff');cg.addColorStop(0.7,'#e6e8ea');cg.addColorStop(1,'#9a9ea3');
   a.g.fillStyle=cg;a.g.fillRect(cx0*a.kx,a.H-(cy0+ch)*a.ky,cw*a.kx,ch*a.ky);
   a.rect(cx0,cy0+ch-1.0,cw,1.0,'#9b9ea2');
   a.text('SUPER',cx0+cw/2,cy0+ch-2.4,0.9,'#c8102e','800');
   a.text('DRY',cx0+cw/2,cy0+ch-3.9,1.7,'#1d1d1d','800');
   a.text('Asahi',cx0+cw/2,cy0+ch-7.0,2.0,'#1d1d1d','italic 800');
   a.text('生',cx0+cw/2,cy0+ch-9.6,1.5,'#1d1d1d','800');
   a.text('スーパードライ',cx0+cw/2,cy0+2.2,0.8,'#c8102e','800');
   a.vtext('お酒は二十歳から',w-1.4,27,1.3,0.8,'#5a3a10','700');});
  var asahiW=tex(aD,A.h,function(a,w,h){  // Ekimae-dori side (north = left)
   windows(a,0,w,4.2,h,3.4,2.0,6);
   storefront(a,0,w,4.2,'#fff0cf');
   // docomo board (seen in the photos) and plain lit blades
   a.rect(w-4,13,2,13.6,'#ffffff');a.vtext('docomo',w-3,25.4,2.1,1.4,'#d4001a','800');
   [[w-7,'#ff5a7a',9,14],[w-10,'#54c8ff',6,16],[w-13,'#ffd76a',10,12]].forEach(function(v){
    a.rect(v[0]-1,v[2],2,v[3],v[1]);a.rect(v[0]-0.6,v[2]+0.4,1.2,v[3]-0.8,'rgba(255,255,255,0.35)');});});
  var asahiE=tex(aD,A.h,function(a,w,h){windows(a,0,w,0,h,3.4,2.4,8,'#30333a');});
  var asahiN=tex(aW,A.h,function(a,w,h){windows(a,0,w,0,h,3.4,2.4,12,'#30333a');});
  faceBox(aW,A.h,aD,(A.a0+A.a1)/2,(A.b0+A.b1)/2,{e:asahiE,w:asahiW,s:asahiS,n:asahiN});
  lBox(aW+0.4,0.8,aD+0.4,(A.a0+A.a1)/2,A.h+0.4,(A.b0+A.b1)/2,0x26282d);
  // the lower beige office building next door along Tsukisamu-dori
  var B={a0:38,a1:55.5,b0:-62,b1:-34,h:25};
  var begS=tex(B.a1-B.a0,B.h,function(a,w,h){a.rect(0,0,w,h,'#b9a58a');
   for(var y=4.6;y<h-1;y+=3.3){a.rect(0,y,w,0.5,'#cdbda2');
    for(var x=0.8;x<w-0.8;x+=3.1){var k=((y*7+x*3)|0)%9;a.rect(x,y+0.9,2.5,1.9,k<3?'#f0c98e':'#2f3a45');}}
   storefront(a,0,w,4.2);
   a.rect(1.4,6,2.2,17,'#ffffff');a.vtext('ベガスベガス',2.5,21.8,2.6,1.7,'#e5162a','800');
   a.rect(10,1.2,6,2.2,'#ff2d55');a.text('たばこ',13,2.3,1.1,'#ffffff','800');});
  var begE=tex(B.b1-B.b0,B.h,function(a,w,h){a.rect(0,0,w,h,'#a8957a');
   for(var y=4.6;y<h-1;y+=3.3)a.rect(0,y,w,0.4,'#c4b498');});
  faceBox(B.a1-B.a0,B.h,B.b1-B.b0,(B.a0+B.a1)/2,(B.b0+B.b1)/2,{e:begE,w:begE,s:begS,n:begE});
  lBox(B.a1-B.a0+0.4,0.8,B.b1-B.b0+0.4,(B.a0+B.a1)/2,B.h+0.4,(B.b0+B.b1)/2,0x8f7f68);
  lBox(B.a1-B.a0-1.5,0.4,B.b1-B.b0-1.5,(B.a0+B.a1)/2,B.h+1.0,(B.b0+B.b1)/2,0xc7d3de,0.95);
  lBox(aW-1.5,0.4,aD-1.5,(A.a0+A.a1)/2,A.h+1.0,(A.b0+A.b1)/2,0xc7d3de,0.95);
  // SAMTY board on the roof: black plinth, white box, lamps on top
  var sm={x:27.5,z:-44,w:14,d:10,y0:A.h+2.2,h:11};
  lBox(sm.w,2.2,sm.d,sm.x,A.h+1.1,sm.z,0x15161a);
  var smS=tex(sm.w,sm.h,function(a,w,h){a.rect(0,0,w,h,'#f6f7f8');
   for(var i=0;i<3;i++)a.rect(w/2-2.2+i*0.25,6.6+i*1.25,4.4,0.75,i===1?'#1fa3d8':'#16305a');
   a.text('SAMTY',w/2,3.0,3.0,'#16244a','800');});
  var smW=tex(sm.d,sm.h,function(a,w,h){a.rect(0,0,w,h,'#f6f7f8');
   a.text('SAMTY',w/2,3.0,2.4,'#16244a','800');
   for(var i=0;i<3;i++)a.rect(w/2-1.8+i*0.2,6.4+i*1.1,3.6,0.6,i===1?'#1fa3d8':'#16305a');});
  var smN=tex(sm.w,sm.h,function(a,w,h){a.rect(0,0,w,h,'#d8dbdf');});
  faceBox(sm.w,sm.h,sm.d,sm.x,sm.z,{e:smN,w:smW,s:smS,n:smN},sm.y0);
  for(var li=0;li<6;li++){bulb(sm.x-sm.w/2+1+li*2.6,sm.y0+sm.h+0.6,sm.z+sm.d/2+0.4);}
  for(var lj=0;lj<4;lj++){bulb(sm.x-sm.w/2-0.4,sm.y0+sm.h+0.6,sm.z-sm.d/2+1+lj*2.6);}
  // warm light spilling onto both pavements
  var spill=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.2,
   blending:THREE.AdditiveBlending,depthWrite:false});
  [[(K.a0+K.a1)/2,K.b1+2.5,K.a1-K.a0,5],[K.a1+2.5,(K.b0+K.b1)/2,5,kD],
   [(A.a0+A.a1)/2,A.b1+2.5,aW,5],[A.a0-2.5,(A.b0+A.b1)/2,5,aD]].forEach(function(s){
   var pl=new THREE.Mesh(new THREE.PlaneGeometry(s[2],s[3]),spill);
   pl.rotation.x=-Math.PI/2;pl.position.set(s[0],0.25,s[1]);pl.renderOrder=6;grp.add(pl);});

  // ============ clock monument on the corner pavement ============
  (function clockPole(){
   var px=16.8,pz=-32.6,white=0xeef0f2;
   lBox(1.6,0.6,1.6,px,0.3,pz,0xb8bcc2);
   lBox(0.7,11,0.7,px,5.5,pz,white);
   [-1,1].forEach(function(sd){         // two curved fins beside the post
    for(var k=0;k<5;k++){var y=2+k*2.1,off=0.7+Math.sin(k/4*Math.PI)*0.9;
     lBox(0.25,2.3,0.5,px+sd*off,y,pz,white);}});
   lBox(0.4,0.4,2.8,px,10.2,pz,white);
   function dial(dx,dz,ry){
    var cv=document.createElement('canvas');cv.width=cv.height=128;var g=cv.getContext('2d');
    function draw(){g.clearRect(0,0,128,128);g.fillStyle='#ffffff';g.beginPath();g.arc(64,64,60,0,6.29);g.fill();
     g.strokeStyle='#7a8088';g.lineWidth=6;g.stroke();g.fillStyle='#2a2e34';
     for(var i=0;i<12;i++){var an=i*Math.PI/6;g.fillRect(64+Math.sin(an)*48-2,64-Math.cos(an)*48-2,4,4);}
     var now=new Date(),ha=(now.getHours()%12+now.getMinutes()/60)*Math.PI/6,ma=now.getMinutes()*Math.PI/30;
     g.strokeStyle='#2a2e34';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(64,64);
     g.lineTo(64+Math.sin(ha)*30,64-Math.cos(ha)*30);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(64,64);
     g.lineTo(64+Math.sin(ma)*46,64-Math.cos(ma)*46);g.stroke();}
    draw();var t=new THREE.CanvasTexture(cv);t.image=cv;LIVE_CLOCKS.push({draw:draw,tex:t});
    var m=new THREE.Mesh(new THREE.CircleGeometry(0.95,20),
     new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    m.position.set(px+dx,10.4,pz+dz);m.rotation.y=ry;m.renderOrder=10;grp.add(m);}
   dial(-0.7,1.4,-0.5);dial(0.7,1.4,0.5);dial(-0.7,-1.4,Math.PI+0.5);dial(0.7,-1.4,Math.PI-0.5);})();
 })();

 // --- Green Buildings 1-3 (SE of the crossing): walls of lit signs ---
 // Bodies are hand-drawn at the PLATEAU centre/size/height (Claude
 // 22:25 facts) with sign-wall textures; HAND_GROUND drops the data
 // duplicates underneath. Signs are MeshBasic (bright at night);
 // light spills onto the pavement in front.
 (function susukinoGreen(){
  function signWall(W,H,base,rows,cols){ // rows of [text,bg,fg] over a wall
   return canvasTex(W,H,function(g){
    g.fillStyle=base;g.fillRect(0,0,W,H);
    for(var y=14;y<H-20;y+=44)for(var x=12;x<W-30;x+=42){
     g.fillStyle=((x*3+y)%5)?'rgba(28,36,46,0.85)':'rgba(255,226,178,0.95)';
     g.fillRect(x,y,30,28);}
    var top=H*0.06,rh=H*0.80/rows.length;
    rows.forEach(function(r,ri){
     var cw=(W*0.94)/r.length;
     r.forEach(function(c,ci){
      var x=W*0.03+ci*cw,y=top+ri*rh;
      g.fillStyle=c[1];g.fillRect(x+3,y+3,cw-6,rh-6);
      g.fillStyle=c[2];g.textAlign='center';g.textBaseline='middle';
      g.font='800 '+Math.min(rh*0.44,cw/Math.max(3,c[0].length)*1.55)+'px sans-serif';
      g.fillText(c[0],x+cw/2,y+rh/2,cw-10);});});
    if(cols)cols.forEach(function(c){ // vertical column [xShare,wShare,text,bg,fg]
     // optional c[5],c[6]: top/bottom share, so columns can stack
     var x=c[0]*W,w=c[1]*W,y0=(c[5]!=null?c[5]:0.05)*H,ch0=((c[6]!=null?c[6]:0.87)*H)-y0;
     g.fillStyle=c[3];g.fillRect(x,y0,w,ch0);
     g.fillStyle=c[4];g.textAlign='center';g.textBaseline='middle';
     var ch=c[2].split(''),step=ch0/(ch.length+0.6);
     g.font='800 '+Math.min(w*0.72,step*0.92)+'px sans-serif';
     ch.forEach(function(t,ti){g.fillText(t,x+w/2,y0+step*(ti+0.8));});});
   });}
  function winWall(base,accent){return canvasTex(512,512,function(g,W,H){
   g.fillStyle=base;g.fillRect(0,0,W,H);
   if(accent){g.fillStyle=accent;g.fillRect(0,0,W*0.42,H);} // beige tower part
   g.strokeStyle='rgba(0,0,0,0.22)';
   for(var y=0;y<H;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
   for(var y2=22;y2<H-36;y2+=58)for(var x=14;x<W-40;x+=54){
    g.fillStyle=((x*3+y2)%4)?'#2c3540':'#ffe2b2';g.fillRect(x,y2,40,38);}});}
  function spill(b,lx,lz,w,d,color){
   var p=bAt(b,lx,lz),geo=new THREE.PlaneGeometry(w,d);geo.rotateX(-Math.PI/2);
   var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:color||0xffd9a0,
    transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false}));
   m.position.set(p[0],0.25,p[1]);m.rotation.y=b.rot;m.renderOrder=6;scene.add(m);}
  // No.3: north face to the crossing, Sapporo Beer star board on top,
  // sign grid below, beige NE tower + green tile east face.
  var b3=BLD({cx:203.1,cz:398.9,w:53.4,d:35.2,h:36.9,rot:0.1844});
  faceBox(b3.w,b3.h,b3.d,b3.cx,b3.h/2,b3.cz,
   winWall('#3f6b52','#c9b498'),winWall('#5a6258'),winWall('#4c554e'),
   signWall(2048,1408,'#46523f',[
    [['★ 北海道は サッポロビール','#f7f5ee','#1c2a5e']],
    [['カラオケまねきねこ','#ffffff','#c0392b'],['Seicomart','#d22630','#ffffff']],
    [['プロミス','#f2c230','#1c2a5e'],['牛角','#ffffff','#222222'],['レイク','#1d7a3a','#ffffff']],
    [['ジンギスカン','#14161a','#ffd76a'],['居酒屋','#e8762a','#ffffff'],['BAR','#1c2a5e','#7fd1ff']],
    [['ラーメン','#c0272d','#ffffff'],['カラオケ','#7a2ea0','#ffffff'],['寿司','#f4f1e8','#222222']],
    [['NIKKA BAR','#14161a','#e8c87a'],['mister Donut','#1c1c1e','#e8323e']]],
    [[0.005,0.055,'カラオケ','#d22630','#ffffff']]),0x8a97a5);
  roofBox(b3,20,-12,8,2.5,8,0xf2f2f2); // white box on the tower
  spill(b3,-4,-21,44,6);
  // No.2: Maruhan vertical column west of the north face, sign grid,
  // Satudora / 7-Eleven at street level.
  var b2=BLD({cx:154.4,cz:403.8,w:20,d:26.6,h:37,rot:0.1785});
  faceBox(b2.w,b2.h,b2.d,b2.cx,b2.h/2,b2.cz,
   winWall('#6a6f66'),winWall('#6a6f66'),winWall('#5d625a'),
   signWall(640,1100,'#565e52',[
    [['カラオケ','#ffffff','#e5162a']],
    [['居酒屋','#ff7a1c','#ffffff']],
    [['ラーメン','#c0272d','#ffffff']],
    [['ネットカフェ','#1c4a9e','#ffffff']],
    [['サツドラ','#ffffff','#1d7a3a']],
    [['7-ELEVEN','#ffffff','#e8762a']]],
    [[0.02,0.17,'マルハン','#ffffff','#d22630',0.05,0.42],
     [0.02,0.17,'Fighters','#1c2a5e','#ffffff',0.44,0.68],
     [0.02,0.17,'酒食P','#f2c230','#222222',0.70,0.87]]),0x8a97a5);
  spill(b2,0,-16.5,20,5);
  // No.1: west face to Ekimae-dori - big lit screen, Kaikatsu CLUB,
  // MOULIN ROUGE, Ajikou on 1-2F. (West texture is the faceBox W face.)
  var b1=BLD({cx:147,cz:430.2,w:27.2,d:23.3,h:36.9,rot:0.1913});
  var screenTex=canvasTex(640,1024,function(g,W,H){
   g.fillStyle='#4c554e';g.fillRect(0,0,W,H);
   var gr=g.createLinearGradient(0,0,W,H*0.45);
   gr.addColorStop(0,'#18c8e8');gr.addColorStop(0.55,'#2a6ae0');gr.addColorStop(1,'#e83a9a');
   g.fillStyle=gr;g.fillRect(W*0.06,H*0.04,W*0.88,H*0.34);
   g.fillStyle='rgba(255,255,255,0.85)';
   g.beginPath();g.arc(W*0.72,H*0.16,52,0,6.29);g.fill();
   g.fillStyle='rgba(255,255,255,0.35)';
   for(var i=0;i<4;i++)g.fillRect(W*0.12,H*0.24+i*30,W*0.5,13);
   [['快活CLUB すすきの店','#26221f','#ffffff',0.44],
    ['MOULIN ROUGE','#a81f24','#ffffff',0.58],
    ['NIKKA BAR','#14161a','#e8c87a',0.72],
    ['あじこう','#f4f1e8','#222222',0.87]].forEach(function(r){
    g.fillStyle=r[1];g.fillRect(W*0.05,H*r[3],W*0.9,H*0.105);
    g.fillStyle=r[2];g.textAlign='center';g.textBaseline='middle';
    g.font='800 '+Math.min(H*0.062,W*0.9/Math.max(4,r[0].length)*1.55)+'px sans-serif';
    g.fillText(r[0],W/2,H*r[3]+H*0.052,W*0.86);});});
  faceBox(b1.w,b1.h,b1.d,b1.cx,b1.h/2,b1.cz,
   winWall('#5d625a'),screenTex,winWall('#4c554e'),winWall('#565e52'),0x8a97a5);
  spill(b1,-16.5,0,5,23,0xbfe0ff);
 })();
 // --- Susukino at night, Minami 4 to Minami 7 along Ekimae-dori ---
 // Claude 14:00 item 1. The crossing itself (NIKKA on the Susukino
 // Building, the big screen on Dai-1 Green Building, COCONO) is drawn
 // above; south of Minami 5 the street-front buildings were plain
 // PLATEAU boxes, so the avenue went dark. Each building below is a
 // real PLATEAU rect fronting Ekimae-dori (tools/real_near.js); its
 // position, size and turn are untouched. On the street face: a wall
 // of lit sign panels (MeshBasic, bright at night) and vertical
 // sleeve signs sticking out toward the street at both ends, plus
 // light spilling on the pavement. Street View could not be fetched
 // directly in this environment, so sign positions and colours were
 // checked against exterior photos instead (2026-12-17):
 //  - NICHIGEKI 5.4 BLD (Minami 5 Nishi 4 corner): two stacked pink
 //    LED screens on the Ekimae-dori face, a big red JOYSOUND wall
 //    on the Minami 5 face, black ground floor with white name.
 //    https://oogatavision-navi.jp/vision/sapporo/v01006/
 //  - NIKKA / KIRIN / マルハン at the crossing, vertical すすきのビル
 //    sleeve signs in green-white on both sides of the Susukino Bldg.
 //    https://www.sapporo.travel/night-view-guide/spot/cocono-susukino/
 //    https://www.pexels.com/photo/sapporo-s-iconic-susukino-district-at-night-31090875
 //  - (removed 2026-12-19: Dai-11 Green Building name not verified) Plaza 6-4 Building
 //    (Minami 6 Nishi 4), USEN.X Susukino 3rd (Minami 6 Nishi 3),
 //    Karaoke Manekineko Susukino Minami 6-jo: tenant buildings whose
 //    street faces are grids of tenant signs with vertical sleeves.
 //    http://susukino-sb.com/building/no11green.html
 //    http://susukino-sb.com/building/plaza64.html
 //    https://www.karaokemanekineko.jp/locations/hokkaido/sapporo/sapporo-susukino-minami-6jo-store
 // Panel text is a verified building/tenant name or a plain trade
 // word (カラオケ / 居酒屋 / ラーメン ...), as on the Green Buildings
 // above; no invented shop names, no photos pasted.
 (function susukinoNightSigns(){
  // one lit panel row texture: rows of [text,bg,fg], optional vertical
  // sleeve column at the left edge [text,bg,fg]
  function signWallTex(rows,sleeve){
   return canvasTex(768,1024,function(g,W,H){
    g.fillStyle='#23272e';g.fillRect(0,0,W,H);
    var x0=sleeve?W*0.16:0,top=H*0.03,rh=H*0.94/rows.length;
    rows.forEach(function(r,ri){
     var cw=(W-x0)*0.97/r.length;
     r.forEach(function(c,ci){
      var x=x0+(W-x0)*0.015+ci*cw,y=top+ri*rh;
      // lit panel colour only: the shop names / trade words were not
      // checked (owner 2026-12-19, 「第11グリーンビル」 does not exist
      // there), so no text is drawn on these walls
      g.fillStyle=c[1];g.fillRect(x+4,y+4,cw-8,rh-8);});});
    if(sleeve){g.fillStyle=sleeve[1];g.fillRect(6,H*0.03,W*0.13,H*0.94);}
   });}
  function sleeveTex(text,bg,fg){
   return canvasTex(192,1024,function(g,W,H){
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(10,10,W-20,H-20);
   });}
  // sleeve sign: vertical panel perpendicular to the street face,
  // centre 1.4 m out from the wall (inside the 3 m sign rule)
  function sleeve(b,face,along,y,h,text,bg,fg){
   var out=(face==='E'?1:-1),lx=out*(b.w/2+1.4),p=bAt(b,lx,along);
   var tex=sleeveTex(text,bg,fg);
   [0,Math.PI].forEach(function(d){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(2.8,h),
     neonMat(new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.FrontSide})));
    m.position.set(p[0],y,p[1]);m.rotation.y=b.rot+d;m.renderOrder=9;
    scene.add(m);SURFACE_HIDE.push(m);});}
  function spill(b,face,w){
   var out=(face==='E'?1:-1),p=bAt(b,out*(b.w/2+2.6),0);
   var geo=new THREE.PlaneGeometry(4.6,w*0.72);geo.rotateX(-Math.PI/2);
   var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffd9a0,
    transparent:true,opacity:0.16,blending:THREE.AdditiveBlending,depthWrite:false}));
   m.position.set(p[0],0.25,p[1]);m.rotation.y=b.rot;m.renderOrder=6;scene.add(m);}
  // thin Lambert facade panel behind each wall sign: the generic
  // PLATEAU bodies are merged geometry, so check_world cannot see a
  // solid for the sign to touch; the panel is that solid, flush with
  // the real street face (position/size of the building unchanged)
  function panel(b,face,along,y,w,h){
   var out=face==='E'?1:face==='W'?-1:0;
   var geo=(face==='E'||face==='W')?new THREE.BoxGeometry(0.4,h,w)
                                  :new THREE.BoxGeometry(w,h,0.4);
   var m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x23272e}));
   var p=(face==='E'||face==='W')?bAt(b,out*b.w/2,along)
                                 :bAt(b,along,-b.d/2);
   m.position.set(p[0],y,p[1]);m.rotation.y=b.rot;m.renderOrder=7;
   scene.add(m);return m;}
  function wallPanel(b,face,along,y,w,h,tex){
   panel(b,face,along,y,w,h);
   var f=bFace(b,face,along,0.32);
   var m=texPlane(tex,w,h,f.x,y,f.z,f.ry);neonMat(m.material);return m;}
  // [cx,cz,w,d,h,rot,face,rows,sleeveText,sleeveBg,sleeveFg]
  var B=[
   // west side, street face east (Minami 4-5, south of COCONO)
   // NICHIGEKI 5.4 BLD: pink screens east, JOYSOUND wall north (below)
   [105.4,490.5,22.1,27,36.5,0.1826,'E',
    [[['JOYSOUND','#c0272d','#ffffff']],
     [['カラオケ','#ff5fa2','#ffffff']],
     [['カラオケ','#ff8fc0','#7a1040']],
     [['PRINCE 5.4 BLD','#14161a','#ffffff']]],
    'JOYSOUND','#c0272d','#ffffff'],
   [93.1,539.1,10.2,21,38.4,0.1816,'E',
    [[['居酒屋','#e8762a','#ffffff'],['寿司','#f4f1e8','#222222']],
     [['カラオケ','#1c4a9e','#ffffff']],
     [['ラーメン','#ffffff','#c0272d'],['BAR','#14161a','#e8c87a']],
     [['ジンギスカン','#1d7a3a','#ffffff']]],
    '居酒屋','#e8762a','#ffffff'],
   [96.4,560.2,12.1,19.9,27.8,0.1925,'E',
    [[['スナック','#14161a','#ff8fc0'],['居酒屋','#ffffff','#222222']],
     [['焼肉','#8a1f1f','#ffd76a']],
     [['カラオケ','#7a2ea0','#ffffff'],['ラーメン','#f2c230','#222222']]],
    'スナック','#14161a','#ff8fc0'],
   // Plaza 6-4 Building side (Minami 6 Nishi 4)
   [96.7,596.3,13.3,27.1,38.3,0.1706,'E',
    [[['プラザ6・4','#ffffff','#1c2a5e']],
     [['ラウンジ','#14161a','#e8c87a'],['居酒屋','#c0272d','#ffffff']],
     [['カラオケ','#ffffff','#e5162a'],['寿司','#1c2a5e','#ffffff']],
     [['ジンギスカン','#e8762a','#ffffff']]],
    'プラザ6・4','#1c2a5e','#ffffff'],
   [100.4,612.1,12,18.8,17.6,0.1827,'E',
    [[['ラーメン','#c0272d','#ffffff']],
     [['居酒屋','#ffffff','#e8762a'],['BAR','#1c4a9e','#ffffff']]],
    'ラーメン','#c0272d','#ffffff'],
   [99.5,731.6,16.7,22.3,26.6,0.1718,'E',
    [[['カラオケ','#ffffff','#e5162a'],['居酒屋','#14161a','#ffd76a']],
     [['焼肉','#8a1f1f','#ffffff']],
     [['スナック','#7a2ea0','#ffffff'],['ラーメン','#f4f1e8','#c0272d']]],
    'カラオケ','#ffffff','#e5162a'],
   // east side, street face west
   // tenant building, Minami 5 Nishi 3 (name not verified, 2026-12-19)
   [155.6,484.5,24.1,21.5,27.2,0.1831,'W',
    [[['','#1d7a3a','#ffffff']],
     [['居酒屋','#ffffff','#c0272d'],['海鮮','#1c4a9e','#ffffff']],
     [['スナック','#14161a','#e8c87a'],['ラーメン','#e8762a','#ffffff']],
     [['ジンギスカン','#8a1f1f','#ffd76a']]],
    '','#1d7a3a','#ffffff'],
   [121.3,539.2,11.5,31.6,34.4,0.1806,'W',
    [[['カラオケ','#e5162a','#ffffff'],['居酒屋','#ffffff','#222222']],
     [['ジンギスカン','#14161a','#ffd76a'],['寿司','#f4f1e8','#222222']],
     [['ラーメン','#c0272d','#ffffff'],['BAR','#7a2ea0','#ffffff']],
     [['焼肉','#e8762a','#ffffff']]],
    'ジンギスカン','#14161a','#ffd76a'],
   // Karaoke Manekineko Susukino Minami 6-jo side
   [119.5,556.4,21.1,18.1,37.3,0.1816,'W',
    [[['カラオケまねきねこ','#ffffff','#e5162a']],
     [['カラオケ','#e5162a','#ffffff']],
     [['居酒屋','#ff7a1c','#ffffff'],['ラーメン','#1c2a5e','#ffffff']],
     [['スナック','#14161a','#ff8fc0']]],
    'まねきねこ','#ffffff','#e5162a'],
   [111.4,586.9,12.6,12.6,29.9,0.174,'W',
    [[['居酒屋','#c0272d','#ffffff']],
     [['カラオケ','#1c4a9e','#ffffff']],
     [['ラーメン','#ffffff','#222222']]],
    '居酒屋','#c0272d','#ffffff'],
   // USEN.X Susukino 3rd side (Minami 6 Nishi 3)
   [129.8,600.9,16.2,27.3,37.8,0.1836,'W',
    [[['USEN.X','#14161a','#ffffff']],
     [['BAR','#7a2ea0','#ffffff'],['居酒屋','#ffffff','#e8762a']],
     [['カラオケ','#e5162a','#ffffff'],['ジンギスカン','#1d7a3a','#ffffff']],
     [['ラーメン','#f2c230','#222222']]],
    'USEN.X','#14161a','#ffffff'],
   [139.6,660,16.5,15.5,39.2,0.1666,'W',
    [[['居酒屋','#e8762a','#ffffff'],['寿司','#ffffff','#222222']],
     [['カラオケ','#ffffff','#1c4a9e']],
     [['焼肉','#8a1f1f','#ffd76a'],['BAR','#14161a','#7fd1ff']]],
    '焼肉','#8a1f1f','#ffffff'],
   [131.2,686.8,12,25.8,30.1,0.1792,'W',
    [[['ラーメン','#c0272d','#ffffff'],['居酒屋','#ffffff','#222222']],
     [['ジンギスカン','#14161a','#ffd76a']],
     [['カラオケ','#7a2ea0','#ffffff'],['スナック','#e8762a','#ffffff']]],
    'ラーメン','#ffffff','#c0272d'],
   [101.3,755.4,11.6,23,31.9,0.1837,'E',
    [[['カラオケ','#ffffff','#e5162a']],
     [['居酒屋','#1d7a3a','#ffffff'],['ラーメン','#c0272d','#ffffff']],
     [['BAR','#14161a','#e8c87a']]],
    'カラオケ','#e5162a','#ffffff']
  ];
  // Not drawn since 2026-12-19: the names and trade words on these walls
  // were not checked (owner: 「こんなところにそんなビルないぞ」), and the
  // flat walls, fitted to a rectangle, floated off or cut through the
  // real PLATEAU shapes (the jumbled strips near Kaikatsu CLUB).
  var DRAW_STREET_SIGN_WALLS=false;
  if(DRAW_STREET_SIGN_WALLS)B.forEach(function(r){
   var b=BLD({cx:r[0],cz:r[1],w:r[2],d:r[3],h:r[4],rot:r[5]}),face=r[6];
   var wallH=Math.min(b.h-5,27),wallW=b.d*0.94;
   wallPanel(b,face,0,3.5+wallH/2,wallW,wallH,signWallTex(r[7],null));
   var sh=Math.min(b.h-8,20);
   if(!(b.cz>720&&face==='E')){ // sleeves here hit the nets hotel block in check_attach
    sleeve(b,face,-b.d/2+1.6,4+sh/2,sh,r[8],r[9],r[10]);
    sleeve(b,face,b.d/2-1.6,4+sh/2,sh,r[8],r[9],r[10]);}
   spill(b,face,b.d*0.9);
  });
  // (the red JOYSOUND north wall was removed 2026-12-19: no source
  // shows it; the vision source names the building 日劇ビル only)
  var nb=BLD({cx:105.4,cz:490.5,w:22.1,d:27,h:36.5,rot:0.1826});
  // Large visions (glowing colour planes, slow colour change in
  // fxFrame; no photo pasted, no light added). Positions/sizes follow
  // the drawn sign faces checked against exterior photos (Street
  // View cannot be fetched directly here):
  //  - PRINCE 5.4 BLD (formal name on the building; Minami 5 Nishi 4):
  //    two stacked pink LED screens on the Ekimae-dori face.
  //    https://oogatavision-navi.jp/vision/sapporo/v01006/
  //  - Dai-1 Green Building west face: the big screen over the
  //    Kaikatsu CLUB / MOULIN ROUGE signs.
  //  - Dai-2 Green Building north face: screen over the upper sign
  //    grid facing the crossing.
  var pv=bFace(nb,'E',0,0.55);visionPlane(20,12,pv.x,17,pv.z,pv.ry,1.7);
  var g1=BLD({cx:147,cz:430.2,w:27.2,d:23.3,h:36.9,rot:0.1913});
  var gv=bFace(g1,'W',0,0.3);visionPlane(19,11,gv.x,29,gv.z,gv.ry,3.4);
  var g2=BLD({cx:154.4,cz:403.8,w:20,d:26.6,h:37,rot:0.1785});
  var gw=bFace(g2,'N',0,0.3);visionPlane(16,9,gw.x,28,gw.z,gw.ry,5.1);
 })();
 // --- large commercial facilities reachable from the underground ---
 // Direct connections confirmed on official pages: PARCO (Odori Sta.),
 // Marui Imai / Mitsukoshi (underground entrances), moyuk SAPPORO
 // (Pole Town B2), Stellar Place / Daimaru (station podium, above),
 // Tanukikoji arcade (Pole Town exit), COCONO SUSUKINO (above).
 function shopBuilding(w,h,d,x,z,base,win,cols,rows,sign,signBg,signFg){
  var tex=facadeTex(w,h,base,win,cols,rows,0.55);
  texBox(w,h,d,x,h/2,z,tex,0x4c5864);
  lmBox(w+2,1.4,d+2,x,h+0.7,z,0xc4d0dc,0.88);         // snow roof
  lmBox(w*0.6,1.8,6,x,7.5,z-d/2-2.5,0x2e3944);           // entrance canopy (north)
  var ent=new THREE.Mesh(new THREE.PlaneGeometry(w*0.66,6.4),
   new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.85,depthWrite:false}));
  ent.position.set(x,3.4,z-d/2-0.4);ent.rotation.y=Math.PI;ent.renderOrder=9;scene.add(ent);
  if(sign){
   signPlane(sign,Math.min(w*0.55,42),7,x-0.183*(d/2+0.4),h-5,z-0.983*(d/2+0.4),Math.PI+0.184,signBg,signFg);
   signPlane(sign,Math.min(d*0.5,32),7,x-0.983*(w/2+0.4),h-5,z+0.183*(w/2+0.4),-Math.PI/2+0.184,signBg,signFg);}}
 // Sapporo PARCO (Minami 1 Nishi 3, B2-8F, directly connected to Odori
 // Sta.). Position/size from the landmark registry (PLATEAU). From
 // photos (official site / public exterior photos, checked 2026-12-11):
 // cream small-tile walls covered in a grid of studs, almost no
 // windows, a dark blue-grey metal parapet band, bronze-framed glass
 // shopfronts on the ground floors, and at the south-west corner four
 // horizontal glass bands split by dark spandrels with a tiled fin
 // pillar on the corner itself. PARCO letters (only the A red) sit at
 // 2-3F on the south and west faces; the white rooftop block at the
 // south-west carries the letters on its south face over a dark
 // louver band, and a thin black sign board faces west behind it.
 (function parco(){
  var f=LM('parco'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function tileTex(){
   return canvasTex(1024,640,function(g){
    g.fillStyle='#e6dfd0';g.fillRect(0,0,1024,640);
    g.strokeStyle='rgba(168,156,132,0.35)';g.lineWidth=1;
    for(var ty=0;ty<640;ty+=16){g.beginPath();g.moveTo(0,ty);g.lineTo(1024,ty);g.stroke();}
    for(var tx=0;tx<1024;tx+=32){g.beginPath();g.moveTo(tx,0);g.lineTo(tx,640);g.stroke();}
    for(var y=64;y<470;y+=34)for(var x=26;x<1010;x+=34){
     g.fillStyle='rgba(120,110,92,0.55)';
     g.beginPath();g.arc(x,y+2,4.5,0,Math.PI*2);g.fill();
     g.fillStyle='rgba(255,252,244,0.9)';
     g.beginPath();g.arc(x-1,y,4,0,Math.PI*2);g.fill();}
    g.fillStyle='#39434e';g.fillRect(0,0,1024,40);
    g.fillStyle='rgba(255,255,255,0.16)';g.fillRect(0,40,1024,6);
    g.fillStyle='rgba(52,66,80,0.92)';
    [70,150,830,920].forEach(function(sx){
     g.fillRect(sx,120,54,20);g.fillRect(sx,210,54,20);g.fillRect(sx,300,54,20);});
    g.fillStyle='#4a3a2e';g.fillRect(0,472,1024,168);
    g.fillStyle='#5d4a38';g.fillRect(0,472,1024,26);
    for(var e=0;e<8;e++){
     var gx=e*128+12;
     g.fillStyle='rgba(255,230,190,0.97)';g.fillRect(gx,512,104,112);
     g.fillStyle='rgba(90,70,50,0.85)';
     g.fillRect(gx+48,512,8,112);g.fillRect(gx,560,104,6);
     g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(gx+8,520,26,96);}
    g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(0,628,1024,12);});}
  var glassTex=canvasTex(512,640,function(g){
   for(var r=0;r<4;r++){
    var y=r*160;
    var gr=g.createLinearGradient(0,y,0,y+104);
    gr.addColorStop(0,'#8fb4c4');gr.addColorStop(0.5,'#5d7f92');gr.addColorStop(1,'#42586a');
    g.fillStyle=gr;g.fillRect(0,y,512,104);
    g.fillStyle='rgba(255,240,210,0.55)';g.fillRect(30,y+18,180,34);
    g.fillStyle='rgba(30,40,52,0.9)';
    for(var m=0;m<=8;m++)g.fillRect(m*64-3,y,6,104);
    g.fillStyle='#232d38';g.fillRect(0,y+104,512,56);
    g.fillStyle='rgba(255,255,255,0.14)';g.fillRect(0,y+104,512,5);}});
  faceBox(w,h,d,cx,h/2,cz,tileTex(),tileTex(),tileTex(),tileTex(),0x8f979e);
  roofSnow(w-1,d-1,cx,h+0.15,cz,'#7e8894',3); // PARCO roof: blue-grey membrane (aerial)
  var gs=P(-w/2+15,d/2+0.35);
  texPlane(glassTex,26,17,gs[0],h-9.5,gs[1],0.184);
  var gw=P(-w/2-0.35,d/2-7);
  texPlane(glassTex,12,17,gw[0],h-9.5,gw[1],-Math.PI/2+0.184);
  var cp=P(-w/2+0.6,d/2-0.6);
  lmBox(3.2,h-8,3.2,cp[0],(h-8)/2+8,cp[1],0xd8cfba,0.98);
  function parcoSignTex(bg,fg){
   return canvasTex(1024,256,function(g){
    g.fillStyle=bg;g.fillRect(0,0,1024,256);
    g.textAlign='left';g.font='300 185px sans-serif';
    var word='PARCO',x=96;
    for(var i=0;i<word.length;i++){
     g.fillStyle=(word[i]==='A')?'#d22630':fg;
     g.fillText(word[i],x,190);x+=g.measureText(word[i]).width+10;}});}
  var ls=P(6,d/2+0.45);
  texPlane(parcoSignTex('rgba(0,0,0,0)','#7e8287'),24,6,ls[0],12.5,ls[1],0.184);
  // Photo audit 2026-12-16: PARCO letters at two places on the south
  // face (corner side and east side), not one.
  var ls2=P(-w/2+14,d/2+0.45);
  texPlane(parcoSignTex('rgba(0,0,0,0)','#7e8287'),20,5,ls2[0],12.5,ls2[1],0.184);
  var lw=P(-w/2-0.45,-2);
  texPlane(parcoSignTex('rgba(0,0,0,0)','#7e8287'),24,6,lw[0],12.5,lw[1],-Math.PI/2+0.184);
  var bannerTex=canvasTex(384,256,function(g){
   // Photo audit: white upper half, pink lower half.
   g.fillStyle='#ffffff';g.fillRect(0,0,384,128);
   g.fillStyle='#e7549a';g.fillRect(0,128,384,128);
   g.textAlign='center';g.font='700 52px sans-serif';
   g.fillStyle='#e7549a';g.fillText('Welcome',192,84);
   g.fillStyle='#ffffff';g.fillText('to PARCO',192,196);});
  var bn=P(w/2-11,d/2+0.45);
  texPlane(bannerTex,13,8.5,bn[0],16,bn[1],0.184);
  var rbw=w*0.56,rbd=d*0.46,rbh=8;
  var rp=P(-w/2+rbw/2+3,d/2-rbd/2-2);
  var roofSignTex=canvasTex(1024,320,function(g){
   g.fillStyle='#f2f0ea';g.fillRect(0,0,1024,320);
   g.textAlign='left';g.font='300 190px sans-serif';
   var word='PARCO',x=110;
   for(var i=0;i<word.length;i++){
    g.fillStyle=(word[i]==='A')?'#d22630':'#8a8d90';
    g.fillText(word[i],x,205);x+=g.measureText(word[i]).width+10;}
   g.fillStyle='#3a4046';g.fillRect(0,248,1024,72);
   g.fillStyle='rgba(255,255,255,0.22)';
   for(var l=0;l<4;l++)g.fillRect(0,258+l*16,1024,4);});
  var plainTex=canvasTex(256,256,function(g){
   g.fillStyle='#d9d7d0';g.fillRect(0,0,256,256);
   g.strokeStyle='rgba(150,146,136,0.5)';
   for(var ty=0;ty<256;ty+=32){g.beginPath();g.moveTo(0,ty);g.lineTo(256,ty);g.stroke();}});
  faceBox(rbw,rbh,rbd,rp[0],h+rbh/2,rp[1],
   plainTex,plainTex,roofSignTex,plainTex,0xaab2ba);
  var bp=P(-w/2+7,-2);
  texPlane(parcoSignTex('#26221f','#e8e6e0'),20,5,bp[0],h+4.5,bp[1],-Math.PI/2+0.184);
  texPlane(parcoSignTex('#26221f','#e8e6e0'),20,5,bp[0],h+4.5,bp[1],Math.PI/2+0.184);
  lmBox(0.6,5,0.6,bp[0],h+1,bp[1],0x3a3f45,0.97);
  var ph=P(w/2-9,-d/2+8);
  lmBox(13,4,11,ph[0],h+2,ph[1],0xe4e1d8,0.97);
  roofBox(BLD('parco'),12,-12,14,2.6,8,0x6a727c);
  roofBox(BLD('parco'),-6,-14,10,2.2,7,0x7a828c);
 })();
 // North Pacific Bank head office (Odori Nishi 3). From photos:
 // a tall slab of horizontal bands with dark vertical joints,
 // over a stone podium with vertical pleats.
 (function hokuyo(){
  var cx=42,cz=-270; // Odori Nishi 3, NE corner of Odori x Ekimae-dori (OSM 71x67, 96m)
  var podTex=canvasTex(1024,256,function(g){
   g.fillStyle='#d8d2c4';g.fillRect(0,0,1024,256);
   for(var c=0;c<28;c++){
    var gr=g.createLinearGradient(c*37,0,c*37+37,0);
    gr.addColorStop(0,'#b0a894');gr.addColorStop(0.5,'#e6e0d0');
    gr.addColorStop(1,'#98907c');
    g.fillStyle=gr;g.fillRect(c*37,30,37,226);}
   g.fillStyle='#3a4a56';g.fillRect(60,150,300,106);
   g.fillStyle='rgba(255,232,190,0.95)';g.fillRect(80,170,260,70);
   g.fillStyle='#39434e';g.textAlign='left';
   g.font='700 34px sans-serif';g.fillText('北洋銀行',36,34);});
  faceBox(66,14,62,cx,7,cz,podTex,podTex,podTex,podTex,0xb9c2ca);
  lmBox(68,1.2,64,cx,14.6,cz,0x9aa0a4,0.92); // Hokuyo podium roof: grey (aerial)
  var towerTex=canvasTex(768,1024,function(g){
   g.fillStyle='#cfd4d2';g.fillRect(0,0,768,1024);
   for(var r=0;r<18;r++){
    g.fillStyle=(r%4===1)?'rgba(255,240,210,0.95)':'rgba(110,150,165,0.92)';
    g.fillRect(18,r*56+16,732,30);
    g.fillStyle='#eef0ee';g.fillRect(0,r*56+46,768,10);}
   g.fillStyle='#2e3438';
   for(var f=0;f<=4;f++)g.fillRect(f*188-4,0,9,1024);});
  faceBox(56,82,52,cx,14+41,cz,towerTex,towerTex,towerTex,towerTex,0x9aa4ac);
  lmBox(58,1.4,54,cx,96.7,cz,0x7d848a,0.95); // Hokuyo tower roof: dark grey (aerial)
  lmBox(20,3,14,cx-10,98.9,cz-8,0x6a727c,0.95); // rooftop plant
 })();
 // Sapporo Mitsukoshi (Minami 1 Nishi 3, B2-10F + rooftop plaza).
 // Position/size from the landmark registry (OSM footprint). From
 // photos (official site / public exterior photos, checked 2026-12-11):
 // beige walls covered floor to roof in half-round vertical ribs whose
 // tops arch together under dark slit openings, almost no windows; a
 // vertical blue glass strip at the south-east corner; brown stone
 // ground floor with arched transom windows; red vertical MITSUKOSHI
 // signs at the north end of the east face and the west end of the
 // south face; and over the south-east corner a slim beige shaft
 // carrying the white sign cube with the red round mark.
 (function mitsukoshi(){
  var f=LM('mitsukoshi'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function pleatTex(cols){
   return canvasTex(1024,640,function(g){
    g.fillStyle='#c4b49a';g.fillRect(0,0,1024,640);
    var cw=1024/cols;
    for(var c=0;c<cols;c++){
     var x=c*cw;
     var gr=g.createLinearGradient(x,0,x+cw,0);
     gr.addColorStop(0,'#9a8870');gr.addColorStop(0.35,'#d8cbb2');
     gr.addColorStop(0.62,'#c4b49a');gr.addColorStop(1,'#8a7860');
     g.fillStyle=gr;g.fillRect(x,34,cw,478);
     g.fillStyle='rgba(52,44,32,0.88)';
     g.fillRect(x+cw*0.46,58,cw*0.09,300);}
    g.fillStyle='#c9b48e';g.fillRect(0,0,1024,34);
    for(var a=0;a<cols;a++){
     g.fillStyle='rgba(52,44,32,0.9)';
     g.beginPath();g.arc(a*cw+cw/2,40,cw*0.30,Math.PI,0);g.fill();
     g.strokeStyle='rgba(255,246,226,0.5)';g.lineWidth=3;
     g.beginPath();g.arc(a*cw+cw/2,40,cw*0.30,Math.PI*1.15,Math.PI*1.6);g.stroke();}
    g.fillStyle='rgba(90,72,50,0.55)';g.fillRect(0,506,1024,8);
    g.fillStyle='#5a4632';g.fillRect(0,514,1024,126);
    for(var e=0;e<cols;e++){
     var gx=e*cw+cw*0.14,gwid=cw*0.72;
     g.fillStyle='rgba(52,60,66,0.95)';
     g.beginPath();
     g.moveTo(gx,632);g.lineTo(gx,566);
     g.arc(gx+gwid/2,566,gwid/2,Math.PI,0);
     g.lineTo(gx+gwid,632);g.closePath();g.fill();
     g.fillStyle='rgba(90,70,48,0.9)';
     g.fillRect(gx+gwid/2-3,540,6,92);
     g.fillRect(gx,584,gwid,5);}
    g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(0,632,1024,8);});}
  var glassTex=canvasTex(256,640,function(g){
   g.fillStyle='#3d5a70';g.fillRect(0,0,256,640);
   for(var r=0;r<20;r++)for(var c=0;c<4;c++){
    var lit=((r*5+c*3)%7===0);
    g.fillStyle=lit?'rgba(255,240,210,0.95)':'rgba(150,190,215,0.85)';
    g.fillRect(c*64+4,r*32+3,56,26);}
   g.fillStyle='rgba(24,34,44,0.9)';
   for(var m=0;m<=4;m++)g.fillRect(m*64-2,0,4,640);});
  faceBox(w,h,d,cx,h/2,cz,pleatTex(22),pleatTex(16),pleatTex(22),pleatTex(22),0x9a8870);
  roofSnow(w-1,d-1,cx,h+0.15,cz,'#8a7a66',5); // Mitsukoshi roof: warm beige-brown (aerial)
  var gs=P(w/2-7,d/2+0.35);
  texPlane(glassTex,10,h-6,gs[0],h/2+1,gs[1],0.184);
  var bannerTex=canvasTex(128,900,function(g){
   g.fillStyle='#c0272d';g.fillRect(0,0,128,900);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='700 74px sans-serif';
   var word='MITSUKOSHI';
   for(var k=0;k<word.length;k++)g.fillText(word[k],64,96+k*86);});
  var be=P(w/2+0.45,-d/2+5);
  texPlane(bannerTex,4.2,29,be[0],h/2+2,be[1],Math.PI/2+0.184);
  var bs=P(-w/2+5,d/2+0.45);
  texPlane(bannerTex,4.2,29,bs[0],h/2+2,bs[1],0.184);
  var norenTex=canvasTex(256,256,function(g){
   g.fillStyle='#a51f26';g.fillRect(0,0,256,256);
   g.fillStyle='#f6f4ee';g.beginPath();g.arc(128,112,74,0,Math.PI*2);g.fill();
   g.fillStyle='#a51f26';g.textAlign='center';
   g.font='900 92px sans-serif';g.fillText('越',128,148);
   g.fillStyle='#f6f4ee';g.font='700 34px sans-serif';
   g.fillText('三越',128,228);});
  var nn=P(-6,d/2+0.45);
  texPlane(norenTex,2.4,4.5,nn[0],5.5,nn[1],0.184); // small red hanging banner (photo)
  var tp=P(w/2-7,d/2-7);
  var shaftTex=canvasTex(256,512,function(g){
   g.fillStyle='#c4b49a';g.fillRect(0,0,256,512);
   for(var c=0;c<6;c++){
    var gr=g.createLinearGradient(c*43,0,c*43+43,0);
    gr.addColorStop(0,'#a8906c');gr.addColorStop(0.4,'#e9ddc4');gr.addColorStop(1,'#9a8262');
    g.fillStyle=gr;g.fillRect(c*43,60,43,452);}
   g.fillStyle='#3a3428';g.fillRect(0,0,256,60);
   for(var s=0;s<5;s++){g.fillStyle='rgba(255,240,210,0.9)';
    g.fillRect(18+s*48,16,30,30);}});
  faceBox(9,10,9,tp[0],h+5,tp[1],shaftTex,shaftTex,shaftTex,shaftTex,0x9a8870);
  var markTex=canvasTex(384,320,function(g){
   // Photo audit: red disc with a white character (was inverted).
   g.fillStyle='#f6f4ee';g.fillRect(0,0,384,320);
   g.fillStyle='#c0272d';
   g.beginPath();g.arc(192,160,118,0,Math.PI*2);g.fill();
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='900 138px sans-serif';g.fillText('越',192,212);});
  faceBox(10.5,8,10.5,tp[0],h+14,tp[1],markTex,markTex,markTex,markTex,0xb9c2ca);
  lmBox(11,0.7,11,tp[0],h+18.3,tp[1],0xdfe7ef,0.85);
  var ph=P(-w/2+11,-4);
  lmBox(14,4.5,12,ph[0],h+2.2,ph[1],0xc4b49a,0.97);
  roofBox(BLD('mitsukoshi'),-8,-13,16,2.6,8,0x7a6c58);
  roofBox(BLD('mitsukoshi'),14,-12,11,2.2,7,0x8a7c66);
 })();
 // Marui Imai Sapporo (Minami 1 Nishi 2, Odori-kan 10F, Aurora Town B2).
 // From photos: white pleated walls (vertical ribs, narrow dark slits),
 // a dark glass band under the roof, a glass corner at the north-west,
 // and the white rooftop tower with the red wave mark.
 (function maruiImai(){
  var f=LM('maruiImai'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function pleatTex(cols){
   return canvasTex(1024,640,function(g){
    g.fillStyle='#e9e7e0';g.fillRect(0,0,1024,640);
    var cw=1024/cols;
    for(var c=0;c<cols;c++){
     var x=c*cw;
     var gr=g.createLinearGradient(x,0,x+cw,0);
     gr.addColorStop(0,'#cfccc2');gr.addColorStop(0.35,'#f2f0e9');
     gr.addColorStop(0.8,'#e2dfd5');gr.addColorStop(1,'#b9b5a9');
     g.fillStyle=gr;g.fillRect(x,64,cw,486);
     g.fillStyle='rgba(40,48,58,0.92)';
     g.fillRect(x+cw*0.44,84,cw*0.13,446);}
    g.fillStyle='#2c3540';g.fillRect(0,0,1024,64);       // top glass band
    for(var m=0;m<32;m++){g.fillStyle=(m%5===2)?'rgba(255,214,150,0.95)':'rgba(120,150,175,0.55)';
     g.fillRect(m*32+3,8,26,48);}
    g.fillStyle='#3a3f45';g.fillRect(0,550,1024,90);     // ground floor
    for(var e=0;e<cols;e++){g.fillStyle=(e%3===1)?'rgba(255,224,170,0.97)':'rgba(90,105,120,0.9)';
     g.fillRect(e*cw+cw*0.15,566,cw*0.7,64);}
    g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(0,628,1024,12);});}
  var glassTex=canvasTex(256,640,function(g){
   g.fillStyle='#33424f';g.fillRect(0,0,256,640);
   for(var r=0;r<10;r++)for(var c=0;c<4;c++){
    var lit=((r*7+c*3)%5)<2;
    g.fillStyle=lit?'rgba(255,216,155,0.97)':'rgba(105,135,160,0.75)';
    g.fillRect(c*64+4,r*64+4,56,56);}
   g.fillStyle='rgba(255,240,210,0.98)';g.fillRect(20,560,216,70);});
  faceBox(w,h,d,cx,h/2,cz,pleatTex(13),pleatTex(10),pleatTex(13),pleatTex(14),0x5c665e);
  roofSnow(w-1,d-1,cx,h+0.15,cz,'#a39a8c',7); // Marui Imai roof: pale warm grey (aerial)
  var ph=P(14,8);lmBox(22,6,16,ph[0],h+3,ph[1],0xe4e1d8,0.97); // penthouse
  var lat=P(2,-4);lmBox(26,5,14,lat[0],h+2.5,lat[1],0x8a6f4d,0.97); // lattice box
  // glass corner, north-west (Odori / Nishi 2 side)
  var gn=P(-w/2+7,-d/2-0.35);
  texPlane(glassTex,14,37,gn[0],20.5,gn[1],Math.PI+0.184);
  var gw=P(-w/2-0.35,-d/2+7);
  texPlane(glassTex,14,37,gw[0],20.5,gw[1],-Math.PI/2+0.184);
  // Photo audit 2026-12-16: no orange banner on the north face;
  // a white vertical sign with red letters at its east end instead
  // (drawn below with the west vertical sign's texture).
  // vertical white sign, west face
  var vertTex=canvasTex(128,1024,function(g){
   g.fillStyle='#f4f2ec';g.fillRect(0,0,128,1024);
   g.fillStyle='#c0272d';g.textAlign='center';
   g.font='700 44px sans-serif';
   g.save();g.translate(64,512);g.rotate(Math.PI/2);
   g.fillText('marui imai  marui imai',0,16);g.restore();
   g.fillRect(34,18,60,14);g.fillRect(34,48,60,14);});
  var vs=P(-w/2-0.4,10);
  texPlane(vertTex,4.5,31,vs[0],20,vs[1],-Math.PI/2+0.184);
  var vn=P(w/2-5,-d/2-0.4);
  texPlane(vertTex,4.5,31,vn[0],20,vn[1],Math.PI+0.184);
  // rooftop tower: white pillar + cube with the red wave mark
  function logoTex(label){
   return canvasTex(512,420,function(g){
    g.fillStyle='#f6f5f1';g.fillRect(0,0,512,420);
    g.strokeStyle='#d22630';g.lineWidth=42;g.lineCap='round';
    g.beginPath();
    for(var i=0;i<3;i++){var x=110+i*105;
     g.moveTo(x,250);g.quadraticCurveTo(x+52,60,x+104,250);}
    g.stroke();
    g.fillStyle='#d22630';g.textAlign='center';
    g.font='700 74px sans-serif';g.fillText(label,256,360);});}
  var tp=P(-w/2+11,-d/2+11);
  lmBox(9,11,9,tp[0],h+5.5,tp[1],0xf0eee8,0.98);
  // Photo audit: west face reads 丸井今井, north face marui imai.
  faceBox(17,14,17,tp[0],h+18,tp[1],
   logoTex('marui imai'),logoTex('丸井今井'),
   logoTex('丸井今井'),logoTex('marui imai'),0x9aa4ac);
  lmBox(17.6,0.8,17.6,tp[0],h+25.4,tp[1],0xdfe7ef,0.85);
 })();
 // PIVOT CROSS (Minami 1 Nishi 2, B2-8F, ex-IKEUCHI ZONE).
 // Position/size from the landmark registry (OSM). White-based
 // exterior (checked 2026-12-11): pale panel walls with horizontal
 // window bands, glass shopfronts at street level, name sign on top.
 (function pivotCross(){
  var f=LM('pivotCross'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function faceTex(){
   return canvasTex(768,640,function(g){
    g.fillStyle='#eceae4';g.fillRect(0,0,768,640);
    g.strokeStyle='rgba(170,166,156,0.5)';g.lineWidth=2;
    for(var tx=0;tx<768;tx+=64){g.beginPath();g.moveTo(tx,0);g.lineTo(tx,640);g.stroke();}
    for(var r=0;r<6;r++){
     var y=56+r*72;
     g.fillStyle='rgba(70,92,110,0.92)';g.fillRect(36,y,696,40);
     g.fillStyle='rgba(255,240,210,0.75)';
     for(var c=0;c<9;c++)if((r+c)%3===0)g.fillRect(52+c*76,y+7,44,26);
     g.fillStyle='rgba(120,116,106,0.6)';g.fillRect(0,y+52,768,5);}
    g.fillStyle='#3a3f45';g.fillRect(0,0,768,34);
    g.fillStyle='#2e2a26';g.fillRect(0,500,768,140);
    for(var e=0;e<6;e++){
     g.fillStyle='rgba(255,232,190,0.97)';g.fillRect(e*128+14,532,100,92);
     g.fillStyle='rgba(60,50,40,0.85)';g.fillRect(e*128+60,532,8,92);}});}
  faceBox(w,h,d,cx,h/2,cz,faceTex(),faceTex(),faceTex(),faceTex(),0x9aa4ac);
  roofSnow(w-1,d-1,cx,h+0.15,cz,'#767e88',11); // PIVOT CROSS roof: dark grey (aerial)
  var sn=P(0,-d/2+2);
  signPlane('PIVOT CROSS',Math.min(w,26),4.6,sn[0],h+3,sn[1],Math.PI+0.184,'#bcc0c4','#3a4046');
  [-w/2+3,w/2-3].forEach(function(lx){
   var sp=P(lx,-d/2+2);lmBox(0.6,4,0.6,sp[0],h+1,sp[1],0x3a3f45,0.97);});
 })();
 // moyuk SAPPORO (Minami 2 Nishi 3, 28F/111.55m, Pole Town B2 direct):
 // commercial podium to 7F, residential tower above. The map
 // footprint (city2.json) is about 73x47 m centred 124,152, with
 // its south face about 8 m north of the Tanukikoji centreline.
 // Drawn at that size, the 30 m podium and its overhanging snow
 // roof covered the arcade in oblique views (owner's screenshot,
 // 2026-12-11), so the podium is set back: depth 36 m with the
 // north face on the map line, south face about 18 m clear of
 // the arcade centreline, and no overhanging roof slab (the 7F
 // roof is the Sky Garden terrace). The tower is set back too.
 (function moyuk(){
  var pc=gridP(124,152,0,-6),tc=gridP(124,152,0,-8);
  var podTex=facadeTex(70,30,'#5f6a72','rgba(34,50,68,0.94)',16,6,0.55);
  texBox(70,30,36,pc[0],15,pc[1],podTex,0x46524c);
  lmBox(62,0.8,32,pc[0],30.4,pc[1],0x4e5a54,0.9);       // Sky Garden terrace
  var moyukTex=facadeTex(52,82,'#aeb8c0','rgba(36,54,74,0.92)',12,20,0.4);
  texBox(48,81.5,32,tc[0],30+40.75,tc[1],moyukTex,0x39434e); // top 111.5m
  lmBox(50,1.2,34,tc[0],112.1,tc[1],0xdfe7ef,0.9);
  var sn=gridP(124,152,0,-24.4),sw=gridP(124,152,-35.4,-6);
  signPlane('moyuk',32,7,sn[0],25,sn[1],Math.PI+0.184,'#24303c','#ffffff');
  signPlane('moyuk',20,7,sw[0],25,sw[1],-Math.PI/2+0.184,'#24303c','#ffffff');
  var ts=gridP(124,152,0,-24.4);
  signPlane('moyuk SAPPORO',42,8,ts[0],104,ts[1],Math.PI+0.184,'#24303c','#ffffff');
 })();
 // Don Quijote, two central stores (official store pages):
 // MEGA Sapporo Tanukikoji Honten (Minami 3 Nishi 4-12-1, Arshe Bldg
 // B2-8F, store B2-4F, Pole Town direct) and Susukino store
 // (Minami 5 Nishi 3-11, Mimatsu Bldg B2-8F, store B1+1F).
 function donkiTex(donkiRatio){
  var cv=document.createElement('canvas');cv.width=512;cv.height=384;
  var g=cv.getContext('2d');
  var split=Math.round(384*(1-donkiRatio));
  // upper floors: plain tenant-building windows
  g.fillStyle='#9aa0a4';g.fillRect(0,0,512,split);
  var rows=Math.max(2,Math.round(split/52));
  for(var r=0;r<rows;r++)for(var c=0;c<12;c++){
   var lit=((r*17+c*11)%5)<3;
   g.fillStyle=lit?'rgba(255,208,138,0.95)':'rgba(38,56,76,0.92)';
   g.fillRect(12+c*42,12+r*(split-16)/rows,30,(split-16)/rows-14);}
  // Don Quijote floors (photo audit): grey wall, black store band
  // with a red frame, lit shop glass. No yellow wall.
  g.fillStyle='#8a8d90';g.fillRect(0,split,512,384-split);
  g.fillStyle='#141416';g.fillRect(0,split,512,34);
  g.fillStyle='#c8102e';g.fillRect(0,split,512,6);g.fillRect(0,split+28,512,6);
  var dRows=Math.max(1,Math.round((384-split)/64));
  for(var r2=0;r2<dRows;r2++)for(var c2=0;c2<10;c2++){
   var lit2=((r2*13+c2*7)%4)!==0;
   g.fillStyle=lit2?'rgba(255,240,200,0.97)':'rgba(40,44,52,0.95)';
   g.fillRect(10+c2*50,split+36+r2*((384-split-44)/dRows),40,(384-split-44)/dRows-12);}
  g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(0,374,512,10);
  var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;}
 function donkiBuilding(w,h,d,x,z,donkiRatio,sign,west){
  texBox(w,h,d,x,h/2,z,donkiTex(donkiRatio),0x4c5864);
  lmBox(w+2,1.4,d+2,x,h+0.7,z,0xc4d0dc,0.88);         // snow roof
  var sy=h*donkiRatio+3;
  var dN=gridP(x,z,0,-d/2-1.6),dE=gridP(x,z,w/2+0.5,8),dW=gridP(x,z,-w/2-1.6,0);
  if(west){ // front on the west face (Ekimae-dori): big signs + entrance there
   // Photo audit: black band, yellow letters, red frame; purple
   // Welcome oval above; red-framed glass doors.
   signPlane(L3('驚安の殿堂 ドン・キホーテ','DON QUIJOTE'),Math.min(d*0.8,58),5.5,dW[0],sy,dW[1],-Math.PI/2+0.184,'#141416','#f5c400');
   signPlane(sign,Math.min(w*0.4,12),5.5,dN[0],sy,dN[1],Math.PI+0.184,'#141416','#f5c400');
   var welTex=canvasTex(512,192,function(g){
    g.fillStyle='#6a3fa0';g.beginPath();g.ellipse(256,96,246,86,0,0,Math.PI*2);g.fill();
    g.fillStyle='#ffffff';g.textAlign='center';g.font='italic 700 84px sans-serif';
    g.fillText('Welcome!',256,124);});
   var wp=gridP(x,z,-w/2-0.55,0);
   texPlane(welTex,14,5.2,wp[0],sy+5.6,wp[1],-Math.PI/2+0.184);
   var doorTex=canvasTex(512,256,function(g){
    g.fillStyle='#c8102e';g.fillRect(0,0,512,256);
    for(var dd=0;dd<4;dd++){g.fillStyle='rgba(255,233,176,0.96)';
     g.fillRect(18+dd*128,18,104,220);
     g.fillStyle='rgba(90,70,50,0.85)';g.fillRect(66+dd*128,18,8,220);}});
   var eW=gridP(x,z,-w/2-0.4,0);
   texPlane(doorTex,d*0.56,5.6,eW[0],2.9,eW[1],-Math.PI/2+0.184);return;}
  signPlane(sign,Math.min(w*0.8,58),8,dN[0],sy,dN[1],Math.PI+0.184,'#f5c400','#1c1c1e');
  signPlane(L3('驚安の殿堂','DON QUIJOTE'),Math.min(w*0.55,40),6.5,dN[0],sy-8,dN[1],Math.PI+0.184,'#c8102e','#ffffff');
  signPlane(sign,Math.min(d*0.4,12),8,dE[0],sy,dE[1],Math.PI/2+0.184,'#f5c400','#1c1c1e');
  signPlane(sign,Math.min(d*0.4,12),8,dW[0],sy,dW[1],-Math.PI/2+0.184,'#f5c400','#1c1c1e');
  // glowing entrance, north face
  lmBox(w*0.55,1.6,6,x,6.5,z-d/2-2.5,0x2e3944);
  var ent=new THREE.Mesh(new THREE.PlaneGeometry(w*0.56,5.6),
   new THREE.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:0.9,depthWrite:false}));
  var dEnt=gridP(x,z,0,-d/2-0.4);ent.position.set(dEnt[0],2.9,dEnt[1]);ent.rotation.y=Math.PI+0.184;ent.renderOrder=9;scene.add(ent);}
 // MEGA Tanukikoji Honten: store fills B2-4F of the 8F Arshe Building,
 // facing Tanukikoji (north) and Ekimae-dori (east). From photos: a
 // brown brick block with arched windows, a black corner band with
 // yellow vertical letters and a round window, the round Donpen sign,
 // and the big black rooftop board. Not a yellow box.
 (function megaDonki(){
  // Corner lot: east face on Ekimae-dori, north face on Tanukikoji,
  // south face on Minami-3 (OSM centrelines z~205 / z~267, Ekimae west
  // carriageway x~75). Centre 34,236 = 43.0569,141.3524, the store's
  // mapped position; the old centre (15,240) sat mid-block, ~20m west
  // of the avenue with fill buildings in front of it.
  // Footprint from PLATEAU/OSM (36x49m, centre 45,228); the old 48x52
  // box reached onto the street and the buildings west of the store.
  var cx=45,cz=228,w=36,h=36,d=49;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function brickTex(cols,plain){
   return canvasTex(1024,640,function(g){
    var gr=g.createLinearGradient(0,0,0,640);
    gr.addColorStop(0,'#7d5a46');gr.addColorStop(1,'#5f4234');
    g.fillStyle=gr;g.fillRect(0,0,1024,640);
    g.strokeStyle='rgba(0,0,0,0.16)';g.lineWidth=2;
    for(var by=0;by<640;by+=26){g.beginPath();g.moveTo(0,by);g.lineTo(1024,by);g.stroke();}
    var cw=1024/cols;
    // Photo audit: one face is almost plain brown wall, windows in
    // two columns only (taken as the west face, against neighbours).
    var c0=plain?Math.floor(cols/2)-1:0,c1=plain?c0+2:cols;
    for(var r=0;r<7;r++)for(var c=c0;c<c1;c++){
     var x=c*cw+cw*0.22,y=26+r*68,ww=cw*0.56,hh=52;
     g.fillStyle='#d8cfc0';                                  // stone frame
     g.beginPath();g.moveTo(x,y+hh);g.lineTo(x,y+ww/2);
     g.arc(x+ww/2,y+ww/2,ww/2,Math.PI,0);g.lineTo(x+ww,y+hh);g.closePath();g.fill();
     var lit=((r*11+c*7)%6)<2;
     g.fillStyle=lit?'rgba(255,216,155,0.97)':'rgba(52,66,80,0.95)';
     g.beginPath();g.moveTo(x+5,y+hh);g.lineTo(x+5,y+ww/2);
     g.arc(x+ww/2,y+ww/2,ww/2-5,Math.PI,0);g.lineTo(x+ww-5,y+hh);g.closePath();g.fill();}
    g.fillStyle='#2e2a28';g.fillRect(0,512,1024,128);        // ground floor
    for(var e=0;e<cols;e++){
     var ex=e*cw+cw*0.14,ew=cw*0.72;
     g.fillStyle=(e%3===0)?'#c0272d':'rgba(255,226,175,0.97)';
     g.beginPath();g.moveTo(ex,640);g.lineTo(ex,566);
     g.arc(ex+ew/2,566,ew/2,Math.PI,0);g.lineTo(ex+ew,640);g.closePath();g.fill();}
    g.fillStyle='#f5c400';g.fillRect(0,504,1024,8);
    // tenant signs over the arches: red/yellow/black boards (photo)
    var signCols=['#c0272d','#f5c400','#1d1d20','#c0272d','#f5c400','#1d1d20','#c0272d','#f5c400'];
    for(var s2=0;s2<8;s2++){g.fillStyle=signCols[s2];
     g.fillRect(s2*128+6,514,116,34);
     g.fillStyle=s2%3===1?'#1d1d20':'#ffffff';
     g.fillRect(s2*128+22,526,84,10);}});}
  faceBox(w,h,d,cx,h/2,cz,brickTex(7),brickTex(7,true),brickTex(8),brickTex(8),0x4a3a32);
  lmBox(w-8,0.8,d-8,cx-3,h+0.4,cz,0xdfe7ef,0.7);            // snow on roof
  var ph=P(-11,2);lmBox(12,6,10,ph[0],h+3,ph[1],0xe8e4da,0.97); // penthouse
  // black corner band with round window + yellow vertical letters,
  // on the east face at the north (Tanukikoji) end, wrapping the corner
  var bandTex=canvasTex(256,1024,function(g){
   g.fillStyle='#1d1d20';g.fillRect(0,0,256,1024);
   g.strokeStyle='#d8cfc0';g.lineWidth=10;
   g.beginPath();g.arc(128,120,74,0,Math.PI*2);g.stroke();
   g.lineWidth=6;
   for(var i=0;i<6;i++){var a=i*Math.PI/3;
    g.beginPath();g.moveTo(128,120);
    g.lineTo(128+70*Math.cos(a),120+70*Math.sin(a));g.stroke();}
   g.fillStyle='#f5c400';g.textAlign='center';
   g.font='900 96px sans-serif';
   var word='MEGAドンキ';
   for(var k=0;k<word.length;k++)g.fillText(word[k],128,320+k*104);});
  var be=P(w/2+0.35,-d/2+5.5);
  texPlane(bandTex,11,32,be[0],18,be[1],Math.PI/2+0.184);
  var bn=P(w/2-4.5,-d/2-0.35);
  texPlane(bandTex,9,32,bn[0],18,bn[1],Math.PI+0.184);
  // (the round Donpen sign was removed 2026-12-20: a store mascot is not
  // drawn here; the store name boards stay)
  // Tanukikoji entrance, north face: lit glass + small yellow sign
  var ent=P(-10,-d/2-0.4);
  var entM=new THREE.Mesh(new THREE.PlaneGeometry(16,5.6),
   new THREE.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:0.92,depthWrite:false}));
  entM.position.set(ent[0],2.9,ent[1]);entM.rotation.y=Math.PI+0.184;
  entM.renderOrder=9;scene.add(entM);
  var es=P(-10,-d/2-0.45);
  signPlane(L3('MEGAドンキ','MEGA DONKI'),18,4.5,es[0],8.6,es[1],
   Math.PI+0.184,'#1d1d20','#f5c400');
  // rooftop board: black, yellow letters, facing Ekimae-dori
  var roofTex=canvasTex(1024,384,function(g){
   g.fillStyle='#17171a';g.fillRect(0,0,1024,384);
   g.textAlign='center';g.fillStyle='#f5c400'; // name only, no mascot (2026-12-20)
   g.font='700 64px sans-serif';g.fillText('驚安の殿堂',512,130);
   g.font='900 118px sans-serif';g.fillText('MEGAドンキ',512,268);
   g.fillRect(182,300,660,10);});
  var rb=P(10,-6);
  texPlane(roofTex,32,12,rb[0],h+8.5,rb[1],Math.PI/2+0.184);
  texPlane(roofTex,32,12,rb[0],h+8.5,rb[1],-Math.PI/2+0.184);
  [-18,6].forEach(function(lz){
   var sp=P(10,lz);lmBox(0.8,7,0.8,sp[0],h+3.2,sp[1],0x3a3f45,0.97);});
 })();
 // Susukino store: B1+1F only, under the 8F Mimatsu Building,
 // facing Ekimae-dori (west). Footprint from the registry (OSM, on the
 // avenue's east frontage); it was a 48x40 box at 190,468, 50 m east,
 // mid-block (アニキ 2026-12-16 「駅前通りに面してるはずだ」).
 (function(){var f=LM('donkiSusukino');
  donkiBuilding(f.w,f.h,f.d,f.cx,f.cz,0.12,L3('ドン・キホーテ','DON QUIJOTE'),true);})();
 // Tanukikoji arcade: rounded translucent roof over the shopping
 // street, as in the photos (barrel vault, warm light inside).
 // Centreline measured on the map data (dist/sky/city2.json): the
 // pedestrian street runs at z=202-0.186*(x-20), with building
 // frontages about 5.5 m either side. It was drawn at z=145, on
 // Minami-2-jo, about 57 m north of the real street (2026-12-11).
 function tanukiZ(x){return 202-0.186*(x-20);}
 // The roof is cut at every street that crosses it: each chome has its
 // own roof, and the crossings are open crosswalks (owner's screenshot
 // 2026-12-11: one 900 m roof ran over Ekimae-dori and the other
 // streets). Ends = edge of the crossing carriageway (city2 roads)
 // + 3 m of open sidewalk; tools/check_overlap.js (ROOF) checks it.
 // [west x, east x, chome, gate at west end, gate at east end]
 // 1-chome is cut at the 7 m lane at x=398 (a car road in the data;
 // whether the real roof is open there is 未確認).
 var TANUKI_SEG=[[404.5,448,'1',0,1],[343,391.5,'1',1,0],[214,321,'2',1,1],[95,192,'3',1,1],
  [-40.8,54,'4',1,1],[-170,-59,'5',1,1],[-298,-192,'6',1,1],[-426.5,-316,'7',1,1]];
 var CS184=Math.cos(0.184);
 var arcMat=new THREE.MeshLambertMaterial({color:0xd8e2ea,transparent:true,opacity:0.5,
   depthWrite:false,side:THREE.DoubleSide});
 TANUKI_SEG.forEach(function(sg){
  var mx=(sg[0]+sg[1])/2,len=(sg[1]-sg[0])/CS184;
  var arcade=new THREE.Mesh(new THREE.CylinderGeometry(13,13,len,20,1,true,0,Math.PI),arcMat);
  arcade.scale.x=0.75;arcade.scale.y=1;arcade.scale.z=0.42;
  arcade.rotation.z=Math.PI/2;arcade.rotation.y=0.184;
  arcade.position.set(mx,7.5,tanukiZ(mx));arcade.renderOrder=8;arcade.userData.roof='tanukikoji'+sg[2];scene.add(arcade);
  lmBox(len,0.6,3,mx,17.4,tanukiZ(mx),0xd4dee8,0.4);   // snow on arcade ridge
  // warm shop light strip under the arcade, both sides
  [-1,1].forEach(function(sd){
   var strip=new THREE.Mesh(new THREE.PlaneGeometry(len,5),
    new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide}));
   strip.position.set(mx-0.183*sd*5,4.5,tanukiZ(mx)+0.983*sd*5);strip.rotation.y=0.184;strip.renderOrder=8;scene.add(strip);});
  for(var ax=sg[0]+6;ax<=sg[1]-6;ax+=55)lmBox(1.2,8,1.2,ax,4,tanukiZ(ax)-5.2,0x7c8794,0.9);});
 function inTanukiSeg(x,m){for(var i=0;i<TANUKI_SEG.length;i++)if(x>=TANUKI_SEG[i][0]+m&&x<=TANUKI_SEG[i][1]-m)return true;return false;}
 // rows of small shop signs under the arcade, both sides, on the
 // building frontages (about 5.2 m from the centreline)
 (function(){
  var cols=['#c0272d','#2456a8','#f5c400','#1e7a4c','#e7549a','#ffffff'];
  for(var sx=-420;sx<=450;sx+=28){
   if(!inTanukiSeg(sx,5))continue;
   [-1,1].forEach(function(sd,si){
    if((sx===-252&&sd===-1)||(sx===-140&&sd===1))return;
    var sz=tanukiZ(sx)+sd*5.2;
    var sign=new THREE.Mesh(new THREE.PlaneGeometry(4,3.4),
     new THREE.MeshBasicMaterial({color:new THREE.Color(cols[Math.abs(sx/28+si*3)%6]),
      transparent:true,opacity:0.92,depthWrite:false,side:THREE.DoubleSide}));
    sign.position.set(sx,5.5,sz);sign.rotation.y=0.184;
    sign.renderOrder=9;scene.add(sign);});}
 })();
 // gates at both ends of each chome's roof (they stood in the middle
 // of the crossing streets before)
 var tanukiGates=[];
 TANUKI_SEG.forEach(function(sg){if(sg[3])tanukiGates.push([sg[0]+1.5,sg[2]]);if(sg[4])tanukiGates.push([sg[1]-1.5,sg[2]]);});
 tanukiGates.forEach(function(gt){
  // From photos: a glowing blue-white double arch, purple inside,
  // blue letters over a dark news board, stone-clad pillars.
  // The arch spans the street between the frontages (about 11 m).
  var gx=gt[0],gz=tanukiZ(gx);
  lmBox(1.8,11,1.8,gx-1.0,5.5,gz-5.5,0x8a7a68,0.97);
  lmBox(1.8,11,1.8,gx+1.0,5.5,gz+5.5,0x8a7a68,0.97);
  // arch radius 5.5 = on its pillars (±5.5); it was 6.5, so the outer
  // ring reached 2 m into the corner buildings (2026-12-16)
  [[5.5,0.8,0xbfe0f2],[4.4,0.65,0xe8f4fc],[4.95,0.45,0x7a5aa8]].forEach(function(ar){
   var arch=new THREE.Mesh(new THREE.TorusGeometry(ar[0],ar[1],8,28,Math.PI),
    new THREE.MeshBasicMaterial({color:ar[2],transparent:true,opacity:0.97,depthWrite:false}));
   arch.position.set(gx,10.5,gz);arch.rotation.y=Math.PI/2+0.184;
   arch.renderOrder=9;scene.add(arch);});
  var gname=(L3('狸小路','TANUKIKOJI '))+gt[1];
  signPlane(gname,12,3,gx+1.2,14.8,gz,Math.PI/2+0.184,'#241a3a','#7ab8ff');
  signPlane(gname,12,3,gx-1.2,14.8,gz,-Math.PI/2+0.184,'#241a3a','#7ab8ff');
  signPlane(L3('狸小路商店街','TANUKIKOJI'),11,2.2,gx+1.2,11.6,gz,
   Math.PI/2+0.184,'#101216','#ffd76a');
  signPlane(L3('狸小路商店街','TANUKIKOJI'),11,2.2,gx-1.2,11.6,gz,
   -Math.PI/2+0.184,'#101216','#ffd76a');});

 // --- Nijo Market (Minami 2-3 Higashi 1-2): shops along the south
 // side of Minami-2-jo with the arcade over the sidewalk, ultramarine
 // noren curtains lettered 二条市場 / Welcome, glass-float lights and
 // crab/salmon sign plates (official market + Sapporo tourism pages,
 // entrance photos). It was not drawn at all. Road centreline from
 // city2.json: (496,179) to (763,129); shops sit south of it.
 (function nijoMarket(){
  var cx=606,cz=165; // canopy centre, south of the centreline
  function shopTex(){
   return canvasTex(1024,128,function(g){
    g.fillStyle='#3a332c';g.fillRect(0,0,1024,128);
    for(var i=0;i<10;i++){var x=i*102;
     g.fillStyle=i%2?'rgba(255,214,150,0.96)':'rgba(255,196,120,0.96)';
     g.fillRect(x+8,34,86,78);
     g.fillStyle='#1d2f7a';g.fillRect(x+8,8,86,26);       // noren band
     g.fillStyle='#c0272d';g.beginPath();g.arc(x+51,21,9,0,7);g.fill();
     g.fillStyle='rgba(90,60,40,0.9)';
     for(var k=0;k<4;k++)g.fillRect(x+14+k*20,86,16,22);}  // crates
    g.fillStyle='#f4ead2';g.font='700 20px sans-serif';g.textAlign='center';
    g.fillText('二条市場',256,27);g.fillText('Welcome',768,27);});}
  faceBox(128,7.5,7,606,3.75,170,shopTex(),shopTex(),shopTex(),shopTex(),0x4a4238);
  // translucent blue glass canopy over the sidewalk
  var canopyTex=canvasTex(512,64,function(g){
   g.fillStyle='rgba(120,175,215,0.85)';g.fillRect(0,0,512,64);
   g.strokeStyle='rgba(30,45,70,0.9)';g.lineWidth=4;
   for(var x=0;x<=512;x+=42){g.beginPath();g.moveTo(x,0);g.lineTo(x,64);g.stroke();}
   g.beginPath();g.moveTo(0,32);g.lineTo(512,32);g.stroke();});
  var canopy=new THREE.Mesh(new THREE.BoxGeometry(118,0.5,8),
   new THREE.MeshBasicMaterial({map:canopyTex,transparent:true,opacity:0.82,depthWrite:false}));
  canopy.position.set(cx,8.6,cz);canopy.rotation.y=0.184;canopy.renderOrder=9;scene.add(canopy);
  lmBox(118,1.0,1.4,cx,8.1,cz-3.6,0x2c3a4e,0.97);       // canopy edge beam
  for(var px=-60;px<=60;px+=15){var pp=gridP(cx,cz,px,-3.4);
   lmBox(0.7,8.4,0.7,pp[0],4.2,pp[1],0x5a646e,0.95);}     // posts
  // glass-float lights + crab crates along the frontage
  var floatMat=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false});
  for(var fx=-60;fx<=60;fx+=12){var fp=gridP(cx,cz,fx,1.5);
   var fl=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),floatMat);
   fl.position.set(fp[0],6.8,fp[1]);fl.renderOrder=9;scene.add(fl);
   if(fx%24===0)lmBox(4.5,1.6,2.2,fp[0],0.8,fp[1]-3.4,0xd96a2a,0.97);}
  // the ultramarine noren at the west entrance, facing the street
  var n1=gridP(cx,cz,-52,-4.2),n2=gridP(cx,cz,-30,-4.2);
  signPlane('二条市場',16,6.5,n1[0],4.8,n1[1],Math.PI+0.184,'#1d2f7a','#ffffff');
  signPlane('Welcome',16,6.5,n2[0],4.8,n2[1],Math.PI+0.184,'#1d2f7a','#ffffff');
 })();
 // --- Zepp Sapporo (Minami 9 Nishi 4): dark-green corrugated hall
 // with the white Zepp / red Sapporo logo and red doors (official
 // access + exterior photos).
 // 2026-12-11: the shape is the PLATEAU roof outline (hall 20m with a
 // rounded north end, 13m front block on the north tip). The hall sits between two streets that run at an angle
 // to the block grid, so the earlier 35x50m grid box stood on both
 // streets (road paint showed on its roof) and its logo was squeezed.
 (function zeppSapporo(){
  var OUT=[[80,1089],[83,1072],[85,1066],[86,1063],[88,1060],[91,1058],
   [94,1056],[98,1055],[102,1056],[105,1057],[108,1059],[111,1062],
   [112,1065],[113,1069],[112,1073],[109,1091],[85,1090]];
  var sh=new THREE.Shape();
  OUT.forEach(function(q,k){if(k)sh.lineTo(q[0],-q[1]);else sh.moveTo(q[0],-q[1]);});
  var wallTex=canvasTex(256,128,function(g){
   g.fillStyle='#2e4f47';g.fillRect(0,0,256,128);
   for(var x=0;x<256;x+=16){g.fillStyle=(x/16)%2?'rgba(255,255,255,0.10)':'rgba(0,0,0,0.22)';
    g.fillRect(x,0,8,128);}});
  wallTex.wrapS=wallTex.wrapT=THREE.RepeatWrapping;wallTex.repeat.set(0.12,0.05);
  var hall=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:20,bevelEnabled:false}),
   [new THREE.MeshLambertMaterial({color:0xb8c0c4,transparent:true,opacity:0.98,depthWrite:true}),
    wallMat(new THREE.MeshBasicMaterial({map:wallTex,color:0xe8edf2,transparent:true,opacity:0.98,depthWrite:true}))]);
  hall.rotation.x=-Math.PI/2;hall.renderOrder=7;scene.add(hall);
  // lower front block on the north tip (PLATEAU, 13m) facing the
  // junction where the two streets meet; the logo and doors go on it
  var FR=[[86,1063],[89,1043],[115,1042],[120,1048],[112,1073]];
  var sf=new THREE.Shape();
  FR.forEach(function(q,k){if(k)sf.lineTo(q[0],-q[1]);else sf.moveTo(q[0],-q[1]);});
  var front=new THREE.Mesh(new THREE.ExtrudeGeometry(sf,{depth:13,bevelEnabled:false}),
   [new THREE.MeshLambertMaterial({color:0xb8c0c4,transparent:true,opacity:0.98,depthWrite:true}),
    new THREE.MeshBasicMaterial({map:wallTex,color:0xd8dee2,transparent:true,opacity:0.98,depthWrite:true})]);
  front.rotation.x=-Math.PI/2;front.renderOrder=7;scene.add(front);
  var logo=canvasTex(1024,640,function(g){
   // Photo audit: big white ZP with red script Zepp Sapporo over it;
   // white shutter left, red doors centre, stone arch + leaf wall right.
   g.fillStyle='#2e4f47';g.fillRect(0,0,1024,640);
   for(var vx=0;vx<1024;vx+=32){g.fillStyle=(vx/32)%2?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.16)';
    g.fillRect(vx,0,16,470);}
   g.textAlign='center';g.textBaseline='alphabetic';
   g.fillStyle='#f2f5f4';g.font='900 330px sans-serif';
   g.fillText('ZP',512,360);
   g.fillStyle='#e02828';g.font='italic 700 118px sans-serif';
   g.fillText('Zepp Sapporo',512,205);
   g.fillStyle='#e8e6e0';g.fillRect(24,486,220,154);        // white shutter
   g.strokeStyle='rgba(120,124,128,0.8)';g.lineWidth=3;
   for(var sy2=502;sy2<640;sy2+=18){g.beginPath();g.moveTo(24,sy2);g.lineTo(244,sy2);g.stroke();}
   g.fillStyle='#10181c';g.fillRect(300,470,330,170);       // entrance recess
   g.fillStyle='#b51f24';
   for(var d=0;d<3;d++)g.fillRect(330+d*104,520,84,120);    // red doors
   g.fillStyle='#cbbfa8';g.fillRect(680,470,320,170);       // stone arch wall
   g.strokeStyle='rgba(120,104,80,0.7)';
   for(var bx2=680;bx2<1000;bx2+=64){g.beginPath();g.moveTo(bx2,470);g.lineTo(bx2,640);g.stroke();}
   g.fillStyle='#2a3438';
   g.beginPath();g.moveTo(724,640);g.lineTo(724,548);
   g.arc(786,548,62,Math.PI,0);g.lineTo(848,640);g.closePath();g.fill();
   g.fillStyle='#f2f0ea';g.fillRect(876,486,124,154);       // leaf-pattern wall
   g.fillStyle='#3a8a7a';
   for(var lf=0;lf<26;lf++){g.beginPath();
    g.ellipse(890+(lf*37)%104,502+(lf*53)%124,9,5,(lf%5)*0.7,0,Math.PI*2);g.fill();}});
  texPlane(logo,20,12.5,102,6.4,1041.9,Math.PI+0.04);      // north front
  signPlane('Zepp Sapporo',16,4,81.1,15,1080.4,-1.745,'#2e4f47','#ffffff'); // west wall
 })();
 // --- Kamokamo River: the Sosei River's upstream name from about
 // Minami-7 through Susukino to Nakajima Park (meandering reach).
 // Centreline derived from the OSM water polygons and waterway line
 // in dist/sky/city2.json (water polygons 23-31 and rivers.sosei[0],
 // simplified); it joins the drawn Sosei channel at (562,573) and
 // runs only inside the map, ending at the south edge in Nakajima
 // Park. Narrow water (about 8m) between stone banks, promenade,
 // willows and small bridges.
 (function kamokamoRiver(){
  // centre line taken from the OSM water areas of the Kamokamo River
  // (city2 water, middle of each cross-section) down to Nakajima Park,
  // then the OSM waterway line. The old hand line cut the corners and
  // ran up to 28m off the real water.
  var pts=[[562,573],[563,579],[556,589],[472,607],[467,611],[483,696],[474,703],[358,725],[350,740],
   [365,823],[344,858],[338,861],[263,873],[200,934],[187,953],[176,974],[172,992],[176,1024],
   [174,1049],[146,1105],[142,1128],[172,1168],[180,1193],[184,1230],[158,1284],[149,1294],[143,1298],
   [135,1300],[110,1301],[67,1317],[57,1321],[48,1330],[36,1345],[25,1368],[8,1418],[-33,1483],
   [-34,1489],[-43,1553],[-40,1574],[-19,1639],[10,1713],[50,1735],[67,1748],[76,1763],[87,1788],
   [98,1795],[117,1797],[145,1811],[167,1829],[176,1841],[193,1884],[195,1898],[194,1943],[197,1962]];
  function strip(width,y,color,op,order){
   var m=ribbon(pts,width,y,new THREE.MeshBasicMaterial({color:color,
    transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}));
   m.renderOrder=order;scene.add(m);return m;}
  strip(17,0.42,0x8b949c,0.96,4);       // stone banks / revetment
  strip(13,0.58,0xb9c6d4,0.95,5);       // snowy promenade edges
  strip(8,0.82,0x1e4258,0.98,6);        // water, about 8m wide
  strip(3.5,0.98,0x356a86,0.9,6);       // lighter centre flow
  // bridges: every drivable road that crosses the line (city2 roads,
  // crossing point, road angle, deck width = road width up to 18m)
  [[553,590,1.762,18],[544,592,1.755,8],[473,643,0.179,7],[436,710,-1.388,16],
   [352,735,0.162,11],[330,862,1.752,16],[210,924,-1.387,16],[175,1018,0.184,11],
   [152,1142,0.178,18]].forEach(function(bp){
    var ca=Math.cos(bp[2]),sa=Math.sin(bp[2]);
    batchAdd('box',bMat(0x6a747e,0.97,true),7,null,bp[0],2.0,bp[1],24,1.3,bp[3],0,bp[2],0);
    [-1,1].forEach(function(sd){var off=sd*(bp[3]/2-0.4);
     batchAdd('box',bMat(0xd6dee6,0.95,true),7,null,bp[0]+sa*off,3.2,bp[1]+ca*off,24,0.9,0.7,0,bp[2],0);});});
  // park path bridges in Nakajima Park (on the OSM line)
  [[184,1230],[25,1368],[-43,1553],[145,1811]]
   .forEach(function(bp){
    lmBox(24,1.3,8,bp[0],2.0,bp[1],0x6a747e,0.97);
    [-3.6,3.6].forEach(function(off){
     lmBox(24,0.9,0.7,bp[0]+Math.sin(0.184)*off,3.2,bp[1]+Math.cos(0.184)*off,
      0xd6dee6,0.95);});});
  // willows / winter trees and lamps along the banks, sparse so the
  // water stays readable and phones stay light
  // trees and lamps every ~90m along the line, on the bank side that is
  // clear of city2 roads (worked out once from the map; a tree is left
  // out where both banks are road)
  [[463.6,601.6,11],[475.8,689.1,12],[350.7,718.2,10],[356.6,817.6,11],[257.1,864.9,12],[164,1048.3,11],[182,1168.7,12],[149.8,1278.2,10],[73.7,1324.5,11],[-1.1,1413.8,12],[-33,1552.9,10],[1.2,1717.8,11],[92.9,1780,12],[158.8,1834.7,10],[203.8,1940.8,11]].forEach(function(t){winterTree(scene,t[0],t[1],t[2],t[0]+t[1],false);});
  [[479.2,611.6],[351.8,719.2],[268,879.9],[182.5,1049.6],[164.9,1288.9],[15.7,1421.6],[17.4,1708.9],[174,1824.2]].forEach(function(l){
   batchAdd('box',bMat(0x3a444e,0.97,true),6,null,l[0],3.4,l[1],0.4,6.8,0.4);
   batchAdd('sph86',bMat(0xffe2b0,0.95,false,true),8,null,l[0],7.2,l[1],1.8,1.8,1.8);});
 })();
 // --- Tourist facilities added 2026-12-11 (official addresses checked).
 // Most sit inside buildings already drawn, so only a sign / label is
 // added, never a second building: AOAO SAPPORO (moyuk 4-6F), JR Tower
 // Observatory T38 (38F, 160m), Ainu Center (Kaderu 2.7 7F), Doshin
 // Hall (Doshin Bldg 8F), Theater Kino (Minami-3 Grand Bldg 2F), TOHO
 // Cinemas Susukino (COCONO 5F), Sapporo Cinema Frontier (Stellar
 // Place 7F). Standalone: Museum of Literature and Hassouan tea house
 // in Nakajima Park, Hokkaido Univ. Botanic Garden (west of the former
 // government building), Black Slide Mantra in Odori Park 8-chome
 // (Isamu Noguchi's black slide sculpture). Old Nagayama House
 // (Kita-2 Higashi-6) is east of the drawn area: not placed.
 (function touristFacilities(){
  var S=Math.PI+0.184;
  signPlane('AOAO SAPPORO',34,6,124,34,128,S,'#0b3d5c','#bfeaff');
  signPlane('T38',16,7,-40,168,-1018,S,'#24303c','#ffffff');
  signPlane('TOHOシネマズ',30,6,25,52,398,S,'#1a1a22','#ffffff');
  signPlane('札幌シネマフロンティア',18,6,80,42,-1018,S,'#24303c','#ffffff');
  // 道新ホール: its name board floated 30 m up over Odori Park (sweep
  // 2026-12-20); removed, the label stays
  // Theater Kino (Tanukikoji 6-chome, south side): the sign floated 20 m
  // up over the arcade with nothing under it. It now stands on the roof
  // edge of the PLATEAU building under the label (-192.3,253.3,
  // 13.2 x 13.1 m, 12 m; tools/real_near.js), drawn here as its host.
  // Its north 2 m stays with the PLATEAU layer: the Tanukikoji gate
  // arch at the 6-chome end reaches that far past the arcade.
  var kc=gridP(-192.3,253.3,0,1.0);
  texBox(13.2,12,11.1,kc[0],6,kc[1],facadeTex(13,12,'#8a7f74','rgba(255,214,150,0.9)',4,3,0.5),0x5a5048);
  var kn=gridP(-192.3,253.3,0,-4.9);
  signPlane('シアターキノ',13,4.5,kn[0],13,kn[1],S,'#3a2c20','#ffe9c4');
  signPlane('アイヌ総合センター',30,6,-560,32,-496,S,'#2c3a2e','#ffffff');
  // Museum of Literature: low concrete block in the park, sunken garden
  lmBox(48,11,32,-70,5.5,1750,0xb9b2a4,0.97);
  lmBox(50,1,34,-70,11.5,1750,0xe8eef2,0.92);
  signPlane('北海道立文学館',30,6,-70,8,1732,S,'#3a3630','#ffffff');
  // Hassouan: small tea house with dark tiled roof in the Japanese garden
  lmBox(70,0.8,50,170,1.2,1330,0x9db8a4,0.9);              // garden ground
  lmBox(14,6,11,170,3,1330,0xd8cbb2,0.97);
  lmBox(15,2.2,12,170,7.1,1330,0x333a40,0.98);             // roof
  signPlane('八窓庵',16,5,170,5,1318,S,'#33302a','#ffffff');
  // Botanic Garden: green ground, museum house, winter trees
  lmBox(240,0.8,300,-980,1.2,-520,0xa9c2ae,0.9);
  lmBox(26,10,18,-940,5,-560,0xcbbfa8,0.97);
  lmBox(26,2.4,18,-940,11.2,-560,0x4a4238,0.98);
  signPlane('北海道大学植物園',36,7,-900,9,-430,S,'#2c4632','#ffffff');
  for(var i=0;i<14;i++)winterTree(scene,-1060+(i%5)*42,-640+Math.floor(i/5)*95,
   12+(i%3),i*37,false);
  // Black Slide Mantra: black spiral slide mound in Odori Park
  lmBox(34,2,26,-680,1,-180,0xdfe7ef,0.95);
  for(var s2=0;s2<7;s2++){var a2=s2/7*Math.PI*1.6;
   lmBox(10-s2*0.7,3.2,7,-680+Math.cos(a2)*(11-s2),2.6+s2*1.5,
    -180+Math.sin(a2)*(8-s2*0.7),0x15181c,0.98);}
  lmBox(9,12,9,-680,8,-180,0x15181c,0.98);
 })();
 // --- Sapporo Park Hotel (Nakajima Park, Minami 10 Nishi 3): Junzo
 // Sakakura, 1964. The slab is turned diagonally to the street grid,
 // toward Shobu Pond and Mt Moiwa; walls are Arita celadon tile in six
 // shades with small staggered windows; the top floor is set back in
 // glass under a thin rising eave; a dome floats over the one-storey
 // restaurant; banquet low-rise to the north. The approach is wide:
 // forecourt, circular drive and garden before the entrance.
 // Official: closes 2027-02-28 for rebuilding (Granvista, 2025-06-11).
 (function parkHotel(){
  var cx=319,cz=1222;
  // celadon tile mosaic + staggered small windows (the famous facade)
  function parkTex(){
   var cv=document.createElement('canvas');cv.width=1024;cv.height=512;
   var g=cv.getContext('2d');
   var shades=['#7fa3a0','#8fb2ac','#74958f','#9dbab2','#86a8a2','#6d8d89'];
   for(var ty=0;ty<512;ty+=16)for(var tx=0;tx<1024;tx+=32){
    g.fillStyle=shades[((tx/32)*7+(ty/16)*13)%6];
    g.fillRect(tx,ty,31,15);}
   g.fillStyle='rgba(255,255,255,0.06)';g.fillRect(0,0,1024,60);
   for(var r=0;r<10;r++)for(var c=0;c<26;c++){
    var wx=c*39+((r%2)?20:6),wy=26+r*47;
    if(wx>1000)continue;
    var lit=((r*17+c*11)%10)<5;
    g.fillStyle='rgba(16,24,30,0.9)';g.fillRect(wx-2,wy-2,20,28);
    g.fillStyle=lit?'rgba(255,208,138,0.96)':'rgba(38,56,66,0.95)';
    g.fillRect(wx,wy,16,24);
    g.fillStyle='rgba(16,24,30,0.7)';g.fillRect(wx+7,wy,2,24);}
   var tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;}
  var tower=texBox(72,36,22,cx,18,cz+8,parkTex(),0x54625e);
  tower.rotation.y=-0.40; // diagonal to the grid, facing the pond
  // setback glass top floor + thin rising eave floating over it
  var topGlass=texBox(66,5,19,cx,38.5,cz+8,
   facadeTex(66,5,'#3d5563','rgba(255,214,150,0.92)',30,1,0.75),0x3d5563);
  topGlass.rotation.y=-0.40;
  var eave=lmBoxMesh(72,1.1,24,cx,42.2,cz+8,0xe8e2d4,0.98);
  eave.rotation.y=-0.40;eave.rotation.z=0.045; // the rising eave
  var eaveSnow=lmBoxMesh(70,0.7,22,cx,43.0,cz+8,0xdfe7ef,0.95);
  eaveSnow.rotation.y=-0.40;eaveSnow.rotation.z=0.045;
  signPlane('SAPPORO PARK HOTEL',50,6,cx-6,33,cz-10,Math.PI,'#24303c','#ffffff');
  // banquet low-rise south of the tower (big flat roof in the aerial)
  var lowTex=facadeTex(96,13,'#9aa79c','rgba(46,58,72,0.9)',26,3,0.6);
  texBox(84,13,40,cx-2,6.5,cz+54,lowTex,0x8b8d88);
  lmBox(86,1.2,42,cx-2,13.6,cz+54,0xdfe7ef,0.92);
  for(var lv=-38;lv<=38;lv+=4)lmBox(1.0,11,1.0,cx-44.5,6,cz+54+lv*0.45,0x5f7268,0.95);
  // wide forecourt on the west (street) side: court, circular drive,
  // garden strips and gate pillars, well clear of the neighbouring hotel
  lmBox(38,0.5,104,cx-64,0.25,cz+6,0x59636c,0.96);         // court paving
  lmBox(16,0.62,84,cx-46,0.31,cz+6,0x6b767f,0.96);         // entrance apron
  var loop=new THREE.Mesh(new THREE.RingGeometry(15,23,40),
   new THREE.MeshBasicMaterial({color:0x454f58,transparent:true,
    opacity:0.97,depthWrite:false}));
  loop.geometry.rotateX(-Math.PI/2);
  loop.position.set(cx-64,0.55,cz+6);loop.rotation.y=0.184;
  loop.renderOrder=6;scene.add(loop);                        // circular drive
  var island=new THREE.Mesh(new THREE.CircleGeometry(14.5,32),
   new THREE.MeshBasicMaterial({color:0xdfe7ef,transparent:true,
    opacity:0.97,depthWrite:false}));
  island.geometry.rotateX(-Math.PI/2);
  island.position.set(cx-64,0.6,cz+6);island.renderOrder=6;scene.add(island);
  lmBox(34,0.8,26,cx-64,0.4,cz-58,0xcfe0d8,0.95);          // north garden
  lmBox(34,0.8,26,cx-64,0.4,cz+70,0xcfe0d8,0.95);          // south garden
  for(var gt=-1;gt<=1;gt+=2){                              // gate pillars
   lmBox(3,7,3,cx-84,3.5,cz+6+gt*18,0x8a948c,0.98);
   lmBox(4,1.2,4,cx-84,7.6,cz+6+gt*18,0xdfe7ef,0.95);}
  signPlane(L3('札幌パークホテル','SAPPORO PARK HOTEL'),
   34,5,cx-86,5.5,cz+6,-Math.PI/2,'#24303c','#ffd76a');
  // entrance canopy on columns, glowing glass behind (west front)
  lmBox(13,1.6,36,cx-45,7.2,cz+6,0x2e3944);
  for(var px=-15;px<=15;px+=7.5)lmBox(1.1,7.2,1.1,cx-50,3.6,cz+6+px,0x5a6672,0.95);
  var ent=new THREE.Mesh(new THREE.PlaneGeometry(32,6.5),
   new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.88,depthWrite:false}));
  ent.position.set(cx-39.6,3.4,cz+6);ent.rotation.y=-Math.PI/2;ent.renderOrder=9;scene.add(ent);
  signPlane(L3('札幌パークホテル','SAPPORO PARK HOTEL'),42,6,cx-40.2,11,cz+6,-Math.PI/2,'#24303c','#ffd76a');
  // (2026-12-16) The north terrace, green dome and east lawn stood 45 m
  // north of the hotel's real outline (OSM, fill_buildings), over open
  // ground and the street. Taken out until their real place is known.
  // (2026-12-16) The parking lot drawn here lay over the restaurant
  // wing and the street; taken out. The dome is real (official history,
  // granvista.co.jp: the Grill Marimo, now The Terrace Room, has a
  // domed roof reaching into the garden; Muse places.json). It sits on
  // the south-east wing of the hotel's OSM outline (way 165922218),
  // centred at 43.04702,141.35622. Wing outline below = that part of
  // the OSM outline, unchanged. Wing height (one storey) and dome size
  // are not in the sources: kept low and inside the outline; dome under
  // snow, its colour is not confirmed.
  var WING=[[355,1305],[346,1312],[348,1315],[344,1318],[345,1320],[340,1323],[347,1331],
   [339,1337],[341,1340],[338,1342],[336,1340],[323,1349],[319,1351],[304,1331],[327,1313]];
  var wsh=new THREE.Shape();WING.forEach(function(q,i){if(i)wsh.lineTo(q[0],-q[1]);else wsh.moveTo(q[0],-q[1]);});
  var wing=new THREE.Mesh(new THREE.ExtrudeGeometry(wsh,{depth:5,bevelEnabled:false}),
   [new THREE.MeshLambertMaterial({color:0xdfe7ef,transparent:true,opacity:0.98,depthWrite:true}),
    new THREE.MeshLambertMaterial({color:0x8f9c96,transparent:true,opacity:0.96,depthWrite:true})]);
  wing.rotation.x=-Math.PI/2;wing.renderOrder=7;wing.userData.lm='parkHotel';scene.add(wing);
  var pdome=new THREE.Mesh(new THREE.SphereGeometry(8,24,12,0,Math.PI*2,0,Math.PI/2),
   new THREE.MeshLambertMaterial({color:0xdfe7ef,transparent:true,opacity:0.98}));
  pdome.scale.y=0.55;pdome.position.set(334,5,1330);pdome.renderOrder=8;scene.add(pdome);
 })();
 // --- InterContinental Sapporo in Lilac Square (Minami 10 Nishi 1,
 // east of Nakajima Park): opened 2025-10-01, 14 storeys, 59.99 m;
 // 1-3F commercial, 4-8F offices, 9-14F hotel (official releases).
 (function intercontinental(){
  var cx=428,cz=1232;
  var podTex=facadeTex(86,13,'#4a5560','rgba(255,214,150,0.9)',22,3,0.7);
  texBox(64,13,42,cx,6.5,cz,podTex,0x39434e);
  lmBox(66,1.2,44,cx,13.6,cz,0xdfe7ef,0.92);
  var offTex=facadeTex(78,19,'#8fa0ae','rgba(34,50,68,0.94)',24,5,0.4);
  texBox(58,19,38,cx,22.5,cz,offTex,0x39434e);
  var hotTex=facadeTex(74,27,'#c9c2b2','rgba(38,56,76,0.92)',20,6,0.6);
  texBox(54,27,34,cx,45.5,cz,hotTex,0x39434e);
  lmBox(56,1.4,36,cx,59.7,cz,0xdfe7ef,0.92);
  // vertical fins on the park-facing west wall
  for(var fz=-17;fz<=17;fz+=5)lmBox(1.2,46,1.2,cx-31,36,cz+fz,0xe4e8ec,0.95);
  signPlane('INTERCONTINENTAL',52,7,cx,54,cz-22.6,Math.PI,'#1d2733','#ffffff');
  signPlane(L3('ライラックスクエア','LILAC SQUARE'),40,6,cx,10,cz-27.6,Math.PI,'#24303c','#ffd76a');
  // entrance canopy + glass on the west (park) side
  // snow on the canopy: the bare dark slate read as a black hole across
  // the screen on the walk in at night (v222)
  lmBoxMesh(8,1.6,30,cx-37,6.8,cz,0xc4d0dc,0.95);
  for(var pz=-14;pz<=14;pz+=7)lmBoxMesh(1.1,6.8,1.1,cx-40,3.4,cz+pz,0x5a6672,0.95);
  var ent=new THREE.Mesh(new THREE.PlaneGeometry(30,6),
   new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.85,depthWrite:false}));
  ent.position.set(cx-35.4,3.2,cz);ent.rotation.y=-Math.PI/2;ent.renderOrder=9;scene.add(ent);
 })();
 // --- 4PLA (Sapporo 4-chome Place, Minami 1 Nishi 4): opened
 // 2025-04-25 on the old 4-chome Plaza site; 13 storeys, retail
 // B1-3F, offices above. West side of Ekimae-dori.
 (function fourPla(){
  // From photos: blue glass tower with white vertical fins, a
  // black glass podium with a warm light band, small 4PLA letters.
  var cx=3,cz=39;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var podTex=canvasTex(1024,320,function(g){
   g.fillStyle='#161c22';g.fillRect(0,0,1024,320);
   for(var c=0;c<12;c++){
    g.fillStyle=(c%3===0)?'rgba(255,224,170,0.97)':'rgba(90,120,140,0.85)';
    g.fillRect(c*86+10,90,66,210);}
   g.fillStyle='#e8b45a';g.fillRect(0,64,1024,14);       // warm light band
   g.fillStyle='rgba(255,240,210,0.95)';g.fillRect(0,40,1024,10);});
  faceBox(52,14,44,cx,7,cz,podTex,podTex,podTex,podTex,0x39434e);
  var offTex=canvasTex(1024,768,function(g){
   var gr=g.createLinearGradient(0,0,0,768);
   gr.addColorStop(0,'#8fb8cc');gr.addColorStop(1,'#4a7a9c');
   g.fillStyle=gr;g.fillRect(0,0,1024,768);
   for(var r=0;r<10;r++)for(var c=0;c<14;c++){
    g.fillStyle=((r+c)%5===0)?'rgba(255,240,210,0.9)':'rgba(220,238,248,0.35)';
    g.fillRect(c*74+16,r*76+14,42,50);}
   g.fillStyle='#f4f6f8';                                // white fins
   for(var f=0;f<=14;f++)g.fillRect(f*74-7,0,14,768);
   g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(0,0,1024,16);});
  faceBox(46,34,38,cx,31,cz,offTex,offTex,offTex,offTex,0x6a8a9c);
  lmBox(48,1.4,40,cx,48.7,cz,0xdfe7ef,0.9);
  // small white 4PLA letters at the podium corner, east and north
  var signTex=canvasTex(512,160,function(g){
   g.fillStyle='#161c22';g.fillRect(0,0,512,160);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='300 104px sans-serif';g.fillText('4PLA',256,118);});
  var se=P(26.4,-10);
  texPlane(signTex,16,5,se[0],6,se[1],Math.PI/2+0.184);
  var sn=P(10,-22.4);
  texPlane(signTex,16,5,sn[0],6,sn[1],Math.PI+0.184);
 })();
 // --- Sapporo Daibiru site (Minami 2 Nishi 4): PIVOT closed
 // 2023-05 and was demolished; the 19-storey, 98.3m replacement
 // has been under construction since 2024-06, due 2027 (Daibiru).
 // Drawn as a construction site, not a finished building.
 (function daibiruSite(){
  var cx=-18,cz=112;
  lmBox(62,0.6,52,cx,0.3,cz,0x8a929a,0.95);              // site ground
  // hoarding around the site
  [[0,-26,62,1],[0,26,62,1],[-31,0,1,52],[31,0,1,52]].forEach(function(w){
   lmBox(w[2],4,w[3],cx+w[0],2,cz+w[1],0xd8dee6,0.97);});
  signPlane(L3('札幌ダイビル（工事中）','SAPPORO DAIBIRU (CONSTRUCTION)'),
   44,6,cx+32,5.5,cz,Math.PI/2+0.184,'#24303c','#ffd76a');
  // rising frame: columns and floor slabs, part-built
  for(var fl=0;fl<7;fl++)lmBox(46,1.2,38,cx,4+fl*5.2,cz,0xb9c4ce,0.95);
  for(var gx=-20;gx<=20;gx+=10)for(var gz=-16;gz<=16;gz+=16)
   lmBox(1.4,38,1.4,cx+gx,19,cz+gz,0x7c8794,0.95);
  lmBox(46,2,38,cx,39,cz,0x9aa6b2,0.9);
  // tower crane
  // (tower crane removed 2026-12-20: a bare pole and bar with no jib,
  // cab or lights read as a giant T-post over the station plaza; the
  // number and place of real cranes are not checked)
  lmBox(0.4,26,0.4,cx-18,60,cz-18,0x39424e,0.95);
  lmBox(6,3,4,cx-18,45.5,cz-18,0x8a929a,0.95);
 })();
 // --- Landmarks requested 2026-12-10, positions/sizes from OSM
 // footprints, heights/floors from official and reference pages.
 function lmBuilding(w,h,d,x,z,base,win,cols,rows,sign,signBg,signFg,y0,lit){
  y0=y0||0;
  var tex=facadeTex(w,h,base,win,cols,rows,lit===undefined?0.5:lit);
  texBox(w,h,d,x,y0+h/2,z,tex,0x4c5864);
  lmBox(w+2,1.4,d+2,x,y0+h+0.7,z,0xa7b0b8,0.94); // roof slab: grey, not a white board (aerial)
  if(sign){
   signPlane(sign,Math.min(w*0.4,9),7.5,x-0.183*(d/2+0.5),y0+h-5,z-0.983*(d/2+0.5),Math.PI+0.184,signBg,signFg);
   signPlane(sign,Math.min(d*0.35,9),7.5,x+0.983*(w/2+0.5),y0+h-5,z-0.183*(w/2+0.5),Math.PI/2+0.184,signBg,signFg);}}
 var ja=CFG.lang==='ja';
 // Vegas Vegas: Tanukikoji 2-chome (Kinshikan 1-4F), Tanukikoji
 // store in Sapporo Nanairo (Minami 2 Nishi 4), Sapporo store
 // (Kita 4 Nishi 1). Neon red/yellow pachinko signage.
 lmBuilding(35,30,49,297,119,'#3a3f4a','rgba(255,214,120,0.95)',12,7,'ベガスベガス','#7a0d18','#ffd76a');
 lmBuilding(26,28,49,38,167,'#454b58','rgba(255,214,120,0.95)',10,7,'ベガスベガス','#7a0d18','#ffd76a');
 // Vegas Vegas Sapporo store, from photos: a white block with
 // horizontal slit windows, red and gold vertical bands, a corner
 // tower signed VEGAS vertically, red vertical name sign.
 (function vegasSapporo(){
  var cx=232,cz=-885,w=56,h=34,d=52;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function vegasTex(bands){
   return canvasTex(1024,640,function(g){
    g.fillStyle='#e6e2d8';g.fillRect(0,0,1024,640);
    for(var r=0;r<8;r++)for(var c=0;c<6;c++){
     g.fillStyle=((r+c)%4===0)?'rgba(255,220,165,0.95)':'rgba(52,60,70,0.92)';
     g.fillRect(40+c*160,36+r*66,118,30);}
    if(bands){
     var cols=['#b01e28','#c9a13b','#b01e28','#c9a13b','#b01e28'];
     for(var b=0;b<5;b++){g.fillStyle=cols[b];
      g.fillRect(560+b*88,0,64,560);
      g.fillStyle='rgba(255,255,255,0.35)';
      for(var dot=0;dot<14;dot++)g.fillRect(584+b*88,24+dot*38,16,16);}}
    g.fillStyle='#4a1420';g.fillRect(0,560,1024,80);
    for(var e=0;e<8;e++){g.fillStyle='rgba(255,230,185,0.97)';
     g.fillRect(e*128+16,576,96,52);}});}
  faceBox(w,h,d,cx,h/2,cz,vegasTex(true),vegasTex(false),
   vegasTex(false),vegasTex(false),0x8a929a);
  lmBox(w-6,0.8,d-6,cx,h+0.4,cz,0xdfe7ef,0.8);
  // corner tower, north-west, taller than the block
  var tp=P(-w/2+8,-d/2+8);
  var towerTex=canvasTex(256,1024,function(g){
   g.fillStyle='#ece8de';g.fillRect(0,0,256,1024);
   g.fillStyle='#3a3f4a';g.textAlign='center';
   g.font='900 92px sans-serif';
   var word='VEGAS';
   for(var k=0;k<word.length;k++)g.fillText(word[k],128,150+k*108);
   g.fillStyle='#b01e28';g.fillRect(88,720,80,240);});
  faceBox(16,44,16,tp[0],22,tp[1],towerTex,towerTex,towerTex,towerTex,0x8a929a);
  // red vertical name sign on the north face
  var signTex=canvasTex(160,1024,function(g){
   g.fillStyle='#c8102e';g.fillRect(0,0,160,1024);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='900 76px sans-serif';
   var word='ベガスベガス札幌店';
   for(var k=0;k<word.length;k++)g.fillText(word[k],80,110+k*92);});
  var sp=P(-6,-d/2-0.4);
  texPlane(signTex,5,26,sp[0],18,sp[1],Math.PI+0.184);
  var sp2=P(w/2+0.4,-8);
  texPlane(signTex,5,26,sp2[0],18,sp2[1],Math.PI/2+0.184);
 })();
 // Himawari Tower (Kita 4 Nishi 2, pachinko Himawari, 2004).
 // From photos: a glass block with staggered white horizontal
 // bands, a chamfered corner carrying the black screen and
 // 'Himawari Tower', vertical teal letters on the west glass.
 (function himawari(){
  // height: PLATEAU roof 35.9m (6 storeys, official); was 52
  var cx=32,cz=-859,w=24,h=35.9,d=40;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var glassTex=canvasTex(512,1024,function(g){
   var gr=g.createLinearGradient(0,0,512,1024);
   gr.addColorStop(0,'#7d9db0');gr.addColorStop(1,'#3d5a70');
   g.fillStyle=gr;g.fillRect(0,0,512,1024);
   for(var r=0;r<14;r++)for(var c=0;c<6;c++){
    g.fillStyle=((r+c)%4===0)?'rgba(255,240,210,0.9)':'rgba(210,232,245,0.4)';
    g.fillRect(c*86+10,r*72+12,66,48);}
   g.fillStyle='#f2f4f6';                                // staggered white bands
   for(var b=0;b<16;b++){
    var bx=(b%3)*150-40;
    g.fillRect(bx,30+b*62,240,20);}
   g.fillStyle='#1d242c';g.fillRect(0,940,512,84);});
  faceBox(w,h,d,cx,h/2,cz,glassTex,glassTex,glassTex,glassTex,0x5a6a76);
  lmBox(w-3,0.8,d-3,cx,h+0.4,cz,0xdfe7ef,0.8);
  // chamfered north-west corner with the black screen
  var screenTex=canvasTex(384,1024,function(g){
   g.fillStyle='#4a5a68';g.fillRect(0,0,384,1024);
   g.fillStyle='#f2f4f6';
   for(var b=0;b<7;b++)g.fillRect((b%2)*120-30,26+b*62,230,20);
   g.fillStyle='#101418';g.fillRect(32,470,320,470);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='700 44px sans-serif';g.fillRect(92,512,200,34);
   g.fillRect(72,612,240,64);
   g.fillStyle='#f5c400';g.fillRect(32,720,320,90);
   g.fillStyle='#101418';g.fillRect(112,748,160,52);
   g.fillStyle='#ffffff';g.font='700 40px sans-serif';
   g.fillRect(92,852,200,36);});
  var cp=P(-w/2+1,-d/2+1);
  texPlane(screenTex,17,50,cp[0],26,cp[1],-Math.PI*0.75+0.184);
  // vertical teal letters on the west glass
  var vertTex=canvasTex(160,1024,function(g){
   g.clearRect(0,0,160,1024);
   g.fillStyle='#2ec4b6';g.textAlign='center';
   g.font='900 110px sans-serif';
   var word='';
   for(var k=0;k<word.length;k++)g.fillText(word[k],80,190+k*190);});
  var vp=P(-w/2-0.4,4);
  texPlane(vertTex,7,42,vp[0],28,vp[1],-Math.PI/2+0.184);
 })();
 // Tokyu Department Store Sapporo (Kita 4 Nishi 2, 10F, 1973).
 // From photos: vertical pleated fins, a set-back glass top floor,
 // a slim west tower with blue glass strips and the silver clock
 // needle, and the big blue vertical TOKYU sign.
 (function tokyu(){
  var cx=90,cz=-842,w=96,h=42,d=92;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function finTex(cols){
   return canvasTex(1024,640,function(g){
    g.fillStyle='#d9d4c8';g.fillRect(0,0,1024,640);
    var cw=1024/cols;
    for(var c=0;c<cols;c++){
     var x=c*cw;
     var gr=g.createLinearGradient(x,0,x+cw,0);
     gr.addColorStop(0,'#a9a294');gr.addColorStop(0.4,'#e6e1d4');
     gr.addColorStop(1,'#8f897c');
     g.fillStyle=gr;g.fillRect(x,96,cw,444);
     g.fillStyle=((c%4)===1)?'rgba(255,220,165,0.95)':'rgba(70,96,120,0.9)';
     g.fillRect(x+cw*0.34,110,cw*0.32,416);}
    g.fillStyle='#4a4238';g.fillRect(0,84,1024,14);       // shadow gap
    g.fillStyle='#cac3b4';g.fillRect(0,0,1024,84);        // top floor
    for(var t=0;t<cols;t++){g.fillStyle=(t%3===0)?'rgba(255,220,165,0.95)':'rgba(80,110,140,0.92)';
     g.fillRect(t*cw+cw*0.14,12,cw*0.72,60);}
    g.fillStyle='#e8e4da';g.fillRect(0,540,1024,100);     // ground floor
    for(var e=0;e<10;e++){g.fillStyle='rgba(255,232,190,0.97)';
     g.fillRect(e*102+14,560,74,68);}});}
  faceBox(w,h,d,cx,h/2,cz,finTex(18),finTex(18),finTex(20),finTex(20),0x8a8478);
  lmBox(w-8,0.8,d-8,cx,h+0.4,cz,0xdfe7ef,0.75);
  var ph=P(24,10);lmBox(20,6,18,ph[0],h+3,ph[1],0xd8d2c4,0.97);
  // slim west tower, taller than the block, blue glass strips
  var towerTex=canvasTex(256,1024,function(g){
   g.fillStyle='#d5cfc0';g.fillRect(0,0,256,1024);
   g.fillStyle='#2a5f9e';g.fillRect(28,60,64,900);
   g.fillStyle='#3a74b8';g.fillRect(164,60,64,900);
   g.fillStyle='rgba(255,255,255,0.5)';
   for(var r=0;r<16;r++){g.fillRect(28,60+r*56,64,5);g.fillRect(164,60+r*56,64,5);}});
  var tp=P(-w/2+9,-d/2+14);
  faceBox(18,58,20,tp[0],29,tp[1],towerTex,towerTex,towerTex,towerTex,0x8a8478);
  // silver clock needle above the tower, with the round clock face
  lmBox(2.2,26,2.2,tp[0],58+13,tp[1],0xc9d2da,0.98);
  var needle=new THREE.Mesh(new THREE.ConeGeometry(2.6,12,10),
   new THREE.MeshLambertMaterial({color:0xd8e0e8,transparent:true,opacity:0.98}));
  needle.position.set(tp[0],58+26+5,tp[1]);needle.renderOrder=8;scene.add(needle);
  var clockTex=canvasTex(256,256,function(g){
   g.fillStyle='#1d2733';g.beginPath();g.arc(128,128,122,0,Math.PI*2);g.fill();
   g.strokeStyle='#ffffff';g.lineWidth=10;
   for(var i=0;i<12;i++){var a=i*Math.PI/6;
    g.beginPath();
    g.moveTo(128+88*Math.cos(a),128+88*Math.sin(a));
    g.lineTo(128+112*Math.cos(a),128+112*Math.sin(a));g.stroke();}
   g.lineWidth=14;g.beginPath();g.moveTo(128,128);g.lineTo(128,52);g.stroke();
   g.beginPath();g.moveTo(128,128);g.lineTo(182,150);g.stroke();});
  var ck=P(-w/2+9,-d/2+3.6);
  var clock=new THREE.Mesh(new THREE.CircleGeometry(5.5,28),
   new THREE.MeshBasicMaterial({map:clockTex,transparent:true,depthWrite:false}));
  clock.position.set(ck[0],54,ck[1]);clock.rotation.y=Math.PI+0.184;
  clock.renderOrder=10;scene.add(clock);
  // big blue vertical TOKYU sign, east end of the north face
  var signTex=canvasTex(256,1024,function(g){
   g.fillStyle='#1448c8';g.fillRect(0,0,256,1024);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='900 150px sans-serif';
   var word='TOKYU';
   for(var k=0;k<word.length;k++)g.fillText(word[k],150,190+k*168);
   g.font='900 62px sans-serif';
   var jp='さっぽろ東急百貨店';
   for(var j=0;j<jp.length;j++)g.fillText(jp[j],52,120+j*96);});
  var sp=P(w/2-10,-d/2-1.2);
  texPlane(signTex,11,36,sp[0],23,sp[1],Math.PI+0.184);
  var sp2=P(w/2+0.4,-d/2+10);
  texPlane(signTex,11,36,sp2[0],23,sp2[1],Math.PI/2+0.184);
 })();
 // New Otani Inn Sapporo (Kita 2 Nishi 1, 13F, 1982)
 lmBuilding(47,46,70,231,-598,'#b8a894','rgba(44,58,72,0.92)',12,13,L3('ニューオータニイン札幌','NEW OTANI INN'),'#24303c','#f4ead8');
 // Akarenga Terrace / Sapporo Mitsui JP Building (Kita 2 Nishi 4,
 // 20F, 99.95m): brick-red commercial podium, office tower above.
 // From photos: blue glass tower over a glass podium signed
 // 'Akarenga TERRACE' in red-orange letters.
 (function akarengaTerrace(){
  var podTex=canvasTex(1024,256,function(g){
   g.fillStyle='#2c3e4a';g.fillRect(0,0,1024,256);
   for(var c=0;c<20;c++){
    g.fillStyle=(c%3===0)?'rgba(255,232,190,0.97)':'rgba(150,190,205,0.85)';
    g.fillRect(c*52+7,58,38,180);}
   g.fillStyle='#e8e4da';g.fillRect(0,0,1024,40);
   g.fillStyle='#d84a2a';g.textAlign='left';
   g.font='700 44px sans-serif';g.fillText('Akarenga',36,34);
   g.font='700 26px sans-serif';g.fillText('T E R R A C E',330,34);});
  faceBox(92,16,58,-136,8,-545,podTex,podTex,podTex,podTex,0x6a7a84);
  lmBox(92,1.2,58,-136,16.6,-545,0xdfe7ef,0.85);
  var towerTex=canvasTex(640,1024,function(g){
   var gr=g.createLinearGradient(0,0,0,1024);
   gr.addColorStop(0,'#7fa8c4');gr.addColorStop(1,'#3d6484');
   g.fillStyle=gr;g.fillRect(0,0,640,1024);
   for(var r=0;r<20;r++)for(var c=0;c<14;c++){
    g.fillStyle=((r*5+c*7)%6<2)?'rgba(255,240,210,0.95)':'rgba(215,238,250,0.45)';
    g.fillRect(c*46+9,r*50+12,28,30);}
   g.fillStyle='rgba(40,70,100,0.9)';g.fillRect(288,0,64,1024);
   g.fillStyle='#4a90d8';g.fillRect(0,0,640,12);});
  faceBox(70,84,48,-146,16+42,-545,towerTex,towerTex,towerTex,towerTex,0x5a7a94);
  lmBox(70,1.4,48,-146,100.7,-545,0xdfe7ef,0.9);
 })();
 // Nissei Sapporo Building (Kita 3 Nishi 4, 23F, 99.879m):
 // office tower west, 4F commercial podium east to Ekimae-dori.
 // From photos: a white square tower, small windows between
 // vertical ribs, a teal glass strip at the corner, and a low
 // glass podium glowing warm.
 (function nissei(){
  var podTex=canvasTex(1024,256,function(g){
   g.fillStyle='#e8e2d4';g.fillRect(0,0,1024,256);
   for(var r=0;r<3;r++)for(var c=0;c<22;c++){
    g.fillStyle=((r+c)%4===0)?'rgba(255,240,210,0.98)':'rgba(190,220,215,0.92)';
    g.fillRect(c*47+6,r*78+16,35,58);}
   g.fillStyle='#f4f2ec';g.fillRect(0,0,1024,14);});
  faceBox(96,16,54,-151,8,-643,podTex,podTex,podTex,podTex,0xb9c2ca);
  lmBox(96,1.2,54,-151,16.6,-643,0xdfe7ef,0.85);
  var towerTex=canvasTex(640,1024,function(g){
   g.fillStyle='#a2aab0';g.fillRect(0,0,640,1024);
   for(var r=0;r<20;r++)for(var c=0;c<13;c++){
    g.fillStyle=((r*7+c*3)%5<2)?'rgba(255,238,205,0.97)':'rgba(80,110,128,0.92)';
    g.fillRect(c*49+16,r*50+14,20,26);}
   g.fillStyle='#c9c6bc';
   for(var f=0;f<=13;f++)g.fillRect(f*49-3,0,7,1024);
   g.fillStyle='rgba(70,140,140,0.92)';g.fillRect(0,0,52,1024);
   g.fillStyle='rgba(255,255,255,0.5)';
   for(var s2=0;s2<20;s2++)g.fillRect(0,s2*50,52,5);});
  faceBox(64,100,72,-171,50,-669,towerTex,towerTex,towerTex,towerTex,0xb9c2ca);
  lmBox(64,1.4,72,-171,100.7,-669,0xdfe7ef,0.9);
  signPlane(L3('日本生命札幌ビル','NISSEI SAPPORO'),36,6,-171,94,-706,Math.PI+0.184,'#a2aab0','#39434e');
 })();
 // Daimaru Sapporo (west block of JR Tower, store B1-8F): detailed
 // facade panel on the station podium south face, no second box.
 // Daimaru is drawn with the station complex (sapporoStation).
 // Kinokuniya Sapporo Honten in sapporo55 (Kita 5 Nishi 5-7,
 // 43.0673,141.3482 = -309,-925; the old box sat a block too far
 // west). 5F building. From photos: white block, the lower two
 // floors all warm glass with bookshelves inside, small square
 // windows above on the south face, horizontal strip windows on
 // the east face, dark horizontal bands on the west face, blue
 // name letters at the top corner.
 (function kinokuniya(){
  var cx=-313,cz=-924,w=88,d=46;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var glassTex=canvasTex(1024,256,function(g){
   var gr=g.createLinearGradient(0,0,0,256);
   gr.addColorStop(0,'rgba(255,240,205,0.98)');
   gr.addColorStop(1,'rgba(214,226,228,0.95)');
   g.fillStyle=gr;g.fillRect(0,0,1024,256);
   var cols=['#b04a3a','#3a5a8c','#c9a13b','#4a7a5c','#7a4a6b','#d8d2c4'];
   for(var r=0;r<2;r++)for(var c=0;c<44;c++){
    g.fillStyle=cols[(r*7+c*3)%6];
    g.fillRect(18+c*23,58+r*86,15,58);}
   g.fillStyle='rgba(70,90,105,0.9)';
   for(var m=0;m<=16;m++)g.fillRect(m*64-2,0,4,256);
   g.fillRect(0,124,1024,7);
   g.fillStyle='#f2f0e8';g.fillRect(0,0,1024,26);
   g.fillStyle='rgba(40,52,64,0.92)';g.fillRect(452,150,120,106);});
  faceBox(w,11,d,cx,5.5,cz,glassTex,glassTex,glassTex,glassTex,0x9aa6ae);
  function upperTex(kind){
   return canvasTex(1024,448,function(g){
    g.fillStyle='#eef0ee';g.fillRect(0,0,1024,448);
    g.strokeStyle='rgba(150,158,160,0.5)';g.lineWidth=2;
    for(var x=0;x<=1024;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,448);g.stroke();}
    if(kind==='strip'){
     for(var r=0;r<3;r++){
      g.fillStyle=(r===1)?'rgba(255,232,190,0.97)':'rgba(96,130,150,0.92)';
      g.fillRect(36,64+r*128,952,52);
      g.fillStyle='rgba(240,242,240,0.9)';
      for(var c=0;c<16;c++)g.fillRect(36+c*60,64+r*128,5,52);}}
    else if(kind==='band'){
     for(var b=0;b<3;b++){g.fillStyle='rgba(52,62,72,0.92)';
      g.fillRect(0,58+b*132,1024,44);}}
    else{
     for(var r2=0;r2<3;r2++)for(var c2=0;c2<9;c2++){
      g.fillStyle=((r2*3+c2)%5===0)?'rgba(255,226,170,0.97)':'rgba(58,72,86,0.94)';
      g.fillRect(70+c2*104,56+r2*132,42,52);}}});}
  faceBox(w,19,d,cx,11+9.5,cz,upperTex('strip'),upperTex('band'),
   upperTex('square'),upperTex('square'),0x8a959e);
  lmBox(w+2,1.2,d+2,cx,30.6,cz,0xdfe7ef,0.9);
  // blue name letters, top of the south and east faces
  var sp=P(-16,d/2+0.5);
  signPlane(L3('紀伊國屋書店','KINOKUNIYA'),34,6,sp[0],27,sp[1],0.184,'#eef0ee','#1c3f9e');
  var sp2=P(w/2+0.5,-6);
  signPlane(L3('紀伊國屋書店','KINOKUNIYA'),30,6,sp2[0],27,sp2[1],Math.PI/2+0.184,'#eef0ee','#1c3f9e');
  var sp3=P(18,d/2+0.5);
  signPlane('sapporo55',22,4.5,sp3[0],12.6,sp3[1],0.184,'#f2f0e8','#39434e');
  // entrance canopy, south-east corner
  var cp=P(26,d/2+3);
  lmBox(24,0.7,7,cp[0],5.6,cp[1],0xe8e4da,0.97);
 })();
 // Old Sumitomo Life Sapporo Building site (Kita 5 Nishi 5-2,
 // 43.0667,141.3483 = -297,-854), south of Kinokuniya. The
 // Century Royal Hotel closed 2024-05-31 and the 23F building
 // was demolished by 2026-03; redevelopment is due 2028-2031.
 // Drawn as the present fenced vacant lot, not the old tower.
 (function sumitomoSite(){
  var cx=-297,cz=-854;
  lmBox(78,0.6,54,cx,0.3,cz,0x9aa2a8,0.95);
  lmBox(60,0.5,38,cx,0.65,cz,0xe6edf4,0.85);
  [[0,-27,78,1],[0,27,78,1],[-39,0,1,54],[39,0,1,54]].forEach(function(w){
   lmBox(w[2],3.6,w[3],cx+w[0],1.8,cz+w[1],0xd8dee6,0.97);});
  signPlane(L3('旧住友生命札幌ビル跡地（再開発予定）','OLD SUMITOMO LIFE SITE'),
   52,6,cx,5.2,cz+27.6,0.184,'#24303c','#ffd76a');
  signPlane(L3('旧住友生命札幌ビル跡地（再開発予定）','OLD SUMITOMO LIFE SITE'),
   52,6,cx,5.2,cz-27.6,Math.PI+0.184,'#24303c','#ffd76a');
 })();
 // Sapporo Tokyu Rei Hotel (Minami 4 Nishi 5-1, 12F, 575 rooms).
 // From photos: white slabs bent in an L, red-brown towers at
 // both ends and the corner, small square windows, and a
 // red-brown pleated podium with the entrance and a screen.
 (function tokyuRei(){
  var cx=-77,cz=445;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var podTex=canvasTex(1024,256,function(g){
   g.fillStyle='#9c4a3c';g.fillRect(0,0,1024,256);
   for(var x=0;x<1024;x+=42){
    g.fillStyle='rgba(255,214,190,0.35)';g.fillRect(x,0,10,256);
    g.fillStyle='rgba(70,28,22,0.55)';g.fillRect(x+24,0,8,256);}
   for(var c=0;c<12;c++){g.fillStyle='rgba(46,34,34,0.92)';
    g.fillRect(40+c*84,66,34,52);}
   g.fillStyle='rgba(255,232,190,0.97)';g.fillRect(412,150,200,106);
   g.fillStyle='#5c2c24';g.fillRect(0,0,1024,18);});
  faceBox(112,13,48,cx,6.5,cz,podTex,podTex,podTex,podTex,0x7c3c32);
  lmBox(114,1.1,50,cx,13.6,cz,0xdfe7ef,0.88);
  var whiteTex=canvasTex(1024,640,function(g){
   g.fillStyle='#f2f0ea';g.fillRect(0,0,1024,640);
   for(var r=0;r<9;r++)for(var c=0;c<20;c++){
    g.fillStyle=((r*5+c*3)%6===0)?'rgba(255,226,170,0.97)':'rgba(74,90,104,0.92)';
    g.fillRect(28+c*50,34+r*66,26,34);}
   g.strokeStyle='rgba(160,152,140,0.45)';g.lineWidth=2;
   for(var y=0;y<=640;y+=66){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}});
  var a=P(-18,-9);
  faceBox(74,34,22,a[0],13+17,a[1],whiteTex,whiteTex,whiteTex,whiteTex,0x9aa6ae);
  lmBox(76,1.2,24,a[0],47.6,a[1],0xdfe7ef,0.9);
  var b=P(36,3);
  faceBox(40,34,38,b[0],13+17,b[1],whiteTex,whiteTex,whiteTex,whiteTex,0x9aa6ae);
  lmBox(42,1.2,40,b[0],47.6,b[1],0xdfe7ef,0.9);
  // red-brown towers: west end, corner, east end
  [[-54,-9,9,24],[17,-9,10,26],[54,3,9,40]].forEach(function(t){
   var tp=P(t[0],t[1]);
   lmBox(t[2],50,t[3],tp[0],25,tp[1],0xa04a3a,0.97);
   lmBox(t[2]+1.4,1.2,t[3]+1.4,tp[0],50.6,tp[1],0xdfe7ef,0.9);});
  var signTex=canvasTex(192,1024,function(g){
   g.fillStyle='#9c4a3c';g.fillRect(0,0,192,1024);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.font='900 84px sans-serif';
   var word=L3('札幌東急REIホテル','TOKYU REI');
   for(var k=0;k<word.length;k++)g.fillText(word[k],96,110+k*96);});
  var sp=P(17,-22.6);
  texPlane(signTex,6,34,sp[0],30,sp[1],Math.PI+0.184);
  var sp2=P(-18,-23.9);
  signPlane(L3('札幌東急REIホテル','SAPPORO TOKYU REI HOTEL'),40,6,sp2[0],10.5,sp2[1],Math.PI+0.184,'#5c2c24','#ffffff');
 })();
 // Prominent hotels redrawn as permanent landmarks from photo
 // checks (2026-12-10). Each: real colour/form/sign, not the
 // generic selected-hotel body. Remaining hotels follow in
 // later batches; their selected bodies stay as they are.
 var hotelTexCache={};
 function hotelTex(kind,base,accent){
  var key=kind+'|'+base+'|'+accent;
  if(hotelTexCache[key])return hotelTexCache[key];
  var tex=canvasTex(256,512,function(g){g.scale(0.5,0.5);
   g.fillStyle=base;g.fillRect(0,0,512,1024);
   if(kind==='stripes'){ // Cross: white/dark horizontal bands
    for(var r=0;r<18;r++){
     g.fillStyle=(r%2)?'#3c424a':'#ececea';g.fillRect(0,r*57,512,57);
     g.fillStyle=(r%2)?'rgba(255,226,170,0.95)':'rgba(70,90,108,0.92)';
     for(var c=0;c<7;c++)g.fillRect(26+c*70,r*57+16,46,24);}}
   else if(kind==='darkgrid'){ // Mercure: dark wall, white grid
    g.strokeStyle='rgba(240,240,240,0.85)';g.lineWidth=5;
    for(var x=0;x<=512;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,1024);g.stroke();}
    for(var y=0;y<=1024;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}
    for(var r2=0;r2<16;r2++)for(var c2=0;c2<8;c2++){
     g.fillStyle=((r2+c2)%5===0)?'rgba(255,226,170,0.97)':'rgba(120,150,168,0.92)';
     g.fillRect(c2*64+20,r2*64+18,26,30);}}
   else if(kind==='fins'){ // Granbell: pale piers, dark window bands
    for(var c3=0;c3<8;c3++){
     g.fillStyle='rgba(52,58,64,0.92)';g.fillRect(c3*64+30,0,30,1024);
     for(var r3=0;r3<13;r3++){
      g.fillStyle=((r3+c3)%5===0)?'rgba(255,226,170,0.97)':'rgba(130,155,172,0.92)';
      g.fillRect(c3*64+34,r3*79+18,22,36);}}}
   else if(kind==='vfin'){ // silver vertical fins, slit windows
    for(var c5=0;c5<16;c5++){
     g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(c5*32,0,7,1024);
     g.fillStyle='rgba(40,52,64,0.55)';g.fillRect(c5*32+24,0,5,1024);
     for(var r5=0;r5<15;r5++){
      g.fillStyle=((r5*5+c5)%7===0)?'rgba(255,226,170,0.97)':'rgba(52,72,92,0.94)';
      g.fillRect(c5*32+11,r5*68+16,12,38);}}}
   else if(kind==='glass'){ // blue glass curtain, floor bands
    var gr=g.createLinearGradient(0,0,512,1024);
    gr.addColorStop(0,'#9fc6da');gr.addColorStop(0.5,'#4d7d9c');
    gr.addColorStop(1,'#2f546e');g.fillStyle=gr;g.fillRect(0,0,512,1024);
    g.strokeStyle='rgba(235,248,252,0.6)';g.lineWidth=3;
    for(var x3=0;x3<=512;x3+=42){g.beginPath();g.moveTo(x3,0);g.lineTo(x3,1024);g.stroke();}
    for(var y3=0;y3<=1024;y3+=64){g.beginPath();g.moveTo(0,y3);g.lineTo(512,y3);g.stroke();}
    for(var r6=0;r6<16;r6++)for(var c6=0;c6<12;c6++)
     if((r6*3+c6)%6===0){g.fillStyle='rgba(255,240,210,0.92)';
      g.fillRect(c6*42+7,r6*64+12,28,40);}}
   else if(kind==='brick'){ // brick wall, small grid windows
    g.strokeStyle='rgba(0,0,0,0.20)';g.lineWidth=1;
    for(var by=0;by<1024;by+=12){g.beginPath();g.moveTo(0,by);g.lineTo(512,by);g.stroke();}
    for(var r7=0;r7<15;r7++)for(var c7=0;c7<8;c7++){
     g.fillStyle=((r7*3+c7)%6===0)?'rgba(255,226,170,0.97)':'rgba(48,64,80,0.94)';
     g.fillRect(28+c7*60,r7*68+18,34,40);
     g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(28+c7*60,r7*68+58,34,4);}}
   else if(kind==='balc'){ // balcony rows over the windows
    for(var r8=0;r8<14;r8++){
     g.fillStyle='rgba(0,0,0,0.22)';g.fillRect(0,r8*73+52,512,16);
     for(var c8=0;c8<8;c8++){
      g.fillStyle=((r8*3+c8)%5===0)?'rgba(255,226,170,0.97)':'rgba(56,76,94,0.94)';
      g.fillRect(24+c8*60,r8*73+12,40,40);}}}
   else if(kind==='dark'){ // dark slab, sparse small windows
    for(var r9=0;r9<15;r9++)for(var c9=0;c9<7;c9++){
     g.fillStyle=((r9*4+c9)%6===0)?'rgba(255,226,170,0.97)':'rgba(140,165,182,0.92)';
     g.fillRect(34+c9*68,r9*68+20,36,34);}
    g.strokeStyle='rgba(255,255,255,0.12)';g.lineWidth=2;
    for(var y4=0;y4<=1024;y4+=68){g.beginPath();g.moveTo(0,y4);g.lineTo(512,y4);g.stroke();}}
   else{ // small square windows in a regular grid
    for(var r4=0;r4<16;r4++)for(var c4=0;c4<9;c4++){
     g.fillStyle=((r4*3+c4)%6===0)?'rgba(255,226,170,0.97)':'rgba(58,74,90,0.93)';
     g.fillRect(24+c4*54,30+r4*62,30,38);}
    g.strokeStyle='rgba(0,0,0,0.14)';g.lineWidth=2;
    for(var y2=0;y2<=1024;y2+=62){g.beginPath();g.moveTo(0,y2);g.lineTo(512,y2);g.stroke();}}
   g.fillStyle=accent;g.fillRect(0,0,512,14);});
  hotelTexCache[key]=tex;return tex;}
 function hotelBlock(cx,cz,w,d,h,kind,base,accent,sign,signBg,signFg,podH){
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var tex=hotelTex(kind,base,accent);
  if(podH){
   var podKey='pod|'+accent;
   var podTex=hotelTexCache[podKey]||(hotelTexCache[podKey]=canvasTex(512,128,function(g){g.scale(0.5,0.5);
    g.fillStyle='#2c3842';g.fillRect(0,0,1024,256);
    for(var c=0;c<16;c++){
     g.fillStyle=(c%3===0)?'rgba(255,232,190,0.97)':'rgba(150,190,205,0.88)';
     g.fillRect(c*64+8,44,48,190);}
    g.fillStyle=accent;g.fillRect(0,0,1024,22);}));
   faceBox(w+2,podH,d+2,cx,podH/2,cz,podTex,podTex,podTex,podTex,0x6a7a84);
   lmBox(w+3,1.1,d+3,cx,podH+0.6,cz,0xdfe7ef,0.88);}
  var y0=podH||0;
  faceBox(w,h-y0,d,cx,y0+(h-y0)/2,cz,tex,tex,tex,tex,0x8a959e);
  lmBox(w-8,1.3,d-8,cx,h+0.7,cz,0xdfe7ef,0.9);
  if(!sign)return;
  var sp=P(0,d/2+0.5);
  signPlane(sign,Math.min(w*0.55,15),6,sp[0],h-6,sp[1],0.184,signBg,signFg);
  var sp2=P(w/2+0.5,0);
  signPlane(sign,Math.min(d*0.45,10),6,sp2[0],h-6,sp2[1],Math.PI/2+0.184,signBg,signFg);
  var sp3=P(0,-d/2-0.5);
  signPlane(sign,Math.min(w*0.55,15),6,sp3[0],h-6,sp3[1],Math.PI+0.184,signBg,signFg);}
 // Cross Hotel Sapporo (Kita 2 Nishi 2, 18F, ~72m): white/dark
 // horizontal stripes, glass podium, CROSS HOTEL on dark band.
 // Footprint and height from PLATEAU (roof 63-67m, 33x20m, centre
 // 105,-563). The old box (119,-552, 38x40) stood on the narrow
 // street east of the hotel and on its neighbours.
 hotelBlock(105,-563,33,20,66,'stripes','#ececea','#2e3238',
  'CROSS HOTEL','#8a8f94','#ffffff',10);
 // Hotel Resol Trinity Sapporo (Odori Nishi 5, 14F): pale pink
 // beige slab, small grid windows, dark stone + brick podium.
 hotelBlock(-168,-60,46,34,46,'grid','#e3c8b8','#7a2e4a',
  L3('ホテルリソルトリニティ札幌','HOTEL RESOL TRINITY'),'#4a3430','#ffffff',9);
 // Mercure Sapporo (Minami 4 Nishi 2, 15F): dark wall with a
 // white grid, pink mercure sign, pale glass podium.
 hotelBlock(279,388,17,11,52,'darkgrid','#3a3230','#d81e7a',
  'mercure HOTEL','#2c2624','#ff4fa0',9);
 // Susukino Granbell Hotel (Minami 5 Nishi 2, 17F, 58.85m, 2021):
 // pale piers and dark window bands over a black podium. Footprint
 // from PLATEAU (20x44m, roof 54.9m, centre 326.6,509), height
 // official (Muse, skyskysky). The old box (322,450) stood on a 33m
 // neighbour 59m north.
 hotelBlock(326.6,509,20,44,58.85,'fins','#d8d2c6','#2e3238',
  'GRANBELL HOTEL','#1e2226','#cfe4ff',8);
 // Mitsui Garden Hotel Sapporo (Kita 5 Nishi 6-18-3, 14F) and
 // its West annex (Kita 5 Nishi 6-2-4, 13F): two towers side by
 // side on the south side of Kita-5-jo-dori, West on the west.
 // Map positions 43.06656,141.34701 / 43.06653,141.34665; the
 // main tower was drawn 50m north-west, wrapped in generic
 // buildings, so it looked enclosed (user check 2026-12-10).
 hotelBlock(-407,-838,26,31,46,'grid','#ece8e0','#7a5a44',
  L3('三井ガーデンホテル札幌','MITSUI GARDEN HOTEL'),'#5c4632','#ffffff',8);
 hotelBlock(-435,-834,27,31,44,'vfin','#dcdcd8','#9a4a38',
  L3('三井ガーデンホテル札幌ウエスト','MITSUI GARDEN HOTEL WEST'),'#5c4632','#ffffff',8);
 // Keio Plaza Hotel Sapporo (Kita 5 Nishi 7, 22F): white slab
 // tower with a small square-window grid behind a wide beige
 // podium signed KEIO PLAZA HOTEL.
 hotelBlock(-571,-823,80,62,85,'grid','#eceae6','#2e4a6b',
  'KEIO PLAZA HOTEL','#e8e2d4','#2e3438',12);
 // Hotel Forza Sapporo Ekimae (Kita 3 Nishi 2, 19F): white
 // finned tower on Ekimae-dori. Footprint from PLATEAU (40x22m,
 // roof 69.9m, centre 72.3,-714.3), height official 70.4m (2020).
 // The old box (68,-694) stood on the 38m building north of it.
 hotelBlock(72.3,-714.3,40,22,70.4,'fins','#f2f2ee','#2b2b2b',
  L3('ホテルフォルツァ札幌駅前','HOTEL FORZA'),'#2b2b2b','#ffffff',8);
 // ANA Crowne Plaza Sapporo (Kita 3 Nishi 1, 26F): white panel
 // slab, small square windows, red-brick podium, ANA sign.
 hotelBlock(270,-731,44,40,86,'grid','#e8e8e6','#c8102e',
  'ANA CROWNE PLAZA','#f2f2f0','#26303a',10);
 // --- Batch 2 (2026-12-10): Ekimae / Odori / Susukino hotels,
 // each checked against exterior photos before drawing. ---
 // Richmond Hotel Sapporo Ekimae (Kita 3 Nishi 1, 14F): beige
 // tile slab, small square windows, dark green ground floor.
 hotelBlock(206,-702,39,42,48,'grid','#cfc0a8','#234038',
  'Richmond Hotel','#1e2e28','#ffffff',6);
 // THE GATE HOTEL Sapporo by HULIC (Kita 3 Nishi 3, 20F, hotel
 // 10-20F): white vertical fins and blue glass, wide podium.
 hotelBlock(-49,-699,50,50,72,'vfin','#e8ecee','#5a7a94',
  'THE GATE HOTEL','#e8ecee','#2c3438',14);
 // Tokyu Stay Sapporo (Minami 1 Nishi 1, 14F): silver-grey
 // metal panel tower, fine vertical fins, slit windows.
 hotelBlock(411,-25,24,10,48,'vfin','#c9ced2','#8a6d4f',
  'TOKYU STAY','#c9ced2','#3a4248',7);
 // The Royal Park Canvas Sapporo Odori Park (Odori Nishi 1,
 // 11F): light grey facade, wooden slat screens between the
 // window rows, facing Odori Park.
 hotelBlock(314,-148,49,45,40,'fins','#ddd6c8','#5a4632',
  'THE ROYAL PARK CANVAS','#3a3128','#ffffff',8);
 // Richmond Hotel Sapporo Odori (Minami 2 Nishi 4, 11F):
 // pinkish-beige brick tile, red Richmond Hotel letters.
 hotelBlock(17,171,15,49,40,'brick','#cbb096','#7a1f2b',
  'Richmond Hotel','#f4ead8','#b02a30',7);
 // Tokyu Stay Sapporo Odori (Minami 2 Nishi 5, 13F): white
 // tower, square-window grid, blue Tokyu Stay sign.
 hotelBlock(-139,122,28,21,46,'grid','#eceae6','#005bac',
  'TOKYU STAY','#005bac','#ffffff',7);
 // Hotel Sapporo Garden Palace (Kita 1 Nishi 6, 14F): beige
 // upper facade, small square windows, curved roofline.
 hotelBlock(-350,-339,36,10,50,'grid','#c9b797','#5a4632',
  L3('札幌ガーデンパレス','SAPPORO GARDEN PALACE'),'#5a4632','#ffffff',16);
 (function gardenCyl(){
  var cyl=new THREE.Mesh(new THREE.CylinderGeometry(9,9,20,20),
   new THREE.MeshBasicMaterial({color:0x7a5a44,transparent:true,opacity:0.97,depthWrite:true}));
  cyl.position.set(-378,10,-330);cyl.renderOrder=7;scene.add(cyl);})();
 // Sotetsu Fresa Inn Sapporo Susukino (Minami 5 Nishi 2, 13F):
 // grey panels in varying shades, geometric block pattern.
 hotelBlock(303,378,39,45,46,'dark','#8b9298','#7fb3d5',
  'FRESA INN','#2c3438','#ffffff',7);
 // ANA Holiday Inn Sapporo Susukino (Minami 5 Nishi 3, 9F):
 // pink-beige slab, uniform windows, green Holiday Inn sign.
 // Footprint and height from PLATEAU (202.1,465.2, 27.8 x 39.2 m, roof
 // 24.4 m = 9 storeys; tools/real_near.js). The old 43 x 34 box also
 // covered the N-Grande building of Ramen Yokocho to the west.
 hotelBlock(202,465,28,39,24.4,'grid','#e0c8b8','#5aa13c',
  'Holiday Inn','#1e6b34','#ffffff',7);
 // Super Hotel Sapporo Susukino (Minami 6 Nishi 2, 15F):
 // a narrow dark pencil tower, white balconies stacked in a
 // single column, blue-and-yellow sign (official photo).
 hotelBlock(343,571,24,30,52,'balc','#33373c','#2456a6',
  'SUPER HOTEL','#1f4e79','#ffd76a',6);
 // Vessel Hotel Campana Susukino (Minami 5 Nishi 6, 13F):
 // light grey-white facade over dark lower floors.
 hotelBlock(-191,539,17,35,48,'balc','#d9d9d6','#3f4448',
  'VESSEL HOTEL CAMPANA','#2c3438','#ffffff',10);
 // --- Batch 3 (2026-12-10): Odori / Susukino / Nakajima hotels,
 // each checked against exterior photos and map positions. ---
 // Dormy Inn Premium Sapporo (Minami 2 Nishi 6, 9F): dark brown
 // stone tile, wooden low-rise front on Tanukikoji.
 hotelBlock(-250,220,17,49,30,'brick','#5a4a3c','#d9b23c',
  'dormy inn Premium','#2c2622','#ffffff',7);
 // La'gent Stay Sapporo Odori (Minami 2 Nishi 5, 14F): pale grey
 // panel tower over a chequered mosaic podium, red sign letters.
 hotelBlock(-101,122,43,48,48,'grid','#c2c6ca','#2f4a3a',
  "La'gent Stay",'#f2f2f0','#c8102e',12);
 // Via Inn Prime Sapporo Odori (Minami 3 Nishi 2, 14F): cream
 // panels with dark vertical stripes over a red-brick base.
 hotelBlock(269,200,10,19,48,'vfin','#d9cfc0','#8a4a38',
  'VIA INN PRIME','#4a3a30','#ffffff',8);
 // The Knot Sapporo (Minami 3 Nishi 3, 13F, 45.44m): off-white
 // panels, slit windows, glass corner, red-brick low-rise.
 hotelBlock(109,224,20,32,45,'vfin','#e3e0da','#2b2b2b',
  'THE KNOT SAPPORO','#2b2b2b','#ffffff',8);
 // Hotel Vista Sapporo Odori (Minami 3 Nishi 5, 13F): slim white
 // tower, vertical glass strip and stacked white balconies.
 hotelBlock(-90,257,30,28,44,'balc','#eceae6','#222222',
  'HOTEL VISTA','#222222','#ffffff',6);
 // APA Hotel Sapporo Susukino Ekimae (Minami 4 Nishi 2, 10F):
 // brown brick-tile upper floors over an orange low-rise.
 hotelBlock(347,372,25,48,34,'brick','#8a6a58','#ff7a00',
  'APA HOTEL','#ff7a00','#ffffff',7);
 // Daiwa Roynet Hotel Sapporo Susukino (Minami 4 Nishi 1, 13F):
 // cream panel slab, purple Daiwa Roynet logo.
 hotelBlock(406,347,48,18,44,'grid','#e2dccf','#6a3a8a',
  'Daiwa Roynet Hotel','#f2f0ea','#5a2e7a',7);
 // Comfort Hotel Sapporo Susukino (Minami 5 Nishi 1, 12F):
 // white-grey panel tower, black Comfort Hotel letters.
 hotelBlock(409,396,32,16,42,'vfin','#e8e8e6','#2c3438',
  'Comfort Hotel','#f2f2f0','#2c3438',6);
 // Hotel Route Inn Sapporo Chuo (Minami 5 Nishi 5, 14F): beige
 // tile complex, blue Route Inn sign.
 hotelBlock(-56,507,43,47,48,'grid','#d8c8a8','#2c3438',
  'ASIL SAPPORO','#1e2226','#ffffff',12);
 // Quintessa Hotel Sapporo Susukino (Minami 6 Nishi 4, 13F):
 // white panel tower with black vertical stripes, 46.57m.
 hotelBlock(96,681,22,47,47,'vfin','#e8e8e6','#22262c',
  'QUINTESSA','#f2f2f0','#22262c',7);
 // Jasmac Plaza Hotel (Minami 7 Nishi 3, 11F): white complex,
 // curved corner tower with band windows, wide podium.
 hotelBlock(286,803,44,56,38,'balc','#f0ece4','#b08d4a',
  'JASMAC PLAZA','#f2f0ea','#1f4e9c',9);
 // Hotel JAL City Sapporo Nakajima Park (Minami 8 Nishi 3, 13F):
 // white slab tower, red JAL City sign, east of the park street.
 hotelBlock(305,967,20,39,44,'grid','#e9e9e7','#c8102e',
  'HOTEL JAL CITY','#e8e2d6','#22262c',7);
 // Sapporo Excel Hotel Tokyu (Minami 8 Nishi 5, 20F): beige
 // stone tower facing Nakajima Park, dark red sign.
 hotelBlock(8,1072,48,40,82,'grid','#d8c8ac','#4a3430',
  'EXCEL HOTEL TOKYU','#4a3430','#ffffff',9);
 // Courtyard by Marriott Sapporo (Minami 10 Nishi 1, 13F):
 // white wide slab over a podium, brown Courtyard sign.
 hotelBlock(539,1020,30,28,44,'grid','#f0ece4','#8a6a4a',
  'COURTYARD by Marriott','#3a3128','#ffffff',9);
 // --- Final batch (2026-12-10): the remaining 88 hotels, each
 // checked against exterior photos and its map position, drawn
 // permanently like the batches above. All 135 hotels are now
 // permanent buildings; none is a generic selected-only body.
 HOTEL_PERM.forEach(function(p){
  hotelBlock(p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],p[9],p[10],p[11],p[12]);});
 // Hotel Sosei Sapporo MGallery (Kita 2 Higashi 3, Sapporo Factory
 // West Hall), from exterior photos: a long low block running
 // north-south (map footprint 29x104m, 19.2m), grey-beige upper
 // floors with white-framed square windows over a dark red-brown
 // brick base, a slightly taller centre signed HOTEL SOSEI, and a
 // black entrance canopy on columns on the west face.
 (function sosei(){
  var cx=702,cz=-667;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function facade(cols,centre){
   return canvasTex(1024,256,function(g){
    g.fillStyle='#8f8b7d';g.fillRect(0,0,1024,256);
    g.fillStyle='#7d786a';g.fillRect(0,0,1024,18);
    // upper floors: white-framed square windows
    for(var r=0;r<3;r++)for(var c=0;c<cols;c++){
     var x=28+c*(968/cols),y=34+r*38;
     g.fillStyle='#e8e6de';g.fillRect(x,y,30,30);
     g.fillStyle=((r*7+c)%6===0)?'rgba(255,226,170,0.97)':'rgba(62,82,98,0.95)';
     g.fillRect(x+5,y+5,20,20);}
    // dark brick base (lower two floors in the photos)
    g.fillStyle='#4a2c24';g.fillRect(0,150,1024,106);
    g.strokeStyle='rgba(0,0,0,0.28)';g.lineWidth=2;
    for(var by=162;by<256;by+=12){g.beginPath();g.moveTo(0,by);g.lineTo(1024,by);g.stroke();}
    for(var c2=0;c2<cols;c2++){
     var x2=34+c2*(968/cols);
     g.fillStyle=((c2%5)===0)?'rgba(255,232,190,0.95)':'rgba(96,124,140,0.9)';
     g.fillRect(x2,166,22,30);g.fillRect(x2,212,22,28);}
    if(centre){ // glass entrance doors under the canopy
     g.fillStyle='#20262c';g.fillRect(412,178,200,78);
     g.fillStyle='rgba(255,232,190,0.9)';
     for(var d=0;d<4;d++)g.fillRect(424+d*48,190,36,66);}});}
  var longTex=facade(18,false),centreTex=facade(6,true);
  var endTex=canvasTex(256,256,function(g){
   g.fillStyle='#8f8b7d';g.fillRect(0,0,256,256);
   for(var r=0;r<3;r++)for(var c=0;c<3;c++){
    g.fillStyle='#e8e6de';g.fillRect(34+c*72,34+r*38,30,30);
    g.fillStyle='rgba(62,82,98,0.95)';g.fillRect(39+c*72,39+r*38,20,20);}
   g.fillStyle='#4a2c24';g.fillRect(0,150,256,106);});
  // main north-south strip (west part of the map footprint)
  var mp=P(-8,0);
  faceBox(13,17,104,mp[0],8.5,mp[1],longTex,longTex,endTex,endTex,0x8a959e);
  lmBox(14,1.1,105,mp[0],17.6,mp[1],0xdfe7ef,0.9);
  // taller centre, full footprint width
  var cp=P(0,2);
  faceBox(29,20,30,cp[0],10,cp[1],centreTex,centreTex,endTex,endTex,0x8a959e);
  lmBox(30,1.2,31,cp[0],20.6,cp[1],0xdfe7ef,0.9);
  var sp=P(-14.8,2);
  signPlane('HOTEL SOSEI',24,3.4,sp[0],18.2,sp[1],-Math.PI/2+0.184,'#8f8b7d','#2e2a24');
  // black entrance canopy on two columns, west face
  var kp=P(-17.5,2);
  lmBox(6,0.8,19,kp[0],5.4,kp[1],0x1c1e22,0.98);
  [-6,10].forEach(function(lz){
   var q=P(-19.8,lz);lmBox(1.1,5.2,1.1,q[0],2.6,q[1],0x24262a,0.98);});
 })();
 // Hotel Polestar Sapporo (Kita 4 Nishi 6, 13F): white slab
 // tower behind a windowless red-brown low-rise, with the
 // green glass pyramid of the atrium on its roof.
 (function polestar(){
  var cx=-419,cz=-707;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var lowTex=canvasTex(512,256,function(g){
   g.fillStyle='#7a4034';g.fillRect(0,0,512,256);
   g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=3;
   for(var y=0;y<256;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}
   g.fillStyle='#8a8d90';g.fillRect(196,30,120,196);
   g.fillStyle='rgba(255,232,190,0.95)';g.fillRect(216,170,80,56);});
  var lp=P(0,14);
  faceBox(64,16,30,lp[0],8,lp[1],lowTex,lowTex,lowTex,lowTex,0x6a4a40);
  var towerTex=hotelTex('grid','#eeece8','#6e4a3a');
  var tp=P(0,-12);
  faceBox(58,46,30,tp[0],23,tp[1],towerTex,towerTex,towerTex,towerTex,0x9aa2a8);
  lmBox(60,1.3,32,tp[0],46.7,tp[1],0xdfe7ef,0.9);
  var pyr=new THREE.Mesh(new THREE.ConeGeometry(15,18,4),
   new THREE.MeshBasicMaterial({color:0x4d8a7a,transparent:true,opacity:0.82,depthWrite:true}));
  var pp=P(-20,12);
  pyr.position.set(pp[0],16+9,pp[1]);pyr.rotation.y=0.184+Math.PI/4;
  pyr.renderOrder=8;scene.add(pyr);
  var sp=P(0,28.9);
  signPlane('HOTEL POLESTAR SAPPORO',44,5,sp[0],13,sp[1],0.184,'#4a3430','#f4ead8');
  var sp2=P(0,3.4);
  signPlane('POLESTAR',30,5,sp2[0],42,sp2[1],0.184,'#eeece8','#8a6d2f');
 })();
 // Sapporo Prince Hotel (Minami 2 Nishi 11, 28F, about 107m):
 // a white cylindrical tower, small windows wrapping the drum,
 // black crown band with Prince Hotel, glass podium at its foot.
 (function prince(){
  // Position and size from PLATEAU: round tower 41m across, 106m,
  // centre -912,350 (Minami 2 Nishi 11). The old drum stood on
  // Minami-2-jo street 45m north.
  var cx=-912,cz=350;
  var drumTex=canvasTex(1024,1024,function(g){
   g.fillStyle='#f2f0ea';g.fillRect(0,0,1024,1024);
   for(var r=0;r<26;r++)for(var c=0;c<28;c++){
    g.fillStyle=((r*3+c)%6===0)?'rgba(255,226,170,0.97)':'rgba(70,110,118,0.94)';
    g.fillRect(12+c*36,40+r*36,22,24);}
   g.fillStyle='rgba(0,0,0,0.14)';
   for(var y=0;y<1024;y+=36)g.fillRect(0,y,1024,2);});
  drumTex.wrapS=THREE.RepeatWrapping;
  var drum=new THREE.Mesh(new THREE.CylinderGeometry(20.5,20.5,100,36,1,true),
   new THREE.MeshBasicMaterial({map:drumTex,transparent:true,opacity:0.98,depthWrite:true}));
  drum.position.set(cx,7+50,cz);drum.renderOrder=7;scene.add(drum);
  var crown=new THREE.Mesh(new THREE.CylinderGeometry(21,21,7,36,1,true),
   new THREE.MeshBasicMaterial({color:0x22262c,transparent:true,opacity:0.98,depthWrite:true}));
  crown.position.set(cx,103.5,cz);crown.renderOrder=7;scene.add(crown);
  var cap=new THREE.Mesh(new THREE.CylinderGeometry(21,21,1.4,36),
   new THREE.MeshLambertMaterial({color:0xdfe7ef,transparent:true,opacity:0.92,depthWrite:true}));
  cap.position.set(cx,107.7,cz);cap.renderOrder=7;scene.add(cap);
  var pod=new THREE.Mesh(new THREE.CylinderGeometry(24,25,7,36),
   new THREE.MeshBasicMaterial({color:0x5d8a94,transparent:true,opacity:0.9,depthWrite:true}));
  pod.position.set(cx,3.5,cz);pod.renderOrder=7;scene.add(pod);
  signPlane('Prince Hotel',30,6,cx,103.5,cz+21.6,0.184,'#22262c','#ffffff');
  signPlane('Prince Hotel',30,6,cx,103.5,cz-21.6,Math.PI+0.184,'#22262c','#ffffff');
 })();
 // Asti 45 (Kita 4 Nishi 5, 16F, 70m, 1988)
 // ASTY45, from photos: a blue glass tower beside a white
 // horizontal-band tower, over a brown podium signed ASTY45
 // with only the 45 in red.
 (function asty45(){
  // Sizes from PLATEAU/OSM: podium 102x44m (11-15m), towers 78x33m,
  // roofs 64-72m. The old podium was 8m deeper and stood on the street.
  var cx=-306,cz=-786;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  var podTex=canvasTex(1024,256,function(g){
   g.fillStyle='#9a7f6a';g.fillRect(0,0,1024,256);
   g.strokeStyle='rgba(90,70,55,0.55)';g.lineWidth=3;
   for(var x=0;x<1024;x+=86){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke();}
   for(var y=0;y<256;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}
   g.fillStyle='#3a2e26';g.fillRect(0,196,1024,60);
   for(var e=0;e<10;e++){g.fillStyle='rgba(255,232,190,0.95)';
    g.fillRect(e*102+14,208,74,40);}});
  faceBox(102,14,44,cx,7,cz,podTex,podTex,podTex,podTex,0x9a8878);
  lmBox(104,1.2,46,cx,14.6,cz,0xdfe7ef,0.85);
  var glassTex=canvasTex(640,1024,function(g){
   var gr=g.createLinearGradient(0,0,640,1024);
   gr.addColorStop(0,'#8fb8cc');gr.addColorStop(0.5,'#4a7a9c');
   gr.addColorStop(1,'#2e546e');
   g.fillStyle=gr;g.fillRect(0,0,640,1024);
   g.strokeStyle='rgba(230,245,252,0.55)';g.lineWidth=3;
   for(var x=0;x<=640;x+=46){g.beginPath();g.moveTo(x,0);g.lineTo(x,1024);g.stroke();}
   for(var y=0;y<=1024;y+=52){g.beginPath();g.moveTo(0,y);g.lineTo(640,y);g.stroke();}
   for(var r=0;r<19;r++)for(var c=0;c<13;c++)
    if((r+c)%6===0){g.fillStyle='rgba(255,240,210,0.9)';
     g.fillRect(c*46+8,r*52+10,30,32);}});
  var gp=P(-23,0);
  faceBox(40,58,33,gp[0],14+29,gp[1],glassTex,glassTex,glassTex,glassTex,0x5a7a94);
  lmBox(42,1.4,35,gp[0],72.7,gp[1],0xdfe7ef,0.9);
  var bandTex=canvasTex(640,1024,function(g){
   g.fillStyle='#eceae4';g.fillRect(0,0,640,1024);
   for(var r=0;r<16;r++){
    g.fillStyle=(r%4===1)?'rgba(255,240,210,0.95)':'rgba(100,140,160,0.92)';
    g.fillRect(16,r*64+14,608,34);
    g.fillStyle='#f6f4ee';g.fillRect(0,r*64+48,640,16);}});
  var bp=P(17,0);
  faceBox(36,50,33,bp[0],14+25,bp[1],bandTex,bandTex,bandTex,bandTex,0xb9c2ca);
  lmBox(38,1.4,35,bp[0],64.7,bp[1],0xdfe7ef,0.9);
  // Photo audit 2026-12-16: south sign sits on the blue-glass tower
  // just above the podium roof, ASTY in dark grey (not blue), 45 red;
  // the podium east face carries silver ASTY45 letters. The north
  // podium sign was not confirmed in photos and is kept as drawn.
  function astyTex(bg,fg){
   return canvasTex(768,192,function(g){
    if(bg){g.fillStyle=bg;g.fillRect(0,0,768,192);}
    g.textAlign='left';g.font='700 128px sans-serif';
    g.fillStyle=fg;g.fillText('ASTY',120,140);
    g.fillStyle=bg?'#d22630':'#c0272d';g.fillText('45',470,140);});}
  var sp=P(-23,16.9);
  texPlane(astyTex(null,'#2a2e33'),34,8.5,sp[0],19.5,sp[1],0.184);
  var sp2=P(0,-22.4);
  texPlane(astyTex('#9a7f6a','#2a2e33'),34,8.5,sp2[0],11,sp2[1],Math.PI+0.184);
  var silverTex=canvasTex(768,128,function(g){
   g.textAlign='center';g.font='700 96px sans-serif';
   g.fillStyle='#d7dee4';g.fillText('ASTY45',384,92);});
  var se=P(51.4,0);
  texPlane(silverTex,30,5,se[0],10,se[1],Math.PI/2+0.184);
 })();
 // Solaria Nishitetsu Hotel Sapporo (Kita 4 Nishi 5, 14F):
 // a separate building beside Asty 45, red-brick tile with
 // cream vertical fins, SOLARIA HOTEL in white at the top.
 hotelBlock(-289,-730,45,45,50,'brick','#9a5a44','#e8dcc8',
  'SOLARIA HOTEL','#3a2e26','#ffffff',7);
 // Sapporo Grand Hotel (Kita 1 Nishi 4, 1934): east tower 17F,
 // main building 8F brown tile, 1934 tapestry at the entrance.
 lmBuilding(36,58,38,-67,-367,'#c4b8a4','rgba(44,58,72,0.92)',10,17,L3('札幌グランドホテル','SAPPORO GRAND HOTEL'),'#3c3430','#f4ead8');
 lmBuilding(50,28,30,-122,-353,'#7a5c44','rgba(255,226,180,0.95)',12,8,'1934','#8a4a38','#f4ead8');
 // Chuo Police Station (Kita 1 Nishi 5, 7F, 1998, old facade image)
 lmBuilding(51,26,45,-195,-349,'#c9bda6','rgba(44,58,72,0.92)',12,7,L3('中央警察署','CHUO POLICE'),'#24303c','#ffffff');
 // (a 16x16m box at the SE corner was removed: it stood on the
 // street outside the station's PLATEAU footprint, 51x46m)
 // Dogin Building site (Odori Nishi 4): demolished from autumn
 // 2024, redevelopment tower under construction (185m, due 2028).
 (function doginSite(){
  var cx=-75,cz=-65;
  lmBox(72,0.6,56,cx,0.3,cz,0x8a929a,0.95);
  [[0,-28,72,1],[0,28,72,1],[-36,0,1,56],[36,0,1,56]].forEach(function(w){
   lmBox(w[2],4,w[3],cx+w[0],2,cz+w[1],0xd8dee6,0.97);});
  signPlane(L3('道銀ビル跡地（再開発中）','DOGIN SITE (REDEVELOPMENT)'),48,6,cx,5.5,cz-28.6,Math.PI+0.184,'#24303c','#ffd76a');
  for(var fl=0;fl<4;fl++)lmBox(52,1.2,40,cx,4+fl*5.2,cz,0xb9c4ce,0.95);
  for(var gx=-24;gx<=24;gx+=12)for(var gz=-16;gz<=16;gz+=16)
   lmBox(1.4,22,1.4,cx+gx,11,cz+gz,0x7c8794,0.95);
  // (tower crane removed 2026-12-20: a bare pole and bar with no jib,
  // cab or lights read as a giant T-post over the station plaza; the
  // number and place of real cranes are not checked)
  lmBox(0.4,22,0.4,cx-20,52,cz-16,0x39424e,0.95);
 })();
 // Round One Sapporo Susukino (Minami 5 Nishi 3-6-1, 9F). From the
 // photos: a near-windowless grey block with staggered red/white
 // horizontal bands, a huge screen on the Minami-5 (south) face, a
 // blue ROUND1 board at the top of that face, a tall red vertical
 // ROUND1 sign wrapping the south-east corner, tenant boards below
 // it, a dark ground floor, and a bowling pin on the roof corner.
 (function roundOne(){
  var cx=165,cz=530,w=34,h=32,d=44;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function bandTex(screen){
   return canvasTex(640,640,function(g){
    g.fillStyle='#565b63';g.fillRect(0,0,640,640);
    var bands=['#6d727b','#9aa0a8','#c8102e','#7d838d','#e8eaed','#5d626b',
     '#a8adb5','#c8102e','#767c86','#dfe2e6','#62676f','#8f959e'];
    for(var i=0;i<12;i++){
     g.fillStyle=bands[i];
     var y=18+i*44,off=(i%3)*150-120;
     g.fillRect(off,y,640,20);
     g.fillRect(off+640,y,640,20);}
    g.fillStyle='#26282d';g.fillRect(0,556,640,84);   // dark ground floor
    g.fillStyle='rgba(255,232,190,0.95)';
    for(var e=0;e<6;e++)g.fillRect(36+e*102,586,72,54);
    if(screen){                                       // big south screen
     var gr=g.createLinearGradient(150,90,490,520);
     gr.addColorStop(0,'#7fc4e8');gr.addColorStop(0.45,'#f4f7fa');
     gr.addColorStop(1,'#e86a92');
     g.fillStyle='#101216';g.fillRect(138,78,364,452);
     g.fillStyle=gr;g.fillRect(150,90,340,400);
     g.fillStyle='#1c4a8a';g.font='900 92px sans-serif';g.textAlign='center';
     g.fillText('ROUND1',320,250);
     g.fillStyle='#c8102e';g.font='900 54px sans-serif';
     g.fillText(L3('ラウンドワン','BOWLING'),320,330);
     g.fillStyle='#ffd76a';g.beginPath();g.arc(320,420,44,0,Math.PI*2);g.fill();
     g.fillStyle='#101216';g.fillRect(150,490,340,40);
     g.fillStyle='#ffffff';g.font='700 30px sans-serif';
     g.fillText('SPORTS ENTERTAINMENT',320,520);}});}
  faceBox(w,h,d,cx,h/2,cz,bandTex(false),bandTex(false),
   bandTex(true),bandTex(false),0x4c5158);
  lmBox(w-6,0.8,d-6,cx,h+0.4,cz,0xdfe7ef,0.7);        // snow on roof
  // blue board at the top of the south face
  var bb=P(6,d/2+0.4);
  signPlane('ROUND1',17,6,bb[0],h-3.4,bb[1],0.184,'#1c6ab8','#ffffff');
  // tall red vertical sign on the east face at the south corner
  var vTex=canvasTex(192,768,function(g){
   g.fillStyle='#c8102e';g.fillRect(0,0,192,768);
   g.fillStyle='#ffffff';g.textAlign='center';
   g.save();g.translate(96,384);g.rotate(Math.PI/2);
   g.font='900 118px sans-serif';g.fillText('ROUND1',0,42);g.restore();
   g.font='700 30px sans-serif';g.fillText('SPORTS',96,52);});
  var vs=P(w/2+0.4,d/2-4);
  texPlane(vTex,7.5,21,vs[0],h-11,vs[1],Math.PI/2+0.184);
  var vs2=P(w/2-3.4,d/2+0.6); // in front of the ROUND1 board, not in its plane
  texPlane(vTex,6.5,21,vs2[0],h-11,vs2[1],0.184);
  // tenant boards under the vertical sign, east face
  ['#3a2a4a','#f5c400','#7a1f2b'].forEach(function(col,i){
   var tb=P(w/2+0.4,d/2-4);
   lmBox(0.5,3.4,6.4,tb[0],8.6-i*3.8,tb[1],new THREE.Color(col).getHex(),0.97);});
  // bowling pin on the roof's south-east corner
  var pp=P(w/2-3,d/2-3);
  var pin=new THREE.Mesh(new THREE.SphereGeometry(1.7,14,12),
   new THREE.MeshBasicMaterial({color:0xf4f6f8}));
  pin.position.set(pp[0],h+3.4,pp[1]);pin.scale.y=1.7;pin.renderOrder=9;scene.add(pin);
  lmBox(2.6,0.8,2.6,pp[0],h+0.8,pp[1],0xc8102e,0.97);
 })();
 // Kani Shogun Sapporo Honten (Minami 4 Nishi 2-14-6; mapped
 // 43.0562,141.3551 = 254,311, south face on Minami-4). From the
 // photos: a black Japanese-style block, white lattice windows under
 // little tiled eaves, a huge blue rooftop board with a red crab,
 // a white vertical sign, a tiled-roof ground floor and a red crab
 // over the entrance. It was not drawn at all before.
 (function kaniShogun(){
  // Footprint from OSM (25x23m, centre 251,307), height from PLATEAU
  // (26-28m); the old 34x38 box reached onto the street.
  var f=LM('kaniShogun'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d; // tools/landmarks.json
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function kaniTex(){
   return canvasTex(640,640,function(g){
    g.fillStyle='#1d1f24';g.fillRect(0,0,640,640);
    for(var r=0;r<6;r++){
     var y=34+r*82;
     g.fillStyle='#111317';g.fillRect(28,y-14,584,16);  // tiled eave
     for(var c=0;c<4;c++){
      var x=52+c*148;
      g.fillStyle='#e9e6da';g.fillRect(x,y,104,58);    // shoji lattice
      g.fillStyle='rgba(255,214,150,0.95)';g.fillRect(x+6,y+6,92,46);
      g.strokeStyle='#2a2c30';g.lineWidth=5;
      for(var v=1;v<4;v++){g.beginPath();g.moveTo(x+v*26,y);g.lineTo(x+v*26,y+58);g.stroke();}
      g.beginPath();g.moveTo(x,y+29);g.lineTo(x+104,y+29);g.stroke();}}
    g.fillStyle='#6a4f36';g.fillRect(0,540,640,100);   // wood ground floor
    g.fillStyle='#c8a86a';g.fillRect(0,532,640,10);
    for(var e=0;e<5;e++){
     g.fillStyle=(e%2)?'#d98aa8':'rgba(255,230,190,0.97)'; // pink noren
     g.fillRect(30+e*124,566,92,74);}});}
  faceBox(w,h,d,cx,h/2,cz,kaniTex(),kaniTex(),kaniTex(),kaniTex(),0x2a2c30);
  // tiled ground-floor roof skirt, south side
  var skirt=P(0,d/2+2.2);
  lmBox(w+5,1.1,5.5,skirt[0],6.4,skirt[1],0x23252a,0.98);
  // huge blue rooftop board, south and east faces, red crab
  function boardTex(){
   return canvasTex(1024,512,function(g){
    g.fillStyle='#0d4aa8';g.fillRect(0,0,1024,512);
    g.strokeStyle='rgba(255,255,255,0.55)';g.lineWidth=3;
    for(var i=-10;i<26;i++){
     g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+256,512);g.stroke();
     g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64-256,512);g.stroke();}
    // red crab: body, claws, legs
    g.strokeStyle='#d81f26';g.lineCap='round';
    for(var l=0;l<4;l++){
     g.lineWidth=30;
     g.beginPath();g.moveTo(330,250+l*34);
     g.quadraticCurveTo(190,220+l*58,120,300+l*52);g.stroke();
     g.beginPath();g.moveTo(560,250+l*34);
     g.quadraticCurveTo(700,220+l*58,770,300+l*52);g.stroke();}
    g.fillStyle='#e0232a';
    g.beginPath();g.ellipse(445,275,155,105,0,0,Math.PI*2);g.fill();
    g.beginPath();g.ellipse(255,150,88,58,-0.7,0,Math.PI*2);g.fill();
    g.beginPath();g.ellipse(640,150,88,58,0.7,0,Math.PI*2);g.fill();
    // Photo audit: かに将軍 in black at the board centre,
    // KANI SHOGUN in white below it.
    g.textAlign='center';
    g.fillStyle='#14161a';g.font='900 96px sans-serif';
    g.fillText(L3('かに将軍','KANI SHOGUN'),512,408);
    g.fillStyle='#ffffff';g.font='700 46px sans-serif';
    g.fillText('KANI SHOGUN',512,472);});}
  var bt=boardTex();
  var bs=P(0,d/2-4);
  texPlane(bt,w,15,bs[0],h+8.6,bs[1],0.184);
  texPlane(bt,w,15,bs[0],h+8.6,bs[1],Math.PI+0.184);
  var be=P(w/2-4,0);
  texPlane(bt,d,15,be[0],h+8.6,be[1],Math.PI/2+0.184);
  [-12,0,12].forEach(function(lx){
   var sp=P(lx,d/2-4);lmBox(0.8,4,0.8,sp[0],h+1.6,sp[1],0x3a3f45,0.97);});
  // white vertical sign, east face at the south end
  var vTex=canvasTex(160,900,function(g){
   g.fillStyle='#f4f1e8';g.fillRect(0,0,160,900);
   g.fillStyle='#c8102e';g.textAlign='center';g.font='900 92px sans-serif';
   var word=L3('かに将軍','KANI');
   for(var k=0;k<word.length;k++)g.fillText(word[k],80,150+k*150);
   g.fillStyle='#1d1f24';g.font='700 44px sans-serif';
   g.fillText(L3('本店',''),80,830);});
  var vs=P(w/2+0.5,d/2-5);
  texPlane(vTex,5.5,24,vs[0],15,vs[1],Math.PI/2+0.184);
  // red crab over the entrance, south-east
  var crabTex=canvasTex(512,320,function(g){
   g.clearRect(0,0,512,320);
   g.strokeStyle='#d81f26';g.lineCap='round';
   for(var l=0;l<4;l++){
    g.lineWidth=24;
    g.beginPath();g.moveTo(190,150+l*26);
    g.quadraticCurveTo(90,130+l*40,40,190+l*34);g.stroke();
    g.beginPath();g.moveTo(322,150+l*26);
    g.quadraticCurveTo(422,130+l*40,472,190+l*34);g.stroke();}
   g.fillStyle='#e0232a';
   g.beginPath();g.ellipse(256,165,105,72,0,0,Math.PI*2);g.fill();
   g.beginPath();g.ellipse(140,82,62,40,-0.7,0,Math.PI*2);g.fill();
   g.beginPath();g.ellipse(372,82,62,40,0.7,0,Math.PI*2);g.fill();
   g.fillStyle='#1d1f24';
   g.beginPath();g.arc(228,120,10,0,Math.PI*2);g.fill();
   g.beginPath();g.arc(284,120,10,0,Math.PI*2);g.fill();});
  var cp=P(0,d/2+1.2);
  texPlane(crabTex,17,10.6,cp[0],17,cp[1],0.184); // big wall crab, upper wall
 })();
 // --- Chitosetsuru Sake Museum (Minami 3 Higashi 5): the sake museum
 // and shop on the ground floor of the Nippon Seishu head-office
 // building (official page nipponseishu.co.jp/chitosetsuru/museum).
 // Position/size/height from the landmark registry (PLATEAU); the
 // plain beige block of v118 gets a face: tiled upper floors, a dark
 // ground floor with the entrance, an indigo noren with the white
 // crane mark and name, sake barrels and a sugidama cedar ball.
 (function chitosetsuru(){
  var f=LM('chitosetsuru'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function faceTex(front){
   return canvasTex(1024,384,function(g){
    g.fillStyle='#ece7db';g.fillRect(0,0,1024,384);       // off-white wall
    g.fillStyle='rgba(40,46,52,0.92)';                   // high window strip
    for(var c=0;c<12;c++)g.fillRect(30+c*82,34,64,44);
    g.fillStyle='#9aa0a3';g.fillRect(0,326,1024,58);      // grey stone wainscot
    g.strokeStyle='rgba(90,96,100,0.6)';g.lineWidth=2;
    for(var wx2=0;wx2<1024;wx2+=64){g.beginPath();g.moveTo(wx2,326);g.lineTo(wx2,384);g.stroke();}
    if(front){
     // entrance glass at one end under a flat black canopy
     g.fillStyle='#1c1e20';g.fillRect(724,150,276,20);
     g.fillStyle='rgba(255,230,185,0.96)';g.fillRect(744,170,236,156);
     g.fillStyle='rgba(60,52,38,0.9)';
     g.fillRect(856,170,8,156);g.fillRect(744,240,236,6);
     g.fillStyle='#2a2e33';g.textAlign='left';
     g.font='700 34px sans-serif';g.fillText('SAKE MUSEUM',48,220);}});
  }
  var wallH=h-3.5; // gable roof takes the top of the same envelope
  faceBox(w,wallH,d,cx,wallH/2,cz,faceTex(false),faceTex(true),faceTex(true),faceTex(false),0x2b2f33);
  (function(){ // dark metal gable roof, ridge along the width
   var grp=new THREE.Group();grp.position.set(cx,wallH,cz);grp.rotation.y=GRID_ROT;
   scene.add(grp);
   var slope=Math.hypot(d/2+0.6,3.5),ang=Math.atan2(3.5,d/2+0.6);
   [-1,1].forEach(function(sgn){
    var slab=new THREE.Mesh(new THREE.BoxGeometry(w+0.8,0.35,slope),
     new THREE.MeshLambertMaterial({color:0x2b2f33,transparent:true,opacity:0.98,depthWrite:true}));
    slab.position.set(0,1.75,sgn*(d/4+0.3));slab.rotation.x=sgn*ang;
    slab.renderOrder=7;grp.add(slab);});
   [-1,1].forEach(function(sgn){ // gable end triangles
    var sh=new THREE.Shape();
    sh.moveTo(-d/2,0);sh.lineTo(d/2,0);sh.lineTo(0,3.5);sh.closePath();
    var tri=new THREE.Mesh(new THREE.ShapeGeometry(sh),
     new THREE.MeshLambertMaterial({color:0xe2ddd0,transparent:true,opacity:0.98,depthWrite:true,side:THREE.DoubleSide}));
    tri.position.set(sgn*w/2,0,0);tri.rotation.y=Math.PI/2;
    tri.renderOrder=7;grp.add(tri);});})();
  // freestanding navy sign in front, red/blue nobori by the entrance
  // (the photo sign stands free in the yard; drawn on the wall so
  // check_attach does not count it as a floating wall sign)
  var fs=P(-9,d/2+0.2);
  signPlane('CHITOSETSURU SAKE MUSEUM',13,2.4,fs[0],2.2,fs[1],GRID_ROT,'#26384f','#ffffff');
  [['#c0272d',10.5],['#2456a8',12.5]].forEach(function(nb){
   var nTex=canvasTex(96,384,function(g){
    g.fillStyle=nb[0];g.fillRect(0,0,96,384);
    g.fillStyle='#ffffff';g.textAlign='center';g.font='900 56px sans-serif';
    var word='千歳鶴';
    for(var k=0;k<3;k++)g.fillText(word[k],48,92+k*104);});
   var np=P(nb[1],d/2+1.4);
   texPlane(nTex,0.95,3.6,np[0],2.1,np[1],GRID_ROT);});
  // sake barrels by the south entrance and a sugidama cedar ball
  [-11,-7.6,8.4,11.8].forEach(function(lx,i){
   var bp=P(lx,d/2+2.4);
   var barrel=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,2.6,14),
    new THREE.MeshLambertMaterial({color:i%2?0xb08a58:0xc19a68,transparent:true,opacity:0.98,depthWrite:true}));
   barrel.position.set(bp[0],1.3,bp[1]);barrel.renderOrder=7;scene.add(barrel);
   [0.5,2.1].forEach(function(by){
    var hoop=new THREE.Mesh(new THREE.TorusGeometry(1.16,0.09,6,20),
     new THREE.MeshLambertMaterial({color:0x4a3b2c}));
    hoop.position.set(bp[0],by,bp[1]);hoop.rotation.x=Math.PI/2;
    hoop.renderOrder=7;scene.add(hoop);});});
  [-6,-2.4].forEach(function(lz,i){            // barrels by the west face too
   var bp=P(-w/2-2.4,lz);
   var barrel=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,2.6,14),
    new THREE.MeshLambertMaterial({color:i%2?0xb08a58:0xc19a68,transparent:true,opacity:0.98,depthWrite:true}));
   barrel.position.set(bp[0],1.3,bp[1]);barrel.renderOrder=7;scene.add(barrel);});
  var gp=P(-w/2+2.5,d/2+2.2);
  var ball=new THREE.Mesh(new THREE.SphereGeometry(1.7,14,10),
   new THREE.MeshLambertMaterial({color:0x3d5c3a,transparent:true,opacity:0.98,depthWrite:true}));
  ball.position.set(gp[0],5.6,gp[1]);ball.renderOrder=7;scene.add(ball);
  lmBox(0.35,3.4,0.35,gp[0],8.6,gp[1],0x4a3b2c,0.97);
 })();
 // --- Rokkatei Sapporo Main Store (Kita 4 Nishi 6): 10-storey own
 // building, shop 1F / cafe 2F (official page rokkatei.co.jp).
 // Position/size/height from the landmark registry (PLATEAU). South
 // face from the official photo: dark grey panels above, big glass
 // 1-2F, wooden slats on the right with the green vertical sign,
 // garden in front.
 (function rokkatei(){
  var f=LM('rokkatei'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function upper(g,W,H,cols){
   g.fillStyle='#4c565f';g.fillRect(0,0,W,H*0.76);
   g.strokeStyle='rgba(30,36,42,0.55)';g.lineWidth=2;
   for(var ty=0;ty<H*0.76;ty+=H*0.095){g.beginPath();g.moveTo(0,ty);g.lineTo(W,ty);g.stroke();}
   for(var r=0;r<7;r++)for(var c=0;c<cols;c++){
    var wx=W*0.06+c*(W*0.88/cols),wy=H*0.045+r*H*0.098;
    g.fillStyle=((r*3+c)%6===0)?'rgba(255,224,170,0.96)':'rgba(150,175,195,0.92)';
    g.fillRect(wx,wy,W*0.88/cols*0.52,H*0.058);}}
  function southTex(){
   return canvasTex(768,1024,function(g){
    upper(g,768,1024,5);
    g.fillStyle='#39424a';g.fillRect(0,778,768,246);
    // 1-2F glass, warm inside
    g.fillStyle='rgba(255,226,175,0.97)';g.fillRect(28,800,430,200);
    g.fillStyle='rgba(120,160,175,0.55)';g.fillRect(28,800,430,86);
    g.strokeStyle='rgba(240,244,246,0.9)';g.lineWidth=6;
    for(var c=0;c<=4;c++){g.beginPath();g.moveTo(28+c*107,800);g.lineTo(28+c*107,1000);g.stroke();}
    g.beginPath();g.moveTo(28,900);g.lineTo(458,900);g.stroke();
    // wooden slats on the right, as in the photo
    g.fillStyle='#c47f3a';g.fillRect(500,786,232,224);
    g.fillStyle='rgba(120,66,24,0.85)';
    for(var x=506;x<728;x+=16)g.fillRect(x,786,6,224);
    // green vertical sign on the slats
    g.fillStyle='#e8dcc0';g.fillRect(648,852,52,138);
    g.fillStyle='#0a6a3d';g.textAlign='center';g.font='900 40px sans-serif';
    (L3('六花亭','ROK')).split('').forEach(function(ch,i){g.fillText(ch,674,896+i*44);});});}
  function sideTex(){
   return canvasTex(1024,1024,function(g){
    upper(g,1024,1024,8);
    g.fillStyle='#39424a';g.fillRect(0,778,1024,246);
    g.fillStyle='rgba(255,226,175,0.96)';g.fillRect(40,806,944,186);
    g.strokeStyle='rgba(240,244,246,0.85)';g.lineWidth=6;
    for(var c=0;c<=8;c++){g.beginPath();g.moveTo(40+c*118,806);g.lineTo(40+c*118,992);g.stroke();}});}
  faceBox(w,h,d,cx,h/2,cz,sideTex(),sideTex(),southTex(),sideTex(),0x39424a);
  // garden strip and small trees on the south side (official photo)
  var gp=P(0,d/2+3.2);
  lmBox(w+2,0.5,6.4,gp[0],0.25,gp[1],0x4a7a44,0.97);
  [-w/2+3,0,w/2-3].forEach(function(lx,i){
   var tp=P(lx,d/2+3.4);
   lmBox(0.4,2.6,0.4,tp[0],1.3,tp[1],0x5a4632,0.97);
   var crown=new THREE.Mesh(new THREE.SphereGeometry(2.1-i*0.3,12,9),
    new THREE.MeshLambertMaterial({color:0x3d6b38,transparent:true,opacity:0.97,depthWrite:true}));
   crown.position.set(tp[0],4.4,tp[1]);crown.renderOrder=7;scene.add(crown);});
 })();
 // --- Urban Net Sapporo Link Tower (Kita 1 Nishi 5): North 26F /
 // South 7F, completed 2026-06-30 (NTT Urban Development official
 // release + exterior photos). Footprint/centre from the landmark
 // registry (OSM outline of the whole complex, h 110.9). North:
 // dense white vertical fins over dark glass (office floors), a
 // dark band at the 17F hotel lobby signed HYATT CENTRIC, dark
 // blue hotel glass with sparser white lines above, pale crown.
 // South: glass lower floors signed HooK, white panels with
 // vertical glass strips above.
 (function linkTower(){
  var f=LM('linkTower'),cx=f.cx,cz=f.cz;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function northTex(W,sign){
   return canvasTex(W,1536,function(g){
    // hotel glass (17-26F): dark blue, sparse white vertical lines
    g.fillStyle='#22364a';g.fillRect(0,0,W,470);
    for(var r=0;r<10;r++){
     g.fillStyle=r%2?'rgba(52,84,112,0.55)':'rgba(30,52,74,0.55)';
     g.fillRect(0,r*47,W,47);
     for(var c=0;c<W/64;c++){
      if((r*7+c*3)%9===0){g.fillStyle='rgba(255,220,165,0.95)';
       g.fillRect(10+c*64,r*47+10,34,26);}}}
    g.fillStyle='rgba(240,244,246,0.92)';
    for(var x=0;x<=W;x+=30)g.fillRect(x-6,0,12,470); // dense fins, as below (photo)
    g.fillStyle='rgba(12,20,30,0.65)';
    for(var y=0;y<=470;y+=47)g.fillRect(0,y-2,W,4);
    // 17F lobby band, dark, with the hotel name
    g.fillStyle='#10161e';g.fillRect(0,470,W,96);
    g.fillStyle='rgba(255,232,190,0.9)';g.fillRect(0,548,W,8);
    if(sign){g.fillStyle='#f4f6f8';g.textAlign='left';
     g.font='700 44px sans-serif';
     g.fillText('HYATT CENTRIC',36,532);}
    // office floors: dense white fins over dark glass
    g.fillStyle='#3a5068';g.fillRect(0,566,W,1536-566);
    for(var r2=0;r2<14;r2++){
     g.fillStyle=r2%2?'rgba(70,98,124,0.5)':'rgba(40,60,80,0.5)';
     g.fillRect(0,566+r2*62,W,62);
     for(var c2=0;c2<W/28;c2++){
      if((r2*11+c2*5)%13===0){g.fillStyle='rgba(255,224,170,0.95)';
       g.fillRect(6+c2*28,566+r2*62+14,16,34);}}}
    g.fillStyle='#eef1f3';
    for(var x2=0;x2<=W;x2+=28)g.fillRect(x2-6,566,12,1536-566);
    g.fillStyle='rgba(16,24,34,0.55)';
    for(var y2=566;y2<=1536;y2+=62)g.fillRect(0,y2-2,W,4);
    // dark glass ground floor with warm entrance light
    g.fillStyle='#141a20';g.fillRect(0,1436,W,100);
    g.fillStyle='rgba(255,230,185,0.96)';
    g.fillRect(W*0.32,1452,W*0.36,84);
    g.fillStyle='rgba(20,26,32,0.9)';
    for(var d=0;d<=4;d++)g.fillRect(W*0.32+d*W*0.09-3,1452,6,84);});}
  var nLong=northTex(768,false),nSide=northTex(512,true);
  var np=P(6,-28);
  // Photo audit: the hotel part steps back from the office part.
  // Same centre and total height; the upper box is narrower.
  function crop(tex,off,repY){var t=tex.clone();t.needsUpdate=true;
   t.repeat.set(1,repY);t.offset.set(0,off);return t;}
  var splitV=(1536-566)/1536;
  faceBox(58,70,42,np[0],35,np[1],
   crop(nSide,0,splitV),crop(nSide,0,splitV),
   crop(nLong,0,splitV),crop(nLong,0,splitV),0xd8dee4);
  faceBox(52,40.9,36,np[0],70+20.45,np[1],
   crop(nSide,splitV,1-splitV),crop(nSide,splitV,1-splitV),
   crop(nLong,splitV,1-splitV),crop(nLong,splitV,1-splitV),0xd8dee4);
  // pale crown slab and the white fin wall at the east edge (photo)
  lmBox(54,2.6,38,np[0],112.2,np[1],0xb4bcc2,0.98); // Link Tower crown: pale grey (aerial)
  var ep=P(34.5,-28);
  lmBox(1.6,104,40,ep[0],52,ep[1],0xe2e8ec,0.98);
  // entrance canopy on the south face of the North tower
  var kp=P(6,-6.2);
  lmBox(30,0.9,5,kp[0],6.4,kp[1],0x1c2126,0.98);
  // South building (7F): glass lower floors, white panel upper
  function southTex(W,sign){
   return canvasTex(W,640,function(g){
    g.fillStyle='#e6e8ea';g.fillRect(0,0,W,330);
    for(var c=0;c<W/56;c++){
     g.fillStyle=(c%4===1)?'rgba(255,224,170,0.9)':'rgba(52,78,100,0.94)';
     g.fillRect(12+c*56,18,30,294);}
    g.fillStyle='rgba(120,128,136,0.7)';
    for(var y=0;y<=330;y+=82)g.fillRect(0,y-2,W,4);
    g.fillStyle='#f2f3f4';g.fillRect(0,0,W,26);
    // glass lower floors with warm interior
    g.fillStyle='#1a2a36';g.fillRect(0,330,W,310);
    for(var c2=0;c2<W/72;c2++){
     g.fillStyle=(c2%3===0)?'rgba(255,230,185,0.95)':'rgba(96,138,162,0.9)';
     g.fillRect(10+c2*72,352,52,268);}
    g.fillStyle='rgba(230,236,240,0.9)';
    for(var x=0;x<=W;x+=72)g.fillRect(x-3,330,6,310);
    g.fillRect(0,462,W,6);
    if(sign){g.fillStyle='#10161e';g.fillRect(W*0.58,368,190,74);
     g.fillStyle='#ffffff';g.textAlign='center';
     g.font='700 52px sans-serif';
     g.fillText('HooK',W*0.58+95,422);}});}
  var sLong=southTex(1024,true),sSide=southTex(640,false);
  var sp=P(6,23);
  faceBox(44,30,30,sp[0],15,sp[1],sSide,sSide,sLong,sLong,0xdde3e8);
  lmBox(45,1.6,31,sp[0],30.8,sp[1],0xaab2b8,0.98); // Link Tower south roof: grey (aerial)
 })();
 // --- Meiji Yasuda Life Sapporo Odori Building (Odori Nishi 3):
 // 14F, 59.95 m, completed 2015 (official building page +
 // Nihon Sekkei project page). Position/size from the landmark
 // registry. Facade from the photo the user sent: full glass
 // curtain wall with fine horizontal bands, pale stone frame at
 // the edges, company name at the top of the north face, a narrow
 // glass slit tower on the east side with a red vertical sign,
 // dark 1-2F retail glass on columns.
 (function meijiYasuda(){
  var f=LM('meijiYasuda'),cx=f.cx,cz=f.cz,w=f.w,h=f.h,d=f.d;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function glassTex(W,sign){
   return canvasTex(W,1280,function(g){
    // upper office glass: blue-grey curtain, floor bands
    g.fillStyle='#38586c';g.fillRect(0,0,W,1020);
    for(var r=0;r<11;r++){
     g.fillStyle=r%2?'rgba(126,158,172,0.55)':'rgba(84,112,128,0.55)';
     g.fillRect(0,r*93,W,93);
     for(var c=0;c<W/46;c++){
      if((r*13+c*7)%11===0){g.fillStyle='rgba(255,224,170,0.95)';
       g.fillRect(8+c*46,r*93+16,30,58);}}}
    g.fillStyle='rgba(228,236,240,0.9)';
    for(var x=0;x<=W;x+=46)g.fillRect(x-2,0,4,1020);
    g.fillStyle='rgba(30,44,54,0.75)';
    for(var y=0;y<=1020;y+=93)g.fillRect(0,y-3,W,6);
    // pale stone frame at both edges, as in the photo
    g.fillStyle='#cfd4d6';g.fillRect(0,0,6,1280);g.fillRect(W-6,0,6,1280);
    if(sign){ // black band, white name, top right (photo)
     g.fillStyle='#10161c';g.fillRect(W*0.42,14,W*0.56,66);
     g.fillStyle='#f4f6f8';g.textAlign='right';
     g.font='700 40px sans-serif';
     g.fillText(L3('明治安田生命','MEIJI YASUDA'),W-24,60);}
    // 1-2F retail glass, dark, warm inside, on columns
    g.fillStyle='#16202a';g.fillRect(0,1020,W,260);
    for(var c2=0;c2<W/92;c2++){
     g.fillStyle=(c2%3===1)?'rgba(255,230,185,0.96)':'rgba(70,104,124,0.92)';
     g.fillRect(14+c2*92,1044,64,220);}
    g.fillStyle='#e8ecec';
    for(var x2=0;x2<=W;x2+=92)g.fillRect(x2-5,1020,10,260);
    g.fillRect(0,1020,W,10);});}
  var west=glassTex(384,false),east=glassTex(384,false),
      north=glassTex(768,true),south=glassTex(768,false);
  faceBox(w,h,d,cx,h/2,cz,east,west,south,north,0xb9c2c6);
  // narrow glass slit tower on the east edge (photo right side),
  // full height, with the red vertical sign low on it
  var sp=P(w/2-2.2,0);
  lmBox(4.4,h,Math.min(d*0.72,26),sp[0],h/2,sp[1],0x3d5a6a,0.98);
  var rp=P(w/2-2.2,-d/2-0.4);
  var redTex=canvasTex(256,128,function(g){
   g.fillStyle='#20262c';g.fillRect(0,0,256,128);
   g.fillStyle='#e03325';g.textAlign='center';
   g.font='900 84px sans-serif';
   g.fillText('ie',128,92);});
  texPlane(redTex,5,2.5,rp[0],8,rp[1],Math.PI+0.184);
  // flat roof parapet and entrance canopy on the north face
  lmBox(w+0.8,1.4,d+0.8,cx,h+0.5,cz,0x8f979e,0.98); // Meiji Yasuda roof: grey (aerial)
  var kp=P(-w*0.08,-d/2-2.4);
  lmBox(w*0.72,0.8,4.8,kp[0],7.6,kp[1],0x2a343c,0.98);
 })();
 // Mitsukoshi lion statue at the central entrance (Minami 1 Nishi 3)
 lmBox(4,2,7,83,1,-69,0x8a7a5c,0.97);
 lmBox(2.4,2.6,5,83,3.2,-69,0xa8905c,0.97);
 lmBox(2,2,2,83,5.2,-71,0xa8905c,0.97);
 signPlane(L3('三越','MITSUKOSHI'),18,5,83,10,-67.6,Math.PI+0.184,'#5a4632','#f4ead8');
 // Fairfield by Marriott Sapporo (Minami 4 Higashi 1, 13F, ex-Tobu)
 lmBuilding(47,46,44,548,201,'#c4b8a4','rgba(44,58,72,0.92)',14,13,L3('フェアフィールド・バイ・マリオット札幌','FAIRFIELD BY MARRIOTT'),'#24303c','#ffffff');

 // Chuo Bus Sapporo Terminal (Odori Higashi 1), from the user's photos:
 // a dark brown west block with the tall red vertical roof sign and a
 // yellow banner, a lighter east wing with horizontal window bands and
 // shops at street level, and the big red horizontal roof sign. Map
 // footprint (city2.json) is 81x67m, 21.8m high, centred 488,-282; the
 // notch in the footprint is the bus lane under the east wing.
 (function busTerminal(){
  var cx=488,cz=-282;
  function P(lx,lz){return gridP(cx,cz,lx,lz);}
  function darkTex(banner){
   return canvasTex(1024,512,function(g){
    g.fillStyle='#3a2a26';g.fillRect(0,0,1024,512);
    for(var c=0;c<12;c++){g.fillStyle='rgba(210,200,185,0.55)';
     g.fillRect(36+c*82,24,10,360);}
    for(var r=0;r<4;r++)for(var c2=0;c2<12;c2++){
     g.fillStyle=((r*5+c2)%7===0)?'rgba(255,226,170,0.95)':'rgba(70,88,102,0.92)';
     g.fillRect(54+c2*82,44+r*88,44,52);}
    if(banner){g.fillStyle='#e8d98a';g.fillRect(430,30,150,360);
     g.fillStyle='#7a2a1e';g.textAlign='center';
     g.font='700 54px sans-serif';
     '高速バスのりば'.split('').forEach(function(ch,i){
      g.fillText(ch,505,92+i*58);});}
    g.fillStyle='#241a17';g.fillRect(0,398,1024,114);
    for(var e=0;e<8;e++){g.fillStyle='rgba(255,232,190,0.96)';
     g.fillRect(22+e*126,420,96,72);}
    g.fillStyle='#f2efe8';g.fillRect(300,392,424,34);
    g.fillStyle='#33241f';g.font='700 27px sans-serif';g.textAlign='center';
    g.fillText('中央バス札幌ターミナル',512,418);});}
  function lightTex(){
   return canvasTex(1024,512,function(g){
    g.fillStyle='#b7b1a5';g.fillRect(0,0,1024,512);
    for(var r=0;r<4;r++){
     g.fillStyle='#8f8a80';g.fillRect(0,28+r*92,1024,14);
     for(var c=0;c<16;c++){
      g.fillStyle=((r*7+c)%6===0)?'rgba(255,226,170,0.95)':'rgba(72,92,108,0.94)';
      g.fillRect(24+c*62,50+r*92,46,58);}}
    g.fillStyle='#4a3a34';g.fillRect(0,404,1024,108);
    for(var e=0;e<8;e++){
     g.fillStyle=e%2?'#2a5a8a':'#7a3a2e';g.fillRect(14+e*126,404,104,24);
     g.fillStyle='rgba(255,232,190,0.96)';g.fillRect(22+e*126,434,88,62);}});}
  var wp=P(-28,1),ep=P(12,12);
  faceBox(48,22,66,wp[0],11,wp[1],darkTex(false),darkTex(true),
   darkTex(true),darkTex(false),0x6a6e72);
  faceBox(34,19,44,ep[0],9.5,ep[1],lightTex(),lightTex(),
   lightTex(),lightTex(),0x7a7e82);
  lmBox(44,1,62,wp[0],22.5,wp[1],0xcbd6df,0.82);
  lmBox(31,1,41,ep[0],19.5,ep[1],0xcbd6df,0.82);
  // entrance canopy on the south face of the dark block
  var kp=P(-28,35.5);lmBox(32,0.8,5,kp[0],5.2,kp[1],0x2c211d,0.98);
  // tall red vertical roof sign over the west block
  var vTex=canvasTex(256,1024,function(g){
   g.fillStyle='#c0272d';g.fillRect(0,0,256,1024);
   g.fillStyle='#ffffff';g.textAlign='center';g.font='900 118px sans-serif';
   '中央バス'.split('').forEach(function(ch,i){g.fillText(ch,128,150+i*150);});
   g.save();g.translate(128,880);g.rotate(-Math.PI/2);
   g.font='700 58px sans-serif';g.fillText('札幌ターミナル',0,20);g.restore();});
  var vs=P(-40,34.8);texPlane(vTex,7,25,vs[0],34,vs[1],0.184);
  texPlane(vTex,7,25,vs[0],34,vs[1],Math.PI+0.184);
  var vw=P(-52.8,18);texPlane(vTex,7,25,vw[0],34,vw[1],-Math.PI/2+0.184);
  texPlane(vTex,7,25,vw[0],34,vw[1],Math.PI/2+0.184);
  [-46,-34].forEach(function(lx){
   var q=P(lx,32);lmBox(0.9,12,0.9,q[0],27,q[1],0x3a3f45,0.97);});
  // big red horizontal roof sign over the east wing, on a steel frame
  var hTex=canvasTex(1024,192,function(g){
   g.fillStyle='#c0272d';g.fillRect(0,0,1024,192);
   g.fillStyle='#ffffff';g.textAlign='center';g.font='900 104px sans-serif';
   g.fillText('中央バス札幌ターミナル',512,132);});
  var hs=P(8,18);texPlane(hTex,24,7.5,hs[0],23,hs[1],0.184);
  var hn=P(8,6);texPlane(hTex,24,7.5,hn[0],23,hn[1],Math.PI+0.184);
  [-8,24].forEach(function(lx){
   var q=P(lx,12);lmBox(0.9,9,0.9,q[0],23.5,q[1],0x3a3f45,0.97);});
 })();
 // Sapporo Factory (Kita 2 Higashi 4), from official photos and the
 // official floor guide: the ivy-covered brick Renga-kan and the black
 // chimney on the west, 2-jo-kan south and 3-jo-kan north of the glass
 // atrium vault, and 1-jo-kan / Frontier-kan south of Kita-2-jo.
 // Renga-kan footprint in city2.json is 35x85m, 19.7m, centred 796,-693;
 // the south block footprints are centred 845,-541 and 901,-578.
 (function sapporoFactory(){
  function mallTex(sign){
   return canvasTex(1024,384,function(g){
    g.fillStyle='#e3dccb';g.fillRect(0,0,1024,384);
    for(var r=0;r<3;r++)for(var c=0;c<18;c++){
     g.fillStyle=((r*7+c)%8===0)?'rgba(255,226,170,0.95)':'rgba(76,96,110,0.92)';
     g.fillRect(26+c*55,34+r*76,38,48);}
    g.fillStyle='#5a4636';g.fillRect(0,272,1024,112);
    for(var e=0;e<10;e++){g.fillStyle='rgba(255,232,190,0.96)';
     g.fillRect(20+e*102,292,80,72);}
    if(sign){g.fillStyle='#7a2a1e';g.textAlign='center';
     g.font='900 54px sans-serif';g.fillText('SAPPORO FACTORY',512,66);}});}
  function brickTex(gable){
   return canvasTex(512,512,function(g){
    g.fillStyle='#5a3428';g.fillRect(0,0,512,512);
    g.strokeStyle='rgba(0,0,0,0.3)';g.lineWidth=2;
    for(var y=0;y<512;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}
    // ivy patches, as in the official winter photo
    for(var i=0;i<260;i++){var x=(i*97)%512,y2=(i*61)%512;
     g.fillStyle=i%3?'rgba(52,66,40,0.55)':'rgba(96,52,34,0.55)';
     g.beginPath();g.arc(x,y2,9+(i%17),0,Math.PI*2);g.fill();}
    for(var r=0;r<3;r++)for(var c=0;c<4;c++){
     g.fillStyle='rgba(40,52,64,0.95)';
     g.beginPath();g.arc(76+c*120,120+r*130,24,Math.PI,0);
     g.fillRect(52+c*120,120+r*130,48,58);g.fill();}
    if(gable){g.fillStyle='#c0272d';g.save();g.translate(256,86);
     g.beginPath();
     for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rr=k%2?18:44;
      if(k===0)g.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
      else g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
     g.closePath();g.fill();g.restore();}});}
  var mall=mallTex(false),mallSign=mallTex(true);
  // Renga-kan: brick, gabled, red star on the south gable
  faceBox(35,19,85,796,9.5,-693,brickTex(false),brickTex(false),
   brickTex(true),brickTex(true),0x4a3a34);
  lmBox(5,2,87,796,21,-693,0xdfe7ef,0.9);
  [-9,9].forEach(function(off){
   var roof=lmBoxMesh(21,1,87,796+off*0.983,20.2,-693-off*0.183,0x5f6a66,0.97);
   roof.rotation.z=off<0?0.42:-0.42;});
  // 2-jo-kan (south) and 3-jo-kan (north) of the atrium
  faceBox(124,20,34,878,10,-660,mall,mall,mallSign,mall,0x8a929a);
  faceBox(134,20,42,884,10,-736,mall,mall,mall,mallSign,0x8a929a);
  lmBox(118,1,30,878,20.5,-660,0xcbd6df,0.82);
  lmBox(126,1,38,884,20.5,-736,0xcbd6df,0.82);
  // Atrium: glass barrel vault running east-west between them
  faceBox(104,13,34,882,6.5,-693,mall,mall,mall,mall,0x9fb4bc);
  var vault=new THREE.Mesh(
   new THREE.CylinderGeometry(17,17,104,24,1,true),
   new THREE.MeshLambertMaterial({color:0xa8c8d4,transparent:true,
    opacity:0.45,depthWrite:false,side:THREE.DoubleSide}));
  vault.rotation.z=Math.PI/2;vault.rotation.y=0.184;
  vault.position.set(882,13,-693);vault.renderOrder=8;scene.add(vault);
  for(var rx=-48;rx<=48;rx+=12){
   var prev=null;
   for(var a=0;a<=6;a++){
    var lx=rx,ly=13+17*Math.sin(a*Math.PI/6),lz=-17*Math.cos(a*Math.PI/6);
    var q=gridP(882,-693,lx,lz),pt=[q[0],ly,q[1]];
    if(prev)beam(prev,pt,0.35,0xe8eef2);
    prev=pt;}}
  // black chimney with the white Sapporo Beer lettering, brick base
  var chim=new THREE.Mesh(new THREE.CylinderGeometry(2.2,4.6,58,14),
   new THREE.MeshLambertMaterial({color:0x22262c,transparent:true,
    opacity:0.98,depthWrite:true}));
  chim.position.set(826,36,-684);chim.renderOrder=8;scene.add(chim);
  var base=new THREE.Mesh(new THREE.CylinderGeometry(8,9,8,14),
   new THREE.MeshLambertMaterial({color:0x5a3428,transparent:true,
    opacity:0.98,depthWrite:true}));
  base.position.set(826,4,-684);base.renderOrder=8;scene.add(base);
  var chimTex=canvasTex(256,1024,function(g){
   g.fillStyle='#22262c';g.fillRect(0,0,256,1024);
   g.fillStyle='#c0272d';g.save();g.translate(128,84);g.beginPath();
   for(var k=0;k<10;k++){var a2=-Math.PI/2+k*Math.PI/5,rr=k%2?22:54;
    if(k===0)g.moveTo(Math.cos(a2)*rr,Math.sin(a2)*rr);
    else g.lineTo(Math.cos(a2)*rr,Math.sin(a2)*rr);}
   g.closePath();g.fill();g.restore();
   g.fillStyle='#ffffff';g.textAlign='center';g.font='900 104px sans-serif';
   'サッポロビール'.split('').forEach(function(ch,i){
    g.fillText(ch,128,300+i*104);});});
  texPlane(chimTex,6,42,826-0.183*4,38,-684+0.983*4,0.184);
  texPlane(chimTex,6,42,826+0.183*4,38,-684-0.983*4,Math.PI+0.184);
  // south of Kita-2-jo: 1-jo-kan, Frontier-kan and the cinema block,
  // on the city2.json footprints centred 845,-541 and 901,-578
  faceBox(170,16,36,880,8,-590,mall,mall,mallSign,mall,0x8a929a);
  faceBox(67,25,58,845,12.5,-541,mall,mall,mallSign,mall,0x8a929a);
  faceBox(82,16,62,912,8,-562,mall,mall,mall,mall,0x8a929a);
  lmBox(162,1,32,880,16.5,-590,0xcbd6df,0.82);
  lmBox(61,1,52,845,25.5,-541,0xcbd6df,0.82);
  lmBox(76,1,56,912,16.5,-562,0xcbd6df,0.82);
 })();
 // Sapporo Sosei Square is drawn once, in the detailed block below
 // (soseiSquare). An older second copy stood here as well; the two
 // masses overlapped and the newer one's low block reached over
 // the Sosei River, so the building looked as if it stood on the
 // water. Do not add another copy.
 // Kanamoto Hall / Sapporo Citizens Hall (Kita 1 Nishi 1, 4F, 1500 seats)
 lmBuilding(70,20,57,288,-351,'#b8a894','rgba(255,226,180,0.95)',14,4,L3('カナモトホール','KANAMOTO HALL'),'#5a4632','#f4ead8');
 // InterContinental Sapporo sign detail (building drawn above)
 signPlane(L3('インターコンチネンタル札幌','INTERCONTINENTAL'),44,7,412,54,1202,Math.PI+0.184,'#1c2a3a','#d8b25c');
 // Kyosai Hall (Kita 4 Nishi 1, Kyosai Building 6F, 650 seats, 1967)
 lmBuilding(31,28,29,244,-812,'#b0a89c','rgba(44,58,72,0.92)',12,7,L3('共済ホール','KYOSAI HALL'),'#24303c','#ffffff');
 // Hotel Monterey Edelhof Sapporo / Maruito Sapporo Building
 // (Kita 2 Nishi 1, 22F, 93.81m, hotel 12-22F, Vienna theme)
 lmBuilding(37,48,81,292,-595,'#cfc8ba','rgba(44,58,72,0.92)',12,11,null,'#3c3430','#f4ead8');
 lmBuilding(37,46,40,289,-610,'#d8d0c0','rgba(44,58,72,0.92)',10,11,L3('ホテルモントレエーデルホフ札幌','HOTEL MONTEREY EDELHOF'),'#3c3430','#f4ead8',48);
 // Sapporo City Hall (Kita 1 Nishi 2, 19F, 84.86m, 1971, brown,
 // 19F observation corridor)
 // Footprint and height from PLATEAU (tower 47x42m, roof 78m,
 // centre 194,-337). The old box sat about 100m south, on the
 // street west of Sosei Square, and the real City Hall spot was empty.
 lmBuilding(47,78,42,194,-337,'#6f5138','rgba(168,190,200,0.95)',11,19,L3('札幌市役所','SAPPORO CITY HALL'),'#3c3430','#f4ead8',0,0.15);
 // --- Ekimae-dori avenue detail: median, street trees, lamps and
 // underground entrance pavilions along the real avenue line (OSM),
 // from Sapporo Station through Odori to the Susukino crossing.
 (function ekimaeDori(){
  var pts=[[-112,-830],[-78,-700],[-44,-540],[-24,-390],[-2,-250],[24,-120],[40,20],[48,180],[54,325]];
  // same shapes as before, drawn through the instanced batches
  function bx(w,h,d,x,y,z,color,op,rx,ry,rz){
   batchAdd('box',bMat(color,op,true),7,null,x,y,z,w,h,d,rx||0,ry===undefined?0.184:ry,rz||0);}
  var crownM=bMat(0x4a4238,0.92,false),crownSnowM=bMat(0xe8eef4,0.85,false), // bare winter crown (dark twigs), thin snow on top only
      shrubM=bMat(0x4d5f4c,0.97,false),shrubCapM=bMat(0xe8eef4,0.92,false),
      lampM=bMat(0xffd9a0,0.95,false,true);
  TREE_MATS.push(crownM,crownSnowM,shrubM,shrubCapM); // avenue trees: hide in cutaway
  function tree(x,z,s){
   bx(0.5*s,2.6*s,0.5*s,x,1.3*s,z,0x4a3a2c,0.95);
   // winter: smaller bare crown with snow lying over the top
   batchAdd('sph108',crownM,7,null,x,4.2*s,z,1.05*s,1.25*s,1.05*s);
   batchAdd('sph106',crownSnowM,7,null,x,5.25*s,z,0.72*s,0.72*s*0.22,0.72*s);}
  for(var i=1;i<pts.length;i++){
   var a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   var ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
   // No solid slab over the avenue: the OSM carriageways, snow
   // shoulders and markings underneath are drawn exactly like every
   // other street. The 36m width reads from the two carriageways,
   // the median and the tree rows, not from a dark overlay.
   // Median planting strip (Ekimae-dori harunire median): light grey
   // curb, snow-dusted muted bed, low shrubs and bare harunire trees.
   // Segmented with gaps at crossings so it never reads as a painted
   // line, and kept pale so it never reads as a dark trench.
   var segLen=len-26;
   bx(5.2,0.4,segLen,(a[0]+b[0])/2,0.2,(a[1]+b[1])/2,0x9aa2a8,0.97,0,ang,0);
   bx(4.4,0.4,segLen,(a[0]+b[0])/2,0.45,(a[1]+b[1])/2,0x66755f,0.97,0,ang,0);
   var nx0=(b[1]-a[1])/len,nz0=-(b[0]-a[0])/len;
   for(var md=30;md<len-24;md+=13){
    var mf=md/len,mx=a[0]+(b[0]-a[0])*mf,mz=a[1]+(b[1]-a[1])*mf;
    var off=((md*7)%5)-2;
    batchAdd('sph97',shrubM,7,null,mx+nx0*off*0.55,1.05,mz+nz0*off*0.55,
     1.35,1.35*0.62,1.35*1.5,0,ang,0);
    if(md%39<13)batchAdd('sph86',shrubCapM,7,null,mx+nx0*off*0.55,1.5,mz+nz0*off*0.55,
     0.8,0.8*0.25,0.8*1.25,0,ang,0);}
   for(var td=30;td<len-24;td+=36){       // harunire in the median
    var tf=td/len,tx=a[0]+(b[0]-a[0])*tf,tz=a[1]+(b[1]-a[1])*tf;
    bx(0.8,7.5,0.8,tx,4.4,tz,0x3d2e20,0.97);
    for(var br=0;br<5;br++){
     var ba=br*1.256+td;
     bx(0.3,6.2,0.3,tx+Math.cos(ba)*2.1,9.8,tz+Math.sin(ba)*2.1,0x463628,0.95,
      -Math.sin(ba)*0.62,0.184,Math.cos(ba)*0.62);}}
   var nx=(b[1]-a[1])/len,nz=-(b[0]-a[0])/len;
   for(var d=18;d<len-10;d+=36){
    var f=d/len,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
    tree(x+nx*16.5,z+nz*16.5,1.25);tree(x-nx*16.5,z-nz*16.5,1.15);
    bx(0.4,9.5,0.4,x+nx*13.5,4.75,z+nz*13.5,0x2c3540,0.95);
    bx(0.4,9.5,0.4,x-nx*13.5,4.75,z-nz*13.5,0x2c3540,0.95);
    batchAdd('sph86',lampM,9,null,x+nx*13.5,9.8,z+nz*13.5,0.85,0.85,0.85);
    batchAdd('sph86',lampM,9,null,x-nx*13.5,9.8,z-nz*13.5,0.85,0.85,0.85);}}
  // underground entrance pavilions beside the avenue
  [[-84,-640,'チ・カ・ホ'],[-8,-370,'チ・カ・ホ'],[16,-120,'チ・カ・ホ'],
   [66,180,'ポールタウン'],[30,330,'ポールタウン']].forEach(function(e){
   var glass=new THREE.Mesh(new THREE.BoxGeometry(7,3.4,12),
    new THREE.MeshBasicMaterial({color:0xa8c8dc,transparent:true,opacity:0.55,depthWrite:false}));
   glass.position.set(e[0],1.7,e[1]);glass.rotation.y=0.184;glass.renderOrder=8;scene.add(glass);
   lmBox(8,0.7,13,e[0],3.7,e[1],0x2e3944,0.97);
   lmBox(8.4,0.5,13.4,e[0],4.25,e[1],0xdfe7ef,0.92);
   wallText(BLD({cx:e[0],cz:e[1],w:8,d:13,h:4.5}),'W',0,5.6,11,2.2,
    L3(e[2],e[2]==='チ・カ・ホ'?'Chi-Ka-Ho':'Pole Town',e[2]==='チ・カ・ホ'?'Chi-Ka-Ho':'Pole Town'),
    '#24303c','#ffd76a');});
 })();
 // --- Ekimae-dori frontage buildings, Sapporo Station to Odori ---
 // Positions/footprints from OSM building outlines, heights/floors
 // and facade character from official/reference pages and photos.
 // Signs sit on the avenue-facing wall, inside the facade span.
 (function ekimaeBuildings(){
  function tex(kind){
   var cv=document.createElement('canvas');cv.width=512;cv.height=512;
   var g=cv.getContext('2d'),r,c;
   if(kind==='checker'){ // Yomiuri: glass + white PC panel checker
    g.fillStyle='#dfe5ea';g.fillRect(0,0,512,512);
    for(r=0;r<16;r++)for(c=0;c<10;c++){
     g.fillStyle=((r+c)%2)?'rgba(38,62,84,0.95)':'#eef2f5';
     g.fillRect(c*51.2+2,r*32+2,47,28);}}
   else if(kind==='slit'){ // D-LIFEPLACE: narrow vertical slit windows
    g.fillStyle='#b8a894';g.fillRect(0,0,512,512);
    for(r=0;r<13;r++)for(c=0;c<18;c++){
     var lit=((r*29+c*13)%100)<38;
     g.fillStyle=lit?'rgba(255,205,130,0.95)':'rgba(40,54,70,0.94)';
     g.fillRect(c*28.4+9,r*39.4+5,10,29);}}
   else if(kind==='snowwin'){ // Fukoku/sitatte: snow-white large windows
    g.fillStyle='#eceae4';g.fillRect(0,0,512,512);
    for(r=0;r<13;r++)for(c=0;c<8;c++){
     var lit2=((r*31+c*17)%100)<42;
     g.fillStyle=lit2?'rgba(255,214,150,0.95)':'rgba(44,66,88,0.94)';
     g.fillRect(c*64+7,r*39.4+6,50,27);}}
   else{ // miredo: dark bronze horizontal bands
    g.fillStyle='#5a524c';g.fillRect(0,0,512,512);
    for(r=0;r<14;r++){
     g.fillStyle='rgba(30,40,52,0.95)';g.fillRect(0,r*36.6+8,512,20);
     for(c=0;c<12;c++)if(((r*23+c*19)%100)<40){
      g.fillStyle='rgba(255,205,130,0.9)';g.fillRect(c*42.7+5,r*36.6+10,32,16);}}}
   var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
  // side: -1 building east of avenue (sign faces west),
  //       +1 building west of avenue (sign faces east)
  function front(cx,cz,w,d,h,kind,side,name,signBg,signFg,opts){
   texBox(w,h,d,cx,h/2,cz,tex(kind),0x4c5864);
   lmBox(w,1.4,d,cx,h+0.7,cz,0x39434e,0.97);
   lmBox(w,0.6,d,cx,h+1.6,cz,0xdfe7ef,0.9);       // snow roof
   lmBox(w*0.4,3.2,d*0.4,cx,h+3,cz,0x8a949e,0.95);    // rooftop plant
   var fx=cx+side*(w/2+0.6);                          // avenue face
   // lit ground-floor frontage + entrance canopy on the avenue
   lmBox(1.2,6.5,d*0.86,fx,3.25,cz,0xffd9a0,0.85);
   lmBox(5,1.1,d*0.5,cx+side*(w/2+2.2),7.4,cz,0x2e3944,0.97);
   lmBox(1.4,6.5,6,fx+side*0.4,3.25,cz,0x24303c,0.95);
   if(!(opts&&opts.noSign))signPlane(name,Math.min(d*0.7,36),6.5,fx,h-5,cz,
    side>0?Math.PI/2+0.184:-Math.PI/2+0.184,signBg,signFg);}
  // Yomiuri Hokkaido Building / Hotel Gracery Sapporo
  // (Kita 4 Nishi 4, 16F, 69.4m, 2006): checker glass/PC facade.
  // Footprint and height from PLATEAU (43x39m, 70m, centre -204,-809).
  front(-204,-809,43,39,70,'checker',1,
   L3('読売北海道ビル','YOMIURI HOKKAIDO BLDG'),'#24303c','#ffffff',{noSign:1});
  // Photo audit 2026-12-16: no sign board; dark rooftop letters on
  // the south roof edge, and a teal glass strip down the east corner.
  (function(){
   var b=BLD({cx:-204,cz:-809,w:43,d:39,h:70});
   var letters=canvasTex(1024,128,function(g){
    g.textAlign='center';g.fillStyle='#2e3438';
    g.font='900 72px sans-serif';
    g.fillText(L3('読売新聞','YOMIURI'),300,88);
    g.font='700 56px sans-serif';g.fillText('HOTEL GRACERY',720,88);});
   wallSign(b,'S',0,66.5,36,4.5,letters);
   var corner=canvasTex(128,1024,function(g){
    g.fillStyle='#5a9aa8';g.fillRect(0,0,128,1024);
    g.fillStyle='rgba(230,245,248,0.5)';
    for(var y=0;y<1024;y+=64)g.fillRect(0,y,128,4);
    g.fillRect(60,0,6,1024);});
   wallSign(b,'E',14,35,7,68,corner);
   wallSign(b,'S',18,35,7,68,corner);})();
  // D-LIFEPLACE Sapporo (Kita 3 Nishi 4, 13F, about 60m, 2023):
  // vertical slit windows, warm open space at the avenue base.
  front(-132,-692,48,33,60,'slit',1,'D-LIFEPLACE '+ (L3('札幌','SAPPORO')),
   '#5a4632','#f4ead8');
  lmBox(1.6,11,26,-107.4,5.5,-692,0xc8a878,0.9);      // timber open space
  // Daido Seimei Sapporo Building / miredo (Kita 3 Nishi 3,
  // 14F, 60m, 2020): icoi Lounge large glass on the 2nd floor.
  front(-37,-633,49,40,60,'bands',-1,
   L3('大同生命札幌ビル miredo','miredo'),'#3a3430','#f4ead8');
  lmBox(1.6,7,30,-62.1,9.5,-633,0xa8c8dc,0.75);       // icoi Lounge glass
  // Sapporo Fukoku Seimei Koshiyama Building / sitatte sapporo
  // (Kita 2 Nishi 3, 13F, 59m, 2017): snow-white large windows,
  // step garden stair rising from the avenue into the building.
  front(-25,-564,50,44,59,'snowwin',-1,
   L3('札幌フコク生命越山ビル','FUKOKU SEIMEI BLDG'),'#24303c','#ffffff');
  signPlane('sitatte sapporo',30,5,-50.8,12,-564,-Math.PI/2+0.184,
   '#7a5c44','#ffffff');
  for(var st=0;st<5;st++)
   lmBox(3.2,1.1+st*1.5,16,-52.5-st*0.2,0.6+st*0.75,-552,0xc8a878,0.95);
  // Kita 4 Nishi 3 redevelopment site (ex-Seibu): under
  // construction since 2025-03, due 2028-07. Hoarding, concrete
  // frame and cranes, not the finished towers.
  (function kita4nishi3(){
   var cx=0,cz=-805;
   lmBox(150,0.6,104,cx,0.3,cz,0x9aa2a8,0.95);
   [[0,-52,150,1],[0,52,150,1],[-75,0,1,104],[75,0,1,104]].forEach(function(f){
    lmBox(f[2],4.5,f[3],cx+f[0],2.25,cz+f[1],0xd8dee6,0.97);});
   signPlane(L3('北4西3再開発（工事中）','KITA 4 NISHI 3 (UNDER CONSTRUCTION)'),
    62,7,cx-75.8,8,cz,-Math.PI/2+0.184,'#24303c','#ffd76a');
   for(var fl=0;fl<3;fl++)lmBox(96,1.6,64,cx+8,5+fl*6.5,cz,0x8a949e,0.97);
   for(var gx=-40;gx<=56;gx+=16)for(var gz=-28;gz<=28;gz+=18)
    lmBox(1.6,19,1.6,cx+gx,9.5,cz+gz,0x7c8794,0.95);
  // (tower crane removed 2026-12-20: a bare pole and bar with no jib,
  // cab or lights read as a giant T-post over the station plaza; the
  // number and place of real cranes are not checked)
  })();
 })();
 // --- Sapporo Station south plaza: taxi forecourt detail ---
 // South plaza ~19,000m2 (Sapporo City), taxi stand on the east side.
 // No buses here: the Esta bus terminal closed on 2023-09-30 and
 // since 2023-10-01 every route stops on the streets around the
 // station (Kita 3-jo square, Kita 4-jo Nishi 1-4, Kita 5-jo / Teine-
 // dori) until about FY2028 (Sapporo City FAQ and bus stop guide,
 // Dec 2025). The plaza keeps only the taxi stand and, beside it, the
 // Jotetsu/Engan bus ticket window. Bus bays, buses, shelters and the
 // BUS TERMINAL sign were removed in v105.
 // Everything is placed in station-local coordinates (centre -90,-1010,
 // grid tilt 0.184) so the plaza, bays, buses and taxis run parallel
 // to the station facade and the street grid, never diagonal to them.
 (function stationPlaza(){
  var CS=Math.cos(0.184),SN=Math.sin(0.184);
  function P(lx,lz){return[-90+CS*lx+SN*lz,-1010-SN*lx+CS*lz];}
  function box(w,h,d,lx,y,lz,color,op){var p=P(lx,lz);
   return lmBox(w,h,d,p[0],y,p[1],color,op);}
  box(340,0.5,54,0,0.25,92,0xe8eef4,0.95);                 // snowy plaza
  for(var tx=60;tx<=156;tx+=16)                           // taxis, east side
   box(7,2,3,tx,1.25,108,0x2e3944,0.95);
  // Apia underground entrance glass pavilions on the plaza
  [-120,-40,40,120].forEach(function(ax){
   var gp=P(ax,52);
   var glass=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,4.6,14),
    new THREE.MeshBasicMaterial({color:0xa8c8dc,transparent:true,opacity:0.55,depthWrite:false}));
   glass.position.set(gp[0],2.3,gp[1]);glass.renderOrder=8;scene.add(glass);
   var cap=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,0.7,14),
    new THREE.MeshLambertMaterial({color:0x2e3944,transparent:true,opacity:0.97,depthWrite:false}));
   cap.position.set(gp[0],4.9,gp[1]);cap.renderOrder=8;scene.add(cap);});
  // plaza lamps and benches in grid rows
  for(var lx=-150;lx<=150;lx+=50){
   box(0.4,9,0.4,lx,4.5,98,0x39424e,0.95);
   var lp=P(lx,98);
   var lamp=new THREE.Mesh(new THREE.SphereGeometry(1.1,8,6),
    new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.95,depthWrite:false}));
   lamp.position.set(lp[0],9.3,lp[1]);lamp.renderOrder=9;scene.add(lamp);
   box(7,1,2.2,lx+22,0.9,98,0x6b5a48,0.95);}
  var tp=P(108,100);
  signPlane(L3('タクシー乗り場','TAXI'),26,4,
   tp[0],7,tp[1],Math.PI+0.184,'#24303c','#ffd76a');
 })();
 // --- Sapporo Station north exit plaza ---
 // Official (Sapporo City): plaza about 19,500m2, bus bays 15, taxi
 // bays 7 + waiting 40, car bays 10, bicycle parking about 700,
 // underground walkway linking north and south. North side buildings:
 // Yodobashi Camera Multimedia Sapporo (Kita 6 Nishi 5, west),
 // Sapporo North Building (14F, vertical-fin facade, facing the
 // plaza), Sapporo El Plaza (Kita 8 Nishi 3). Same station-local
 // coordinates as the south plaza; negative lz is north of the tracks.
 (function northPlaza(){
  var CS=Math.cos(0.184),SN=Math.sin(0.184);
  function P(lx,lz){return[-90+CS*lx+SN*lz,-1010-SN*lx+CS*lz];}
  function box(w,h,d,lx,y,lz,color,op){var p=P(lx,lz);
   return lmBox(w,h,d,p[0],y,p[1],color,op);}
  box(360,0.5,70,0,0.25,-168,0xe8eef4,0.95);              // snowy plaza
  box(300,0.62,16,0,0.32,-150,0x8fae94,0.9);              // green strip
  box(360,0.55,14,0,0.28,-196,0x65768d,0.95);             // Kita 8-jo road (v207 tone)
  // Aerial photo shape: semicircular bus loop west of centre, a
  // red-brown strip down the middle, taxi circle to the east.
  function flatRing(lx,lz,rIn,rOut,color,op,thetaStart,thetaLen){
   var rp=P(lx,lz);
   var ring=new THREE.Mesh(
    new THREE.RingGeometry(rIn,rOut,40,1,thetaStart,thetaLen),
    new THREE.MeshBasicMaterial({color:color,transparent:true,
     opacity:op,depthWrite:false,side:THREE.DoubleSide}));
   ring.rotation.x=-Math.PI/2;ring.rotation.z=0.184;
   ring.position.set(rp[0],0.62,rp[1]);ring.renderOrder=4;scene.add(ring);}
  flatRing(-55,-168,34,52,0x6c7d94,0.95,0,Math.PI);       // bus loop road (v207 tone)
  flatRing(-55,-168,52,55,0xf2f2f2,0.9,0,Math.PI);        // loop kerb
  flatRing(-55,-168,0.1,34,0xdfe7ef,0.95,0,Math.PI);      // loop island
  box(16,0.66,64,12,0.36,-168,0x9a5a48,0.95);             // red-brown strip
  flatRing(92,-168,20,32,0x6c7d94,0.95,0,Math.PI*2);      // taxi circle road
  flatRing(92,-168,0.1,20,0xdfe7ef,0.95,0,Math.PI*2);     // taxi island
  for(var ba=0;ba<6;ba++){                                // buses on the loop
   var ang=Math.PI*(0.12+ba*0.15);
   var blx=-55+Math.cos(ang)*43,blz=-168-Math.sin(ang)*43;
   var bp2=P(blx,blz);
   var bus=new THREE.Mesh(new THREE.BoxGeometry(20,3.4,3.6),
    new THREE.MeshLambertMaterial({color:0xc9d2da,transparent:true,opacity:0.97}));
   bus.position.set(bp2[0],2,bp2[1]);
   bus.rotation.y=0.184-ang;bus.renderOrder=7;scene.add(bus);
   var band=new THREE.Mesh(new THREE.BoxGeometry(20,1.2,3.75),
    new THREE.MeshBasicMaterial({color:0x2c3e50,transparent:true,opacity:0.95}));
   band.position.set(bp2[0],2.7,bp2[1]);
   band.rotation.y=0.184-ang;band.renderOrder=8;scene.add(band);}
  for(var tx2=0;tx2<6;tx2++){                             // taxis on the circle
   var tang=tx2*Math.PI/3;
   var tp2=P(92+Math.cos(tang)*26,-168+Math.sin(tang)*26);
   var taxi=new THREE.Mesh(new THREE.BoxGeometry(7,2,3),
    new THREE.MeshLambertMaterial({color:0x2e3944,transparent:true,opacity:0.97}));
   taxi.position.set(tp2[0],1.25,tp2[1]);
   taxi.rotation.y=0.184-tang;taxi.renderOrder=7;scene.add(taxi);}
  // subway exit numbers around the plaza, as on the aerial photo
  [[-150,-196,'2'],[-150,-140,'3'],[150,-196,'9'],[70,-200,'10'],[-21,-202,'11']]
  .forEach(function(ex){
   var ep=P(ex[0],ex[1]);
   signPlane(ex[2],7,7,ep[0],6,ep[1],Math.PI+0.184,'#f5c400','#1d2733');
   lmBox(0.5,6,0.5,ep[0],3,ep[1],0x39424e,0.95);});
  for(var sh=-126;sh<=126;sh+=42){                        // shelters
   box(26,0.7,5,sh,5.2,-172,0x2e3944,0.97);
   box(26.4,0.5,5.4,sh,5.8,-172,0xdfe7ef,0.9);
   box(24,4.6,0.4,sh,2.5,-174.2,0xa8c8dc,0.5);
   box(0.5,5,0.5,sh-12,2.5,-170,0x5a6672,0.95);
   box(0.5,5,0.5,sh+12,2.5,-170,0x5a6672,0.95);}
  // plaza trees + lamps + benches in grid rows
  for(var gx=-160;gx<=160;gx+=32){
   var tp=P(gx,-150);winterTree(scene,tp[0],tp[1],13+(Math.abs(gx)%3)*2,gx*3,gx%64===0);
   box(7,1,2.2,gx+14,0.9,-156,0x6b5a48,0.95);}
  for(var lx=-150;lx<=150;lx+=50){
   box(0.4,9,0.4,lx,4.5,-162,0x39424e,0.95);
   var lp=P(lx,-162);
   var lamp=new THREE.Mesh(new THREE.SphereGeometry(1.1,8,6),
    new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.95,depthWrite:false}));
   lamp.position.set(lp[0],9.3,lp[1]);lamp.renderOrder=9;scene.add(lamp);}
  // underground walkway entrances (glass pavilions, as south side)
  [-90,0,90].forEach(function(ax){
   var gp=P(ax,-140);
   var glass=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,4.6,14),
    new THREE.MeshBasicMaterial({color:0xa8c8dc,transparent:true,opacity:0.55,depthWrite:false}));
   glass.position.set(gp[0],2.3,gp[1]);glass.renderOrder=8;scene.add(glass);
   var cap=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,0.7,14),
    new THREE.MeshLambertMaterial({color:0x2e3944,transparent:true,opacity:0.97,depthWrite:false}));
   cap.position.set(gp[0],4.9,gp[1]);cap.renderOrder=8;scene.add(cap);});
  var np=P(0,-168);
  signPlane(L3('札幌駅北口','SAPPORO STATION NORTH EXIT'),64,7,
   np[0],12,np[1],0.184,'#24303c','#ffffff');
  // Yodobashi Camera (west, Kita 6 Nishi 5). Measured building
  // (PLATEAU roof data): north face at local lz=-108, roof about
  // 30m, facade span lx -340..-220. From photos it is an exposed
  // steel frame covered in maker billboards and vertical sign
  // columns, with the red name board on the roof. The old drawing
  // was a plain grey block with one red sign; draw the building.
  (function yodobashi(){
   function yodoTex(cols,boards){
    return canvasTex(1024,320,function(g){
     g.fillStyle='#565e66';g.fillRect(0,0,1024,320);
     var cw=1024/cols;
     for(var r=0;r<4;r++)for(var c=0;c<cols;c++){
      var lit=((r*13+c*7)%5)<2;
      g.fillStyle=lit?'rgba(255,220,165,0.95)':'rgba(70,88,104,0.95)';
      g.fillRect(c*cw+5,r*64+6,cw-10,52);}
     boards.forEach(function(b){
      g.fillStyle=b[4];g.fillRect(b[0],b[1],b[2],b[3]);
      if(b[5]){g.fillStyle=b[6]||'#ffffff';g.textAlign='center';
       g.font='900 '+Math.min(44,b[3]*0.42)+'px sans-serif';
       g.fillText(b[5],b[0]+b[2]/2,b[1]+b[3]*0.62);}});
     // vertical sign columns, as in the photos
     var vcols=['#c0272d','#f4f2ec','#1e7a4c','#c0272d','#f4f2ec','#2456a8'];
     for(var v=0;v<6;v++){
      var vx=70+v*160;
      g.fillStyle=vcols[v];g.fillRect(vx,10,34,238);
      g.fillStyle=(v%2)?'#c0272d':'#ffffff';g.textAlign='center';
      g.font='900 27px sans-serif';
      var word='ヨドバシカメラ';
      for(var k=0;k<word.length;k++)g.fillText(word[k],vx+17,44+k*30);}
     g.fillStyle='#2e2a28';g.fillRect(0,256,1024,64);       // ground floor
     for(var e=0;e<14;e++){g.fillStyle=(e%3===0)?'#c0272d':'rgba(255,230,185,0.97)';
      g.fillRect(e*74+8,268,58,44);}
     g.strokeStyle='#c9d2da';g.lineWidth=7;                  // steel frame
     for(var fx=0;fx<=1024;fx+=1024/cols){
      g.beginPath();g.moveTo(fx,0);g.lineTo(fx,320);g.stroke();}
     [4,68,132,196,254].forEach(function(fy){
      g.beginPath();g.moveTo(0,fy);g.lineTo(1024,fy);g.stroke();});});}
   var north=yodoTex(12,[
    [24,14,300,54,'#1e7a4c','FUJIFILM'],[700,14,300,54,'#f2c400','Nikon','#1d1d20'],
    [40,84,210,92,'#c0272d','PENTAX'],[290,84,190,92,'#e8e4da','MINOLTA','#333333'],
    [540,84,200,92,'#2456a8',''],[780,84,210,92,'#7a4a8c',''],
    [120,188,260,58,'#e8862e','au'],[620,188,280,58,'#e8e4da','','#333333']]);
   var side=yodoTex(6,[
    [40,20,420,70,'#c0272d','ヨドバシ'],[560,20,420,70,'#2456a8',''],
    [80,120,360,110,'#e8e4da','','#333333'],[560,120,360,110,'#1e7a4c','']]);
   // Footprint from PLATEAU (whole block, 100x64m, centre -354,-1034).
   // The old box sat 16m too far west and stood on the street.
   var yc=P(-255,-72);
   faceBox(98,30,62,yc[0],15,yc[1],side,side,north,north,0x6a727a);
   // steel columns standing proud of the north face
   for(var lx=-296;lx<=-214;lx+=13.67){
    var cp=P(lx,-103.7);lmBox(1.1,30,1.1,cp[0],15,cp[1],0xc9d2da,0.97);}
   [8,16,24,29.6].forEach(function(by){
    var bp=P(-255,-103.7);lmBox(98,1.1,1.1,bp[0],by,bp[1],0xc9d2da,0.97);});
   lmBox(92,0.8,56,yc[0],30.4,yc[1],0xdfe7ef,0.7);         // snow on roof
   // red name board on the roof, inside the facade span
   var boardTex=canvasTex(1024,192,function(g){
    g.fillStyle='#174a30';g.fillRect(0,0,1024,192);
    g.fillStyle='#c0272d';g.textAlign='center';
    g.font='900 118px sans-serif';
    g.fillText(L3('ヨドバシカメラ','YODOBASHI CAMERA'),512,138);});
   var rp=P(-257,-93);
   texPlane(boardTex,64,12,rp[0],37,rp[1],Math.PI+0.184);
   texPlane(boardTex,64,12,rp[0],37,rp[1],0.184);
   [-285,-235].forEach(function(sx){
    var sp=P(sx,-93);lmBox(0.9,6,0.9,sp[0],33,sp[1],0x5a6672,0.97);});
  })();
  // Sapporo North Building (east, facing plaza): 14F vertical fins
  // Footprint and height from OSM (48x44m, 54m, centre 121,-1203);
  // the old box sat 40m south-west, partly on the street.
  var nbTex=facadeTex(48,54,'#e4e6e4','rgba(46,74,98,0.92)',15,14,0.4);
  var nb=P(243,-151);
  texBox(48,54,44,nb[0],27,nb[1],nbTex,0x39434e);
  for(var fx=-21;fx<=21;fx+=6){
   var fp=P(243+fx,-128.5);lmBox(0.9,52,0.9,fp[0],27,fp[1],0xd8e0e8,0.9);}
  signPlane(L3('札幌北ビル','SAPPORO NORTH BUILDING'),36,7,
   nb[0],48,nb[1]+22.3,0.184,'#e4e6e4','#24303c');
  // Sapporo El Plaza (north-east, Kita 8 Nishi 3): public hall block
  // Footprint from OSM (91x38m, centre -7,-1331); height kept (OSM
  // has no measured height here).
  var el=P(140,-300);
  var elTex=facadeTex(90,30,'#e6e0d2','rgba(52,64,78,0.9)',20,7,0.4);
  texBox(90,30,38,el[0],15,el[1],elTex,0x5a4a3c);
  signPlane(L3('L・PLAZA','L-PLAZA'),54,7,
   el[0],25,el[1]+21,0.184,'#e6e0d2','#39434e');
 })();
 // --- Shiseikan Elementary School (Minami 3 Nishi 7) ---
 // Official (Sapporo City education data / city pages): site 9,138m2,
 // 5 storeys above ground, complex with nursery / child-support centre
 // / mini children's hall; natural-grass ground (no dust), pool with
 // solar panels on its roof, old Japanese maple (>100 years) at the
 // front garden on the Nishi 7-jo side. North of the tram stop.
 (function shiseikan(){
  // Rebuilt 2026-12-16 from the truth data (tools/real_near.js -351 387):
  // the school was drawn on the Tanukikoji 7-chome block, over the arcade
  // shops. The block south of Minami-3-jo street (Minami 3 Nishi 7) holds
  // one PLATEAU building, 19.6 m, L-shaped along the north and east sides,
  // with the open ground to the south-west: that is the school and its
  // yard. Outline below = PLATEAU roof outline, unchanged.
  var POLY=[[-316,343],[-315,351],[-313,351],[-310,362.5],[-308.5,363],[-301,387],[-297,387],[-297,394],[-295.5,394],[-294.5,399.5],[-297.5,400],[-293,413.5],[-301,414.5],[-301,416.5],[-315,419],[-321,386],[-318.5,386],[-319.5,380.5],[-337,384],[-336.5,390.5],[-340,391],[-341.5,384.5],[-368,389.5],[-367,396],[-371,396.5],[-372.5,390.5],[-400,395],[-400,394],[-401.5,394.5],[-403.5,382.5],[-406,382.5],[-407,375],[-403.5,375],[-406,359],[-396.5,358],[-396.5,356.5],[-358,349.5],[-358,350.5],[-348.5,348.5],[-348.5,347.5],[-334,346.5],[-334,345]];
  var H=19.6;
  var sh=new THREE.Shape();POLY.forEach(function(p,i){if(i)sh.lineTo(p[0],-p[1]);else sh.moveTo(p[0],-p[1]);});
  var body=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:H,bevelEnabled:false}),
   [new THREE.MeshLambertMaterial({color:0xdfe7ef,transparent:true,opacity:0.98,depthWrite:true}),
    new THREE.MeshLambertMaterial({color:0xcfc2ac,transparent:true,opacity:0.96,depthWrite:true})]);
  body.rotation.x=-Math.PI/2;body.renderOrder=7;body.userData.lm='shiseikan';scene.add(body);
  // classroom windows on every wall of 8 m or more (5 storeys)
  function inside(x,z){var c=false;for(var i=0,j=POLY.length-1;i<POLY.length;j=i++){var p=POLY[i],q=POLY[j];
   if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;}
  for(var i=0;i<POLY.length;i++){
   var a=POLY[i],b=POLY[(i+1)%POLY.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   if(len<8)continue;
   var mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=dz/len,nz=-dx/len;
   if(Math.hypot(mx+315,mz-347)<8)continue; // the koban at the north-east corner has its own walls
   // outward: away from the inside of the polygon, tested 1 m out
   if(inside(mx+nx,mz+nz)){nx=-nx;nz=-nz;}
   texPlane(facadeTex(len,H,'#d8cbb4','rgba(52,72,92,0.92)',Math.max(2,Math.round(len/3.6)),5,0.5),
    len,H,mx+nx*0.18,H/2,mz+nz*0.18,Math.atan2(nx,nz));}
  // name on the north wall, facing Minami-3-jo street
  signPlane(L3('資生館小学校','SHISEIKAN ELEMENTARY SCHOOL'),
   30,5,-377.1,15.5,352.3,Math.PI+0.184,'#3a4a3c','#ffffff');
  // school yard: the open ground south-west of the building, inside the
  // block (corners checked clear of the building and the street)
  var YX=-362,YZ=417;
  lmBox(70,0.7,34,YX,0.35,YZ,0xe8eef4,0.95);
  lmBox(64,0.85,28,YX,0.45,YZ,0x9db8a4,0.85);
  var trk=new THREE.Group();trk.position.set(YX,1.0,YZ);trk.rotation.y=0.184;scene.add(trk);
  var track=new THREE.Mesh(new THREE.TorusGeometry(12,1.4,6,40),
   new THREE.MeshBasicMaterial({color:0xb87a5a,transparent:true,opacity:0.9,depthWrite:false}));
  track.rotation.x=Math.PI/2;track.scale.set(2.1,1,0.3);track.renderOrder=5;trk.add(track);
  // fence round the yard
  [[0,17,70,0.5],[0,-17,70,0.5],[35,0,0.5,34],[-35,0,0.5,34]].forEach(function(f){
   var q=gridP(YX,YZ,f[0],f[1]);lmBox(f[2],2.2,f[3],q[0],1.6,q[1],0x8a949e,0.8);});
  [[-30,12,14,7.7,false],[30,-12,13,3.1,false],[30,12,13,5.3,true]].forEach(function(t){
   var q=gridP(YX,YZ,t[0],t[1]);winterTree(scene,q[0],q[1],t[2],t[3],t[4]);});
 })();
 // --- Hokkaido Shinkin Bank head office (Minami 2 Nishi 3) ---
 // Official / architect (Kume Sekkei): twin buildings, bank block on
 // the south side 10 storeys (1-2 banking hall, 3-4 meeting, 5-8
 // offices, 9-10 executive), commercial block north (Zero Gate,
 // B2 + 1-4F retail, white large-tile monolithic volume). Bank facade
 // is an open curtain wall with green terraces and accent openings.
 (function shinkin(){
  // The bank block stood 40 m deep across the Tanukikoji arcade
  // (owner's screenshot 2026-12-11). The block runs from Minami-2-jo
  // (south edge z~118 here) to the arcade frontage (z~171): the bank
  // block now ends at the frontage. Real footprint of the head office
  // in the data: 未確認 (PLATEAU / OSM show older buildings here).
  var cx=153,cz=154;
  var bankTex=facadeTex(52,38,'#a8bcc8','rgba(30,52,74,0.94)',12,10,0.45);
  texBox(52,38,22,cx,19,cz+6,bankTex,0x39434e);
  lmBox(54,1.4,24,cx,38.7,cz+6,0x39434e,0.97);
  lmBox(54,0.7,24,cx,39.7,cz+6,0xdfe7ef,0.9);
  // green terraces / accent openings on the south face
  [12,20,28].forEach(function(ty,i){
   lmBox(7,1.0,2,cx-12+i*12,ty,cz+17,0x4e7a52,0.95);});
  // banking hall glass at street level + entrance canopy
  lmBox(44,7,1.2,cx,3.5,cz+17.6,0xffd9a0,0.85);
  lmBox(30,1.2,1.6,cx,8.2,cz+18.4,0x2e3944,0.97);
  var bkS=gridP(cx,cz+6,0,11.5),bkN=gridP(cx,cz+6,-12,-11.5);
  signPlane(L3('北海道信用金庫','HOKKAIDO SHINKIN BANK'),
   40,6.5,bkS[0],33,bkS[1],0.184,'#1d3a5c','#ffffff');
  signPlane(L3('北海道信用金庫','HOKKAIDO SHINKIN BANK'),
   28,6.5,bkN[0],33,bkN[1],Math.PI+0.184,'#1d3a5c','#ffffff');
  // commercial block (Zero Gate) north side: white tile, display openings
  var comTex=facadeTex(52,17,'#eceae4','rgba(40,56,72,0.9)',10,4,0.35);
  texBox(52,17,30,cx,8.5,cz-22,comTex,0x8a929a);
  lmBox(54,1.2,32,cx,17.6,cz-22,0x5a6672,0.97);
  lmBox(44,5.5,1.2,cx,2.8,cz-6.4,0xffd9a0,0.8);
  var zg=gridP(cx,cz-22,0,15.5);signPlane('ZERO GATE',34,5.5,zg[0],14,zg[1],0.184,'#2c2e33','#ffffff');
 })();
 // --- Kita 1 Nishi 3 block (east side of Ekimae-dori) ---
 // Verified buildings: Sapporo MN Building (12F, 1987, renewed 2011),
 // Barato Kita-ichijo Building (10F, 1997), Keiwa Kita-ichijo Building
 // (11F slim tower, 2016, 43.5 tsubo/floor), Sapporo Kita-ichijo
 // Ekimae-dori Building (9F, Lawson on 1F, Chi-ka-ho exit 7 in front).
 (function kita1nishi3(){
  function tower(cx,cz,w,d,floors,base,win,name,signBg){
   var h=floors*3.6,tex=facadeTex(w,h,base,win,Math.max(4,Math.round(w/6)),floors,0.42);
   texBox(w,h,d,cx,h/2,cz,tex,0x39434e);
   lmBox(w+2,1.2,d+2,cx,h+0.6,cz,0x39434e,0.97);
   lmBox(w+2,0.6,d+2,cx,h+1.5,cz,0xdfe7ef,0.9);
   lmBox(w*0.72,4.6,1.2,cx,2.3,cz+d/2+0.6,0xffd9a0,0.82);
   lmBox(w*0.5,1.0,4,cx,5.4,cz+d/2+2,0x2e3944,0.97);
   var twS=gridP(cx,cz,0,d/2+0.5);signPlane(name,Math.min(w*0.92,44),5.5,twS[0],h-4,twS[1],0.184,signBg,'#ffffff');}
  // Footprints and heights snapped to the PLATEAU building at each
  // spot (2026-12-11); the old boxes were larger and overlapped.
  tower(51,-461,44,23,10,'#b8c0c8','rgba(38,56,74,0.92)',
   L3('札幌MNビル','SAPPORO MN BUILDING'),'#24303c');
  tower(16,-452,26,25,12,'#cbbfa8','rgba(52,64,78,0.9)',
   L3('ばらと北一条ビル','BARATO KITA-ICHIJO BLDG'),'#5a4a3c');
  tower(-16,-444,19,20,10,'#9fb2c0','rgba(30,52,74,0.94)',
   L3('桂和北1条ビル','KEIWA KITA-ICHIJO BLDG'),'#24303c');
  // The Kita-ichijo Ekimae-dori Bldg box (34,-408) and its Lawson sign
  // were taken out: the box stood on the street between the blocks
  // and the PLATEAU building there is an 11m one. Its real spot is
  // not confirmed yet.
 })();
 // --- Minami 5 Nishi 5 block (Susukino tenant buildings) ---
 // Verified: Susukino 5-5 Building, Maple-dori Building (9F),
 // Sun Deux Building (9F, 1988), Japan Land Building (7F),
 // Dai-2 Asahi Kanko Building (6F), Social Keiwa Building.
 // Snack/tenant sign rows are generic boards, no invented shop names.
 (function minami5nishi5(){
  var neon=['#ff5a7a','#ffd76a','#54c8ff','#7affa0','#c89aff','#ff9a5a'];
  function tenant(cx,cz,w,d,floors,base,name){
   var h=floors*3.4,tex=facadeTex(w,h,base,'rgba(255,214,150,0.9)',
    Math.max(4,Math.round(w/5)),floors,0.55);
   texBox(w,h,d,cx,h/2,cz,tex,0x2c2e33);
   lmBox(w+2,1.2,d+2,cx,h+0.6,cz,0x2c2e33,0.97);
   lmBox(w+2,0.6,d+2,cx,h+1.5,cz,0xdfe7ef,0.9);
   signPlane(name,Math.min(w*0.95,40),5,cx,h-3.5,cz-d/2-0.7,0,'#2c2e33','#ffd76a');
   // vertical tenant sign blades on the street face
   for(var i=0;i<Math.min(floors,7);i++){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(2.0,4.6),
     new THREE.MeshBasicMaterial({color:new THREE.Color(neon[(i+Math.abs(cx))%neon.length]),
      transparent:true,opacity:0.92,depthWrite:false,side:THREE.DoubleSide}));
    m.position.set(cx-w/2-1.2,4+i*3.4,cz-d/2-1.5);m.rotation.y=Math.PI/2;
    m.renderOrder=9;scene.add(m);}}
  // 2026-12-11: the six name boxes were taken out. Their spots did not
  // match the real buildings: two stood inside the Route Inn tower
  // (PLATEAU 44x48m, 59m), one on the street, and the 9F/7F heights
  // did not match the PLATEAU buildings under them. Which building
  // each name belongs to is not confirmed yet (needs addresses).
  // tenant(cx,cz,w,d,floors,base,name) is kept for when it is.
  void tenant;
 })();
 // --- Sapporo Sosei Square (Kita 1 Nishi 1) ---
 // Visual form: 27F / 124m high-rise (HTB 1-7F, offices above) beside
 // the 9F / about 66m low-rise citizens plaza facing Soseigawa-dori,
 // whose south face is full-height glass (hitaru 4-9F, library/SCARTS
 // 1-2F). on-chan terrace at the HTB entrance: yellow sphere monument.
 (function soseiSquare(){
  // Centre of the Kita 1 Nishi 1 block. The low block's east face
  // (cx+34+29 = 345) stays about 31m west of the river centre
  // (x about 376 here): park, roadway and sidewalk lie between
  // the building and the water, as in the real cross-section.
  var cx=290,cz=-463;
  var towerTex=facadeTex(64,124,'#aebfc9','rgba(34,54,72,0.94)',16,27,0.5);
  texBox(64,124,58,cx-28,62,cz,towerTex,0x39434e);
  for(var i=0;i<9;i++)lmBox(1.4,124,1.4,cx-58+i*7.5,62,cz+29.6,0xd8e2ea,0.95);
  lmBox(63,3,57,cx-28,125.5,cz,0x39434e,0.97);
  lmBox(63,0.8,57,cx-28,127.4,cz,0x9aa4ac,0.92); // Sosei Square tower roof (aerial: pale, helipad side)
  var ssT=gridP(cx-28,cz,0,29.5);signPlane('HTB',30,10,ssT[0],112,ssT[1],0.184,'#ffffff','#e8384f');
  signPlane(L3('さっぽろ創世スクエア','SAPPORO SOSEI SQUARE'),
   40,7,ssT[0],18,ssT[1],0.184,'#24303c','#ffffff');
  // low-rise plaza: full glass south face, warm interior glow
  var plazaTex=facadeTex(58,66,'#7d97a8','rgba(255,220,170,0.95)',14,9,0.72);
  texBox(40,66,54,cx+25,33,cz+2,plazaTex,0x4a5a66);
  for(var j=0;j<8;j++)lmBox(1.6,66,1.6,cx+7+j*7.8,33,cz+29.6,0xe8eef4,0.95);
  lmBox(36,2.6,44,cx+25,67.3,cz+2,0x4a5a66,0.97);
  lmBox(36,0.8,44,cx+25,69,cz+2,0x8a949c,0.92); // Sosei Square low roof: grey (aerial)
  var ssH=gridP(cx+25,cz+2,0,27.5);signPlane('hitaru',34,9,ssH[0],54,ssH[1],0.184,'#1c2c3c','#ffffff');
  signPlane(L3('札幌市図書・情報館 / SCARTS','LIBRARY / SCARTS'),
   38,6.5,ssH[0],12,ssH[1],0.184,'#ffffff','#24303c');
  // entrance canopy + on-chan terrace yellow sphere (generic form)
  lmBox(70,1.4,10,cx,7.5,cz+34,0x2e3944,0.97);
  lmBox(52,6.4,1.4,cx-28,3.2,cz+30.2,0xffd9a0,0.85);
  var ball=new THREE.Mesh(new THREE.SphereGeometry(3.2,18,14),
   new THREE.MeshLambertMaterial({color:0xffd23c}));
  ball.position.set(cx-52,3.4,cz+38);scene.add(ball);
  lmBox(7,0.8,7,cx-52,0.4,cz+38,0x8a949e,0.95);
  // plaza paving, trees, lamps in front
  lmBox(128,0.25,16,cx,0.13,cz+42,0xc9cfd6,0.95);
  for(var k=0;k<7;k++){var tx=cx-66+k*22;
   lmBox(0.5,5,0.5,tx,2.5,cz+44,0x5a4a3c,0.95);
   var crown=new THREE.Mesh(new THREE.SphereGeometry(2.6,10,8),
    new THREE.MeshLambertMaterial({color:0x5a4f42})); // bare winter crown, not a snow ball
   crown.position.set(tx,6.4,cz+44);scene.add(crown);}
 })();
 // --- Susukino detail: neon sign rows along the crossing streets,
 // tram stop platform, taxi stand. Generic boards only, no invented
 // shop names; known landmarks (Nikka, Norbesa, COCONO) are above.
 (function susukinoDetail(){
  var neon=['#ff5a7a','#ffd76a','#54c8ff','#7affa0','#c89aff','#ff9a5a'];
  function board(x,y,z,w,h,ry,c){
   var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    neonMat(new THREE.MeshBasicMaterial({color:new THREE.Color(c),transparent:true,
     opacity:0.92,depthWrite:false,side:THREE.DoubleSide})));
   m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=9;scene.add(m);}
  // vertical neon blades on the building fronts along Ekimae-dori south
  // of the crossing (Minami 4-6), set on the kerb line of the avenue,
  // not in the road. The avenue runs from the crossing centre
  // (110.5,380.5) along the street grid (0.184 rad).
  function aveX(z){var t=(380.5-z)/0.983;return 110.5-0.183*t;}
  for(var i=0;i<14;i++){
   var zE=448+i*12,zW=478+i*11;
   // (none on the Don Quijote front, z 440-480: it carries its own signs)
   if((i<6||i>8)&&!(zE>440&&zE<480))board(aveX(zE)+21,12+(i%4)*3.5,zE,2.0,10,-Math.PI/2+0.184,neon[i%neon.length]);
   board(aveX(zW)-21,11+((i+2)%4)*3.5,zW,2.0,9,Math.PI/2+0.184,neon[(i+3)%neon.length]);}
  // taxi stand row east of the crossing
  for(var tx=0;tx<5;tx++)lmBox(7,2,3,150+tx*11,1.25,404,0x2e3944,0.95);
  signPlane(L3('タクシー乗り場','TAXI'),18,3.4,172,6.4,404,Math.PI,'#24303c','#ffd76a');
 })();
 // underground mall entrances (sign pylons at the concourse nodes)
 signPlane('APIA',34,8,100,13,-752,Math.PI,'#24303c','#ffd76a');
 signPlane(L3('オーロラタウン','AURORA TOWN'),16,8,300,13,-120,Math.PI+0.184,'#24303c','#ffd76a');
 signPlane(L3('ポールタウン','POLE TOWN'),44,8,100,13,172,Math.PI,'#24303c','#ffd76a');
 // Sapporo Clock Tower (Kita 1 Nishi 2, north of Odori Park): white
 // wooden hall, red roof, 19.825m to the finial. Label when close.
 (function clockTower(){
  var cx=132,cz=-394; // Kita 1 Nishi 2, footprint centre from map data
  // White clapboard hall, red roof with ridge running N-S, gable front
  // facing south, clock tower with red stars on the gable, entrance
  // porch, stone wall and trees (real form from the user's photo).
  function clapTex(w,h,cols,rows){
   var cv=document.createElement('canvas');cv.width=512;cv.height=256;
   var g=cv.getContext('2d');g.fillStyle='#f2eee1';g.fillRect(0,0,512,256);
   g.strokeStyle='rgba(150,140,115,0.55)';g.lineWidth=2;
   for(var y=10;y<256;y+=13){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}
   for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
    var x=512*(c+0.5)/cols-21,yy=256*(r+0.5)/rows-42;
    g.fillStyle='#fbf8ef';g.fillRect(x-5,yy-5,52,94);
    g.fillStyle='#33424f';g.fillRect(x,yy,42,84);
    g.strokeStyle='#fbf8ef';g.lineWidth=4;
    g.beginPath();g.moveTo(x+21,yy);g.lineTo(x+21,yy+84);
    g.moveTo(x,yy+28);g.lineTo(x+42,yy+28);g.moveTo(x,yy+56);g.lineTo(x+42,yy+56);g.stroke();
    g.strokeStyle='rgba(120,105,80,0.8)';g.lineWidth=3;g.strokeRect(x-5,yy-5,52,94);}
   var t=new THREE.CanvasTexture(cv);return t;}
  texBox(26,8.5,19,cx,4.25,cz,clapTex(26,8.5,5,2),0x8e2f20);
  lmBox(27,0.9,20,cx,0.45,cz,0x9a958a,0.97);              // stone plinth
  // gable triangles (south front and north back)
  [-1,1].forEach(function(sd){
   var shape=new THREE.Shape();
   shape.moveTo(-13,0);shape.lineTo(13,0);shape.lineTo(0,4.8);shape.closePath();
   var tri=new THREE.Mesh(new THREE.ShapeGeometry(shape),
    new THREE.MeshLambertMaterial({color:0xf2eee1,transparent:true,opacity:0.98,
     depthWrite:false,side:THREE.DoubleSide}));
   var gp=gridP(cx,cz,0,sd*9.5);tri.position.set(gp[0],8.5,gp[1]);tri.rotation.y=0.184;tri.renderOrder=8;scene.add(tri);});
  // red roof slabs sloping east and west, snow on the ridge
  [-1,1].forEach(function(sd){
   var roof=new THREE.Mesh(new THREE.BoxGeometry(15.5,0.9,21.5),
    new THREE.MeshLambertMaterial({color:0xc22e1a,transparent:true,opacity:0.98,depthWrite:false}));
   var rp=gridP(cx,cz,sd*6.4,0);roof.position.set(rp[0],11.2,rp[1]);roof.rotation.set(0,0.184,-sd*0.36);roof.renderOrder=8;
   scene.add(roof);});
  lmBox(2.4,0.7,21.5,cx,13.55,cz,0xeef3f8,0.92);
  // red stars and name plaque on the south gable
  function star(x,y,z){
   var cv=document.createElement('canvas');cv.width=cv.height=64;
   var g=cv.getContext('2d');g.fillStyle='#c22e22';g.beginPath();
   for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?11:27;
    var px=32+Math.cos(a)*r,py=32+Math.sin(a)*r;
    if(i===0)g.moveTo(px,py);else g.lineTo(px,py);}
   g.closePath();g.fill();
   var m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),
    new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
   var stp=gridP(cx,cz,x-cx,z-cz);m.position.set(stp[0],y,stp[1]);m.rotation.y=0.184;m.renderOrder=10;scene.add(m);}
  star(cx-2.2,11.6,cz+9.75);star(cx+2.2,11.6,cz+9.75);
  var plq=gridP(cx,cz,0,9.75);signPlane('演武場',6,1.9,plq[0],9.9,plq[1],0.184,'#5a3a26','#f4e8d0');
  // clock tower: white louvered stage, detailed dial, red cap
  var louver=document.createElement('canvas');louver.width=256;louver.height=256;
  var lg=louver.getContext('2d');lg.fillStyle='#f2eee1';lg.fillRect(0,0,256,256);
  lg.strokeStyle='rgba(150,140,115,0.6)';lg.lineWidth=2;
  for(var ly=8;ly<256;ly+=11){lg.beginPath();lg.moveTo(0,ly);lg.lineTo(256,ly);lg.stroke();}
  texBox(7.6,6.4,7.6,cx,15.4,cz,new THREE.CanvasTexture(louver),0x8e2f20);
  lmBox(8.6,0.8,8.6,cx,12.4,cz,0xe8e2d2,0.97);
  var cap=new THREE.Mesh(new THREE.ConeGeometry(6.4,3.2,4),
   new THREE.MeshLambertMaterial({color:0xc22e1a,transparent:true,opacity:0.98,depthWrite:false}));
  cap.position.set(cx,20.2,cz);cap.rotation.y=Math.PI/4;cap.renderOrder=8;scene.add(cap);
  lmBox(0.5,1.5,0.5,cx,22.2,cz,0x39424e);
  function clockFace(x,z,ry){
   var cv=document.createElement('canvas');cv.width=cv.height=256;
   var g=cv.getContext('2d');
   function draw(){g.clearRect(0,0,256,256);
   g.fillStyle='#fbf8ef';g.beginPath();
   g.arc(128,128,118,0,6.29);g.fill();
   g.strokeStyle='#4a3a28';g.lineWidth=10;g.stroke();
   g.fillStyle='#24211d';
   for(var i=0;i<12;i++){var a=i*Math.PI/6;
    g.save();g.translate(128+Math.sin(a)*94,128-Math.cos(a)*94);g.rotate(a);
    g.fillRect(-4,-13,8,26);g.restore();}
   var now=new Date(),ha=(now.getHours()%12+now.getMinutes()/60)*Math.PI/6,
       ma=now.getMinutes()*Math.PI/30;
   g.strokeStyle='#24211d';g.lineCap='round';
   g.lineWidth=13;g.beginPath();g.moveTo(128,128);
   g.lineTo(128+Math.sin(ha)*62,128-Math.cos(ha)*62);g.stroke();
   g.lineWidth=9;g.beginPath();g.moveTo(128,128);
   g.lineTo(128+Math.sin(ma)*92,128-Math.cos(ma)*92);g.stroke();
   g.fillStyle='#24211d';g.beginPath();g.arc(128,128,11,0,6.29);g.fill();}
   draw();var ctex=new THREE.CanvasTexture(cv);ctex.image=cv;LIVE_CLOCKS.push({draw:draw,tex:ctex});
   var m=new THREE.Mesh(new THREE.PlaneGeometry(5.4,5.4),
    new THREE.MeshBasicMaterial({map:ctex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
   var cfp=gridP(cx,cz,x-cx,z-cz);m.position.set(cfp[0],15.9,cfp[1]);m.rotation.y=ry+0.184;m.renderOrder=10;scene.add(m);}
  clockFace(cx,cz-4.05,0);clockFace(cx,cz+4.05,Math.PI);
  clockFace(cx-4.05,cz,-Math.PI/2);clockFace(cx+4.05,cz,Math.PI/2);
  // entrance porch on the south front: red hip roof on white posts
  var porch=new THREE.Mesh(new THREE.ConeGeometry(5.6,2.2,4),
   new THREE.MeshLambertMaterial({color:0xc22e1a,transparent:true,opacity:0.98,depthWrite:false}));
  porch.position.set(cx,5.6,cz+12.2);porch.rotation.y=Math.PI/4;
  porch.scale.set(1.25,1,0.8);porch.renderOrder=8;scene.add(porch);
  [[-3.6,14.2],[3.6,14.2],[-3.6,10.4],[3.6,10.4]].forEach(function(pp){
   lmBox(0.45,4.6,0.45,cx+pp[0],2.3,cz+pp[1],0xf2eee1,0.97);});
  lmBox(4.6,4.4,0.6,cx,2.2,cz+9.8,0x3a2e22,0.98);        // door
  lmBox(8,0.5,3.4,cx,0.25,cz+13.6,0xb9b2a4,0.97);        // steps
  // stone wall around the plot, gate gap on the south side
  lmBox(36,1.1,1.1,cx-11,0.55,cz+17,0x8a8578,0.97);
  lmBox(36,1.1,1.1,cx+11,0.55,cz+17,0x8a8578,0.97);
  lmBox(58,1.1,1.1,cx,0.55,cz-16,0x8a8578,0.97);
  lmBox(1.1,1.1,33,cx-29,0.55,cz,0x8a8578,0.97);
  lmBox(1.1,1.1,33,cx+29,0.55,cz,0x8a8578,0.97);
  lmBox(58,0.35,33,cx,0.18,cz+0.5,0xe8eef4,0.9);          // snowy plot
  // bare trees and a pine in the plot
  [[-20,8],[21,6],[-23,-9],[24,-10]].forEach(function(tp,i){
   var tx=cx+tp[0],tz=cz+tp[1];
   lmBox(0.6,6,0.6,tx,3,tz,0x4a3a2c,0.97);
   for(var br=0;br<6;br++){var ba=br*1.047+i;
    var branch=lmBoxMesh(0.2,4.8,0.2,tx+Math.cos(ba)*1.6,7.8,tz+Math.sin(ba)*1.6,0x55443a,0.95);
    branch.rotation.z=Math.cos(ba)*0.65;branch.rotation.x=-Math.sin(ba)*0.65;}});
  var pine=new THREE.Mesh(new THREE.ConeGeometry(3.4,8,9),
   new THREE.MeshLambertMaterial({color:0x2e4a38,transparent:true,opacity:0.97,depthWrite:false}));
  pine.position.set(cx+19,5.5,cz+12);pine.renderOrder=8;scene.add(pine);
  lmBox(0.6,2.4,0.6,cx+19,1.2,cz+12,0x4a3a2c,0.97);
 })();
 // --- Akarenga (former Hokkaido government office, Kita 3 Nishi 6):
 // red brick, 2 storeys, 61m (N-S) x 36m, octagonal dome tower to ~33m.
 // Dome copper is reddish-brown after the 2024-25 renewal.
 (function akarenga(){
  var cx=-328,cz=-546;
  // brickwork with paired arched windows, as in the photos
  var brickTex=canvasTex(1024,384,function(g){
   g.fillStyle='#a83e28';g.fillRect(0,0,1024,384);
   g.strokeStyle='rgba(0,0,0,0.18)';g.lineWidth=2;
   for(var by=0;by<384;by+=18){g.beginPath();g.moveTo(0,by);g.lineTo(1024,by);g.stroke();}
   for(var r=0;r<2;r++)for(var c=0;c<9;c++){
    var x=44+c*108,y=44+r*168;
    g.strokeStyle='rgba(120,40,24,0.9)';g.lineWidth=10;
    g.beginPath();g.arc(x+34,y+34,44,Math.PI,0);g.stroke();
    for(var k=0;k<2;k++){
     g.fillStyle='#e8e2d4';g.fillRect(x+k*38,y,30,104);
     g.fillStyle=((r+c+k)%4===0)?'rgba(255,220,165,0.97)':'rgba(70,96,120,0.92)';
     g.fillRect(x+k*38+4,y+6,22,92);}}
   g.fillStyle='#8a7a68';g.fillRect(0,352,1024,32);});
  texBox(34,15,54,cx,7.5,cz,brickTex,0x2e2a28);
  lmBox(36,1.6,56,cx,15.8,cz,0xd8d2c4,0.95);          // stone cornice
  // mansard roof slabs
  [-1,1].forEach(function(sd){
   var roof=new THREE.Mesh(new THREE.BoxGeometry(18,1.2,55),
    new THREE.MeshLambertMaterial({color:0x5a6068,transparent:true,opacity:0.97,depthWrite:false}));
   var arp=gridP(cx,cz,sd*8.5,0);roof.position.set(arp[0],19.5,arp[1]);roof.rotation.set(0,0.184,-sd*0.55);roof.renderOrder=8;scene.add(roof);});
  lmBox(10,1,55,cx,23.2,cz,0xdfe7ef,0.9);             // snow ridge
  // corner towers
  [[-13,-23],[13,-23],[-13,23],[13,23]].forEach(function(off){
   var ctp=gridP(cx,cz,off[0],off[1]);
   texBox(9,19,9,ctp[0],9.5,ctp[1],brickTex,0x2e2a28);
   var cap=new THREE.Mesh(new THREE.ConeGeometry(3.4,5,4),
    new THREE.MeshLambertMaterial({color:0x33302e,transparent:true,opacity:0.97,depthWrite:false}));
   cap.position.set(ctp[0],21.5,ctp[1]);cap.rotation.y=Math.PI/4+0.184;cap.renderOrder=8;scene.add(cap);});
  // octagonal dome tower, top ~33m
  var drum=new THREE.Mesh(new THREE.CylinderGeometry(6,6.6,7,8),
   new THREE.MeshLambertMaterial({color:0x9a4a38,transparent:true,opacity:0.97,depthWrite:false}));
  drum.position.set(cx,24,cz);drum.renderOrder=8;scene.add(drum);
  var dome=new THREE.Mesh(new THREE.SphereGeometry(6.2,16,10,0,Math.PI*2,0,Math.PI/2),
   new THREE.MeshLambertMaterial({color:0x4e7d6b,transparent:true,opacity:0.97,depthWrite:false}));
  dome.position.set(cx,27.5,cz);dome.renderOrder=8;scene.add(dome);
  lmBox(0.8,3,0.8,cx,34.5,cz,0x4a3a30,0.95);
  // stone arch entrance, east face centre, as in the photos
  var archTex=canvasTex(256,384,function(g){
   g.clearRect(0,0,256,384);
   g.fillStyle='#9a8a76';
   g.beginPath();g.moveTo(18,384);g.lineTo(18,128);
   g.arc(128,128,110,Math.PI,0);g.lineTo(238,384);g.closePath();g.fill();
   g.fillStyle='#241a14';
   g.beginPath();g.moveTo(48,384);g.lineTo(48,140);
   g.arc(128,140,80,Math.PI,0);g.lineTo(208,384);g.closePath();g.fill();
   g.fillStyle='rgba(255,220,165,0.9)';g.fillRect(112,300,32,84);
   g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=5;
   for(var i=0;i<9;i++){var a=Math.PI+i*Math.PI/8;
    g.beginPath();
    g.moveTo(128+82*Math.cos(a),140+82*Math.sin(a));
    g.lineTo(128+108*Math.cos(a),140+108*Math.sin(a));g.stroke();}});
  var arch=new THREE.Mesh(new THREE.PlaneGeometry(11,16.5),
   new THREE.MeshBasicMaterial({map:archTex,transparent:true,depthWrite:false}));
  var acp=gridP(cx,cz,18.4,0);arch.position.set(acp[0],8.2,acp[1]);arch.rotation.y=Math.PI/2+0.184;
  arch.renderOrder=10;scene.add(arch);
  // brick chimneys on the roof, and the flag over the dome
  [[-10,-18],[10,-18],[-10,18],[10,18],[-10,0],[10,0]].forEach(function(off){
   lmBox(3,7,3,cx+off[0],21,cz+off[1],0xa83e28,0.97);
   lmBox(3.6,1,3.6,cx+off[0],24.8,cz+off[1],0xdfe7ef,0.9);});
  lmBox(0.35,9,0.35,cx,40,cz,0x3a3430,0.97);
  var flagTex=canvasTex(256,160,function(g){
   g.fillStyle='#1d2a5a';g.fillRect(0,0,256,160);
   g.fillStyle='#ffffff';
   g.beginPath();
   for(var i=0;i<14;i++){var a=-Math.PI/2+i*Math.PI/7;
    var rad=(i%2)?26:58;
    var fx=128+rad*Math.cos(a),fy=80+rad*Math.sin(a);
    if(i===0)g.moveTo(fx,fy);else g.lineTo(fx,fy);}
   g.closePath();g.fill();
   g.fillStyle='#c0272d';g.beginPath();g.arc(128,80,17,0,Math.PI*2);g.fill();});
  var flp=gridP(cx,cz,3.6,0);
  texPlane(flagTex,7,4.4,flp[0],42.4,flp[1],0.184);
  texPlane(flagTex,7,4.4,flp[0],42.4,flp[1],Math.PI+0.184);
  // white stone bands + arched window rows on east/west faces
  [4.5,10.5].forEach(function(by){lmBox(35.5,0.9,55.5,cx,by,cz,0xe8e2d4,0.95);});
  var winMat=new THREE.MeshBasicMaterial({color:0xf2ead8,transparent:true,opacity:0.95,depthWrite:false});
  var glassMat2=new THREE.MeshBasicMaterial({color:0x33455c,transparent:true,opacity:0.95,depthWrite:false});
  for(var wz=-26;wz<=26;wz+=6.5){[6.8,12.8].forEach(function(wy){
   [1,-1].forEach(function(sd){
    var fr=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4.6),winMat);
    var frp=gridP(cx,cz,sd*17.15,wz);
    fr.position.set(frp[0],wy,frp[1]);fr.rotation.y=(sd>0?Math.PI/2:-Math.PI/2)+0.184;
    fr.renderOrder=9;scene.add(fr);
    var gl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,3.9),glassMat2);
    var glp=gridP(cx,cz,sd*17.25,wz);
    gl.position.set(glp[0],wy,glp[1]);gl.rotation.y=(sd>0?Math.PI/2:-Math.PI/2)+0.184;
    gl.renderOrder=9;scene.add(gl);});});}
  // octagonal dome ribs + gold star finial
  for(var ri=0;ri<8;ri++){var ra=ri*Math.PI/4;
   lmBox(0.7,6.5,0.7,cx+Math.cos(ra)*5.6,30,cz+Math.sin(ra)*5.6,0x3c6656,0.95);}
  var star=new THREE.Mesh(new THREE.SphereGeometry(1.5,10,8),
   new THREE.MeshBasicMaterial({color:0xe8c25a,transparent:true,opacity:0.98,depthWrite:false}));
  star.position.set(cx,36.6,cz);star.renderOrder=10;scene.add(star);
  // clock faces on the dome drum (east face looks down Kita 3 plaza)
  (function(){
   var cv=document.createElement('canvas');cv.width=128;cv.height=128;
   var c=cv.getContext('2d');c.fillStyle='#f4efe2';c.beginPath();c.arc(64,64,60,0,6.29);c.fill();
   c.strokeStyle='#3a3430';c.lineWidth=7;c.stroke();
   c.fillStyle='#3a3430';
   for(var t=0;t<12;t++){var ta=t*Math.PI/6;
    c.fillRect(64+Math.sin(ta)*48-3,64-Math.cos(ta)*48-3,6,6);}
   c.strokeStyle='#2c2622';c.lineWidth=8;c.beginPath();c.moveTo(64,64);c.lineTo(64,30);c.stroke();
   c.lineWidth=6;c.beginPath();c.moveTo(64,64);c.lineTo(88,76);c.stroke();
   var ctex=new THREE.CanvasTexture(cv);
   [[6.35,0,Math.PI/2],[-6.35,0,-Math.PI/2],[0,6.35,0],[0,-6.35,Math.PI]].forEach(function(cf){
    var face=new THREE.Mesh(new THREE.CircleGeometry(3.1,24),
     new THREE.MeshBasicMaterial({map:ctex,transparent:true,depthWrite:false}));
    face.position.set(cx+cf[0],24.6,cz+cf[1]);face.rotation.y=cf[2];
    face.renderOrder=10;scene.add(face);});
  })();
  // Grounds from OSM map data (Hokkaido Government Office Garden,
  // way 474930149; ponds ways 480215409/480215410; footways and mapped
  // trees from the same extract). Official: forecourt garden 2,800m2,
  // about 1,000 trees (Akaezo spruce, ginkgo, elm, poplar), lawn open
  // to visitors. Winter: snow-covered lawn with muted grass showing
  // through, frozen north and south ponds, cleared paths.
  var parkPts=[[-333,-674],[-337,-660],[-342,-651],[-356,-639],[-368,-622],[-370,-607],[-368,-591],[-361,-576],[-304,-542],[-302,-533],[-317,-522],[-313,-501],[-308,-475],[-299,-429],[-189,-449],[-208,-567],[-230,-688],[-333,-674]];
  osmPolygon(parkPts,0xa9bda6,0.5,0.55,3);
  // snow lying unevenly over the lawn: pale irregular drifts
  [[[-300,-580],[-250,-575],[-215,-560],[-220,-530],[-270,-520],[-305,-545]],
   [[-305,-500],[-260,-495],[-225,-470],[-240,-445],[-295,-445],[-310,-475]],
   [[-360,-660],[-320,-670],[-300,-640],[-330,-615],[-362,-630]],
   [[-300,-545],[-265,-540],[-250,-560],[-275,-580],[-300,-570]]].forEach(function(patch){
   osmPolygon(patch,0xe9eff6,0.55,0.75,3);});
  // muted winter grass / planting beds (OSM garden polygons, east side)
  [[[-291,-586],[-255,-576],[-249,-572],[-249,-569],[-291,-562],[-294,-576]],
   [[-248,-560],[-249,-553],[-269,-535],[-278,-529],[-288,-544],[-289,-552]],
   [[-368,-610],[-366,-591],[-346,-594],[-354,-613]],
   [[-344,-615],[-343,-594],[-313,-602],[-325,-618]]].forEach(function(bed){
   osmPolygon(bed,0x6f8f6d,0.55,0.85,3);});
  // frozen ponds, north and south (OSM outlines, simplified)
  osmPolygon([[-320,-655],[-311,-644],[-294,-635],[-283,-627],[-271,-631],[-262,-631],[-258,-620],[-254,-605],[-246,-592],[-233,-586],[-231,-594],[-225,-611],[-232,-620],[-240,-631],[-244,-640],[-261,-645],[-277,-662],[-288,-661],[-299,-659],[-320,-655]],0xbdd3e8,0.92,0.95,4);
  osmPolygon([[-270,-494],[-283,-473],[-271,-459],[-259,-452],[-253,-469],[-238,-458],[-242,-476],[-230,-482],[-217,-488],[-223,-499],[-227,-512],[-219,-526],[-228,-540],[-235,-542],[-250,-528],[-260,-519],[-251,-500],[-270,-494]],0xbdd3e8,0.92,0.95,4);
  // cleared garden paths (OSM footways)
  var pathMat2=new THREE.MeshBasicMaterial({color:0xdfe7ef,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide});
  [[[-330,-655],[-313,-667],[-250,-680],[-238,-676],[-231,-649],[-224,-608],[-220,-585],[-217,-570]],
   [[-320,-657],[-310,-638],[-289,-619],[-268,-627],[-262,-606],[-233,-584],[-220,-585]],
   [[-217,-570],[-215,-556],[-210,-509],[-206,-462],[-278,-442],[-294,-441]],
   [[-215,-556],[-254,-531],[-282,-498],[-276,-448],[-278,-442]],
   [[-303,-546],[-260,-552],[-217,-566]],
   [[-355,-542],[-365,-589],[-311,-599]]].forEach(function(pth){
   var r=ribbon(pth,3.6,1.05,pathMat2);r.renderOrder=4;scene.add(r);});
  // mapped trees (OSM natural=tree in the grounds); species mix per
  // official garden notes: spruce among bare ginkgo / elm / poplar.
  var AKA_TREES=[[-319,-592],[-308,-585],[-288,-585],[-321,-609],[-330,-603],[-288,-572],[-282,-540],[-283,-535],[-295,-522],[-302,-518],[-296,-531],[-297,-503],[-305,-493],[-305,-474],[-296,-435],[-309,-430],[-319,-429],[-331,-425],[-334,-514],[-351,-539],[-351,-556],[-347,-552],[-358,-585],[-365,-605],[-348,-667],[-270,-552],[-266,-575],[-280,-582],[-305,-582],[-306,-570],[-311,-589],[-329,-589],[-338,-589],[-356,-571],[-356,-566],[-352,-550],[-351,-542],[-349,-531],[-348,-525],[-347,-524],[-346,-521],[-299,-498],[-242,-694],[-250,-693],[-264,-691],[-272,-689],[-280,-688],[-304,-683],[-289,-686],[-312,-682],[-323,-680],[-225,-685],[-223,-672],[-210,-667],[-222,-664],[-220,-654],[-206,-652],[-216,-635],[-201,-626],[-200,-619],[-211,-602],[-212,-611],[-213,-617],[-214,-627],[-201,-552],[-199,-540],[-197,-527],[-192,-503],[-190,-490],[-279,-430],[-265,-432],[-251,-435],[-241,-437],[-235,-438],[-222,-440],[-208,-442],[-217,-441]];
  AKA_TREES.forEach(function(tp,i){
   winterTree(scene,tp[0],tp[1],14+(i%6)*2.4,i*5.3+tp[0],i%3===0);});
  // low shrubs with snow, scattered along the beds (not hedge boxes)
  var shrubMat=new THREE.MeshLambertMaterial({color:0x4e6b52,transparent:true,opacity:0.95,depthWrite:false});
  for(var si=0;si<34;si++){
   var sx=-300+((si*67)%105),sz=-585+((si*41)%150);
   if(sx>-310&&sx<-300)continue;
   var sh=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2+(si%3),0),shrubMat);
   sh.scale.y=0.55;sh.position.set(sx,1.2,sz);sh.renderOrder=5;scene.add(sh);
   var shs=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5+(si%3)*0.6,0),_snowCapMat);
   shs.scale.y=0.4;shs.position.set(sx,2.3+(si%3)*0.5,sz);shs.renderOrder=6;scene.add(shs);}
  // broad south garden lawn (snow over grass) and west woodland floor
  osmPolygon([[-312,-522],[-245,-516],[-218,-472],[-232,-442],[-298,-436],[-313,-478]],0x93b294,0.5,0.68,3);
  osmPolygon([[-368,-612],[-352,-560],[-348,-520],[-362,-500],[-370,-560]],0x86a68a,0.5,0.68,3);
  [[[-300,-505],[-255,-500],[-240,-470],[-275,-455],[-305,-475]],
   [[-285,-460],[-245,-455],[-238,-442],[-285,-442]]].forEach(function(patch){
   osmPolygon(patch,0xe9eff6,0.5,0.82,3);});
  // gates: stone pillars at the south, east and west entrances
  [[-278,-442,0],[-206,-462,1],[-355,-542,1]].forEach(function(gt){
   [-5,5].forEach(function(off){
    var px=gt[2]?gt[0]:gt[0]+off, pz=gt[2]?gt[1]+off:gt[1];
    lmBox(2.2,9,2.2,px,4.5,pz,0x9aa0a4,0.97);
    lmBox(3,1,3,px,9.4,pz,0xdfe7ef,0.92);});});
  // lamps along the east forecourt path
  var lampM=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false});
  [[-285,-550],[-255,-556],[-228,-563]].forEach(function(lp2){
   lmBox(0.5,8,0.5,lp2[0],4,lp2[1]-6,0x3a444e,0.95);
   var lp=new THREE.Mesh(new THREE.SphereGeometry(1.3,8,6),lampM);
   lp.position.set(lp2[0],8.6,lp2[1]-6);lp.renderOrder=6;scene.add(lp);});
  // winter-night floodlighting: warm wash on the east facade and
  // lit dormer windows in the roof, as in the night photo
  var wash=new THREE.Mesh(new THREE.PlaneGeometry(52,15),
   new THREE.MeshBasicMaterial({color:0xff9a4a,transparent:true,opacity:0.26,
    blending:THREE.AdditiveBlending,depthWrite:false}));
  wash.position.set(cx+18.7,8,cz);wash.rotation.y=Math.PI/2;wash.renderOrder=9;scene.add(wash);
  [-17,-8.5,8.5,17].forEach(function(dz){
   lmBox(4.5,4.6,5,cx+11,20.6,cz+dz,0x9a4a38,0.97);
   var dw=new THREE.Mesh(new THREE.PlaneGeometry(2.6,3.2),
    new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.95,depthWrite:false}));
   dw.position.set(cx+13.4,20.6,cz+dz);dw.rotation.y=Math.PI/2;dw.renderOrder=10;scene.add(dw);
   var dcap=new THREE.Mesh(new THREE.ConeGeometry(3.0,2.4,4),
    new THREE.MeshLambertMaterial({color:0x33302e,transparent:true,opacity:0.97,depthWrite:false}));
   dcap.position.set(cx+11,24.2,cz+dz);dcap.rotation.y=Math.PI/4;dcap.renderOrder=8;scene.add(dcap);});
  // no sign board on the facade in the photos
 })();
 // --- Hokkaido government office (Kita 3 Nishi 6): 12 storeys,
 // about 53m (unofficial figure), modern slab west of Akarenga.
 (function docho(){
  var cx=-419,cz=-586;
  var tex=facadeTex(90,53,'#a8b0b6','rgba(38,54,72,0.92)',24,12,0.45);
  texBox(32,53,96,cx,26.5,cz,tex,0x4c5864);
  lmBox(34,1.6,98,cx,53.8,cz,0xdfe7ef,0.9);
  lmBox(22,6,30,cx,56.5,cz,0x8a949e,0.95);            // rooftop plant
  signPlane(L3('北海道庁','HOKKAIDO GOV.'),30,8,cx+16.6,46,cz,Math.PI/2+0.184,'#24303c','#ffffff');
  signPlane(L3('北海道庁','HOKKAIDO GOV.'),14,8,cx,46,cz+48.6,Math.PI+0.184,'#24303c','#ffffff');
 })();

 // --- Sapporo White Illumination 2026 (seasonal, date-gated) ---
 // Official (Sapporo City / event site, checked 2026-12-11):
 // Odori Park W3-W5 2026-11-20..12-25; Ekimae-dori (Kita 4 - Minami 4)
 // ..2027-02-11; Minami-1-jo W1-W3, Kita-3-jo Plaza (Akapura) and
 // Sapporo Station south plaza ..2027-03-14; Akarenga gov. building
 // ..2027-02-28; Nakajima Park 2027-01-09..01-28. Lit 16:30-22:00
 // (station plaza to 24:00, Nakajima 10:00-20:00). The map is a night
 // scene, so only the dates gate the display (JST). ?wi=YYYYMMDD
 // overrides the date for checking other days.
 var WI=(function(){
  var q=/[?&]wi=(\d{8})/.exec(location.search||''),today;
  if(q)today=+q[1];
  else{var n=new Date(Date.now()+9*3600000);
   today=n.getUTCFullYear()*10000+(n.getUTCMonth()+1)*100+n.getUTCDate();}
  function on(a,b){return today>=a&&today<=b;}
  return {today:today,
   odori:on(20261120,20261225), ekimae:on(20261120,20270211),
   minami1:on(20261120,20270314), akapla:on(20261120,20270314),
   akarenga:on(20261120,20270228), station:on(20261120,20270314),
   nakajima:on(20270109,20270128)};
 })();
 window.__WI=WI;
 // One Points cloud per venue: vertex colours, additive, no per-bulb
 // meshes, so phones stay light (a few thousand points in total).
 function wiPoints(list,parent,size){
  if(!list.length)return;
  var pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);
  var c=new THREE.Color();
  list.forEach(function(p,i){
   pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];
   c.set(p[3]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;});
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  if(!wiPoints.tex){var cv=document.createElement('canvas');
   cv.width=cv.height=64;var cg=cv.getContext('2d');
   var gr=cg.createRadialGradient(32,32,2,32,32,30);
   gr.addColorStop(0,'rgba(255,255,255,1)');
   gr.addColorStop(0.35,'rgba(255,255,255,0.85)');
   gr.addColorStop(1,'rgba(255,255,255,0)');
   cg.fillStyle=gr;cg.fillRect(0,0,64,64);
   wiPoints.tex=new THREE.CanvasTexture(cv);}
  // bulb size 0.35x (v217): at 4.5 m a bulb the 90 bulbs of one tree
  // merged into a white figure-like blob seen from above (station south
  // plaza, check 2026-12-20); small bulbs, at least 1.6 px so far trees
  // still sparkle instead of vanishing
  var pm=new THREE.PointsMaterial({size:(size||4.5)*0.35,
   map:wiPoints.tex,sizeAttenuation:true,vertexColors:true,transparent:true,
   opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false});
  pm.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>','gl_PointSize=max(gl_PointSize,1.6);\n#include <fog_vertex>');};
  var pts=new THREE.Points(geo,pm);
  pts.renderOrder=11;pts.frustumCulled=false;pts.userData.pointsOk='illumination bulbs on their trees/frames';
  WI_MATS.push(pts.material); // daytime: bare trees, no white glow lumps
  TREE_MESHES.push(pts); // illumination tree glow: hide in cutaway (v154)
  (parent||scene).add(pts);return pts;}
 function wiRnd(seed){var v=Math.sin(seed*127.1)*43758.5453;return v-Math.floor(v);}
 // LEDs wrapped through one tree crown + a spiral up the trunk
 function wiTree(list,x,z,h,colors,seed,n){
  n=n||90;
  for(var i=0;i<n;i++){
   var f=wiRnd(seed+i*3.7),a=i*2.39996+seed;
   var y=2.2+f*(h-2.6),r=(1-f*0.72)*h*0.30*(0.45+wiRnd(seed+i*7.3)*0.75);
   list.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r,colors[i%colors.length]]);}
  // trunk wrapped from the ground up: the lights read as standing on
  // their tree, not floating over the plaza (v221)
  for(var m=0;m<22;m++){var ta=m*0.85+seed;
   list.push([x+Math.cos(ta)*0.6,0.3+m*0.26,z+Math.sin(ta)*0.6,
    colors[m%colors.length]]);}}

 // --- Kita 3-jo Plaza (Akapura): red-brick paved square between
 // Akarenga Terrace (south) and the Nissei Sapporo Building (north),
 // ginkgo rows both sides, benches and planters, Akarenga dome at the
 // west end. Winter form: brick showing through, snow along the edges.
 (function kita3Plaza(){
  var g=new THREE.Group();g.position.set(-185,0,-597);g.rotation.y=0.184;scene.add(g);
  function box(w,h,d,x,y,z,mat,order){
   var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
   m.position.set(x,y,z);m.renderOrder=order||4;g.add(m);return m;}
  // red brick paving texture (running bond, varied reds)
  var cv=document.createElement('canvas');cv.width=256;cv.height=256;
  var c=cv.getContext('2d');c.fillStyle='#7c3626';c.fillRect(0,0,256,256);
  var reds=['#a84a34','#9c4230','#b2533a','#94402e','#aa4e38'];
  for(var row=0;row<16;row++)for(var col=-1;col<7;col++){
   c.fillStyle=reds[(row*7+col+16)%5];
   c.fillRect(col*42+(row%2)*21+1,row*16+1,40,14);}
  var btex=new THREE.CanvasTexture(cv);
  btex.wrapS=btex.wrapT=THREE.RepeatWrapping;btex.repeat.set(20,4);btex.anisotropy=4;
  var slab=new THREE.Mesh(new THREE.BoxGeometry(94,0.9,42),
   new THREE.MeshLambertMaterial({map:btex,transparent:true,opacity:0.98,depthWrite:false}));
  slab.position.set(37,0.45,0);slab.renderOrder=4;g.add(slab);
  var snowMat=new THREE.MeshBasicMaterial({color:0xeef3f8,transparent:true,opacity:0.85,depthWrite:false});
  var greyMat=new THREE.MeshBasicMaterial({color:0xb9bcb8,transparent:true,opacity:0.9,depthWrite:false});
  // snow lying along both edges and in patches; brick stays readable
  box(94,0.35,4.5,37,1.0,-18.5,snowMat);
  box(94,0.35,4.5,37,1.0,18.5,snowMat);
  [[0,-8,30,7],[30,11,26,6],[55,-12,28,6],[75,8,18,7],[18,-3,20,5]].forEach(function(pa){
   var m=box(pa[2],0.22,pa[3],pa[0],0.98,pa[1],snowMat);m.material=snowMat;});
  // pale stone bands crossing the brick, as in the photo
  for(var bx=-2;bx<=80;bx+=20.5)box(1.6,0.25,38,bx,0.98,0,greyMat);
  // ginkgo rows (bare in winter) along both sides
  for(var tx=-4;tx<=80;tx+=16.8){[-15.5,15.5].forEach(function(tz,i){
   winterTree(g,tx+(i?4:0),tz,16+((tx+105)/17.5%3)*2,tx*3+tz,false);});}
  // low brick bench walls with wooden seats and snow on top
  var benchMat=new THREE.MeshLambertMaterial({color:0x8a4030,transparent:true,opacity:0.97,depthWrite:false});
  var seatMat=new THREE.MeshLambertMaterial({color:0x6e4a34,transparent:true,opacity:0.97,depthWrite:false});
  for(var sx=2;sx<=74;sx+=24){[-18.2,18.2].forEach(function(sz){
   box(17,1.1,2.2,sx,1.4,sz,benchMat,5);
   box(17,0.35,2.7,sx,2.1,sz,seatMat,5);
   box(17,0.25,2.2,sx,2.4,sz,snowMat,5);});}
  // black planters in two rows down the middle, snow-capped shrubs
  var plantMat=new THREE.MeshLambertMaterial({color:0x2c2c30,transparent:true,opacity:0.97,depthWrite:false});
  var shrubMat2=new THREE.MeshLambertMaterial({color:0x4e6b52,transparent:true,opacity:0.95,depthWrite:false});
  for(var px=0;px<=72;px+=24){[-9.5,9.5].forEach(function(pz){
   box(7,1.7,3.2,px+8,1.7,pz,plantMat,5);
   var sh=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,0),shrubMat2);
   sh.scale.set(1.7,0.55,0.8);sh.position.set(px+8,2.9,pz);sh.renderOrder=5;g.add(sh);
   box(6.4,0.3,2.6,px+8,3.6,pz,snowMat,5);});}
  // black lamp posts
  var lampMat2=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.95,depthWrite:false});
  var poleMat=new THREE.MeshLambertMaterial({color:0x26262a,transparent:true,opacity:0.97,depthWrite:false});
  for(var lx=-2;lx<=78;lx+=20){[-13,13].forEach(function(lz){
   box(0.55,10,0.55,lx,5,lz,poleMat,5);
   var head=new THREE.Mesh(new THREE.SphereGeometry(1.15,10,8),lampMat2);
   head.position.set(lx,10.6,lz);head.renderOrder=6;g.add(head);});}
  // winter-night illumination: purple LEDs wrapped through the
  // ginkgo branches, warm lamp glow, pale sheen on the snowy brick.
  // White Illumination Akapura venue: only in season (WI.akapla).
  if(WI.akapla)(function(){
   var pts=[];
   for(var tx=-4;tx<=80;tx+=16.8){[-15.5,15.5].forEach(function(tz,i){
    var cx2=tx+(i?4:0);
    for(var n=0;n<110;n++){
     var f=((n*37+tx*3+tz)%100)/100, a=n*2.39996;
     var y=5.5+f*12.5, r=(1-f*0.75)*5.2*(0.55+((n*13)%10)/22);
     pts.push(cx2+Math.cos(a)*r,y,tz+Math.sin(a)*r);}
    for(var m=0;m<16;m++){var ta=m*0.9;
     pts.push(cx2+Math.cos(ta)*0.85,1.2+m*0.42,tz+Math.sin(ta)*0.85);}
   });}
   var geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
   var leds=new THREE.Points(geo,new THREE.PointsMaterial({color:0x7a4dff,size:1.15,
    sizeAttenuation:true,transparent:true,opacity:0.85,
    blending:THREE.AdditiveBlending,depthWrite:false}));
   leds.renderOrder=8;leds.userData.pointsOk='LEDs wrapped on the ginkgo branches';g.add(leds);
   var glowMat=new THREE.MeshBasicMaterial({color:0xffb84a,transparent:true,opacity:0.30,
    blending:THREE.AdditiveBlending,depthWrite:false});
   for(var lx=-2;lx<=78;lx+=20){[-13,13].forEach(function(lz){
    var gl=new THREE.Mesh(new THREE.SphereGeometry(3.4,12,9),glowMat);
    gl.position.set(lx,10.6,lz);gl.renderOrder=7;g.add(gl);});}
   var sheen=new THREE.Mesh(new THREE.PlaneGeometry(90,28),
    new THREE.MeshBasicMaterial({color:0xcbb8e8,transparent:true,opacity:0.16,
     blending:THREE.AdditiveBlending,depthWrite:false}));
   sheen.rotation.x=-Math.PI/2;sheen.position.set(37,1.12,0);sheen.renderOrder=5;g.add(sheen);
  })();
  // Akarenga Terrace cafe front on the south side: warm glass,
  // red awning strip and the orange parasols from the photo
  var glassMat3=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.75,depthWrite:false});
  var front=new THREE.Mesh(new THREE.PlaneGeometry(88,11),glassMat3);
  front.position.set(48,6.5,23.4);front.rotation.y=Math.PI;front.renderOrder=6;g.add(front);
  var awnMat=new THREE.MeshLambertMaterial({color:0x7a2430,transparent:true,opacity:0.97,depthWrite:false});
  box(88,1.6,3.4,48,12.6,22.2,awnMat,5);
  var paraMat=new THREE.MeshLambertMaterial({color:0xe86a1c,transparent:true,opacity:0.97,depthWrite:false});
  for(var ox=14;ox<=82;ox+=13.6){
   box(0.4,4.4,0.4,ox,3.1,19.6,poleMat,5);
   var para=new THREE.Mesh(new THREE.ConeGeometry(3.6,1.7,10),paraMat);
   para.position.set(ox,5.8,19.6);para.renderOrder=6;g.add(para);}
  // Nissei glass front on the north side (teal curtain wall)
  wallSign(BLD({cx:-151,cz:-643,w:96,d:54,h:16}),'S',-19,7.5,58,13,
   canvasTex(1024,208,function(g2){g2.fillStyle='#7fb5ad';g2.fillRect(0,0,1024,208);
    g2.fillStyle='rgba(255,255,255,0.35)';
    for(var m2=0;m2<=16;m2++)g2.fillRect(m2*64-2,0,4,208);
    g2.fillRect(0,100,1024,5);}));
 })();
 // --- White Illumination venues (see WI dates above) ---
 (function whiteIllumination(){
  var WHITE=[0xffffff,0xdceeff,0xa8d4ff,0xfff2cc];
  var COLOR=[0xff5a7a,0xffd76a,0x54c8ff,0x7affa0,0xc89aff,0xff9a5a,0xffffff];
  // Odori Park W3-W5, in the park's own tilted frame (centre z -176,
  // blocks every 129m: W3 x 41, W4 x -88, W5 x -217)
  if(WI.odori){
   var g=new THREE.Group();g.position.set(ODORI_LZ*Math.sin(0.184),0,-164.5+ODORI_LZ*Math.cos(0.184));g.rotation.y=0.184;
   var B3=ODORI_BLK[2][0],B4=ODORI_BLK[3][0],B5=ODORI_BLK[4][0]; // block centres from the map
   scene.add(g);
   var L=[];
   // tree rows of W3-W5 lit white/blue
   [B3,B4,B5].forEach(function(cx,bi){
    for(var tx=-48;tx<=48;tx+=16){[-26,26].forEach(function(tz){
     wiTree(L,cx+tx,tz,15,WHITE,cx+tx+tz,70);});}
    for(var tx2=-40;tx2<=40;tx2+=20){[-13,13].forEach(function(tz){
     wiTree(L,cx+tx2,tz,12,WHITE,cx-tx2+tz,55);});}});
   // W3 "Wonder Streams": light jets rising from the fountain plaza
   for(var k=0;k<28;k++){
    var ang=k/28*Math.PI*2;
    for(var t=0;t<=1.001;t+=0.055){
     var r=3+27*t,y=2.5+30*Math.sin(Math.PI*Math.pow(t,0.85));
     L.push([B3+Math.cos(ang)*r,y,Math.sin(ang)*r*0.82,
      [0xffffff,0x9fdcff,0x54c8ff,0xffc8e8][k%4]]);}}
   for(var ring=0;ring<72;ring++){var ra=ring/72*Math.PI*2;
    L.push([B3+Math.cos(ra)*31,2.2,Math.sin(ra)*25.5,0x9fdcff]);}
   // W4 "Snow Fantasia": tunnel of light arches along the central path
   for(var ax=B4-44;ax<=B4+44;ax+=8){
    for(var s=0;s<=1.001;s+=0.06){
     var th=Math.PI*s;
     L.push([ax,1.5+Math.sin(th)*11.5,Math.cos(th)*11,
      (Math.round(ax/8)%3===0)?0xc89aff:0xffffff]);}}
   // snowflake stars over the tunnel
   [B4-28,B4,B4+28].forEach(function(sx){
    for(var arm=0;arm<6;arm++){var aa=arm*Math.PI/3;
     for(var d=1;d<=4;d++)
      L.push([sx+Math.cos(aa)*d*1.6,16.5+Math.sin(aa)*d*1.6,0,0xdceeff]);}
    L.push([sx,16.5,0,0xffffff]);});
   // W5 "Cosmic Square": transparent dome of stars + light spheres
   for(var i=0;i<420;i++){
    var u=wiRnd(i*3.1),v=wiRnd(i*7.7),phi=u*Math.PI*2;
    var pol=Math.acos(1-v*0.92),rr=17;
    L.push([B5+rr*Math.sin(pol)*Math.cos(phi),1.5+rr*Math.cos(pol),
     rr*Math.sin(pol)*Math.sin(phi)*0.85,
     [0xffffff,0xa8d4ff,0xffd76a,0xc89aff][i%4]]);}
   for(var b=0;b<26;b++){
    var ba=b/26*Math.PI*2;
    wiTree(L,B5+Math.cos(ba)*24,Math.sin(ba)*19,4.5,COLOR,b*9.1,26);}
   wiPoints(L,g,3.2);
   var dome=new THREE.Mesh(new THREE.SphereGeometry(17,24,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshBasicMaterial({color:0xa8d4ff,transparent:true,opacity:0.10,
     blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
   dome.position.set(B5,1.5,0);dome.scale.z=0.85;dome.renderOrder=10;g.add(dome);
   // (the 62 m name board 40 m up over the park was removed 2026-12-20:
   // it floated in the air with nothing holding it)
  }
  // Ekimae-dori: median + sidewalk trees, Kita 4 to Minami 4.
  // North of Odori white/blue; Odori-Susukino colour programme (official).
  if(WI.ekimae){
   // Centre line = midpoint of the two carriageways in the road data
   // (dist/sky/city2.json, primary/trunk pair) at each z. The street
   // follows the city grid (dx/dz = 0.186); hand points that flattened
   // south of Odori made the tree rows cut diagonally across the road
   // (42m west of the centre by z=300). Do not flatten these.
   var pts=[[-101,-750],[-92,-700],[-73,-600],[-45,-450],[-17,-300],
    [2,-200],[21,-100],[40,0],[59,100],[76,200],[95,300],[106,360]];
   var E=[],EKI_CROSS=[[-79.6,-735.6],[-116,-729],[-40.1,-322.7],[18,-215],[-18.4,-208.1],[104.3,249.6],[67.9,256.5],[116.4,314.4],[80,321]];
   for(var i2=1;i2<pts.length;i2++){
    var a=pts[i2-1],b2=pts[i2],len=Math.hypot(b2[0]-a[0],b2[1]-a[1]);
    var nx=(b2[1]-a[1])/len,nz=-(b2[0]-a[0])/len;
    for(var d2=18;d2<len-10;d2+=36){
     var f2=d2/len,x=a[0]+(b2[0]-a[0])*f2,z=a[1]+(b2[1]-a[1])*f2;
     var pal=z<-190?WHITE:COLOR;
     // the sidewalk tree the lights hang on (they floated in the air,
     // v221); none where the spacing lands in a cross street (the 9
     // spots check_world found on the carriageway)
     [[1,11,x+z],[-1,10.5,x-z]].forEach(function(sd){
      var wx=x+sd[0]*nx*18.5,wz=z+sd[0]*nz*18.5;
      if(EKI_CROSS.some(function(q){return Math.hypot(q[0]-wx,q[1]-wz)<3;}))return;
      wiTree(E,wx,wz,sd[1],pal,sd[2],60);winterTree(scene,wx,wz,sd[1],sd[2],false,true);});}
    for(var td=30;td<len-24;td+=36){
     var tf=td/len,tx3=a[0]+(b2[0]-a[0])*tf,tz3=a[1]+(b2[1]-a[1])*tf;
     wiTree(E,tx3,tz3,13,tz3<-190?WHITE:COLOR,tx3*2+tz3,70);}}
   wiPoints(E,scene,4.5);
  }
  // Minami-1-jo W1-W3: 46 ginkgo both sides, about 300m (official).
  // Street centre from the road data: z = 7 - 0.186x at Ekimae-dori.
  if(WI.minami1){
   var M=[];
   for(var mx=340;mx>=-260;mx-=26){
    var mz=7-0.186*mx;
    wiTree(M,mx,mz-13,13,[0xfff2cc,0xffffff,0xffd76a],mx,80);
    wiTree(M,mx-13,mz+13+2.4,13,[0xfff2cc,0xffffff,0xffd76a],mx+5,80);}
   wiPoints(M,scene,4.5);
  }
  // Akarenga government building: garden trees + east roofline.
  // (Akapura's purple ginkgo LEDs are gated by WI.akapla in place.)
  if(WI.akarenga){
   var A=[];
   [[-296,-560],[-282,-540],[-296,-503],[-262,-492],[-270,-552],
    [-240,-470],[-228,-455],[-320,-610],[-345,-580],[-300,-640]
   ].forEach(function(tp,i3){wiTree(A,tp[0],tp[1],15,
    [0xffd76a,0xfff2cc,0xffffff],i3*13.7,80);});
   for(var rz=-572;rz<=-520;rz+=4)
    A.push([-308,19.5,rz,0xffd76a]);
   wiPoints(A,scene,4.5);
  }
  // Sapporo Station south plaza: light trees along the plaza lamps
  if(WI.station){
   var CS=Math.cos(0.184),SN=Math.sin(0.184),S=[];
   function P(lx,lz){return[-90+CS*lx+SN*lz,-1010-SN*lx+CS*lz];}
   for(var lx=-150;lx<=150;lx+=30){
    var p=P(lx,98);wiTree(S,p[0],p[1],10,WHITE,lx*1.3,70);
    var p2=P(lx+15,74);wiTree(S,p2[0],p2[1],8,COLOR,lx*2.1,50);
    // the tree under the lights: without it the bulbs floated in the
    // air over the bare plaza at night (v221 sweep 2026-12-21)
    winterTree(scene,p[0],p[1],10,lx*1.3,false,true);winterTree(scene,p2[0],p2[1],8,lx*2.1,false,true);}
   wiPoints(S,scene,4.5);
  }
  // Nakajima Park "SNOWFISH" balloon over Shobugaike pond (Jan only)
  if(WI.nakajima){
   var N=[];
   for(var i4=0;i4<520;i4++){
    var u2=wiRnd(i4*3.3)*2-1,v2=wiRnd(i4*7.9)*Math.PI*2;
    var rr2=Math.sqrt(Math.max(0,1-u2*u2));
    N.push([196+u2*34,26+rr2*Math.cos(v2)*9,1433+rr2*Math.sin(v2)*11,
     [0xffffff,0x9fdcff,0xc89aff][i4%3]]);}
   for(var t2=0;t2<90;t2++){var ft=t2/90;
    N.push([196-34-ft*20,26+(ft-0.5)*22*Math.sin(ft*Math.PI),
     1433+(wiRnd(t2)-0.5)*6,0x9fdcff]);}
   wiPoints(N,scene,6.0);
  }
 })();

 // --- Munich Christmas Market in Odori W1/W2 + W1/W2 illumination ---
 // Official (sapporo.travel/white-illumination/event/munich, checked
 // 2026-12-11): 2026-11-20..12-25, 11:00-21:00, Odori W1-W2. W1
 // "Lichterbogen": symbol tree (Lichterbaum) ringed by four wooden
 // arches; German wooden huts (Hutte) in rows. W2 "Twinkle Market":
 // food/goods huts around the central Twinkle Lounge. Same date gate
 // as the Odori illumination (WI.odori), so both vanish after 12-25.
 // W1 gold "Wish Birds" wings and the W2 gift object are drawn with
 // the market, smaller, so the blocks read as both venues at once.
 if(WI.odori)(function munichMarket(){
  var g=new THREE.Group();g.position.set(ODORI_LZ*Math.sin(0.184),0,-164.5+ODORI_LZ*Math.cos(0.184));g.rotation.y=0.184;
  scene.add(g);
  // W1: the open west part of the block (the TV Tower stands on the
  // east part), so the Lichterbogen sits at its middle; W2 block centre
  var W1=ODORI_BLK[0][0]-ODORI_BLK[0][1]/2+30+29.4,W2=ODORI_BLK[1][0],L=[];
  function crown(x,y,z,rx,ry,rz,n,seed,colors){
   for(var i=0;i<n;i++){
    var a=wiRnd(seed+i*3)*6.283,f=wiRnd(seed+i*3+1),e=wiRnd(seed+i*3+2);
    var r=Math.sqrt(f);
    L.push([x+Math.cos(a)*r*rx,y+(e-0.5)*2*ry,z+Math.sin(a)*r*rz,
     colors[i%colors.length]]);}}
  function tube(pts,r,color,op){
   var curve=new THREE.CatmullRomCurve3(pts.map(function(p){
    return new THREE.Vector3(p[0],p[1],p[2]);}));
   var m=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,5,false),
    new THREE.MeshBasicMaterial({color:color,transparent:true,
     opacity:op===undefined?0.95:op,blending:THREE.AdditiveBlending,
     depthWrite:false}));
   m.renderOrder=11;g.add(m);return m;}
  function arch(cx,y0,cz,span,h,r,color,ry){
   var pts=[];
   for(var i=0;i<=10;i++){var a=Math.PI*i/10;
    pts.push([cx-Math.cos(a)*span/2,y0+Math.sin(a)*h,cz]);}
   var m=tube(pts,r,color);
   if(ry){m.geometry.translate(-cx,0,-cz);m.rotation.y=ry;
    m.position.set(cx,0,cz);}
   return m;}
  function star(x,y,z,r,color){
   var pts=[];
   for(var i=0;i<8;i++){var a=i*Math.PI/4;
    pts.push(x,y,z,x+Math.cos(a)*r,y+Math.sin(a)*r,z);}
   var geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
   var l=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({
    color:color,transparent:true,opacity:0.98,
    blending:THREE.AdditiveBlending,depthWrite:false}));
   l.renderOrder=12;g.add(l);}
  var GOLD=[0xffc95e,0xffe3ae],WARM=[0xffe3ae,0xffc95e,0xffffff];
  // W1 Wish Birds (gold wings + garland gate at the east end) left out:
  // the east end of the W1 block is the TV Tower's ground
  // wooden huts (Hutte): brown walls, steep roof with snow, warm
  // serving window and a red awning, facing the central path
  var hutWall=new THREE.MeshLambertMaterial({color:0x7a5233,
   transparent:true,opacity:0.98,depthWrite:false});
  var hutRoof=new THREE.MeshLambertMaterial({color:0x5a3a26,
   transparent:true,opacity:0.98,depthWrite:false});
  var hutWin=new THREE.MeshBasicMaterial({color:0xffd9a0,
   transparent:true,opacity:0.97,depthWrite:false});
  var snowTop=new THREE.MeshBasicMaterial({color:0xeef3f8,
   transparent:true,opacity:0.92,depthWrite:false});
  var awnMat=new THREE.MeshLambertMaterial({color:0x8e2f38,
   transparent:true,opacity:0.98,depthWrite:false});
  function hut(x,z,ry){
   var h=new THREE.Group();h.position.set(x,2.1,z);h.rotation.y=ry;
   var body=new THREE.Mesh(new THREE.BoxGeometry(7.5,4.6,5.5),hutWall);
   body.position.y=2.3;body.renderOrder=8;h.add(body);
   var roof=new THREE.Mesh(new THREE.ConeGeometry(5.6,2.8,4),hutRoof);
   roof.position.y=6.0;roof.rotation.y=Math.PI/4;
   roof.scale.set(1.18,1,0.88);roof.renderOrder=8;h.add(roof);
   var cap=new THREE.Mesh(new THREE.ConeGeometry(5.0,2.2,4),snowTop);
   cap.position.y=6.55;cap.rotation.y=Math.PI/4;
   cap.scale.set(1.18,1,0.88);cap.renderOrder=9;h.add(cap);
   var win=new THREE.Mesh(new THREE.PlaneGeometry(6.4,2.6),hutWin);
   win.position.set(0,2.6,2.78);win.renderOrder=9;h.add(win);
   var awn=new THREE.Mesh(new THREE.BoxGeometry(6.4,0.35,2.2),awnMat);
   awn.position.set(0,4.35,3.4);awn.rotation.x=0.35;
   awn.renderOrder=8;h.add(awn);
   g.add(h);}
  // W2 Twinkle Market: hut rows both sides, Twinkle Lounge centre,
  // gift object at the west end of the block
  for(var hx=-44;hx<=44;hx+=11){
   if(Math.abs(hx)>9){hut(W2+hx,-19,0);hut(W2+hx,19,Math.PI);}}
  var lounge=new THREE.Mesh(
   new THREE.SphereGeometry(8.5,16,8,0,Math.PI*2,0,Math.PI/2),
   new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,
    opacity:0.26,blending:THREE.AdditiveBlending,depthWrite:false,
    side:THREE.DoubleSide}));
  lounge.position.set(W2,6.4,0);lounge.renderOrder=10;g.add(lounge);
  crown(W2,5.5,0,7.5,3.5,7.5,180,55,WARM);
  var gift=new THREE.Mesh(new THREE.BoxGeometry(11,8.5,11),
   new THREE.MeshBasicMaterial({color:0xdfe9f5,transparent:true,
    opacity:0.34,blending:THREE.AdditiveBlending,depthWrite:false}));
  gift.position.set(W2-50,6.4,0);gift.renderOrder=10;g.add(gift);
  [[11.4,8.9,1.3],[1.3,8.9,11.4]].forEach(function(s){
   var rib=new THREE.Mesh(new THREE.BoxGeometry(s[0],s[1],s[2]),
    new THREE.MeshBasicMaterial({color:0xe63a5e,transparent:true,
     opacity:0.72,depthWrite:false}));
   rib.position.set(W2-50,6.4,0);rib.renderOrder=11;g.add(rib);});
  [-1,1].forEach(function(sd){
   var bow=new THREE.Mesh(new THREE.TorusGeometry(2.7,0.7,6,18),
    new THREE.MeshBasicMaterial({color:0xe63a5e,transparent:true,
     opacity:0.95,depthWrite:false}));
   bow.position.set(W2-50+sd*2.9,12.4,0);bow.rotation.y=sd*0.7;
   bow.renderOrder=11;g.add(bow);});
  crown(W2-50,7,0,7.5,4.5,7.5,150,77,[0xffffff,0xff9ad5]);
  // W1 Lichterbogen: symbol tree + four wooden arches + hutte rows
  var tree=new THREE.Mesh(new THREE.ConeGeometry(6.5,19,12),
   new THREE.MeshLambertMaterial({color:0x2e5238,transparent:true,
    opacity:0.98,depthWrite:false}));
  tree.position.set(W1-30,11.6,0);tree.renderOrder=8;g.add(tree);
  crown(W1-30,11,0,5.8,8.8,5.8,520,401,[0xffc95e,0xffe3ae,0xff9a5a]);
  star(W1-30,22.6,0,3.0,0xffc95e);
  for(var ai=0;ai<4;ai++){
   var aa=ai*Math.PI/2+0.4;
   arch(W1-30+Math.cos(aa)*13,2.2,Math.sin(aa)*13,
    11,9.5,0.55,0xa8763e,aa+Math.PI/2);}
  for(var hx2=-52;hx2<=8;hx2+=11){
   if(Math.abs(hx2+30)>12&&odoriFree(W1+hx2,-19,4)&&odoriFree(W1+hx2,19,4)){hut(W1+hx2,-19,0);hut(W1+hx2,19,Math.PI);}}
  // string lights over both market blocks + lit tree rows
  [W1,W2].forEach(function(cx){
   for(var sx=-52;sx<=52;sx+=3){if(!odoriFree(cx+sx,0,2))continue;
    L.push([cx+sx,8.6-Math.abs(Math.sin(sx*0.24))*1.1,-13,0xffe3ae]);
    L.push([cx+sx,8.6-Math.abs(Math.cos(sx*0.24))*1.1,13,0xffe3ae]);}
   for(var tx=-48;tx<=48;tx+=16){[-26,26].forEach(function(tz){
    if(odoriFree(cx+tx,tz,4))wiTree(L,cx+tx,tz,15,WARM,cx+tx+tz,60);});}});
  wiPoints(L,g,2.8);
 })();

 // --- Koban (police boxes) in range. Addresses: Hokkaido Police (Chuo
 // Police Station) official list; positions from OSM. Red lamp + sign.
 (function koban(){
  var KOBAN=[
   [167.1,391.9,'薄野交番','SUSUKINO KOBAN',7.2,8.3],
   [346,-255,'大通交番','ODORI KOBAN'],
   [-173,-863,'札幌駅前交番','SAPPORO EKIMAE KOBAN'],
   [-307,343,'南三条交番','MINAMI-SANJO KOBAN']];
  KOBAN.forEach(function(k){
   // 0.6 m wider than the data outline: drawn flush, its walls and signs
   // shared a plane with the PLATEAU body there and showed ragged
   // patches (owner 2026-12-19 「これが交番か？」)
   var x=k[0],z=k[1],kw=(k[4]||16)+0.6,kd=(k[5]||12)+0.6;
   var tex=facadeTex(kw,8,'#e8ecf0','rgba(40,58,84,0.95)',4,2,0.55);
   // Drawn with normal depth testing: with depthTest off the koban
   // showed through the TV tower (and every other building) from far
   // away. The data building under each koban is hidden by
   // handDropPlateau instead.
   texBox(kw,8.5,kd,x,4.25,z,tex,0x2c3a4a);
   lmBoxMesh(kw+0.5,1.1,kd+0.5,x,9.1,z,0x2c3a4a,0.97); // roof
   lmBox(kw+0.5,0.7,kd+0.5,x,9.9,z,0xdfe7ef,0.9);           // snow
   // glass front + entrance light (south face)
   var glass=new THREE.Mesh(new THREE.PlaneGeometry(kw-4,5.5),
    new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.85,depthWrite:false}));
   var kS=gridP(x,z,0,kd/2+0.15),kN=gridP(x,z,0,-kd/2-0.15),kT=gridP(x,z,0,4);
   glass.position.set(kS[0],3.2,kS[1]);glass.rotation.y=0.184;glass.renderOrder=9;scene.add(glass);
   // sign band: 交番 / POLICE, both faces
   signPlane(L3('交番','POLICE'),kw-1,3.4,kS[0],7.6,kS[1],0.184,'#123a6e','#ffffff');
   signPlane(L3('交番','POLICE'),kw-1,3.4,kN[0],7.6,kN[1],Math.PI+0.184,'#123a6e','#ffffff');
   signPlane(L3(k[2],k[3]),kw,3.2,kT[0],11.6,kT[1],0.184,'#ffffff','#123a6e');
   // red lamp on a pole at the corner, with glow
   var kw0=kw-0.6,kd0=kd-0.6; // lamp stays where it was (data outline)
   var lampX=x+(kw0<10?kw0/2-1:kw0/2+1.5),lampZ=z+(kw0<10?kd0/2-1:kd0/2+1);
   lmBox(0.5,11,0.5,lampX,5.5,lampZ,0x3a444e,0.95);
   var lamp=new THREE.Mesh(new THREE.SphereGeometry(kw<10?1.0:1.7,14,10),
    new THREE.MeshBasicMaterial({color:0xff2a22,transparent:true,opacity:0.98,depthWrite:false}));
   lamp.position.set(lampX,11.6,lampZ);lamp.renderOrder=10;scene.add(lamp);
   var glow=new THREE.Mesh(new THREE.SphereGeometry(kw<10?1.8:3.6,14,10),
    new THREE.MeshBasicMaterial({color:0xff5040,transparent:true,opacity:0.28,
     blending:THREE.AdditiveBlending,depthWrite:false}));
   glow.position.copy(lamp.position);glow.renderOrder=10;scene.add(glow);});
 })();
 // --- Odori Park fountain (Nishi 3-chome): circular pond 24.2m across,
 // frozen in winter, central nozzle; lawn and tree rows around it.
 (function fountain(){
  var fx=41,fz=-172; // W3 centre on the park axis (road data)
  var rim=new THREE.Mesh(new THREE.CylinderGeometry(13.2,13.6,1.6,36),
   new THREE.MeshLambertMaterial({color:0x9aa4ac,transparent:true,opacity:0.95,depthWrite:false}));
  rim.position.set(fx,0.8,fz);rim.renderOrder=7;scene.add(rim);
  var ice=new THREE.Mesh(new THREE.CircleGeometry(12.1,36),
   new THREE.MeshBasicMaterial({color:0xcfe0ee,transparent:true,opacity:0.95,depthWrite:false}));
  ice.rotation.x=-Math.PI/2;ice.position.set(fx,1.65,fz);ice.renderOrder=8;scene.add(ice);
  var basin=new THREE.Mesh(new THREE.CylinderGeometry(3.4,4.2,1.8,20),
   new THREE.MeshLambertMaterial({color:0x8a949e,transparent:true,opacity:0.95,depthWrite:false}));
  basin.position.set(fx,2.4,fz);basin.renderOrder=8;scene.add(basin);
  lmBox(1.2,4.5,1.2,fx,5,fz,0x6e7884,0.95);
  var cap=new THREE.Mesh(new THREE.ConeGeometry(2.6,2.2,16),
   new THREE.MeshLambertMaterial({color:0x8a949e,transparent:true,opacity:0.95,depthWrite:false}));
  cap.position.set(fx,8.2,fz);cap.renderOrder=8;scene.add(cap);
  lmBox(5,0.8,5,fx,9.6,fz,0xdfe7ef,0.9);
 })();
 // --- Nakajima Park (south end of the map): lawn, Shobugaike pond,
 // Toyohirakan, Kitara concert hall, observatory. Positions real;
 // shapes simplified. The underground stays the subject.
 (function nakajimaPark(){
  // Real boundary from OSM (way 64747102), simplified. Official area
  // 236,295 m2 (Sapporo City): about 410m wide, 1,080m north-south.
  var parkPts=[[324,2060],[346,1969],[354,1922],[356,1880],[360,1715],
   [365,1580],[372,1537],[370,1493],[343,1390],[346,1349],[303,1325],
   [281,1300],[271,1195],[256,1131],[167,1150],[182,1189],[178,1234],
   [153,1295],[99,1307],[57,1322],[-31,1470],[-33,1500],[-40,1557],
   [-30,1593],[-18,1628],[9,1705],[37,1726],[65,1748],[89,1772],
   [126,1796],[130,1880],[137,1919],[110,1945],[21,1953],[30,2043],
   [111,2045],[142,2033],[154,2064],[165,2095],[176,2121],[174,2175],
   [191,2211],[243,2187],[280,2168],[303,2132],[314,2090]];
  window.__parkPts=parkPts;
  var pShape=new THREE.Shape();
  parkPts.forEach(function(pt,i){
   if(i===0)pShape.moveTo(pt[0],-pt[1]);else pShape.lineTo(pt[0],-pt[1]);});
  pShape.closePath();
  var lawn=new THREE.Mesh(new THREE.ShapeGeometry(pShape),
   new THREE.MeshLambertMaterial({color:0x7fa88c,transparent:true,opacity:0.82,depthWrite:false}));
  lawn.rotation.x=-Math.PI/2;lawn.position.y=0.7;lawn.renderOrder=3;scene.add(lawn);
  var parkEdge=new THREE.Line(new THREE.BufferGeometry().setFromPoints(
   parkPts.concat([parkPts[0]]).map(function(pt){
    return new THREE.Vector3(pt[0],1.1,pt[1]);})),
   new THREE.LineBasicMaterial({color:0xdce8dc,transparent:true,opacity:0.8,depthWrite:false}));
  parkEdge.renderOrder=4;scene.add(parkEdge);
  // Shobugaike pond (north part of the park), frozen
  var pond=new THREE.Mesh(new THREE.CircleGeometry(1,36),
   new THREE.MeshBasicMaterial({color:0xbcd2e6,transparent:true,opacity:0.95,depthWrite:false}));
  pond.rotation.x=-Math.PI/2;pond.scale.set(82,56,1);
  pond.position.set(196,1.1,1433);pond.renderOrder=4;scene.add(pond);
  var pondRim=new THREE.Mesh(new THREE.RingGeometry(0.96,1.0,36),
   new THREE.MeshBasicMaterial({color:0xe8eff6,transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide}));
  pondRim.rotation.x=-Math.PI/2;pondRim.scale.set(86,60,1);
  pondRim.position.set(196,1.2,1433);pondRim.renderOrder=4;scene.add(pondRim);
  // paths
  [[257,1172,120,1330],[120,1330,46,1411],[120,1330,24,1628],[46,1411,36,1520]].forEach(function(pth){
   var dx=pth[2]-pth[0],dz=pth[3]-pth[1],ln=Math.hypot(dx,dz);
   var path=new THREE.Mesh(new THREE.PlaneGeometry(9,ln),
    new THREE.MeshBasicMaterial({color:0xe6edf4,transparent:true,opacity:0.8,depthWrite:false}));
   path.rotation.x=-Math.PI/2;path.rotation.z=Math.atan2(dx,dz);
   path.position.set((pth[0]+pth[2])/2,1.0,(pth[1]+pth[3])/2);
   path.renderOrder=4;scene.add(path);});
  // trees (deterministic scatter, kept off the pond)
  var treeMat=new THREE.MeshLambertMaterial({color:0xdfe9e2,transparent:true,opacity:0.85,depthWrite:false});
  var trunkMat=new THREE.MeshLambertMaterial({color:0x6b5a48,transparent:true,opacity:0.9,depthWrite:false});
  function inPark(x,z){var inside=false;
   for(var i=0,j=parkPts.length-1;i<parkPts.length;j=i++){
    var xi=parkPts[i][0],zi=parkPts[i][1],xj=parkPts[j][0],zj=parkPts[j][1];
    if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))inside=!inside;}
   return inside;}
  for(var ti=0;ti<260;ti++){
   var tx=-30+((ti*167)%390),tz=1150+((ti*389)%1040);
   if(!inPark(tx,tz))continue;
   var pd=Math.hypot((tx-196)/115,(tz-1433)/80);
   if(pd<1.15)continue;
   winterTree(scene,tx,tz,13+(ti%5)*2.2,ti*3.7,ti%3===0);}
  // Toyohirakan (1880) at (46,1411), from front photos: cream-white
  // clapboard, pale ultramarine trim and roof, symmetrical tall windows
  // with blue frames, semicircular entrance portico with the balcony
  // above it, dark plaque and red star at the centre. Building area
  // 528.8 m2 (Agency for Cultural Affairs), so about 34 x 18 m, not
  // the old 40 x 24 m box with a 28 m sign.
  function toyTex(bays,door){
   return canvasTex(1024,384,function(g){
    g.fillStyle='#f2efe4';g.fillRect(0,0,1024,384);
    g.strokeStyle='rgba(150,160,170,0.35)';g.lineWidth=2;
    for(var y=18;y<384;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}
    g.fillStyle='#7fa8c8';g.fillRect(0,0,1024,20);g.fillRect(0,356,1024,28);
    for(var r=0;r<2;r++)for(var c=0;c<bays;c++){
     var x=42+c*(940/(bays-1)),yy=r?58:212;
     if(door&&r===1&&c===Math.floor(bays/2))continue;
     g.fillStyle='#5b8ab5';g.fillRect(x-27,yy-8,54,112);
     g.fillStyle=(c+r)%3?'rgba(255,214,150,0.95)':'rgba(70,100,135,0.95)';
     g.fillRect(x-19,yy,38,96);
     g.strokeStyle='#eef3f6';g.lineWidth=4;
     g.beginPath();g.moveTo(x,yy);g.lineTo(x,yy+96);g.moveTo(x-19,yy+48);g.lineTo(x+19,yy+48);g.stroke();}
    if(door){g.fillStyle='#31517e';g.fillRect(462,196,100,160);
     g.fillStyle='rgba(255,220,165,0.95)';g.fillRect(478,214,68,74);}});}
  faceBox(34,10.5,18,46,5.85,1411,toyTex(5,false),toyTex(5,false),
   toyTex(9,true),toyTex(9,false),0x7fa8c8);
  lmBox(35,1.2,19,46,0.6,1411,0x8a8d90,0.97);          // stone base
  lmBox(35.6,0.8,19.6,46,11.4,1411,0x7fa8c8,0.97);     // pale-blue cornice
  // pale-blue hip roof: two slabs to an east-west ridge + end hips
  [-1,1].forEach(function(sd){
   var slab=lmBoxMesh(34,0.7,10.5,46,13.6,1411+sd*4.4,0x87aec9,0.97);
   slab.rotation.x=sd*0.46;
   var hip=new THREE.Mesh(new THREE.ConeGeometry(7.5,4.6,4),
    new THREE.MeshLambertMaterial({color:0x87aec9,transparent:true,opacity:0.97,depthWrite:true}));
   hip.scale.set(1,1,1.35);hip.position.set(46+sd*15.5,13.4,1411);
   hip.rotation.y=Math.PI/4;hip.renderOrder=8;scene.add(hip);});
  lmBox(30,0.7,1.6,46,16.0,1411,0xdfe9f2,0.95);        // snow on the ridge
  lmBox(2.4,5,2.4,34,15.5,1406,0x9a6a58,0.97);         // brick chimneys
  lmBox(2.4,5,2.4,58,15.5,1416,0x9a6a58,0.97);
  // semicircular portico + balcony on the south front
  var balc=new THREE.Mesh(new THREE.CylinderGeometry(7.2,7.2,0.8,24,1,false,0,Math.PI),
   new THREE.MeshLambertMaterial({color:0xf2efe4,transparent:true,opacity:0.97,depthWrite:true}));
  balc.rotation.y=Math.PI/2;balc.position.set(46,6.1,1420);balc.renderOrder=8;scene.add(balc);
  var rail=new THREE.Mesh(new THREE.TorusGeometry(7.0,0.28,8,28,Math.PI),
   new THREE.MeshBasicMaterial({color:0x5b8ab5,transparent:true,opacity:0.97,depthWrite:false}));
  rail.rotation.x=Math.PI/2;rail.rotation.z=Math.PI;rail.position.set(46,7.6,1420);
  rail.renderOrder=9;scene.add(rail);
  for(var ci=0;ci<4;ci++){var ca=Math.PI*(0.18+ci*0.21);
   lmBox(0.9,6,0.9,46+Math.cos(ca)*6.6,3,1420+Math.sin(ca)*6.6,0xf6f3ea,0.97);}
  for(var bi=0;bi<=10;bi++){var ba=Math.PI*bi/10;
   lmBox(0.28,1.3,0.28,46+Math.cos(ba)*7.0,6.9,1420+Math.sin(ba)*7.0,0x5b8ab5,0.95);}
  var hhS=gridP(46,1411,0,9.15);signPlane(L3('豊平館','HOHEIKAN'),9,2.4,hhS[0],9.3,hhS[1],0.184,'#24365e','#e8c87a');
  lmBox(0.4,2.0,0.4,46,13.8,1419.2,0xc0272d,0.97);     // red star at the peak
  lmBox(2.0,0.4,0.4,46,13.8,1419.2,0xc0272d,0.97);
  lmBox(24,0.5,12,46,0.25,1432,0xd8d2c2,0.9);          // stone plaza
  // Kitara concert hall at (24,1628): low wide hall, sloped roof
  var kitTex=facadeTex(90,20,'#a89c8c','rgba(44,58,72,0.92)',22,3,0.4);
  texBox(95,20,70,24,10,1628,kitTex,0x5a5248);
  var kitRoof=new THREE.Mesh(new THREE.BoxGeometry(94,2,69),
   new THREE.MeshLambertMaterial({color:0x6e6252,transparent:true,opacity:0.95,depthWrite:false}));
  kitRoof.position.set(24,23,1628);kitRoof.rotation.set(0.10,0.184,0);kitRoof.renderOrder=8;scene.add(kitRoof);
  lmBox(94,1,69,24,24.6,1628,0xdfe7ef,0.85);
  var ktN=gridP(24,1628,0,-35.5);signPlane('Kitara',36,8,ktN[0],15,ktN[1],Math.PI+0.184,'#3c3430','#ffffff');
  // Sapporo observatory at (36,1520): 5m dome on Okadayama hill
  lmBox(14,8,14,36,4,1520,0xb8c0c8,0.95);
  var dome=new THREE.Mesh(new THREE.SphereGeometry(4.5,18,10,0,Math.PI*2,0,Math.PI/2),
   new THREE.MeshLambertMaterial({color:0xe8edf2,transparent:true,opacity:0.97,depthWrite:false}));
  dome.position.set(36,8,1520);dome.renderOrder=8;scene.add(dome);
  signPlane(L3('札幌市天文台','OBSERVATORY'),30,6,36,6,1512.6,Math.PI,'#2e3c4a','#ffffff');
 })();
 // --- Nakajima Park detail pass: irregular frozen Shobugaike with its
 // wisteria-trellis bridge and boat house, Kamokamo River on the east
 // side, perimeter path, ginkgo avenue, snow lanterns and mounds, and
 // closer modelling of Toyohirakan / Kitara / the observatory.
 // Positions follow the official park map; shapes are schematic.
 (function nakajimaDetail(){
  // irregular pond outline over the ellipse base
  var pondPts=[[122,1404],[155,1376],[210,1372],[258,1398],[276,1436],
   [258,1476],[210,1494],[156,1488],[124,1456]];
  var shape=new THREE.Shape();
  pondPts.forEach(function(pt,i){
   if(i===0)shape.moveTo(pt[0],-pt[1]);else shape.lineTo(pt[0],-pt[1]);});
  shape.closePath();
  var ice=new THREE.Mesh(new THREE.ShapeGeometry(shape),
   new THREE.MeshBasicMaterial({color:0xc4d8ec,transparent:true,opacity:0.96,depthWrite:false}));
  ice.rotation.x=-Math.PI/2;ice.position.y=1.35;ice.renderOrder=4;scene.add(ice);
  // snow rim following the outline
  var rimPts=pondPts.concat([pondPts[0]]).map(function(pt){
   return new THREE.Vector3(pt[0],1.7,pt[1]);});
  var rim=new THREE.Line(new THREE.BufferGeometry().setFromPoints(rimPts),
   new THREE.LineBasicMaterial({color:0xf2f6fa,transparent:true,opacity:0.95,depthWrite:false}));
  rim.renderOrder=5;scene.add(rim);
  // frozen cracks / skate traces
  var crackMat=new THREE.LineBasicMaterial({color:0xe8f1f8,transparent:true,opacity:0.7,depthWrite:false});
  [[130,1400,250,1460],[160,1490,270,1405],[110,1440,290,1445]].forEach(function(c){
   var cl=new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(c[0],1.55,c[1]),new THREE.Vector3(c[2],1.55,c[3])]),crackMat);
   cl.renderOrder=5;scene.add(cl);});
  // wisteria-trellis bridge across the south shore path
  var deck=lmBoxMesh(46,1.6,9,196,3.2,1518,0x8a6f52,0.96);
  [-4,4].forEach(function(off){lmBox(46,1.1,0.7,196,5.4,1518+off,0x6e5840,0.95);});
  for(var bx=-20;bx<=20;bx+=10){
   lmBox(1.1,7,1.1,196+bx,6.5,1513.5,0x7a6248,0.95);
   lmBox(1.1,7,1.1,196+bx,6.5,1522.5,0x7a6248,0.95);
   lmBox(1.1,1,10,196+bx,10.2,1518,0x7a6248,0.95);}
  lmBox(46,0.8,1.2,196,10.8,1513.5,0xdfe7ef,0.9);
  lmBox(46,0.8,1.2,196,10.8,1522.5,0xdfe7ef,0.9);
  // boat house on the west shore
  var bhTex=facadeTex(26,8,'#cbb99a','rgba(52,64,80,0.92)',6,1,0.3);
  texBox(26,8,16,72,4,1436,bhTex,0x5a4a38);
  lmBox(26,1.2,16,72,8.6,1436,0xdfe7ef,0.92);
  var bhS=gridP(72,1436,0,8.5);signPlane(L3('ボートハウス','BOAT HOUSE'),24,4.5,bhS[0],6,bhS[1],0.184,'#4a3c2c','#ffffff');
  // Kamokamo River along the east side, frozen, with two small bridges
  var river=new THREE.Mesh(new THREE.PlaneGeometry(30,640),
   new THREE.MeshBasicMaterial({color:0xaecbe4,transparent:true,opacity:0.9,depthWrite:false}));
  river.rotation.x=-Math.PI/2;river.position.set(338,1.0,1460);
  river.renderOrder=4;scene.add(river);
  [1280,1560].forEach(function(bz){
   lmBox(44,1.6,10,338,3,bz,0x9a8668,0.96);
   lmBox(44,1,0.7,338,5,bz-4.6,0x7a6a50,0.95);
   lmBox(44,1,0.7,338,5,bz+4.6,0x7a6a50,0.95);});
  // perimeter path (jogging loop) as a pale snow-cleared ring
  var loopPts=(window.__parkPts||[]).map(function(pt){
   return new THREE.Vector3(165+(pt[0]-165)*0.94,1.05,1670+(pt[1]-1670)*0.97);});
  if(loopPts.length){loopPts.push(loopPts[0].clone());
   var loop=new THREE.Line(new THREE.BufferGeometry().setFromPoints(loopPts),
    new THREE.LineBasicMaterial({color:0xeef3f8,transparent:true,opacity:0.55,depthWrite:false}));
   loop.renderOrder=4;scene.add(loop);}
  // ginkgo avenue: cleared path with two tree rows, lamps, snow lanterns
  var ave=new THREE.Mesh(new THREE.PlaneGeometry(16,470),
   new THREE.MeshBasicMaterial({color:0xe9eff5,transparent:true,opacity:0.85,depthWrite:false}));
  ave.rotation.x=-Math.PI/2;ave.position.set(110,1.1,1415);
  ave.renderOrder=4;scene.add(ave);
  var trunkMat2=new THREE.MeshLambertMaterial({color:0x6b5a48,transparent:true,opacity:0.92,depthWrite:false});
  var crownMat2=new THREE.MeshLambertMaterial({color:0xe4eee6,transparent:true,opacity:0.88,depthWrite:false});
  var lampMat=new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.9,depthWrite:false});
  for(var az=1200;az<=1630;az+=54){
   [92,128].forEach(function(ax){
    winterTree(scene,ax,az,19+((az/54)%3)*2,ax+az,false);});
   var lamp=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,6),lampMat);
   lamp.position.set(110,9,az+27);lamp.renderOrder=6;scene.add(lamp);
   lmBox(0.6,9,0.6,110,4.5,az+27,0x5a646e,0.9);
   // snow lantern (yukiakari) beside the path
   var lan=lmBoxMesh(2.6,3.2,2.6,120,1.6,az+12,0xf4f8fc,0.95);
   var glow=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,1.4),lampMat);
   glow.position.set(120,1.8,az+12);glow.renderOrder=6;scene.add(glow);}
  // snow mounds scattered on the lawn
  var moundMat=new THREE.MeshLambertMaterial({color:0xeef4fa,transparent:true,opacity:0.92,depthWrite:false});
  for(var mi=0;mi<46;mi++){
   var mang=mi*2.39996,mrad=60+((mi*97)%350);
   var mx=80+Math.cos(mang)*mrad*0.6,mz=1450+Math.sin(mang)*mrad;
   if(Math.hypot((mx-196)/125,(mz-1433)/92)<1.12)continue;
   if(Math.abs(mx-110)<16)continue;
   var mound=new THREE.Mesh(new THREE.SphereGeometry(6+((mi*13)%9),10,6),moundMat);
   mound.scale.y=0.32;mound.position.set(mx,0.6,mz);
   mound.renderOrder=4;scene.add(mound);}
  // Toyohirakan portico/roof are drawn with the building above.
  // Kitara foyer: glass band, entrance canopy, steps
  var foyer=new THREE.Mesh(new THREE.BoxGeometry(70,9,8),
   new THREE.MeshBasicMaterial({color:0x9fc4de,transparent:true,opacity:0.55,depthWrite:false}));
  foyer.position.set(24,4.5,1589);foyer.renderOrder=8;scene.add(foyer);
  lmBox(76,1.4,14,24,10,1587,0xdfe7ef,0.92);
  lmBox(60,1,10,24,0.5,1580,0xc8d2da,0.95);
  // observatory hill (Okadayama) and dome slit
  var hill=new THREE.Mesh(new THREE.SphereGeometry(52,20,10),moundMat);
  hill.scale.y=0.20;hill.position.set(36,0.4,1520);
  hill.renderOrder=4;scene.add(hill);
  lmBox(2.2,5,6,36,10.5,1517,0x39424e,0.95);
 })();
 // (streetcar: built from the road data once it loads -- buildTram)

})();
// OSM trees (natural=tree, fetched 2026-12-12): 3,142 in the drawn
// area; thinned to one per 25 m cell and kept off carriageways
// (tools/ground_data.js carriage check), leaving 941. Winter shape
// as the other trees; needle-leaved in OSM become spruce.
var OSM_TREES=[[238,737,0],[273,713,0],[283,708,0],[-997,-560,0],[-1005,-559,0],[-697,-1223,0],[-704,-1240,0],[-341,761,0],[-153,-1220,0],[-89,-1246,0],[-74,-1241,0],[-69,-1211,0],[-145,-1160,0],[-249,-1241,0],[-255,-1240,0],[-280,-1236,0],[-301,-1232,0],[-176,-1224,0],[-319,-591,0],[-288,-584,0],[-321,-608,0],[-330,-602,0],[-288,-571,0],[-282,-539,0],[-295,-521,0],[-302,-517,0],[-305,-492,0],[-305,-474,0],[-296,-434,0],[-309,-429,0],[-331,-425,0],[-334,-513,0],[-351,-538,0],[-351,-556,0],[-347,-551,0],[-358,-584,0],[-365,-604,0],[-348,-666,0],[-270,-551,0],[-306,-569,0],[-329,-588,0],[-349,-530,0],[-299,-497,0],[-101,-598,0],[-128,-593,0],[-153,-589,0],[-178,-584,0],[-97,-582,0],[-149,-573,0],[-154,-572,0],[-181,-567,0],[-126,-114,0],[-253,-90,0],[279,633,0],[285,658,0],[-743,-44,0],[-359,-86,0],[-243,-63,0],[185,943,0],[235,912,0],[-260,-107,0],[-468,-57,0],[-1022,8,0],[-1018,35,0],[391,-400,0],[-842,940,0],[464,65,0],[478,135,0],[482,170,0],[468,-845,0],[476,-846,0],[430,-837,0],[411,-833,0],[397,-831,0],[466,-799,0],[497,-710,0],[504,-712,0],[554,-722,0],[630,-736,0],[650,-740,0],[681,-745,0],[706,-750,0],[152,-402,0],[156,-395,0],[142,-413,0],[125,-410,0],[110,-399,0],[128,-381,0],[401,-965,0],[393,-963,0],[361,-958,0],[344,-955,0],[322,-950,0],[-493,-125,0],[-526,-118,0],[-566,-111,0],[-579,-108,0],[-609,-103,0],[-654,-94,0],[-712,-84,0],[-731,-80,0],[-699,-86,0],[-784,-70,0],[-806,-66,0],[-830,-62,0],[-852,-58,0],[452,-1,0],[-103,-934,0],[-97,-934,0],[-106,-953,0],[-95,-955,0],[-73,-968,0],[-34,-919,1],[-19,-922,1],[-31,-945,1],[-24,-946,1],[-87,-915,0],[-102,-901,0],[-101,-895,0],[1087,800,0],[1096,803,0],[-439,-377,1],[273,-249,0],[-382,-66,0],[-703,-742,0],[-967,-691,0],[-129,398,0],[958,1019,0],[954,1030,0],[-27,-186,0],[-544,66,0],[-529,85,0],[243,-277,0],[205,-254,0],[180,-249,0],[171,-248,0],[234,-325,0],[230,-351,0],[130,-257,0],[126,-277,0],[120,-312,0],[116,-329,0],[354,595,0],[355,607,0],[-442,-406,1],[151,-219,0],[315,-237,0],[319,-219,0],[298,-223,0],[1070,-365,0],[1068,-377,0],[1030,-339,0],[1020,-337,0],[985,-331,0],[974,-329,0],[340,-420,0],[344,-428,0],[325,-417,0],[295,-412,0],[275,-408,0],[243,-411,0],[240,-427,0],[229,-457,0],[222,-493,0],[242,-526,0],[212,-551,0],[207,-578,0],[204,-628,0],[228,-638,0],[261,-642,0],[287,-647,0],[120,-374,0],[294,-283,0],[306,-305,0],[296,-307,0],[274,-312,0],[299,-271,0],[231,-260,0],[66,399,0],[46,403,0],[53,402,0],[19,408,0],[3,373,0],[29,368,0],[52,364,0],[238,629,0],[253,627,0],[192,637,0],[212,634,0],[302,604,0],[332,599,0],[383,602,0],[336,611,0],[271,-808,0],[236,-801,0],[220,-798,0],[187,-792,0],[605,-758,0],[599,-793,0],[528,-855,0],[554,-860,0],[596,-868,0],[607,-878,0],[614,-871,0],[632,-874,0],[649,-877,0],[658,-879,0],[686,-884,0],[450,-888,0],[444,-923,0],[422,-1037,0],[418,-980,0],[445,-973,0],[450,-974,0],[486,-980,0],[514,-986,0],[535,-990,0],[580,-998,0],[602,-1002,0],[630,-1007,0],[657,-1012,0],[569,-877,0],[562,-911,0],[555,-953,0],[573,-929,0],[824,-771,0],[829,-772,0],[858,-778,0],[878,-782,0],[763,-741,0],[783,-745,0],[855,-758,0],[890,-765,0],[929,-772,0],[1056,-795,0],[1096,-803,0],[981,-801,0],[971,-799,0],[1100,-690,0],[1089,-723,0],[1081,-755,0],[644,-719,0],[580,-707,0],[443,-700,0],[395,-691,0],[405,-693,0],[359,-699,0],[487,-614,0],[427,-560,0],[401,-555,0],[391,-554,0],[529,-579,0],[644,-600,0],[679,-607,0],[701,-611,0],[729,-617,0],[803,-630,0],[832,-636,0],[891,-646,0],[906,-649,0],[913,-651,0],[936,-655,0],[950,-657,0],[1000,-666,0],[1037,-673,0],[1058,-677,0],[617,-695,0],[607,-666,0],[743,-723,0],[737,-676,0],[751,-679,0],[753,-669,0],[741,-651,0],[743,-641,0],[626,-570,0],[630,-546,0],[640,-491,0],[665,-482,0],[768,-595,0],[783,-592,0],[776,-547,0],[794,-556,0],[799,-525,0],[801,-515,0],[160,-923,0],[172,-925,0],[196,-930,0],[205,-932,0],[244,-939,0],[463,-235,0],[480,-238,0],[490,-209,0],[473,-206,0],[522,-214,0],[541,-218,0],[508,-243,0],[531,-247,0],[584,-257,0],[611,-263,0],[613,-231,0],[662,-240,0],[712,-281,0],[764,-290,0],[778,-292,0],[738,-271,0],[752,-273,0],[885,-314,0],[903,-317,0],[927,-321,0],[838,-289,0],[859,-293,0],[875,-296,0],[846,-275,0],[911,-287,0],[971,-297,0],[984,-300,0],[997,-302,0],[1020,-324,0],[1096,-337,0],[692,-292,0],[670,-329,0],[658,-396,0],[653,-422,0],[690,-377,0],[710,-381,0],[749,-389,0],[767,-392,0],[775,-393,0],[650,-369,0],[582,-357,0],[567,-355,0],[564,-273,0],[530,-382,0],[611,-373,0],[652,-374,0],[649,-385,0],[647,-403,0],[648,-431,0],[152,-879,0],[132,-878,0],[135,-863,0],[154,-864,0],[156,-847,0],[166,-797,0],[145,-810,0],[103,-1042,0],[131,-781,0],[103,-778,0],[90,-775,0],[74,-773,0],[50,-768,0],[900,-939,0],[899,-944,0],[899,-951,0],[895,-980,0],[888,-1002,0],[889,-1039,0],[929,-911,0],[956,-915,0],[909,-904,0],[910,-887,0],[912,-873,0],[918,-843,0],[922,-817,0],[945,-802,0],[285,-898,0],[290,-874,0],[295,-847,0],[308,-780,0],[309,-774,0],[325,-745,0],[326,-738,0],[329,-724,0],[319,-722,0],[333,-697,0],[323,-694,0],[332,-647,0],[348,-622,0],[350,-607,0],[341,-598,0],[352,-599,0],[345,-573,0],[356,-574,0],[554,-1033,0],[-1031,-269,0],[711,-807,0],[664,-1044,0],[371,-825,0],[509,-495,0],[1028,-307,0],[445,-105,0],[440,-130,0],[436,-154,0],[418,-189,0],[494,-75,0],[543,-84,0],[556,-86,0],[566,-186,0],[617,-116,0],[690,-221,0],[704,-224,0],[696,-189,0],[701,-161,0],[660,-123,0],[675,-126,0],[738,-138,0],[823,-136,0],[817,-242,0],[823,-212,0],[845,-169,0],[857,-160,0],[892,-148,0],[919,-154,0],[954,-160,0],[952,-220,0],[994,-167,0],[1008,-170,0],[458,14,0],[460,27,0],[513,38,0],[527,36,0],[594,-36,0],[580,26,0],[727,-24,0],[721,-52,0],[714,-92,0],[712,-104,0],[730,-107,0],[756,-117,0],[733,-96,0],[754,-8,0],[790,-14,0],[775,3,0],[811,-18,0],[940,-42,0],[975,-34,0],[978,-83,0],[1012,-56,0],[1067,-66,0],[1083,-69,0],[1099,-137,0],[1094,-164,0],[496,231,0],[499,204,0],[500,212,0],[504,230,0],[500,257,0],[562,174,0],[551,177,0],[542,178,0],[590,154,0],[610,53,0],[629,58,0],[621,115,0],[624,128,0],[686,27,0],[690,55,0],[652,143,0],[665,155,0],[690,150,0],[708,132,0],[727,144,0],[735,19,0],[740,50,0],[725,17,0],[743,65,0],[747,85,0],[839,108,0],[918,93,0],[1003,55,0],[1001,45,0],[996,21,0],[637,201,0],[642,227,0],[758,148,0],[762,167,0],[766,188,0],[844,173,0],[853,202,0],[820,228,0],[902,217,0],[896,185,0],[892,161,0],[889,147,0],[539,423,0],[522,321,0],[523,326,0],[525,341,0],[527,351,0],[533,383,0],[518,361,0],[567,459,0],[572,486,0],[577,514,0],[547,456,0],[563,545,0],[558,518,0],[528,523,0],[569,590,0],[570,604,0],[619,647,0],[627,649,0],[632,650,0],[587,434,0],[606,430,0],[632,425,0],[660,420,0],[660,325,0],[-261,-958,0],[-259,-944,0],[-254,-920,0],[-250,-894,0],[-246,-874,0],[-263,-872,0],[-264,-879,0],[-275,-942,0],[706,412,0],[776,399,0],[823,376,0],[838,373,0],[855,370,0],[866,276,0],[877,280,0],[901,292,0],[913,301,0],[519,578,0],[501,567,0],[493,568,0],[499,581,0],[462,574,0],[445,577,0],[468,588,0],[682,446,0],[684,456,0],[688,479,0],[693,508,0],[-280,-842,0],[-305,-838,0],[-353,-832,0],[-342,-808,0],[-323,-812,0],[-294,-818,0],[-270,-822,0],[-399,-914,0],[-396,-891,0],[-392,-872,0],[-395,-821,0],[-403,-820,0],[-436,-814,0],[-454,-810,0],[-481,-805,0],[-476,-784,0],[-468,-785,0],[-439,-791,0],[-413,-796,0],[-391,-800,0],[-494,-831,0],[-502,-832,0],[-507,-854,0],[-513,-887,0],[-516,-904,0],[-528,-903,0],[-528,-897,0],[-527,-866,0],[-512,-809,0],[-529,-795,0],[-553,-790,0],[-586,-784,0],[-604,-781,0],[-603,-762,0],[-593,-764,0],[-567,-769,0],[-550,-772,0],[-522,-777,0],[-636,-756,0],[-659,-752,0],[-671,-750,0],[-678,-749,0],[-726,-740,0],[-755,-735,0],[-778,-730,0],[-806,-725,0],[-820,-722,0],[-834,-720,0],[-871,-713,0],[-884,-710,0],[-912,-705,0],[-935,-701,0],[-946,-699,0],[-676,-766,0],[-703,-761,0],[-729,-756,0],[-835,-738,0],[-875,-730,0],[-955,-715,0],[-790,-857,0],[-906,-840,0],[-935,-839,0],[-1051,-698,0],[-1086,-691,0],[-1080,-673,0],[-1033,-904,0],[-177,-725,0],[-223,-740,0],[-225,-750,0],[-232,-789,0],[-250,-813,0],[-237,-744,0],[-363,-792,0],[-354,-741,0],[-351,-722,0],[-348,-703,0],[-327,-698,0],[-318,-700,0],[-290,-705,0],[-245,-714,0],[-242,-693,0],[-250,-692,0],[-280,-687,0],[-304,-682,0],[-378,-669,0],[-410,-663,0],[-442,-656,0],[-384,-688,0],[-407,-683,0],[-439,-677,0],[-453,-675,0],[-502,-760,0],[-498,-737,0],[-488,-754,0],[-494,-714,0],[-479,-699,0],[-480,-637,0],[-474,-604,0],[-469,-580,0],[-468,-572,0],[-463,-546,0],[-452,-484,0],[-450,-475,0],[-445,-449,0],[-436,-477,0],[-444,-515,0],[-448,-535,0],[-466,-634,0],[-612,-737,0],[-609,-719,0],[-604,-691,0],[-599,-667,0],[-518,-642,0],[-527,-640,0],[-530,-660,0],[-516,-663,0],[-553,-656,0],[-568,-633,0],[-579,-631,0],[-481,-529,0],[-468,-514,0],[-485,-511,0],[-501,-525,0],[-510,-523,0],[-531,-519,0],[-558,-478,0],[-557,-469,0],[-548,-422,0],[-544,-399,0],[-556,-392,0],[-560,-410,0],[-564,-434,0],[174,-758,0],[177,-740,0],[181,-718,0],[185,-695,0],[162,-715,0],[172,-662,0],[286,-673,0],[268,-669,0],[210,-658,0],[228,-661,0],[163,-649,0],[146,-646,0],[103,-638,0],[91,-636,0],[74,-614,0],[82,-615,0],[102,-619,0],[130,-624,0],[58,-645,0],[20,-623,0],[-43,-611,0],[-18,-597,0],[36,-606,0],[-223,-671,0],[-216,-634,0],[-201,-625,0],[-201,-551,0],[-184,-527,0],[-183,-520,0],[-178,-498,0],[-174,-472,0],[-184,-459,0],[306,-538,0],[288,-534,0],[180,-617,0],[176,-514,0],[157,-510,0],[96,-499,0],[53,-491,0],[33,-487,0],[1,-481,0],[207,-470,0],[212,-444,0],[-144,-454,0],[-265,-431,0],[-248,-435,0],[-222,-439,0],[-353,-415,0],[-394,-408,0],[-412,-405,0],[-456,-396,0],[-478,-392,0],[-613,-367,0],[-627,-365,0],[-685,-355,0],[-701,-351,0],[-712,-349,0],[-734,-345,0],[-766,-339,0],[-782,-336,0],[-851,-323,0],[-1012,-665,0],[-1009,-648,0],[-1004,-621,0],[-998,-592,0],[-988,-536,0],[-983,-514,0],[-980,-491,0],[-959,-487,0],[-977,-473,0],[-975,-463,0],[-964,-401,0],[-961,-391,0],[-957,-367,0],[-939,-365,0],[-936,-350,0],[-954,-347,0],[79,-453,0],[88,-401,0],[90,-394,0],[35,-358,0],[-54,-426,0],[-164,-419,0],[-178,-420,0],[-173,-396,0],[-153,-360,0],[-150,-341,0],[-163,-343,0],[-291,-399,0],[-281,-348,0],[-301,-351,0],[-276,-319,0],[-238,-318,0],[-419,-378,0],[-417,-368,0],[-414,-350,0],[-431,-367,0],[-427,-347,0],[-406,-309,0],[-403,-293,0],[-539,-359,0],[-536,-345,0],[-556,-349,0],[-548,-304,0],[-546,-295,0],[-544,-269,0],[-797,-302,0],[-794,-286,0],[-792,-273,0],[-785,-234,0],[-774,-225,0],[-783,-222,0],[-895,-190,0],[-922,-273,0],[-940,-275,0],[-937,-259,0],[-935,-245,0],[-931,-224,0],[-912,-215,0],[250,-347,0],[251,-338,0],[259,-293,0],[367,-284,0],[109,-287,0],[112,-272,0],[96,-234,0],[74,-230,0],[48,-224,0],[-139,-283,0],[-152,-281,0],[-136,-267,0],[-129,-232,0],[-139,-209,0],[-124,-204,0],[-112,-195,0],[-92,-198,0],[-66,-203,0],[-31,-210,0],[-147,-189,0],[-157,-187,0],[-184,-182,0],[-211,-177,0],[-228,-174,0],[-265,-255,0],[-281,-266,0],[-276,-239,0],[-274,-230,0],[-255,-204,0],[-252,-187,0],[-406,-231,0],[-392,-235,0],[-390,-218,0],[-404,-223,0],[-396,-180,0],[-395,-173,0],[-518,-209,0],[-513,-183,0],[-508,-156,0],[-507,-147,0],[-648,-203,0],[-648,-197,0],[-660,-187,0],[-643,-171,0],[-633,-119,0],[-787,-164,0],[-783,-145,0],[-769,-150,0],[-764,-122,0],[-758,-89,0],[402,-74,0],[392,-72,0],[354,-65,0],[336,-62,0],[322,-59,0],[356,-50,0],[338,-47,0],[284,-157,0],[269,-146,0],[273,-121,0],[290,-118,0],[278,-97,0],[283,-70,0],[374,-188,0],[348,-183,0],[321,-178,0],[251,-165,0],[244,-164,0],[194,-155,0],[214,-157,0],[268,-50,0],[242,-45,0],[224,-42,0],[195,-36,0],[213,-24,0],[198,-21,0],[152,-135,0],[145,-99,0],[152,-56,0],[124,-141,0],[100,-137,0],[72,-131,0],[46,-126,0],[144,-27,0],[133,-25,0],[119,-22,0],[92,-17,0],[74,-14,0],[79,1,0],[-102,-86,0],[-99,-70,0],[-104,-24,0],[-91,-24,0],[-86,4,0],[-130,-95,0],[-161,-89,0],[-180,-86,0],[-214,-80,0],[-231,5,0],[-254,-71,0],[-290,-65,0],[-303,-63,0],[-332,-57,0],[-111,-130,0],[-126,-138,0],[-114,-150,0],[-130,-159,0],[-234,-93,0],[-238,-110,0],[-361,-71,0],[-377,-87,0],[-368,-103,0],[-381,-108,0],[-355,-30,0],[-365,-11,0],[-346,19,0],[-359,21,0],[-356,35,0],[-339,50,0],[-382,-48,0],[-401,-44,0],[-442,-37,0],[-454,-34,0],[-466,74,0],[-870,-16,0],[-509,-24,0],[-540,-18,0],[-558,-15,0],[-578,-11,0],[-603,-7,0],[-635,-1,0],[-644,1,0],[-659,4,0],[-681,8,0],[-718,15,0],[-728,16,0],[-763,23,0],[-773,25,0],[-781,27,0],[-801,30,0],[-832,36,0],[-854,40,0],[-540,19,0],[-529,29,0],[-610,10,0],[-606,27,0],[-597,76,0],[-609,88,0],[-618,64,0],[-719,124,0],[-739,101,0],[-741,90,0],[-735,34,0],[-731,61,0]];
OSM_TREES.forEach(function(t){winterTree(scene,t[0],t[1],8+((t[0]*7+t[1]*13)%4),t[0]+t[1],t[2]===1);});
flushBatches(); // trees, median, lamps, park furniture -> instanced

// ---------- route ----------
var routeGroup=new THREE.Group();scene.add(routeGroup);
var pulse=null,pulsePts=[],pulseLen=0,routeActive=false;
var revealMeshes=[],surfaceParts=[],tour=null,fadingRoutes=[];
var shaftPart=null,surfLine=null,surfLineCount=41,surfCase=null,surfCaseCount=0,surfChev=null,surfChevCount=0,surfGhost=null,surfGhostCount=0,ugChev=null,ugChevCount=0,destPinParts=[],destPinMark=[],exitRing=null,bigExitLabel=null,routeHalo=null,routeLine=null;
var corridorMats=[],corridorFade=0,corridorTarget=0,labelDim=1;
var escTexs=[]; // escalator step textures, scrolled in animate()
function smooth01(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}
// No cuts: the old route fades out while the camera keeps moving.
function clearRoute(){
 if(UGR&&UGR.unclear)UGR.unclear();
 if(routeGroup.children.length){
  var old=routeGroup;
  old.traverse(function(o){var mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[]);
   mats.forEach(function(m){m.transparent=true;
    if(m.userData.baseOpacity===undefined)
     m.userData.baseOpacity=(m.opacity===undefined?1:m.opacity);});});
  fadingRoutes.push({group:old,t:0});
  routeGroup=new THREE.Group();scene.add(routeGroup);}
 pulse=null;pulsePts=[];routeActive=false;revealMeshes=[];surfaceParts=[];tour=null;gateScene=null;
 shaftPart=null;surfLine=null;surfCase=null;surfChev=null;surfGhost=null;ugChev=null;destPinParts=[];destPinMark=[];exitRing=null;routeHalo=null;routeLine=null;corridorMats=[];corridorTarget=0;escTexs=[];}
function subdivide(pts,step){
 var out=[pts[0]];
 for(var i=1;i<pts.length;i++){
  var a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/step));
  for(var j=1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
 return out;}
function setReveal(frac,surfFrac){
 revealMeshes.forEach(function(m){
  var n=Math.floor(m.total*Math.max(0,Math.min(1,frac))/3)*3;
  m.geo.setDrawRange(0,n);});
 var sf=(surfFrac===undefined?frac:surfFrac);
 if(shaftPart){shaftPart.visible=sf>0.01;
  shaftPart.material.opacity=0.85*Math.min(1,sf*3);}
 if(surfLine){surfLine.visible=sf>0.01;
  surfLine.geometry.setDrawRange(0,Math.floor(surfLineCount*Math.max(0,Math.min(1,sf))/3)*3);}
 if(surfCase){surfCase.visible=sf>0.01;
  surfCase.geometry.setDrawRange(0,Math.floor(surfCaseCount*Math.max(0,Math.min(1,sf))/3)*3);}
 if(surfChev){surfChev.visible=sf>0.01;
  surfChev.geometry.setDrawRange(0,Math.floor(surfChevCount*Math.max(0,Math.min(1,sf))/3)*3);}
 if(surfGhost){surfGhost.visible=sf>0.01;
  surfGhost.geometry.setDrawRange(0,Math.floor(surfGhostCount*Math.max(0,Math.min(1,sf))/3)*3);}
 if(ugChev){var uf=Math.max(0,Math.min(1,frac));ugChev.visible=uf>0.01;
  ugChev.geometry.setDrawRange(0,Math.floor(ugChevCount*uf/3)*3);}
 var pinF=smooth01((sf-0.65)/0.35);
 destPinParts.forEach(function(o){o.visible=pinF>0.01;
  var mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[]);
  mats.forEach(function(m){m.opacity=pinF*(m.userData.baseOpacity===undefined?1:m.userData.baseOpacity);});});}
function finishTour(){
 if(!tour)return;tour=null;setReveal(1,1);showTurnArrow(null,0);
 targetDist=orbit.dist;vel.az=vel.pol=0; // pinch continues from here, no jump
 var info=document.getElementById('routeInfo');
 if(info){info.classList.add('open');info.classList.remove('expanded');}
 if(bigExitLabel)bigExitLabel.fade=0.9;
 if(destLabel){destLabel.hidden=false;
  requestAnimationFrame(function(){if(destLabel)destLabel.el.style.opacity='1';});}}
// Skip is not a cut either: glide from the exact current framing to the end.
function skipTour(){
 if(!tour||tour.skip)return;
 tour.skip={t:0,dur:1.8,fromTarget:target.clone(),fromAz:orbit.az,
  fromPol:orbit.pol,fromDist:orbit.dist,fromArc:tour.arc||0,fromReveal:tour.reveal||0,
  fromCam:camera.position.clone()};}
function pathLens(path){var lens=[0],total=0;
 for(var i=1;i<path.length;i++){total+=path[i].distanceTo(path[i-1]);lens.push(total);}
 return{lens:lens,total:total};}
function chaikin(path,iters){
 var pts=path;
 for(var k=0;k<iters;k++){var out=[pts[0]];
  for(var i=0;i<pts.length-1;i++){
   out.push(pts[i].clone().multiplyScalar(0.75).add(pts[i+1].clone().multiplyScalar(0.25)));
   out.push(pts[i].clone().multiplyScalar(0.25).add(pts[i+1].clone().multiplyScalar(0.75)));}
  out.push(pts[pts.length-1]);pts=out;}
 return pts;}
// Nearest point on a real street centreline (segment, not just node):
// snapping to the nearest node sent the first/last leg diagonally
// across the block whenever the node sat far along the street.
function nearestRoadPoint(p){
 if(!roadGraph||!roadGraph.segs)return null;
 var nodes=roadGraph.nodes,best=null,bd=1e18;
 roadGraph.segs.forEach(function(sg){
  var A=nodes[sg[0]],B=nodes[sg[1]];
  var vx=B[0]-A[0],vz=B[1]-A[1],L2=vx*vx+vz*vz||1;
  var t=Math.max(0,Math.min(1,((p[0]-A[0])*vx+(p[1]-A[1])*vz)/L2));
  var q=[A[0]+vx*t,A[1]+vz*t];
  var d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(d<bd){bd=d;best={point:q,ia:sg[0],ib:sg[1],
   da:Math.hypot(q[0]-A[0],q[1]-A[1]),
   db:Math.hypot(q[0]-B[0],q[1]-B[1]),dist:d};}});
 return best;
}
// Surface walk along real streets (OSM road graph, Dijkstra). Falls back
// to an L-shaped street-grid path until the road data has loaded.
// Both ends snap onto the nearest street segment, so the red band runs
// on the road itself; only the short stub from the street to the exit /
// hotel door leaves the carriageway, crossing the sidewalk.
function surfaceRoute(a,b){
 if(!roadGraph)return[a,[a[0],b[1]],b];
 var nodes=roadGraph.nodes,adj=roadGraph.adj;
 var sa=nearestRoadPoint(a),sb=nearestRoadPoint(b);
 if(!sa||!sb)return[a,[a[0],b[1]],b];
 var dist={},prev={},Q=[];
 [[sa.ia,sa.dist+sa.da],[sa.ib,sa.dist+sa.db]].forEach(function(e){
  if(dist[e[0]]===undefined||e[1]<dist[e[0]]){dist[e[0]]=e[1];prev[e[0]]=-1;Q.push(e[0]);}});
 // Binary heap: the linear scan here held up the first frames after a
 // hotel tap (pickExit runs this once per candidate exit).
 var H=[];
 function hPush(n,c){H.push([c,n]);var i=H.length-1;
  while(i>0){var pa=(i-1)>>1;if(H[pa][0]<=H[i][0])break;
   var tmp=H[pa];H[pa]=H[i];H[i]=tmp;i=pa;}}
 function hPop(){var top=H[0],last=H.pop();
  if(H.length){H[0]=last;var i=0;
   for(;;){var l=2*i+1,r=l+1,m=i;
    if(l<H.length&&H[l][0]<H[m][0])m=l;
    if(r<H.length&&H[r][0]<H[m][0])m=r;
    if(m===i)break;var tmp=H[m];H[m]=H[i];H[i]=tmp;i=m;}}
  return top;}
 Q.forEach(function(n){hPush(n,dist[n]);});
 var seen={};
 while(H.length){
  var hu=hPop(),u=hu[1];
  if(seen[u]||hu[0]>dist[u])continue;seen[u]=1;
  (adj[u]||[]).forEach(function(e){
   var nd=dist[u]+e[1];
   if(dist[e[0]]===undefined||nd<dist[e[0]]){
    dist[e[0]]=nd;prev[e[0]]=u;hPush(e[0],nd);}});}
 var endNode=-1,endCost=1e18;
 [[sb.ia,sb.da],[sb.ib,sb.db]].forEach(function(e){
  if(dist[e[0]]!==undefined&&dist[e[0]]+e[1]<endCost){
   endCost=dist[e[0]]+e[1];endNode=e[0];}});
 if(endNode<0)return[a,[a[0],b[1]],b];
 var pts=[],c=endNode;
 while(c>=0){pts.unshift(nodes[c]);c=prev[c];}
 // Stubs stop at the building edge, never run to the centre through
 // the building (hotel centre can be 30-130 m from the street).
 function stubEnd(from,to,dist){
  if(dist<=16)return to;
  var f=Math.min(dist-14,30)/dist;
  return [from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f];}
 var out=[stubEnd(sa.point,a,sa.dist),sa.point];
 pts.forEach(function(p){
  var last=out[out.length-1];
  if(Math.hypot(p[0]-last[0],p[1]-last[1])>2)out.push(p);});
 if(Math.hypot(sb.point[0]-out[out.length-1][0],
    sb.point[1]-out[out.length-1][1])>2)out.push(sb.point);
 out.push(stubEnd(sb.point,b,sb.dist));
 // drop near-collinear points so corners read as street turns, but
 // keep the deviation under ~1m so the band never leaves the road
 var simp=[out[0]];
 for(var i=1;i<out.length-1;i++){
  var p0=simp[simp.length-1],p1=out[i],p2=out[i+1];
  var cr=Math.abs((p1[0]-p0[0])*(p2[1]-p0[1])-(p1[1]-p0[1])*(p2[0]-p0[0]));
  var ln=Math.hypot(p2[0]-p0[0],p2[1]-p0[1])||1;
  if(cr/ln>1.2)simp.push(p1);}
 simp.push(out[out.length-1]);
 return simp;
}
// Where the walk begins. Returns the lead-in points ([x,y,z], un-warped
// frame), how many route points it replaces, and how far the camera
// stands behind the arrow at the first step (inside the gate line).
function gateStart(dense,from){
 var d0=dense[0],dL=dense[dense.length-1];
 function near(a,k){return N[k]&&Math.hypot(a[0]-N[k][0],a[1]-N[k][1])<3;}
 var jrG={p:[64,JR_PRE[0][2]],d:[-1,0],style:'jr'};
 if(near(d0,'jr'))return{pts:JR_PRE,cut:0,back:4.5,gate:jrG};
 // a hotel at the departure station itself: the route is only a short
 // approach that ends at the station (exit = the station)
 if(from==='jr'&&near(dL,'jr'))return{pts:JR_GROUND,direct:true,back:4.5,gate:jrG};
 // join the route at the point nearest the gate exit, within its first 120 m
 function join(e){var best=null,acc=0;
  for(var i=k0+1;i<dense.length&&acc<120;i++){var a=dense[i-1],b=dense[i];
   var dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;
   var f=Math.max(0,Math.min(1,((e[0]-a[0])*dx+(e[1]-a[1])*dz)/L2));
   var q=[a[0]+dx*f,a[1]+dz*f],d=Math.hypot(q[0]-e[0],q[1]-e[1]);
   if(!best||d<best.d)best={d:d,q:q,cut:i};
   acc+=Math.sqrt(L2);}
  return best;}
 var home=(from==='susukino'||from==='odori')&&near(dL,from)?from:null;
 // a hotel near the station reached through it (Susukino -> Nakajima
 // side exits): the drawn route comes in from the passage and passes the
 // station; the walk from the gate joins it after the station
 var k0=0;
 if(!home&&from&&!near(d0,from)){
  for(var k=1;k<dense.length&&k<8;k++)if(near(dense[k],from)){k0=k;break;}
  if(!k0)return null;}
 function lead(lane,exitP,back,gate){
  if(home){var hp=N[home]; // station hotel: gate -> across the concourse -> up at the station
   return{pts:[[lane[0],DEPTH+0.3,lane[1]]],dense:[[exitP[0],exitP[1]],[hp[0],hp[1]]],back:back,gate:gate,
    d:Math.hypot(exitP[0]-hp[0],exitP[1]-hp[1])};}
  var j=join(exitP);if(!j)return null;
  var pts=[[lane[0],DEPTH+0.3,lane[1]],[exitP[0],DEPTH+0.3,exitP[1]]];
  if(Math.hypot(j.q[0]-dense[j.cut][0],j.q[1]-dense[j.cut][1])>0.5)pts.push([j.q[0],DEPTH+0.3,j.q[1]]);
  // a short walk ending just past the gate (Susukino exit 5 / COCONO):
  // the join point is the route end itself, so hand over there instead
  // of giving up on the gate scene
  if(j.cut>dense.length-2)return{pts:pts,cut:0,dense:[exitP,dense[dense.length-1]],
   back:back,d:j.d,gate:gate};
  return{pts:pts,cut:j.cut,back:back,d:j.d,gate:gate};}
 var p;
 if(from==='susukino'){
  // main gate row (z=+29, machines 1.5 m apart). Northbound walks go
  // toward Pole Town; walks ending south of the gate row (exit 5 /
  // COCONO SUSUKINO B2 direct, and the south-side exits) leave the
  // gate southward instead of starting on the Pole Town side.
  p=N.susukino;
  // Official station map (Sapporo City Transportation Bureau): three
  // gate rows - the main (south) gate on B1 south, and north gates on
  // the east (Makomanai-bound) and west (Asabu-bound) sides. Walks to
  // Pole Town / exits 1-4 leave by a north gate; walks ending south
  // (exit 5 / COCONO SUSUKINO B2 direct, south-side exits) leave by
  // the south gate. Positions are schematic, as elsewhere underground.
  var southbound=dense[dense.length-1][1]>p[1]+29;
  var sN={style:'subway',wallCol:0x8b5e45,roundPil:true,badges:[['N08','#2e9e5e']]};
  // trial: exit 5 sits on the concourse side of the main gate (official
  // map), so its walks come out of the south paid area northward
  if(southbound&&UGR&&UGR._s5)return lead([p[0]+0.75,p[1]+33.5],[p[0]+0.75,p[1]+24.5],5,Object.assign({p:[p[0]+0.75,p[1]+31],d:[0,-1],
   name:'すすきの駅 南改札口',nameEn:'Susukino, South Ticket Gate',
   exitA:'5番出口 COCONO SUSUKINO',exitB:'Exit 5'},sN));
  if(southbound)return lead([p[0]+0.75,p[1]+31.2],[p[0]+0.75,p[1]+40],5,Object.assign({p:[p[0]+0.75,p[1]+33],d:[0,1],
   name:'すすきの駅 南改札口',nameEn:'Susukino, South Ticket Gate',
   exitA:'5番出口 COCONO SUSUKINO',exitB:'Exit 5'},sN));
  return lead([p[0]+0.75,p[1]-15.8],[p[0]+0.75,p[1]-25],5,Object.assign({p:[p[0]+0.75,p[1]-18],d:[0,-1],
   name:'すすきの駅 北改札口',nameEn:'Susukino, North Ticket Gate',
   exitA:'出口 1〜4・ポールタウン',exitB:'Exits 1-4 / Pole Town'},sN));}
 if(from==='odori'){
  // Namboku Line north gate (west wall, z -24..-17) or south gate
  // (z 10..16): whichever lets the walk join the route sooner
  p=N.odori;
  var oB=[['N07','#2e9e5e'],['T09','#e8862e'],['H08','#3a7bd5']];
  var nG=lead([p[0]-5.7,p[1]-20.525],[p[0]-2.5,p[1]-20.525],3.6,{p:[p[0]-9.0,p[1]-20.525],d:[1,0],style:'subway',
    name:'大通駅 北改札口',nameEn:'Odori, North Ticket Gate',badges:oB,exitA:'出口 大通公園・地下街',exitB:'Exits / Odori Park・Underground Mall'}),
      sG=lead([p[0]-1.2,p[1]+13.475],[p[0]+0.5,p[1]+13.475],3.6,{p:[p[0]-4.5,p[1]+13.475],d:[1,0],style:'subway',
    name:'大通駅 南改札口',nameEn:'Odori, South Ticket Gate',badges:oB,info:true,exitA:'出口 ポールタウン・地下街',exitB:'Exits / Pole Town・Underground Mall'});
  // walks that head east (Aurora Town, TV Tower) or west leave by the
  // Tozai Line East / West Gates (official station map: the Tozai Line
  // concourse runs east-west through the station; all gates connect
  // inside). The gate is placed on the route itself, 30 m out.
  if(!home){var ah=null,acc2=0;
   for(var q2=1;q2<dense.length;q2++){acc2+=Math.hypot(dense[q2][0]-dense[q2-1][0],dense[q2][1]-dense[q2-1][1]);
    if(acc2>=40){ah=dense[q2];break;}}
   if(ah){var hx=ah[0]-dense[0][0],hz=ah[1]-dense[0][1];
    if(Math.abs(hx)>Math.abs(hz)*1.5){var east=hx>0,acc3=0,gq=null,gd=null;
     for(var q3=1;q3<dense.length;q3++){var sl=Math.hypot(dense[q3][0]-dense[q3-1][0],dense[q3][1]-dense[q3-1][1]);
      if(acc3+sl>=30){var f3=(30-acc3)/sl;gd=[(dense[q3][0]-dense[q3-1][0])/sl,(dense[q3][1]-dense[q3-1][1])/sl];
       gq=[dense[q3-1][0]+gd[0]*f3*sl,dense[q3-1][1]+gd[1]*f3*sl];break;}acc3+=sl;}
     if(gq){var tG=lead([gq[0]+gd[0]*2.6,gq[1]+gd[1]*2.6],[gq[0]+gd[0]*6,gq[1]+gd[1]*6],3.6,east?
       {p:gq,d:gd,style:'subway',name:'大通駅 東改札口',nameEn:'Odori, East Gates',badges:[['T09','#e8862e'],['H08','#3a7bd5']],
        exitA:'出口 オーロラタウン・テレビ塔方面',exitB:'Exits / Aurora Town・TV Tower'}:
       {p:gq,d:gd,style:'subway',wallCol:0xd8c7a6,name:'大通駅 西改札口',nameEn:'Odori, West Ticket Gates',badges:[['T09','#e8862e']],
        exitA:'出口 大通公園 西側',exitB:'Exits / Odori Park (west)'});
      if(tG)return tG;}}}}
  // (a hotel at Odori itself: the gate farther from the stairs, so the
  // walk across the concourse is not over in a few steps)
  if(nG&&sG)return (home?nG.d>=sG.d:nG.d<=sG.d)?nG:sG;
  return nG||sG;}
 return null;}
// Ticket-gate scene for the opening walk. JR West Gates from the owner's
// photos (2026-12-11): silver gate ends, dark-green sides and green flap
// doors (closed until a ticket is read), green arrow / red no-entry
// lamps, blue-grey tops with the IC pad, dark floor under the gates,
// yellow back-lit 西改札口 sign, red 南口 / 北口 signs in the concourse,
// light floor with dark bands, low white ceiling with long tubes.
// Subway: guide signs white on black and station names white on the
// line colour (city sign spec); the Odori north gate look (owner's
// photos): black band with line badges, dark gates with red-orange
// ends, blue IC pads, white columns, beige floor, round downlights.
// The passage model draws without depth; this scene clears depth and
// draws over it while the walk is at the gate, then fades out.
var gateScene=null,S1G=2;
function gateSceneTex(kind,o){
 return canvasTex(o.w||512,o.h||128,function(c,w,h){
  c.textBaseline='middle';
  if(kind==='yellow'){c.fillStyle='#1b1b1b';c.fillRect(0,0,w,h);
   c.fillStyle='#ffd400';c.fillRect(6,6,w-12,h-12);
   c.fillStyle='#111';c.font='900 '+(h*0.62)+'px sans-serif';c.fillText(o.arrow||'↑',w*0.05,h*0.52);
   c.font='800 '+(h*0.4)+'px sans-serif';c.fillText(o.a,w*0.27,h*0.36,w*0.7);
   c.font='600 '+(h*0.2)+'px sans-serif';c.fillText(o.b||'',w*0.27,h*0.75,w*0.7);}
  else if(kind==='red'){c.fillStyle='#d4141c';c.fillRect(0,0,w,h);c.fillStyle='#fff';
   c.font='800 '+(h*0.48)+'px sans-serif';c.textAlign='center';c.fillText(o.a,w/2,h*0.38,w*0.9);
   c.font='600 '+(h*0.22)+'px sans-serif';c.fillText(o.b||'',w/2,h*0.78,w*0.9);}
  else if(kind==='band'){c.fillStyle=o.bg||'#14233f';c.fillRect(0,0,w,h);c.fillStyle='#fff';
   var x=h*0.25;
   (o.badges||[]).forEach(function(bd){c.fillStyle='#fff';c.fillRect(x,h*0.1,h*0.64,h*0.8);
    c.strokeStyle=bd[1];c.lineWidth=h*0.07;c.beginPath();c.arc(x+h*0.32,h*0.56,h*0.24,0,7);c.stroke();
    c.fillStyle='#222';c.font='800 '+(h*0.17)+'px sans-serif';c.textAlign='center';c.fillText(bd[0],x+h*0.32,h*0.57);
    c.textAlign='left';x+=h*0.75;});
   c.fillStyle='#fff';c.font='800 '+(h*0.42)+'px sans-serif';c.fillText(o.a,x+h*0.15,h*0.36,w-x-h*0.3);
   c.font='600 '+(h*0.22)+'px sans-serif';c.fillStyle='#d6dde6';c.fillText(o.b||'',x+h*0.15,h*0.77,w-x-h*0.3);}
  else if(kind==='led'){c.fillStyle='#050505';c.fillRect(0,0,w,h);
   var rows=o.rows,rh=h/(rows.length+0.6);c.font='700 '+(rh*0.62)+'px monospace';
   rows.forEach(function(r,i){var y=rh*(i+0.9);c.fillStyle=r[0];c.fillText(r[1],10,y,w*0.5);
    c.fillStyle='#ff9a1a';c.fillText(r[2],w*0.52,y,w*0.28);c.fillStyle='#7dff6a';c.fillText(r[3],w*0.82,y,w*0.16);});}
  else if(kind==='lamp'){c.fillStyle='#202428';c.fillRect(0,0,w,h);
   if(o.ok){c.fillStyle='#22e06b';c.beginPath();c.moveTo(w/2,h*0.12);c.lineTo(w*0.86,h*0.52);c.lineTo(w*0.62,h*0.52);
    c.lineTo(w*0.62,h*0.88);c.lineTo(w*0.38,h*0.88);c.lineTo(w*0.38,h*0.52);c.lineTo(w*0.14,h*0.52);c.fill();}
   else{c.fillStyle='#e3141c';c.beginPath();c.arc(w/2,h/2,w*0.4,0,7);c.fill();c.fillStyle='#fff';c.fillRect(w*0.2,h*0.42,w*0.6,h*0.16);}}
  else if(kind==='ic'){c.fillStyle=o.bg;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=w*0.05;
   for(var k=1;k<=3;k++){c.beginPath();c.arc(w*0.3,h*0.5,w*0.13*k,-0.8,0.8);c.stroke();}
   c.fillStyle='#fff';c.font='800 '+(h*0.3)+'px sans-serif';c.fillText('IC',w*0.58,h*0.5);}
  else if(kind==='floor'){c.fillStyle=o.base;c.fillRect(0,0,w,h);
   c.strokeStyle=o.grout;c.lineWidth=2;var n=o.n||24;
   for(var i=0;i<=n;i++){c.beginPath();c.moveTo(i*w/n,0);c.lineTo(i*w/n,h);c.stroke();
    c.beginPath();c.moveTo(0,i*h/n);c.lineTo(w,i*h/n);c.stroke();}
   if(o.bands){c.fillStyle=o.bands;[0.22,0.62].forEach(function(f){c.beginPath();
    c.moveTo(0,h*f);c.lineTo(w,h*(f-0.18));c.lineTo(w,h*(f-0.12));c.lineTo(0,h*(f+0.06));c.fill();});
    c.fillRect(0,h*0.9,w,h*0.04);}
   if(o.fade){var g=c.createLinearGradient(0,h*0.55,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');
    c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';}}
  else if(kind==='ad'){var g2=c.createLinearGradient(0,0,0,h);g2.addColorStop(0,o.c1);g2.addColorStop(1,o.c2);
   c.fillStyle=g2;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';
   c.font='800 '+(w*0.22)+'px sans-serif';c.fillText(o.a,w/2,h*0.35,w*0.9);
   c.font='600 '+(w*0.1)+'px sans-serif';c.fillText(o.b||'',w/2,h*0.55,w*0.9);}
 });}
function buildGateScene(sc){
 // sc: {x,z,y (floor), az (walk direction), style 'jr'|'subway', name, nameEn,
 //      badges, exitA, exitB, side 'right'|'left' (route turn, for signs)}
 var jr=sc.style==='jr',g=new THREE.Group(),mats=[];
 g.position.set(sc.x,sc.y,sc.z);g.rotation.y=sc.az;
 function M(c,o){var m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:1,side:THREE.DoubleSide});
  if(o)for(var k in o)m[k]=o[k];m.userData.base=m.opacity;mats.push(m);return m;}
 function T(tex,o){return M(0xffffff,Object.assign({map:tex,side:THREE.FrontSide},o||{}));}
 function add(geo,mat,x,y,z,ry){var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);
  if(ry)m.rotation.y=ry;m.renderOrder=50;g.add(m);return m;}
 function bx(w,h,d,mat,x,y,z){return add(new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
 function pl(w,h,mat,x,y,z,ry){return add(new THREE.PlaneGeometry(w,h),mat,x,y,z,ry);}
 function flat(w,d,mat,x,y,z,down){var geo=new THREE.PlaneGeometry(w,d);geo.rotateX(down?Math.PI/2:-Math.PI/2);
  return add(geo,mat,x,y,z);}
 // depth: the passage model has none, so clear it before this scene
 var clr=new THREE.Mesh(new THREE.PlaneGeometry(0.01,0.01),new THREE.MeshBasicMaterial({transparent:true,
  opacity:0,depthTest:false,depthWrite:false,colorWrite:false}));
 clr.frustumCulled=false;clr.renderOrder=49;
 clr.onBeforeRender=function(r){r.state.buffers.depth.setMask(true);r.clearDepth();};g.add(clr);
 var W=7.5,H=jr?2.9:3.0,PITCH=jr?0.86:0.84,CL=jr?1.55:1.45,CW=jr?0.26:0.22,CH=jr?0.98:1.0;
 var nL=jr?12:7,k=Math.floor(nL/2);
 var gx=[];for(var j=0;j<=nL;j++)gx.push((j-k-0.5)*PITCH+(j===nL?0.34:0));
 var wideX=(gx[nL-1]+gx[nL])/2;
 // floors: platform side, the gate line, the concourse ahead (fades out)
 flat(2*W,11.2,M(jr?0x8f9396:0xcfc5b2),0,0,-6.6);
 flat(2*W,2.1,M(jr?0x3a3d41:0xbdb39f),0,0.005,0);
 if(!jr)flat(2*W,12,T(gateSceneTex('floor',{w:512,h:512,base:jr?'#e2e4e5':'#d9d0bf',grout:jr?'#c9cdd0':'#c8bea9',
  bands:jr?'#4f545a':null,fade:true,n:20})),0,0,7.05);
 // tactile paving: to the wide gate, and a warning line in front of the gates
 var yel=M(0xc9a227);
 flat(0.3,9.5,yel,wideX,0.012,-5.95);flat(2*W-2,0.3,yel,0,0.012,-1.6);
 if(!jr)flat(0.3,8,yel,wideX,0.012,5.2);
 // ceiling over the platform side and the gate line
 flat(2*W,12.6,M(jr?0xeef0f1:0x202327),0,H,-5.9,true);
 if(!jr){var pil=M(sc.roundPil?0xc4c8cc:0xf3f3f0),pg=new THREE.CylinderGeometry(0.3,0.3,H,14);
  [-1,1].forEach(function(s){if(sc.roundPil)add(pg,pil,s*4.6,H/2,-4.8);else bx(0.6,H,0.6,pil,s*4.6,H/2,-4.8);});}
 if(jr){var tube=M(0xffffff);for(var lx=-6;lx<=6;lx+=2.4)bx(0.14,0.05,11,tube,lx,H-0.03,-6);}
 else{var dl=M(0xfffbe8),dg=new THREE.CircleGeometry(0.13,14);dg.rotateX(Math.PI/2);
  for(var dx=-6;dx<=6;dx+=2)for(var dz=-11;dz<=0;dz+=2)add(dg,dl,dx,H-0.01,dz);}
 // side walls on the platform side
 var wall=M(jr?0xd9dcdf:(sc.wallCol||0xe7e3da));
 pl(11.2,H,wall,W,H/2,-6.6,-Math.PI/2);pl(11.2,H,wall,-W,H/2,-6.6,Math.PI/2);
 // bulkhead over the gates
 var fas=M(jr?0x2b2f35:0x15181c);bx(2*W,0.55,0.6,fas,0,H-0.275,0.2);
 // gate cabinets
 var endM=M(jr?0xc7ccd2:(0xd8452e)),sideM=M(jr?0xaeb6bc:0x3c4046),topM=M(jr?0x5d6b78:0x22262b),
     botM=M(0x222222),cabMats=[sideM,sideM,topM,botM,endM,endM],cabGeo=new THREE.BoxGeometry(CW,CH,CL);
 var okTex=gateSceneTex('lamp',{w:64,h:64,ok:true}),noTex=gateSceneTex('lamp',{w:64,h:64,ok:false});
 var lampGeo=new THREE.PlaneGeometry(0.15,0.15),okM=T(okTex),noM=T(noTex);
 var icTex=gateSceneTex('ic',{w:128,h:128,bg:jr?'#2d6fb3':'#1b7be0'}),icGeo=new THREE.PlaneGeometry(0.2,0.2);
 icGeo.rotateX(-Math.PI/2);var icM=T(icTex),icHot=null;
 var lcdGeo=new THREE.PlaneGeometry(0.16,0.1);lcdGeo.rotateX(-Math.PI/2);var lcdM=M(0x0f2a1c),lcdHot=null;
 var flapM=M(jr?0x2e7d5b:0x8a949e,{opacity:0.88}),flaps=[];var stripeM=M(0x1f7a4d);
 for(var j2=0;j2<=nL;j2++){
  var cx=gx[j2];var cab=new THREE.Mesh(cabGeo,cabMats);cab.position.set(cx,CH/2,0);cab.renderOrder=50;g.add(cab);
  if(jr){bx(0.02,0.16,CL*0.8,stripeM,cx-CW/2-0.005,0.72,0);bx(0.02,0.16,CL*0.8,stripeM,cx+CW/2+0.005,0.72,0);}
  bx(CW+0.04,0.04,CL*0.92,topM,cx,CH+0.02,0);
  if(j2<nL){var noEntry=jr?(j2===1||j2===nL-2):(j2===nL-2);
   add(lampGeo,noEntry?noM:okM,cx+0.02,0.8,-CL/2-0.006,Math.PI);
   var ic=add(icGeo,j2===k?(icHot=M(0x9fe0ff,{map:icTex,side:THREE.FrontSide})):icM,cx+0.03,CH+0.045,-0.42);
   var lcd=add(lcdGeo,j2===k?(lcdHot=M(0x0f2a1c)):lcdM,cx+0.03,CH+0.045,-0.1);
   if(jr){bx(0.12,0.012,0.03,botM,cx-0.05,CH+0.045,-0.66);}}}
 // flap doors: closed across every lane; ours opens after the IC touch
 for(var i=0;i<nL;i++){var a=gx[i]+CW/2,b=gx[i+1]-CW/2,hw=(b-a)/2;
  [[a,1],[b,-1]].forEach(function(e){var fg=new THREE.PlaneGeometry(hw,0.5);fg.translate(e[1]*hw/2,0,0);
   var f=add(fg,flapM,e[0],0.62,0.25);if(i===k)flaps.push(f);});}
 // glass fences from the gate row to the walls
 var glass=M(0xbfdcea,{opacity:0.28,depthWrite:false});
 [[gx[nL]+CW/2,W],[-W,gx[0]-CW/2]].forEach(function(r){if(r[1]>r[0])pl(r[1]-r[0],1.1,glass,(r[0]+r[1])/2,0.55,0);});
 // staffed window / fare adjustment on the right, ad column or machines
 var R=-1; // the walker's right is -x in this frame
 var st=M(jr?0xf4f4f2:0xe9e6df);bx(1.6,2.3,2.6,st,R*(W-0.8),1.15,-1.6);
 pl(1.3,0.9,M(0x203040,{opacity:0.8}),R*(W-1.61),1.4,-1.6,-R*Math.PI/2);
 pl(2.2,0.5,T(gateSceneTex('band',{w:512,h:116,bg:'#111',a:jr?'精算所':'精算機',b:'Fare Adjustment'})),
  R*(W-0.4),2.2,-1.0,Math.PI);
 if(jr){bx(0.55,2.1,0.55,M(0x111111),-R*6.4,1.05,-1.6);
  pl(0.5,1.7,T(gateSceneTex('ad',{w:128,h:400,c1:'#6fb6ff',c2:'#ff7fbf',a:'3.25',b:'SAPPORO'})),-R*6.4,1.15,-1.88,Math.PI);}
 // signs over the gate line, read walking out
 if(jr){pl(1.9,0.6,T(gateSceneTex('yellow',{w:512,h:160,a:'西改札口',b:'West Gates'})),R*1.6,2.15,-0.12,Math.PI);
  bx(0.03,0.4,0.03,fas,R*1.6,2.55,-0.12);
  // departure board faces the concourse (seen looking back)
  pl(2*W-1,0.5,T(gateSceneTex('led',{w:1024,h:128,rows:[['#ff4040','快速エアポート 新千歳空港','12:10','5'],
   ['#7dff6a','普通 手稲・小樽','12:12','2'],['#ffd040','特急 岩見沢・旭川','12:30','7']]})),0,H-0.27,0.51);}
 else{var bd=sc.badges||[['N','#2e9e5e']];
  pl(5,0.5,T(gateSceneTex('band',{w:1024,h:104,bg:'#111',badges:bd,a:sc.name,b:sc.nameEn})),0,H-0.27,-0.11,Math.PI);
  pl(5,0.5,T(gateSceneTex('band',{w:1024,h:104,bg:'#111',badges:bd,a:sc.name,b:sc.nameEn})),0,H-0.27,0.51);
  pl(1.8,0.55,T(gateSceneTex('yellow',{w:512,h:156,a:'出口',b:'Exit'})),-R*3.4,H-0.27,-0.12,Math.PI);}
 // the concourse ahead: low ceiling to a sign bulkhead
 var cz=jr?5.2:4.6;
 if(!jr)flat(2*W,cz-0.5,M(0x202327),0,H,(cz+0.5)/2,true);
 if(!jr){for(var dx2=-6;dx2<=6;dx2+=2)for(var dz2=1;dz2<cz;dz2+=2)add(dg,dl,dx2,H-0.01,dz2);}
 if(sc.info){bx(1.9,2.2,1.5,M(0xeeeeea),R*(W-1.5),1.1,2.2);
  pl(1.5,0.8,M(0x203040,{opacity:0.75}),R*(W-1.5),1.35,1.44,Math.PI);
  pl(1.8,0.42,T(gateSceneTex('band',{w:512,h:116,bg:'#1d3f7a',a:'? 案内所',b:'Information'})),R*(W-1.5),2.45,1.43,Math.PI);}
 if(!jr)bx(2*W,0.6,0.4,fas,0,H-0.3,cz);
 var turnR=sc.side!=='left';
 if(jr){}
 else{pl(4.2,0.5,T(gateSceneTex('yellow',{w:1024,h:124,arrow:turnR?'→':'←',a:sc.exitA,b:sc.exitB})),0,H-0.3,cz-0.21,Math.PI);
  var col=M(0xf6f6f4);[-1,1].forEach(function(s){bx(0.6,H,0.6,col,s*3.4,H/2,3.0);
   pl(0.5,0.9,T(gateSceneTex('ad',{w:128,h:230,c1:s<0?'#2e9e5e':'#3a7bd5',c2:'#10202f',a:'SAPPORO',b:'City Subway'})),s*3.4,1.4,2.69,Math.PI);});
  var tm=M(0x2f6fb5);for(var t=0;t<3;t++){bx(0.7,1.7,0.9,tm,-R*(W-0.4),0.85,1.6+t*1.0);
   pl(0.6,0.35,M(0xcfe8ff),-R*(W-0.76),1.25,1.6+t*1.0,R*Math.PI/2);}
  pl(2.6,0.45,T(gateSceneTex('band',{w:640,h:110,bg:'#111',a:'きっぷうりば',b:'Tickets'})),-R*(W-0.05),2.3,2.6,R*Math.PI/2);}

 // ---- after the gates: the concourse the walker steps into ----
 // (owner 2026-12-11: this stretch was too bare once the gate scene
 // faded). Floor tiles with grout and tone variation, ceiling grid
 // and light fixtures, wall panels with seams and skirting, hanging
 // signs on rods with thickness, tactile paving with dots, columns
 // with bases, benches, ad pillars. Direction words only, no shops.
 var concFloor=gateSceneTex('floor',{w:512,h:512,base:jr?'#e3ded2':'#ddd3bf',
  grout:jr?'#b9b2a2':'#b3a888',n:16});
 concFloor.wrapS=concFloor.wrapT=THREE.RepeatWrapping;concFloor.repeat.set(3,2);
 flat(2*W,7.5,T(concFloor),0,0.008,4.6);
 var concCeil=canvasTex(512,256,function(c,w,h){c.fillStyle=jr?'#f0eee8':'#e9e6dd';
  c.fillRect(0,0,w,h);c.strokeStyle='rgba(140,135,120,0.55)';c.lineWidth=2;
  for(var i=0;i<=8;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();}
  for(var j=0;j<=4;j++){c.beginPath();c.moveTo(0,j*64);c.lineTo(w,j*64);c.stroke();}
  c.fillStyle='rgba(255,250,230,0.9)';
  [64,192].forEach(function(y){for(var x=32;x<w;x+=128)c.fillRect(x,y-14,64,28);});});
 concCeil.wrapS=concCeil.wrapT=THREE.RepeatWrapping;concCeil.repeat.set(2,1);
 flat(2*W,7.5,T(concCeil),0,H,4.6,true);
 // light fixtures with housings under the ceiling
 var fixM=M(0xfff6da),housM=M(0xb9bcc0);
 [-4.2,0,4.2].forEach(function(lx){[2.2,4.6,7.0].forEach(function(lz){
  bx(1.9,0.07,0.34,housM,lx,H-0.05,lz);bx(1.78,0.05,0.24,fixM,lx,H-0.09,lz);});});
 // side walls: warm panels, seams, skirting, poster boards (colour only)
 var panelTex=canvasTex(512,256,function(c,w,h){c.fillStyle=jr?'#eae4d6':'#e6ddca';
  c.fillRect(0,0,w,h);
  for(var i=0;i<8;i++){c.fillStyle=i%2?'rgba(255,255,255,0.10)':'rgba(120,105,80,0.07)';
   c.fillRect(i*64,0,64,h);}
  c.fillStyle='rgba(110,100,85,0.6)';
  for(var j=0;j<=8;j++)c.fillRect(j*64-1,0,2,h);
  c.fillRect(0,84,w,2);c.fillRect(0,168,w,2);
  c.fillStyle='#8f887a';c.fillRect(0,h-18,w,18);});
 panelTex.wrapS=THREE.RepeatWrapping;panelTex.repeat.set(2,1);
 pl(7.5,H,T(panelTex),W,H/2,4.6,-Math.PI/2);
 pl(7.5,H,T(panelTex),-W,H/2,4.6,Math.PI/2);
 [[-1,2.6,'#7a4a3a'],[1,3.4,'#33505e'],[-1,6.2,'#3a5a44'],[1,6.8,'#54486b']].forEach(function(pb){
  bx(0.08,1.5,1.05,M(0xd8d4cc),pb[0]*(W-0.06),1.55,pb[1]);
  pl(0.9,1.34,T(gateSceneTex('ad',{w:128,h:190,c1:pb[2],c2:'#f2e9d6',a:'SAPPORO',b:''})),
   pb[0]*(W-0.11),1.55,pb[1],pb[0]>0?-Math.PI/2:Math.PI/2);});
 // tactile paving: dotted strip from our lane into the concourse,
 // with a warning row across the gate line
 var tactC=canvasTex(64,64,function(c){c.fillStyle='#e8c832';c.fillRect(0,0,64,64);
  c.fillStyle='rgba(120,90,0,0.55)';
  for(var ty=8;ty<64;ty+=16)for(var tx=8;tx<64;tx+=16){
   c.beginPath();c.arc(tx,ty,4.5,0,7);c.fill();}});
 tactC.wrapS=tactC.wrapT=THREE.RepeatWrapping;
 var tactA=tactC.clone();tactA.repeat.set(1,18);tactA.needsUpdate=true;
 flat(0.4,7.2,T(tactA),0,0.014,4.4);
 var tactB=tactC.clone();tactB.repeat.set(24,1);tactB.needsUpdate=true;
 flat(2*W-2,0.4,T(tactB),0,0.014,1.35);
 // hanging direction sign on rods, with thickness, both faces
 function hangGate(z,main,sub,backMain,backSub){
  bx(4.8,0.56,0.09,M(0x14161a),0,H-0.42,z);
  [-2.0,2.0].forEach(function(rx){bx(0.045,0.16,0.045,M(0x6d7076),rx,H-0.08,z);});
  pl(4.7,0.5,T(gateSceneTex('band',{w:1024,h:104,bg:'#14161a',a:main,b:sub})),
   0,H-0.42,z-0.055,Math.PI);
  pl(4.7,0.5,T(gateSceneTex('band',{w:1024,h:104,bg:'#14161a',a:backMain,b:backSub})),
   0,H-0.42,z+0.055,0);}
 if(jr){hangGate(6.4,'↓ 南口・地下鉄 南北線・東豊線・アピア','South Exit / Subway / APIA',
   'JR線 西改札口','JR Line, West Gates');
  hangGate(7.6,'北口・東改札口','North Exit / East Gates','西改札口','West Gates');}
 else hangGate(7.4,'出口・地下街','Exits / Underground Mall',sc.name,sc.nameEn);
 // columns with bases and capitals, benches, ad pillars
 var colM=M(jr?0xd9d3c4:0xf0ede6),baseM=M(0x8f887a);
 [-5.4,5.4].forEach(function(cx){[3.2,6.4].forEach(function(cz2){
  bx(0.62,H,0.62,colM,cx,H/2,cz2);bx(0.78,0.22,0.78,baseM,cx,0.11,cz2);
  bx(0.78,0.16,0.78,baseM,cx,H-0.2,cz2);});});
 var benchM=M(0xb08a5e),legM=M(0x55585e);
 [-6.3,6.3].forEach(function(bx2){[4.8].forEach(function(bz){
  bx(0.55,0.09,2.2,benchM,bx2,0.46,bz);bx(0.09,0.5,2.2,benchM,bx2+(bx2<0?-0.26:0.26),0.78,bz);
  [-0.9,0.9].forEach(function(dz){bx(0.45,0.42,0.08,legM,bx2,0.21,bz+dz);});});});
 [[-3.6,6.9,'#274b63'],[3.6,2.0,'#7a3b2e']].forEach(function(pp){
  var pil=add(new THREE.CylinderGeometry(0.42,0.42,2.5,16),
   T(gateSceneTex('ad',{w:256,h:256,c1:pp[2],c2:'#f4ecd8',a:'SAPPORO',b:''})),pp[0],1.25,pp[1]);
  add(new THREE.CylinderGeometry(0.5,0.54,0.16,16),baseM,pp[0],0.08,pp[1]);
  add(new THREE.CylinderGeometry(0.48,0.44,0.12,16),housM,pp[0],2.56,pp[1]);});
 // floor arrows in every gate lane, pointing out
 var arrowTex=canvasTex(64,96,function(c){c.clearRect(0,0,64,96);
  c.fillStyle='rgba(240,240,235,0.92)';c.beginPath();
  c.moveTo(32,4);c.lineTo(56,44);c.lineTo(40,44);c.lineTo(40,92);
  c.lineTo(24,92);c.lineTo(24,44);c.lineTo(8,44);c.closePath();c.fill();});
 for(var ai=0;ai<nL;ai++){var laneX=(gx[ai]+gx[ai+1])/2;
  var ar=flat(0.34,0.52,T(arrowTex,{transparent:true}),laneX,0.016,1.85);
  ar.rotation.y=Math.PI;}
 return{group:g,mats:mats,flaps:flaps,ic:icHot,lcd:lcdHot,
  update:function(s,op){ // s: eye position along the walk (m from the gate line)
   var tch=Math.max(0,Math.min(1,(s+1.75)/0.2)),open=tch*(1-Math.max(0,Math.min(1,(s-1.4)/0.5)));
   flaps.forEach(function(f){f.scale.x=Math.max(0.02,1-open);});
   if(icHot)icHot.color.setRGB(0.62+0.38*tch,0.88+0.12*tch,1);
   if(lcdHot)lcdHot.color.setRGB(0.06+0.2*tch,0.16+0.75*tch,0.11+0.3*tch);
   mats.forEach(function(m){m.opacity=m.userData.base*op;m.depthWrite=op>0.98&&m.userData.base>0.5;});}};
}
function startTour(dense,dest,meters,segTags){
 var dense0=dense;
 // 3D path: underground -> up the exit shaft -> along streets to hotel
 var npS=exitPointOf(dest),np=ugW(npS),path=[];
 // Exit stairs have a run: the arrow (and the camera behind it) climbs
 // a stair (run = 1.5x depth) from the passage to the street instead of rising
 // vertically through the ceiling and whatever stands above it.
 var apA=dense[Math.max(0,dense.length-2)],apB=dense[dense.length-1];
 var apDx=apB[0]-apA[0],apDz=apB[1]-apA[1],apLn=Math.hypot(apDx,apDz)||1;
 var stairRun=-DEPTH*1.5; // ~34 deg stair: run from depth (12 m at -8)
 var stairBottom=ugW([npS[0]-apDx/apLn*stairRun,npS[1]-apDz/apLn*stairRun]);
 // From JR Sapporo the walk starts on the station's ground floor: out of
 // the West Gates, past the Iran Karapte statue, to the South Exit and
 // down the escalator to B1 (owner's photos / johnny88.jp route).
 // Every walk starts at a ticket gate: the camera stands just inside
 // the gate line and the arrow steps out of a gate lane (JR West Gates,
 // or the subway gates at Odori and Susukino), then joins the route.
 var pre=[],gs=gateStart(dense,STARTS[curStart]),startBack=12,direct=false;
 var gsGate=gs&&gs.gate; // (gs is reused as a number further down)
 if(gs){pre=gs.pts.map(function(q){var w=ugW([q[0],q[2]]);return new THREE.Vector3(w[0],q[1],w[1]);});
  startBack=gs.back;direct=!!gs.direct;
  if(gs.dense)dense=gs.dense;else if(gs.cut)dense=dense.slice(gs.cut);
  if(gs.dense||gs.cut){ // the stairs follow the walk's own last stretch
   apA=dense[Math.max(0,dense.length-2)];apB=dense[dense.length-1];
   apDx=apB[0]-apA[0];apDz=apB[1]-apA[1];apLn=Math.hypot(apDx,apDz)||1;
   stairBottom=ugW([npS[0]-apDx/apLn*stairRun,npS[1]-apDz/apLn*stairRun]);}}
 var ugrStair=null;
 if(UGR&&UGR.stairDir&&!direct){ugrStair=UGR.stairDir(dest,npS,EXITS);
  if(ugrStair){apDx=ugrStair.d[0];apDz=ugrStair.d[1];apLn=Math.hypot(apDx,apDz)||1;
   stairBottom=ugW([npS[0]-apDx/apLn*stairRun,npS[1]-apDz/apLn*stairRun]);}}
 pre.forEach(function(q){path.push(q);});
 // last point before the climb to the street (the stair foot, or for a
 // hotel at JR Sapporo itself the South Exit door at ground level)
 // Hotels joined to the underground (DIRECT_DEST, "外に出ずに着く"): the
 // walk ends in the passage at the hotel's node. It used to climb a
 // stair that does not exist there, straight up through the ceiling,
 // and walk the street (owner 2026-12-17: 「宙に浮いて地上に上がるな」).
 var dDirect=!direct&&!!DIRECT_DEST[dest.id];
 var lastUnder,ugrX=(UGR&&UGR.exitPath&&!direct&&!dDirect)?UGR.exitPath(dense,ugW,DEPTH):null;
 if(direct)lastUnder=pre.length-1;
 else if(dDirect){dense.forEach(function(p){var w=ugW(p);path.push(new THREE.Vector3(w[0],DEPTH+0.3,w[1]));});
  lastUnder=path.length-1;}
 else if(ugrX){ugrX.under.forEach(function(q){path.push(new THREE.Vector3(q[0],q[1],q[2]));});lastUnder=path.length-1;}
 else{
 // the last stretch is shorter than the stair run: the stairs start at
 // its corner instead of a few metres back (the walk used to double back
 // to the foot, and the camera brushed the steps; live check 2026-12-17)
 var shortRun=!ugrStair&&dense.length>=2&&apLn<stairRun&&apLn>=7;
 dense.slice(0,-1).forEach(function(p){var w=ugW(p);path.push(new THREE.Vector3(w[0],DEPTH+0.3,w[1]));});
 if(!shortRun)path.push(new THREE.Vector3(stairBottom[0],DEPTH+0.3,stairBottom[1]));
 lastUnder=path.length-1;}
 if(ugrX)ugrX.top.forEach(function(q){path.push(new THREE.Vector3(q[0],q[1],q[2]));});
 else if(!direct&&!dDirect)path.push(new THREE.Vector3(np[0],0.3,np[1]));
 // Stop in front of the entrance, never inside the hotel: the
 // arrow ends on the street side of the building, facade in view.
 // The street side is the nearest road, so the final approach
 // follows the street instead of cutting diagonally through the block.
 var eDx=np[0]-dest.pos[0],eDz=np[1]-dest.pos[1],
     eLn=Math.hypot(eDx,eDz)||1,eDist=36;
 var nrp=nearestRoadPoint(dest.pos);
 if(nrp&&nrp.dist>8){eDx=nrp.point[0]-dest.pos[0];
  eDz=nrp.point[1]-dest.pos[1];eLn=Math.hypot(eDx,eDz)||1;
  eDist=Math.min(36,nrp.dist);}
 var entrance=dest.entrance||[dest.pos[0]+eDx/eLn*eDist,dest.pos[1]+eDz/eLn*eDist];
 if(direct||dDirect){ // station hotel: the walk ends in the south hall, at the
  // hotel side; no underground node / surface leg (v146 black void)
  entrance=[path[path.length-1].x,path[path.length-1].z];
 }else{
  var surf=surfaceRoute(ugrX?[ugrX.top[ugrX.top.length-1][0],ugrX.top[ugrX.top.length-1][2]]:np,entrance);
  if(ugrX&&UGR.aroundExit)surf=UGR.aroundExit(surf,ugW,[ugrX.top[ugrX.top.length-1][0],ugrX.top[ugrX.top.length-1][2]],buildingAt);
  for(var si=1;si<surf.length;si++)
   path.push(new THREE.Vector3(surf[si][0],0.3,surf[si][1]));}
 var pl=pathLens(path),lens=pl.lens,total=pl.total;
 var underLen=0,NP=pre.length;
 for(var j=1;j<=lastUnder;j++)underLen+=path[j].distanceTo(path[j-1]);
 var preLen=0;for(var pj=1;pj<=NP&&pj<path.length;pj++)preLen+=path[pj].distanceTo(path[pj-1]);
 // Smoothed copy for the camera only, so corners never snap the view.
 var camBase=[path[0]];
 for(var cbi=1;cbi<path.length;cbi++){
  var cbL=path[cbi].distanceTo(path[cbi-1]),cbN=Math.max(1,Math.ceil(cbL/8));
  for(var cbj=1;cbj<=cbN;cbj++)camBase.push(path[cbi-1].clone().lerp(path[cbi],cbj/cbN));}
 var camPath=chaikin(camBase,2),cpl=pathLens(camPath);
 var endTarget=new THREE.Vector3((np[0]+dest.pos[0])/2,0,(np[1]+dest.pos[1])/2);
 var exitArc=(direct||dDirect)?underLen:underLen+path[lastUnder].distanceTo(path[lastUnder+1]); // stair bottom -> street
 if(ugrX){exitArc=underLen;for(var xk=1;xk<=ugrX.nClimb;xk++)exitArc+=path[lastUnder+xk].distanceTo(path[lastUnder+xk-1]);}
 // Final overview framing: fit departure -> underground -> exit -> hotel.
 var ovAz=AZ0,ovPol=0.94,minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;
 path.forEach(function(q){minX=Math.min(minX,q.x);maxX=Math.max(maxX,q.x);
  minZ=Math.min(minZ,q.z);maxZ=Math.max(maxZ,q.z);});
 var ovTarget=new THREE.Vector3((minX+maxX)/2,0,(minZ+maxZ)/2);
 var rgt={x:Math.cos(ovAz),z:-Math.sin(ovAz)},fwd={x:-Math.sin(ovAz),z:-Math.cos(ovAz)};
 var halfW=0,halfH=0;
 path.forEach(function(q){var dx=q.x-ovTarget.x,dz=q.z-ovTarget.z;
  halfW=Math.max(halfW,Math.abs(dx*rgt.x+dz*rgt.z));
  halfH=Math.max(halfH,Math.abs(dx*fwd.x+dz*fwd.z));});
 var tanV=Math.tan(23*Math.PI/180),aspect=Math.max(0.35,innerWidth/innerHeight);
 var ovDist=Math.max((halfW+90)/(tanV*aspect),((halfH+90)*0.62)/tanV)*1.34;
 ovDist=Math.max(direct?380:(innerWidth<600?1000:900),Math.min(2600,ovDist));
 // Shift the framing so the whole route sits above the bottom panel.
 ovTarget.z-=ovDist*0.10;
 // Walking pace, not a flyover: the underground leg is time-warped so
 // the arrow slows right down in front of each ticket gate (and at the
 // start/end of the passage), where there is something to read.
 var gateArcs=[];
 if(typeof GATES!=='undefined'&&!direct)GATES.forEach(function(gt){
  var gp=N[gt.node],best=null,bd=1e18,acc=0;
  for(var gi=1;gi<dense.length;gi++){
   var segL=Math.hypot(dense[gi][0]-dense[gi-1][0],dense[gi][1]-dense[gi-1][1]);
   var mx=(dense[gi][0]+dense[gi-1][0])/2,mz=(dense[gi][1]+dense[gi-1][1])/2;
   var dd=Math.hypot(mx-gp[0],mz-gp[1]);
   if(dd<bd){bd=dd;best=acc+segL/2;}
   acc+=segL;}
  if(best!==null&&bd<70)gateArcs.push(best+preLen);});
 // The JR Sapporo escalator down to B1: where the path first drops
 // from the station floor to underground depth, near the start.
 var escArc=null;
 for(var ei=1;ei<path.length;ei++){
  if(path[ei-1].y>-2&&path[ei].y<DEPTH+2){
   if(lens[ei-1]<90)escArc=[lens[ei-1],lens[ei]];
   break;}}
 // Corners on the walk: slow down before, turn slowly, speed up
 // after (owner 2026-12-11). Sharp direction changes on the path,
 // merged so one bend counts once; the escalator mouth/foot already
 // have their own dwell and are skipped here.
 var cornerArcs=[],turns=[];
 for(var ci=1;ci<path.length-1;ci++){
  if(lens[ci]<8)continue;
  var v1x=path[ci].x-path[ci-1].x,v1z=path[ci].z-path[ci-1].z;
  var v2x=path[ci+1].x-path[ci].x,v2z=path[ci+1].z-path[ci].z;
  var l1=Math.hypot(v1x,v1z),l2=Math.hypot(v2x,v2z);
  if(l1<3||l2<3)continue;
  var cosA=(v1x*v2x+v1z*v2z)/(l1*l2);
  if(cosA>=0.82)continue;
  // crossY>0 is a left turn (x east, z south, y up)
  var tDir=(v1z*v2x-v1x*v2z)>0?'left':'right';
  if(lens[ci]<=underLen-8&&!(escArc&&lens[ci]>escArc[0]-22&&lens[ci]<escArc[1]+8)){
   var ca=lens[ci]-4; // warp arc runs from arc0
   if(cornerArcs.length&&ca-cornerArcs[cornerArcs.length-1]<30){
    cornerArcs[cornerArcs.length-1]=ca;
    if(turns.length&&turns[turns.length-1].arc>lens[ci]-30)
     turns[turns.length-1]={arc:lens[ci],dir:tDir};}
   else{cornerArcs.push(ca);turns.push({arc:lens[ci],dir:tDir});}}
  else if(lens[ci]>exitArc+8){ // surface corner: arrow only, pace already eased
   if(!(turns.length&&lens[ci]-turns[turns.length-1].arc<30))
    turns.push({arc:lens[ci],dir:tDir});}}
 if(escArc){turns.push({arc:Math.max(6,escArc[0]-15),dir:'left'}); // out of the West Gates, turn left south
  turns.push({arc:escArc[0],dir:'down'});}
 if(!direct&&!dDirect)turns.push({arc:underLen,dir:'up'}); // exit stairs
 if(ugrStair&&!direct&&path.length>lastUnder+2){ // trial: which way to turn at the top of the exit stairs
  var tqi=lastUnder+(ugrX?ugrX.nClimb:1),tq=path[tqi],tn2=null;
  for(var tk=tqi+1;tk<path.length;tk++)if(Math.hypot(path[tk].x-tq.x,path[tk].z-tq.z)>15){tn2=path[tk];break;} // skip the short hop to the road centre line
  if(tn2){var sv=ugW([ugrStair.d[0],ugrStair.d[1]]),s0=ugW([0,0]);
   var sx=sv[0]-s0[0],sz=sv[1]-s0[1],ux=tn2.x-tq.x,uz=tn2.z-tq.z;
   var ca2=(sx*ux+sz*uz)/((Math.hypot(sx,sz)*Math.hypot(ux,uz))||1);
   var td=ca2>0.82?'up':((sz*ux-sx*uz)>0?'left':'right');
   if(ca2<-0.5)td='back';
   if(ugrX&&UGR._xSide)td=UGR._xSide; // the first turn round the exit
   dest._ugrTurn={code:ugrStair.code,dir:td};ugrStair.dbg=[tq.x,tq.z,tn2.x,tn2.z,sx,sz];ugrStair.frac=[underLen/total,exitArc/total];ugrStair.dbgPath=path.slice(lastUnder-1,lastUnder+9).map(function(p){return [Math.round(p.x),Math.round(p.z)];});
   if(UGR.onTurn)(function(d0,t0,s0){setTimeout(function(){UGR.onTurn(d0,t0,s0);},0);})(dest,td,ugrStair);
   if(td!=='up')turns.push({arc:exitArc+0.5,dir:td==='back'?'down':td});}}
 turns.sort(function(a,b){return a.arc-b.arc;});
 var warp=[],wAcc=0,wOldAcc=0,WN=480;
 for(var wi=0;wi<=WN;wi++){
  var wa=underLen*wi/WN,w=1,wOld=0;
  gateArcs.forEach(function(ga){var gd=(wa-ga)/60;w+=4.2*Math.exp(-gd*gd);});
  // Corners slower than v154 (amp 10/width 7) but not as slow as
  // v155 (26/11): the owner found v155 turns too slow on device
  // (2026-12-14), so 14/8.5 sits between the two. wOld tracks the
  // v154 warp so the tour lengthens by exactly the added corner
  // time and straights keep their pace.
  var cNew=0,cOld=0;
  cornerArcs.forEach(function(ca){var cd=(wa-ca)/8.5;cNew+=14*Math.exp(-cd*cd);
   var co=(wa-ca)/7;cOld+=10*Math.exp(-co*co);});
  w+=cNew;wOld=cOld;
  var gs=wa/80,ge=(underLen-wa)/80;
  w+=1.4*Math.exp(-gs*gs)+1.4*Math.exp(-ge*ge);
  if(escArc){ // pause at the escalator mouth, then ride down slowly:
   // dwell ~1 s over the last metres before the comb plate and
   // stretch the 32 m descent to about 4.5 s (owner 2026-12-11:
   // still too fast at 2.5 s; the real escalator takes ~30 s)
   var ea0=escArc[0]-4,ea1=escArc[1]-4; // warp arc runs from arc0
   var sig=function(x){return 1/(1+Math.exp(-x));};
   w+=20*sig((wa-(ea0-4))/3)*sig(((ea1+2)-wa)/3);
   var ed=(wa-(ea0-2))/4;w+=12*Math.exp(-ed*ed);
   var bd=(wa-(ea1+7))/5;w+=6*Math.exp(-bd*bd); // pause at the foot
   // pause after the West Gates so the left turn south can be read:
   // the turn is about 19 m of warp arc before the escalator mouth
   var td=(wa-(ea0-19))/3.5;w+=14*Math.exp(-td*td);}
  wOld+=w-cNew; // every non-corner term is unchanged from v154
  wAcc+=w;wOldAcc+=wOld;warp.push(wAcc);}
 warp=warp.map(function(v){return v/wAcc;});
 // The opening walk through the ticket gate: where the gate line is
 // (world), which way the walk crosses it, and how far along the route
 // the arrow starts so that the camera behind it ends up just past the
 // gate when the walk-through hands over to the usual follow camera.
 var gateInfo=null,arc0=0;
 if(gsGate&&path.length>1){
  var gw0=ugW(gsGate.p),gw1=ugW([gsGate.p[0]+gsGate.d[0],gsGate.p[1]+gsGate.d[1]]);
  var gdx=gw1[0]-gw0[0],gdz=gw1[1]-gw0[1],gl=Math.hypot(gdx,gdz)||1;gdx/=gl;gdz/=gl;
  var e0=path[0],e1=path[1],ex=e1.x-e0.x,ez=e1.z-e0.z,el=Math.hypot(ex,ez)||1;ex/=el;ez/=el;
  var sg=(gw0[0]-e0.x)*ex+(gw0[1]-e0.z)*ez;
  arc0=Math.max(0,Math.min(underLen*0.5,sg+2+startBack));
  var ahead=null;for(var ai=1;ai<path.length;ai++)if(path[ai].distanceTo(e0)>30){ahead=path[ai];break;}
  var side=ahead&&((ahead.x-e0.x)*-ez+(ahead.z-e0.z)*ex)<0?'left':'right';
  gateInfo=Object.assign({},gsGate,{y:e0.y-0.3,az:Math.atan2(ex,ez),dx:ex,dz:ez,
   lx:e0.x+ex*sg,lz:e0.z+ez*sg,side:side});}
 // Lengthen only the follow leg by the added corner time (warp
 // integral ratio); exit/surface/arrival keep their old seconds, so
 // straights run at the v154 pace and only corners got slower.
 var durBase=Math.max(19,Math.min(34,15+meters/52))+(escArc?2.2:0)+Math.min(3,cornerArcs.length*0.3);
 var warpRatio=wOldAcc>0?wAcc/wOldAcc:1;
 var durAll=durBase+0.48*durBase*(warpRatio-1);
 var phF=0.48*durBase*warpRatio/durAll;
 var tourPh=[phF,phF+0.18*durBase/durAll,phF+0.29*durBase/durAll,phF+0.38*durBase/durAll];
 tour={t:0,dur:durAll,ph:tourPh,turns:turns,warpRatio:warpRatio,fov:46,path:path,lens:lens,total:total,exitArc:exitArc,exitPos:new THREE.Vector3(np[0],6,np[1]),
  gateArcs:gateArcs,warp:warp,esc:escArc,
  overviewTarget:ovTarget,overviewAz:ovAz,overviewPol:ovPol,overviewDist:ovDist,phase:'approach',
  camPath:camPath,camLens:cpl.lens,camTotal:cpl.total,
  underLen:underLen,dest:dest,arc:0,reveal:0,skip:null,startBack:startBack,arc0:arc0,gate:gateInfo,
  // Capture the exact current framing: the move starts from what is on
  // screen right now, with no jump to the departure point.
  fromTarget:target.clone(),fromAz:orbit.az,fromPol:orbit.pol,fromDist:orbit.dist,
  endTarget:new THREE.Vector3(dest.pos[0],dest.area==='spot'&&(dest._h||0)>90?dest._h*0.40:Math.min(28,(dest._h||60)*0.42),dest.pos[1]),
  entrance:entrance,away:[eDx/eLn,eDz/eLn],arrCam:null,arrLift:null,
  midTarget:endTarget,endPol:1.35,endDist:135};
 targetDist=orbit.dist;vel.az=vel.pol=0;
 if(UGR&&UGR.tourInit)UGR.tourInit(tour,ugW,DEPTH);
 if(segTags)tour.areaKeys=tourAreaKeys(path,lastUnder,dense0,segTags);
 if(qp.get('tourT')){tour.t=tour.dur*Math.max(0,Math.min(1,parseFloat(qp.get('tourT'))));tour.freeze=true;}
 setReveal(0,0);}
function pointOn(path,lens,total,arc){
 if(arc<=0)return{pos:path[0].clone(),dir:path[1].clone().sub(path[0]).normalize()};
 for(var i=1;i<path.length;i++){
  if(arc<=lens[i]){var seg=lens[i]-lens[i-1],f=seg?(arc-lens[i-1])/seg:0;
   return{pos:path[i-1].clone().lerp(path[i],f),
    dir:path[i].clone().sub(path[i-1]).normalize()};}
 }
 var last=path[path.length-1];
 return{pos:last.clone(),dir:last.clone().sub(path[path.length-2]).normalize()};}
function tourPoint(arc){return pointOn(tour.path,tour.lens,tour.total,arc);}
function camPoint(arc){return pointOn(tour.camPath,tour.camLens,tour.camTotal,arc);}
// Stylish slim dart: swept wings, notched tail, pale-gold tip fading to
// deep gold, with two trailing chevrons for a light-trail feel.
function chevronGeo(){
 var s=new THREE.Shape();
 s.moveTo(0,40);            // tip
 s.lineTo(11,-14);          // swept right wing
 s.lineTo(3.2,-8);          // inner notch
 s.lineTo(3.2,-26);         // tail right
 s.lineTo(0,-19);           // tail notch
 s.lineTo(-3.2,-26);
 s.lineTo(-3.2,-8);
 s.lineTo(-11,-14);
 s.closePath();
 var geo=new THREE.ShapeGeometry(s);
 // vertex-colour gradient along the dart (tip pale, tail deep)
 var posA=geo.attributes.position,cols=[];
 var tip=new THREE.Color(0xffb3a7),mid=new THREE.Color(0xff2a1a),tail=new THREE.Color(0xb3000f);
 for(var i=0;i<posA.count;i++){
  var f=(posA.getY(i)+26)/66,c=f>0.55?mid.clone().lerp(tip,(f-0.55)/0.45):tail.clone().lerp(mid,f/0.55);
  cols.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 geo.rotateX(Math.PI/2); // tip toward +Z
 return geo;}
// Seen-through fixes for the tour, both pages (moved here from ug-real.js
// on 2026-12-16 so the live page has them too).
// eye below street level on the exit (stairs on the trial page, the
// straight climb on the live page): the street-level layers
// (park lawn, plazas, road ribbons) would be seen from underneath and
// lie over the view like a sheet. Hide the flat ones while the eye is
// low, put them back as soon as it is up.
function ugLowHide(scene,on,gen){
 // gen: the page's surface-layer state; when it changes while on, look again
 if(on===!!ugLowHide._on&&(!on||gen===ugLowHide._gen))return;
 if(on&&ugLowHide._on&&ugLowHide._list)ugLowHide._list.forEach(function(m){m.visible=true;});
 ugLowHide._on=on;ugLowHide._gen=gen;
 if(!on){(ugLowHide._list||[]).forEach(function(m){m.visible=true;});ugLowHide._list=null;return;}
 var box=new THREE.Box3(),list=[];scene.updateMatrixWorld(true);
 scene.traverse(function(m){if(!m.isMesh||!m.visible||!m.geometry)return;
  for(var o=m.parent;o;o=o.parent)if(!o.visible)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  if(m.isInstancedMesh){ // every copy must be flat and at street level
   var im=new THREE.Matrix4(),b1=new THREE.Box3(),flat=true;box.makeEmpty();
   for(var ii=0;ii<m.count&&ii<6000;ii++){m.getMatrixAt(ii,im);im.premultiply(m.matrixWorld);
    b1.copy(m.geometry.boundingBox).applyMatrix4(im);
    if(b1.max.y>2.0||b1.min.y<-0.6||b1.max.y-b1.min.y>1.8){flat=false;break;}box.union(b1);}
   if(!flat)return;}
  else box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
  if(box.isEmpty())return;
  if(box.max.y>2.0||box.min.y<-0.6||box.max.y-box.min.y>1.8)return;
  if((box.max.x-box.min.x)*(box.max.z-box.min.z)<30)return;
  m.visible=false;list.push(m);});
 ugLowHide._list=list;}
// The ticket-gate scene is a room drawn straight ahead of the gate line,
// but most walks turn within a few metres and the camera walked out
// through its side wall or a ticket machine (2026-12-14, 79 Odori routes).
// Open a doorway in the wall where the walk and the camera cross it, and
// take out what stands in that way. Past the gate line only: the gate
// lanes themselves are walked through on purpose.
function ugGateDoorway(g,tracks){
 g.updateMatrixWorld(true);
 var inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),segs=[];
 tracks.forEach(function(tr){if(!tr)return;var prev=null;
  for(var i=0;i<tr.length;i++){var q=tr[i].clone().applyMatrix4(inv);
   if(Math.abs(q.x)>40||q.z<-15||q.z>40){prev=null;continue;}
   if(prev&&(prev.z>1.3||q.z>1.3))segs.push([[prev.x,prev.z],[q.x,q.z]]);prev=q;}});
 if(!segs.length)return;
 function near(x0,x1,z0,z1,r){for(var i=0;i<segs.length;i++){var A=segs[i][0],B=segs[i][1],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ns=Math.max(1,Math.ceil(L/0.25));
  for(var k=0;k<=ns;k++){var x=A[0]+(B[0]-A[0])*k/ns,z=A[1]+(B[1]-A[1])*k/ns;
   if(z>1.3&&x>x0-r&&x<x1+r&&z>z0-r&&z<z1+r)return true;}}return false;}
 function crossZ(xw){var zs=[];segs.forEach(function(sg){var A=sg[0],B=sg[1];
  if((A[0]-xw)*(B[0]-xw)<=0&&A[0]!==B[0]){var t=(xw-A[0])/(B[0]-A[0]);zs.push(A[1]+(B[1]-A[1])*t);}});return zs;}
 var box=new THREE.Box3();
 g.children.slice().forEach(function(m){if(!m.isMesh||!m.geometry)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  m.updateMatrix();box.copy(m.geometry.boundingBox).applyMatrix4(m.matrix);
  if(box.max.y-box.min.y<0.05||box.min.y>2.3)return; // floors, ceilings, overhead signs
  if(box.max.z<1.3)return; // the gate line and the platform side
  var wx=box.max.x-box.min.x,wz=box.max.z-box.min.z,cx=(box.min.x+box.max.x)/2;
  if(wx<0.05&&wz>3&&m.geometry.type==='PlaneGeometry'){ // a side wall panel
   var zs=crossZ(cx).filter(function(z){return z>box.min.z-2&&z<box.max.z+2;});if(!zs.length)return;
   var g0=Math.min.apply(0,zs)-2.6,g1=Math.max.apply(0,zs)+2.6,h=box.max.y-box.min.y,yc=(box.min.y+box.max.y)/2;
   g.remove(m);
   [[box.min.z,Math.min(g0,box.max.z)],[Math.max(g1,box.min.z),box.max.z]].forEach(function(r){if(r[1]-r[0]<0.4)return;
    var p=new THREE.Mesh(new THREE.PlaneGeometry(r[1]-r[0],h),m.material);
    p.position.set(cx,yc,(r[0]+r[1])/2);p.rotation.copy(m.rotation);p.renderOrder=m.renderOrder;g.add(p);});
   return;}
  if(near(box.min.x,box.max.x,box.min.z,box.max.z,1.0))g.remove(m);});}
// The big pale exit dots of the overview map (4.2 m balls at street
// level): while the tour comes up out of the ground the camera passes
// right by one, and the arrow showed through it. Not drawn within 18 m of
// the camera or 25 m of the walker during the exit and the first metres
// on the street (2026-12-14).
function ugDotHide(scene,cam,on,head){
 if(!on){if(ugDotHide._dots)ugDotHide._dots.forEach(function(e){if(e.h){e.m.visible=true;e.h=false;}});return;}
 if(!ugDotHide._dots){ugDotHide._dots=[];scene.traverse(function(m){var g=m.geometry;
  if(m.isMesh&&g&&g.type==='SphereGeometry'&&g.parameters&&g.parameters.radius>3&&m.material&&m.material.userData&&m.material.userData.surface)
   ugDotHide._dots.push({m:m,q:m.getWorldPosition(new THREE.Vector3())});});}
 var p=cam.position;
 ugDotHide._dots.forEach(function(e){var q=e.q,near=Math.hypot(q.x-p.x,q.z-p.z)<18||(head&&Math.hypot(q.x-head.x,q.z-head.z)<25);
  if(near&&e.m.visible){e.m.visible=false;e.h=true;}else if(!near&&e.h){e.m.visible=true;e.h=false;}});}
// Live page exit: the camera waits at eye level below the stairs, then
// rises out to the oblique street view and went up through the passage
// ceiling, the stair-shaft cover, light bars and hanging signs
// (2026-12-16, Odori -> Richmond, アニキ). Hide each overhead part of the
// passage just before the camera's own move would pass through it, and
// keep it hidden until the climb is over.
// Live page: the walk up the exit stairs went through flat ceilings that
// hang over the stairs (passage ceilings, gate-hall ceilings, light
// panels). Cut an opening in every such part above the stairs, once per
// tour, on its own copy of the geometry (2026-12-16).
// Live page: the exit stairs the walk climbs. The arrow and camera rise
// from the stair foot to the street along a straight 12 m run; it used to
// be a bare ramp under a sloped lid (owner 2026-12-17: 「天井を突き破る」
// 「階段を知らんのか？」). Draw the steps under that run, walls each side
// and a stair ceiling that follows the steps up and out to the street, so
// the climb is a stairway and nothing over the camera is open.
// Step colours are the side-exit stairs' (stepMat in the station exits).
function ugLiveStair(tour){
 if(!routeGroup||tour._lsg)return;
 var P=tour.path,i=-1;for(var k=0;k<P.length;k++)if(Math.abs(tour.lens[k]-tour.underLen)<0.01){i=k;break;}
 if(i<0||i+1>=P.length)return;
 var a=P[i],b=P[i+1],dx=b.x-a.x,dz=b.z-a.z,run=Math.hypot(dx,dz),rise=(b.y-a.y);
 if(run<4||rise<4)return;
 var ceilY=DEPTH+4.6,W=2.8,N=Math.round(rise/0.25),t=run/N,r=rise/N,y0=a.y-0.3;
 function roofY(s){return Math.max(ceilY,y0+rise*s/run+3.0);}
 var oldWall=null,oldRoof=null; // plain colours: the passage textures are laid out for the passage ribbons
 routeGroup.traverse(function(m){if(m.isMesh&&m.userData.ugShaft&&!m.userData.ugLive)m.visible=false;});
 var g=new THREE.Group();g.position.set(a.x,0,a.z);g.rotation.y=-Math.atan2(dz,dx);
 // steps: risers facing down the stairs, treads facing up
 var pos=[],col=[],cT=new THREE.Color(0xcfc9bc),cR=new THREE.Color(0x96918a),cN=new THREE.Color(0x5f5b55);
 function quad(p0,p1,p2,p3,c){[p0,p1,p2,p0,p2,p3].forEach(function(q){pos.push(q[0],q[1],q[2]);col.push(c.r,c.g,c.b);});}
 for(var k2=0;k2<N;k2++){var s0=k2*t,s1=s0+t,ya=y0+k2*r,yb=ya+r;
  quad([s0,ya,-W],[s0,ya,W],[s0,yb-0.05,W],[s0,yb-0.05,-W],cR);
  quad([s0-0.004,yb-0.05,-W],[s0-0.004,yb-0.05,W],[s0-0.004,yb,W],[s0-0.004,yb,-W],cN); // dark lip on each riser: the steps read from below too
  quad([s0,yb,-W],[s0,yb,W],[s1,yb,W],[s1,yb,-W],cT);
  quad([s0,yb+0.005,-W],[s0,yb+0.005,W],[s0+0.08,yb+0.005,W],[s0+0.08,yb+0.005,-W],cN);} // step edge line, so the steps read from above
 var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 sg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 var steps=new THREE.Mesh(sg,cMat(new THREE.MeshBasicMaterial({vertexColors:true,depthWrite:false}),0.98));
 steps.renderOrder=9;g.add(steps);
 // walls each side, from the floor up to the stair ceiling
 var sE=run+0.6,wsh=new THREE.Shape();
 // walls start 2.5 m up the run: a walk that turns into the stairs from
 // the side passes the foot without going through them (live check)
 var sW=2.5,sK=(ceilY-3.0-y0)*run/rise;
 wsh.moveTo(sW,y0-0.05);wsh.lineTo(sE,y0-0.05);wsh.lineTo(sE,roofY(sE));
 if(sK>sW)wsh.lineTo(sK,ceilY);wsh.lineTo(sW,roofY(sW));wsh.lineTo(sW,y0-0.05);
 var wm=oldWall||cMat(new THREE.MeshBasicMaterial({color:0xe9e6df,depthWrite:false}),0.95);
 if(wm.side!==THREE.DoubleSide){wm=wm.clone();wm.side=THREE.DoubleSide;if(corridorMats.indexOf(wm)<0&&wm.userData.baseOpacity!==undefined)corridorMats.push(wm);}
 [-W,W].forEach(function(z){var w=new THREE.Mesh(new THREE.ShapeGeometry(wsh),wm);w.position.z=z;w.renderOrder=9;g.add(w);});
 // stair ceiling: flat over the foot (the cut in the passage ceiling
 // reaches a few metres back), then rising with the steps
 var rs=[-3.5,Math.max(0,sK),sE],rp=[],RW=W+0.6;
 rs.forEach(function(s){rp.push(s,roofY(s),-RW,s,roofY(s),RW);});
 var rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));
 rg.setIndex([0,1,3,0,3,2,2,3,5,2,5,4]);
 var rm=oldRoof||cMat(new THREE.MeshBasicMaterial({color:0xcfcac0,depthWrite:false}),0.95);
 if(rm.side!==THREE.DoubleSide){rm=rm.clone();rm.side=THREE.DoubleSide;if(rm.userData.baseOpacity!==undefined)corridorMats.push(rm);}
 var roof=new THREE.Mesh(rg,rm);roof.renderOrder=9;g.add(roof);
 // handrails
 var rl=Math.hypot(run,rise),rlm=cMat(new THREE.MeshBasicMaterial({color:0x8e8c88,depthWrite:false}),0.95);
 [-W+0.12,W-0.12].forEach(function(z){var h=new THREE.Mesh(new THREE.BoxGeometry(rl,0.07,0.07),rlm);
  h.position.set(run/2,y0+rise/2+0.9,z);h.rotation.z=Math.atan2(rise,run);h.renderOrder=9;g.add(h);});
 // daylight at the top: the street is hidden while the camera is below
 // it, and the opening read as a black hole (branch shots 2026-12-17)
 var yT=y0+rise-0.05,sky=new THREE.BufferGeometry();
 sky.setAttribute('position',new THREE.Float32BufferAttribute([sE,yT,-W,sE,yT,W,sE,roofY(sE),W,sE,yT,-W,sE,roofY(sE),W,sE,roofY(sE),-W],3));
 var skyM=new THREE.MeshBasicMaterial({color:0xeef2f5,transparent:true,opacity:0.95,depthTest:false,depthWrite:false});
 var skyP=new THREE.Mesh(sky,skyM);skyP.renderOrder=9;g.add(skyP);tour._lsgSky=skyP;
 g.traverse(function(m){m.userData.ugShaft=true;m.userData.ugLive=true;});
 routeGroup.add(g);tour._lsg=g;tour._climb={look:new THREE.Vector3(b.x+dx/run*6,b.y+1.0,b.z+dz/run*6)};}
function ugStairHoles(scene,tour){
 if(!tour||tour._holes)return;tour._holes=true;
 if(tour.exitArc-tour.underLen<1)return; // walk ends underground: no stairs, no opening
 ugLiveStair(tour);
 var P=tour.path,L=tour.lens,a0=tour.underLen-0.5,a1=tour.exitArc+3,seg=[];
 for(var i=1;i<P.length;i++){if(L[i]<a0||L[i-1]>a1||L[i-1]<tour.underLen-0.01)continue;seg.push([P[i-1],P[i]]);} // the climb only
 if(!seg.length)return;
 function under(x,z){ // lateral distance to the stairs and the walk height there
  var best=1e9,by=0;seg.forEach(function(sg){var a=sg[0],b=sg[1],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
   var t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-x,a.z+dz*t-z);
   if(d<best){best=d;by=a.y+(b.y-a.y)*t;}});return[best,by];}
 var box=new THREE.Box3(),sb=new THREE.Box3();seg.forEach(function(sg){sb.expandByPoint(sg[0]);sb.expandByPoint(sg[1]);});
 sb.expandByScalar(4);sb.max.y=3.2;
 scene.updateMatrixWorld(true);var todo=[];
 scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.geometry||!m.geometry.attributes.position||m.userData.ugShaft)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
  if(box.isEmpty()||box.min.y<DEPTH+1.5||box.max.y>3||!box.intersectsBox(sb))return;todo.push(m);});
 todo.forEach(function(m){
  var g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,pos=g.attributes.position,uv=g.attributes.uv;
  var mw=m.matrixWorld,v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],out=[],ouv=[],cut=false;
  function emit(a,b,c,ua,ub,uc,depth){ // world points a,b,c; local copies kept beside
   var cx=(a.w.x+b.w.x+c.w.x)/3,cy=(a.w.y+b.w.y+c.w.y)/3,cz=(a.w.z+b.w.z+c.w.z)/3;
   var big=Math.max(a.w.distanceTo(b.w),b.w.distanceTo(c.w),c.w.distanceTo(a.w));
   var near=under(cx,cz);
   if(big>1.6&&depth<9&&near[0]<big+3){ // split the longest edge
    var e=[[a,b,c],[b,c,a],[c,a,b]].sort(function(p,q){return q[0].w.distanceTo(q[1].w)-p[0].w.distanceTo(p[1].w);})[0];
    var mid={l:e[0].l.clone().lerp(e[1].l,0.5),w:e[0].w.clone().lerp(e[1].w,0.5),u:e[0].u&&e[1].u?e[0].u.clone().lerp(e[1].u,0.5):null};
    emit(e[0],mid,e[2],null,null,null,depth+1);emit(mid,e[1],e[2],null,null,null,depth+1);return;}
   if(near[0]<2.4&&cy<near[1]+5){cut=true;return;} // over the stairs, and the passage ceiling inside them
   [a,b,c].forEach(function(p){out.push(p.l.x,p.l.y,p.l.z);if(uv)ouv.push(p.u?p.u.x:0,p.u?p.u.y:0);});}
  for(var k=0;k+2<pos.count;k+=3){var q=[];
   for(var j=0;j<3;j++){var l=new THREE.Vector3().fromBufferAttribute(pos,k+j);
    q.push({l:l,w:l.clone().applyMatrix4(mw),u:uv?new THREE.Vector2().fromBufferAttribute(uv,k+j):null});}
   emit(q[0],q[1],q[2],null,null,null,0);}
  if(!cut)return;
  var ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(out,3));
  if(uv)ng.setAttribute('uv',new THREE.Float32BufferAttribute(ouv,2));ng.computeVertexNormals();
  m.geometry=ng;});}
// Both pages: the walking camera brushed pillars, gate machines, gate
// panels and door frames (inside the 0.35 m near plane, so they were cut
// open on screen; 2026-12-16 check of all routes). A small part the
// camera comes within half a metre of is hidden until it is 1.5 m away.
// Both pages: the walk went straight through a wall or glass screen that
// stands across it (gate-hall walls, the Pole Town glass, 2026-12-16).
// Cut a doorway, 3.6 m wide and 2.6 m high, where the walk crosses any
// part below the street, on that part's own copy of the geometry.
// How far behind the arrow the follow camera may trail at a bend
// (2026-12-16, live: about 370 routes showed a wall or pillar between
// the camera and the arrow at corners). The camera rides the smoothed
// route behind the arrow; at a bend the straight line from it to the
// arrow cuts the corner through the wall. For every metre of the walk,
// take the longest trail up to 20 m whose line keeps every point of
// the route between them within ugSafeBack.M metres, and whose camera
// point itself stays that close to the route. Built once per tour from
// 0.5 m samples. ?camfix=0 turns it off.
function ugSampleLine(path,lens,total,step){var out=[],i=1;
 for(var a=0;a<=total+1e-6;a+=step){while(i<path.length-1&&a>lens[i])i++;
  var seg=lens[i]-lens[i-1],f=seg?Math.max(0,Math.min(1,(a-lens[i-1])/seg)):0;
  out.push([path[i-1].x+(path[i].x-path[i-1].x)*f,path[i-1].z+(path[i].z-path[i-1].z)*f]);}
 return out;}
function ugSafeBackTable(t){
 var P=ugSampleLine(t.path,t.lens,t.total,0.5),C=ugSampleLine(t.camPath,t.camLens,t.camTotal,0.5);
 var M=ugSafeBack.M,n=Math.floor(t.total),tab=new Float32Array(n+1);
 function at(A,a){var k=Math.max(0,Math.min(A.length-1,Math.round(a*2)));return A[k];}
 for(var a=0;a<=n;a++){var head=at(P,a),best=Math.min(2,a);
  for(var b=3;b<=20&&b<=a;b++){var c=at(C,a-b),dm=1e9,kc=Math.round((a-b)*2),kn=kc;
   // the smoothed camera line runs a few metres behind the route's own
   // arc length: find where on the route the camera point really is
   for(var kk=Math.max(0,kc-60);kk<=Math.min(P.length-1,kc+24);kk++){var dd=Math.hypot(P[kk][0]-c[0],P[kk][1]-c[1]);if(dd<dm){dm=dd;kn=kk;}}
   if(dm>M)break;
   var dx=head[0]-c[0],dz=head[1]-c[1],L=Math.hypot(dx,dz)||1,ok=true,ka=Math.round(a*2);
   for(var k=kn+1;k<ka;k++){var q=P[Math.min(P.length-1,k)];if(Math.abs((q[0]-c[0])*dz-(q[1]-c[1])*dx)/L>M){ok=false;break;}}
   if(!ok)break;best=b;}
  tab[a]=best;}
 return tab;}
function ugSafeBack(arc){var t=tour;if(!t.safeTab)t.safeTab=ugSafeBackTable(t);
 var tab=t.safeTab,a0=Math.max(0,Math.floor(arc)),m=99;
 for(var k=0;k<=8;k++){var v=tab[Math.min(tab.length-1,a0+k)];if(v+k*0.6<m)m=v+k*0.6;}
 return Math.min(m,tab[Math.min(tab.length-1,a0)]);}
ugSafeBack.M=1.2;
function ugWalkHoles(scene,tour){
 if(!tour||tour._doors)return;tour._doors=true;
 var P=tour.path,L=tour.lens,seg=[];
 for(var i=1;i<P.length;i++){if(L[i-1]>tour.underLen+1)break;seg.push([P[i-1],P[i]]);}
 if(!seg.length)return;
 var cross=[],ray=new THREE.Ray(),hit=new THREE.Vector3(),box=new THREE.Box3(),sb=new THREE.Box3();
 seg.forEach(function(sg){sb.expandByPoint(sg[0]);sb.expandByPoint(sg[1]);});sb.expandByScalar(3);
 scene.updateMatrixWorld(true);var todo=[];
 scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.visible||!m.geometry||!m.geometry.attributes.position)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
  if(box.isEmpty()||box.max.y>3.5||!box.intersectsBox(sb))return;
  if(box.max.y-box.min.y<1.2)return; // floors, ceilings, low kerbs
  todo.push(m);});
 todo.forEach(function(m){
  var g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,pos=g.attributes.position,mw=m.matrixWorld,pts=[],T=[];
  for(var k=0;k<pos.count;k++)pts.push(new THREE.Vector3().fromBufferAttribute(pos,k).applyMatrix4(mw));
  var hits=[];
  seg.forEach(function(sg){var d=sg[1].clone().sub(sg[0]),len=d.length();if(len<1e-3)return;d.divideScalar(len);
   [1.0,1.8].forEach(function(h){ray.origin.copy(sg[0]).setY(sg[0].y+h);ray.direction.copy(d).setY((sg[1].y-sg[0].y)/len).normalize();
    for(var k=0;k+2<pts.length;k+=3)if(ray.intersectTriangle(pts[k],pts[k+1],pts[k+2],false,hit)&&hit.distanceTo(ray.origin)<=len+0.01){
     if(!hits.some(function(q){return q.p.distanceTo(hit)<1;}))hits.push({p:hit.clone(),y:sg[0].y});if(!UG_CAMFIX)break;}});}); // every crossing (a hairpin crosses a ribbon twice)
  // corridor wall standing in the walkway itself (where the route turns
  // back in a dead end, one leg's wall crosses the other leg): carve a
  // 3 m lane along the walk through it, so neither the walker nor the
  // camera behind passes through it (trial first, UG_CAMFIX)
  var lane=UG_CAMFIX&&m.userData.ugWall;
  if(!hits.length&&!lane)return;
  function laneD(c){var best=1e9,by=0;for(var j=0;j<seg.length;j++){var a=seg[j][0],b=seg[j][1],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
   var u=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.z-a.z)*dz)/l2)),d=Math.hypot(c.x-a.x-dx*u,c.z-a.z-dz*u);if(d<best){best=d;by=a.y+(b.y-a.y)*u;}}
   return[best,by];}
  ugCutMesh(m,g,function(c){for(var j=0;j<hits.length;j++){var q=hits[j];
   if(Math.hypot(c.x-q.p.x,c.z-q.p.z)<1.8&&c.y<q.y+2.6)return 2;
   if(Math.hypot(c.x-q.p.x,c.z-q.p.z)<6&&c.y<q.y+5)return 1;}
   if(lane){var ld=laneD(c);if(c.y<ld[1]+2.8){if(ld[0]<1.5)return 2;if(ld[0]<4)return 1;}}
   return 0;});});}
// Rebuild m's geometry without the triangles where where(centroid) is 2;
// split big triangles where it is 1 so the cut has a clean edge.
function ugCutMesh(m,g,where){
 var pos=g.attributes.position,uv=g.attributes.uv,mw=m.matrixWorld,out=[],ouv=[],cut=false;
 function emit(a,b,c,depth){
  var cen=a.w.clone().add(b.w).add(c.w).divideScalar(3),wv=where(cen);
  var big=Math.max(a.w.distanceTo(b.w),b.w.distanceTo(c.w),c.w.distanceTo(a.w));
  if(wv&&big>0.7&&depth<12){
   var e=[[a,b,c],[b,c,a],[c,a,b]].sort(function(p,q){return q[0].w.distanceTo(q[1].w)-p[0].w.distanceTo(p[1].w);})[0];
   var mid={l:e[0].l.clone().lerp(e[1].l,0.5),w:e[0].w.clone().lerp(e[1].w,0.5),u:e[0].u?e[0].u.clone().lerp(e[1].u,0.5):null};
   emit(e[0],mid,e[2],depth+1);emit(mid,e[1],e[2],depth+1);return;}
  if(wv===2){cut=true;return;}
  [a,b,c].forEach(function(p){out.push(p.l.x,p.l.y,p.l.z);if(uv)ouv.push(p.u.x,p.u.y);});}
 for(var k=0;k+2<pos.count;k+=3){var q=[];
  for(var j=0;j<3;j++){var l=new THREE.Vector3().fromBufferAttribute(pos,k+j);
   q.push({l:l,w:l.clone().applyMatrix4(mw),u:uv?new THREE.Vector2().fromBufferAttribute(uv,k+j):null});}
  emit(q[0],q[1],q[2],0);}
 if(!cut)return false;
 var ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(out,3));
 if(uv)ng.setAttribute('uv',new THREE.Float32BufferAttribute(ouv,2));ng.computeVertexNormals();
 m.geometry=ng;return true;}
// Hide small parts that stand between the follow camera and the arrow
// (2026-12-16: columns of the gate halls, escalator handrails and newel
// caps in the JR concourse, cut-out people, gate rows), the way games
// fade what is between the camera and the player. Candidates: meshes
// near the route up to 14 m across, or thin flat walls up to 100 m (gate
// hall walls; also when the camera brushes them); corridor wall ribbons stay and are kept clear by the
// camera trail (ugSafeBack). A part comes back once the line has been
// clear of it for half a second.
function ugSightHide(scene,cam,on,gen,head){ // walk camera: hide what stands between it and the arrow, or what it brushes
 var S=ugSightHide;
 if(!on||gen!==S._gen){(S._hid||[]).forEach(function(m){m.visible=true;});S._hid=[];S._c=null;S._at=null;S._all=null;S._gen=gen;if(!on)return;}
 S._n=(S._n||0)+1;
 function triOf(m){var pos=m.geometry.attributes.position,ix=m.geometry.index,nv=ix?ix.count:pos.count,out=[];
  for(var q=0;q+2<nv;q+=3){var T=new THREE.Triangle();
   T.a.fromBufferAttribute(pos,ix?ix.getX(q):q).applyMatrix4(m.matrixWorld);
   T.b.fromBufferAttribute(pos,ix?ix.getX(q+1):q+1).applyMatrix4(m.matrixWorld);
   T.c.fromBufferAttribute(pos,ix?ix.getX(q+2):q+2).applyMatrix4(m.matrixWorld);out.push(T);}
  return out;}
 // per-mesh facts, kept until the mesh moves or its geometry changes (a cut wall gets a new one)
 function info(m){var e=m.matrixWorld.elements,I=m.userData._sh;
  if(I&&I.g===m.geometry.id&&I.e0===e[0]&&I.e2===e[2]&&I.x===e[12]&&I.y===e[13]&&I.z===e[14])return I;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  var b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld),pos=m.geometry.attributes.position,ix=m.geometry.index;
  I={g:m.geometry.id,e0:e[0],e2:e[2],x:e[12],y:e[13],z:e[14],b:b,nv:ix?ix.count:pos.count,t:null,mid:null};
  var big=Math.max(b.max.x-b.min.x,b.max.z-b.min.z),sy=b.max.y-b.min.y,gs=new THREE.Vector3();m.geometry.boundingBox.getSize(gs);
  var gd=[gs.x,gs.y,gs.z].sort(function(a,c){return a-c;});
  I.flat=gd[0]<0.3&&I.nv<=6000&&(big<=100&&(sy>=1.5&&sy<=7||gd[1]<0.5)); // standing walls; long bars (handrails) at any slope
  I.ceil=gd[0]<0.3&&I.nv<=6000&&big<=200&&sy<1.5; // flat and level: a ceiling if it is over the arrow
  I.long=!!(m.userData.ugWall||m.userData.ugCeil)&&!I.flat&&I.nv<=60000; // passage walls and ceilings: only the part near the walk
  I.shaft=!!m.userData.ugShaft&&I.nv<=6000;I.small=big<=14;
  m.userData._sh=I;return I;}
 if(!S._c||S._n%45===0||!S._at||S._at.distanceTo(head)>20){ // rebuild every 45 frames or 20 m (the walk is fast)
  S._c=[];S._at=head.clone();scene.updateMatrixWorld(true);
  var near=new THREE.Box3().setFromCenterAndSize(head,new THREE.Vector3(100,60,100)),cc=new THREE.Vector3();
  if(!S._all||S._n-S._allN>300){S._all=[];S._allN=S._n; // the meshes to look at, listed now and then (the scene can grow)
   scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.geometry||!m.geometry.attributes.position)return;
    for(var o=m;o;o=o.parent)if(o===pulse)return;S._all.push(m);});}
  S._all.forEach(function(m){if(!m.parent||!m.geometry||!m.geometry.attributes.position)return;
   var I=info(m);if(I.b.isEmpty()||!I.b.intersectsBox(near))return;
   // a passage ceiling or stair cover goes only once the arrow climbs:
   // hidden while the walk is still level, the top third of the screen
   // went black (tour shots 2026-12-17)
   if((m.userData.ugCeil||m.userData.ugShaft)&&tour&&tour.phase==='follow'&&head.y<DEPTH+1.5)return;
   var c={m:m,I:I,b:I.b,h:S._hid.indexOf(m)>=0,clr:0,s:0,t:null};
   if(I.long){if(!I.t){I.t=triOf(m);I.mid=I.t.map(function(T){return T.getMidpoint(new THREE.Vector3());});}
    var wb=new THREE.Box3();c.t=[];for(var q=0;q<I.t.length;q++)if(I.mid[q].distanceTo(head)<60){var T=I.t[q];c.t.push(T);wb.expandByPoint(T.a).expandByPoint(T.b).expandByPoint(T.c);}
    if(!c.t.length)return;c.b=wb;c.s=2;}
   else if(I.flat||I.shaft||I.ceil&&I.b.min.y>head.y-0.5){if(!I.t)I.t=triOf(m);c.t=I.t;c.s=2;} // ceilings over the arrow: the exit climbs through them
   else if(I.small)c.s=1; // small things: their box
   S._c.push(c);});}
 var A=cam.position,dir=head.clone().sub(A),len=dir.length();if(len<0.3)return;dir.multiplyScalar(1/len);
 var ray=new THREE.Ray(A.clone(),dir),hp=new THREE.Vector3();
 for(var i=0;i<S._c.length;i++){var c=S._c[i],hit=false,bd=c.b.distanceToPoint(A);
  if(c.s===2&&bd<len+0.5){if(ray.intersectsBox(c.b))for(var j=0;j<c.t.length&&!hit;j++){var T=c.t[j];
    if(ray.intersectTriangle(T.a,T.b,T.c,false,hp)&&hp.distanceTo(A)<=len)hit=true;}}
  else if(c.s===1&&bd<len)hit=!!ray.intersectBox(c.b,hp)&&hp.distanceTo(A)<=len;
  if(!hit&&bd<0.45&&c.I.nv<=20000){ // the camera brushing anything (the near plane would cut it open)
   var tt=c.t||c.I.t||(c.I.t=triOf(c.m));
   for(var j2=0;j2<tt.length&&!hit;j2++)if(tt[j2].closestPointToPoint(A,hp).distanceTo(A)<0.45)hit=true;}
  if(hit){c.clr=0;if(c.m.visible){c.m.visible=false;c.h=true;S._hid.push(c.m);}}
  else if(c.h&&++c.clr>15){c.m.visible=true;c.h=false;var k=S._hid.indexOf(c.m);if(k>=0)S._hid.splice(k,1);}}}
function ugBumpHide(scene,cam,on,gen){
 var S=ugBumpHide;
 if(!on||gen!==S._gen){(S._hid||[]).forEach(function(m){m.visible=true;});S._hid=[];S._c=null;S._gen=gen;if(!on)return;}
 S._n=(S._n||0)+1;
 if(!S._c||S._n%45===0){S._c=[];var box=new THREE.Box3();scene.updateMatrixWorld(true);
  scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.geometry||!m.geometry.attributes.position)return;
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
   if(box.isEmpty()||box.max.y>3||box.min.y<DEPTH-3)return;
   if(Math.max(box.max.x-box.min.x,box.max.z-box.min.z)>4.5)return; // walls, floors, ceilings stay
   S._c.push({m:m,b:box.clone(),h:S._hid.indexOf(m)>=0});});}
 var p=cam.position;
 for(var i=0;i<S._c.length;i++){var c=S._c[i],d=c.b.distanceToPoint(p);
  if(d<0.5&&c.m.visible){c.m.visible=false;c.h=true;S._hid.push(c.m);}
  else if(c.h&&d>1.5){c.m.visible=true;c.h=false;var k=S._hid.indexOf(c.m);if(k>=0)S._hid.splice(k,1);}}}
function ugRiseHide(scene,cam,on,head){
 var S=ugRiseHide;
 if(!on){if(S._on){(S._hid||[]).forEach(function(m){m.visible=true;});S._hid=null;S._c=null;S._prev=null;S._on=false;}return;}
 if(!S._on){S._on=true;S._hid=[];S._prev=cam.position.clone();S._y0=cam.position.y;S._c=[];
  var box=new THREE.Box3();scene.updateMatrixWorld(true);
  scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.visible||!m.geometry||!m.geometry.attributes.position)return;
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
   // overhead, below the street: not floors, walls or pillars, not buildings
   if(box.isEmpty()||box.min.y<DEPTH+1.5||box.max.y>3)return;
   var pos=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:pos.count;
   if(n>60000)return;
   var t=[],v=new THREE.Vector3();
   for(var k=0;k<n;k++){v.fromBufferAttribute(pos,ix?ix.getX(k):k).applyMatrix4(m.matrixWorld);t.push(v.clone());}
   S._c.push({m:m,b:box.clone().expandByScalar(1.5),t:t});});
  return;}
 var p=S._prev,d=cam.position.clone().sub(p),len=d.length();
 S._prev=cam.position.clone();
 function cast(o,dir,far){
  var ray=new THREE.Ray(o,dir),hit=new THREE.Vector3(),seg=new THREE.Box3().setFromPoints([o,o.clone().addScaledVector(dir,far)]);
  for(var i=0;i<S._c.length;i++){var c=S._c[i];if(!c.m.visible||!c.b.intersectsBox(seg))continue;
   for(var k=0;k+2<c.t.length;k+=3){
    if(ray.intersectTriangle(c.t[k],c.t[k+1],c.t[k+2],false,hit)&&hit.distanceTo(o)<=far){
     c.m.visible=false;S._hid.push(c.m);break;}}}}
 if(len>1e-4&&len<20)cast(p,d.divideScalar(len),len+1.2);
 // once the camera has started up, also what stands between it and the
 // arrow climbing ahead of it (the stair cover, 2026-12-16)
 if(head&&cam.position.y>S._y0+0.3){var hd=head.clone().setY(head.y+1).sub(cam.position),hl=hd.length();
  if(hl>0.1)cast(cam.position.clone(),hd.divideScalar(hl),hl);}}
function makeArrow(){
 var geo=chevronGeo(),g=new THREE.Group();
 // soft elongated light trail under the dart
 var trail=new THREE.Mesh(new THREE.PlaneGeometry(8,72),
  new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:0.10,
   blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 trail.geometry.rotateX(-Math.PI/2);trail.position.set(0,-1.4,-38);trail.renderOrder=10;
 g.add(trail);
 // trailing ghost chevrons
 [[-26,0.30,0.78],[-46,0.14,0.58]].forEach(function(cfg){
  var ghost=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
   opacity:cfg[1],blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
  ghost.position.set(0,-0.8,cfg[0]);ghost.scale.set(cfg[2],1,cfg[2]);ghost.renderOrder=11;
  g.add(ghost);});
 // thin dark-gold edge for definition
 var edge=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
  opacity:0.85,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 edge.scale.set(1.22,1,1.05);edge.position.y=-0.5;edge.renderOrder=11;g.add(edge);
 var core=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
  depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 core.renderOrder=12;g.add(core);
 return g;}
function pointArrow(dir){
 if(!pulse||!dir)return;
 var dx=dir.x,dz=dir.z;
 if(Math.hypot(dx,dz)<0.30)return; // rising through exit: keep heading
 pulse.rotation.y=Math.atan2(dx,dz);}
function angleLerp(a,b,f){
 var d=(b-a)%(Math.PI*2);
 if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;
 return a+d*f;}
// Underground corridor interior, built along the selected route only.
// It fades in while the camera zooms down into the passage and fades out
// as the arrow rises through the exit. The ceiling/walls stay translucent
// so the buildings above remain visible: a cross-section of the city.
function cMat(mat,base){mat.transparent=true;mat.opacity=0;mat.depthTest=false;
 mat.userData.baseOpacity=base;corridorMats.push(mat);return mat;}
// Pole Town shop fronts (critique 2026-12-17: "no shops along the passage").
// Names and order come from the official floor map (POLE_SHOPS); the map has
// no metres, so the shops are spread evenly between the north end (south edge
// of Odori Park) and the Susukino concourse, leaving the cross passages and
// exits at the block corners open. No photos: plain lit fronts and name bands.
var _poleShopTex=null;
function poleShopTex(){
 if(_poleShopTex)return _poleShopTex;
 var names=POLE_SHOPS.W.concat(POLE_SHOPS.E),RH=48,rows=Math.ceil(names.length/2),H=64;
 while(H<rows*RH)H*=2;
 var cells=[];
 var sign=canvasTex(1024,H,function(g){
  g.fillStyle='#24221f';g.fillRect(0,0,1024,H);
  g.textAlign='center';g.textBaseline='middle';
  names.forEach(function(nm,i){var cx=(i%2)*512,cy=Math.floor(i/2)*RH;
   g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(cx,cy+RH-3,512,3);
   var fs=30;g.font='700 '+fs+'px sans-serif';
   while(g.measureText(nm).width>470&&fs>12){fs-=2;g.font='700 '+fs+'px sans-serif';}
   g.fillStyle='#f6f1e6';g.fillText(nm,cx+256,cy+RH/2+1);
   cells.push([cx/1024,1-(cy+RH)/H,(cx+512)/1024,1-cy/H]);});});
 var glass=canvasTex(512,128,function(g){ // lit front, same look as the pole walls
  var gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#ffe9c4');gr.addColorStop(1,'#d8b98a');
  g.fillStyle=gr;g.fillRect(0,0,512,128);
  var cols=['#e86a1e','#c04a3a','#2e7a8e','#c8a028','#5e8e5e','#7a5a9e'],k=7;
  function rnd(){k=(k*16807)%2147483647;return k/2147483647;}
  g.fillStyle='rgba(90,64,40,0.55)';for(var r=0;r<3;r++)g.fillRect(0,34+r*30,512,5);
  g.globalAlpha=0.55;for(var r2=0;r2<3;r2++)for(var x=6;x<506;){var w=8+rnd()*18;
   g.fillStyle=cols[Math.floor(rnd()*cols.length)];g.fillRect(x,14+r2*30,w,18);x+=w+4+rnd()*10;}
  g.globalAlpha=1;g.fillStyle='rgba(70,48,28,0.35)';g.fillRect(0,104,512,24);
  g.fillStyle='rgba(40,34,28,0.9)';for(var m=0;m<512;m+=128)g.fillRect(m,0,5,128);
  g.fillStyle='rgba(255,255,255,0.28)';g.beginPath();g.moveTo(60,128);g.lineTo(200,0);g.lineTo(250,0);g.lineTo(110,128);g.closePath();g.fill();});
 glass.wrapS=THREE.RepeatWrapping;
 _poleShopTex={sign:sign,glass:glass,cells:cells,nW:POLE_SHOPS.W.length};
 return _poleShopTex;}
function drawPoleShops(grp,rp,rw){
 var T=poleShopTex(),Z0=-40,Z1=340,GAP=7,cuts=[N.nan1[1],N.nan2[1],N.tanuki[1],N.nan3[1]];
 var iv=[],a=Z0;cuts.forEach(function(c){iv.push([a,c-GAP]);a=c+GAP;});iv.push([a,Z1]);
 var L=iv.reduce(function(t,v){return t+v[1]-v[0];},0);
 function atLen(t){for(var i=0;i<iv.length;i++){var d=iv[i][1]-iv[i][0];if(t<=d)return iv[i][0]+t;t-=d;}return Z1;}
 function wallAt(z){for(var i=0;i+1<rp.length;i++){var A=rp[i],B=rp[i+1];
   if((z-A[1])*(z-B[1])>0||A[1]===B[1])continue;
   if(Math.abs(B[0]-A[0])>0.3*Math.abs(B[1]-A[1]))continue;
   var t=(z-A[1])/(B[1]-A[1]);return{x:A[0]+(B[0]-A[0])*t,hw:rw[i]+(rw[i+1]-rw[i])*t};}
  return null;}
 var G={g:[],gu:[],s:[],su:[],f:[]};
 function q(arr,uv,x,y0,y1,za,zb,u){arr.push(x,y0,za,x,y0,zb,x,y1,zb,x,y0,za,x,y1,zb,x,y1,za);
  if(uv)uv.push(u[0],u[1],u[2],u[1],u[2],u[3],u[0],u[1],u[2],u[3],u[0],u[3]);}
 [['W',-1,0],['E',1,T.nW]].forEach(function(sd){
  var list=POLE_SHOPS[sd[0]],n=list.length,span=L/n;
  for(var k=0;k<n;k++){
   var za=atLen(k*span),zb=atLen((k+1)*span);
   if(zb-za<span*0.6)continue; // straddles a corner gap
   var zc=(za+zb)/2,w0=wallAt(za+0.3),w1=wallAt(zb-0.3),wc=wallAt(zc);
   if(!w0||!w1||!wc)continue; // this route does not run past it
   var x=wc.x+sd[1]*(wc.hw+0.22),p0=za+0.25,p1=zb-0.25,c=T.cells[sd[2]+k];
   q(G.g,G.gu,x,DEPTH+0.15,DEPTH+2.55,p0,p1,[0,0,(p1-p0)/7,1]);
   q(G.s,G.su,x-sd[1]*0.02,DEPTH+2.62,DEPTH+3.22,p0,p1,
    sd[1]<0?[c[2],c[1],c[0],c[3]]:[c[0],c[1],c[2],c[3]]);
   q(G.f,null,x-sd[1]*0.03,DEPTH+0.15,DEPTH+3.3,za-0.25,za+0.25);}});
 function mesh(pos,uv,mat){if(!pos.length)return;var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  if(uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  var m=new THREE.Mesh(geo,mat);m.renderOrder=9;m.frustumCulled=false;m.userData.poleShops=true;grp.add(m);}
 mesh(G.g,G.gu,cMat(new THREE.MeshBasicMaterial({map:T.glass,depthWrite:false,side:THREE.DoubleSide}),0.96));
 mesh(G.s,G.su,cMat(new THREE.MeshBasicMaterial({map:T.sign,depthWrite:false,side:THREE.DoubleSide}),0.97));
 mesh(G.f,null,cMat(new THREE.MeshBasicMaterial({color:0x4f4a44,depthWrite:false,side:THREE.DoubleSide}),0.97));}

// Aurora Town / Apia shop fronts, same look as drawPoleShops: lit front +
// dark band with the real name in white. axis 'x': shops run west-east
// (Aurora, lists N/S); axis 'z': north-south (Apia, lists W/E).
var _shopTexCache={};
function shopFrontTex(key,lists){
 if(_shopTexCache[key])return _shopTexCache[key];
 var names=[],offs={};
 lists.forEach(function(l){offs[l[0]]=names.length;names=names.concat(l[2]);});
 var RH=48,rows=Math.ceil(names.length/2),H=64;while(H<rows*RH)H*=2;
 var cells=[];
 var sign=canvasTex(1024,H,function(g){
  g.fillStyle='#24221f';g.fillRect(0,0,1024,H);
  g.textAlign='center';g.textBaseline='middle';
  names.forEach(function(nm,i){var cx=(i%2)*512,cy=Math.floor(i/2)*RH;
   g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(cx,cy+RH-3,512,3);
   var fs=30;g.font='700 '+fs+'px sans-serif';
   while(g.measureText(nm).width>470&&fs>12){fs-=2;g.font='700 '+fs+'px sans-serif';}
   g.fillStyle='#f6f1e6';g.fillText(nm,cx+256,cy+RH/2+1);
   cells.push([cx/1024,1-(cy+RH)/H,(cx+512)/1024,1-cy/H]);});});
 var T={sign:sign,glass:poleShopTex().glass,cells:cells,offs:offs};
 _shopTexCache[key]=T;return T;}
function drawShopFronts(grp,key,axis,lists,a0,a1,cuts,wallAt,frontOff){
 var T=shopFrontTex(key,lists),GAP=6;
 var iv=[],a=a0;cuts.forEach(function(c){iv.push([a,c-GAP]);a=c+GAP;});iv.push([a,a1]);
 var L=iv.reduce(function(t,v){return t+v[1]-v[0];},0);
 function atLen(t){for(var i=0;i<iv.length;i++){var d=iv[i][1]-iv[i][0];if(t<=d)return iv[i][0]+t;t-=d;}return a1;}
 var G={g:[],gu:[],s:[],su:[],f:[]};
 function q(arr,uv,fixed,y0,y1,pa,pb,u){
  var A=axis==='x'?[pa,fixed]:[fixed,pa],B=axis==='x'?[pb,fixed]:[fixed,pb];
  arr.push(A[0],y0,A[1],B[0],y0,B[1],B[0],y1,B[1],A[0],y0,A[1],B[0],y1,B[1],A[0],y1,A[1]);
  if(uv)uv.push(u[0],u[1],u[2],u[1],u[2],u[3],u[0],u[1],u[2],u[3],u[0],u[3]);}
 lists.forEach(function(sd){
  var list=sd[2],n=list.length,span=L/n;
  for(var k=0;k<n;k++){
   var pa=atLen(k*span),pb=atLen((k+1)*span);
   if(pb-pa<span*0.55){ // straddles a junction gap: keep the larger piece
    var mid=(pa+pb)/2;
    if(cuts.some(function(c){return Math.abs(mid-c)<GAP+span/2;})){
     var c0=cuts.reduce(function(m,c){return Math.abs(c-mid)<Math.abs(m-mid)?c:m;},cuts[0]);
     if(mid<c0)pb=c0-GAP;else pa=c0+GAP;}
    if(pb-pa<1.2)continue;}
   var pc=(pa+pb)/2,wc=wallAt(pc);if(!wc)continue;
   var fixed=wc.c+sd[1]*(wc.hw+(frontOff==null?0.22:frontOff)),p0=pa+0.25,p1=pb-0.25,c=T.cells[T.offs[sd[0]]+k];
   // text reads from the passage: flip u on the wall whose reading
   // direction runs against the axis (south wall / west wall)
   var flip=(axis==='x'&&sd[1]>0)||(axis==='z'&&sd[1]<0);
   q(G.g,G.gu,fixed,DEPTH+0.15,DEPTH+2.55,p0,p1,[0,0,(p1-p0)/7,1]);
   q(G.s,G.su,fixed-sd[1]*0.02,DEPTH+2.62,DEPTH+3.22,p0,p1,
    flip?[c[2],c[1],c[0],c[3]]:[c[0],c[1],c[2],c[3]]);
   q(G.f,null,fixed-sd[1]*0.03,DEPTH+0.15,DEPTH+3.3,pa-0.25,pa+0.25);}});
 function mesh(pos,uv,mat){if(!pos.length)return;var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  if(uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  var m=new THREE.Mesh(geo,mat);m.renderOrder=9;m.frustumCulled=false;m.userData.poleShops=true;grp.add(m);}
 mesh(G.g,G.gu,cMat(new THREE.MeshBasicMaterial({map:T.glass,depthWrite:false,side:THREE.DoubleSide}),0.96));
 mesh(G.s,G.su,cMat(new THREE.MeshBasicMaterial({map:T.sign,depthWrite:false,side:THREE.DoubleSide}),0.97));
 mesh(G.f,null,cMat(new THREE.MeshBasicMaterial({color:0x4f4a44,depthWrite:false,side:THREE.DoubleSide}),0.97));}
function drawAuroraShops(grp,rp,rw){
 function wallAt(x){for(var i=0;i+1<rp.length;i++){var A=rp[i],B=rp[i+1];
   if((x-A[0])*(x-B[0])>0||A[0]===B[0])continue;
   var t=(x-A[0])/(B[0]-A[0]);return{c:A[1]+(B[1]-A[1])*t,hw:rw[i]+(rw[i+1]-rw[i])*t};}
  return null;}
 // Aurora pillars (1.6m sq at hw-1.15) hid the fronts recessed at
 // hw+0.22, 0.08m in front of the wall (hw+0.3): bring the fronts to
 // hw-1.85, 0.10m behind the pillar passage-side face (hw-1.95) and
 // 2.15m in front of the wall, so fronts and names read from the
 // passage between the pillars (scene_headless: aurora front meshes
 // x130-389, sign band y DEPTH+2.62..3.22).
 drawShopFronts(grp,'aurora','x',[['N',-1,AURORA_SHOPS.N],['S',1,AURORA_SHOPS.S]],
  N.odori[0]+30,N.aurora1[0]-24,[N.aurora3[0],N.aurora2[0]],wallAt,-1.85);}
function drawApiaShops(grp,rp,rw){
 // Apia B1: only along the drawn Apia passage (JR station to the Apia
 // node and on to where the passage meets the concourse), on its real
 // walls, leaving the hotel branch at the Apia node open. The 30 m wide
 // subway concourse south of it has no shop walls. The passage is
 // about 100 m, so fronts are kept at least 2.6 m wide and the names
 // are taken evenly from each official list, keeping their order.
 function wallAt(z){for(var i=0;i+1<rp.length;i++){var A=rp[i],B=rp[i+1];
   if((z-A[1])*(z-B[1])>0||A[1]===B[1])continue;
   if(Math.abs(B[0]-A[0])>0.3*Math.abs(B[1]-A[1]))continue;
   var t=(z-A[1])/(B[1]-A[1]);return{c:A[0]+(B[0]-A[0])*t,hw:rw[i]+(rw[i+1]-rw[i])*t};}
  return null;}
 var zs=rp.map(function(p){return p[1];}),a0=Math.min.apply(null,zs)+7,a1=Math.max.apply(null,zs)-7;
 var cuts=N.apia[1]>a0+8&&N.apia[1]<a1-8?[N.apia[1]]:[],n=Math.floor((a1-a0-12*cuts.length)/2.6);
 function pick(l){if(l.length<=n)return l;var o=[];for(var k=0;k<n;k++)o.push(l[Math.floor(k*l.length/n)]);return o;}
 drawShopFronts(grp,'apia'+n,'z',[['W',-1,pick(APIA_SHOPS.W)],['E',1,pick(APIA_SHOPS.E)]],a0,a1,cuts,wallAt);}
function offsetRibbon(pts,offset,width,y,mat,uvK){
 var pos=[],idx=[],uv=[];
 for(var i=0;i<pts.length;i++){
  var p=pts[i],q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];
  var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln;
  var off=Array.isArray(offset)?offset[i]:offset;
  var wid=Array.isArray(width)?width[i]:width;
  var yy=Array.isArray(y)?y[i]:y;
  var cx=p[0]+nx*off,cz=p[1]+nz*off;
  pos.push(cx+nx*wid/2,yy,cz+nz*wid/2,cx-nx*wid/2,yy,cz-nz*wid/2);
  uv.push(i*(uvK||0.55),1,i*(uvK||0.55),0);
  if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 g.computeVertexNormals();return new THREE.Mesh(g,mat);}
function wallRibbon(pts,offset,y0,y1,mat){
 var pos=[],idx=[],uv=[];
 for(var i=0;i<pts.length;i++){
  var p=pts[i],q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];
  var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln;
  var off=Array.isArray(offset)?offset[i]:offset;
  var yy1=Array.isArray(y1)?y1[i]:y1;
  pos.push(p[0]+nx*off,y0,p[1]+nz*off,p[0]+nx*off,yy1,p[1]+nz*off);
  uv.push(i*0.7,0,i*0.7,1);
  if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 g.computeVertexNormals();var wm=new THREE.Mesh(g,mat);wm.userData.wall=1;return wm;} // wall: headless wall-crossing check
var SEG_STYLE={
 apia:{half:7,wall:'#e7decb',floorA:'#dcc9a8',floorB:'#cdb894',ceil:'#f1ebdd',shop:1,sign:['#c8552e','#2e6e8e','#c8a028','#5e8e4e','#8e4e7a']},
 // Chi-ka-ho: 20m wide = 12m walkway + 4m rest space each side (official)
 // Namboku Line Sapporo station concourse (official station map + owner's
 // photos): wide, white slatted ceiling, white round columns, cream floor
 sapporoConc:{half:15,wall:'#ece8df',floorA:'#d9d1bf',floorB:'#cfc6b2',ceil:'#e8e5de',shop:0,chikaho:1,stn:1,sign:['#2f6f9e','#3e8a6a','#c89a2a']},
 chikaho:{half:10,wall:'#ebe3d4',floorA:'#c9bfae',floorB:'#c1b6a4',ceil:'#ddd5c6',shop:0,chikaho:1,sign:['#2f6f9e','#c8553a','#3e8a6a','#c89a2a','#7a5a9e']},
 aurora:{half:6.5,wall:'#54483a',floorA:'#97836a',floorB:'#7a6852',ceil:'#2e2a24',shop:1,sign:['#b85a30','#386e7a','#c09a30','#6e8a4e']},
 gallery500:{half:4.5,wall:'#ebe8e2',floorA:'#cfc9bf',floorB:'#c5beb3',ceil:'#d9d5cd',shop:0,sign:['#8a3b2a','#3a3a3a']},
 busConc:{half:5.5,wall:'#ece6ec',floorA:'#d9d0d8',floorB:'#cec4cd',ceil:'#ddd8df',shop:0,sign:['#e8862e','#e8862e','#c89a2a']},
 tohoConc:{half:5,wall:'#e6e4df',floorA:'#cfcac0',floorB:'#c3bdb2',ceil:'#dcdad4',shop:0,sign:['#2a8fc8','#2a8fc8','#c89a2a']},
 // Pole Town (owner's video + entrance photos): bright cream passage,
 // white ceiling with light panels, cream tile floor with dark border
 // strips, orange POLE TOWN letters over glass doors at both ends.
 pole:{half:5.5,wall:'#e9e1d2',floorA:'#e8dfcc',floorB:'#dccfb4',ceil:'#f4f0e6',shop:1,pole:1,sign:['#e86a1e','#c04a3a','#2e7a8e','#c8a028','#5e8e5e','#7a5a9e']},
 odoriSta:{half:8,wall:'#46505a',floorA:'#8a929a',floorB:'#6e767e',ceil:'#2c3238',shop:0,sign:['#3e6e9e']},
 nishi2:{half:4,wall:'#ece8df',floorA:'#d9d1bf',floorB:'#cfc6b2',ceil:'#e8e5de',shop:0,sign:['#e65aa0','#3e8a6a']},
 namboku:{half:6,wall:'#44504a',floorA:'#87928a',floorB:'#6b766e',ceil:'#2a322e',shop:0,sign:['#2e7a4e']}};
function canvasTex(w,h,draw){var cv=document.createElement('canvas');cv.width=w;cv.height=h;
 draw(cv.getContext('2d'),w,h);var t=new THREE.CanvasTexture(cv);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
// Chi-ka-ho hanging sign (owner's photos): black band the full width
// of the passage, white direction text with an arrow, station pictogram.
function chikahoSignTex(st,ex){
 var ja=CFG.lang==='ja';
 return canvasTex(2048,128,function(g){
  g.fillStyle='#14161a';g.fillRect(0,0,2048,128);
  g.fillStyle='#2a2d33';g.fillRect(0,0,2048,6);g.fillRect(0,122,2048,6);
  g.fillStyle='#ffffff';g.beginPath();
  g.moveTo(820,26);g.lineTo(850,62);g.lineTo(832,62);g.lineTo(832,104);g.lineTo(808,104);g.lineTo(808,62);g.lineTo(790,62);g.closePath();g.fill();
  g.textAlign='left';g.font='800 60px sans-serif';g.fillText(st+(L3('方面','方向')),880,80);
  g.font='600 22px sans-serif';g.fillStyle='#c8ccd2';g.fillText('Sapporo Ekimae-dori Underground Walkway',882,110);
  g.fillStyle='#2e9e5e';g.fillRect(300,30,64,64);g.fillStyle='#2f6fd0';g.fillRect(372,30,64,64);
  g.fillStyle='#ffffff';g.font='700 34px sans-serif';g.fillText(L3('地下鉄','地鐵'),456,74);
  if(ex){g.fillStyle='#d9e05a';g.font='800 50px sans-serif';g.fillText(ex,1420,80);}});}
// Station wall: white panels, lit ad boxes, a band of route colours.
function stationWallTex(st){
 return canvasTex(1024,256,function(g){
  g.fillStyle=st.wall;g.fillRect(0,0,1024,256);
  g.fillStyle='rgba(0,0,0,0.12)';for(var q=0;q<=16;q++)g.fillRect(q*64,0,2,256);
  for(var b=0;b<4;b++){var x=b*256;
   if(b%2===0){g.fillStyle='#f8f6f0';g.fillRect(x+48,40,160,140);
    var gr=g.createLinearGradient(x+56,48,x+200,172);gr.addColorStop(0,st.sign[b%st.sign.length]);
    gr.addColorStop(1,'#f2ead8');g.fillStyle=gr;g.fillRect(x+56,48,144,124);}}
  g.fillStyle='#2e9e5e';g.fillRect(0,206,1024,8);g.fillStyle='#3a7bd5';g.fillRect(0,214,1024,8);
  g.fillStyle='#a8a39a';g.fillRect(0,236,1024,20);});}
// Namboku Line Sapporo station concourse, laid out from the official
// station map (Sapporo City Transportation Bureau, sent by the owner
// 2026-12-10). Map pixels -> this map: z=-760+(y-770)*0.209 (exit 2 at
// the north end, exit 11 = start of Chi-ka-ho at the south end),
// x=100+(x-320)*0.209. Exits 4/5 are closed since 2024-08-03 (map note).
var STN_EXITS=[
 {n:3,y:935,side:-1,ja:'北4条西4丁目 伊藤・加藤共同ビル',zh:'北4條西4丁目'},
 {n:6,y:990,side:-1,ja:'北4条西4丁目 伊藤ビル',zh:'北4條西4丁目 伊藤大樓'},
 {n:8,y:1095,side:-1,ja:'札幌国際ビル・北海道林業会館',zh:'札幌國際大樓'},
 {n:4,y:930,side:1,ja:'閉鎖中（2024年8月3日から）',zh:'封閉中（2024年8月3日起）',closed:1},
 {n:5,y:1000,side:1,ja:'閉鎖中（2024年8月3日から）',zh:'封閉中（2024年8月3日起）',closed:1},
 {n:9,y:1320,side:1,ja:'ヒューリックスクエア札幌',zh:'Hulic Square札幌'},
 {n:10,y:1335,side:-1,ja:'北海道庁・D-LIFEPLACE札幌ビル',zh:'北海道廳・D-LIFEPLACE'}];
function stnZ(y){return ugZ(-760+(y-770)*0.209);}
// JR Sapporo station ground floor, placed at the start of this map's
// passage (the underground here is drawn schematically, so the hall sits
// over the route start rather than over the real station footprint).
// The tour starts at the West Gates: the gate line is the concourse's east
// wall (x=64), the walk heads west out of the lane, turns left (south) down
// the concourse and, just before the South Exit, takes the escalator on the
// right down to B1 (Apia side), then on to the subway.
var JR_PRE_RAW=[[61.4,0.3,-904.9],[57,0.3,-904.9],[53,0.3,-900.5],[53,0.3,-892],[47.5,0.3,-889.5],[44.9,0.3,-886.5],[44.9,DEPTH+0.3,-858.8],[48,DEPTH+0.3,-852],[100,DEPTH+0.3,-852]];
var JR_PRE=JR_PRE_RAW.map(function(q){return [q[0],q[1],ugZ(q[2])];});
// Hotels at the station itself (exit = the station): out of the West
// Gates, down the concourse and out of the South Exit onto the plaza,
// at ground level, east along the South Exit hall.
var JR_GROUND_RAW=JR_PRE_RAW.slice(0,4).concat([[57,0.3,-879],[64,0.3,-879],[104,0.3,-879]]); // south side, clear of balcony slabs; ends at East Mall / hotel entrance (official: south door, left, East Mall)
var JR_GROUND=JR_GROUND_RAW.map(function(q){return [q[0],q[1],ugZ(q[2])];});
function buildJrConcourse(grp0,direct){
 var ja=CFG.lang==='ja';
 // the hall is laid out in the old schematic numbers: shift it with the
 // rest of the station end (same offset ugZ applies north of JR)
 var grp=new THREE.Group();grp.position.z=ugZ(-845)+845;grp0.add(grp);
 function M(c,o,add){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide,
  blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),o===undefined?0.95:o);}
 function box(w,h,d,x,y,z,mat,ord){
  if(x&&typeof x==='object'){var t=mat;mat=x;x=y;y=z;z=t;} // (w,h,d,mat,x,y,z) order
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;grp.add(m);return m;}
 function plane(w,h,x,y,z,rx,ry,tex,o){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.DoubleSide}),o||0.97));
  m.rotation.set(rx||0,ry||0,0);m.position.set(x,y,z);m.renderOrder=10;grp.add(m);return m;}
 function sign(w,bg,fg,main,sub,arrow){return canvasTex(1024,Math.round(1024*0.14),function(g){
  var H=g.canvas.height;g.fillStyle=bg;g.fillRect(0,0,1024,H);
  g.fillStyle=fg;g.font='800 58px sans-serif';g.textAlign='left';
  if(arrow){g.font='800 70px sans-serif';g.fillText(arrow,26,H*0.66);g.font='800 58px sans-serif';}
  g.fillText(main,arrow?120:36,H*0.58,860);
  if(sub){g.font='600 24px sans-serif';g.fillText(sub,arrow?122:38,H*0.9,860);}});}
 // West Concourse (photos from アニキ, JR maps): out of the West Gates the
 // concourse runs north-south; turn south to the South Exit atrium (glass
 // wall, white stone sculpture at the Daimaru corner), then east along the
 // south hall to the escalator down to B1 (subway, Esta, Apia).
 var X0=40,XE=64,X1=118,Z0=-918,ZH=-886,Z1=-872,H=6.2,HA=10.5;
 var shadeL=new THREE.Vector3(0.35,0.8,0.5).normalize();
 function shaded(geo,col,o,ord,x,y,z,ry,sx,sy,sz){geo=geo.index?geo.toNonIndexed():geo;geo.computeVertexNormals();
  var n=geo.attributes.normal,c=new THREE.Color(col),cs=new Float32Array(n.count*3);
  for(var i=0;i<n.count;i++){var k=0.62+0.38*Math.max(0,n.getX(i)*shadeL.x+n.getY(i)*shadeL.y+n.getZ(i)*shadeL.z);
   cs[i*3]=c.r*k;cs[i*3+1]=c.g*k;cs[i*3+2]=c.b*k;}
  geo.setAttribute('color',new THREE.BufferAttribute(cs,3));
  var m=new THREE.Mesh(geo,cMat(new THREE.MeshBasicMaterial({vertexColors:true,depthWrite:false,side:THREE.DoubleSide}),o||0.97));
  m.position.set(x,y,z);m.rotation.y=ry||0;if(sx)m.scale.set(sx,sy,sz);m.renderOrder=ord||9;grp.add(m);return m;}
 function shop(x,z,ry,w,bg,fg,main,sub){ // shopfront on a wall: lit glass, sign band above
  plane(w,2.6,x,1.4,z,0,ry,canvasTex(256,128,function(g){
   var gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#f8ecd2');gr.addColorStop(1,'#dec9a4');
   g.fillStyle=gr;g.fillRect(0,0,256,128);
   var cols=['#b3121a','#2e5a44','#33505e','#c98a2e','#71563a','#54486b'];
   for(var sh=0;sh<3;sh++){g.fillStyle='rgba(110,84,54,0.55)';g.fillRect(8,44+sh*34,240,5);
    for(var it=0;it<10;it++){g.globalAlpha=0.55;g.fillStyle=cols[(it+sh*3)%6];
     g.fillRect(14+it*24,20+sh*34,16,22);g.globalAlpha=1;}}
   g.fillStyle='rgba(255,255,255,0.30)';g.beginPath();
   g.moveTo(30,128);g.lineTo(110,0);g.lineTo(150,0);g.lineTo(70,128);g.closePath();g.fill();
   g.fillStyle='rgba(70,58,44,0.9)';
   for(var i=0;i<=256;i+=51)g.fillRect(i,0,4,128);g.fillRect(0,0,256,5);g.fillRect(0,122,256,6);}),0.9);
  plane(w,0.75,x,3.2,z,0,ry,sign(w,bg,fg,main,sub));}
 function floorTex(rx,ry){var t=canvasTex(512,512,function(g){
  for(var i=0;i<8;i++)for(var j=0;j<8;j++){
   g.fillStyle=['#e0cdb0','#dbc5a4','#e4d2b6','#d8c09c'][(i*3+j*5)%4];
   g.fillRect(i*64,j*64,64,64);
   var gr=g.createLinearGradient(i*64,j*64,i*64+64,j*64+64);
   gr.addColorStop(0,'rgba(255,255,255,0.13)');gr.addColorStop(0.5,'rgba(255,255,255,0)');
   gr.addColorStop(1,'rgba(90,70,45,0.10)');g.fillStyle=gr;g.fillRect(i*64,j*64,64,64);}
  g.strokeStyle='rgba(110,100,82,0.55)';g.lineWidth=2;
  for(var k=0;k<=8;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64,512);g.stroke();
   g.beginPath();g.moveTo(0,k*64);g.lineTo(512,k*64);g.stroke();}
  for(var n=0;n<500;n++){g.fillStyle=n%3?'rgba(255,255,255,0.07)':'rgba(90,70,45,0.08)';
   g.fillRect((n*197)%512,(n*311)%512,3,3);}
  g.strokeStyle='rgba(110,100,82,0.35)';g.lineWidth=3;[-256,0,256].forEach(function(o){g.beginPath();g.moveTo(o,512);g.lineTo(o+512,0);g.stroke();});});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;}
 // floors: concourse strip and the south hall
 plane(XE-X0,ZH-Z0,(X0+XE)/2,0.05,(Z0+ZH)/2,-Math.PI/2,0,floorTex(4,6),0.98).renderOrder=6;
 plane(40.5-X0,Z1-ZH,(X0+40.5)/2,0.05,(ZH+Z1)/2,-Math.PI/2,0,floorTex(1,3),0.98).renderOrder=6;
 plane(X1-50.9,Z1-ZH,(50.9+X1)/2,0.05,(ZH+Z1)/2,-Math.PI/2,0,floorTex(11,3),0.98).renderOrder=6;
 plane(6,7,67,0.05,-889.5,-Math.PI/2,0,floorTex(1,1),0.98).renderOrder=6; // the cut corner
 // ceilings: white panels with light lines over the strip, steel and glass over the atrium
 plane(XE-X0,ZH-Z0,(X0+XE)/2,H,(Z0+ZH)/2,Math.PI/2,0,canvasTex(256,256,function(g){
  g.fillStyle='#eceae4';g.fillRect(0,0,256,256);g.fillStyle='#fffbea';[42,128,214].forEach(function(x){g.fillRect(x-4,0,8,256);});
  g.fillStyle='rgba(0,0,0,0.08)';for(var y=0;y<256;y+=32)g.fillRect(0,y,256,2);}),0.95);
 plane(X1-X0,Z1-ZH,(X0+X1)/2,HA,(ZH+Z1)/2,Math.PI/2,0,canvasTex(512,128,function(g){
  g.fillStyle='#d9d4c6';g.fillRect(0,0,512,128);g.strokeStyle='#7d8387';g.lineWidth=5;
  for(var x=0;x<=512;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke();}
  g.lineWidth=3;for(x=0;x<512;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x+32,128);g.stroke();}
  g.lineWidth=6;g.beginPath();g.moveTo(0,64);g.lineTo(512,64);g.stroke();}),0.9);
 // walls
 var wall=M(0xd8d0bf,0.97);
 box(0.3,HA,Z1-Z0,X0,HA/2,(Z0+Z1)/2,wall,7);           // west (Daimaru, shops)
 box(XE-X0,H,0.3,(X0+XE)/2,H/2,Z0,wall,7);              // north end
 box(0.3,H,-893-(-898.4),XE,H/2,(-893-898.4)/2,wall,7);   // east, south of the gates
 var ch=box(0.3,H,Math.hypot(6,7),XE+3,H/2,-889.5,wall,7);ch.rotation.y=Math.atan2(6,7); // cut corner so the atrium shows from the concourse
 box(0.3,H,-911.4-Z0,XE,H/2,(Z0-911.4)/2,wall,7);         // east, north of the gates
 box(0.3,H-2.7,13,XE,2.7+(H-2.7)/2,-904.9,wall,7);        // over the gate line
 box(X1-70,HA,0.3,(70+X1)/2,HA/2,ZH,wall,7);            // atrium north side
 if(direct){ // East Mall end: hotel entrance opening, not a blank wall
  box(0.3,HA,-883.5-ZH,X1,HA/2,(ZH-883.5)/2,wall,7);
  box(0.3,HA,Z1+874.5,X1,HA/2,(Z1-874.5)/2,wall,7);
  box(0.3,HA-4.4,9,X1,4.4+(HA-4.4)/2,-879,wall,7);      // header over the opening
  // lit lobby behind the glass doors
  plane(10,9,X1+5,0.06,-879,-Math.PI/2,0,floorTex(2,2),0.98).renderOrder=6;
  plane(9,4.4,X1+10,2.2,-879,0,-Math.PI/2,canvasTex(512,256,function(g){
   var gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#f7e3ba');gr.addColorStop(1,'#c9a06a');
   g.fillStyle=gr;g.fillRect(0,0,512,256);
   g.fillStyle='rgba(90,64,38,0.85)';g.fillRect(156,150,200,106);       // front desk
   g.fillStyle='#fff3d0';[70,256,442].forEach(function(x){g.beginPath();g.arc(x,58,26,0,7);g.fill();});
   g.fillStyle='rgba(70,50,30,0.55)';for(var i=0;i<=8;i++)g.fillRect(i*64,0,3,256);}),0.98);
  box(10,4.4,0.3,X1+5,2.2,-883.5,M(0xe8dcc4,0.97),7);
  box(10,4.4,0.3,X1+5,2.2,-874.5,M(0xe8dcc4,0.97),7);
  box(10,0.3,9,X1+5,4.55,-879,M(0xf3ead6,0.97),7);
  // black hanging sign in the East Mall corridor (official access photos)
  plane(6,0.85,94,4.6,-879,0,-Math.PI/2,sign(6,'#141414','#f4ecd8',L3('東モール','東商場'),'East Mall','→'));
  // small lit shopfront on the right inside the entrance (no shop name)
  plane(6,2.8,X1+5,1.5,-874.3,0,Math.PI,canvasTex(256,128,function(g){
   var gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#fdf3da');gr.addColorStop(1,'#e6cf9f');
   g.fillStyle=gr;g.fillRect(0,0,256,128);
   var cols=['#b3121a','#2e5a44','#c98a2e','#33505e'];
   for(var sh=0;sh<3;sh++){g.fillStyle='rgba(110,84,54,0.55)';g.fillRect(8,44+sh*34,240,5);
    for(var it=0;it<10;it++){g.globalAlpha=0.6;g.fillStyle=cols[(it+sh)%4];
     g.fillRect(14+it*24,20+sh*34,16,22);g.globalAlpha=1;}}}),0.92);
  // glass doors with frames, centre pair open
  [-882.4,-880.2,-877.8,-875.6].forEach(function(z){
   plane(2.0,3.6,X1,1.8,z,0,-Math.PI/2,canvasTex(128,256,function(g){
    g.fillStyle='rgba(205,228,238,0.42)';g.fillRect(0,0,128,256);
    g.fillStyle='rgba(255,255,255,0.35)';g.beginPath();
    g.moveTo(20,256);g.lineTo(80,0);g.lineTo(105,0);g.lineTo(45,256);g.closePath();g.fill();
    g.fillStyle='rgba(60,58,54,0.95)';g.fillRect(0,0,128,7);g.fillRect(0,249,128,7);
    g.fillRect(0,0,7,256);g.fillRect(121,0,7,256);g.fillRect(58,108,5,52);}),0.75);});
 }else box(0.3,HA,Z1-ZH,X1,HA/2,(ZH+Z1)/2,wall,7);      // atrium east end
 box(XE-X0,HA-H,0.4,(X0+XE)/2,(H+HA)/2,ZH,wall,7);       // bulkhead where the strip meets the atrium
 // the West Gates from the concourse side: silver machines, departure boards above
 var gS=M(0xc7ccd2),gG=M(0x1f5a45);
 for(var k=0;k<14;k++){var gz=-911+k*0.86;box(1.55,0.98,0.26,XE-0.6,0.49,gz,gS,8);box(1.55,0.14,0.02,XE-0.6,0.74,gz-0.14,gG,8);box(1.55,0.14,0.02,XE-0.6,0.74,gz+0.14,gG,8);}
 plane(10,1.3,XE-0.25,4.3,-904.9,0,-Math.PI/2,canvasTex(1024,136,function(g){
  g.fillStyle='#0a0a0a';g.fillRect(0,0,1024,136);
  for(var r=0;r<3;r++)for(var c2=0;c2<4;c2++){g.fillStyle=c2===0?'#3fd27a':'#ffb000';
   g.fillRect(20+c2*250,20+r*40,c2===0?90:200,18);}}));
 plane(5,0.8,XE-0.25,3.2,-904.9,0,-Math.PI/2,sign(5,'#f2d21b','#1d1d1d',L3('西改札口','西剪票口'),'West Gates  JR'));
 // 案内所 (Question & Answer) by the gates, south side
 box(3.2,2.4,2.4,XE-1.9,1.2,-894.6,M(0xf3f1ec),8);
 plane(2.6,1.0,XE-3.52,1.5,-894.6,0,-Math.PI/2,M(0x223344,0.8));
 plane(3.2,0.55,XE-3.55,2.75,-894.6,0,-Math.PI/2,sign(3.2,'#1d3f7a','#ffffff',L3('? 案内所','? 詢問處'),'Question & Answer'));
 // square columns clad in cream tile (clear of the walking line at x=53)
 [-915,-897].forEach(function(z){[46.5,59.5].forEach(function(x){box(1.4,H,1.4,x,H/2,z,M(0xd9d3c4),8);});});
 [74,88,108].forEach(function(x){var c=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,HA,16),M(0x9aa0a3));
  c.position.set(x,HA/2,-875.5);c.renderOrder=8;grp.add(c);});
 // west wall shops (north to south): 宮越屋珈琲 / PASEO WEST, わかさいも, ステラ is east; 大丸 at the south corner
 shop(X0+0.2,-913,Math.PI/2,7,'#5a5148','#ffffff','','');
 plane(7,0.6,X0+0.2,4.3,-913,0,Math.PI/2,sign(7,'#ffffff','#202020',L3('西口方面','西口方向'),'West Exit'));
 shop(X0+0.2,-903,Math.PI/2,6,'#5a5148','#fff4dc','','');
 shop(X0+0.2,-876,Math.PI/2,7,'#141414','#ffffff','','');
 if(!direct)plane(8,0.8,X1-0.2,4.6,-879,0,-Math.PI/2,sign(8,'#ffffff','#1d1d1d','',''));
 if(direct)plane(9,1.0,X1-0.25,4.95,-879,0,-Math.PI/2,sign(9,'#2a2622','#f4ecd8',L3('JRタワーホテル日航札幌 入口','JR Tower Hotel Nikko 入口'),'East Mall'));
 // north end: exit doors and the ticket / tourist offices
 box(8,3.2,0.1,52,1.6,Z0+0.2,M(0xdff0ff,0.4),8);
 plane(7,0.9,52,4.2,Z0+0.3,0,0,sign(7,'#f2d21b','#1d1d1d',L3('北口','北口'),'North Exit'));
 plane(6.5,0.8,X0+0.25,4.3,-906.5,0,Math.PI/2,sign(6.5,'#1a6b3a','#ffffff',L3('西みどりの窓口','西綠色窗口'),'JR ticket office'));
 // overhead sign over the concourse: south exit / subway ahead, gates behind
 box(8.6,0.8,0.12,52,5.25,-890,M(0x14233f),9);
 // FrontSide only: the two faces are 0.14 m apart and DoubleSide let the
 // back text show through, overlapping the front (screen check #12)
 plane(8.2,0.7,52,5.25,-890.07,0,Math.PI,sign(12.6,'#14233f','#ffffff',L3('南口・地下鉄 南北線・東豊線・アピア','南口・地鐵 南北線・東豐線・APIA'),'South Exit / Subway','↓')).material.side=THREE.FrontSide;
 plane(8.2,0.7,52,5.25,-889.93,0,0,sign(12.6,'#14233f','#ffffff',L3('JR線 西改札口','JR線 西剪票口'),'JR Line, West Gates','→')).material.side=THREE.FrontSide;
 // Ainu wood statue in front of the gates (イランカラプテ像): carved figure with bow and quiver
 var wood=0xd0a468,woodD=0x9a7444,sx=55.5,sz=-910.5,sy=0;
 shaded(new THREE.CylinderGeometry(1.35,1.5,0.28,18),0x4a4540,0.97,8,sx,0.14,sz);
 shaded(new THREE.CylinderGeometry(1.0,1.12,0.55,18),0x3a3633,0.97,8,sx,0.55,sz);
 shaded(new THREE.CylinderGeometry(0.42,0.62,2.0,14),wood,0.97,9,sx,1.7,sz);
 shaded(new THREE.CylinderGeometry(0.5,0.42,1.1,14),wood,0.97,9,sx,3.25,sz);
 shaded(new THREE.SphereGeometry(0.3,14,10),wood,0.97,10,sx,4.05,sz);
 shaded(new THREE.ConeGeometry(0.26,0.7,10),woodD,0.97,10,sx-0.12,3.65,sz,0,1,-1,1);
 shaded(new THREE.TorusGeometry(0.31,0.05,6,16),woodD,0.97,10,sx,4.18,sz,0,1,0.4,1);
 [[-0.55,0.3],[0.55,-0.25]].forEach(function(a){shaded(new THREE.CylinderGeometry(0.11,0.13,1.2,8),wood,0.97,10,sx+a[1]*0.4,3.0,sz+a[0]);});
 var bow=shaded(new THREE.TorusGeometry(1.15,0.045,6,20,Math.PI*0.9),woodD,0.97,10,sx-0.25,3.0,sz-0.75,Math.PI/2);bow.rotation.z=Math.PI*0.55;
 shaded(new THREE.BoxGeometry(0.28,1.0,0.22),woodD,0.97,10,sx+0.35,3.6,sz+0.25);
 for(var a2=0;a2<3;a2++)shaded(new THREE.CylinderGeometry(0.02,0.02,0.9,4),0xe8dcc0,0.97,10,sx+0.3+a2*0.05,4.4,sz+0.2);
 plane(4.4,0.7,sx,5.35,sz,0,Math.PI/2,sign(4.4,'#2a2622','#f4ecd8',L3('イランカラプテ像','Irankarapte像'),'Welcome statue')); // faces the gates (east)
 // bronze statue of the Little Mermaid on a rock (人魚姫の像), almost straight ahead of the
 // West Gates, in the West Exit waiting corner (Muse research 2026-12-11)
 var mz=-907,mx=X0+4.2;
 shaded(new THREE.CylinderGeometry(1.5,1.65,0.24,18),0x55504a,0.97,8,mx,0.12,mz);
 var rock=shaded(new THREE.DodecahedronGeometry(1.0,1),0x4b4842,0.97,8,mx,0.55,mz,0,1.4,0.55,1.1);
 shaded(new THREE.SphereGeometry(0.32,12,10),0xb08a52,0.97,9,mx,1.12,mz);
 shaded(new THREE.CylinderGeometry(0.17,0.24,0.75,12),0xb08a52,0.97,9,mx+0.05,1.55,mz);
 shaded(new THREE.SphereGeometry(0.15,12,10),0xb08a52,0.97,10,mx+0.1,2.05,mz);
 shaded(new THREE.ConeGeometry(0.16,0.9,10),0x9a7a48,0.97,9,mx-0.55,0.95,mz,0,1,1,1).rotation.z=1.2;
 plane(3.6,0.6,mx+0.2,3.1,mz,0,Math.PI/2,sign(3.6,'#2a2622','#f4ecd8',L3('人魚姫の像','小美人魚像'),'Little Mermaid'));
 // South Exit: tall glass curtain wall with steel mullions and a truss band
 box(X1-X0,HA,0.1,(X0+X1)/2,HA/2,Z1,M(0x9fc3d8,0.42),8);
 var steel=M(0x4e565e,0.97);
 for(var gx=X0+1.5;gx<X1;gx+=3){if(gx>38&&gx<55)continue; // no black pillar over the escalator (v154)
  box(0.26,HA,0.26,gx,HA/2,Z1-0.15,steel,9);}
 [2.8,HA-1.6].forEach(function(y){box(X1-X0,0.16,0.2,(X0+X1)/2,y,Z1-0.15,steel,9);});
 for(gx=X0+1.5;gx<X1-3;gx+=3){var tr=box(0.08,1.9,0.08,gx+1.5,HA-0.85,Z1-0.2,steel,9);tr.rotation.z=((gx-X0)/3)%2?0.9:-0.9;}
 box(39-X0,2.3,0.18,(X0+39)/2,5.55,Z1-0.3,M(0x9aa0a3,0.97),8); // grey panel band
 box(X1-54,2.3,0.18,(54+X1)/2,5.55,Z1-0.3,M(0x9aa0a3,0.97),8); // gap over the escalator: outside window (v152)
 for(var px=X0+3;px<X1;px+=4.5){if(px>38&&px<55)continue;box(0.07,2.3,0.05,px,5.55,Z1-0.42,M(0x7d8387,0.97),8);}
 box(8,2.6,0.12,53,1.3,Z1-0.25,M(0x9fb4c4,0.45),9); // the doors
 plane(9,1.0,53,3.6,Z1-0.4,0,Math.PI,sign(9,'#f2d21b','#1d1d1d',L3('南口　大通公園・すすきの方面','南口　大通公園・薄野方向'),'South Exit'));

 // the white stone sculpture at the Daimaru corner (famous meeting point)
 var og=new THREE.TorusGeometry(1.55,0.78,14,28);
 [shaded(og,0xb9ac92,0.98,9,55,1.85,-880,0.35,1.25,1.05,0.62),
  shaded(new THREE.SphereGeometry(1.15,16,12),0xa99a7e,0.98,9,55,0.35,-880,0,1.7,0.42,0.8)]
  .forEach(function(m){m.material.side=THREE.FrontSide;m.material.depthTest=true;});
 plane(4.2,0.55,55,3.8,-880,0,Math.PI,sign(4.2,'#2a2622','#f4ecd8',L3('白いオブジェ「妙夢」','白色雕塑「妙夢」'),'Meeting point'),0.9);
 // curved balconies with glass rails, two layers over the east hall
 [4.3,7.3].forEach(function(by){
  for(var bk=0;bk<5;bk++){
   var bx2=74+bk*8.4,bz2=-884.6+Math.sin(bk/4*Math.PI)*2.6;
   var brot=Math.cos(bk/4*Math.PI)*0.30;
   var slab=box(8.8,0.38,2.6,bx2,by,bz2,M(0xf4f2ec,0.97),8);slab.rotation.y=brot;
   var rail=box(8.8,1.05,0.07,bx2,by+0.72,bz2+1.28,M(0xcfe2ec,0.38),9);rail.rotation.y=brot;
   var lip=box(8.8,0.09,0.14,bx2,by+1.28,bz2+1.28,M(0x9aa0a3,0.95),9);lip.rotation.y=brot;}});
 // escalator down to B1 (Apia side): on the right just before the South
 // Exit, past the white sculpture, under the black sign (owner photos).
 // Built as a real escalator: separate grooved steps with yellow
 // demarcation edges scrolling downward, black handrail belts with
 // return curves, glass balustrades, comb plates at both landings.
 var top=[44.9,0,-886.5],bot=[44.9,DEPTH,-858.8];
 var run=Math.hypot(bot[2]-top[2],bot[1]-top[1]),ang=Math.atan2(top[1]-bot[1],bot[2]-top[2]);
 var midY=(top[1]+bot[1])/2,midZ=(top[2]+bot[2])/2;
 // two escalators + stairs (owner 2026-12-12): facing down (+z, so
 // +x is screen-left) the order is stairs / down lane (route, x44.9)
 // / up lane, as in the owner's descent video.
 var LANES=[42.2,44.9],DIVS=[40.85,43.55,46.25,48.95];
 // truss / side skirts under the steps
 DIVS.forEach(function(dx){
  var sk=box(0.18,0.85,run,dx,midY-0.25,midZ,M(0x6d7076),9);sk.rotation.x=ang;
  var dk=box(0.42,0.09,run+0.6,dx,midY+0.30,midZ,M(0x83868a),9);dk.rotation.x=ang;});
 var belly=box(8.0,0.35,run,top[0],midY-0.55,midZ,M(0x55585e),8);belly.rotation.x=ang;
 // steps: flat treads, grooved texture, yellow edges, scrolling down.
 // One InstancedMesh for both lanes (one draw call).
 var stepTex=canvasTex(256,64,function(g){
  g.fillStyle='#45484b';g.fillRect(0,0,256,64);
  g.fillStyle='rgba(190,195,200,0.35)';
  for(var gx=14;gx<242;gx+=9)g.fillRect(gx,0,3,64); // tread grooves
  g.fillStyle='#f2c41c';g.fillRect(0,0,9,64);g.fillRect(247,0,9,64); // side demarcation
  g.fillRect(0,56,256,8);}); // yellow front edge
 stepTex.wrapS=stepTex.wrapT=THREE.RepeatWrapping;escTexs.push(stepTex);
 var stepMat=cMat(new THREE.MeshBasicMaterial({map:stepTex,depthWrite:false,side:THREE.DoubleSide}),0.98);
 var NST=Math.round(run/0.53),steps=new THREE.InstancedMesh( // NST: step count from slope length
  new THREE.BoxGeometry(2.25,0.27,0.52),stepMat,NST*LANES.length);
 var dummy=new THREE.Object3D(),sIdx=0;
 LANES.forEach(function(lx){
  for(var si2=0;si2<NST;si2++){
   var sf2=si2/(NST-1);
   dummy.position.set(lx,top[1]+(bot[1]-top[1])*sf2-0.10,
    top[2]+(bot[2]-top[2])*sf2);
   dummy.rotation.set(0,0,0);dummy.updateMatrix();
   steps.setMatrixAt(sIdx++,dummy.matrix);}});
 steps.renderOrder=9;grp.add(steps);
 // glass balustrades + black handrail belts + newel housings
 DIVS.forEach(function(dx){
  var gl=box(0.06,0.82,run-1.5,dx,midY+0.78,midZ,M(0xbfdcea,0.32),9);gl.rotation.x=ang;
  var hr=box(0.15,0.08,run+1.6,dx,midY+1.24,midZ,M(0x1c1d1f),10);hr.rotation.x=ang;
  [[top[1],top[2]-1.35,-1],[bot[1],bot[2]+1.35,1]].forEach(function(e){
   var nw=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.35,0.98,14),
    cMat(new THREE.MeshBasicMaterial({color:0xa9adb2,depthWrite:false,side:THREE.DoubleSide}),0.97));
   nw.position.set(dx,e[0]+0.49,e[1]);nw.renderOrder=9;grp.add(nw);
   var cap=box(0.16,0.08,1.15,dx,e[0]+1.02,e[1]-e[2]*0.42,M(0x1c1d1f),10);
   cap.rotation.x=e[2]*0.62;});}); // handrail return into the newel
 // comb plates + yellow caution lines at both landings, flush with floor
 var combTex=canvasTex(256,64,function(g){
  g.fillStyle='#b5b8bb';g.fillRect(0,0,256,64);
  g.fillStyle='rgba(50,52,56,0.7)';
  for(var cx=6;cx<256;cx+=10)g.fillRect(cx,0,4,64);});
 LANES.forEach(function(lx){
  plane(2.5,1.7,lx,0.07,top[2]-1.15,-Math.PI/2,0,combTex,0.98).renderOrder=8;
  plane(2.5,1.7,lx,DEPTH+0.07,bot[2]+1.15,-Math.PI/2,0,combTex,0.98).renderOrder=8;});
 box(8.6,0.03,0.14,top[0],0.08,top[2]-1.95,M(0xf2c41c),8);
 box(8.6,0.03,0.14,bot[0],DEPTH+0.08,bot[2]+1.95,M(0xf2c41c),8);
 // tactile paving strip leading to the mouth (reference photo)
 var tactTex=canvasTex(64,64,function(g){g.fillStyle='#e8c832';g.fillRect(0,0,64,64);
  g.fillStyle='rgba(120,90,0,0.55)';
  for(var ty=8;ty<64;ty+=16)for(var tx=8;tx<64;tx+=16){
   g.beginPath();g.arc(tx,ty,4.5,0,7);g.fill();}});
 tactTex.wrapS=tactTex.wrapT=THREE.RepeatWrapping;tactTex.repeat.set(1,14);
 plane(0.45,7,43.2,0.065,top[2]-5.2,-Math.PI/2,0,tactTex,0.95).renderOrder=7;
 // shaft walls either side of the escalator bank (warm white panels)
 var shaftH=1.5-DEPTH,shaftY=DEPTH/2-0.2; // floor-0.95 to +0.55, from depth
 [40.15,49.4].forEach(function(wx){ // east wall tight to the stairs (v151)
  box(0.2,shaftH,31,wx,shaftY,-872.5,M(0xded2bc,0.97),7);
  for(var wp=0;wp<6;wp++)box(0.06,shaftH,0.08,wx+(wx<45?0.13:-0.13),shaftY,-885+wp*5.2,M(0xcfc6b4,0.97),7);});
 // no shaft ceiling slab at -8 m: it blocked the foot doors/signs (v150)
 // staircase on the left of the down lane (x47.6, where a third lane
 // was), descending the same way; its outer rail is the DIVS balustrade
 // at x48.95, the down lane's balustrade at x46.25 is the inner side.
 var NQ=Math.round(-DEPTH/0.2); // stair beside: ~0.2 m rise per step
 for(var qi=0;qi<NQ;qi++){
  var qf=qi/(NQ-1);
  box(2.3,0.24,0.6,47.6,top[1]+(bot[1]-top[1])*qf-0.12,
   top[2]+(bot[2]-top[2])*qf,M(0x5f646a),9);} // dark treads: stairs read through the glass
 // the opening in the wall: grey header band + side pillars, black sign
 // over it as at the station: ↓ 地下鉄 南北線・東豊線 エスタ アピア ↓
 // big window behind/above the mouth: sky, snow and buildings outside
 plane(12.5,2.7,46,4.95,ZH-0.40,0,Math.PI,canvasTex(1024,224,function(g){
  var gr=g.createLinearGradient(0,0,0,224);
  gr.addColorStop(0,'#7fb2d9');gr.addColorStop(0.65,'#cfe4f2');gr.addColorStop(1,'#ffffff');
  g.fillStyle=gr;g.fillRect(0,0,1024,224);
  g.fillStyle='rgba(70,95,120,0.75)';
  [[40,70,150,154],[230,40,110,184],[700,55,170,169],[900,85,110,139]].forEach(function(b){
   g.fillRect(b[0],b[1],b[2],b[3]);
   g.fillStyle='rgba(240,248,252,0.8)';
   for(var wy=b[1]+16;wy<210;wy+=26)for(var wx=b[0]+14;wx<b[0]+b[2]-18;wx+=30)g.fillRect(wx,wy,16,12);
   g.fillStyle='rgba(120,140,160,0.55)';});
  g.fillStyle='#ffffff';g.fillRect(0,196,1024,28);})).material.side=THREE.FrontSide;
 box(12.5,0.18,0.3,46,6.32,ZH-0.55,M(0x7d8387,0.97),8);
 box(12.5,0.18,0.3,46,3.58,ZH-0.55,M(0x7d8387,0.97),8);
 for(var hx=40.6;hx<52;hx+=2.85)box(0.09,2.7,0.1,hx,4.95,ZH-0.62,M(0x6d757c,0.97),8);
 box(0.55,3.6,0.55,40.55,1.8,ZH-0.55,M(0x8b9094,0.97),8);
 box(0.55,3.6,0.55,51.45,1.8,ZH-0.55,M(0x8b9094,0.97),8);
 plane(8.8,0.95,46,4.15,ZH-0.78,0,Math.PI,canvasTex(1400,132,function(g){
  g.fillStyle='#111';g.fillRect(0,0,1400,132);
  // escalator pictogram at the left end
  g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();
  g.moveTo(36,96);g.lineTo(72,96);g.lineTo(72,72);g.lineTo(104,72);
  g.lineTo(104,48);g.lineTo(140,48);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.arc(96,34,11,0,7);g.fill();
  g.fillRect(88,44,15,34);
  g.font='800 62px sans-serif';g.textAlign='center';
  g.fillText('↓  '+(L3('地下鉄 南北線・東豊線　アピア','地鐵 南北線・東豐線　APIA'))+'  ↓',790,86,1180);})).material.side=THREE.FrontSide;
 // yellow information board just inside the opening (owner photos)
 plane(2.2,1.6,51.45,1.7,-887.0,0,Math.PI,canvasTex(512,288,function(g){
  g.fillStyle='#f7d117';g.fillRect(0,0,512,288);
  g.fillStyle='#1a1a1a';g.textAlign='center';
  g.font='800 54px sans-serif';
  g.fillText(L3('地下鉄・アピア','地鐵・APIA'),256,84);
  g.font='700 34px sans-serif';
  g.fillText(L3('南北線・東豊線','南北線・東豐線'),256,150);
  g.font='800 64px sans-serif';g.fillText('↓',256,238);})).material.side=THREE.FrontSide;
 // B1 below: West Avenue at the escalator foot, then the Apia passage
 // east to the subway concourse (floor plan from the owner: West Avenue
 // runs north-south at the west end, Daimaru to the left, subway/Apia
 // ahead; shop units line both sides). No invented shop names: lit
 // glass fronts with plain sign bands, APIA only where the plan says so.
 var y1=DEPTH,bw=M(0xe3dac8,0.92);
 plane(16,14,46,y1+0.04,-852,-Math.PI/2,0,floorTex(3,3),0.98).renderOrder=6;
 plane(66,13,79,y1+0.04,-852,-Math.PI/2,0,floorTex(10,2),0.98).renderOrder=6;
 // ceiling with rows of lights
 plane(73,10,75.5,y1+4.15,-852,Math.PI/2,0,canvasTex(512,128,function(g){
  g.fillStyle='#efe9dc';g.fillRect(0,0,512,128);
  g.fillStyle='#fff6da';
  [26,64,102].forEach(function(ly){g.fillRect(0,ly-7,512,14);});
  g.strokeStyle='rgba(120,115,100,0.35)';
  for(var lx=0;lx<=512;lx+=64){g.beginPath();g.moveTo(lx,0);g.lineTo(lx,128);g.stroke();}}),0.95).renderOrder=6;
 // walls behind the shopfronts
 box(54,4.15,0.25,85,y1+2.07,-856.6,bw,7); // opening west: escalator foot enters here
 box(38,4.15,0.25,75,y1+2.07,-847.4,bw,7); // openings: foot doors west, turn south east
 box(0.25,4.15,10,39.5,y1+2.07,-852,bw,7); // west end (Daimaru side)
 box(0.25,4.15,10,112,y1+2.07,-852,bw,7); // east cap past the bend: without it the turn faces a black void (owner 2026-12-12)
 // shopfronts: lit glass + plain sign band, both sides
 var shopGlass=canvasTex(256,128,function(g){
  var gr=g.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,'#f7ecd2');gr.addColorStop(1,'#d9c9a8');
  g.fillStyle=gr;g.fillRect(0,0,256,128);
  g.fillStyle='rgba(90,75,55,0.5)';
  for(var mx=0;mx<=256;mx+=42)g.fillRect(mx,0,4,128);
  g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(0,10,256,16);});
 var bandCols=['#2e4a5a','#6b3a2a','#3a5a44','#54486b','#71563a','#33505e'];
 function b1shop(x,z,ry,w,ci,label){
  plane(w,2.15,x,y1+1.12,z,0,ry,shopGlass,0.92);
  plane(w,0.62,x,y1+2.62,z,0,ry,canvasTex(512,64,function(g){
   g.fillStyle=bandCols[ci%bandCols.length];g.fillRect(0,0,512,64);
   if(label){g.fillStyle='#fff';g.font='700 34px sans-serif';
    g.textAlign='center';g.fillText(label,256,44);}}),0.95);}
 var shopX=[58,66,74,82,90,97,105];
 shopX.forEach(function(x,k){
  b1shop(x,-856.42,0,7.4,k,k===2?'APIA':'');
  if(k<5)b1shop(x,-847.58,Math.PI,7.4,k+3,k===4?'APIA':'');});
 b1shop(111.8,-852,-Math.PI/2,8.6,1,'APIA'); // lit front on the east cap, facing the walker
 // southbound leg past the bend (to the subway concourse): floor,
 // ceiling and east wall, or the turn faces a black void on the left
 plane(18,32,103,y1+0.04,-831,-Math.PI/2,0,floorTex(3,5),0.98).renderOrder=6;
 box(18,0.15,32,103,y1+4.2,-831,M(0xefe9dc,0.95),6);
 box(0.25,4.15,32,112,y1+2.07,-831,bw,7);
 b1shop(111.8,-838,-Math.PI/2,9,3,'APIA');
 b1shop(111.8,-824,-Math.PI/2,9,5,'');
 // advertisement pillars in the passage (APIA reference photo)
 [[64,-848.7],[84,-855.3]].forEach(function(pp,k){
  var pil=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,2.9,16),
   cMat(new THREE.MeshBasicMaterial({map:canvasTex(256,256,function(g){
    g.fillStyle=k?'#274b63':'#7a3b2e';g.fillRect(0,0,256,256);
    g.fillStyle='#f4ecd8';g.fillRect(28,36,200,120);
    g.fillStyle='#fff';g.font='800 44px sans-serif';g.textAlign='center';
    g.fillText('APIA',128,222);}),depthWrite:false,side:THREE.DoubleSide}),0.95));
  pil.position.set(pp[0],y1+1.45,pp[1]);pil.renderOrder=8;grp.add(pil);});
 // hanging signs: West Avenue at the foot, directions along the passage
 function hangSign(x,z,ry,main,sub){
  box(0.08,0.5,0.08,x-2.6,y1+3.9,z,M(0x55585e),8);
  box(0.08,0.5,0.08,x+2.6,y1+3.9,z,M(0x55585e),8);
  plane(5.4,0.75,x,y1+3.55,z,0,ry,canvasTex(1024,136,function(g){
   g.fillStyle='#14161a';g.fillRect(0,0,1024,136);
   g.fillStyle='#fff';g.textAlign='center';
   g.font='800 52px sans-serif';g.fillText(main,512,62,980);
   g.font='600 30px sans-serif';g.fillStyle='#c8ccd2';
   g.fillText(sub,512,112,980);})).material.side=THREE.FrontSide;}
 hangSign(70,-852,-Math.PI/2,
  L3('↓ 地下鉄 南北線・東豊線　→ アピア','↓ 地鐵 南北線・東豐線　→ APIA'),
  L3('← 西口','← 西口'));
 plane(8,0.8,94,y1+3.55,-849,0,-Math.PI/2,sign(8,'#1c2a3a','#ffffff',L3('地下鉄 南北線 さっぽろ駅','地鐵 南北線 札幌站'),'Subway Namboku Line','↓'));
 // tall white wall over the doors with the blue APIA logo (orange dot)
 var tallH=2-(y1+4.15),tallY=(2+y1+4.15)/2; // wall over doors: B1 ceiling to +2
 box(17,tallH,0.3,46,tallY,-846.75,M(0xf6f4ef,0.97),7); // white wall the APIA logo sits on (real thing, v152)
 box(2.65,4.15,0.3,38.82,y1+2.07,-846.75,M(0xf6f4ef,0.97),7);
 for(var ws2=0;ws2<5;ws2++)box(17,0.05,0.03,46,y1+4.65+ws2*(tallH-0.5)/4,-846.92,M(0xdfdcd2,0.97),7);
 for(var ws3=0;ws3<6;ws3++)box(0.05,tallH,0.03,38.5+ws3*3,tallY,-846.92,M(0xe4e1d6,0.97),7);
 // concourse beyond the glass doors (bench/pillar/board sit in it)
 box(17,0.06,7,46,y1+0.03,-843.5,M(0xf4f2ec,0.98),6); // pale floor past the doors, no brown stain (v154)
 box(17,0.15,7,46,y1+4.2,-843.5,M(0xefe9dc,0.95),6);
 box(17,4.15,0.25,46,y1+2.07,-840,bw,7);
 box(0.25,4.15,7,37.6,y1+2.07,-843.5,bw,7);
 box(0.25,4.15,7,54.4,y1+2.07,-843.5,bw,7);
 plane(6.4,1.35,46,y1+4.95,-846.93,0,Math.PI,canvasTex(640,128,function(g){
  g.fillStyle='#f6f4ef';g.fillRect(0,0,640,128); // same white as the wall: logo reads as printed on it
  g.fillStyle='#2b3a8f';g.font='700 84px Georgia,serif';g.textAlign='center';
  g.fillText('APIA',320,96);
  g.fillStyle='#e8821e';g.beginPath();g.arc(368,26,9,0,7);g.fill();})).material.side=THREE.FrontSide;
 // white tile floor at the foot (real thing): comb plate to glass doors
 var whiteTile=canvasTex(256,256,function(g){
  g.fillStyle='#f4f2ec';g.fillRect(0,0,256,256);
  g.fillStyle='rgba(200,205,210,0.35)';
  for(var i=0;i<4;i++)for(var j=0;j<4;j++)if((i+j)%2)g.fillRect(i*64,j*64,64,64);
  g.strokeStyle='rgba(150,155,160,0.6)';g.lineWidth=2;
  for(var k=0;k<=4;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64,256);g.stroke();
   g.beginPath();g.moveTo(0,k*64);g.lineTo(256,k*64);g.stroke();}});
 whiteTile.wrapS=whiteTile.wrapT=THREE.RepeatWrapping;whiteTile.repeat.set(6,5);
 plane(17,12.4,46,y1+0.055,-852.9,-Math.PI/2,0,whiteTile,0.98).renderOrder=6;
 // glass doors across the south side at the foot (owner video): centre
 // pair open, side panes transparent, header rail over the row
 box(14.6,0.2,0.16,46,y1+2.6,-847.35,M(0x8e949b,0.97),8);
 box(14.6,0.08,0.2,46,y1+0.04,-847.35,M(0xb5b8bb,0.97),8);
 for(var di=0;di<5;di++){
  var dx2=41.5+di*2.9;
  if(di!==1&&di!==2)box(2.7,2.5,0.08,dx2,y1+1.25,-847.35,M(0xcfe0ea,0.24),8); // centre doors open: concourse beyond reads as an opening
  box(0.09,2.5,0.12,dx2-1.35,y1+1.25,-847.35,M(0x8e949b,0.95),8);
  box(0.5,0.07,0.07,dx2+0.9,y1+1.05,-847.45,M(0x55585e),8);}
 // guidance inside Apia, past the doors, big enough to read (v152:
 // the two black signs over the doors are gone, as in the real place)
 plane(6.4,1.0,46,y1+3.25,-840.16,0,Math.PI,canvasTex(1024,160,function(g){
  g.fillStyle='#ffffff';g.fillRect(0,0,1024,160);
  g.fillStyle='#1d1d1d';g.textAlign='center';g.font='800 58px sans-serif';
  g.fillText(L3('地下鉄 南北線・東豊線','地鐵 南北線・東豐線'),512,72);
  g.font='700 40px sans-serif';g.fillStyle='#2b3a8f';
  g.fillText(L3('アピア','APIA'),512,130);})).material.side=THREE.FrontSide;
 // tactile paving from the comb plate to the doors and east along B1
 var tact2=canvasTex(64,64,function(g){g.fillStyle='#e8c832';g.fillRect(0,0,64,64);
  g.fillStyle='rgba(120,90,0,0.55)';
  for(var ty2=8;ty2<64;ty2+=16)for(var tx2=8;tx2<64;tx2+=16){
   g.beginPath();g.arc(tx2,ty2,4.5,0,7);g.fill();}});
 tact2.wrapS=tact2.wrapT=THREE.RepeatWrapping;tact2.repeat.set(1,16);
 plane(0.45,8,44.9,y1+0.065,-852.5,-Math.PI/2,0,tact2,0.95).renderOrder=7;
 var tact3=tact2.clone();tact3.repeat.set(40,1);tact3.needsUpdate=true;
 plane(22,0.45,56,y1+0.065,-848.6,-Math.PI/2,0,tact3,0.95).renderOrder=7;
 // round bench, pillar and pink information board beyond the glass
 var bench=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,0.45,20),
  cMat(new THREE.MeshBasicMaterial({color:0xb9a888,depthWrite:false,side:THREE.DoubleSide}),0.95));
 bench.position.set(40.5,y1+0.23,-844.6); // off the sight line: read as a brown stain from the escalator (v154)bench.renderOrder=8;grp.add(bench);
 var bpil=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,3.4,16),
  cMat(new THREE.MeshBasicMaterial({color:0xd8d2c4,depthWrite:false,side:THREE.DoubleSide}),0.95));
 bpil.position.set(52.5,y1+1.7,-845.2);bpil.renderOrder=8;grp.add(bpil);
 plane(2.2,2.4,55.5,y1+1.5,-845.4,0,Math.PI,canvasTex(256,288,function(g){
  g.fillStyle='#e58bb0';g.fillRect(0,0,256,288);
  g.fillStyle='#fff';g.fillRect(18,18,220,60);
  g.fillStyle='rgba(255,255,255,0.85)';
  for(var ry2=100;ry2<260;ry2+=26)g.fillRect(18,ry2,220,14);}),0.95);

 // ---- after the West Gates, denser (owner 2026-12-11): wall panel
 // seams and skirting, ceiling light fixtures, column bases, hanging
 // signs on rods, tactile paving along the walk, benches, ad pillars,
 // gate-machine tops/lamps/arrows from the concourse side, glass
 // reflection streaks. Direction words only, no shop names.
 var seamM=M(0xcabfa8,0.95),skirtM=M(0x8f887a,0.95);
 for(var wz=Z0+2;wz<ZH;wz+=4)box(0.06,H,0.09,X0+0.18,H/2,wz,seamM,7);
 [1.1,2.2,3.3,4.4,5.5].forEach(function(wy){box(0.06,0.07,ZH-Z0,X0+0.18,wy,(Z0+ZH)/2,seamM,7);});
 box(0.1,0.24,ZH-Z0,X0+0.2,0.12,(Z0+ZH)/2,skirtM,7);
 box(0.1,0.24,Z1-ZH,X1-0.2,0.12,(ZH+Z1)/2,skirtM,7);
 for(var ez=ZH+2;ez<Z1;ez+=4)box(0.06,HA,0.09,X1-0.18,HA/2,ez,seamM,7);
 // poster boards on the west wall between the shopfronts (colour only)
 [[-908,'#33505e'],[-898,'#7a4a3a'],[-881,'#3a5a44']].forEach(function(pb){
  box(0.1,1.9,1.3,M(0xd8d4cc),X0+0.22,1.9,pb[0],8);
  plane(1.14,1.74,X0+0.29,1.9,pb[0],0,Math.PI/2,canvasTex(128,192,function(g){
   g.fillStyle=pb[1];g.fillRect(0,0,128,192);g.fillStyle='#f4ecd8';
   g.fillRect(14,16,100,84);g.fillStyle='rgba(255,255,255,0.85)';
   g.fillRect(14,118,100,12);g.fillRect(14,140,72,12);g.fillRect(14,162,88,12);}),0.95);});
 // ceiling light fixtures with housings over the concourse strip
 var fixM2=M(0xfff6da),housM2=M(0xb9bcc0);
 [45,52,59].forEach(function(lx){for(var lz=-914;lz<ZH-2;lz+=6){
  box(0.4,0.09,2.6,housM2,lx,H-0.07,lz,8);box(0.3,0.06,2.44,fixM2,lx,H-0.12,lz,8);}});
 // column bases and capitals (strip columns and atrium columns)
 [-915,-897].forEach(function(cz){[46.5,59.5].forEach(function(cx){
  box(1.62,0.26,1.62,skirtM,cx,0.13,cz,8);box(1.62,0.2,1.62,skirtM,cx,H-0.28,cz,8);});});
 [74,88,108].forEach(function(cx){
  var cb=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.78,0.3,16),skirtM);
  cb.position.set(cx,0.15,-875.5);cb.renderOrder=8;grp.add(cb);});
 // hanging signs on rods over the walk, both faces, with thickness
 function hangJr(x,z,ry,main,sub,back,backSub,y){
  y=y||5.55;var sg=box(5.6,0.72,0.1,M(0x14233f),x,y,z,9);sg.rotation.y=ry;
  [-3.2,3.2].forEach(function(rd){
   box(0.05,H-y-0.4,0.05,M(0x6d7076),x+Math.cos(ry)*rd,(H+y+0.42)/2,z-Math.sin(ry)*rd,8);});
  var f1=plane(5.4,0.64,x-Math.sin(ry)*0.07,y,z-Math.cos(ry)*0.07,0,ry+Math.PI,
   sign(7.4,'#14233f','#ffffff',main,sub));f1.material.side=THREE.FrontSide;
  var f2=plane(5.4,0.64,x+Math.sin(ry)*0.07,y,z+Math.cos(ry)*0.07,0,ry,
   sign(7.4,'#14233f','#ffffff',back,backSub));f2.material.side=THREE.FrontSide;}
 hangJr(52,-902,0,L3('↓ 南口・地下鉄 南北線・東豊線・アピア','↓ 南口・地鐵 南北線・東豐線・APIA'),
  'South Exit / Subway / APIA',L3('北口・東改札口','北口・東剪票口'),'North Exit / East Gates');
 hangJr(52,-912,0,L3('西改札口','西剪票口'),'West Gates',
  L3('南口・地下鉄方面','南口・地鐵方向'),'South Exit / Subway');
 // tactile paving from the gates south to the escalator mouth
 var tactJ=canvasTex(64,64,function(g){g.fillStyle='#e8c832';g.fillRect(0,0,64,64);
  g.fillStyle='rgba(120,90,0,0.55)';
  for(var ty=8;ty<64;ty+=16)for(var tx=8;tx<64;tx+=16){
   g.beginPath();g.arc(tx,ty,4.5,0,7);g.fill();}});
 tactJ.wrapS=tactJ.wrapT=THREE.RepeatWrapping;
 var tactJ1=tactJ.clone();tactJ1.repeat.set(1,30);tactJ1.needsUpdate=true;
 plane(0.45,15,50.6,0.07,-897.5,-Math.PI/2,0,tactJ1,0.95).renderOrder=7;
 var tactJ2=tactJ.clone();tactJ2.repeat.set(16,1);tactJ2.needsUpdate=true;
 plane(8,0.45,54,0.07,-904.9,-Math.PI/2,0,tactJ2,0.95).renderOrder=7;
 // benches and ad pillars along the concourse and hall
 var benchM2=M(0xb08a5e),legM2=M(0x55585e);
 [[42.6,-899,0],[42.6,-891,0],[66,-874.2,1],[96,-874.2,1]].forEach(function(bn){
  var horiz=bn[2]===1;
  box(horiz?2.4:0.6,0.1,horiz?0.6:2.4,benchM2,bn[0],0.46,bn[1],8);
  box(horiz?2.4:0.1,0.55,horiz?0.1:2.4,benchM2,
   bn[0]+(horiz?0:-0.28),0.8,bn[1]+(horiz?-0.28:0),8);
  [-0.95,0.95].forEach(function(d){box(horiz?0.09:0.5,0.42,horiz?0.5:0.09,legM2,
   bn[0]+(horiz?d:0),0.21,bn[1]+(horiz?0:d),8);});});
 [[58.5,-894,'#274b63'],[70,-880,'#7a3b2e']].forEach(function(pp){
  var pil=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,2.9,16),
   cMat(new THREE.MeshBasicMaterial({map:canvasTex(256,256,function(g){
    g.fillStyle=pp[2];g.fillRect(0,0,256,256);g.fillStyle='#f4ecd8';
    g.fillRect(28,30,200,130);g.fillStyle='rgba(255,255,255,0.9)';
    g.fillRect(28,182,200,16);g.fillRect(28,210,140,16);}),depthWrite:false,
    side:THREE.DoubleSide}),0.95));
  pil.position.set(pp[0],1.45,pp[1]);pil.renderOrder=8;grp.add(pil);
  var pb2=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.64,0.18,16),skirtM);
  pb2.position.set(pp[0],0.09,pp[1]);pb2.renderOrder=8;grp.add(pb2);});
 // gate machines from the concourse side: stainless tops, IC pads,
 // lamps, lane arrows, glass fences to the walls
 for(var gk=0;gk<14;gk++){var gz2=-911+gk*0.86;
  box(1.5,0.06,0.3,M(0xd6dade),XE-0.6,1.01,gz2,8);
  if(gk<13){box(0.24,0.03,0.24,M(0x2d6fb3),XE-1.05,1.05,gz2+0.43,8);
   box(0.05,0.16,0.16,M(gk%5===4?0xff5a4a:0x3fd27a,0.95,true),XE-1.38,0.82,gz2+0.43,8);}}
 var arrowJ=canvasTex(64,96,function(g){g.clearRect(0,0,64,96);
  g.fillStyle='rgba(240,240,235,0.92)';g.beginPath();
  g.moveTo(32,4);g.lineTo(56,44);g.lineTo(40,44);g.lineTo(40,92);
  g.lineTo(24,92);g.lineTo(24,44);g.lineTo(8,44);g.closePath();g.fill();});
 for(var ga=0;ga<13;ga++)plane(0.36,0.55,XE-2.1,0.07,-910.57+ga*0.86,-Math.PI/2,-Math.PI/2,arrowJ,0.9).renderOrder=7;
 box(0.06,1.1,5.5,M(0xbfdcea,0.3),XE-0.6,0.55,-914.2,8);
 box(0.06,1.1,4.5,M(0xbfdcea,0.3),XE-0.6,0.55,-895.2,8);
 // information desk window mullions and counter
 for(var im=0;im<4;im++)box(0.05,1.0,0.06,M(0x8e949b),XE-3.54,1.5,-895.5+im*0.65,8);
 box(0.5,0.08,2.6,M(0xd6dade),XE-3.6,0.98,-894.6,8);
 // reflection streaks on the south glass wall
 [48,64,82,100].forEach(function(rx){
  var rf=plane(3.2,HA-1,rx,HA/2,Z1-0.32,0,Math.PI,canvasTex(64,256,function(g){
   var gr=g.createLinearGradient(0,0,64,0);
   gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,0.35)');
   gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);}),0.5);
  rf.rotation.z=0.18;});

 // ---- the left turn after the West Gates, signed so it can be read
 // (owner 2026-12-11): a hanging sign facing the walker coming out
 // of the gates, a second sign after the turn, and floor arrows.
 box(0.1,0.95,5.4,M(0x14233f),51.5,3.35,-904.9,9);
 [-2.2,2.2].forEach(function(rd){box(0.05,H-3.8,0.05,M(0x6d7076),51.5,(H+3.82)/2,-904.9+rd,8);});
 var leftSign=plane(5.2,0.88,51.57,3.35,-904.9,0,Math.PI/2,
  sign(5.2,'#14233f','#ffffff',L3('← 南口・地下鉄は左','← 南口・地鐵往左'),
   'South Exit / Subway: turn left'));
 leftSign.material.side=THREE.FrontSide;
 var leftBack=plane(5.2,0.88,51.43,3.35,-904.9,0,-Math.PI/2,
  sign(5.2,'#14233f','#ffffff',L3('JR線 西改札口','JR線 西剪票口'),'JR Line, West Gates'));
 leftBack.material.side=THREE.FrontSide;
 // floor arrows: west out of the gates, then turning left (south)
 var turnArrow=canvasTex(96,96,function(g){g.clearRect(0,0,96,96);
  g.strokeStyle='rgba(242,196,28,0.95)';g.lineWidth=15;g.lineCap='round';
  g.beginPath();g.moveTo(84,18);g.lineTo(34,18);g.quadraticCurveTo(18,18,18,38);
  g.lineTo(18,66);g.stroke();
  g.fillStyle='rgba(242,196,28,0.95)';g.beginPath();
  g.moveTo(18,90);g.lineTo(2,60);g.lineTo(34,60);g.closePath();g.fill();});
 plane(2.6,2.6,54.5,0.08,-902.8,-Math.PI/2,0,turnArrow,0.95).renderOrder=7;
 plane(1.8,1.8,52,0.08,-897,-Math.PI/2,Math.PI,arrowJ,0.9).renderOrder=7;
 plane(1.8,1.8,49,0.08,-890.5,-Math.PI/2,Math.PI*0.75,arrowJ,0.9).renderOrder=7;
 // red route line on the station floor and the escalator
 // (hall-frame points: the hall group is already shifted, so the raw
 // numbers are used; the remapped ones put the line 75 m north of the hall)
 var red=M(0xe00012,0.5),redPts=(direct?JR_GROUND_RAW:JR_PRE_RAW).slice();
 redPts[0]=[62.8,redPts[0][1],redPts[0][2]]; // begin past the gate machines
 for(var q=1;q<redPts.length;q++){var a=redPts[q-1],b=redPts[q];
  var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);
  var seg=box(0.42,0.04,L,(a[0]+b[0])/2,(a[1]+b[1])/2-0.24,(a[2]+b[2])/2,red,6.5);
  seg.rotation.order='YXZ';seg.rotation.y=Math.atan2(dx,dz);seg.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz));}
}
function buildSapporoConcourse(grp,pts,tags,halfW){
 var on=false;for(var i=0;i<pts.length;i++)if(tags[i]==='sapporoConc')on=true;
 if(!on)return;
 var ja=CFG.lang==='ja';
 function halfAt(z){var best=null,bd=1e9;
  for(var i=0;i<pts.length;i++){if(tags[i]!=='sapporoConc'&&tags[i]!=='chikaho')continue;
   var d=Math.abs(pts[i][1]-z)+Math.abs(pts[i][0]-100);if(d<bd){bd=d;best=i;}}
  return best===null||bd>16?15:halfW[best];}
 function M(c,o,add){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide,
  blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),o===undefined?0.95:o);}
 function box(w,h,d,x,y,z,mat,ord){if(x&&typeof x==="object"){var t_=mat;mat=x;x=y;y=z;z=t_;} // (w,h,d,mat,x,y,z) calls made broken meshes
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;grp.add(m);return m;}
 function plate(w,h,x,y,z,ry,tex){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.DoubleSide}),0.98));
  m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=11;grp.add(m);return m;}
 function blackSign(main,sub,num){return canvasTex(1024,128,function(g){
  g.fillStyle='#14161a';g.fillRect(0,0,1024,128);
  if(num){g.fillStyle='#d9e05a';g.font='800 44px sans-serif';g.textAlign='left';g.fillText('出口',24,66);
   g.font='600 20px sans-serif';g.fillText('Exit',26,100);g.font='800 92px sans-serif';g.fillText(String(num),120,100);}
  g.fillStyle='#ffffff';g.textAlign='left';g.font='800 50px sans-serif';g.fillText(main,num?250:40,70,num?740:940);
  if(sub){g.font='600 26px sans-serif';g.fillStyle='#c8ccd2';g.fillText(sub,num?252:42,108,num?740:940);}});}
 var grey=M(0x9a9894),dark=M(0x3a3a3c),step=M(0xcfc9bc),glass=M(0xbfd8e6,0.35);
 // ticket gates: north gate (east side) and south gate (west side)
 [[stnZ(848),1,L3('南北線 北改札口','南北線 北剪票口')],[stnZ(1215),-1,L3('南北線 南改札口','南北線 南剪票口')]].forEach(function(gt){
  var z=gt[0],sd=gt[1],x0=100+sd*7.5;
  for(var k=0;k<6;k++){var gx=x0+sd*k*1.05;
   box(0.28,1.0,1.6,gx,DEPTH+0.5,z,grey);
   var lt=box(0.3,0.08,0.3,gx,DEPTH+1.02,z-0.6,M(k%2?0x3fd27a:0xff5a4a,0.95,true));}
  box(6.6,0.5,0.2,x0+sd*2.6,DEPTH+2.9,z,dark);
  plate(6.4,0.6,x0+sd*2.6,DEPTH+2.9,z-0.12,0,blackSign(gt[2],'Namboku Line ticket gate')).material.side=THREE.FrontSide;
  plate(6.4,0.6,x0+sd*2.6,DEPTH+2.9,z+0.12,Math.PI,blackSign(gt[2],'Namboku Line ticket gate')).material.side=THREE.FrontSide;});
 // exits along the concourse walls
 STN_EXITS.forEach(function(ex){
  var z=stnZ(ex.y),hw=halfAt(z),wx=100+ex.side*(hw+0.3),ry=ex.side>0?-Math.PI/2:Math.PI/2;
  box(0.2,4.2,5.2,wx+ex.side*0.15,DEPTH+2.1,z,dark,8);
  if(ex.closed){box(0.3,3.6,4.8,wx-ex.side*0.1,DEPTH+1.8,z,M(0xd8d4cc),9);}
  else for(var k=0;k<7;k++)box(1.0,0.28,4.4,wx+ex.side*(0.6+k*0.9),DEPTH+0.2+k*0.55,z,step,9);
  plate(5.2,1.3,wx-ex.side*0.05,DEPTH+4.6,z,ry,blackSign(L3(ex.ja,ex.zh),'',ex.n));});
 // exit 2 at the north end: stairs up to Apia / JR Sapporo
 var e2=blackSign(L3('アピア・JR札幌駅・中央郵便局','APIA・JR札幌站・中央郵局'),'',2);
 [0,Math.PI].forEach(function(r){var pm=plate(9,1.1,100,DEPTH+4.4,stnZ(770)-3.5+(r?-0.05:0.05),r,e2); // 4 m north of the guide signs (screen check #14)
  pm.material.side=THREE.FrontSide;});
 // Ainu culture space (purple on the map) on the west side
 var az0=stnZ(1000),az1=stnZ(1130),ax=100-11.5;
 box(0.2,3.4,az1-az0,ax-2.2,DEPTH+1.7,(az0+az1)/2,M(0x6e3f8e,0.9),8);
 box(4.4,0.1,az1-az0,ax,DEPTH+0.22,(az0+az1)/2,M(0x8a5aa8,0.35,true),8);
 plate(5,0.9,ax+2.3,DEPTH+3.6,(az0+az1)/2,Math.PI/2,canvasTex(512,96,function(g){
  g.fillStyle='#4a2a66';g.fillRect(0,0,512,96);g.fillStyle='#ffffff';g.font='800 44px sans-serif';
  g.textAlign='center';g.fillText(L3('アイヌ空間','愛努文化空間'),256,62);}));
 // passage east to the Toho Line (map: from beside the south gate)
 var tz=stnZ(1248),thw=halfAt(tz),tx=100+thw;
 box(30,0.2,6,tx+15,DEPTH+0.12,tz,M(0xcfc6b2),7);
 box(30,0.2,6,tx+15,DEPTH+4.2,tz,M(0xe2ded6),7);
 box(30,4.2,0.2,tx+15,DEPTH+2.1,tz-3,M(0xece8df),7);box(30,4.2,0.2,tx+15,DEPTH+2.1,tz+3,M(0xece8df),7);
 plate(6,0.7,tx+0.2,DEPTH+4.5,tz,-Math.PI/2,blackSign(L3('東豊線 370m先','東豐線 前方370m'),'Toho Line'));
 // wooden columns with blue light at their feet and seats, between the
 // south gate and exit 11 (owner's photo), west side
 var wood=cMat(new THREE.MeshBasicMaterial({map:canvasTex(64,128,function(g){
   g.fillStyle='#b9894f';g.fillRect(0,0,64,128);
   for(var v=0;v<64;v+=8){g.fillStyle=v%16?'#a8763f':'#c99a5f';g.fillRect(v,0,4,128);}
   g.fillStyle='rgba(60,40,20,0.4)';for(var h=0;h<128;h+=32)g.fillRect(0,h,64,2);}),depthWrite:false}),0.97);
 for(var c=0;c<3;c++){var cz=stnZ(1270)+c*5,cx=100-9;
  var col=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.75,4.2,14),wood);
  col.position.set(cx,DEPTH+2.1,cz);col.renderOrder=9;grp.add(col);
  var glow=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,0.18,14),M(0x3a6cff,0.9,true));
  glow.position.set(cx,DEPTH+0.12,cz);glow.renderOrder=9;grp.add(glow);
  box(1.8,0.45,0.6,cx-2.2,DEPTH+0.45,cz,M(0xb08a5e));}

 // ---- after the subway gates, denser (owner 2026-12-11): lane
 // arrows and glass fences at the gate rows, hanging signs on rods,
 // exit handrails and tactile paving, poster boards, benches.
 var arrowS=canvasTex(64,96,function(g){g.clearRect(0,0,64,96);
  g.fillStyle='rgba(240,240,235,0.92)';g.beginPath();
  g.moveTo(32,4);g.lineTo(56,44);g.lineTo(40,44);g.lineTo(40,92);
  g.lineTo(24,92);g.lineTo(24,44);g.lineTo(8,44);g.closePath();g.fill();});
 [[stnZ(848),1],[stnZ(1215),-1]].forEach(function(gt){
  var z=gt[0],sd=gt[1],x0=100+sd*7.5;
  for(var k=0;k<5;k++){var lx=x0+sd*(k*1.05+0.52);
   var ap=new THREE.Mesh(new THREE.PlaneGeometry(0.36,0.55),
    cMat(new THREE.MeshBasicMaterial({map:arrowS,transparent:true,depthWrite:false,
     side:THREE.DoubleSide}),0.9));
   ap.rotation.set(-Math.PI/2,0,sd>0?Math.PI/2:-Math.PI/2);
   ap.position.set(lx,DEPTH+0.06,z+2.2);ap.renderOrder=8;grp.add(ap);
   box(0.24,0.04,0.24,M(0x1b7be0),x0+sd*k*1.05,DEPTH+1.04,z-0.35);}
  box(0.06,1.1,3.4,glass,x0-sd*1.2,DEPTH+0.55,z,8);
  box(0.06,1.1,3.4,glass,x0+sd*6.6,DEPTH+0.55,z,8);
  [-2.6,2.6].forEach(function(rd){box(0.05,0.8,0.05,M(0x6d7076),
   x0+sd*2.6+rd,DEPTH+3.55,z,8);});});
 // hanging direction signs over the concourse, rods and thickness
 [[stnZ(920),L3('↓ 大通・すすきの方面','↓ 大通・薄野方向'),'Odori / Susukino',
   L3('JR札幌駅・アピア','JR札幌站・APIA'),'JR Sapporo / APIA'],
  [stnZ(1150),L3('出口 11・チ・カ・ホ','出口 11・Chi-Ka-Ho'),'Exit 11 / Chi-Ka-Ho',
   L3('南北線 さっぽろ駅','南北線 札幌站'),'Namboku Line Sapporo']].forEach(function(hs){
  box(7.8,0.85,0.1,dark,100,DEPTH+3.6,hs[0],9);
  [-3.3,3.3].forEach(function(rd){box(0.05,0.9,0.05,M(0x6d7076),100+rd,DEPTH+4.45,hs[0],8);});
  plate(7.6,0.78,100,DEPTH+3.6,hs[0]-0.07,0,blackSign(hs[1],hs[2])).material.side=THREE.FrontSide;
  plate(7.6,0.78,100,DEPTH+3.6,hs[0]+0.07,Math.PI,blackSign(hs[3],hs[4])).material.side=THREE.FrontSide;});
 // exit stairs: handrails and tactile warning at each mouth
 var tactS=canvasTex(64,64,function(g){g.fillStyle='#e8c832';g.fillRect(0,0,64,64);
  g.fillStyle='rgba(120,90,0,0.55)';
  for(var ty=8;ty<64;ty+=16)for(var tx=8;tx<64;tx+=16){
   g.beginPath();g.arc(tx,ty,4.5,0,7);g.fill();}});
 tactS.wrapS=tactS.wrapT=THREE.RepeatWrapping;tactS.repeat.set(10,1);
 STN_EXITS.forEach(function(ex){
  if(ex.closed)return;
  var z=stnZ(ex.y),hw=halfAt(z),wx=100+ex.side*hw;
  [-2.0,2.0].forEach(function(dz){
   var rail=box(6.4,0.07,0.07,M(0x9aa0a3),wx+ex.side*3.1,DEPTH+2.35,z+dz,9);
   rail.rotation.z=ex.side*0.55;
   for(var rp=0;rp<4;rp++)box(0.06,1.0,0.06,M(0x9aa0a3),
    wx+ex.side*(0.7+rp*1.7),DEPTH+0.7+rp*0.85,z+dz,9);});
  var tp=new THREE.Mesh(new THREE.PlaneGeometry(4.4,0.42),
   cMat(new THREE.MeshBasicMaterial({map:tactS,depthWrite:false,side:THREE.DoubleSide}),0.95));
  tp.rotation.set(-Math.PI/2,0,Math.PI/2);
  tp.position.set(wx-ex.side*0.7,DEPTH+0.06,z);tp.renderOrder=8;grp.add(tp);});
 // poster boards and benches along the concourse walls
 [[-1,stnZ(960),'#33505e'],[1,stnZ(1040),'#7a4a3a'],[-1,stnZ(1180),'#3a5a44']].forEach(function(pb){
  var hw2=halfAt(pb[1]),wx2=100+pb[0]*(hw2-0.15);
  box(0.1,1.9,1.3,wx2,DEPTH+1.9,pb[1],M(0xd8d4cc),8);
  plate(1.14,1.74,wx2-pb[0]*0.08,DEPTH+1.9,pb[1],pb[0]>0?-Math.PI/2:Math.PI/2,
   canvasTex(128,192,function(g){g.fillStyle=pb[2];g.fillRect(0,0,128,192);
    g.fillStyle='#f4ecd8';g.fillRect(14,16,100,84);
    g.fillStyle='rgba(255,255,255,0.85)';
    g.fillRect(14,118,100,12);g.fillRect(14,140,72,12);g.fillRect(14,162,88,12);}));});
 [[-8.6,stnZ(1010)],[8.6,stnZ(1090)],[-8.6,stnZ(1230)]].forEach(function(bn){
  box(0.6,0.1,2.4,100+bn[0],DEPTH+0.46,bn[1],M(0xb08a5e),8);
  box(0.1,0.55,2.4,100+bn[0]+(bn[0]<0?-0.28:0.28),DEPTH+0.8,bn[1],M(0xb08a5e),8);
  [-0.95,0.95].forEach(function(dz){box(0.5,0.42,0.09,
   100+bn[0],DEPTH+0.21,bn[1]+dz,M(0x55585e),8);});});
 // exit 11 glass doors across the passage = start of Chi-ka-ho
 var gz=stnZ(1345),ghw=10;
 for(var d=-4;d<=4;d++){var gx2=100+d*2.3;
  if(Math.abs(d)<=1)continue; // doors held open in the middle
  var gp=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.9),glass);gp.position.set(gx2,DEPTH+1.45,gz);gp.renderOrder=10;grp.add(gp);
  box(0.12,3.0,0.12,gx2+1.15,DEPTH+1.5,gz,grey,10);}
 plate(ghw*2-2,0.7,100,DEPTH+4.1,gz-0.1,Math.PI,blackSign(L3('札幌駅前通地下歩行空間 大通・すすきの方面','札幌站前通地下步行空間 大通・薄野方向'),'Sapporo Ekimae-dori Underground Walkway',11));
}
function chikahoWallTex(st){
 // light wall panels with lit poster boxes, digital signage and the
 // glass doors of the buildings that connect along the passage
 return canvasTex(1024,256,function(g){
  g.fillStyle=st.wall;g.fillRect(0,0,1024,256);
  for(var p=0;p<16;p++){g.fillStyle=p%2?'rgba(255,255,255,0.10)':'rgba(0,0,0,0.04)';g.fillRect(p*64,0,64,256);}
  for(var wsh=0;wsh<8;wsh++){var wg=g.createRadialGradient(wsh*128+64,0,4,wsh*128+64,0,120);
   wg.addColorStop(0,'rgba(255,226,170,0.55)');wg.addColorStop(1,'rgba(255,226,170,0)');
   g.fillStyle=wg;g.fillRect(wsh*128,0,128,130);}
  g.fillStyle='rgba(0,0,0,0.18)';for(var q=0;q<=16;q++)g.fillRect(q*64,0,2,256);
  for(var b=0;b<4;b++){var x=b*256,k=b%4;
   if(k===0){ // lit poster box (colour field only, no invented ads)
    g.fillStyle='#f6f3ea';g.fillRect(x+40,40,176,150);
    var gr=g.createLinearGradient(x+48,48,x+208,182);
    gr.addColorStop(0,st.sign[b%st.sign.length]);gr.addColorStop(1,'#f2e9d6');
    g.fillStyle=gr;g.fillRect(x+48,48,160,134);
    g.fillStyle='rgba(255,255,255,0.75)';g.fillRect(x+64,150,96,10);g.fillRect(x+64,166,64,8);}
   else if(k===1){ // digital signage screen
    g.fillStyle='#1a1d22';g.fillRect(x+70,30,116,176);
    var sg=g.createLinearGradient(0,38,0,198);sg.addColorStop(0,'#8fd3ff');sg.addColorStop(1,'#2f6f9e');
    g.fillStyle=sg;g.fillRect(x+76,38,104,160);
    g.fillStyle='rgba(255,255,255,0.8)';g.fillRect(x+88,150,70,8);g.fillRect(x+88,164,50,6);}
   else if(k===2){ // building entrance: glass doors, lit lobby behind
    g.fillStyle='#8c8a84';g.fillRect(x+20,24,216,8);
    var lg=g.createLinearGradient(0,40,0,250);lg.addColorStop(0,'#fff3dc');lg.addColorStop(1,'#e3cfa8');
    g.fillStyle=lg;g.fillRect(x+28,40,200,216);
    g.fillStyle='rgba(60,58,54,0.9)';for(var m=0;m<=4;m++)g.fillRect(x+28+m*50,40,4,216);
    g.fillStyle='rgba(255,255,255,0.25)';g.beginPath();g.moveTo(x+40,256);g.lineTo(x+120,40);
    g.lineTo(x+150,40);g.lineTo(x+70,256);g.closePath();g.fill();}
   else{ // plain panels with a hand rail
    g.fillStyle='rgba(120,112,100,0.55)';g.fillRect(x,150,256,6);}
  }
  g.fillStyle='#9c968a';g.fillRect(0,236,1024,20);   // skirting
 });}

// Pole Town shopfronts: no shop names (owner's rule) - coloured sign
// bands, lit glass, shelves and goods as colour blocks, cream piers.
function poleWallTex(st){
 return canvasTex(1024,256,function(g){
  g.fillStyle=st.wall;g.fillRect(0,0,1024,256);
  for(var b=0;b<4;b++){var x=b*256;
   g.fillStyle=st.sign[b%st.sign.length];g.fillRect(x+12,14,232,40);
   g.fillStyle='rgba(255,250,238,0.92)';
   for(var k=0;k<6;k++)g.fillRect(x+30+k*36,27,22,14);
   var gr=g.createLinearGradient(0,60,0,248);
   gr.addColorStop(0,'#fff6e2');gr.addColorStop(0.6,'#f3e3c2');gr.addColorStop(1,'#e0c9a0');
   g.fillStyle=gr;g.fillRect(x+12,60,232,188);
   for(var sh=0;sh<3;sh++){g.fillStyle='rgba(110,84,54,0.5)';
    g.fillRect(x+22,116+sh*42,212,6);
    for(var it=0;it<9;it++){g.fillStyle=st.sign[(b+it+sh)%st.sign.length];
     g.fillRect(x+28+it*23,88+sh*42,15,26);}}
   g.fillStyle='rgba(255,255,255,0.28)';
   g.beginPath();g.moveTo(x+52,248);g.lineTo(x+150,60);g.lineTo(x+190,60);
   g.lineTo(x+92,248);g.closePath();g.fill();
   g.fillStyle='rgba(90,78,60,0.9)';
   for(var m=0;m<=4;m++)g.fillRect(x+12+m*58,60,4,188);
   g.fillRect(x+12,60,232,5);g.fillRect(x+12,242,232,6);
   g.fillStyle='#d9cdb2';g.fillRect(x,0,10,256);g.fillRect(x+246,0,10,256);}});}
function poleFloorTex(st){
 return canvasTex(512,512,function(g){
  g.fillStyle=st.floorA;g.fillRect(0,0,512,512);
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){
   if((i+j)%2){g.fillStyle=st.floorB;g.fillRect(i*128,j*128,128,128);}
   g.strokeStyle='rgba(120,104,78,0.45)';g.lineWidth=2;
   g.strokeRect(i*128+1,j*128+1,126,126);}
  // dark border strips along the shopfronts (entrance photo)
  g.fillStyle='#5a4a38';g.fillRect(0,0,34,512);g.fillRect(478,0,34,512);
  g.fillStyle='#8a7355';g.fillRect(34,0,8,512);g.fillRect(470,0,8,512);
  for(var k=0;k<700;k++){g.fillStyle=k%3?'rgba(255,255,255,0.07)':'rgba(90,70,45,0.08)';
   g.fillRect((k*197)%512,(k*311)%512,3,3);}
  [150,362].forEach(function(x){
   var rg=g.createLinearGradient(x-40,0,x+40,0);
   rg.addColorStop(0,'rgba(255,244,214,0)');
   rg.addColorStop(0.5,'rgba(255,244,214,0.22)');
   rg.addColorStop(1,'rgba(255,244,214,0)');
   g.fillStyle=rg;g.fillRect(x-40,0,80,512);});});}
function poleCeilTex(st){
 return canvasTex(512,512,function(g){
  g.fillStyle=st.ceil;g.fillRect(0,0,512,512);
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){
   g.strokeStyle='rgba(150,140,120,0.5)';g.lineWidth=2;
   g.strokeRect(i*128+1,j*128+1,126,126);}
  // two rows of bright light panels
  [110,402].forEach(function(x){for(var y=32;y<512;y+=128){
   var rg=g.createRadialGradient(x,y+32,0,x,y+32,70);
   rg.addColorStop(0,'rgba(255,252,240,0.95)');
   rg.addColorStop(1,'rgba(255,246,220,0)');
   g.fillStyle=rg;g.fillRect(x-70,y-38,140,140);
   g.fillStyle='#fffdf4';g.fillRect(x-44,y,88,64);
   g.strokeStyle='rgba(160,148,124,0.7)';g.strokeRect(x-44,y,88,64);}});
  g.fillStyle='rgba(120,110,92,0.55)';g.fillRect(248,0,16,512);});}
function shopWallTex(st){
 if(st.pole)return poleWallTex(st);
 if(st.stn)return stationWallTex(st);
 if(st.chikaho)return chikahoWallTex(st);
 return canvasTex(1024,256,function(g){
  g.fillStyle=st.wall;g.fillRect(0,0,1024,256);
  for(var b=0;b<4;b++){var x=b*256;
   if(st.shop){
    // sign band (no invented shop names: colour boards only)
    g.fillStyle=st.sign[b%st.sign.length];g.fillRect(x+10,18,236,44);
    g.fillStyle='rgba(255,246,224,0.9)';
    for(var k=0;k<5;k++)g.fillRect(x+34+k*42,32,26,16);
    // lit shopfront: mullions, warm interior, silhouettes of shelves
    var gr=g.createLinearGradient(0,70,0,246);
    gr.addColorStop(0,'#ffe9c4');gr.addColorStop(1,'#d8b98a');
    g.fillStyle=gr;g.fillRect(x+14,72,228,168);
    g.fillStyle='rgba(90,64,40,0.55)';
    for(var sh=0;sh<3;sh++)g.fillRect(x+26,120+sh*40,204,7);
    for(var it=0;it<14;it++){g.globalAlpha=0.5;g.fillStyle=st.sign[(b+it)%st.sign.length];
     g.fillRect(x+32+((it*53)%190),96+((it*37)%120),16,22);g.globalAlpha=1;}
    g.fillStyle='rgba(70,48,28,0.35)';g.fillRect(x+14,196,228,44);
    g.fillStyle='rgba(255,255,255,0.34)';
    g.beginPath();g.moveTo(x+40,240);g.lineTo(x+150,72);g.lineTo(x+196,72);
    g.lineTo(x+86,240);g.closePath();g.fill();
    g.fillStyle='rgba(40,34,28,0.9)';
    for(var m=0;m<=4;m++)g.fillRect(x+14+m*57,72,5,168);
    g.fillRect(x+14,72,228,6);
   }else{
    // passage wall: panels, poster boards, wayfinding stripe
    g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(x+12,20,232,216);
    g.fillStyle=st.sign[b%st.sign.length];g.fillRect(x+30,44,120,150);
    g.fillStyle='rgba(255,248,232,0.92)';g.fillRect(x+44,62,92,64);
    g.fillStyle='rgba(40,44,52,0.75)';
    for(var ln=0;ln<4;ln++)g.fillRect(x+44,142+ln*14,92-(ln%2)*26,6);
    g.fillStyle='rgba(232,194,90,0.85)';g.fillRect(x+12,206,232,8);
   }
   g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(x,0,4,256);}
 });}
function floorTex(st){
 if(st.pole)return poleFloorTex(st);
 return canvasTex(512,512,function(g){
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){
   g.fillStyle=(i+j)%2?st.floorA:st.floorB;g.fillRect(i*128,j*128,128,128);
   var gr=g.createLinearGradient(i*128,j*128,i*128+128,j*128+128);
   gr.addColorStop(0,'rgba(255,255,255,0.10)');
   gr.addColorStop(0.5,'rgba(255,255,255,0)');
   gr.addColorStop(1,'rgba(0,0,0,0.12)');
   g.fillStyle=gr;g.fillRect(i*128,j*128,128,128);
   g.strokeStyle='rgba(28,24,18,0.55)';g.lineWidth=3;
   g.strokeRect(i*128+1.5,j*128+1.5,125,125);}
  for(var k=0;k<900;k++){g.fillStyle=k%3?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.08)';
   g.fillRect((k*197)%512,(k*311)%512,3,3);}
  [86,256,426].forEach(function(x){
   var rg=g.createLinearGradient(x-34,0,x+34,0);
   rg.addColorStop(0,'rgba(255,240,205,0)');
   rg.addColorStop(0.5,'rgba(255,240,205,0.20)');
   rg.addColorStop(1,'rgba(255,240,205,0)');
   g.fillStyle=rg;g.fillRect(x-34,0,68,512);});});}
function ceilTex(st){
 if(st.pole)return poleCeilTex(st);
 if(st.chikaho)return canvasTex(512,512,function(g){
  // owner's photos: dark grey slatted ceiling, slats running across
  // the passage, with small round downlights in rows
  g.fillStyle=st.ceil;g.fillRect(0,0,512,512);
  for(var x=0;x<512;x+=8){g.fillStyle='#b4ab9b';g.fillRect(x,0,3,512);
   g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(x+3,0,1,512);}
  [96,256,416].forEach(function(y){for(var x2=64;x2<512;x2+=128){
   var rg=g.createRadialGradient(x2,y,0,x2,y,22);
   rg.addColorStop(0,'#fffaf0');rg.addColorStop(0.45,'rgba(255,240,210,0.9)');rg.addColorStop(1,'rgba(255,240,210,0)');
   g.fillStyle=rg;g.fillRect(x2-22,y-22,44,44);}});});
 return canvasTex(512,512,function(g){
  g.fillStyle=st.ceil;g.fillRect(0,0,512,512);
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){
   g.fillStyle=(i+j)%2?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.08)';
   g.fillRect(i*128,j*128,128,128);
   g.strokeStyle='rgba(0,0,0,0.4)';g.lineWidth=3;
   g.strokeRect(i*128+1.5,j*128+1.5,125,125);}
  [70,442].forEach(function(x){
   g.fillStyle='rgba(255,214,140,0.55)';g.fillRect(x-38,10,76,492);
   g.fillStyle='#fff3d4';g.fillRect(x-26,10,52,492);
   g.fillStyle='#fff8e6';g.fillRect(x-16,10,32,492);});
  [196,256,316].forEach(function(x){
   g.fillStyle='#1e242c';g.fillRect(x-7,0,14,512);
   g.fillStyle='rgba(200,214,228,0.35)';g.fillRect(x-7,0,4,512);});
  for(var v=0;v<4;v++){g.fillStyle='#161c24';g.fillRect(216,v*128+34,80,60);
   g.fillStyle='rgba(190,205,220,0.4)';
   for(var sl=0;sl<5;sl++)g.fillRect(222,v*128+42+sl*11,68,4);}});}function guideSignTex(main,sub,dir){
 // arrow must match the real direction: 'up' = straight ahead,
 // 'right'/'left' = turn that way, 'none' = the facility is here.
 // (Every sign used to draw a right arrow, even straight-ahead ones.)
 dir=dir||'none';
 return canvasTex(1024,160,function(g){
  g.fillStyle='#14202e';g.fillRect(0,0,1024,160);
  g.fillStyle='#e8c25a';g.fillRect(0,0,1024,10);g.fillRect(0,150,1024,10);
  var cx=dir==='none'?512:450;
  g.fillStyle='#f4ecd8';g.font='700 64px sans-serif';g.textAlign='center';
  g.fillText(main,cx,76);
  g.font='600 42px sans-serif';g.fillStyle='#bcd2e6';
  g.fillText(sub,cx,130);
  if(dir==='none')return;
  g.fillStyle='#ffd9a0';g.beginPath();
  if(dir==='up'){ // straight ahead
   g.moveTo(905,22);g.lineTo(955,74);g.lineTo(926,74);g.lineTo(926,138);
   g.lineTo(884,138);g.lineTo(884,74);g.lineTo(855,74);g.closePath();}
  else if(dir==='left'){
   g.moveTo(856,80);g.lineTo(908,42);g.lineTo(908,66);g.lineTo(972,66);
   g.lineTo(972,94);g.lineTo(908,94);g.lineTo(908,118);g.closePath();}
  else{ // right
   g.moveTo(954,80);g.lineTo(902,42);g.lineTo(902,66);g.lineTo(838,66);
   g.lineTo(838,94);g.lineTo(902,94);g.lineTo(902,118);g.closePath();}
  g.fill();});}function gateSignTex(name,lines,lineNames){
 return canvasTex(1536,288,function(g){
  g.fillStyle='#101c28';g.fillRect(0,0,1536,288);
  var x=0;lines.forEach(function(c){g.fillStyle=c;
   g.fillRect(x,0,1536/lines.length,26);x+=1536/lines.length;});
  g.textAlign='left';g.fillStyle='#f6efdc';
  g.font='700 104px sans-serif';g.fillText(name,56,138);
  g.textAlign='right';g.fillStyle='#ffd9a0';g.font='700 118px sans-serif';
  g.fillText(L3('改 札','剪 票 口'),1480,146);
  // line name chips along the bottom, in each line's colour
  var cx=56;g.textAlign='left';g.font='700 52px sans-serif';
  (lineNames||[]).forEach(function(ln,i){
   var w=g.measureText(ln).width+56;
   g.fillStyle=lines[i];g.beginPath();
   if(g.roundRect)g.roundRect(cx,186,w,72,14);else g.rect(cx,186,w,72);
   g.fill();g.fillStyle='#ffffff';g.fillText(ln,cx+28,238);cx+=w+24;});
  g.fillStyle='rgba(255,255,255,0.75)';g.font='600 44px sans-serif';
  g.textAlign='right';
  g.fillText(L3('のりば・出口 ↑','月台・出口 ↑'),1480,240);});}
function concourseTex(lines,lineNames){
 // back wall of the concourse: platforms sign, stairs and escalator beyond
 return canvasTex(1536,512,function(g){
  g.fillStyle='#3d454e';g.fillRect(0,0,1536,512);
  for(var i=0;i<24;i++){g.fillStyle=i%2?'rgba(255,255,255,0.045)':'rgba(0,0,0,0.07)';
   g.fillRect(i*64,0,64,512);}
  g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(0,452,1536,60);
  // hanging platform sign
  g.fillStyle='#14202e';g.fillRect(288,36,960,128);
  var x=288;lines.forEach(function(c){g.fillStyle=c;
   g.fillRect(x,36,960/lines.length,18);x+=960/lines.length;});
  g.fillStyle='#f6efdc';g.textAlign='center';g.font='700 72px sans-serif';
  g.fillText((L3('のりば　','月台　'))+(lineNames||[]).join('・'),768,128);
  // stairs down (left) and escalator (right), seen from the concourse
  function stairs(sx,w,esc){
   g.fillStyle='#20262e';g.fillRect(sx,196,w,256);
   for(var s=0;s<8;s++){var y=226+s*28;
    g.fillStyle=s%2?'#59636e':'#6b7681';
    g.fillRect(sx+18+s*(esc?10:16),y,w-36-s*(esc?20:32),16);}
   g.strokeStyle='#c8d2dc';g.lineWidth=9;g.beginPath();
   g.moveTo(sx+8,214);g.lineTo(sx+w*0.42,452);g.stroke();
   g.beginPath();g.moveTo(sx+w-8,214);g.lineTo(sx+w*0.58,452);g.stroke();
   if(esc){g.strokeStyle='#2c343e';g.lineWidth=16;g.beginPath();
    g.moveTo(sx+26,206);g.lineTo(sx+w*0.44,452);g.stroke();
    g.beginPath();g.moveTo(sx+w-26,206);g.lineTo(sx+w*0.56,452);g.stroke();}}
  stairs(120,520,false);stairs(896,520,true);
  g.fillStyle='#ffd9a0';g.font='700 46px sans-serif';
  g.fillText(L3('階段','樓梯'),380,190);
  g.fillText(L3('エスカレーター','電扶梯'),1156,190);});}
function laneArrowTex(ok){
 return canvasTex(128,128,function(g){
  g.clearRect(0,0,128,128);
  g.fillStyle=ok?'#2ee66e':'#ff4a3c';
  if(ok){g.beginPath();g.moveTo(44,14);g.lineTo(84,14);g.lineTo(84,66);
   g.lineTo(112,66);g.lineTo(64,116);g.lineTo(16,66);g.lineTo(44,66);
   g.closePath();g.fill();}
  else{g.lineWidth=20;g.strokeStyle='#ff4a3c';g.beginPath();
   g.moveTo(26,26);g.lineTo(102,102);g.moveTo(102,26);g.lineTo(26,102);g.stroke();}});}
function personTex(){
 return canvasTex(128,256,function(g){
  g.clearRect(0,0,128,256);g.fillStyle='rgba(18,20,26,0.92)';
  g.beginPath();g.arc(64,34,20,0,7);g.fill();
  g.beginPath();
  if(g.roundRect)g.roundRect(34,58,60,104,26);else g.rect(34,58,60,104);
  g.fill();
  g.fillRect(38,156,20,92);g.fillRect(70,156,20,92);
  g.fillStyle='rgba(120,140,165,0.35)';g.fillRect(34,58,12,104);});}
var PERSON_TEX=null;
// Ticket gates beside the passage: the route walks in front of them,
// never through (the underground mall is outside the gates). Built big and
// plain so it reads as a ticket gate at walking eye level.
var GATES=[
 {node:'sapporoSta',key:'stSapporo',dir:[0,1],lines:['#2e9e5e','#3a7bd5'],
  lnJa:['南北線','東豊線'],lnZh:['南北線','東豐線']},
 {node:'odori',key:'stOdori',dir:[0,1],lines:['#2e9e5e','#e8862e','#3a7bd5'],
  lnJa:['南北線','東西線','東豊線'],lnZh:['南北線','東西線','東豐線']},
 {node:'susukino',key:'stSusukino',dir:[0,1],lines:['#2e9e5e'],
  lnJa:['南北線'],lnZh:['南北線']},
 {node:'hosui',key:'stHosui',dir:[-0.26,0.97],lines:['#3a7bd5'],
  lnJa:['東豊線'],lnZh:['東豐線']},
 {node:'nakajima',key:'stNakajima',dir:[-0.26,0.97],lines:['#2e9e5e'],
  lnJa:['南北線'],lnZh:['南北線']}];
function buildGates(grp,routePts){
 if(!PERSON_TEX)PERSON_TEX=personTex();
 var bodyMat=cMat(new THREE.MeshBasicMaterial({color:0xb4bec6,depthWrite:false}),0.96);
 var topMat=cMat(new THREE.MeshBasicMaterial({color:0x232e3a,depthWrite:false}),0.97);
 var flapMat=cMat(new THREE.MeshBasicMaterial({color:0x8fd8f2,depthWrite:false,
  side:THREE.DoubleSide}),0.55);
 var icMat=cMat(new THREE.MeshBasicMaterial({color:0x54ffb0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.95);
 var wallMat=cMat(new THREE.MeshBasicMaterial({color:0x4a545e,depthWrite:false,
  side:THREE.DoubleSide}),0.92);
 var ceilMat=cMat(new THREE.MeshBasicMaterial({color:0x2e353e,depthWrite:false,
  side:THREE.DoubleSide}),0.85);
 var floorMat=cMat(new THREE.MeshBasicMaterial({color:0x7d858d,depthWrite:false,
  side:THREE.DoubleSide}),0.92);
 var tactileMat=cMat(new THREE.MeshBasicMaterial({color:0xc9a227,depthWrite:false,
  side:THREE.DoubleSide}),0.95);
 var railMat=cMat(new THREE.MeshBasicMaterial({color:0xd6dee6,depthWrite:false}),0.9);
 if(UGR&&UGR.gateMats)UGR.gateMats({floor:floorMat,ceil:ceilMat,wall:wallMat,body:bodyMat,top:topMat,rail:railMat},canvasTex,DEPTH);
 var screenMat=cMat(new THREE.MeshBasicMaterial({color:0x9fd8ff,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.8);
 var glassMat=cMat(new THREE.MeshBasicMaterial({color:0xa8c8dc,depthWrite:false,
  side:THREE.DoubleSide}),0.4);
 var personMat=cMat(new THREE.MeshBasicMaterial({map:PERSON_TEX,transparent:true,
  depthWrite:false,side:THREE.DoubleSide}),0.55);
 function box(g,w,h,d,x,y,z,mat,order){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=order||9;g.add(m);return m;}
 function plane(g,w,h,x,y,z,mat,ry,order){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;
  if(ry===-Math.PI/2)m.scale.x=-1; // face the passage without mirrored text
  m.renderOrder=order||10;g.add(m);return m;}
 GATES.forEach(function(gt){
  var p=N[gt.node];
  if(routePts&&!routePts.some(function(q){
   return Math.hypot(q[0]-p[0],q[1]-p[1])<90;}))return;
  var g=new THREE.Group();
  if(gt.node==='susukino'){
   // Susukino terminus, per the official station map: Pole Town
   // opens into the B1 concourse on its north side. Three gate
   // lines (main gate south, Makomanai-bound east, Odori/Sapporo/
   // Asabu-bound west) and exits 1-5 around the intersection.
   // The passage must not pinch shut or end in a blank wall.
   var lnS=L3(gt.lnJa,gt.lnZh);
   var stripeS=cMat(new THREE.MeshBasicMaterial({
    color:new THREE.Color(gt.lines[0]),depthWrite:false}),0.95);
   g.position.set(p[0],0,p[1]);
   var flS=plane(g,34,48,0,DEPTH+0.22,13,floorMat,0,8);
   flS.geometry.rotateX(-Math.PI/2);
   var ceS=plane(g,34,48,0,DEPTH+4.8,13,ceilMat,0,8);
   ceS.geometry.rotateX(Math.PI/2);
   [-8,4,16,28].forEach(function(z){
    box(g,30,0.18,1.6,0,DEPTH+4.55,z,
     cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
      blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.5),9);});
   [-17,17].forEach(function(x){
    plane(g,48,4.8,x,DEPTH+2.4,13,wallMat,Math.PI/2,8);});
   plane(g,34,4.8,0,DEPTH+2.4,37,
    cMat(new THREE.MeshBasicMaterial({map:concourseTex(gt.lines,lnS),
     depthWrite:false,side:THREE.FrontSide}),0.96),Math.PI,8);
   // header where Pole Town enters the concourse, readable both ways
   box(g,34,1.1,0.6,0,DEPTH+4.25,-10,topMat,9);
   [0,Math.PI].forEach(function(ry){
    plane(g,10,1.15,0,DEPTH+3.85,-10+(ry?0.35:-0.35),
     cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
      L3('すすきの駅','薄野站'),
      L3('ポールタウン連絡口・南北線のりば','POLE TOWN連絡口・南北線月台'),'up'),
      depthWrite:false,side:THREE.FrontSide}),0.98),ry,11);});
   // columns
   [[-11,6],[11,6],[-11,22],[11,22]].forEach(function(cp){
    box(g,1.8,4.8,1.8,cp[0],DEPTH+2.4,cp[1],wallMat,9);
    box(g,2.1,0.4,2.1,cp[0],DEPTH+3.7,cp[1],stripeS,9);});
   function gateRow(cx,cz,alongX,count){
    for(var i=0;i<count;i++){var o=-((count-1)*1.5)/2+i*1.5;
     var x=alongX?cx+o:cx,z=alongX?cz:cz+o;
     box(g,alongX?0.6:3.4,1.05,alongX?3.4:0.6,x,DEPTH+0.53,z,bodyMat,9);
     box(g,alongX?0.68:3.4,0.14,alongX?3.4:0.68,x,DEPTH+1.12,z,topMat,9);
     box(g,alongX?0.66:3.4,0.22,alongX?3.4:0.66,x,DEPTH+0.88,z,stripeS,9);
     var ic=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.1,20),icMat);
     ic.position.set(alongX?x:x-1.2,DEPTH+1.22,alongX?z-1.2:z);
     ic.renderOrder=11;g.add(ic);
     if(i<count-1){var lo=o+0.75;
      plane(g,0.85,0.85,alongX?cx+lo:cx-1.9,DEPTH+2.05,alongX?cz-1.9:cz+lo,
       cMat(new THREE.MeshBasicMaterial({map:laneArrowTex(i%3!==2),
        transparent:true,depthWrite:false,side:THREE.DoubleSide}),0.97),
       alongX?Math.PI:-Math.PI/2,11);}}}
   // main gate, south side, facing the concourse
   gateRow(0,29,true,9);
   plane(g,12.5,2.0,0,DEPTH+3.65,26.8,
    cMat(new THREE.MeshBasicMaterial({map:gateSignTex(S[gt.key]||gt.key,gt.lines,lnS),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   // the same gate seen from inside (the tour starts here): exit sign
   plane(g,10,1.4,0,DEPTH+3.4,27.3,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('出口','出口'),
     L3('ポールタウン・すすきの交差点','POLE TOWN・薄野十字路口'),'up'),
     depthWrite:false,side:THREE.FrontSide}),0.98),0,11);
   // north-east gate (Makomanai-bound) and north-west gate
   // (Odori / Sapporo / Asabu-bound), beside the Pole Town mouth
   gateRow(14.6,1,false,5);
   gateRow(-14.6,1,false,5);
   plane(g,7.5,1.25,13.2,DEPTH+3.6,1,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('真駒内方面改札','往真駒內方向剪票口'),
     L3('のりば','月台')),
     depthWrite:false,side:THREE.FrontSide}),0.98),-Math.PI/2,11);
   plane(g,8.5,1.25,-13.2,DEPTH+3.6,1,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('大通・さっぽろ・麻生方面改札','往大通・札幌・麻生方向剪票口'),
     L3('のりば','月台')),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI/2,11);
   // exit direction signs over the concourse
   plane(g,8,1.25,8.5,DEPTH+3.7,13,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('1・3番出口','1・3號出口'),
     L3('すすきの交差点・薄野交番','薄野十字路口・薄野交番'),'right'),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   plane(g,8.5,1.25,-8.5,DEPTH+3.7,13,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('2・4・5番出口','2・4・5號出口'),
     L3('市電すすきの停留場・COCONO SUSUKINO','市電薄野站・COCONO SUSUKINO'),'left'),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   // stairs up at the east and west sides, with exit numbers
   [[15.2,'1・3'],[-15.2,'2・4・5']].forEach(function(sd){
    for(var s2=0;s2<6;s2++)
     box(g,3.2,0.32,1.1,sd[0],DEPTH+0.5+s2*0.62,17+s2*1.05,wallMat,9);
    plane(g,4.6,1.1,sd[0],DEPTH+3.9,15.4,
     cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
      (L3('出口 ','出口 '))+sd[1],
      L3('地上へ','往地面')),
      depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);});
   // ticket machines and staff window along the south wall
   for(var t2=0;t2<3;t2++){var tx=-13.5+t2*3.4;
    box(g,1.5,1.75,0.9,tx,DEPTH+0.88,35.8,bodyMat,9);
    plane(g,1.1,0.8,tx,DEPTH+1.3,35.3,screenMat,Math.PI,10);}
   box(g,9,3.4,2.6,12,DEPTH+1.7,35.6,wallMat,9);
   plane(g,7.5,1.5,12,DEPTH+2.15,34.2,glassMat,Math.PI,10);
   // tactile lines from the Pole Town mouth to the main gate
   [-3,3].forEach(function(x){
    var tp=plane(g,0.45,34,x,DEPTH+0.34,10,tactileMat,0,9);
    tp.geometry.rotateX(-Math.PI/2);});
   [[-6,18],[5,9],[8,24]].forEach(function(pp){
    plane(g,0.55,1.7,pp[0],DEPTH+0.85,pp[1],personMat,Math.PI,9);});
   grp.add(g);return;
  }
  if(gt.node==='sapporoSta'){
   // Sapporo station gates, per Sapporo City Transportation Bureau /
   // station maps: the Namboku Line station (N06, Kita-4 Nishi-4)
   // sits under Ekimae-dori with north and south gate lines on B1;
   // the Toho Line station (H07, Kita-4 Nishi-2) is a separate
   // concourse ~250m east, reached by the Kita-4 underground
   // passage outside the gates (transfer = exit once, re-enter
   // within 30 min; yellow transfer machines at the south gates).
   // JR Sapporo Station connects north through the Apia mall.
   // The route walks the concourse in front of the gates, never
   // through them, so gate rows sit on the east side.
   var ja=CFG.lang==='ja';
   var greenS=cMat(new THREE.MeshBasicMaterial({color:0x2e9e5e,depthWrite:false}),0.95);
   var blueS=cMat(new THREE.MeshBasicMaterial({color:0x3a7bd5,depthWrite:false}),0.95);
   var yellowS=cMat(new THREE.MeshBasicMaterial({color:0xc9a227,depthWrite:false}),0.96);
   g.position.set(p[0],0,p[1]);
   var flP=plane(g,58,98,6,DEPTH+0.22,0,floorMat,0,8);
   flP.geometry.rotateX(-Math.PI/2);
   var ceP=plane(g,58,98,6,DEPTH+5.4,0,ceilMat,0,8);
   ceP.geometry.rotateX(Math.PI/2);
   [-36,-18,0,18,36].forEach(function(z){
    box(g,40,0.18,1.8,6,DEPTH+5.12,z,
     cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
      blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.5),9);});
   // side walls; east wall carries the platform back-wall texture
   plane(g,98,5.4,-23,DEPTH+2.7,0,wallMat,Math.PI/2,8);
   plane(g,98,5.4,35,DEPTH+2.7,0,
    cMat(new THREE.MeshBasicMaterial({map:concourseTex(['#2e9e5e'],
     [L3('南北線','南北線')]),depthWrite:false,side:THREE.FrontSide}),0.96),
    -Math.PI/2,8);
   // columns with line-colour bands (green west, blue east)
   [-32,0,32].forEach(function(z){
    box(g,2,5.4,2,-15,DEPTH+2.7,z,wallMat,9);
    box(g,2.3,0.45,2.3,-15,DEPTH+4.1,z,greenS,9);
    box(g,2,5.4,2,27,DEPTH+2.7,z,wallMat,9);
    box(g,2.3,0.45,2.3,27,DEPTH+4.1,z,blueS,9);});
   function gateRowP(cz,count,stripe,yellowIdx){
    for(var i=0;i<count;i++){var x=4.5+i*2.45;
     var bm=(i===yellowIdx)?yellowS:bodyMat;
     box(g,0.65,1.05,3.6,x,DEPTH+0.53,cz,bm,9);
     box(g,0.73,0.14,3.6,x,DEPTH+1.12,cz,topMat,9);
     box(g,0.71,0.22,3.6,x,DEPTH+0.88,cz,stripe,9);
     var ic=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.1,20),icMat);
     ic.position.set(x,DEPTH+1.22,cz-1.25);ic.renderOrder=11;g.add(ic);
     var ic2=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.1,20),icMat);
     ic2.position.set(x,DEPTH+1.22,cz+1.25);ic2.renderOrder=11;g.add(ic2);
     box(g,0.24,0.08,0.65,x,DEPTH+1.2,cz,topMat,10);
     if(i<count-1){var lx=x+1.3;
      plane(g,1.7,0.85,lx,DEPTH+0.55,cz+0.6,flapMat,Math.PI/2,9);
      [-2.3,2.3].forEach(function(dz){
       plane(g,0.9,0.9,lx,DEPTH+2.1,cz+dz,
        cMat(new THREE.MeshBasicMaterial({map:laneArrowTex(i%3!==2),
         transparent:true,depthWrite:false,side:THREE.DoubleSide}),0.97),
        dz<0?Math.PI:0,11);});}}}
   // north gate line (JR / Apia side) and south gate line
   // (transfer side, one yellow transfer machine), east of the route
   gateRowP(-27,9,greenS,-1);
   gateRowP(27,9,greenS,4);
   // big station sign over the concourse, readable both ways
   [-27,27].forEach(function(cz){
    box(g,30,0.3,0.3,13,DEPTH+4.85,cz,topMat,9);});
   plane(g,15,3.0,10,DEPTH+3.95,-29.6,
    cMat(new THREE.MeshBasicMaterial({map:gateSignTex(
     L3('さっぽろ駅','札幌站（地鐵）'),gt.lines,L3(gt.lnJa,gt.lnZh)),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   plane(g,15,3.0,10,DEPTH+3.95,29.6,
    cMat(new THREE.MeshBasicMaterial({map:gateSignTex(
     L3('さっぽろ駅','札幌站（地鐵）'),gt.lines,L3(gt.lnJa,gt.lnZh)),
     depthWrite:false,side:THREE.FrontSide}),0.98),0,11);
   plane(g,12,1.9,10,DEPTH+3.9,-24.2,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('南北線 北改札口','南北線 北剪票口'),
     L3('JR札幌駅・アピア方面','往JR札幌站・APIA方向')),
     depthWrite:false,side:THREE.FrontSide}),0.98),0,11);
   plane(g,12,1.9,10,DEPTH+3.9,24.2,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('南北線 南改札口','南北線 南剪票口'),
     L3('東豊線のりかえ・チ・カ・ホ方面','東豐線轉乘・往Chi-Ka-Ho方向')),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   // Toho Line direction: separate concourse east via Kita-4 passage
   box(g,1.2,5.4,16,34.4,DEPTH+2.7,0,topMat,9);
   plane(g,15,2.3,33.7,DEPTH+3.95,0,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('東豊線 さっぽろ駅','東豐線 札幌站'),
     L3('北4条地下連絡通路 約250m先','北4條地下連絡通道 前方約250m'),'right'),
     depthWrite:false,side:THREE.FrontSide}),0.98),-Math.PI/2,11);
   box(g,0.5,0.5,16,33.8,DEPTH+2.55,0,blueS,9);
   // JR / Apia direction sign at the north mouth, Chikaho at south
   plane(g,14,2.2,0,DEPTH+4.1,-44,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('JR札幌駅・アピア','JR札幌站・APIA'),
     L3('地下街アピア連絡口','地下街APIA連絡口'),'up'),
     depthWrite:false,side:THREE.FrontSide}),0.98),0,11);
   plane(g,14,2.2,0,DEPTH+4.1,44,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('チ・カ・ホ','Chi-Ka-Ho'),
     L3('大通駅・すすきの方面','往大通站・薄野方向'),'up'),
     depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI,11);
   // ticket machines along the west wall + fare adjustment
   for(var t3=0;t3<6;t3++){var tz2=-20+t3*4.4;
    box(g,0.95,1.78,1.7,-21.5,DEPTH+0.89,tz2,bodyMat,9);
    plane(g,1.25,0.85,-21.0,DEPTH+1.32,tz2,screenMat,Math.PI/2,10);
    box(g,0.16,0.22,1.0,-21.0,DEPTH+0.68,tz2,topMat,10);}
   plane(g,11,1.7,-22.4,DEPTH+3.9,-9,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('きっぷうりば','售票處'),
     L3('精算機・ICチャージ','補票機・IC加值')),
     depthWrite:false,side:THREE.FrontSide}),0.96),Math.PI/2,10);
   // staff window beside the south gates
   box(g,12,3.6,3,-15,DEPTH+1.8,33,wallMat,9);
   plane(g,10,1.6,-15,DEPTH+2.2,31.4,glassMat,Math.PI,10);
   box(g,11,0.18,1.4,-15,DEPTH+1.05,31.2,topMat,10);
   plane(g,8,1.25,-15,DEPTH+3.95,31.4,
    cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
     L3('駅員室','站務室'),
     L3('お忘れ物・ご案内','遺失物・詢問')),
     depthWrite:false,side:THREE.FrontSide}),0.96),Math.PI,10);
   // tactile lines along the route, branching to both gate lines
   [-2.2,2.2].forEach(function(x){
    var tp=plane(g,0.45,88,x,DEPTH+0.34,0,tactileMat,0,9);
    tp.geometry.rotateX(-Math.PI/2);});
   [-27,27].forEach(function(cz){
    var tp2=plane(g,16,0.45,10,DEPTH+0.34,cz+(cz<0?-3.4:3.4),tactileMat,0,9);
    tp2.geometry.rotateX(-Math.PI/2);});
   // people in the concourse, kept quiet
   [[-8,-14],[4,8],[18,-6],[-6,20],[22,16]].forEach(function(pp){
    plane(g,0.55,1.7,pp[0],DEPTH+0.85,pp[1],personMat,Math.PI,9);});
   grp.add(g);return;
  }
  if(gt.node==='odori'){
   // Odori Station B1, per the official station map (city.sapporo.jp):
   // the Namboku Line has a north gate (north-west of the crossing,
   // beside the station office and exit 5) and a south gate (south-west,
   // where Pole Town starts). The Tozai Line is one floor down (B2
   // concourse, B3 platform) under the east-west passage; the Toho Line
   // gates are about 300 m east, past Aurora Town (B3, platform B4).
   // The east side stays open: that is the Aurora Town passage.
   var ja=CFG.lang==='ja';
   g.position.set(p[0],0,p[1]);
   function sm(c,o){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide}),o||0.95);}
   function stTex(main,sub,col,arrow){return canvasTex(1024,160,function(c,w,h){
    c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,22,h);
    c.fillStyle='#ffffff';c.textBaseline='middle';c.font='800 62px sans-serif';
    var x=50;if(arrow==='l'){c.fillText('←',x,64);x+=80;}
    c.fillText(main,x,64,arrow==='r'?820:900);
    if(arrow==='r'){c.textAlign='right';c.fillText('→',w-30,64);c.textAlign='left';}
    if(sub){c.font='600 30px sans-serif';c.fillStyle='#c7d0da';c.fillText(sub,arrow==='l'?130:50,124,880);}});}
   function sign2(w,h,x,y,z,ry,texA,texB){
    var off=[Math.sin(ry)*0.12,Math.cos(ry)*0.12];
    plane(g,w,h,x-off[0],y,z-off[1],cMat(new THREE.MeshBasicMaterial({map:texA,depthWrite:false,side:THREE.FrontSide}),0.98),ry+Math.PI,11);
    plane(g,w,h,x+off[0],y,z+off[1],cMat(new THREE.MeshBasicMaterial({map:texB||texA,depthWrite:false,side:THREE.FrontSide}),0.98),ry,11);}
   var grey=sm(0xb4bec6),dark=sm(0x232e3a),green=sm(0x2e9e5e),blue=sm(0x3a7bd5),paid=sm(0x9fd9b4,0.5),
       brown=sm(0x6b4a32),glass=sm(0xbfd8e6,0.4),step=sm(0xcfc9bc);
   // gate row standing in front of the west wall, facing the passage
   function gateRow(xw,z0,n,label){
    // paid side as a tinted floor, not a wall: the walk from Odori
    // starts on this side and came out through the wall (2026-12-16)
    var pf=plane(g,n*1.15+2,3.0,xw-1.75,DEPTH+0.24,z0+n*0.575,paid,0,7);pf.geometry=pf.geometry.clone().rotateX(-Math.PI/2).rotateY(Math.PI/2);
    for(var k=0;k<n;k++){var gz=z0+k*1.15+0.6;
     box(g,1.6,1.0,0.26,xw+0.8,DEPTH+0.5,gz,grey,9);
     box(g,0.3,0.08,0.3,xw+1.5,DEPTH+1.03,gz,sm(k%2?0x3fd27a:0xff5a4a,0.95),10);}
    box(g,0.2,0.5,n*1.15+1,xw+0.1,DEPTH+3.0,z0+n*0.575,green,10);
    plane(g,n*1.15+1,0.62,xw+0.25,DEPTH+3.0,z0+n*0.575,
     cMat(new THREE.MeshBasicMaterial({map:stTex(label,'Namboku Line',  '#2e9e5e'),depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI/2,11);}
   function machines(xw,z0,n){for(var k=0;k<n;k++){
    box(g,0.7,1.7,1.0,xw+0.35,DEPTH+0.85,z0+k*1.1,blue,9);
    box(g,0.05,0.5,0.7,xw+0.72,DEPTH+1.25,z0+k*1.1,sm(0xe8f4ff,0.9),10);}}
   // north gate + ticket machines + station office + exit 5 (west wall)
   gateRow(-9.8,-24,6,L3('南北線 北改札口','南北線 北剪票口'));
   machines(-9.8,-31,4);
   box(g,0.3,2.6,6,-9.85,DEPTH+1.3,-38,brown,9);
   box(g,0.06,1.0,3.6,-9.65,DEPTH+1.6,-38,glass,10);
   plane(g,5.6,0.6,-9.6,DEPTH+2.95,-38,cMat(new THREE.MeshBasicMaterial({map:stTex(L3('駅事務室','站務室'),'Station Office','#2e9e5e'),depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI/2,11);
   box(g,0.2,4.2,5.2,-10.05,DEPTH+2.1,-46,dark,8);
   for(var k=0;k<7;k++)box(g,1.0,0.28,4.4,-10.6-k*0.9,DEPTH+0.2+k*0.55,-46,step,9);
   plane(g,5.2,0.8,-9.9,DEPTH+4.4,-46,cMat(new THREE.MeshBasicMaterial({map:stTex(L3('出口5 大通公園（西4丁目）','5號出口 大通公園（西4丁目）'),'Exit 5','#d9e05a'),depthWrite:false,side:THREE.FrontSide}),0.98),Math.PI/2,11);
   // south gate where Pole Town starts (west wall of the narrower passage)
   gateRow(-5.3,10,5,L3('南北線 南改札口','南北線 南剪票口'));
   machines(-5.3,17,2);
   // Tozai Line: stairs down to the B2 concourse on the west arm
   for(var k=0;k<8;k++)box(g,1.0,0.2,5,-24-k*0.9,DEPTH+0.1-k*0.42,-5.5,step,9);
   box(g,8.5,0.9,0.2,-27.5,DEPTH+0.45,-8.1,sm(0x8a8f96),9);
   box(g,8.5,0.9,0.2,-27.5,DEPTH+0.45,-2.9,sm(0x8a8f96),9);
   sign2(8,0.8,-27.5,DEPTH+3.5,-5.5,Math.PI/2,stTex(L3('東西線のりば（地下2階）','東西線月台（地下2樓）'),'Tozai Line ↓','#e8862e'));
   // hanging signs at the crossing, readable from every arm
   var tN=stTex(L3('大通駅 南北線のりば','大通站 南北線月台'),L3('札幌駅・すすきの方面','往札幌站・薄野'),'#2e9e5e');
   // two-way sign: walking south, east (Toho) is on the left and west
   // (Tozai) on the right; walking north it is the other way round
   function pairTex(l,lc,r,rc){return canvasTex(1536,160,function(c,w,h){
    c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.textBaseline='middle';
    c.fillStyle=lc;c.fillRect(0,0,18,h);c.fillStyle=rc;c.fillRect(w-18,0,18,h);
    c.fillStyle='#3a4654';c.fillRect(w/2-2,20,4,h-40);
    c.fillStyle='#ffffff';c.font='800 58px sans-serif';
    c.textAlign='left';c.fillText('← '+l[0],44,62,w/2-70);
    c.textAlign='right';c.fillText(r[0]+' →',w-44,62,w/2-70);
    c.font='600 28px sans-serif';c.fillStyle='#c7d0da';
    c.textAlign='left';c.fillText(l[1],104,124,w/2-130);
    c.textAlign='right';c.fillText(r[1],w-104,124,w/2-130);});}
   var TZ=[L3('東西線のりば','東西線月台'),L3('東西線 · 地下2階','東西線 · 地下2樓','Tozai Line · B2')],
       TH=[L3('東豊線のりば 約300m','東豐線月台 約300m'),L3('東豊線 · オーロラタウン','東豐線 · 極光城（Aurora Town）','Toho Line · Aurora Town')],
       southView=pairTex(TH,'#3a7bd5',TZ,'#e8862e'),northView=pairTex(TZ,'#e8862e',TH,'#3a7bd5');
   box(g,0.25,1.5,0.25,0,DEPTH+4.2,-11,dark,9);
   sign2(13,0.95,0,DEPTH+3.4,-11,0,southView,tN);
   sign2(13,0.95,0,DEPTH+3.4,11,0,
    stTex(L3('すすきの方面 ポールタウン','往薄野 POLE TOWN'),'Pole Town','#2e9e5e'),northView);
   sign2(9,0.9,-11,DEPTH+3.4,0,Math.PI/2,tN);
   [[-3,-16],[4,-6],[-2,6],[6,14],[-4,-30]].forEach(function(pp){
    plane(g,0.55,1.7,pp[0],DEPTH+0.85,pp[1],personMat,Math.PI,9);});
   grp.add(g);return;
  }
  var perp=[gt.dir[1],-gt.dir[0]]; // east side of the passage
  var ln=L3(gt.lnJa,gt.lnZh);
  g.position.set(p[0],0,p[1]);
  g.rotation.y=Math.atan2(-perp[1],perp[0]);
  var stripeMat=cMat(new THREE.MeshBasicMaterial({
   color:new THREE.Color(gt.lines[0]),depthWrite:false}),0.95);
  // concourse shell: floor, ceiling with light strips, side walls, back wall
  var fl=plane(g,34,54,22,DEPTH+0.22,0,floorMat,0,8);
  fl.geometry.rotateX(-Math.PI/2);
  var ce=plane(g,34,54,22,DEPTH+4.6,0,ceilMat,0,8);
  ce.geometry.rotateX(Math.PI/2);
  [-14,0,14].forEach(function(z){
   var strip=box(g,30,0.18,1.6,22,DEPTH+4.35,z,
    cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
     blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.5),9);
   strip.rotation.y=0;});
  [-27,27].forEach(function(z){plane(g,34,4.6,22,DEPTH+2.3,z,wallMat,0,8);});
  plane(g,54,4.6,39,DEPTH+2.3,0,
   cMat(new THREE.MeshBasicMaterial({map:concourseTex(gt.lines,ln),
    depthWrite:false,side:THREE.FrontSide}),0.96),-Math.PI/2,8);
  // columns in the concourse
  [-20,20].forEach(function(z){
   box(g,2,4.6,2,30,DEPTH+2.3,z,wallMat,9);
   box(g,2.3,0.4,2.3,30,DEPTH+3.6,z,stripeMat,9);});
  // gate machines: big bodies in a row, lanes between them
  for(var i=0;i<7;i++){var z=-4.5+i*1.5;
   box(g,3.4,1.05,0.6,8.5,DEPTH+0.53,z,bodyMat,9);
   box(g,3.4,0.14,0.68,8.5,DEPTH+1.12,z,topMat,9);
   box(g,3.4,0.22,0.66,8.5,DEPTH+0.88,z,stripeMat,9); // line-colour band
   // glowing IC reader on top, passage end
   var ic=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.1,20),icMat);
   ic.position.set(7.3,DEPTH+1.22,z);ic.renderOrder=11;g.add(ic);
   var ring=new THREE.Mesh(new THREE.TorusGeometry(0.36,0.05,8,24),icMat);
   ring.geometry.rotateX(Math.PI/2);
   ring.position.set(7.3,DEPTH+1.22,z);ring.renderOrder=11;g.add(ring);
   // ticket slot + small display on top
   box(g,0.6,0.08,0.2,9.6,DEPTH+1.2,z,topMat,10);
   plane(g,0.55,0.4,8.1,DEPTH+1.3,z,screenMat,-Math.PI/2,11)
    .rotation.x=-0.5;
   if(i<6){var lz=z+0.75;
    // flap doors in the lane
    var flap=plane(g,1.6,0.85,9.4,DEPTH+0.55,lz,flapMat,0,9);
    // entry arrow / no-entry cross over the lane, facing the passage
    plane(g,0.85,0.85,6.7,DEPTH+2.05,lz,
     cMat(new THREE.MeshBasicMaterial({map:laneArrowTex(i%3!==2),
      transparent:true,depthWrite:false,side:THREE.DoubleSide}),0.97),
     -Math.PI/2,11);
    // tactile paving leading to the lane + floor arrow
    var tp=plane(g,4,0.45,4.6,DEPTH+0.34,lz,tactileMat,0,9);
    tp.geometry.rotateX(-Math.PI/2);
    var fa=plane(g,0.9,0.9,5.4,DEPTH+0.36,lz,
     cMat(new THREE.MeshBasicMaterial({map:laneArrowTex(true),transparent:true,
      depthWrite:false,side:THREE.DoubleSide}),0.8),0,9);
    fa.geometry.rotateX(-Math.PI/2);fa.rotation.z=Math.PI/2;}}
  // railings closing the sides of the gate row
  [-6.2,6.2].forEach(function(z){
   for(var px=5;px<=13;px+=2)box(g,0.12,1.05,0.12,px,DEPTH+0.53,z,railMat,9);
   box(g,9,0.12,0.12,9,DEPTH+1.02,z,railMat,9);
   box(g,9,0.1,0.1,9,DEPTH+0.55,z,railMat,9);});
  // big station + ticket-gate sign over the machines, facing the passage
  plane(g,10.5,1.97,5.8,DEPTH+3.62,0,
   cMat(new THREE.MeshBasicMaterial({map:gateSignTex(S[gt.key]||gt.key,gt.lines,ln),
    depthWrite:false,side:THREE.FrontSide}),0.98),-Math.PI/2,11)
   .material.depthTest=true;
  box(g,0.25,0.25,11,5.8,DEPTH+4.72,0,topMat,9);
  // perpendicular hanging signs, readable while walking along the passage
  [-8,8].forEach(function(z){
   plane(g,6.9,1.3,8,DEPTH+3.7,z,
    cMat(new THREE.MeshBasicMaterial({map:gateSignTex(S[gt.key]||gt.key,gt.lines,ln),
     depthWrite:false,side:THREE.FrontSide}),0.98),z<0?Math.PI:0,11).material.depthTest=true;});
  // ticket machines + fare adjustment along the back wall
  for(var t=0;t<4;t++){var tz=-21+t*5.2;
   box(g,0.9,1.75,1.5,36.6,DEPTH+0.88,tz,bodyMat,9);
   plane(g,1.1,0.8,36.1,DEPTH+1.3,tz,screenMat,-Math.PI/2,10);
   box(g,0.15,0.2,0.9,36.1,DEPTH+0.7,tz,topMat,10);}
  plane(g,7,1.15,36.8,DEPTH+3.55,-13,
   cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
    L3('きっぷうりば','售票處'),
    L3('精算機・ICチャージ','補票機・IC加值')),
    depthWrite:false,side:THREE.FrontSide}),0.96),-Math.PI/2,10);
  // staff window beside the gates
  box(g,3,3.4,11,36.4,DEPTH+1.7,17.5,wallMat,9);
  plane(g,9.5,1.5,34.8,DEPTH+2.15,17.5,glassMat,-Math.PI/2,10);
  box(g,1.6,0.18,10,34.6,DEPTH+1.05,17.5,topMat,10);
  plane(g,5.5,1.05,35.2,DEPTH+3.55,17.5,
   cMat(new THREE.MeshBasicMaterial({map:guideSignTex(
    L3('駅員室','站務室'),
    L3('お忘れ物・ご案内','遺失物・詢問')),
    depthWrite:false,side:THREE.FrontSide}),0.96),-Math.PI/2,10);
  // a few people beyond the gates, kept quiet
  [[27,-9],[29,4],[26,13]].forEach(function(pp){
   plane(g,0.55,1.7,pp[0],DEPTH+0.85,pp[1],personMat,-Math.PI/2,9);});
  grp.add(g);});}

// Underground mall entrances facing the Odori plaza, shaped from the
// real entrances (opening, ceiling, glass doors, sign position/size,
// passage width). Colours stay with the existing palette.
function buildEntrances(grp,routePts){
 var od=N.odori;
 if(!routePts.some(function(q){return Math.hypot(q[0]-od[0],q[1]-od[1])<170;}))return;
 var glassMat=cMat(new THREE.MeshBasicMaterial({color:0xa8c8dc,depthWrite:false,
  side:THREE.DoubleSide}),0.38);
 var frameMat=cMat(new THREE.MeshBasicMaterial({color:0x8a929a,depthWrite:false}),0.95);
 var darkMat=cMat(new THREE.MeshBasicMaterial({color:0x2e2a24,depthWrite:false,
  side:THREE.DoubleSide}),0.92);
 var lightMat2=cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.55);
 var stoneMat=cMat(new THREE.MeshBasicMaterial({color:0x9a8c74,depthWrite:false}),0.94);
 function box(g,w,h,d,x,y,z,mat,order){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=order||9;g.add(m);return m;}
 function plane(g,w,h,x,y,z,mat,ry,order){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.renderOrder=order||10;g.add(m);return m;}
 function signBand(g,text,w,x,y,z,ry){
  [ry,ry+Math.PI].forEach(function(r){
   plane(g,w,w*0.11,x,y,z,
    cMat(new THREE.MeshBasicMaterial({map:signTexture(text,'#24303c','#ffd76a'),
     depthWrite:false,side:THREE.FrontSide}),0.98),r,11);});}
 function glassDoors(g,cx,cz,ry,width){
  // row of glass doors with mullions and push bars, as in the photos
  var dirx=Math.cos(ry),dirz=-Math.sin(ry);
  var n=Math.max(4,Math.round(width/7));
  // the walk goes through one of the doors: leave that door open and
  // take out the frames beside it (the walker and camera passed through
  // a frame at Pole Town, 2026-12-16)
  function routeD(px,pz){var best=1e9;
   for(var k=1;k<(routePts||[]).length;k++){var a=routePts[k-1],b=routePts[k];
    var dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/l2));
    best=Math.min(best,Math.hypot(a[0]+dx*t-px,a[1]+dz*t-pz));}return best;}
  var half=width/n/2;
  for(var i=0;i<n;i++){
   var off=(i-(n-1)/2)*(width/n);
   var x=cx+dirx*off,z=cz+dirz*off;
   var open=routeD(x,z)<half+1.5;
   if(!open){
   plane(g,width/n-0.5,2.6,x,DEPTH+1.3,z,glassMat,ry,10);
   var bar=box(g,width/n-1.6,0.09,0.09,x,DEPTH+1.05,z,frameMat,11);
   bar.rotation.y=ry;}
   var mx=x+dirx*half,mz=z+dirz*half;
   if(routeD(mx,mz)>2.5)box(g,0.16,2.7,0.16,mx,DEPTH+1.35,mz,frameMat,10);
  }
  box(g,width,0.25,0.25,cx,DEPTH+2.72,cz,frameMat,10).rotation.y=ry;
 }
 // --- Aurora Town entrance: east side of the plaza, facing west.
 // Grid ceiling lights, wide sign band, glass door row.
 (function(){
  var g=new THREE.Group();grp.add(g);
  var cx=188,cz=-102;
  signBand(g,L3('オーロラタウン','AURORA TOWN'),17,cx,DEPTH+3.75,cz,-Math.PI/2);
  glassDoors(g,cx,cz,-Math.PI/2,24);
  // grid of ceiling light panels in front of the entrance
  for(var i=0;i<5;i++)for(var j=0;j<7;j++){
   var p=plane(g,3.6,3.0,cx-5-i*4.2,DEPTH+5.2,cz-13.5+j*4.5,lightMat2,0,9);
   p.geometry.rotateX(Math.PI/2);
  }
  // green exit sign beside the doors (shape/position from the photo)
  plane(g,3.2,1.1,cx-1,DEPTH+3.25,cz+15,
   cMat(new THREE.MeshBasicMaterial({color:0x2e9e5e,depthWrite:false,
    side:THREE.DoubleSide}),0.95),-Math.PI/2,11);
 })();
 // --- Pole Town entrance: south side of the plaza, facing north.
 // Striped ceiling lights, dark curved ceiling edge, stone pillars
 // with round ceiling lights, glass doors.
 (function(){
  var g=new THREE.Group();grp.add(g);
  var cx=100,cz=58;
  signBand(g,L3('ポールタウン','POLE TOWN'),16,cx,DEPTH+3.75,cz,Math.PI);
  glassDoors(g,cx,cz,Math.PI,22);
  // striped ceiling: long light strips running into the mall
  for(var i=0;i<9;i++){
   var strip=box(g,1.7,0.16,26,cx-12+i*3,DEPTH+5.0,cz-15,lightMat2,9);
   strip.rotation.y=0;
  }
  // dark curved ceiling edge over the plaza side
  var curve=new THREE.Mesh(
   new THREE.CylinderGeometry(46,46,58,24,1,true,Math.PI*1.08,Math.PI*0.34),
   darkMat);
  curve.rotation.z=Math.PI/2;curve.rotation.y=Math.PI/2;
  curve.position.set(cx,DEPTH+7.5,cz-58);curve.renderOrder=8;g.add(curve);
  // stone pillars with round ceiling lights flanking the entrance
  [-34,34].forEach(function(off){
   var pil=new THREE.Mesh(new THREE.CylinderGeometry(0.65,0.65,5,14),stoneMat);
   pil.position.set(cx+off,DEPTH+2.5,cz-16);pil.renderOrder=9;g.add(pil);
   var disc=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.1,0.22,24),lightMat2);
   disc.position.set(cx+off,DEPTH+4.95,cz-16);disc.renderOrder=9;g.add(disc);
  });
 })();
}
// Department-store entrances off the Odori underground, verified
// against official access pages: Sapporo PARCO connects directly
// to Odori Station / Pole Town B2 (east side, walking south);
// Sapporo Mitsukoshi main building B2 subway entrance at exit 12,
// with the Pole Square (HILOSHI) entrance just south of it;
// Marui Imai Odori-kan B2 entrance on the Kotori-no-hiroba side of
// Aurora Town. No entrance is drawn without that confirmation.
function buildDeptEntrances(grp,routePts){
 var glassMat=cMat(new THREE.MeshBasicMaterial({color:0xb8d4e4,depthWrite:false,
  side:THREE.DoubleSide}),0.45);
 var frameMat=cMat(new THREE.MeshBasicMaterial({color:0x6a6258,depthWrite:false}),0.96);
 var innerMat=cMat(new THREE.MeshBasicMaterial({color:0xf2e2c4,depthWrite:false,
  side:THREE.DoubleSide}),0.9);
 var lightMat3=cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.55);
 function box(g,w,h,d,x,y,z,mat,order){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=order||9;g.add(m);return m;}
 function near(x,z,r){return routePts.some(function(q){
  return Math.hypot(q[0]-x,q[1]-z)<r;});}
 // entrance in a wall: local +x into the store, opening facing -x
 function entrance(x,z,ry,name,sub){
  var rr=ugRemap(x,z);x=rr[0];z=rr[1];
  if(!near(x,z,120))return;
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;grp.add(g);
  // lit interior box behind the opening
  var back=new THREE.Mesh(new THREE.PlaneGeometry(13,4.4),innerMat);
  back.position.set(7,DEPTH+2.2,0);back.rotation.y=-Math.PI/2;
  back.renderOrder=8;g.add(back);
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(7.5,13),innerMat);
  fl.geometry.rotateX(-Math.PI/2);fl.position.set(3.4,DEPTH+0.24,0);
  fl.renderOrder=8;g.add(fl);
  // escalator hint rising inside
  for(var i=0;i<5;i++)
   box(g,1.1,0.3,3.2,2.2+i*1.05,DEPTH+0.55+i*0.55,-2.6,frameMat,9);
  box(g,5.6,0.14,0.14,4.3,DEPTH+2.5,-4.3,frameMat,9).rotation.z=0.48;
  // glass doors across the opening
  for(var d=-2;d<=2;d++){
   var door=new THREE.Mesh(new THREE.PlaneGeometry(2.3,3.1),glassMat);
   door.position.set(0,DEPTH+1.55,d*2.45);door.rotation.y=-Math.PI/2;
   door.renderOrder=10;g.add(door);
   box(g,0.16,3.2,0.16,0,DEPTH+1.6,d*2.45+1.22,frameMat,10);}
  box(g,0.3,0.5,13.4,0,DEPTH+3.35,0,frameMat,10);
  // store sign over the doors, facing the passage
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(11,1.5),
   cMat(new THREE.MeshBasicMaterial({map:guideSignTex(name,sub),
    depthWrite:false,side:THREE.FrontSide}),0.98));
  sign.position.set(-0.25,DEPTH+4.05,0);sign.rotation.y=-Math.PI/2;
  sign.scale.x=-1;sign.renderOrder=11;g.add(sign);
  box(g,0.2,0.16,12,-0.2,DEPTH+4.9,0,lightMat3,10);}
 var ja=CFG.lang==='ja';
 // East wall of Pole Town (corridor centre x=100, half-width ~7-10
 // near the plaza): Mitsukoshi by Pole Square, PARCO further south.
 entrance(110,2,0,L3('札幌三越','札幌三越'),
  L3('本館B2 地下鉄口・12番出口','本館B2 地鐵入口・12號出口'));
 entrance(109,42,0,L3('札幌PARCO','札幌PARCO'),
  L3('地下2階・ポールタウン直結','地下2樓・POLE TOWN直達'));
 // South wall of Aurora Town near Kotori-no-hiroba: Marui Imai.
 entrance(252,-102,-Math.PI/2,L3('丸井今井 札幌本店','丸井今井 札幌本店'),
  L3('大通館B2・小鳥のひろば側玄関','大通館B2・小鳥廣場側玄關'));
}
// Chi-ka-ho intersection plazas (official: three, at Kita-3, Kita-2 and
// Kita-Odori, wider than the rest spaces). Nicknames from the city
// (2012): Kita-3 = キタサンHIROBA, Kita-Odori = ドオリHIROBA. Kita-2 has
// the 12-screen (60-inch x 12) interactive signage wall.
// z = position on the passage in this map (Kita-3 / Kita-2 nodes, and
// the Kita-Odori crossing just north of the Odori concourse).
var CHIKAHO_PLAZAS=[
 {z:-500,ja:'北3条交差点広場',zh:'北3條交叉口廣場',nick:'キタサン HIROBA',kind:'event'},
 {z:-370,ja:'北2条交差点広場',zh:'北2條交叉口廣場',nick:'Sapporo*north2',kind:'screen'},
 {z:-168,ja:'北大通交差点広場',zh:'北大通交叉口廣場',nick:'ドオリ HIROBA',kind:'event'}];
CHIKAHO_PLAZAS.forEach(function(pl){pl.z=ugZ(pl.z);});
function plazaWeight(p){var w=0;
 CHIKAHO_PLAZAS.forEach(function(pl){var d=Math.abs(p[1]-pl.z);
  if(Math.abs(p[0]-100)<30&&d<34){var t=1-d/34;t=t*t*(3-2*t);if(t>w)w=t;}});
 return w;}
function buildChikahoPlazas(grp,pts,tags){
 var ja=CFG.lang==='ja';
 var wood=cMat(new THREE.MeshBasicMaterial({color:0xb08a5e,depthWrite:false}),0.95);
 var white=cMat(new THREE.MeshBasicMaterial({color:0xf4f2ec,depthWrite:false,side:THREE.DoubleSide}),0.95);
 var warm=cMat(new THREE.MeshBasicMaterial({color:0xffe2b0,blending:THREE.AdditiveBlending,
  depthWrite:false,side:THREE.DoubleSide}),0.5);
 var personMat=cMat(new THREE.MeshBasicMaterial({map:PERSON_TEX,transparent:true,
  depthWrite:false,side:THREE.DoubleSide}),0.6);
 function box(w,h,d,x,y,z,mat){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=9;grp.add(m);return m;}
 CHIKAHO_PLAZAS.forEach(function(pl){
  var on=false;
  for(var i=0;i<pts.length;i++)if(tags[i]==='chikaho'&&Math.abs(pts[i][0]-100)<20&&Math.abs(pts[i][1]-pl.z)<14)on=true;
  if(!on)return;
  var x0=100,z0=pl.z;
  // floor: a large pale square set into the passage floor
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(30,40),cMat(new THREE.MeshBasicMaterial({
   map:canvasTex(256,256,function(g){g.fillStyle='#d8d3c6';g.fillRect(0,0,256,256);
    g.strokeStyle='rgba(120,110,90,0.35)';g.lineWidth=2;
    for(var k=0;k<=8;k++){g.beginPath();g.moveTo(k*32,0);g.lineTo(k*32,256);g.stroke();
     g.beginPath();g.moveTo(0,k*32);g.lineTo(256,k*32);g.stroke();}
    g.strokeStyle='rgba(176,138,94,0.55)';g.lineWidth=6;g.strokeRect(12,12,232,232);}),
   depthWrite:false,side:THREE.DoubleSide}),0.9));
  fl.rotation.x=-Math.PI/2;fl.position.set(x0,DEPTH+0.2,z0);fl.renderOrder=8;grp.add(fl);
  // pools of light from the downlights on the plaza floor (photos)
  var poolMat=cMat(new THREE.MeshBasicMaterial({map:canvasTex(64,64,function(g){
   var rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(255,246,226,0.9)');
   rg.addColorStop(1,'rgba(255,246,226,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);}),
   blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),0.5);
  for(var pi=0;pi<3;pi++)for(var pj=0;pj<3;pj++){
   var pool=new THREE.Mesh(new THREE.PlaneGeometry(6,6),poolMat);pool.rotation.x=-Math.PI/2;
   pool.position.set(x0-9+pi*9,DEPTH+0.24,z0-12+pj*12);pool.renderOrder=8;grp.add(pool);}
  // round seats in rows along both sides (Kita-2 plaza photo)
  var seat=cMat(new THREE.MeshBasicMaterial({color:0xc8a66e,depthWrite:false}),0.95);
  [-1,1].forEach(function(sd){for(var r3=0;r3<6;r3++){
   var st3=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.45,12),seat);
   st3.position.set(x0+sd*(12.6+(r3%2)*1.1),DEPTH+0.45,z0-14+r3*5.6);st3.renderOrder=9;grp.add(st3);}});
  // hanging name board over the walkway, readable both ways
  var nt=canvasTex(1024,256,function(g){g.fillStyle='#f6f4ee';g.fillRect(0,0,1024,256);
   g.fillStyle='#2f6f9e';g.fillRect(0,0,1024,18);
   g.fillStyle='#1d2a3a';g.textAlign='center';g.font='800 96px sans-serif';g.fillText(pl.nick,512,128);
   g.font='700 52px sans-serif';g.fillStyle='#4a5a6a';g.fillText(L3(pl.ja,pl.zh),512,212);});
  [0,Math.PI].forEach(function(r){
   var sg=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),cMat(new THREE.MeshBasicMaterial({map:nt,
    depthWrite:false,side:THREE.FrontSide}),0.97));
   sg.position.set(x0,DEPTH+3.9,z0+(r?0.05:-0.05));sg.rotation.y=r;sg.renderOrder=11;grp.add(sg);});
  if(pl.kind==='screen'){
   // 12 screens (4 x 3) on the west wall of the plaza
   for(var c=0;c<4;c++)for(var r2=0;r2<3;r2++){
    var hue=['#7fd0ff','#ffd27a','#9cf0c0','#ff9ab0'][(c+r2)%4];
    var sc=new THREE.Mesh(new THREE.PlaneGeometry(1.32,0.76),cMat(new THREE.MeshBasicMaterial({
     map:canvasTex(128,74,function(g){var gr=g.createLinearGradient(0,0,128,74);
      gr.addColorStop(0,hue);gr.addColorStop(1,'#1d3a5a');g.fillStyle=gr;g.fillRect(0,0,128,74);
      g.fillStyle='rgba(255,255,255,0.7)';g.fillRect(14,50,60,6);}),depthWrite:false,side:THREE.DoubleSide}),0.98));
    sc.position.set(x0-16.6,DEPTH+1.3+r2*0.8,z0-2.1+c*1.36);sc.rotation.y=Math.PI/2;sc.renderOrder=10;grp.add(sc);}
   box(0.2,2.7,5.8,x0-16.8,DEPTH+2.1,z0,cMat(new THREE.MeshBasicMaterial({color:0x1a1d22,depthWrite:false}),0.95));
   // people stopping in front of it
   for(var q=0;q<5;q++){var pm=new THREE.Mesh(new THREE.PlaneGeometry(0.55,1.7),personMat);
    pm.position.set(x0-12+((q*3)%4),DEPTH+0.85,z0-3+q*1.5);pm.rotation.y=Math.PI/2;pm.renderOrder=9;grp.add(pm);}
  }else{
   // event booths: white tents with lit counters on both sides
   [-1,1].forEach(function(side){
    for(var b=0;b<2;b++){
     var bx=x0+side*10.2,bz=z0-7+b*14;
     box(3.6,0.08,3.6,bx,DEPTH+2.6,bz,white);
     [[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]].forEach(function(o){
      box(0.08,2.6,0.08,bx+o[0],DEPTH+1.3,bz+o[1],white);});
     box(3.2,0.9,0.7,bx-side*1.3,DEPTH+0.45,bz,wood);
     box(3.0,0.12,0.6,bx-side*1.3,DEPTH+0.95,bz,warm);
     var pm2=new THREE.Mesh(new THREE.PlaneGeometry(0.55,1.7),personMat);
     pm2.position.set(bx-side*2.6,DEPTH+0.85,bz+0.6);pm2.rotation.y=Math.PI/2;pm2.renderOrder=9;grp.add(pm2);}});
  }
  // benches round the edges of the plaza
  for(var e=0;e<3;e++)[-1,1].forEach(function(side){
   box(3.4,0.45,0.7,x0+side*7.5,DEPTH+0.45,z0-14+e*14,wood);});
 });}
// Chi-ka-ho layout from the official floor map (sapporo-chikamichi.jp,
// sent by the owner 2026-12-10): exits 1-14 with their side, building
// connections, rest spaces and the skylights down the middle. Map rows
// (pixels, north = top) are turned into this map's z with the three
// intersection plazas as anchors. side -1 = west wall, +1 = east wall.
function chikahoZ(y){
 var A=[[320,-625],[785,-500],[1350,-370],[2420,-168]];
 for(var i=1;i<A.length;i++)if(y<=A[i][0]||i===A.length-1){
  var a=A[i-1],b=A[i];return ugZ(a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]));}}

var CHIKAHO_DOORS=[ // yellow "building connection" areas on the map
 {y:560,side:-1,ja:'日本生命札幌ビル',zh:'日本生命札幌大樓'},
 {y:680,side:1,ja:'大同生命札幌ビル miredo',zh:'大同生命札幌大樓 miredo'},
 {y:910,side:1,ja:'sitatte sapporo',zh:'sitatte sapporo'},
 {y:980,side:-1,ja:'赤れんがテラス',zh:'紅磚露台'},
 {y:1165,side:1,ja:'敷島ビル',zh:'敷島大樓'},
 {y:1492,side:-1,ja:'札幌グランドホテル',zh:'札幌格蘭大飯店'},
 {y:1690,side:-1,ja:'札幌ノースプラザ',zh:'札幌North Plaza'},
 {y:1855,side:-1,ja:'北一条地下駐車場',zh:'北一條地下停車場'},
 {y:2275,side:1,ja:'大通ビッセ',zh:'大通BISSE'},
 {y:2330,side:-1,ja:'大通西4ビル',zh:'大通西4大樓'}];
// orange "rest space" bands on the map: benches only there
var CHIKAHO_REST=[{y0:985,y1:1012,side:1},{y0:1080,y1:1205,side:-1},{y0:1490,y1:1710,side:1}];
// small grey rectangles down the centre of the map: the skylights
var CHIKAHO_SKY=[620,945,1072,1198,1527,1700,2083,2290].map(chikahoZ);
function chikahoRestAt(z,side){
 return CHIKAHO_REST.some(function(r){return r.side===side&&z>=chikahoZ(r.y0)-2&&z<=chikahoZ(r.y1)+2;});}
function buildChikahoExits(grp,pts,tags,halfW){
 var ja=CFG.lang==='ja';
 var skyMat=cMat(new THREE.MeshBasicMaterial({map:canvasTex(128,256,function(g){
   var gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#e4eef4');
   g.fillStyle=gr;g.fillRect(0,0,128,256);g.fillStyle='rgba(150,160,170,0.6)';
   for(var v=200;v<250;v+=6)g.fillRect(14,v,100,3);
   g.strokeStyle='#cfd6dc';g.lineWidth=6;g.strokeRect(3,3,122,250);}),
  depthWrite:false,side:THREE.DoubleSide}),0.98);
 var dayMat=cMat(new THREE.MeshBasicMaterial({map:canvasTex(64,128,function(g){
   var rg=g.createRadialGradient(32,64,4,32,64,60);rg.addColorStop(0,'rgba(240,248,255,0.85)');
   rg.addColorStop(1,'rgba(240,248,255,0)');g.fillStyle=rg;g.fillRect(0,0,64,128);}),
  blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),0.45);
 CHIKAHO_SKY.forEach(function(z){
  var on=false;for(var i=0;i<pts.length;i++)if(tags[i]==='chikaho'&&Math.abs(pts[i][1]-z)<12&&Math.abs(pts[i][0]-100)<20)on=true;
  if(!on)return;
  var well=new THREE.Mesh(new THREE.PlaneGeometry(3.4,8),skyMat);
  well.rotation.x=Math.PI/2;well.position.set(100,DEPTH+4.55,z);well.renderOrder=10;grp.add(well);
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(6,12),dayMat);
  fl.rotation.x=-Math.PI/2;fl.position.set(100,DEPTH+0.26,z+1);fl.renderOrder=8;grp.add(fl);});
 function halfAt(z){var best=null,bd=1e9;
  for(var i=0;i<pts.length;i++){if(tags[i]!=='chikaho')continue;
   var d=Math.abs(pts[i][1]-z)+Math.abs(pts[i][0]-100);if(d<bd){bd=d;best=i;}}
  return best===null||bd>14?null:halfW[best];}
 var dark=cMat(new THREE.MeshBasicMaterial({color:0x3a3a3c,depthWrite:false,side:THREE.DoubleSide}),0.95);
 var stepMat=cMat(new THREE.MeshBasicMaterial({color:0xcfc9bc,depthWrite:false}),0.95);
 var railMat=cMat(new THREE.MeshBasicMaterial({color:0x8e8c88,depthWrite:false}),0.95);
 var glass=cMat(new THREE.MeshBasicMaterial({color:0xbfd8e6,depthWrite:false,side:THREE.DoubleSide}),0.45);
 var lobby=cMat(new THREE.MeshBasicMaterial({color:0xf4e2c0,depthWrite:false,side:THREE.DoubleSide}),0.9);
 function box(w,h,d,x,y,z,mat,ord){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;grp.add(m);return m;}
 function plate(w,h,x,y,z,ry,tex){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),cMat(new THREE.MeshBasicMaterial({map:tex,
   depthWrite:false,side:THREE.FrontSide}),0.98));
  m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=11;grp.add(m);return m;}
 CHIKAHO_EXITS.forEach(function(ex){
  ex.z=chikahoZ(ex.y);var hw=halfAt(ex.z);if(hw===null)return;
  var wx=100+ex.side*(hw+0.3),ry=ex.side>0?-Math.PI/2:Math.PI/2;
  // opening in the wall with stairs rising away from the passage
  box(0.2,4.2,5.2,wx+ex.side*0.15,DEPTH+2.1,ex.z,dark,8);
  for(var k=0;k<7;k++)box(1.0,0.28,4.4,wx+ex.side*(0.6+k*0.9),DEPTH+0.2+k*0.55,ex.z,stepMat,9);
  [-2.3,2.3].forEach(function(o){
   var r=box(6.6,0.08,0.08,wx+ex.side*3.2,DEPTH+2.6,ex.z+o,railMat,9);r.rotation.z=-ex.side*0.55;});
  // exit sign over the opening: yellow number, destination
  var t=canvasTex(512,128,function(g){g.fillStyle='#14161a';g.fillRect(0,0,512,128);
   g.fillStyle='#d9e05a';g.font='800 44px sans-serif';g.textAlign='left';g.fillText('出口',18,62);
   g.font='600 20px sans-serif';g.fillText('Exit',20,96);
   g.font='800 92px sans-serif';g.fillText(String(ex.n),112,98);
   g.fillStyle='#ffffff';g.textAlign='left';g.font='700 40px sans-serif';
   g.fillText(L3('出口','出口'),-999,-999);
   g.font='700 32px sans-serif';g.fillStyle='#ffffff';g.fillText(L3(ex.ja,ex.zh),224,76,280);});
  plate(5.2,1.3,wx-ex.side*0.05,DEPTH+4.6,ex.z,ry,t);});
 CHIKAHO_DOORS.forEach(function(dr){
  dr.z=chikahoZ(dr.y);var hw=halfAt(dr.z);if(hw===null)return;
  var wx=100+dr.side*(hw+0.3),ry=dr.side>0?-Math.PI/2:Math.PI/2;
  // lit lobby behind a row of glass doors
  box(0.1,3.2,7.2,wx+dr.side*2.4,DEPTH+1.6,dr.z,lobby,8);
  for(var d=-1;d<=1;d++){
   var gl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.9),glass);
   gl.position.set(wx,DEPTH+1.45,dr.z+d*2.35);gl.rotation.y=ry;gl.renderOrder=10;grp.add(gl);
   box(0.12,3.0,0.12,wx,DEPTH+1.5,dr.z+d*2.35+1.17,railMat,10);}
  var t=canvasTex(512,96,function(g){g.fillStyle='#2a2622';g.fillRect(0,0,512,96);
   g.fillStyle='#f4ecd8';g.font='700 44px sans-serif';g.textAlign='center';
   g.fillText(L3(dr.ja,dr.zh),256,52,480);
   g.font='600 24px sans-serif';g.fillStyle='#e8c25a';g.fillText(L3('地下直結','地下直達'),256,84);});
  plate(6.4,1.2,wx-dr.side*0.05,DEPTH+3.6,dr.z,ry,t);});}
function buildCorridor(dense,segTags){
 var grp=new THREE.Group();
 var ceilY=DEPTH+4.6; // real passage ceiling height, below street level
 if(!PERSON_TEX)PERSON_TEX=personTex();
 // resample to ~11 m so width changes and fittings flow while walking
 var pts=[],tags=[];
 for(var i0=0;i0<dense.length;i0++){
  if(i0===0){pts.push(dense[0]);tags.push((segTags&&segTags[0])||'chikaho');continue;}
  var a0=dense[i0-1],b0=dense[i0];
  var d0=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),n0=Math.max(1,Math.round(d0/11));
  for(var j0=1;j0<=n0;j0++){
   pts.push([a0[0]+(b0[0]-a0[0])*j0/n0,a0[1]+(b0[1]-a0[1])*j0/n0]);
   tags.push((segTags&&segTags[i0])||'chikaho');}}
 var origN=pts.length;
 (function(){ // extend 33 m past the end, same segment style
  var a=pts[pts.length-2],b=pts[pts.length-1];
  var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz)||1;
  for(var e=1;e<=6;e++){pts.push([b[0]+dx/ln*11*e,b[1]+dz/ln*11*e]);
   tags.push(tags[tags.length-1]);}})();
 // passage half-width by place: wide concourses and Chi-ka-ho, narrower
 // Pole Town shop rows, pinching down at the exit stairs. Real relative
 // widths, smoothed so the space breathes as you walk.
 var arc=[0];
 for(var i1=1;i1<pts.length;i1++)
  arc.push(arc[i1-1]+Math.hypot(pts[i1][0]-pts[i1-1][0],pts[i1][1]-pts[i1-1][1]));
 var total=arc[arc.length-1]||1;
 if(UGR&&UGR.segStyle&&!SEG_STYLE._ugr){SEG_STYLE._ugr=1;UGR.segStyle(SEG_STYLE);}
 var halfW=pts.map(function(p,i){
  var st=SEG_STYLE[tags[i]]||SEG_STYLE.chikaho,w=st.half||8.8;
  if(tags[i]==='chikaho'){var pw=plazaWeight(p);if(pw>0)w=w+(17-w)*pw;}
  GATES.forEach(function(gt){var gp=N[gt.node];
   var d=Math.hypot(p[0]-gp[0],p[1]-gp[1]);
   if(d<85){var t=1-d/85;t=t*t*(3-2*t);w=Math.max(w,7+3*t);}});
  var od=N.odori,odD=Math.hypot(p[0]-od[0],p[1]-od[1]);
  if(odD<150){var ot=1-odD/150;ot=ot*ot*(3-2*ot);w=Math.max(w,10+12*ot);}
  var dEnd=total-arc[i];
  // Pole Town does not pinch shut at Susukino: it opens into the
  // station B1 concourse (official station map), so widen instead.
  var endPt=pts[pts.length-1];
  var atSusukino=Math.hypot(endPt[0]-N.susukino[0],endPt[1]-N.susukino[1])<30;
  if(dEnd<60){var t2=1-dEnd/60;t2=t2*t2*(3-2*t2);
   w=atSusukino?Math.max(w,w+(11-w)*t2):w+(5.0-w)*t2;}
  return w;});
 for(var sm=0;sm<2;sm++)halfW=halfW.map(function(w,i){
  var a=halfW[Math.max(0,i-1)],b=halfW[Math.min(halfW.length-1,i+1)];
  return (a+w*2+b)/4;});
 if(UGR&&UGR.halfW)halfW=UGR.halfW(halfW,pts,tags)||halfW;
 var mats={};
 function styleMats(name){
  if(mats[name])return mats[name];
  var st=SEG_STYLE[name]||SEG_STYLE.chikaho;
  var wt=shopWallTex(st),ft=floorTex(st),ct=ceilTex(st);
  if(UGR&&UGR.tex){var rt=UGR.tex(st,{canvasTex:canvasTex,shopWallTex:shopWallTex});if(rt){wt=rt.wall||wt;ft=rt.floor||ft;ct=rt.ceil||ct;}}
  ft.repeat.set(3,3);ct.repeat.set(2.4,2.6);
  mats[name]={
   wall:cMat(new THREE.MeshBasicMaterial({map:wt,depthWrite:false,side:THREE.DoubleSide}),0.97),
   floor:cMat(new THREE.MeshBasicMaterial({map:ft,depthWrite:false,side:THREE.DoubleSide}),0.97),
   ceil:cMat(new THREE.MeshBasicMaterial({map:ct,depthWrite:false,side:THREE.DoubleSide}),0.96),st:st};
  return mats[name];}
 var ceilYs=pts.map(function(p){
  var od=N.odori,d=Math.hypot(p[0]-od[0],p[1]-od[1]);
  if(d>=150)return ceilY;
  var t=1-d/150;t=t*t*(3-2*t);return ceilY+Math.min(3.4,Math.max(0,-DEPTH-5.8))*t;}); // plaza ceiling stays below street
 var runs=[],cur=null;
 for(var i=0;i<pts.length;i++){
  if(!cur||cur.tag!==tags[i]){cur={tag:tags[i],idx:[]};runs.push(cur);}
  cur.idx.push(i);}
 for(var r=1;r<runs.length;r++)runs[r].idx.unshift(runs[r-1].idx[runs[r-1].idx.length-1]);
 var lightMat=cMat(new THREE.MeshBasicMaterial({color:0xffe9c0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.32);
 var pillarMat=cMat(new THREE.MeshBasicMaterial({color:0x9a8c74,depthWrite:false}),0.92);
 var chkPillar=cMat(new THREE.MeshBasicMaterial({color:0xebe3d1,depthWrite:false}),0.95);
 var chkRed=cMat(new THREE.MeshBasicMaterial({color:0xc8262e,depthWrite:false}),0.95);
 var chkRing=cMat(new THREE.MeshBasicMaterial({color:0x9c9a95,depthWrite:false}),0.95);
 var chkWraps=['#3e7fbf','#d8553e','#e8c64a','#5aa07a'].map(function(c){
  return cMat(new THREE.MeshBasicMaterial({map:canvasTex(256,128,function(g){
   g.fillStyle='#f4f2ec';g.fillRect(0,0,256,128);g.fillStyle=c;g.fillRect(0,10,256,84);
   g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(20,100,120,8);g.fillRect(20,114,80,6);}),
   depthWrite:false}),0.95);});
 var chkBench=cMat(new THREE.MeshBasicMaterial({color:0xb08a5e,depthWrite:false}),0.94);
 var pillarDark=cMat(new THREE.MeshBasicMaterial({color:0x3a352c,depthWrite:false}),0.92);
 var pillarBand=cMat(new THREE.MeshBasicMaterial({color:0xe8c25a,
  blending:THREE.AdditiveBlending,depthWrite:false}),0.5);
 var tactileMat=cMat(new THREE.MeshBasicMaterial({color:0xc9a227,depthWrite:false,
  side:THREE.DoubleSide}),0.7);
 var personMat=cMat(new THREE.MeshBasicMaterial({map:PERSON_TEX,transparent:true,
  depthWrite:false,side:THREE.DoubleSide}),0.5);
 runs.forEach(function(run){
  var m=styleMats(run.tag),idx=run.idx;
  if(idx.length<2)return;
  var rp=idx.map(function(i){return pts[i];});
  var rw=idx.map(function(i){return halfW[i];});
  var floor=offsetRibbon(rp,0,rw.map(function(w){return w*2+0.6;}),DEPTH+0.15,m.floor,0.5);
  floor.renderOrder=8;grp.add(floor);
  // live page: no flat ceiling (or ceiling lights) over the exit stairs,
  // where the stair-shaft cover rises instead; the arrow climbed through
  // it in view of the camera (2026-12-16, Odori -> Richmond)
  var shaftA=(UGR&&UGR.exitPlan)||origN<3?1e9:origN-3,shaftB=origN-1;
  var cPieces=[[]];idx.forEach(function(i){
   if(i>shaftA&&i<shaftB){if(cPieces[cPieces.length-1].length)cPieces.push([]);return;}
   if(i===shaftB&&cPieces[cPieces.length-1].length&&cPieces[cPieces.length-1][cPieces[cPieces.length-1].length-1]===shaftA)cPieces.push([]);
   cPieces[cPieces.length-1].push(i);});
  cPieces=cPieces.filter(function(c){return c.length>1;});
  // the stretch under the stair cover gets a flat ceiling of its own: left
  // out, the walk up to the stairs showed a black hole overhead (tour shots
  // 2026-12-17). It is a separate piece, so when the arrow climbs through
  // it only this piece is hidden, not the whole passage ceiling.
  if(shaftA<1e9){var tailC=idx.filter(function(i){return i>=shaftA&&i<=shaftB;});if(tailC.length>1)cPieces.push(tailC);}
  cPieces.forEach(function(ci){
   var ceil=offsetRibbon(ci.map(function(i){return pts[i];}),0,ci.map(function(i){return halfW[i]*2+1.6;}),
    ci.map(function(i){return ceilYs[i];}),m.ceil,0.45);
   ceil.renderOrder=8;ceil.userData.ugCeil=true;grp.add(ceil);}); // the walk camera may hide the part it climbs through
  // corners: the ceiling ribbon leaves a wedge open on the outside of a
  // sharp bend, a black hole overhead while walking round it (tour shots
  // 2026-12-17). A round patch at the ceiling height closes it.
  idx.forEach(function(i,k){if(k===0||k===idx.length-1)return;
   var a=pts[idx[k-1]],b=pts[i],c=pts[idx[k+1]];
   var ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-b[0],vz=c[1]-b[1],lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz);
   var nearEnd=shaftA<1e9&&i>=shaftA-2&&i<=shaftB; // the turn into the exit stairs as well
   if(!lu||!lv||(!nearEnd&&(ux*vx+uz*vz)/(lu*lv)>0.985))return;
   var patch=new THREE.Mesh(new THREE.CircleGeometry(halfW[i]+1.5,20),m.ceil);
   patch.rotation.x=Math.PI/2;patch.position.set(b[0],ceilYs[i]-0.01,b[1]);
   patch.renderOrder=8;patch.userData.ugCeil=true;grp.add(patch);});
  // tactile paving line down one side of the passage
  var tacOffs=m.st.chikaho?[-5.1,5.1]:(m.st.pole?[-3.4,3.4]:null);
  (tacOffs||[null]).forEach(function(to){
   var tac=offsetRibbon(rp,to===null?rw.map(function(w){return -w+2.3;}):to,0.6,DEPTH+0.32,tactileMat,2.2);
   tac.renderOrder=9;grp.add(tac);});
  if(run.tag==='pole')drawPoleShops(grp,rp,rw); // shop fronts with their real names
  if(run.tag==='aurora')drawAuroraShops(grp,rp,rw);
  if(run.tag==='apia'&&!grp.userData.apiaShops){grp.userData.apiaShops=true;drawApiaShops(grp,rp,rw);}
  [-1,1].forEach(function(side){
   // wall in chunks, leaving an opening where a ticket gate stands
   var chunk=[],chunkOff=[],chunkCeil=[],chunkS=[];
   function flush(){
    if(chunk.length>1){
     var wall=UGR&&UGR.wallMesh?UGR.wallMesh(chunkS,DEPTH,m.wall):wallRibbon(chunk,chunkOff,DEPTH,chunkCeil,m.wall);
     wall.renderOrder=8;wall.userData.ugWall=true;grp.add(wall);}
    chunk=[];chunkOff=[];chunkCeil=[];chunkS=[];}
   // wall samples (1 m steps where the trial page opens the wall partway)
   var ws=UGR&&UGR.wallSamples?UGR.wallSamples(idx,pts,halfW,ceilYs,side,0.3):idx.map(function(ix,wi){
    return{p:pts[ix],off:side*(halfW[ix]+0.3),cy:ceilYs[ix],pa:pts[idx[Math.max(0,wi-1)]],pb:pts[idx[Math.min(idx.length-1,wi+1)]]};});
   for(var wj=0;wj<ws.length;wj++){
    var p=ws[wj].p,off=ws[wj].off;
    var atGate=false;
    if(side>0)for(var gi=0;gi<GATES.length;gi++){var gp=N[GATES[gi].node];
     if(Math.hypot(p[0]-gp[0],p[1]-gp[1])<30&&p[0]+off>gp[0]+2)atGate=true;}
    if(!atGate&&UGR&&UGR.wallGap&&(ws[wj].gap||UGR.wallGap(p,side,run.tag,off,ws[wj].pa,ws[wj].pb)))atGate=true;
    if(atGate){flush();continue;}
    chunk.push(p);chunkOff.push(off);chunkCeil.push(ws[wj].cy);chunkS.push(ws[wj]);}
   flush();});
  // twin ceiling light strips, following the width
  (m.st.chikaho?[]:[-0.42,0.42]).forEach(function(f){cPieces.forEach(function(ci){
   var strip=offsetRibbon(ci.map(function(i){return pts[i];}),ci.map(function(i){return halfW[i]*f;}),0.9,
    ci.map(function(i){return ceilYs[i]-0.07;}),lightMat);
   strip.renderOrder=9;grp.add(strip);});});
  for(var j=1;j<idx.length-1;j++){
   var gi2=idx[j],a=pts[idx[j-1]],b=pts[idx[j+1]];
   var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln;
   var px=pts[gi2][0],pz=pts[gi2][1],ang=Math.atan2(dx,dz),hw=halfW[gi2];
   var chk=!!m.st.chikaho;
   [-1,1].forEach(function(side){
    var off=side*(chk?6.4:hw-1.15);
    var pilH=ceilYs[gi2]-DEPTH;
    if(chk){ // round pale column; bench in the rest space every other bay
     var cp=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,pilH,14),chkPillar);
     cp.position.set(px+nx*off,DEPTH+pilH/2,pz+nz*off);cp.renderOrder=9;grp.add(cp);
     if(!m.st.stn){
     var rb=new THREE.Mesh(new THREE.CylinderGeometry(0.615,0.615,0.22,14),chkRed);
     rb.position.set(px+nx*off,DEPTH+pilH*0.72,pz+nz*off);rb.renderOrder=9;grp.add(rb);}
     var ring=new THREE.Mesh(new THREE.CylinderGeometry(0.66,0.66,0.32,14),chkRing);
     ring.position.set(px+nx*off,DEPTH+0.16,pz+nz*off);ring.renderOrder=9;grp.add(ring);
     if((j*3+(side>0?1:0))%4===0){ // poster wrap, as on many columns in the photos
      var wrap=new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.62,2.6,14),chkWraps[(j+(side>0?1:0))%chkWraps.length]);
      wrap.position.set(px+nx*off,DEPTH+1.9,pz+nz*off);wrap.renderOrder=9;grp.add(wrap);}
     var bxw=px+nx*side*8.3;
     if(hw<11&&chikahoRestAt(pz,bxw>100?1:-1)){
      var bo=side*8.3,bn=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.45,3.4),chkBench);
      bn.position.set(px+nx*bo,DEPTH+0.45,pz+nz*bo);bn.rotation.y=ang;bn.renderOrder=9;grp.add(bn);}
     return;}
    var pil=new THREE.Mesh(new THREE.BoxGeometry(1.6,pilH,1.6),m.st.pole?chkPillar:pillarMat);
    pil.position.set(px+nx*off,DEPTH+pilH/2,pz+nz*off);pil.renderOrder=9;grp.add(pil);
    var base=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.9,1.85),m.st.pole?chkRing:pillarDark);
    base.position.set(px+nx*off,DEPTH+0.45,pz+nz*off);base.renderOrder=9;grp.add(base);
    var band=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.35,1.8),pillarBand);
    band.position.set(px+nx*off,Math.min(ceilYs[gi2]-0.6,DEPTH+3.9),pz+nz*off);band.renderOrder=9;grp.add(band);});
   var inShaft=gi2>shaftA&&gi2<origN; // under the rising stair cover: no bar or hanging sign
   if(!chk&&!inShaft){
   var bar=new THREE.Mesh(new THREE.BoxGeometry(hw*2-2,0.35,1.1),lightMat);
   bar.position.set(px,ceilYs[gi2]-0.19,pz);bar.rotation.y=ang;bar.renderOrder=9;grp.add(bar);}
   if(m.st.shop&&j%2===0){
    var side2=(j%4===0)?1:-1;
    var blade=new THREE.Mesh(new THREE.PlaneGeometry(1.15,0.72),
     cMat(new THREE.MeshBasicMaterial({
      color:new THREE.Color(m.st.sign[(j>>1)%m.st.sign.length]),
      depthWrite:false,side:THREE.DoubleSide}),0.92));
    blade.position.set(px+nx*side2*(hw-0.35),DEPTH+3.35,pz+nz*side2*(hw-0.35));
    blade.material.depthTest=true;
    blade.rotation.y=ang;blade.renderOrder=10;grp.add(blade);}
   // quiet silhouettes of other walkers, kept to the sides
   if(j%4===2){
    var ps=(j%8===2)?1:-1;
    var per=new THREE.Mesh(new THREE.PlaneGeometry(0.55,1.7),personMat);
    per.position.set(px+nx*ps*(hw-2.2),DEPTH+0.85,pz+nz*ps*(hw-2.2));
    per.rotation.y=ang+(ps>0?Math.PI:0);per.renderOrder=9;grp.add(per);}
   if(!inShaft&&((chk?j%4===3:j%4===1)||(m.st.shop&&j%2===1))){
    var segName=S[run.tag]||run.tag;
    var nearSt=null,nearD=1e18;
    STATIONS.forEach(function(st2){var q=N[st2[0]];
     var d=Math.hypot(q[0]-px,q[1]-pz);if(d<nearD){nearD=d;nearSt=S[st2[1]]||st2[1];}});
    var nearEx=null,nearED=1e18;
    EXITS.forEach(function(ex){var d=Math.hypot(ex[0]-px,ex[1]-pz);
     if(d<nearED){nearED=d;nearEx=S[ex[2]]||ex[2];}});
    var sub=(nearSt||'')+(nearEx?'　'+nearEx:'');
    var gsW=chk?hw*2-1.2:Math.min(5.6,hw*0.8);
    var gs=new THREE.Mesh(new THREE.PlaneGeometry(gsW,chk?0.8:gsW/7.6),
     cMat(new THREE.MeshBasicMaterial({map:chk?chikahoSignTex(dz>0?(L3('大通・すすきの','大通・薄野')):(L3('札幌駅','札幌站')),nearEx||''):guideSignTex(segName,sub,'up'),
      depthWrite:false,side:THREE.FrontSide}),0.96));
    gs.position.set(px,DEPTH+(chk?4.05:3.4),pz);gs.rotation.y=ang+Math.PI;gs.renderOrder=10;
    gs.material.depthTest=true;grp.add(gs);
    var gs2=new THREE.Mesh(gs.geometry,chk?cMat(new THREE.MeshBasicMaterial({
      map:chikahoSignTex(dz>0?(L3('札幌駅','札幌站')):(L3('大通・すすきの','大通・薄野')),nearEx||''),
      depthWrite:false,side:THREE.FrontSide}),0.96):gs.material);
    if(chk)gs2.material.depthTest=true;
    gs2.position.copy(gs.position);gs2.rotation.y=ang;gs2.renderOrder=10;
    grp.add(gs2);
    [-1.9,1.9].forEach(function(off){
     var rodH=Math.max(0.3,ceilYs[gi2]-(DEPTH+(chk?4.45:3.48)));
     var rod=new THREE.Mesh(new THREE.BoxGeometry(0.09,rodH,0.09),pillarMat);
     rod.position.set(px+nx*off,DEPTH+(chk?4.45:3.48)+rodH/2,pz+nz*off);rod.renderOrder=9;grp.add(rod);});}
  }});
 // stair shaft cover at the exit end: ceiling rises with the stairs
 (function(){
  var n=origN;if(n<3||(UGR&&UGR.exitPlan))return;
  var m2=styleMats(tags[n-1]);
  // one flat point before the rise: the stair opening cut in the ceiling
  // starts a few metres before the stairs, and without this the gap showed
  // the black sky-less void overhead on the walk up (tour shots 2026-12-17)
  var tail=pts.slice(Math.max(0,n-4),n),t0=tail.length>3?1:0;
  function tailY(i){return i<t0?ceilY:ceilY+(2.2-ceilY)*((i-t0)/(tail.length-1-t0));}
  var hw2=halfW[n-1];
  var cover=offsetRibbon(tail,0,hw2*2+2.4,
   tail.map(function(q,i){return tailY(i);}),m2.ceil,0.45);
  cover.renderOrder=8;cover.userData.ugShaft=true;grp.add(cover);
  [-1,1].forEach(function(sd){
   var w=wallRibbon(tail,sd*(hw2+0.3),DEPTH,
    tail.map(function(q,i){return tailY(i);}),m2.wall);
   w.renderOrder=8;w.userData.ugShaft=true;grp.add(w);});
 })();
 (function(){ // lit end cap far past the exit: passage continues, no black hole
  var a=pts[pts.length-2],b=pts[pts.length-1];
  var ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
  var m2=styleMats(tags[tags.length-1]);
  var cap=new THREE.Mesh(new THREE.PlaneGeometry(halfW[halfW.length-1]*2+2,4.6),m2.wall);
  cap.position.set(b[0],DEPTH+2.3,b[1]);cap.rotation.y=ang+Math.PI;
  cap.renderOrder=8;grp.add(cap);})();
 buildChikahoPlazas(grp,pts,tags);
 buildChikahoExits(grp,pts,tags,halfW);
 buildSapporoConcourse(grp,pts,tags,halfW);
 if(Math.hypot(pts[0][0]-N.jr[0],pts[0][1]-N.jr[1])<3)buildJrConcourse(grp,false);
 else{var pz=pts[origN-1]; // route end before the 66m extension (Nikko: hall was never built)
  if(Math.hypot(pz[0]-N.jr[0],pz[1]-N.jr[1])<3)buildJrConcourse(grp,true);}
 buildEntrances(grp,pts);
 buildGates(grp,pts);
 buildTohoOdori(grp,pts,tags);
 buildTohoSapporo(grp,pts,tags);
 buildDeptEntrances(grp,pts);
 buildHinode(grp,pts);
 buildOdoriDome(grp,pts);
 buildPoleTown(grp,pts,tags,halfW);
 if(UGR&&UGR.corridor)UGR.corridor(grp,{pts:pts,tags:tags,halfW:halfW,ceilYs:ceilYs,origN:origN,DEPTH:DEPTH,
  cMat:cMat,canvasTex:canvasTex,offsetRibbon:offsetRibbon,wallRibbon:wallRibbon,SEG_STYLE:SEG_STYLE,N:N,GATES:GATES,L3:L3,CFG:CFG,ugW:ugW,EDGES:EDGES,EXITS:EXITS});
 return grp;}

// Pole Town entrances and direction signs. Both ends have glass doors
// under a white band with orange POLE TOWN letters (owner's video and
// entrance photos). Direction signs only - no shop names. A kiosk is
// NOT placed: its exact position was not confirmed.
function buildPoleTown(grp,pts,tags,halfW){
 var idx=[];for(var i=0;i<pts.length;i++)if(tags[i]==='pole')idx.push(i);
 if(idx.length<3)return;
 function M(c,o){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,
  side:THREE.DoubleSide}),o===undefined?0.96:o);}
 function texPlane(w,h,tex){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.DoubleSide}),0.97));
  m.material.depthTest=true;m.renderOrder=10;grp.add(m);return m;}
 var bandTex=canvasTex(1024,128,function(g){
  g.fillStyle='#f7f3ea';g.fillRect(0,0,1024,128);
  g.fillStyle='#e86a1e';g.font='800 84px sans-serif';g.textAlign='center';
  g.fillText('POLE TOWN',512,92);});
 var glassTex=canvasTex(512,256,function(g){
  g.fillStyle='rgba(214,230,236,0.55)';g.fillRect(0,0,512,256);
  var gr=g.createLinearGradient(0,0,512,256);
  gr.addColorStop(0,'rgba(255,255,255,0.5)');gr.addColorStop(0.5,'rgba(255,255,255,0.05)');
  gr.addColorStop(1,'rgba(255,244,214,0.35)');g.fillStyle=gr;g.fillRect(0,0,512,256);
  g.fillStyle='rgba(70,76,80,0.9)';
  for(var m=0;m<=6;m++)g.fillRect(m*85,0,5,256);
  g.fillRect(0,0,512,6);g.fillRect(0,250,512,6);
  for(var h=0;h<3;h++){g.fillRect(120+h*170,110,6,44);g.fillRect(150+h*170,110,6,44);}});
 function gate(i,dir){
  var p=pts[i],q=pts[i+dir];
  var dx=q[0]-p[0],dz=q[1]-p[1],ln=Math.hypot(dx,dz)||1;
  var ang=Math.atan2(dx,dz),hw=Math.min(halfW[i],7);
  var band=texPlane(hw*2,1.15,bandTex);
  band.position.set(p[0],DEPTH+3.85,p[1]);band.rotation.y=ang; 
  var glass=texPlane(hw*2,3.2,glassTex);
  glass.position.set(p[0],DEPTH+1.6,p[1]);glass.rotation.y=ang;
  [-1,1].forEach(function(sd){
   var post=new THREE.Mesh(new THREE.BoxGeometry(0.5,4.6,0.5),M(0xe6dcc6));
   var nx=-dz/ln,nz=dx/ln;
   post.position.set(p[0]+nx*sd*hw,DEPTH+2.3,p[1]+nz*sd*hw);
   post.renderOrder=9;grp.add(post);});}
 gate(idx[0],1);gate(idx[idx.length-1],-1);
 // hanging direction signs along the passage
 function dirSign(main,sub){
  return canvasTex(1024,160,function(g){
   g.fillStyle='#14202e';g.fillRect(0,0,1024,160);
   g.fillStyle='#e86a1e';g.fillRect(0,0,1024,10);g.fillRect(0,150,1024,10);
   g.fillStyle='#f4ecd8';g.font='700 62px sans-serif';g.textAlign='center';
   g.fillText(main,512,74);
   g.font='600 40px sans-serif';g.fillStyle='#bcd2e6';
   g.fillText(sub,512,128);});}
 for(var j=3;j<idx.length-2;j+=4){
  var i2=idx[j],p2=pts[i2],a2=pts[idx[j-1]],b2=pts[idx[j+1]];
  var ang2=Math.atan2(b2[0]-a2[0],b2[1]-a2[1]);
  var south=b2[1]>a2[1];
  var t1=dirSign(south?L3('すすきの方面','薄野方向'):L3('大通方面','大通方向'),
   L3('ポールタウン','Pole Town'));
  var t2=dirSign(south?L3('大通方面','大通方向'):L3('すすきの方面','薄野方向'),
   L3('ポールタウン','Pole Town'));
  var s1=texPlane(5.2,0.82,t1);
  s1.position.set(p2[0],DEPTH+3.55,p2[1]);s1.rotation.y=ang2+Math.PI;
  s1.material.side=THREE.FrontSide;
  var s2=texPlane(5.2,0.82,t2);
  s2.position.set(p2[0],DEPTH+3.55,p2[1]);s2.rotation.y=ang2;
  s2.material.side=THREE.FrontSide;}}

// Odori Station central plaza (大通交流拠点地下広場, Odori Nishi 3-4 /
// Minami-1 Nishi 3, opened 2015-02-04, Sapporo City): a gently rounded
// canopy ceiling lit by full-colour LED indirect light (Sirius Lighting
// Office, the lighting designer), with the concourse widening between
// the north and south gates. Drawn as one flattened shell, an LED ring
// and eight columns - light enough for phones, schematic like the rest
// of the underground.
function buildOdoriDome(grp,pts){
 var od=N.odori;
 if(!pts.some(function(q){return Math.hypot(q[0]-od[0],q[1]-od[1])<70;}))return;
 var g=new THREE.Group();grp.add(g);
 function M(c,o,add){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,
  side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),
  o===undefined?0.95:o);}
 var canopy=new THREE.Mesh(new THREE.SphereGeometry(27,36,14,0,Math.PI*2,0,Math.PI/2),
  M(0xf3ead8,0.92));
 canopy.scale.set(1,0.17,0.78);canopy.position.set(od[0],DEPTH+4.9,od[1]);
 canopy.renderOrder=8;g.add(canopy);
 var glow=new THREE.Mesh(new THREE.TorusGeometry(19,0.22,8,64),M(0xbfd9ff,0.75,true));
 glow.rotation.x=Math.PI/2;glow.scale.set(1,0.78,1);
 glow.position.set(od[0],DEPTH+6.55,od[1]);glow.renderOrder=10;g.add(glow);
 var glow2=new THREE.Mesh(new THREE.TorusGeometry(11,0.16,8,48),M(0xffe3b0,0.7,true));
 glow2.rotation.x=Math.PI/2;glow2.scale.set(1,0.78,1);
 glow2.position.set(od[0],DEPTH+7.35,od[1]);glow2.renderOrder=10;g.add(glow2);
 var colM=M(0xe9e4d8,0.95),baseM=M(0x4a4d52,0.95);
 // the walk and the camera coming in behind the start brushed one column
 // (camera 0.39 m off it at Odori start, 2026-12-16): leave out a column
 // standing on that line
 var track=pts&&pts.length>1?[[pts[0][0]-(pts[1][0]-pts[0][0])/(Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])||1)*34,
  pts[0][1]-(pts[1][1]-pts[0][1])/(Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])||1)*34]].concat(pts):[];
 function onTrack(x,z){for(var k=1;k<track.length;k++){var A=track[k-1],B=track[k],dx=B[0]-A[0],dz=B[1]-A[1],l2=dx*dx+dz*dz||1;
  var t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/l2));if(Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)<2.2)return true;}return false;}
 for(var i=0;i<8;i++){var a=i*Math.PI/4+Math.PI/8;
  var cx=od[0]+Math.cos(a)*20,cz=od[1]+Math.sin(a)*15.6;
  if(onTrack(cx,cz))continue;
  var col=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,5.6,14),colM);
  col.position.set(cx,DEPTH+2.8,cz);col.renderOrder=9;g.add(col);
  var bs=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.72,0.5,14),baseM);
  bs.position.set(cx,DEPTH+0.25,cz);bs.renderOrder=9;g.add(bs);}
 // low wooden benches in the staying space, clear of the walking line
 var benchM=M(0xb08a5e,0.94);
 [[-13,-8],[13,-8],[-13,9],[13,9]].forEach(function(o){
  var bn=new THREE.Mesh(new THREE.BoxGeometry(4.2,0.45,0.8),benchM);
  bn.position.set(od[0]+o[0],DEPTH+0.45,od[1]+o[1]);bn.renderOrder=9;g.add(bn);});
}
// Hinode Building front, Odori Station B1 (owner's photo 2026-12-11):
// Minami-1 Nishi-4, Odori Sta. exit 10 is inside the building (official
// tenant list: Bunkyodo B1/B2, Gyokkodo B1, standing soba Hinode B2,
// Hokkaido Bank ATM B2; Aderans / THE SUIT COMPANY on 1F). It stands
// on the west side of Pole Town just south of the south gate, and is
// used as a meeting place, so it is drawn as an underground landmark:
// the row of tenant signs over the entrance, the big video sign in
// front, lit wall signs, two green public phones, the red post box,
// one thick white round column, brown floor tiles and the L-shaped
// tactile paving. North-east: the 4-chome crossroads exit sign,
// a vertical digital sign and the Hokkaido Bank glass doors.
function buildHinode(grp,pts){
 var od=N.odori;
 if(!pts.some(function(q){return Math.hypot(q[0]-od[0],q[1]-od[1])<60;}))return;
 if(!pts.some(function(q){return q[1]>od[1]+30;}))return; // Pole Town side only
 var ja=CFG.lang==='ja',g=new THREE.Group();grp.add(g);
 function M(c,o){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide}),o||0.95);}
 function box(w,h,d,x,y,z,mat,ord){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;g.add(m);return m;}
 function plate(w,h,x,y,z,ry,tex){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.FrontSide}),0.98));
  m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=11;g.add(m);return m;}
 function signTex(main,sub,bg,fg){return canvasTex(768,160,function(c,w,h){
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
  c.font='800 64px sans-serif';c.fillText(main,w/2,sub?62:82,w-36);
  if(sub){c.font='700 34px sans-serif';c.fillText(sub,w/2,122,w-36);}});}
 var dark=M(0x232830),cream=M(0xe8e2d4),brown=M(0x7a5c40),glass=M(0xa8c8dc,0.45),
     green=M(0x1e9e5a),red=M(0xc8262e),white=M(0xf2f0ea),yellow=M(0xc9a227,0.9),
     ceilM=M(0x2e2c28),lightM=cMat(new THREE.MeshBasicMaterial({color:0xfff2d0,
      blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0.55);
 var cz=-134,wx=94; // entrance centre / west frontage, local frame
 // brown square floor tiles + low dark slatted ceiling with downlights
 box(20,0.08,26,95,DEPTH+0.28,cz,M(0x8a6a4c,0.35),8);
 for(var li=0;li<5;li++)box(1.1,0.1,1.1,92+li*3.6,DEPTH+4.46,cz-12+(li%2)*24,lightM,10);
 // west frontage: pale wall, dark entrance opening, glass doors
 var wall=new THREE.Mesh(new THREE.PlaneGeometry(30,4.6),cream);
 wall.position.set(wx,DEPTH+2.3,cz);wall.rotation.y=Math.PI/2;wall.renderOrder=8;g.add(wall);
 var open=new THREE.Mesh(new THREE.PlaneGeometry(15,3.5),dark);
 open.position.set(wx+0.15,DEPTH+1.75,cz);open.rotation.y=Math.PI/2;open.renderOrder=9;g.add(open);
 [-4.5,-1.5,1.5,4.5].forEach(function(dz){
  var dr=new THREE.Mesh(new THREE.PlaneGeometry(2.7,3.1),glass);
  dr.position.set(wx+0.3,DEPTH+1.55,cz+dz);dr.rotation.y=Math.PI/2;dr.renderOrder=10;g.add(dr);});
 // tenant signs over the entrance, left to right in the photo
 // (south to north for a walker facing the entrance)
 plate(6.6,1.35,wx+0.35,DEPTH+3.25,cz-6.8,Math.PI/2,
  signTex(L3('玉光堂','玉光堂'),L3('CD/DVD・楽器 B1F','CD/DVD・樂器 B1F','CD/DVD / Instruments B1F'),'#f6f2ea','#c8262e'));
 plate(6.6,1.35,wx+0.35,DEPTH+3.25,cz,Math.PI/2,
  signTex('BUNKYODO',L3('文教堂 B1・B2','文教堂 B1・B2'),'#1c4f9c','#ffffff'));
 plate(6.6,1.35,wx+0.35,DEPTH+3.25,cz+6.8,Math.PI/2,
  signTex(L3('日之出ビル','日之出大樓'),'10番出口','#f6f2ea','#c8262e'));
 // lit wall signs on the south stretch, as in the photo
 plate(5.4,0.95,wx+0.35,DEPTH+2.5,cz-12.6,Math.PI/2,
  signTex(L3('アデランス','Aderans'),L3('日之出ビル1F','日之出大樓1F'),'#ffffff','#33404c'));
 plate(5.4,0.95,wx+0.35,DEPTH+1.35,cz-12.6,Math.PI/2,
  signTex('SUIT SQUARE',L3('日之出ビル1F','日之出大樓1F'),'#ffffff','#33404c'));
 // big video sign standing in front of the entrance (Hanabi vision),
 // readable from both walking directions, poster wrap on the sides
 box(1.2,3.6,4.6,105,DEPTH+1.8,cz,dark,9);
 var vidTex=canvasTex(640,480,function(c,w,h){
  var gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#203a8c');
  gr.addColorStop(0.55,'#7a2a8c');gr.addColorStop(1,'#e85a3a');
  c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,240,180,0.9)';
  for(var i=0;i<26;i++){var a=i*2.4,r=30+(i%7)*22;
   c.beginPath();c.arc(w/2+Math.cos(a)*r,190+Math.sin(a)*r*0.7,4+(i%3)*2,0,6.29);c.fill();}
  c.fillStyle='#ffffff';c.textAlign='center';c.font='900 92px sans-serif';
  c.fillText(L3('ハナビ','HANABI'),w/2,215);
  c.fillStyle='#14161a';c.fillRect(0,h-92,w,92);c.fillStyle='#ffffff';
  c.font='700 30px sans-serif';
  c.fillText(L3('すすきのの2次会に特化した公式LINEはじめました','薄野二次會官方LINE開通'),w/2,h-38,w-30);});
 plate(4.2,3.0,105,DEPTH+2.0,cz-2.38,Math.PI,vidTex);
 plate(4.2,3.0,105,DEPTH+2.0,cz+2.38,0,vidTex);
 // two green public phones on a stand + the red post box (south side)
 box(2.6,0.9,0.8,91,DEPTH+0.45,cz-13.5,cream,9);
 [-0.65,0.65].forEach(function(dz){
  box(0.55,0.85,0.5,91,DEPTH+1.35,cz-13.5+dz,green,10);
  box(0.14,0.6,0.2,90.65,DEPTH+1.35,cz-13.5+dz,dark,10);});
 var post=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,1.25,14),red);
 post.position.set(92.5,DEPTH+0.63,cz-10.8);post.renderOrder=10;g.add(post);
 box(0.9,0.14,0.9,92.5,DEPTH+1.3,cz-10.8,red,10);
 // one thick white round column
 var col=new THREE.Mesh(new THREE.CylinderGeometry(0.58,0.58,4.6,16),white);
 col.position.set(95,DEPTH+2.3,cz+8.5);col.renderOrder=9;g.add(col);
 // tactile paving: in from the entrance, then L-turn south
 box(9,0.07,0.42,92.5,DEPTH+0.36,cz,yellow,10);
 box(0.42,0.07,17,94.5,DEPTH+0.36,cz+8.5,yellow,10);
 // north-east in the photo: 4-chome crossroads exit sign, a vertical
 // digital sign, and the Hokkaido Bank glass doors behind it
 plate(7.5,1.15,107,DEPTH+3.7,cz-13,0,
  signTex(L3('4丁目十字街出入口','4丁目十字街出入口'),'↑','#14161a','#f2d23a'));
 var digTex=canvasTex(256,640,function(c,w,h){
  var gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a8fc8');gr.addColorStop(1,'#f2f6fa');
  c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.textAlign='center';
  c.font='800 44px sans-serif';c.fillText(L3('大通','大通'),w/2,120);
  c.font='700 30px sans-serif';c.fillText('ODORI',w/2,175);});
 plate(1.7,4.0,110.5,DEPTH+2.0,cz-9,-Math.PI/2,digTex);
 var bank=new THREE.Mesh(new THREE.PlaneGeometry(9,3.4),glass);
 bank.position.set(112,DEPTH+1.7,cz-15);bank.rotation.y=-Math.PI/2;bank.renderOrder=9;g.add(bank);
 plate(6.5,0.95,111.8,DEPTH+3.85,cz-15,-Math.PI/2,
  signTex(L3('北海道銀行','北海道銀行'),'ATM','#f6f2ea','#1c6e4a'));
 // a couple of quiet figures waiting, as a meeting place reads
 var personM=cMat(new THREE.MeshBasicMaterial({map:PERSON_TEX,transparent:true,
  depthWrite:false,side:THREE.DoubleSide}),0.55);
 [[95,cz+4],[106,cz-5]].forEach(function(pp){
  var per=new THREE.Mesh(new THREE.PlaneGeometry(0.55,1.7),personM);
  per.position.set(pp[0],DEPTH+0.85,pp[1]);per.rotation.y=Math.PI;per.renderOrder=10;g.add(per);});
}
// Toho Line Sapporo, per the official station map (city.sapporo.jp): the
// passage east under Kita-4-jo-dori from the Namboku concourse, and the
// Toho concourse running north-south under the street between Nishi 1 and
// Nishi 2. Platforms and ticket machines are to the north; exits 21/22 to
// the south. Exit plates carry the addresses printed on the map.
function buildTohoSapporo(grp,pts,tags){
 var tj=N.toho;
 if(!pts.some(function(q){return Math.hypot(q[0]-tj[0],q[1]-tj[1])<40;}))return;
 var ja=CFG.lang==='ja',g=new THREE.Group();grp.add(g);
 function M(c,o){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide}),o||0.95);}
 function box(w,h,d,x,y,z,mat,ord){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;g.add(m);return m;}
 function plate(w,h,x,y,z,ry,tex){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.FrontSide}),0.98));
  m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=11;g.add(m);return m;}
 function exitTex(no,addr,bld){return canvasTex(768,200,function(c,w,h){
  c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.fillStyle='#e8d23a';c.fillRect(24,30,140,140);
  c.fillStyle='#16202c';c.textAlign='center';c.textBaseline='middle';c.font='900 84px sans-serif';c.fillText(no,94,104);
  c.textAlign='left';c.fillStyle='#ffffff';c.font='800 50px sans-serif';c.fillText(addr,190,76,560);
  c.fillStyle='#c7d0da';c.font='600 34px sans-serif';c.fillText(bld,190,140,560);});}
 function pairTex(l,lc,r,rc){return canvasTex(1536,160,function(c,w,h){
  c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.textBaseline='middle';
  c.fillStyle=lc;c.fillRect(0,0,18,h);c.fillStyle=rc;c.fillRect(w-18,0,18,h);
  c.fillStyle='#3a4654';c.fillRect(w/2-2,20,4,h-40);
  c.fillStyle='#ffffff';c.font='800 58px sans-serif';
  c.textAlign='left';c.fillText('← '+l[0],44,62,w/2-70);
  c.textAlign='right';c.fillText(r[0]+' →',w-44,62,w/2-70);
  c.font='600 28px sans-serif';c.fillStyle='#c7d0da';
  c.textAlign='left';c.fillText(l[1],104,124,w/2-130);
  c.textAlign='right';c.fillText(r[1],w-104,124,w/2-130);});}
 var dark=M(0x232e3a),blue=M(0x3a7bd5),tvm=M(0x3a7bd5),scr=M(0xe8f4ff,0.9);
 var A=L3('北','北'),J=function(a,b){return L3(a,b);};
 // passage walls: north z = -750.3, south z = -739.7 (half 5 around -745);
 // Toho concourse walls: x = 354.7 / 365.3
 var E=[
  [J('出口13','13號出口'),J('北4条西2丁目','北4條西2丁目'),J('東急','東急'),233,-750.2,0],
  [J('出口24','24號出口'),J('北3条西2丁目','北3條西2丁目'),J('NX札幌ビル','NX札幌大樓'),313,-741.6,Math.PI],
  [J('出口21','21號出口'),J('北3条西1丁目','北3條西1丁目'),J('JR札幌病院','JR札幌醫院'),365.1,-719.5,-Math.PI/2],
  [J('出口22','22號出口'),J('北3条西1丁目','北3條西1丁目'),J('サンメモリアビル','Sun Memorial大樓'),365.1,-645,-Math.PI/2],
  [J('出口23','23號出口'),J('北4条西1丁目','北4條西1丁目'),J('北農ビル','北農大樓'),365.1,-768,-Math.PI/2]];
 E.forEach(function(e){plate(5.4,1.4,e[3],DEPTH+3.2,e[4],e[5],exitTex(e[0].replace(/[^0-9]/g,''),e[1],e[2]));});
 // ticket machines on the east wall just north of the crossing
 for(var k=0;k<4;k++){box(0.9,1.7,1.0,364.6,DEPTH+0.85,-756-k*1.15,tvm,9);box(0.05,0.5,0.7,364.1,DEPTH+1.25,-756-k*1.15,scr,10);}
 // blue Toho band along the concourse
 [354.75,365.25].forEach(function(x){box(0.08,0.3,120,x,DEPTH+2.6,-700,blue,9);});
 // hanging sign at the crossing for walkers coming from the Namboku side
 // (heading east: north is on the left, the exits are on the right)
 box(0.2,1.2,9,343,DEPTH+3.6,-746.5,dark,9);
 plate(13,0.95,342.88,DEPTH+3.6,-746.5,-Math.PI/2,
  pairTex([J('東豊線のりば','東豐線月台'),'Toho Line'],'#3a7bd5',[J('出口21・22','21・22號出口'),J('北3条西1丁目','北3條西1丁目')],'#e8d23a'));
 // and one in the concourse for walkers heading south to exit 22
 plate(9,0.95,360,DEPTH+3.6,-733,Math.PI,canvasTex(1024,160,function(c,w,h){
  c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.fillStyle='#e8d23a';c.fillRect(0,0,22,h);
  c.fillStyle='#ffffff';c.textBaseline='middle';c.font='800 60px sans-serif';
  c.fillText(J('出口22 サンメモリアビル ↓','22號出口 Sun Memorial ↓'),52,62,930);
  c.font='600 30px sans-serif';c.fillStyle='#c7d0da';c.fillText(J('北3条西1丁目・北2条方面','北3條西1丁目・往北2條'),52,124,930);}));}
// Toho Line Odori station, per the official Odori station map: from the
// east part of Aurora Town (B1) stairs and an escalator go down past the
// Tozai B2 passage to the Toho gates on B3 (platform B4).
function buildTohoOdori(grp,pts,tags){
 var a1=N.aurora1;
 if(!pts.some(function(q){return Math.hypot(q[0]-a1[0],q[1]-a1[1])<45;}))return;
 var ja=CFG.lang==='ja',g=new THREE.Group();g.position.set(a1[0]-22,0,a1[1]);grp.add(g);
 function M(c,o){return cMat(new THREE.MeshBasicMaterial({color:c,depthWrite:false,side:THREE.DoubleSide}),o||0.95);}
 function box(w,h,d,x,y,z,mat,ord){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||9;g.add(m);return m;}
 function plate(w,h,x,y,z,ry,tex){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  cMat(new THREE.MeshBasicMaterial({map:tex,depthWrite:false,side:THREE.FrontSide}),0.98));
  m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=11;g.add(m);return m;}
 function tex(main,sub,col,arrow){return canvasTex(1024,160,function(c,w,h){
  c.fillStyle='#16202c';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,24,h);
  c.textBaseline='middle';c.fillStyle='#ffffff';c.font='800 60px sans-serif';
  c.fillText(main+(arrow||''),52,62,930);
  if(sub){c.font='600 30px sans-serif';c.fillStyle='#c7d0da';c.fillText(sub,52,124,930);}});}
 var dark=M(0x232e3a),step=M(0xcfc9bc),rail=M(0x8a8f96),blue=M(0x3a7bd5),esc=M(0x9aa3ab);
 var zw=-6.6; // north wall of the Aurora Town passage
 // opening in the north wall with a blue Toho band above it
 box(10,4.2,0.2,0,DEPTH+2.1,zw-0.1,dark,8);
 box(10.4,0.35,0.22,0,DEPTH+4.35,zw+0.05,blue,10);
 // stairs (west half) and escalator (east half) going down to the north
 for(var k=0;k<12;k++)box(4.4,0.2,1.0,-2.6,DEPTH+0.1-k*0.45,zw-0.6-k*0.9,step,9);
 var e=box(4.0,0.25,12.5,2.6,DEPTH-2.6,zw-6.2,esc,9);e.rotation.x=-0.43;
 [-4.9,-0.3,0.3,4.9].forEach(function(x){var r=box(0.12,0.9,12.5,x,DEPTH-2.0,zw-6.2,rail,9);r.rotation.x=-0.43;});
 plate(9.6,1.5,0,DEPTH+3.5,zw+0.16,0,
  tex(L3('東豊線 改札口（地下3階）','東豐線 剪票口（地下3樓）'),L3('東豊線 · さっぽろ・栄町 / 福住 方面','東豐線 · 往札幌・榮町 / 福住','Toho Line · Sapporo, Sakaemachi / Fukuzumi'),'#3a7bd5',' ↓'));
 // hanging signs across the passage, one face for each walking direction
 [[-26,L3('東豊線のりば この先左','東豐線月台 前方左側')],[26,L3('東豊線のりば この先右','東豐線月台 前方右側')]].forEach(function(sg){
  var x=sg[0],face=x<0?-Math.PI/2:Math.PI/2;
  box(0.2,1.2,9,x,DEPTH+3.6,0,dark,9);
  plate(9,1.15,x+(x<0?-0.12:0.12),DEPTH+3.6,0,face,tex(sg[1],L3('東豊線 · 地下3階','東豐線 · 地下3樓','Toho Line · B3'),'#3a7bd5'));});
 plate(6,0.95,12,DEPTH+3.6,zw+0.16,0,
  tex(L3('東西線 バスセンター前方面','東西線 往巴士中心前'),L3('東西線 · 地下2階','東西線 · 地下2樓','Tozai Line · B2'),'#e8862e',' ↓'));}
// White direction triangles laid on the red route band, in travel order
// (index order = arc order, so setReveal can uncover them progressively).
function routeChevrons(dense,step,y,w,len,depthTest){
 var pos=[],idx=[],acc=0,next=step*0.6;
 for(var i=1;i<dense.length;i++){
  var a=dense[i-1],b=dense[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(d<0.01)continue;
  while(next<=acc+d){
   var f=(next-acc)/d,px=a[0]+(b[0]-a[0])*f,pz=a[1]+(b[1]-a[1])*f;
   var ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d,nx=-uz,nz=ux,vi=pos.length/3;
   pos.push(px+ux*len/2,y,pz+uz*len/2,
    px-ux*len/2+nx*w/2,y,pz-uz*len/2+nz*w/2,
    px-ux*len/2-nx*w/2,y,pz-uz*len/2-nz*w/2);
   idx.push(vi,vi+1,vi+2);
   next+=step;}
  acc+=d;}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setIndex(idx);
 var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,
  transparent:true,opacity:0.95,depthWrite:false,depthTest:depthTest!==false,side:THREE.DoubleSide}));
 m.material.userData.baseOpacity=0.95;
 return m;}
function drawRoute(startKey,dest){
 clearRoute();
 var r=routeNodes(STARTS[startKey],exitNodeOf(dest));
 var pts=r.path.map(function(k){return N[k];});
 // Hotel at the departure station itself (e.g. JR Tower Hotel Nikko
 // from Sapporo Station): the underground leg is zero-length, which
 // put the follow camera on top of the arrow. Walk a short approach
 // through the concourse from the neighbouring passage instead.
 if(pts.length<2){
  var pref={jr:'apia',odori:'k1',susukino:'nan3'};
  var nb=pref[r.path[0]]||(ADJ[r.path[0]]&&ADJ[r.path[0]][0][0]);
  if(nb&&N[nb]){
   var a=N[nb],b=pts[0],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
   var back=Math.min(75,L*0.8);
   pts=[[b[0]-(b[0]-a[0])/L*back,b[1]-(b[1]-a[1])/L*back],b];
   r.path=[nb,r.path[0]];r.meters=Math.round(back);}}
 // walkway spur from the station to the chosen exit (south / Nishi-11 hotels)
 dest._exit=pickExit(dest);
 var segKey=[];
 for(var sk=1;sk<pts.length;sk++)segKey.push(SEG_NAME[r.path[sk-1]+'-'+r.path[sk]]||
  SEG_NAME[r.path[sk]+'-'+r.path[sk-1]]||'chikaho');
 if(UGR&&UGR.reroute){var rr=UGR.reroute(r.path,pts,segKey,dest);if(rr){pts=rr.pts;segKey=rr.keys;}}
 if(dest._exit){var lp=pts[pts.length-1];
  pts=pts.concat([[dest._exit.x,dest._exit.z]]);
  segKey.push(segKey[segKey.length-1]||'chikaho');
  r.meters+=Math.round(Math.hypot(dest._exit.x-lp[0],dest._exit.z-lp[1]));}
 // a named station exit some way along the concourse (Bus Center-mae):
 // carry the passage on to it instead of walking the last stretch outside
 if(!dest._exit&&dest._spExit){var lq=pts[pts.length-1],ex2=dest._spExit;
  var exD=Math.hypot(ex2[0]-lq[0],ex2[1]-lq[1]);
  if(exD>4){
   // Bus Center-mae exits lie along the concourse (keep its line);
   // other named exits are reached by a spur from the concourse node.
   pts=pts.concat([/^bc/.test(dest.node)?[ex2[0],lq[1]]:[ex2[0],ex2[1]]]);
   segKey.push(/^bc/.test(dest.node)?'busConc':(segKey[segKey.length-1]||'chikaho'));
   r.meters+=Math.round(exD);}}
 var dense=subdivide(pts,22);
 var segTags=dense.map(function(p){
  var best='chikaho',bd=1e18;
  for(var i2=1;i2<pts.length;i2++){
   var ax=pts[i2-1][0],az=pts[i2-1][1],bx=pts[i2][0],bz=pts[i2][1];
   var vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1;
   var tt=Math.max(0,Math.min(1,((p[0]-ax)*vx+(p[1]-az)*vz)/L2));
   var d=Math.hypot(p[0]-(ax+vx*tt),p[1]-(az+vz*tt));
   if(d<bd){bd=d;best=segKey[i2-1]||'chikaho';}}
  return best;});
 // underground route band: same strength as the surface band (white
 // casing + thick dark-red core + white direction triangles), so the
 // whole route reads at a glance even in the overview.
 // the band follows the walk itself: out of the ticket gate at Odori
 // and Susukino; none under a hotel at JR Sapporo itself (the walk
 // stays on the ground floor and the hall has its own red line)
 // trial page: plan the exit stairs first (the band follows the walk out)
 if(UGR&&UGR.trimSpur){var tsp=UGR.trimSpur(dense,segTags,exitPointOf(dest));if(tsp){dense=tsp.dense;segTags=tsp.tags;}}
 if(UGR&&UGR.planExit)UGR.planExit(dest,dense,exitPointOf(dest),EXITS,DEPTH,S,{N:N,tags:segTags,ugW:ugW,bh:function(q){var wq=ugW(q);return buildingAt(wq[0],wq[1]);},hw:function(p,tag){
  // rough passage half width (as buildCorridor, without the smoothing)
  var st=SEG_STYLE[tag]||SEG_STYLE.chikaho,w=st.half||8.8;
  if(tag==='chikaho'){var pw=plazaWeight(p);if(pw>0)w=w+(17-w)*pw;}
  GATES.forEach(function(gt){var gp=N[gt.node],d=Math.hypot(p[0]-gp[0],p[1]-gp[1]);if(d<85){var t=1-d/85;t=t*t*(3-2*t);w=Math.max(w,7+3*t);}});
  var od=N.odori,odD=Math.hypot(p[0]-od[0],p[1]-od[1]);if(odD<150){var ot=1-odD/150;ot=ot*ot*(3-2*ot);w=Math.max(w,10+12*ot);}
  return w;}});
 var walk=dense,gw=gateStart(dense,STARTS[startKey]);
 if(gw&&!gw.direct&&gw.pts!==JR_PRE)
  walk=gw.pts.map(function(q){return [q[0],q[2]];}).concat(gw.dense||dense.slice(gw.cut));
 if(gw&&gw.direct)walk=null;
 if(walk&&UGR&&UGR.bandWalk)walk=UGR.bandWalk(walk);
 if(walk){
 var halo=ribbon(walk,1.25,DEPTH+0.18,new THREE.MeshBasicMaterial({color:0xffffff,
  transparent:true,opacity:0.92,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 halo.material.userData.baseOpacity=0.92;
 var ugg=ugApply(new THREE.Group());routeGroup.add(ugg);
 halo.renderOrder=9;ugg.add(halo);routeHalo=halo;
 var line=ribbon(walk,0.85,DEPTH+0.28,new THREE.MeshBasicMaterial({color:0xe60012,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 line.material.userData.baseOpacity=1;
 line.renderOrder=10;ugg.add(line);routeLine=line;
 ugChev=routeChevrons(walk,40,DEPTH+0.38,0.7,1.25,false);
 ugChevCount=ugChev.geometry.index?ugChev.geometry.index.count:0;
 ugChev.renderOrder=11;ugg.add(ugChev);
 revealMeshes=[halo,line].map(function(m){
  return{geo:m.geometry,total:m.geometry.index.count};});
 }else{var ugg=ugApply(new THREE.Group());routeGroup.add(ugg);}
 ugg.add(buildCorridor(dense,segTags));
 // exit shaft at destination node + surface dashed walk to hotel
 var np=ugW(exitPointOf(dest));
 shaftPart=null; // no gold pillar at the exit: ring + label only
 var surfRoute=surfaceRoute(np,dest.entrance||dest.pos);
 r.surfMeters=0;
 for(var smi=1;smi<surfRoute.length;smi++)
  r.surfMeters+=Math.hypot(surfRoute[smi][0]-surfRoute[smi-1][0],
   surfRoute[smi][1]-surfRoute[smi-1][1]);
 var surfDense=subdivide(surfRoute,6);
 // surface route: solid thick dark-red band with white casing and white
 // direction triangles (the old 1.1m dashed line was unreadable).
 // faint ghost so the route still reads behind buildings, while the
 // solid band is occluded by them (never painted over roofs)
 surfGhost=ribbon(surfDense,1.2,2.1,new THREE.MeshBasicMaterial({color:0xe60012,
  transparent:true,opacity:0.28,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
 surfGhost.material.userData.baseOpacity=0.28;
 surfGhostCount=surfGhost.geometry.index.count;
 surfGhost.renderOrder=12;routeGroup.add(surfGhost);
 surfCase=ribbon(surfDense,1.7,2.0,new THREE.MeshBasicMaterial({color:0xffffff,
  transparent:true,opacity:0.95,depthWrite:false,side:THREE.DoubleSide}));
 surfCase.material.userData.baseOpacity=0.95;
 surfCaseCount=surfCase.geometry.index.count;
 surfCase.renderOrder=13;routeGroup.add(surfCase);
 var surf=ribbon(surfDense,1.2,2.2,new THREE.MeshBasicMaterial({color:0xe60012,
  transparent:true,depthWrite:false,side:THREE.DoubleSide}));
 surf.material.userData.baseOpacity=1;
 surfLineCount=surf.geometry.index.count;
 surf.renderOrder=14;routeGroup.add(surf);surfLine=surf;
 surfChev=routeChevrons(surfDense,42,2.4,0.9,1.6);
 surfChevCount=surfChev.geometry.index?surfChev.geometry.index.count:0;
 surfChev.renderOrder=15;routeGroup.add(surfChev);
 var ring=new THREE.Mesh(new THREE.RingGeometry(8,10,40),
  new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
 ring.geometry.rotateX(-Math.PI/2);ring.position.set(np[0],2.5,np[1]);
 ring.renderOrder=14;routeGroup.add(ring);exitRing=ring;
 var pin=new THREE.Mesh(new THREE.SphereGeometry(2.5,14,10),
  new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,depthWrite:false}));
 pin.material.userData.baseOpacity=1;
 pin.position.set(dest.pos[0],10,dest.pos[1]);pin.renderOrder=11;routeGroup.add(pin);
 destPinParts.push(pin);destPinMark.push(pin);
 var pole=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,12,6),
  new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,depthWrite:false}));
 pole.material.userData.baseOpacity=1;
 pole.position.set(dest.pos[0],0,dest.pos[1]);pole.renderOrder=10;routeGroup.add(pole);
 destPinParts.push(pole);destPinMark.push(pole);
 var hotelB=makeHotelBuilding(dest);
 if(hotelB)routeGroup.add(hotelB);
 // arrow head travelling along the route, pointing in the direction of travel
 pulsePts=pts.map(ugW);pulseLen=0;
 for(var i=1;i<pulsePts.length;i++)pulseLen+=Math.hypot(pulsePts[i][0]-pulsePts[i-1][0],pulsePts[i][1]-pulsePts[i-1][1]);
 pulse=makeArrow();
 pulse.renderOrder=11;routeGroup.add(pulse);
 routeActive=true;
 r.dense=dense;r.segTags=segTags;
 return r;
}

// ---------- labels (HTML overlay) ----------
var labelLayer=document.getElementById('labels'),labels=[];
function addLabel(x,y,z,text,cls,r){
 var el=document.createElement('div');el.className='lab '+(cls||'');el.textContent=text;
 labelLayer.appendChild(el);labels.push({el:el,x:x,y:y,z:z,r:r||38,small:(r!==undefined&&r<=14)});return el;}
STATIONS.forEach(function(st){var p=ugW(N[st[0]]);
 var ly=st[0]==='jr'?178:(st[0]==='susukino'?86:18);
 var lx=st[0]==='jr'?35:p[0],lz=st[0]==='jr'?-1015:p[1];
 var elS=addLabel(lx,ly,lz,S[st[1]]||st[1],'station');
 elS.style.fontSize=st[0]==='jr'?'17px':'14px';elS.style.fontWeight='700';});
AREA_LABELS.forEach(function(a){var q=[a[0],a[1]];
 if({apia:1,chikaho:1,pole:1,aurora:1}[a[2]])q=ugW(ugRemap(a[0],a[1]));
 if(a[2]==='nishi2')q=ugW(a);
 var areaTxt=S[a[2]]||a[2];
 if(a[2]==='chikaho')areaTxt+=' 5:45–0:30';
 if(a[2]==='pole'||a[2]==='aurora')areaTxt+=(L3(' 通路5:40–0:30',' 通道5:40–0:30'));
 addLabel(q[0],DEPTH-6,q[1],areaTxt,'area');});
// Underground range endpoints + direct-connection markers: the answer
// to "how far can I walk underground" at a glance.
(function(){
 var ja=CFG.lang==='ja';
 var ends=[[N.susukino,L3('地下道はここまで（南は地上／地下鉄）','地下道到此為止（往南走地面／搭地鐵）')],
  [N.bcE,L3('地下道はここまで（バスセンター前 東6丁目）','地下道到此為止（巴士中心前 東6丁目）')],
  [N.odoriW,L3('大通駅西側コンコース','大通站西側大廳')],
  [N.soseiSq,L3('西2丁目地下歩道・創世スクエア直結','西2丁目地下步道・創世廣場直達')]];
 ends.forEach(function(e){var w=ugW(e[0]);var el=addLabel(w[0],10,w[1],e[1],'exit');
  el.style.background='rgba(120,20,60,.88)';el.style.borderColor='#ff9ecb';el.style.fontWeight='700';});
 DESTS.forEach(function(d){if(!DIRECT_DEST[d.id])return;
  // the hotel's name first: the bare sentence floated over the station
  // with nothing saying which building it meant (sweep 2026-12-20)
  var dn=(CFG.destNames||{})[d.id]||'';
  var el=addLabel(d.pos[0],16,d.pos[1],dn?dn+'（'+(d.id==='nikko'?L3('駅直結','車站直達','Station-connected'):L3('地下直結','地下直達'))+'）':(d.id==='nikko'?L3('駅直結・東改札から徒歩約3分','車站直達・東剪票口步行約3分鐘'):L3('地下直結・外に出ずに着く','地下直達・不用到地面')),'facility');
  el.style.background='rgba(120,84,0,.92)';el.style.borderColor='#ffd76a';});
 // legend: folded to one small button by default (the open panel
 // covered the upper-left of the phone screen); a tap opens it and
 // shows the underground range in the city, a second tap closes both.
 var lg=document.createElement('div');lg.id='rangeLegend';
 lg.style.cssText='position:fixed;left:10px;top:64px;z-index:9;color:#efe9df;background:rgba(20,24,36,.72);border:1px solid rgba(239,233,223,.35);border-radius:12px;padding:5px 10px;font-size:11px;line-height:1.6;max-width:64vw;backdrop-filter:blur(4px);cursor:pointer;user-select:none;-webkit-user-select:none';
 var lgOpen=L3('<b>地下で歩ける範囲 ▴</b><br><span style="color:#19b8a6">■</span>チ・カ・ホ 5:45–0:30　<span style="color:#35b56a">■</span>ポールタウン<br><span style="color:#f09a2e">■</span>オーロラタウン　<span style="color:#e65aa0">■</span>西2丁目地下歩道<br><span style="color:#9a6ad8">■</span>アピア　<span style="color:#2a8fc8">■</span>東豊線連絡　<span style="color:#d65a7a">■</span>500m美術館<br>金色＝地下直結　緑破線＝地下鉄（歩けない）','<b>地下可步行範圍 ▴</b><br><span style="color:#19b8a6">■</span>Chi-Ka-Ho 5:45–0:30　<span style="color:#35b56a">■</span>Pole Town<br><span style="color:#f09a2e">■</span>Aurora Town　<span style="color:#e65aa0">■</span>西2丁目地下步道<br><span style="color:#9a6ad8">■</span>APIA　<span style="color:#2a8fc8">■</span>東豐線連絡　<span style="color:#d65a7a">■</span>500m美術館<br>金色＝地下直達　綠虛線＝地鐵（不可步行）');
 var lgShut=L3('<b>地下で歩ける範囲を見る ▾</b>','<b>看地下可步行範圍 ▾</b>');
 lg.innerHTML=lgShut;
 lg.addEventListener('click',function(ev){ev.stopPropagation();rangeShow=!rangeShow;lg.innerHTML=rangeShow?lgOpen:lgShut;});
 lg.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
 document.body.appendChild(lg);
 // Hinode Building front (Odori Sta. exit 10, Minami-1 Nishi-4):
 // a meeting-place landmark underground, labelled when zoomed in.
 var hw=ugW([90,-134]);
 addLabel(hw[0],2,hw[1],L3('日之出ビル前（大通駅）','日之出大樓前（大通站）'),'facility',14);
})();

// Landmark cards from OpenStreetMap (fetched 2026-12-12): facility
// labels whose name and position match an OSM POI become tappable;
// the card shows the name and the OSM kind only, nothing invented.
var OSM_CARD={"PARCO":"department_store","三越":"department_store","丸井今井":"department_store","狸小路商店街":"mall","時計台":"museum","ステラプレイス":"mall","大丸":"department_store","COCONO SUSUKINO":"mall","ドン・キホーテすすきの店":"variety_store","北海道庁":"townhall","創成川公園":"park","薄野交番":"police","大通交番":"police","札幌駅前交番":"police","南三条交番":"police","豊平館":"attraction","二条市場":"marketplace","Kitara":"theatre","東急百貨店":"mall","ニューオータニイン札幌":"hotel","紀伊國屋書店":"books","札幌グランドホテル":"hotel","中央警察署":"police","フェアフィールド・バイ・マリオット札幌":"hotel","カナモトホール":"theatre","インターコンチネンタル札幌":"hotel","共済ホール":"theatre","ホテルモントレエーデルホフ札幌":"hotel","札幌市役所":"townhall","サッポロファクトリー":"mall","AOAO SAPPORO":"aquarium","JRタワー展望室T38":"viewpoint","北海道大学植物園":"garden","シアターキノ":"cinema","ブラック・スライド・マントラ":"artwork","札幌シネマフロンティア":"cinema","さっぽろテレビ塔":"attraction"};
var OSM_KIND={
 department_store:['百貨店','百貨公司','Department store'],
 mall:['商業施設','商業設施','Shopping mall'],
 museum:['博物館','博物館','Museum'],
 townhall:['官公庁','政府機關','Government office'],
 park:['公園','公園','Park'],garden:['庭園','庭園','Garden'],
 police:['交番・警察','警察局','Police'],
 attraction:['観光名所','觀光景點','Attraction'],
 marketplace:['市場','市場','Market'],
 theatre:['劇場・ホール','劇場・表演廳','Theatre / hall'],
 hotel:['ホテル','飯店','Hotel'],books:['書店','書店','Bookshop'],
 aquarium:['水族館','水族館','Aquarium'],
 viewpoint:['展望台','展望台','Viewpoint'],
 cinema:['映画館','電影院','Cinema'],
 artwork:['屋外アート','戶外藝術','Outdoor artwork'],
 variety_store:['量販店','量販店','Variety store']};
var osmPop=document.createElement('div');osmPop.id='osmPop';
osmPop.style.cssText='display:none;position:fixed;left:50%;bottom:calc(var(--sqj-navh,64px) + 164px);transform:translateX(-50%);z-index:14;max-width:86vw;color:#f4f1e8;background:rgba(10,17,29,.92);border:1px solid rgba(232,200,122,.7);border-radius:14px;padding:10px 16px;font-size:14px;line-height:1.6;text-align:center;backdrop-filter:blur(4px);cursor:pointer';
document.body.appendChild(osmPop);
osmPop.addEventListener('click',function(){osmPop.style.display='none';osmPop.dataset.open='';});
function osmCard(el,jaName){
 var kind=OSM_CARD[jaName];if(!kind||!OSM_KIND[kind])return el;
 el.style.pointerEvents='auto';el.style.cursor='pointer';
 el.style.padding='4px 6px';el.style.margin='-4px -6px';
 el.addEventListener('pointerdown',function(e){e.stopPropagation();});
 el.addEventListener('click',function(e){e.stopPropagation();
  if(osmPop.dataset.open===jaName){osmPop.style.display='none';osmPop.dataset.open='';return;}
  var k=OSM_KIND[kind];
  osmPop.innerHTML='<b>'+el.textContent+'</b><br>'+L3(k[0],k[1],k[2])+
   '<br><span style="font-size:10px;color:#9fb0c3">© OpenStreetMap contributors</span>';
  osmPop.style.display='block';osmPop.dataset.open=jaName;});
 return el;}

osmCard(addLabel(358,152,-230,L3('さっぽろテレビ塔','札幌電視塔','Sapporo TV Tower'),'facility towerlab',90),'さっぽろテレビ塔');
FACILITY_LABELS.forEach(function(a){
 // anchor on the building body: a label floating above the roof
 // projects onto the building behind it at an oblique angle and
 // reads as shifted (Monterey / New Otani, 2026-12-10 photo)
 osmCard(addLabel(a[0],Math.min(a[1],14+a[1]*0.38),a[2],L3(a[3],trZh(a[3])),'facility',a[1]<=30?14:(a[1]>90?90:38)),a[3]);});
// labels of the landmarks built from tools/landmarks.json
Object.keys(LM_BUILT).forEach(function(id){var f=LM_BUILT[id],t=f.label?L3(f.label,f.label_zh||trZh(f.label),f.label_en):null;
 if(!t)return;
 if(FACILITY_LABELS.some(function(a){return a[3]===f.label;}))return; // one label only (city hall was doubled, v154)
 // drugstore labels are small: they appear only when zoomed right in,
 // so 21 of them do not cover the centre at the opening view
 if(id.indexOf('drug')===0){addLabel(f.cx,Math.min(f.h,18),f.cz,t,'facility',14);return;}
 // Ramen Yokocho is an alley, not the whole building: pin it at the alley
 // mouth under its sign, at street height (owner 2026-12-19
 // 「このビルがラーメン横丁か？」)
 if(id==='ramenYokocho'){var rE=outlineEdges(f,5).reduce(function(a,e){return e.mz>a.mz?e:a;});
  osmCard(addLabel(rE.mx+rE.nx*1.5,9,rE.mz+rE.nz*1.5,t,'facility',14),f.label);return;}
 osmCard(addLabel(f.cx,Math.min(f.h,14+f.h*0.38),f.cz,t,'facility',f.h<=30?14:(f.h>90?90:38)),f.label);});
// Nakajima Park hotels: name labels appear only when zoomed in
DESTS.forEach(function(d){if(d.area==='nakajima'&&d.id!=='nakajimapark'){
 // d.pos is the permanent building centre; anchor mid-body so the
 // label projects onto the building, not the street behind it
 var lm2=LANDMARK_HOTEL[d.id],lk=HOTEL_LOOK[d.id]||{};
 var lh=lm2?lm2.h:Math.max(9,Math.min(140,(lk.floors||10)*3.3+2));
 addLabel(d.pos[0],Math.max(9,lh*0.5),d.pos[1],
  (CFG.destNames||{})[d.id]||d.id,'facility');}});
EXITS.forEach(function(ex){var w=ugW(ex);addLabel(w[0],7,w[1],S[ex[2]]||ex[2],'exit');});
if(qp.get('embed')){
 document.body.classList.add('embed');
 if(window.__WI&&window.__WI.odori){
  var evPop=document.createElement('div');evPop.id='evPop';
  evPop.style.cssText='display:none;position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:14;max-width:86vw;color:#efe9df;background:rgba(20,24,36,.92);border:1px solid rgba(232,194,90,.7);border-radius:14px;padding:10px 14px;font-size:13px;line-height:1.6;text-align:center;backdrop-filter:blur(4px)';
  document.body.appendChild(evPop);
  [[40,12,-172,'✨ '+L3('イルミネーション','白色燈樹節','Illumination'),
    L3('ホワイトイルミネーション 大通<br><b>16:30〜22:00</b>・大通西1〜5丁目','札幌白色燈樹節 大通<br><b>16:30〜22:00</b>・大通西1〜5丁目','Sapporo White Illumination, Odori<br><b>16:30–22:00</b> · Odori W1–W5')],
   [167,12,-196,'🎄 '+L3('クリスマス市','聖誕市集','Christmas Market'),
    L3('ミュンヘン・クリスマス市<br><b>11:00〜21:00</b>・大通西1・2丁目','慕尼黑聖誕市集<br><b>11:00〜21:00</b>・大通西1・2丁目','Munich Christmas Market<br><b>11:00–21:00</b> · Odori W1–W2')]
  ].forEach(function(ev){
   var el=addLabel(ev[0],ev[1],ev[2],ev[3],'find eventpin',38);
   el.style.pointerEvents='auto';el.style.cursor='pointer';
   el.addEventListener('pointerdown',function(e){e.stopPropagation();});
   el.addEventListener('click',function(e){e.stopPropagation();
    if(evPop.dataset.open===ev[3]){evPop.style.display='none';evPop.dataset.open='';}
    else{evPop.innerHTML=ev[4];evPop.style.display='block';evPop.dataset.open=ev[3];}});
  });
 }
}
var destLabel=null;
var V=new THREE.Vector3();
// A facility label whose building is hidden behind a nearer building
// projects its dot onto that nearer building and reads as the wrong
// name on the wrong building (clock tower / Odori koban behind the
// Sosei tower, 2026-12-10 photo). Hide such labels: walk the sight
// line from the camera to the anchor over the building-height grid;
// the last stretch is the label's own building, so it is skipped.
var occLast=0;
function labelOccluded(l){
 if(!colGrid||buildOpacity<0.45)return false;
 var dx=l.x-camera.position.x,dy=l.y-camera.position.y,dz=l.z-camera.position.z;
 var dist=Math.hypot(dx,dy,dz);
 dx/=dist;dy/=dist;dz/=dist;
 // small street-level places (koban, fountain, clock tower...): test the
 // whole line from just in front of the camera, one grid cell at a time.
 // The 薄野交番 label floated over the tall building in front at 45-60 m
 // (owner 2026-12-20 「交番の札も直して」): the old test skipped any label
 // nearer than 90 m and the first 30 m of the line.
 if((l.r||38)<=14){
  // the grid's heights are OSM's: the camera can sit "inside" a footprint
  // that is drawn lower, so cells are counted only after the line has
  // first come out into open air
  var outside=false;
  for(var d1=3;d1<dist-l.r;d1+=1.5){
   var qx=camera.position.x+dx*d1,qy=camera.position.y+dy*d1,qz=camera.position.z+dz*d1;
   var bh=buildingH1(qx,qz);
   if(bh<=qy+1)outside=true;
   else if(outside)return true;}
  return false;}
 if(dist<90)return false;
 for(var d=30;d<dist-(l.r||38);d+=4){
  var px=camera.position.x+dx*d,py=camera.position.y+dy*d,pz=camera.position.z+dz*d;
  if(buildingH(px,pz)>py+2)return true;}
 return false;}
// height of the one 3 m collision cell under x,z (no 3x3 margin, so a
// line running along a street is not caught by the facades beside it)
function buildingH1(x,z){
 if(!colGrid)return 0;
 var gx=Math.floor((x-COL_X0)/COL_CELL),gz=Math.floor((z-COL_Z0)/COL_CELL);
 if(gx<0||gx>=COL_W||gz<0||gz>=COL_H)return 0;
 return colGrid[gz*COL_W+gx];}
// drawn width of a label's text: full-width (Japanese) characters are
// about 1 em plus the .04em letter spacing, Latin ones about 0.6 em
function labelTextW(t,fs){var w=0;for(var i=0;i<t.length;i++)w+=t.charCodeAt(i)>0x2e7f?fs*1.04:fs*0.62;return w;}
function updateLabels(){
 var nowMs=performance.now();
 if(nowMs-occLast>200){occLast=nowMs;
  labels.forEach(function(l){
   if(l.el.className.indexOf('facility')>=0)l.occluded=labelOccluded(l);
   else if(l.el.className.indexOf('exit')>=0)l.occluded=labelOccluded({x:l.x,y:l.y,z:l.z,r:6});});} // exit numbers stand at street level: hide them behind a building like the koban (v218)
 var exitFade=Math.max(0,Math.min(1,(640-orbit.dist)/160));
 var areaFade=Math.max(0,Math.min(1,(1250-orbit.dist)/350))*
  Math.max(0,Math.min(1,(orbit.dist-620)/260)); // area names yield to facility names up close
 if(tour&&corridorFade<0.6&&tour.phase!=='overview')exitFade=Math.max(exitFade,0.9);
 if(tour&&tour.phase==='overview')exitFade=0;
 // collect visible labels with priority, then drop ones that would
 // overlap a higher-priority (or nearer) label on screen
 var routeOverview=routeActive&&orbit.dist>680&&(!tour||tour.phase==='overview');
 var cands=[];
 labels.forEach(function(l){
  if(l.hidden){l.el.style.display='none';return;}
  if(bigExitLabel&&l!==bigExitLabel&&(bigExitLabel.fade||0)>0.05&&
     bigExitLabel.el.textContent.indexOf('南口')>=0&&
     l.el.textContent.indexOf('南口')>=0){l.el.style.display='none';return;}
  var cls=l.el.className;
  var isBig=cls.indexOf('bigexit')>=0,isDest=cls.indexOf('dest')>=0;
  var isExit=cls.indexOf('exit')>=0&&!isBig,isArea=cls.indexOf('area')>=0;
  var isStation=cls.indexOf('station')>=0,isFac=cls.indexOf('facility')>=0;
  var isTower=cls.indexOf('towerlab')>=0;
  var isFind=cls.indexOf('find')>=0; // 探す pins stay bright and win over most labels
  if(routeOverview&&(isArea||isFac||isExit)){l.el.style.display='none';return;}
  if(tour&&!isBig&&!isDest&&(tour.phase==='follow'||tour.phase==='exit'||
     tour.phase==='surface'||tour.phase==='arrival')){
   l.el.style.display='none';return;}
  if(l.fade!==undefined){
   if(l.fade<=0.01){l.el.style.display='none';return;}
   l.el.style.opacity=l.fade.toFixed(2);}
  else if(isExit){
   if(l.occluded||exitFade*labelDim<0.5||corridorFade>0.6){l.el.style.display='none';return;}
   l.el.style.opacity=(exitFade*labelDim).toFixed(2);}
  else if(isFac){
   if(isTower){l.el.style.opacity=(labelDim).toFixed(2);}
   else{
   if(l.occluded||(l.small&&orbit.dist>430)){l.el.style.display='none';return;}
   var facFade=Math.max(0,Math.min(1,(760-orbit.dist)/260));
   if(facFade*labelDim<0.5||corridorFade>0.6){l.el.style.display='none';return;}
   l.el.style.opacity=(facFade*labelDim).toFixed(2);}}
  else if(isArea){
   // half-faded area names read as ghost text painted over the city
   // (check 2026-12-19): show them clearly or not at all
   if(areaFade*labelDim<0.6||corridorFade>0.6){l.el.style.display='none';return;}
   l.el.style.opacity='1';}
  else if(isFind)l.el.style.opacity='1';
  else if(!isDest)l.el.style.opacity=(labelDim).toFixed(2);
  V.set(l.x,l.y,l.z).project(camera);
  if(V.z>1||V.x<-0.94||V.x>0.94||V.y<-0.96||V.y>0.96){l.el.style.display='none';return;}
  var sx=(V.x*0.5+0.5)*innerWidth,sy=(-V.y*0.5+0.5)*innerHeight;
  if(routeOverview&&l===bigExitLabel)sy+=30;
  var dCam=camera.position.distanceTo(new THREE.Vector3(l.x,l.y,l.z));
  // exits far from the view centre drop out first when zoomed in
  if(isExit&&orbit.dist<500&&dCam>orbit.dist*2.6){l.el.style.display='none';return;}
  var pri=isDest?-1:(isBig?0:(isFind?0.4:(isTower?0.6:(isStation?1:(isFac?2:(isExit?3:4))))));
  var fs=isBig?14:(isDest||isFind?13:(isStation?parseFloat(l.el.style.fontSize)||15:(isArea?14:(isFac?12:11))));
  var w=Math.max(labelTextW(l.el.textContent,fs)+(isExit?16:22),l.ow||0),h=Math.max(fs*1.4+8,l.oh||0);
  var stem0=isFac||isDest||isStation||isFind;
  cands.push({l:l,sx:sx,sy:sy,cy:stem0?sy-16-h/2:sy,pri:pri,d:dCam,w:w,h:h});});
 cands.sort(function(a,b){return a.pri-b.pri||a.d-b.d;});
 var placed=[],seenText=[];
 // keep labels out from under every on-screen control (title bar, the
 // range button, the right-hand buttons, the route card, the station
 // switch, the hotel button, the bottom bar, the map credit): owner's
 // iPhone 2026-12-19, labels sat behind the buttons and the route card
 if(!updateLabels._ui||nowMs-updateLabels._uiAt>500){updateLabels._uiAt=nowMs;updateLabels._ui=[];
  document.querySelectorAll('.hud,#panelBtn,#resetBtn,#cutBtn,#findBtn,#fxGearBtn,#routeInfo,#startSeg,#areaSeg,#listWrap,#attr,.sqj-bottomnav,.sqj-mapsbtn,#rangeLegend').forEach(function(e){
   if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;
   var r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight)updateLabels._ui.push(r);});}
 var uiRects=updateLabels._ui;
 var maxLabels=orbit.dist>1400?10:(orbit.dist>900?16:26);
 cands.forEach(function(c){
  // keep labels off the top-right button column (reset / cutaway / find,
  // ~150 px wide, ~190 px tall) and fully inside the screen edges
  // (screen check #1/#4/#5/#6); the destination card still names it
  var pinLab=c.l.el.className.indexOf('eventpin')>=0||c.l.el.className.indexOf('towerlab')>=0;
  if(pinLab)c.sx=Math.max(c.w/2+4,Math.min(innerWidth-c.w/2-4,c.sx));
  if(c.sx-c.w/2<4||c.sx+c.w/2>innerWidth-4||
     (!pinLab&&c.sx+c.w/2>innerWidth-160&&c.cy-c.h/2<196)){c.l.el.style.display='none';return;}
  for(var ui=0;ui<uiRects.length;ui++){var R=uiRects[ui];
   if(c.sx+c.w/2>R.left-4&&c.sx-c.w/2<R.right+4&&c.cy+c.h/2>R.top-4&&c.cy-c.h/2<R.bottom+4){
    c.l.el.style.display='none';return;}}
  if(placed.length>=maxLabels&&c.pri>0){c.l.el.style.display='none';return;}
  var txt=c.l.el.textContent;
  // never show the same name twice (station vs area vs facility)
  if(c.l.el.className.indexOf('find')<0)for(var j=0;j<seenText.length;j++){var t2=seenText[j];
   if(txt===t2||(txt.length>=3&&t2.indexOf(txt)>=0)||(t2.length>=3&&txt.indexOf(t2)>=0)){
    c.l.el.style.display='none';return;}}
  for(var i=0;i<placed.length;i++){var q=placed[i];
   if(Math.abs(c.sx-q.sx)<(c.w+q.w)/2+24&&Math.abs(c.cy-q.cy)<(c.h+q.h)/2+12){
    c.l.el.style.display='none';return;}}
  seenText.push(txt);
  placed.push(c);
  c.l.el.style.display='block';
  // remember the drawn size (font sizes differ per kind) for the next frame
  if(c.l.el.offsetWidth){c.l.ow=c.l.el.offsetWidth;c.l.oh=c.l.el.offsetHeight;}
  var stem=(c.l.el.className.indexOf('facility')>=0||c.l.el.className.indexOf('find')>=0||
   c.l.el.className.indexOf('dest')>=0||
   c.l.el.className.indexOf('station')>=0);
  c.l.el.style.transform=stem?
   'translate(-50%,-100%) translate('+c.sx+'px,'+(c.sy-16)+'px)':
   'translate(-50%,-50%) translate('+c.sx+'px,'+c.sy+'px)';});
}

// ---------- camera controls (from sky.js, with inertia) ----------
var HOME={x:100,z:-430,pol:1.00,dist:innerWidth<600?1180:1080};
var target=new THREE.Vector3(HOME.x,0,HOME.z);
var orbit={az:AZ0,pol:HOME.pol,dist:HOME.dist};
var SURVEY=!!qp.get('survey');
var targetDist=orbit.dist,vel={az:0,pol:0,x:0,z:0},pointers={},pinchDist=0,pinchMid=null,pinchAng=0;
if(qp.get('az'))orbit.az=parseFloat(qp.get('az'));
if(qp.get('pol'))orbit.pol=parseFloat(qp.get('pol'));
if(qp.get('dist')){orbit.dist=parseFloat(qp.get('dist'));targetDist=orbit.dist;}
if(qp.get('tx'))target.x=parseFloat(qp.get('tx'));
if(qp.get('tz'))target.z=parseFloat(qp.get('tz'));
function clampOrbit(){
 if(SURVEY){orbit.pol=Math.max(0.02,Math.min(1.3,orbit.pol));targetDist=Math.max(55,Math.min(4000,targetDist));return;} // ?survey=1: tools/survey_3d.js straight-down shots
 targetDist=Math.max(55,Math.min(2100,targetDist));
 // closer in, allow a lower, near eye-level angle; camera height stays
 // above ground (dist*cos(pol) >= ~8m at the closest range)
 var polMax=cutMode?1.42:(targetDist<300?1.30:1.18);
 orbit.pol=Math.max(0.62,Math.min(polMax,orbit.pol));
 target.x=Math.max(-800,Math.min(1080,target.x));
 target.z=Math.max(-1150,Math.min(1950,target.z));
 target.y=Math.max(cutMode?-34:0,Math.min(120,target.y));
}
// Metres per screen pixel at the target, so the map follows the
// finger 1:1 instead of lagging behind it.
function metresPerPixel(){
 return 2*orbit.dist*Math.tan(camera.fov*Math.PI/360)/Math.max(1,innerHeight);}
function panBy(dx,dy){userCam=true;var s=metresPerPixel(),sa=Math.sin(orbit.az),ca=Math.cos(orbit.az);
 // screen-right on the ground is (ca,-sa); screen-down is toward the camera
 var fx=sa,fz=ca; // horizontal direction from target to camera
 target.x-=dx*s*ca;target.z+=dx*s*sa;
 var sy=s/Math.max(0.35,Math.sin(orbit.pol));
 // finger down = map down: target moves away from the camera
 target.x-=dy*sy*fx;target.z-=dy*sy*fz;
 target.y+=(0-target.y)*0.08;clampOrbit();}
// Zoom around a screen point: the ground under the fingers stays
// under the fingers, and pinching back out returns to the exact
// same framing (no one-way drift toward the hotel).
function zoomAt(factor,sx,sy){userCam=true;
 var oldDist=targetDist;
 var newDist=Math.max(55,Math.min(2100,oldDist*factor));
 if(newDist===oldDist)return;
 // Ground point under the fingers: a real ray to the ground. The old
 // flat-screen estimate put fingers near the top of a low view hundreds
 // of metres away, and the map flew there in one pinch (2026-12-16).
 var g=zoomGroundPoint(sx,sy),gx=g[0],gz=g[1];
 var k=newDist/oldDist,ot={x:target.x,z:target.z},od=orbit.dist;
 target.x=gx-(gx-target.x)*k;
 target.z=gz-(gz-target.z)*k;
 targetDist=newDist;
 orbit.dist=newDist; // 1:1 with the fingers, no smoothing lag
 clampOrbit();
 // Zooming in stops at the roofs instead of putting the camera inside
 // a building (it then jumped up out of it).
 if(factor<1&&!SURVEY){var cp=orbitCamPos();
  var rh=buildingH(cp[0],cp[2]);
  if(rh>0&&cp[1]<rh+4){target.x=ot.x;target.z=ot.z;targetDist=oldDist;orbit.dist=od;clampOrbit();}}}
function orbitCamPos(){var sp=Math.sin(orbit.pol);
 return [target.x+orbit.dist*sp*Math.sin(orbit.az),target.y+orbit.dist*Math.cos(orbit.pol),
  target.z+orbit.dist*sp*Math.cos(orbit.az)];}
var zoomRay=null;
function zoomGroundPoint(sx,sy){
 var cp=orbitCamPos();
 camera.position.set(cp[0],cp[1],cp[2]);camera.lookAt(target.x,target.y,target.z);
 camera.updateMatrixWorld();
 if(!zoomRay)zoomRay=new THREE.Raycaster();
 zoomRay.setFromCamera(new THREE.Vector2(sx/innerWidth*2-1,-(sy/innerHeight)*2+1),camera);
 var o=zoomRay.ray.origin,d=zoomRay.ray.direction,cap=1.5*orbit.dist;
 var t=d.y<-0.02?-o.y/d.y:1e9,gx=o.x+d.x*t,gz=o.z+d.z*t;
 var vx=gx-target.x,vz=gz-target.z,len=Math.hypot(vx,vz);
 if(!(len<=cap)){var f=cap/Math.max(len,1e-6);if(!isFinite(len)){vx=d.x;vz=d.z;f=cap/Math.max(Math.hypot(vx,vz),1e-6);}
  gx=target.x+vx*f;gz=target.z+vz*f;}
 return [gx,gz];}
var el=renderer.domElement;
// The canvas itself must refuse browser gestures: with the default
// touch-action the phone browser steals pinch/drag for page zoom
// and scrolling, and the map never sees the move.
el.style.touchAction='none';
['gesturestart','gesturechange','gestureend'].forEach(function(g){
 el.addEventListener(g,function(e){e.preventDefault();},{passive:false});});
function ptrList(){return Object.values(pointers);}
function pinchState(){var ps=ptrList();if(ps.length<2)return null;
 return{d:Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),
  mid:{x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2},
  ang:Math.atan2(ps[1].y-ps[0].y,ps[1].x-ps[0].x)};}
function stopTourForControl(){
 // Touching the map hands control to the user at once, at the
 // current framing. (A glide-to-the-end skip kept overriding the
 // fingers for ~2s, so drags and pinches felt dead.)
 if(tour&&!tour.freeze){finishTour();
  // stopped at walking eye level the orbit is only ~26m out and a
  // drag would move the map by metres; ease back to a working
  // distance so pan/pinch bite immediately
  if(orbit.dist<200)targetDist=220;
  if(target.y<0)target.y=0;clampOrbit();}
 focusAnim=null;}
// Touch is handled through Touch Events, not Pointer Events: in
// iPhone in-app browsers (WKWebView) pointermove for a finger drag
// is unreliable (moves are dropped / coalesced away, so the map
// barely shifted and only a stray rotation showed). Touch Events
// with preventDefault are the long-standing iOS path and fire for
// every finger movement. Pointer Events remain for mouse/pen only,
// so a touch is never counted twice.
function ctrlDown(id,x,y,btn,shift){stopTourForControl();
 pointers[id]={x:x,y:y,t:performance.now(),btn:btn||0,shift:!!shift};
 vel.az=vel.pol=vel.x=vel.z=0;
 var ps=pinchState();
 if(ps){pinchDist=ps.d;pinchMid=ps.mid;pinchAng=ps.ang;}}
function ctrlMove(id,x,y){var p=pointers[id];if(!p)return;
 var dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;
 var nowMs=performance.now(),dtMs=Math.max(8,nowMs-(p.t||nowMs));p.t=nowMs;
 var n=Object.keys(pointers).length;
 if(n===1){
  if(p.shift||p.btn===2){ // desktop: right / Shift drag rotates and tilts
   orbit.az-=dx*0.0035;orbit.pol-=dy*0.0025;
   vel.az=Math.max(-0.6,Math.min(0.6,-dx*0.0035*1000/dtMs));
   vel.pol=Math.max(-0.4,Math.min(0.4,-dy*0.0025*1000/dtMs));
   vel.x=vel.z=0;
  }else{ // one finger / left drag: move the map itself, 1:1
   var px=target.x,pz=target.z;panBy(dx,dy);
   vel.x=Math.max(-600,Math.min(600,(target.x-px)*1000/dtMs));
   vel.z=Math.max(-600,Math.min(600,(target.z-pz)*1000/dtMs));
   vel.az=vel.pol=0;
  }
  clampOrbit();
 }else if(n>=2){var ps=pinchState();if(!ps)return;
  if(pinchDist>0&&ps.d>0){
   // full 1:1 pinch around the fingers' midpoint, reversible
   zoomAt(pinchDist/ps.d,ps.mid.x,ps.mid.y);}
  if(pinchMid){
   var mdx=ps.mid.x-pinchMid.x,mdy=ps.mid.y-pinchMid.y;
   var dAng=ps.ang-pinchAng;
   while(dAng>Math.PI)dAng-=2*Math.PI;
   while(dAng<-Math.PI)dAng+=2*Math.PI;
   orbit.az+=dAng; // twist to rotate, 1:1
   var pinchRatio=pinchDist>0?ps.d/pinchDist:1;
   // two fingers sliding up/down together (distance steady) tilt;
   // otherwise the midpoint movement pans the map
   // (no angle test: fingers move one event at a time, so the
   // line between them tilts briefly even on a straight slide)
   if(Math.abs(mdy)>Math.abs(mdx)*1.4&&Math.abs(pinchRatio-1)<0.05){
    orbit.pol-=mdy*0.0035;panBy(mdx,0);
   }else panBy(mdx,mdy);
   vel.az=Math.max(-0.6,Math.min(0.6,dAng*1000/dtMs));
   vel.pol=0;
  }
  pinchDist=ps.d;pinchMid=ps.mid;pinchAng=ps.ang;clampOrbit();}}
function ctrlUp(id){var p=pointers[id];
 if(p&&performance.now()-(p.t||0)>110)vel.az=vel.pol=vel.x=vel.z=0;
 delete pointers[id];
 var ps=pinchState();
 if(ps){pinchDist=ps.d;pinchMid=ps.mid;pinchAng=ps.ang;}
 else{pinchDist=0;pinchMid=null;}}
// finger touch: Touch Events (see note above). preventDefault on
// every phase stops the page scrolling / pinch-zooming away.
function onTouch(e){e.preventDefault();
 for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
  var id='t'+t.identifier;
  if(e.type==='touchstart')ctrlDown(id,t.clientX,t.clientY,0,false);
  else if(e.type==='touchmove')ctrlMove(id,t.clientX,t.clientY);
  else ctrlUp(id);}}
['touchstart','touchmove','touchend','touchcancel'].forEach(function(n){
 el.addEventListener(n,onTouch,{passive:false});});
// mouse / pen only: a finger must not also arrive as a pointer
el.addEventListener('pointerdown',function(e){
 if(e.pointerType==='touch')return;
 try{el.setPointerCapture(e.pointerId);}catch(err){}
 ctrlDown(e.pointerId,e.clientX,e.clientY,e.button,e.shiftKey);});
el.addEventListener('pointermove',function(e){
 if(e.pointerType==='touch')return;
 ctrlMove(e.pointerId,e.clientX,e.clientY);});
function pointerEnd(e){if(e.pointerType==='touch')return;ctrlUp(e.pointerId);}
el.addEventListener('pointerup',pointerEnd);
el.addEventListener('pointercancel',pointerEnd);
el.addEventListener('lostpointercapture',pointerEnd);
el.addEventListener('contextmenu',function(e){e.preventDefault();});
el.addEventListener('wheel',function(e){stopTourForControl();
 e.preventDefault();
 var wr=Math.exp(Math.max(-120,Math.min(120,e.deltaY))*0.0016);
 zoomAt(wr,e.clientX,e.clientY);clampOrbit();},{passive:false});
// survey camera + projection for tools/survey_3d.js (block shots with red circles)
window.__UG_CAM=function(o){if(o.tx!=null)target.x=o.tx;if(o.tz!=null)target.z=o.tz;target.y=0;
 if(o.pol!=null)orbit.pol=o.pol;if(o.az!=null)orbit.az=o.az;if(o.dist!=null){orbit.dist=o.dist;targetDist=o.dist;}
 vel.az=vel.pol=vel.x=vel.z=0;};
window.__UG_PROJ=function(pts){camera.updateMatrixWorld();var v=new THREE.Vector3(),w=innerWidth,h=innerHeight;
 return pts.map(function(p){v.set(p[0],p[1]||0,p[2]).project(camera);return [(v.x+1)/2*w,(1-v.y)/2*h,v.z>-1&&v.z<1];});};
// state readout for headless control tests
window.__UG_STATE=function(){return{
 tx:Math.round(target.x),ty:Math.round(target.y),tz:Math.round(target.z),
 az:+orbit.az.toFixed(3),pol:+orbit.pol.toFixed(3),
 dist:Math.round(orbit.dist),targetDist:Math.round(targetDist),
 tour:tour?tour.phase:null,cut:cutMode,ptrs:Object.keys(pointers).length,
 camY:Math.round(camera.position.y)};};
// tour camera readout for headless continuity checks (wall clipping /
// judder at the escalator mouth and foot)
window.__UG_TOUR=function(){if(!tour)return null;return{
 phase:tour.phase,arc:tour.arc,esc:tour.esc,underLen:tour.underLen,
 total:tour.total,dur:tour.dur,t:tour.t,ph:tour.ph,turns:tour.turns,
 warpRatio:tour.warpRatio,warp:tour.warp,arc0:tour.arc0,fov:camera.fov,
 cam:[camera.position.x,camera.position.y,camera.position.z],
 tgt:[target.x,target.y,target.z],
 path:tour.path.map(function(p){return[p.x,p.y,p.z];}),
 camPath:tour.camPath.map(function(p){return[p.x,p.y,p.z];}),
 arr:{e:tour.entrance,a:tour.away,d:tour.dest.pos,h:tour.dest._h,c:tour.arrCam&&[tour.arrCam.x,tour.arrCam.y,tour.arrCam.z]}};};

// ---------- cutaway (断面) view ----------
// NY-block style cut-open earth blocks at Susukino and Odori, shown
// only in cut mode so the normal view is untouched. Floor order is
// real (Susukino: B1 concourse/gates, B2 side platforms; Odori: B1
// plaza/underground mall, B2 Namboku, B3 Tozai, Toho B4 ~300m east);
// depths are exaggerated to match the corridor depth for legibility.
var cutMode=false,cutGroup=ugApply(new THREE.Group());cutGroup.visible=false;scene.add(cutGroup);
function cutBox(w,h,d,x,y,z,color,op){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
  new THREE.MeshBasicMaterial({color:color,transparent:true,
   opacity:op===undefined?1:op,depthWrite:false,depthTest:false}));
 m.position.set(x,y,z);m.renderOrder=10;cutGroup.add(m);return m;}
function cutText(text,x,y,z,scale,color){
 var c=document.createElement('canvas');c.width=640;c.height=112;
 var g=c.getContext('2d');g.font='700 52px sans-serif';
 g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='rgba(20,24,36,0.82)';
 var tw=Math.min(620,g.measureText(text).width+44);
 g.beginPath();g.roundRect((640-tw)/2,14,tw,84,42);g.fill();
 g.fillStyle=color||'#fff3d6';g.fillText(text,320,58);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({
  map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
 sp.scale.set(scale||64,(scale||64)*112/640,1);
 sp.position.set(x,y,z);sp.renderOrder=13;cutGroup.add(sp);return sp;}
function cutTrain(cx,y,cz,alongX,stripe,len){
 var L=len||130,W=10,H=5.8;
 cutBox(alongX?L:W,H,alongX?W:L,cx,y+H/2,cz,0xdfe6ea,0.98);
 cutBox(alongX?L:W+0.4,1.6,alongX?W+0.4:L,cx,y+H*0.62,cz,stripe,0.98);
 cutBox(alongX?L:W+0.4,2.2,alongX?W+0.4:L,cx,y+H*0.82,cz,0x2b3440,0.9);}
function cutBlock(cx,cz,w,d,bottom,floors){
 // earth: back (south) and side walls, strata stripes, cut rim.
 // The north face is open, toward the default camera.
 var top=0,midY=(top+bottom)/2,H=top-bottom;
 cutBox(w,H,4,cx,midY,cz+d/2,0x6b543a,0.96);            // back wall
 cutBox(4,H,d,cx-w/2,midY,cz,0x7a6244,0.96);            // west wall
 cutBox(4,H,d,cx+w/2,midY,cz,0x7a6244,0.96);            // east wall
 cutBox(w,3,d,cx,bottom-1.5,cz,0x54402c,0.98);          // bottom
 for(var i=1;i<6;i++){var sy=top-H*i/6;
  cutBox(4.4,1.1,d,cx-w/2,sy,cz,0x8a7350,0.9);
  cutBox(4.4,1.1,d,cx+w/2,sy,cz,0x8a7350,0.9);
  cutBox(w,1.1,4.4,cx,sy,cz+d/2,0x5f4a33,0.9);}
 // pale cut rim around the open north face
 cutBox(w+3,2.2,2.2,cx,top-1,cz-d/2,0xe8dcc0,1);
 cutBox(2.2,H,2.2,cx-w/2,midY,cz-d/2,0xe8dcc0,1);
 cutBox(2.2,H,2.2,cx+w/2,midY,cz-d/2,0xe8dcc0,1);
 cutBox(w+3,2.2,2.2,cx,bottom+1,cz-d/2,0xe8dcc0,1);
 floors.forEach(function(f){
  cutBox(w-8,f.h,2,cx,f.y+f.h/2,cz+d/2-5,0xf2e8d5,0.96); // lit back wall
  cutBox(w-6,1.6,d-6,cx,f.y,cz,0xcfc4ae,0.98);          // floor slab
  cutBox(w-6,1.2,d-6,cx,f.y+f.h,cz,0x9a8f78,0.30);     // ceiling slab, see-through
 });}
function cutGates(cx,y,cz,count){
 for(var i=0;i<count;i++){
  var gx=cx+(i-(count-1)/2)*7;
  cutBox(2.6,3.6,9,gx,y+1.8,cz,0x8fa3ad,0.98);
  cutBox(2,1,2,gx,y+3.9,cz-2.5,0x2e9e5e,1);}}      // IC reader light
function cutShops(cx,y,cz,w){
 for(var i=0;i<7;i++){
  var sx=cx-w/2+12+i*(w-24)/6;
  cutBox(13,4.2,2,sx,y+2.1,cz,0xffe2b0,0.95);
  cutBox(13,1.0,2.4,sx,y+4.7,cz,[0xe86a92,0x5a9ec9,0xe8a33d,0x7ab648][i%4],0.95);}}
(function buildCutaway(){
 var ja=CFG.lang==='ja';
 // Floor levels from DEPTH (v150): B1 at DEPTH, each subway floor
 // 7 m below the one above, so the order stays real at any depth.
 var B1=DEPTH,B2=DEPTH-7,B3=DEPTH-14;
 // --- Susukino: Pole Town B1 concourse + gates, B2 platforms ---
 var sx=104,sz=ugZ(366);
 cutBlock(sx,sz,175,78,B2-7,[{y:B1,h:5.5},{y:B2,h:6}]);
 cutShops(sx,B1,sz+31,160);                              // shop row (south wall)
 cutGates(sx,B1,sz+8,9);                                // main gate row
 cutBox(90,1.2,22,sx,B1+0.6,sz-20,0xe6dcc4,0.9);           // concourse floor
 for(var i=0;i<5;i++)cutBox(3,5.5,3,sx-64+i*32,B1+2.75,sz-20,0xb9c4c9,0.9); // pillars
 // B2: side platforms, two tracks, train
 cutBox(150,2,13,sx,B2+1.5,sz-24,0xd8d2c2,0.98);
 cutBox(150,2,13,sx,B2+1.5,sz+24,0xd8d2c2,0.98);
 cutBox(160,0.8,7,sx,B2+0.4,sz-14,0x3a3f46,0.98);
 cutBox(160,0.8,7,sx,B2+0.4,sz+14,0x3a3f46,0.98);
 cutTrain(sx,B2+0.8,sz-14,true,0x2e9e5e);
 // surface: Ekimae-dori crossing, tram street (rails only)
 cutBox(175,1.2,34,sx,0.6,sz-8,0x2e3238,0.98);
 cutBox(34,1.3,78,sx,0.65,sz,0x343a42,0.98);
 for(var c1=0;c1<6;c1++)cutBox(3,0.4,16,sx-40+c1*16,1.4,sz-24,0xf2f2f2,0.9);
 cutBox(150,0.5,1.2,sx,1.5,sz-14,0xb9c4c9,0.9);
 cutBox(150,0.5,1.2,sx,1.5,sz-4,0xb9c4c9,0.9);
 cutBox(26,9,8,sx+38,6,sz-9,0x3f7a4d,0.98);            // tram
 cutBox(26,3,8.4,sx+38,8.6,sz-9,0xdfe6ea,0.95);
 for(var p1=0;p1<9;p1++){var px1=sx-66+p1*16;
  cutBox(2.2,3.4,2.2,px1,B1+1.7,sz-16+(p1%3)*9,0x2b3440,0.92);}
 for(var p2=0;p2<7;p2++){var px2=sx-54+p2*18;
  cutBox(2.2,3.4,2.2,px2,B2+4.2,sz-24,0x2b3440,0.92);}
 cutText(L3('すすきの交差点','薄野十字路口'),sx,10,sz-44,62);
 // --- Odori: B1 plaza/mall, B2 Namboku, B3 Tozai ---
 var ox=100,oz=ugZ(-95);
 cutBlock(ox,oz,195,86,B3-7,[{y:B1,h:5.5},{y:B2,h:5.5},{y:B3,h:6}]);
 cutShops(ox,B1,oz+35,180);
 cutGates(ox-30,B1,oz+10,7);
 cutBox(130,1.2,24,ox,B1+0.6,oz-22,0xe6dcc4,0.9);          // plaza floor
 for(var j=0;j<6;j++)cutBox(3,5.5,3,ox-80+j*32,B1+2.75,oz-24,0xb9c4c9,0.9);
 // B2 Namboku (runs north-south): platforms + train along z
 cutBox(14,2,72,ox-34,B2+1.5,oz,0xd8d2c2,0.98);
 cutBox(14,2,72,ox+34,B2+1.5,oz,0xd8d2c2,0.98);
 cutBox(7,0.8,78,ox-14,B2+0.4,oz,0x3a3f46,0.98);
 cutBox(7,0.8,78,ox+14,B2+0.4,oz,0x3a3f46,0.98);
 cutTrain(ox-14,B2+0.8,oz,false,0x2e9e5e,70);
 // B3 Tozai (runs east-west): island platform + train along x
 cutBox(150,2,16,ox,B3+1.5,oz,0xd8d2c2,0.98);
 cutBox(160,0.8,7,ox,B3+0.4,oz-16,0x3a3f46,0.98);
 cutBox(160,0.8,7,ox,B3+0.4,oz+16,0x3a3f46,0.98);
 cutTrain(ox,B3+0.8,oz+16,true,0xe8862e);
 // surface: Odori Park lawn strip + trees above the plaza
 cutBox(195,1.2,44,ox,0.6,oz-6,0x5d7a4a,0.98);
 cutBox(195,1.3,10,ox,0.65,oz-6,0xd8d2c2,0.95);
 for(var tr=0;tr<9;tr++){var tx2=ox-84+tr*21;
  cutBox(1.6,7,1.6,tx2,4.5,oz-20,0x4a3a28,0.95);
  cutBox(7,7,7,tx2,11,oz-20,0x3f5c38,0.9);}
 for(var p3=0;p3<9;p3++){var px3=ox-70+p3*17;
  cutBox(2.2,3.4,2.2,px3,B1+1.7,oz-18+(p3%3)*9,0x2b3440,0.92);}
 cutText(L3('大通地下広場','大通地下廣場'),ox,10,oz-48,62);
})();
function setCutMode(on,instant){
 cutMode=!!on;cutGroup.visible=cutMode;
 TREE_MESHES.forEach(function(m){m.visible=!cutMode;}); // trees hide the street/lines in cutaway
 var b=document.getElementById('cutBtn');
 if(b)b.classList.toggle('on',cutMode);
 if(cutMode){
  if(tour)finishTour();
  var cw=qp.get('cutAt')==='odori'?ugW([100,ugZ(-95)]):ugW([104,ugZ(366)]);
  var endT=new THREE.Vector3(cw[0],qp.get('cutAt')==='odori'?DEPTH-6:DEPTH-4,cw[1]);
  if(instant){target.copy(endT);orbit.az=AZ0;orbit.pol=1.36;
   orbit.dist=targetDist=qp.get('cutAt')==='odori'?560:500;focusAnim=null;}
  else focusAnim={t:0,dur:1.4,fromTarget:target.clone(),fromAz:orbit.az,
   fromPol:orbit.pol,fromDist:orbit.dist,endTarget:endT,
   endAz:AZ0,endPol:1.36,endDist:500};
 }}

// ---------- UI ----------
var curStart='sapporo',curDest=null,focusAnim=null;
var startMarker=new THREE.Group();
var startRing=new THREE.Mesh(new THREE.RingGeometry(16,19,44),
 new THREE.MeshBasicMaterial({color:0xe8c25a,transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide}));
startRing.geometry.rotateX(-Math.PI/2);startRing.position.y=0.4;startRing.renderOrder=11;
startMarker.add(startRing);
var startBeam=new THREE.Mesh(new THREE.CylinderGeometry(3,7,110,12,1,true),
 new THREE.MeshBasicMaterial({color:0xe8c25a,transparent:true,opacity:0.20,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
startBeam.position.y=55;startBeam.renderOrder=11; // not added: アニキ 2026-12-16 「消して」 (the light column over the start)
scene.add(startMarker);
function placeStartMarker(){var np=ugW(N[STARTS[curStart]]);
 startMarker.position.set(np[0],0,np[1]);}
placeStartMarker();
function focusStation(instant){
 placeStartMarker();
 var np=ugW(N[STARTS[curStart]]);
 var endT=new THREE.Vector3(np[0],0,np[1]);
 if(instant){target.copy(endT);orbit.az=AZ0;orbit.pol=1.05;
  orbit.dist=targetDist=620;focusAnim=null;return;}
 focusAnim={t:0,dur:1.15,fromTarget:target.clone(),fromAz:orbit.az,
  fromPol:orbit.pol,fromDist:orbit.dist,endTarget:endT,
  endAz:AZ0,endPol:1.05,endDist:620};}

var startBtns=document.querySelectorAll('#startSeg button');
startBtns.forEach(function(b){b.addEventListener('click',function(){
 curStart=b.dataset.start;
 startBtns.forEach(function(x){x.classList.toggle('on',x===b);});
 placeStartMarker();
 if(curDest)showRoute();else focusStation(false);});});
var destWrap=document.getElementById('destList');
var areaFilter='all',searchQ='';
function destName(d){return (CFG.destNames||{})[d.id]||d.id;}
function renderDestList(){
 destWrap.innerHTML='';
 DESTS.forEach(function(d){
  if(areaFilter==='aurora'||areaFilter==='chikaho'||areaFilter==='pole'){if(d.via!==areaFilter)return;}else if(areaFilter!=='all'&&d.area!==areaFilter)return;
  if(searchQ&&destName(d).toLowerCase().indexOf(searchQ)<0&&d.addr.indexOf(searchQ)<0)return;
  var b=document.createElement('button');b.className='hotel';b.dataset.id=d.id;
  if(curDest&&curDest.id===d.id)b.classList.add('on');
  var n=document.createElement('span');n.className='h-name';n.textContent=destName(d);
  var a=document.createElement('span');a.className='h-addr';
  a.textContent=(d.via?(S['via_'+d.via]||d.via)+'・':'')+(S['area_'+d.area]||d.area)+(d.addr?'・'+L3(d.addr,trZh(d.addr)):'');
  b.appendChild(n);b.appendChild(a);
  b.addEventListener('click',function(){
   if(curDest&&curDest.id===d.id){curDest=null;clearRoute();
    document.getElementById('routeInfo').classList.remove('open');
    if(destLabel){destLabel.el.remove();labels=labels.filter(function(l){return l!==destLabel;});destLabel=null;}
    if(bigExitLabel){bigExitLabel.el.remove();labels=labels.filter(function(l){return l!==bigExitLabel;});bigExitLabel=null;}
    renderDestList();return;}
   curDest=d;renderDestList();showRoute();
   setPanelOpen(false);});
  destWrap.appendChild(b);});
 if(!destWrap.children.length){
  var e=document.createElement('div');e.className='h-empty';e.textContent=S.noMatch||'—';
  destWrap.appendChild(e);}
}
document.querySelectorAll('#areaSeg button').forEach(function(b){
 b.addEventListener('click',function(){areaFilter=b.dataset.area;
  document.querySelectorAll('#areaSeg button').forEach(function(x){x.classList.toggle('on',x===b);});
  renderDestList();});});
var searchInput=document.getElementById('hotelSearch');
if(searchInput)searchInput.addEventListener('input',function(){
 searchQ=searchInput.value.trim().toLowerCase();renderDestList();});
renderDestList();
function showRoute(){
 if(!curDest)return;
 // Wait for the road graph: without it the surface leg falls back
 // to an L-shaped line that cuts through buildings.
 if(!roadGraph&&(showRoute._wait=(showRoute._wait||0)+1)<24){
  setTimeout(showRoute,250);return;}
 showRoute._wait=0;
 var r=drawRoute(curStart,curDest);
 var segs=[];for(var i=1;i<r.path.length;i++){
  var k=SEG_NAME[r.path[i-1]+'-'+r.path[i]]||SEG_NAME[r.path[i]+'-'+r.path[i-1]];
  var nm=S[k]||k;if(segs[segs.length-1]!==nm)segs.push(nm);}
 var info=document.getElementById('routeInfo');
 info.innerHTML='';info.classList.remove('expanded');
 var destNm=(CFG.destNames||{})[curDest.id]||curDest.id;
 var head=document.createElement('button');head.type='button';head.className='ri-head';
 head.setAttribute('aria-expanded','false');
 head.setAttribute('aria-label',L3('案内の詳細を開閉','開關路線詳細'));
 var big=document.createElement('span');big.className='ri-big';
 var walkFull=L3(curDest.wJa,curDest.wZh);
 var walkShort=(walkFull.match(/徒歩約?\d+分|步行約?\d+分鐘|about \d+ min walk|\d+ min walk|도보 약 \d+분|도보 \d+분|직결|步行约\d+分钟|直达|直結|直達|Direct connection/i)||[walkFull])[0];
 if(DIRECT_DEST[curDest.id])walkShort=curDest.id==='nikko'?L3('駅直結・東改札から徒歩約3分','車站直達・東剪票口步行約3分鐘'):L3('地下直結・外に出ずに着く','地下直達・不用到地面');
 var ex=curDest._exit,isJa=LANG==='ja';
 var surfMin=Math.max(1,Math.round((r.surfMeters||0)/80));
 // The exit number leads the card and stays on screen for the whole
 // ride. For hotels past the walkway it is the exit the drawn route
 // really climbs (picked from the verified exits by shortest walk).
 var exSt=ex?EXIT_ST[ex.st]:null;
 var exitText=ex
  ? L3(exSt.ja+ex.num+'番出口から地上へ','由'+exSt.zh+ex.num+'號出口上地面','Up to street level at '+exSt.en+' Exit '+ex.num)
  : L3(curDest.exJa,curDest.exZh);
 var exSpan=document.createElement('span');
 exSpan.textContent=(S['start_'+curStart]||curStart)+' → '+exitText+' → ';
 exSpan.style.cssText='color:#ff9d8f;font-size:15px;font-weight:700';
 big.appendChild(exSpan);
 big.appendChild(document.createTextNode(destNm+'　'+(ex
  ? L3('地上 約'+Math.round(r.surfMeters||0)+'m・約'+surfMin+'分','走地面約'+Math.round(r.surfMeters||0)+'m・約'+surfMin+'分鐘','then about '+Math.round(r.surfMeters||0)+' m on the street, about '+surfMin+' min')
  : walkShort+(!DIRECT_DEST[curDest.id]&&(r.surfMeters||0)>25
     ? L3('（地上 約'+Math.round(r.surfMeters)+'m）','（走地面約'+Math.round(r.surfMeters)+'m）',' (about '+Math.round(r.surfMeters)+' m on the street)'):' '))));
 // Past the walkway the snow walk can be long: the subway on the
 // hotel's own line is shown up front, not hidden in the detail.
 var alt=altLine(curDest);
 if(ex&&alt){
  var altSpan=document.createElement('span');
  altSpan.style.cssText='display:block;margin-top:3px;color:#9fd8ff;font-size:12.5px;font-weight:600';
  altSpan.textContent=L3(
   '雪の日は地下鉄'+LINE_NAME[alt].ja+'で '+curDest.exJa+'（'+curDest.wJa+'）',
   '下雪天搭地鐵'+LINE_NAME[alt].zh+'到 '+curDest.exZh+'（'+curDest.wZh+'）',
   'On snowy days, take the subway '+LINE_NAME[alt].en+' to '+trEn(curDest.exJa)+' ('+trEn(curDest.wJa)+')');
  big.appendChild(altSpan);}
 big.style.whiteSpace='normal';big.style.fontSize='14px';
 var chev=document.createElement('span');chev.className='ri-chev';chev.textContent='⌄';
 head.appendChild(big);head.appendChild(chev);
 head.addEventListener('click',function(){
  var exd=info.classList.toggle('expanded');
  head.setAttribute('aria-expanded',exd?'true':'false');});
 var detail=document.createElement('div');detail.className='ri-detail';
 var t=document.createElement('div');t.className='ri-title';
 t.textContent=(S['start_'+curStart]||curStart)+' → '+(ex
  ? exitText+' → '+L3('地上を歩く → ','走地面 → ','walk on the street → ')
  : L3(curDest.exJa,curDest.exZh)+' → ')+destNm;
 var b=document.createElement('div');b.className='ri-body';
 var underMin=Math.max(1,Math.round(r.meters/80));
 var surfM=Math.round(r.surfMeters||0);
 b.textContent=(S.under||'')+' '+segs.join(' → ')+((LANG==='en'||LANG==='ko')?' (':'（')+(S.about||'')+r.meters+((LANG==='en'||LANG==='ko')?' m · ':'m・')+
   L3('地下 約'+underMin+'分','地下約'+underMin+'分鐘','about '+underMin+' min underground')+((LANG==='en'||LANG==='ko')?')':'）')+
   (ex?L3(
     '　※地下道は'+exSt.ja+'まで。そこから先は地上を歩きます（約'+surfM+'m）。'+
       (alt?'地下鉄'+LINE_NAME[alt].ja+'で'+curDest.exJa+'へ行く方法もあります。':''),
     '　※地下道只到'+exSt.zh+'，之後走地面（約'+surfM+'m）。'+
       (alt?'也可搭'+LINE_NAME[alt].zh+'到'+curDest.exZh+'。':''),
     ' Note: the underground walkway ends at '+exSt.en+'; from there you walk on the street (about '+surfM+' m).'+
       (alt?' You can also take the subway '+LINE_NAME[alt].en+' to '+trEn(curDest.exJa)+'.':'')):'')+
   (curDest.addr?'　'+L3(curDest.addr,trZh(curDest.addr)):'')+
   (function(){var seen={},hs=[];segs.forEach(function(nm){
     Object.keys(SEG_HOURS).forEach(function(k){
      if((S[k]||k)===nm&&!seen[k]){seen[k]=1;hs.push(L3(SEG_HOURS[k].ja,SEG_HOURS[k].zh));}});});
    return hs.length?'　'+hs.join('／'):'';})();
 detail.appendChild(t);detail.appendChild(b);
 info.appendChild(head);info.appendChild(detail);
 var animateTour=qp.get('tour')!=='0';
 info.classList.add('open'); // exit guidance stays up during the tour
 if(destLabel){destLabel.el.remove();labels=labels.filter(function(l){return l!==destLabel;});}
 if(bigExitLabel){bigExitLabel.el.remove();labels=labels.filter(function(l){return l!==bigExitLabel;});bigExitLabel=null;}
 var npE=ugW(exitPointOf(curDest));
 bigExitLabel={el:null,x:npE[0],y:6,z:npE[1],fade:0};
 var elE=document.createElement('div');elE.className='lab bigexit';
 elE.textContent=exitText;
 elE.style.opacity='0';labelLayer.appendChild(elE);bigExitLabel.el=elE;labels.push(bigExitLabel);
 destLabel={el:null,x:curDest.pos[0],y:Math.max(12,Math.min(64,(curDest._h||36)*0.62)),z:curDest.pos[1]};
 var el2=document.createElement('div');el2.className='lab dest';
 el2.textContent=(CFG.destNames||{})[curDest.id]||curDest.id;
 el2.style.opacity=animateTour?'0':'1';
 labelLayer.appendChild(el2);destLabel.el=el2;labels.push(destLabel);
 if(animateTour){destLabel.hidden=true;startTour(r.dense,curDest,r.meters,r.segTags);}
 else setReveal(1);
}
// buildings are fully automatic (no manual show/ghost/hide mode)
var panelEl=document.getElementById('panel');
var panelBtn=document.getElementById('panelBtn');
var panelBtnLabel=panelBtn?panelBtn.textContent:'';
function setPanelOpen(open){
 panelEl.classList.toggle('open',!!open);
 if(panelBtn){panelBtn.setAttribute('aria-expanded',open?'true':'false');
  panelBtn.textContent=open?(L3('⌄ リストを引っ込める','⌄ 收起清單')):panelBtnLabel;}}
if(panelBtn)panelBtn.addEventListener('click',function(){
 setPanelOpen(!panelEl.classList.contains('open'));});
// close bar at the top of the list
var listWrapEl=document.getElementById('listWrap');
if(listWrapEl){var listClose=document.createElement('button');
 listClose.id='listClose';listClose.type='button';
 listClose.textContent=''; // drag handle only; the bottom button says retract (screen check #8)
 listClose.setAttribute('aria-label',L3('ホテルリストを閉じる','關閉飯店清單'));
 var sheetDrag=null,sheetDragged=false;
 listClose.addEventListener('click',function(){
  if(sheetDragged){sheetDragged=false;return;}
  setPanelOpen(false);});
 listClose.addEventListener('pointerdown',function(e){
  sheetDrag={y:e.clientY,t:Date.now(),dy:0};sheetDragged=false;
  listWrapEl.classList.add('dragging');
  try{listClose.setPointerCapture(e.pointerId);}catch(err){}});
 listClose.addEventListener('pointermove',function(e){
  if(!sheetDrag)return;
  sheetDrag.dy=Math.max(0,e.clientY-sheetDrag.y);
  if(sheetDrag.dy>6)sheetDragged=true;
  listWrapEl.style.transform='translateY('+sheetDrag.dy+'px)';
  listWrapEl.style.opacity=Math.max(0.35,1-sheetDrag.dy/320).toFixed(2);});
 function sheetDragEnd(){
  if(!sheetDrag)return;
  var dy=sheetDrag.dy,dt=Date.now()-sheetDrag.t;sheetDrag=null;
  listWrapEl.classList.remove('dragging');
  listWrapEl.style.opacity='';
  if(dy>70||(dy>28&&dt<260)){setPanelOpen(false);
   requestAnimationFrame(function(){listWrapEl.style.transform='';});}
  else listWrapEl.style.transform='';}
 listClose.addEventListener('pointerup',sheetDragEnd);
 listClose.addEventListener('pointercancel',sheetDragEnd);
 listWrapEl.insertBefore(listClose,listWrapEl.firstChild);}
// tap outside the panel closes it (a drag on the map does not)
var outsideTap=null;
document.addEventListener('pointerdown',function(e){
 outsideTap=panelEl.classList.contains('open')&&!panelEl.contains(e.target)?
  {x:e.clientX,y:e.clientY,t:Date.now()}:null;},true);
document.addEventListener('pointerup',function(e){
 if(outsideTap&&Date.now()-outsideTap.t<450&&
    Math.hypot(e.clientX-outsideTap.x,e.clientY-outsideTap.y)<10&&
    !panelEl.contains(e.target))setPanelOpen(false);
 outsideTap=null;},true);
document.addEventListener('keydown',function(e){
 if(e.key==='Escape')setPanelOpen(false);});
var cutBtn=document.getElementById('cutBtn');
if(cutBtn)cutBtn.addEventListener('click',function(){setCutMode(!cutMode);});
if(qp.get('cut')==='1')setCutMode(true,true);
if(qp.get('panel'))setPanelOpen(true);
var helpBtn=document.getElementById('helpBtn'),helpBox=document.getElementById('help');
if(helpBtn)helpBtn.addEventListener('click',function(){
 helpBox.style.display=helpBox.style.display==='block'?'none':'block';});
var resetBtn=document.getElementById('resetBtn');
if(resetBtn)resetBtn.addEventListener('click',function(){
 vel.az=vel.pol=vel.x=vel.z=0;pointers={};pinchDist=0;pinchMid=null;
 if(tour)finishTour();
 setPanelOpen(false);vel.az=vel.pol=vel.x=vel.z=0;
 focusAnim={t:0,dur:1.25,fromTarget:target.clone(),fromAz:orbit.az,
  fromPol:orbit.pol,fromDist:orbit.dist,
  endTarget:new THREE.Vector3(HOME.x,0,HOME.z),endAz:AZ0,endPol:HOME.pol,
  endDist:HOME.dist};});

// ---------- 探す / 尋找: ATM, coin lockers, toilets, elevators, drugstores ----------
// From official pages collected by Muse on 2026-12-11 (bank ATM finders,
// Sapporo subway lockers, Sapporo Chikagai, Chi-ka-ho, JR Tower, chain store
// pages). Places marked unconfirmed there are left off. One pin per area and
// kind; the list gives each place.
(function(){
 var ja=CFG.lang==='ja';
 function T(j,z){var r=L3(j,z);return (LANG==='en'&&r&&r.charAt(0)==='(')?' '+r:r;}
 var btn=document.getElementById('findBtn'),box=document.getElementById('findBox');
 if(!btn||!box||!box.querySelector)return;
 // n: node in N, or p: a point in the underground local frame (for shops above ground)
 var AREAS=[
  {id:'jr',n:'jr',ja:'JR札幌駅・アピア',zh:'JR札幌站・APIA'},
  {id:'sap',n:'sapporoSta',ja:'さっぽろ駅（地下鉄）',zh:'札幌站（地鐵）'},
  {id:'chikaho',n:'k2',ja:'チ・カ・ホ',zh:'札幌站前大道地下步行街（Chi-Ka-Ho）'},
  {id:'odori',n:'odori',ja:'大通駅',zh:'大通站'},
  {id:'odoriW',n:'odoriW',ja:'大通西5丁目',zh:'大通西5丁目'},
  {id:'aurora',n:'aurora3',ja:'オーロラタウン',zh:'極光城（Aurora Town）'},
  {id:'east',p:[800,-430],ja:'サッポロファクトリー・北6条東3丁目',zh:'札幌工廠・北6條東3丁目'},
  {id:'pole',n:'nan2',ja:'ポールタウン',zh:'北極城（Pole Town）'},
  {id:'tanuki',n:'tanuki',ja:'南1条〜狸小路',zh:'南1條〜狸小路'},
  {id:'susu',n:'susukino',ja:'すすきの',zh:'薄野'},
  {id:'south',p:[-420,850],ja:'南6条〜南11条（西7〜10丁目）',zh:'南6條〜南11條（西7〜10丁目）'}];
 var ok=T('大きなスーツケース可','可放大型行李箱'),unk=T('大きなスーツケースが入るかは未確認','大型行李箱可否未確認');
 var mp=T('多目的トイレ（車いす・オストメイト）','多功能廁所（輪椅・人工肛門設備）');
 var tf=T('免税あり','可免稅');
 var KINDS={
  atm:{label:T('ATM','ATM'),title:T('ATM（海外のカードが使える）','ATM（可用海外卡）'),pin:'ATM',rows:[
   ['jr',T('セブン銀行　',null)+T('JR札幌駅 西口改札の近く','JR札幌站 西口剪票口附近'),'5:10–24:00'],
   ['jr',T('セブン銀行　',null)+T('アピア キャッシュサービスコーナー','APIA 自動提款區'),'8:00–21:00'],
   ['jr',T('ゆうちょ銀行　アピア 地下1階 ATMコーナー','郵局銀行　APIA 地下1樓 ATM區'),T('7:00–21:00','7:00–21:00')],
   ['sap',T('イオン銀行　南北線 地下1階 JR側改札口の横','AEON銀行　南北線 地下1樓 JR側剪票口旁'),''],
   ['sap',T('セブン銀行　南北線 改札の外のコンコース','7-Eleven銀行　南北線 剪票口外大廳'),'6:00–24:00'],
   ['sap',T('北洋銀行　南北線改札と東豊線改札の間','北洋銀行　南北線與東豐線剪票口之間'),'6:00–24:00'],
   ['sap',T('ゆうちょ銀行　東豊線 地下コンコース','郵局銀行　東豐線 地下大廳'),'8:00–21:00'],
   ['sap',T('イオン銀行　東豊線 地下3階 ATMコーナー','AEON銀行　東豐線 地下3樓 ATM區'),''],
   ['odori',T('イオン銀行　東西線 地下1階 3番出入口の改札付近','AEON銀行　東西線 地下1樓 3號出入口剪票口附近'),'6:00–24:00'],
   ['odori',T('セブン銀行　東豊線 東改札口付近（地下2階）・東西線 4番出入口付近（地下1階）','7-Eleven銀行　東豐線東剪票口附近（地下2樓）・東西線4號出入口附近（地下1樓）'),'6:00–24:00'],
   ['odori',T('ゆうちょ銀行　18番出口の付近','郵局銀行　18號出口附近'),T('平日・土曜 7:00–23:00／日曜・休日 7:00–21:00','平日・週六 7:00–23:00／週日・假日 7:00–21:00')],
   ['aurora',T('三菱UFJ銀行　オーロラタウン ATMコーナー（大通西1丁目）','三菱UFJ銀行　極光城（Aurora Town）ATM區（大通西1丁目）'),'7:00–24:00'],
   ['aurora',T('ローソン銀行　ローソン札幌オーロラタウン店（大通西3丁目）','LAWSON銀行　LAWSON札幌極光城（Aurora Town）店（大通西3丁目）'),'7:00–22:00'],
   ['pole',T('セブン銀行　ポールタウン ATMコーナー','7-Eleven銀行　北極城（Pole Town）ATM區'),'5:40–24:00'],
   ['pole',T('北洋銀行　ポールタウン 総合案内所の隣','北洋銀行　北極城（Pole Town）綜合服務台旁'),'6:00–24:00'],
   ['susu',T('セブン銀行　ココノ ススキノ 地下1階 エスカレーター付近','7-Eleven銀行　COCONO SUSUKINO 地下1樓 手扶梯附近'),'5:30–24:30'],
   ['susu',T('北洋銀行　ココノ ススキノ 地下2階','北洋銀行　COCONO SUSUKINO 地下2樓'),'10:00–21:00']],
   src:[[T('セブン銀行',null),'https://www.sevenbank.co.jp/intlcard'],[T('ゆうちょ銀行','郵局銀行'),'https://www.jp-bank.japanpost.jp/kojin/access/atm/kj_acs_atm_ias.html'],[T('北洋銀行','北洋銀行'),'https://www.hokuyobank.co.jp/pdf/person_service__h__overseas_atmlist.pdf'],[T('イオン銀行','AEON銀行'),'https://www.aeonbank.co.jp/atm/card/securities-credit/oversea/']]},
  lock:{label:T('ロッカー','置物櫃'),title:T('コインロッカー','投幣置物櫃'),pin:T('ロッカー','置物櫃'),rows:[
   ['jr',T('JR札幌駅　西・東コンコースと改札内','JR札幌站　西・東大廳與剪票口內'),T('大サイズ 700・800円、','大型 700・800日圓，')+ok+T('（目安）','（參考）')],
   ['sap',T('北側連絡通路　大18口','北側連絡通道　大18個'),ok],
   ['sap',T('南北線 北改札の南側　特大10口','南北線 北剪票口南側　特大10個'),ok],
   ['sap',T('南北線 南連絡通路　大10口','南北線 南連絡通道　大10個'),ok],
   ['sap',T('南連絡通路　大8口','南連絡通道　大8個'),ok],
   ['sap',T('19番出口の付近　大4口','19號出口附近　大4個'),ok],
   ['odori',T('西側改札の付近　大14口','西側剪票口附近　大14個'),ok],
   ['odori',T('三越前　特大4口','三越前　特大4個'),ok],
   ['odori',T('みずほ銀行の横　特大4口','瑞穗銀行旁　特大4個'),ok],
   ['odori',T('駅事務室前　特大3口','站務室前　特大3個'),ok],
   ['odori',T('大通定期券発売所の横　大4口','大通定期票售票處旁　大4個'),ok],
   ['aurora',T('防災センターの横　LL3・L12','防災中心旁　LL3・L12'),T('6:00–24:00、','6:00–24:00，')+unk],
   ['aurora',T('小鳥の広場　L6・M6・S30','小鳥廣場　L6・M6・S30'),T('6:00–24:00、','6:00–24:00，')+unk],
   ['pole',T('総合案内所の横（ドン・キホーテ入口の手前）　LL5・L6','綜合服務台旁（唐吉訶德入口前）　LL5・L6'),T('6:00–24:00、','6:00–24:00，')+unk],
   ['pole',T('4プラ前　LL2・L2','4PLA前　LL2・L2'),T('6:00–24:00、','6:00–24:00，')+unk],
   ['susu',T('1番出口の付近（ポールタウン側）　特大12口','1號出口附近（北極城（Pole Town）側）　特大12個'),ok],
   ['susu',T('3番出口の付近　特大4口','3號出口附近　特大4個'),ok]],
   src:[[T('札幌市交通事業振興公社','札幌市交通事業振興公社'),'https://www.stsp.or.jp/business/subway/coinlocker/'],[T('さっぽろ地下街','札幌地下街'),'https://www.sapporo-chikagai.jp/coin-locker/'],[T('JR北海道',null),'https://www.jrhokkaido.co.jp/network/locker/locker.pdf']]},
  wc:{label:T('トイレ','廁所'),title:T('トイレ（改札の外）','廁所（剪票口外）'),pin:T('トイレ','廁所'),rows:[
   ['chikaho',T('北3条の付近　男女別と多目的トイレ2か所','北3條附近　男女廁與多功能廁所2間'),T('通れる時間 5:45–0:30','通行時間 5:45–0:30')],
   ['chikaho',T('北1条の付近　男女別と多目的トイレ2か所','北1條附近　男女廁與多功能廁所2間'),T('通れる時間 5:45–0:30','通行時間 5:45–0:30')],
   ['jr',T('アピア ウエスト　','APIA West　')+mp,''],
   ['jr',T('アピア センター 木漏れ日の広場の横　','APIA Center 林間陽光廣場旁　')+mp,''],
   ['odori',T('地下1階 改札の外に3か所（バリアフリー）','地下1樓 剪票口外3處（無障礙）'),''],
   ['aurora',T('オーロラスクエアの東側　','Aurora Square東側　')+mp,''],
   ['pole',T('ギャラリーステラの横　','Gallery Stella旁　')+mp,''],
   ['susu',T('改札の外、4番出口の方（車いす・オストメイト・ベビーベッド）','剪票口外，往4號出口方向（輪椅・人工肛門設備・嬰兒床）'),'']],
   src:[[T('チ・カ・ホ','札幌站前大道地下步行街（Chi-Ka-Ho）'),'https://www.sapporo-chikamichi.jp/about/'],[T('さっぽろ地下街','札幌地下街'),'https://sapporo-chikagai.jp/floorguide/facility'],[T('JRタワー',null),'https://www.jr-tower.jp/physically_challenged'],[T('らくらくおでかけネット','Rakuraku Odekake Net'),'https://www.ecomo-rakuraku.jp/ja/station/%E5%A4%A7%E9%80%9A']]},
  ev:{label:T('エレベーター','電梯'),title:T('エレベーター（地上と地下）','電梯（地面⇔地下）'),pin:T('エレベーター','電梯'),rows:[
   ['jr',T('アピア S-10・S-23出口（南口広場）','APIA S-10・S-23出口（南口廣場）'),''],
   ['sap',T('2番出口（JR南口・アピア側）','2號出口（JR南口・APIA側）'),''],
   ['sap',T('23番出口（北農ビル前）','23號出口（北農大樓前）'),''],
   ['chikaho',T('さっぽろ駅連絡口の前','札幌站連絡口前'),T('通れる時間 5:45–0:30','通行時間 5:45–0:30')],
   ['chikaho',T('1番出口（ミレド）','1號出口（miredo）'),'7:00–23:00'],
   ['chikaho',T('8番出口（札幌グランドホテル前）','8號出口（札幌格蘭大飯店前）'),''],
   ['chikaho',T('9番出口・12番出口','9號・12號出口'),''],
   ['odori',T('8番出口（大通公園3丁目の中）','8號出口（大通公園3丁目內）'),''],
   ['odori',T('14番・14B番出口','14號・14B號出口'),''],
   ['odori',T('18番出口','18號出口'),''],
   ['odori',T('大通公園1丁目のエレベーター','大通公園1丁目電梯'),''],
   ['susu',T('4番出口（すすきの駅で地上に出るエレベーターはここだけ）','4號出口（薄野站唯一通往地面的電梯）'),'']],
   foot:T('オーロラタウンとポールタウンには、地上に出るエレベーターがありません（さっぽろ地下街公式）。','極光城（Aurora Town）與北極城（Pole Town）沒有通往地面的電梯（札幌地下街官方）。'),
   src:[[T('チ・カ・ホ','札幌站前大道地下步行街（Chi-Ka-Ho）'),'https://www.sapporo-chikamichi.jp/about/'],[T('さっぽろ地下街','札幌地下街'),'https://www.sapporo-chikagai.jp/qa'],[T('札幌市交通局','札幌市交通局'),'https://www.city.sapporo.jp/st/faq/barrierfree.html']]},
  drug:{label:T('ドラッグストア','藥妝店'),title:T('ドラッグストア','藥妝店'),pin:T('ドラッグストア','藥妝店'),rows:[
   ['jr',T('サツドラ 札幌ステラプレイス店',null)+T('（イースト地下1階）','（East 地下1樓）'),T('8:00–20:00（土日10:00–）・','8:00–20:00（週六日10:00–）・')+tf],
   ['jr',T('KoKuMiN 札幌アピア店',null),T('7:30–22:00（土日祝8:00–）','7:30–22:00（週六日假日8:00–）')],
   ['jr',T('CityDrug シティドラッグ アピア店',null),T('7:45–22:00（日祝8:00–）','7:45–22:00（週日假日8:00–）')],
   ['aurora',T('KoKuMiN 札幌オーロラ店',null),T('9:00–20:00','9:00–20:00')],
   ['aurora',T('KoKuMiN 札幌地下店',null),T('8:00–21:00（日祝9:00–）','8:00–21:00（週日假日9:00–）')],
   ['tanuki',T('薬マツモトキヨシ 札幌南1条店',null)+T('（南1条西3丁目）','（南1條西3丁目）'),'10:00–21:00'],
   ['tanuki',T('薬マツモトキヨシ 札幌狸小路店',null)+T('（南2条西3丁目）','（南2條西3丁目）'),'10:00–22:00'],
   ['tanuki',T('薬マツモトキヨシ 札幌狸小路Part2店',null)+T('（南3条西3丁目）','（南3條西3丁目）'),'10:00–23:00'],
   ['tanuki',T('サツドラ moyuk SAPPORO',null)+T('（南2条西3丁目）','（南2條西3丁目）'),T('10:00–22:00・',null)+tf],
   ['tanuki',T('コクミンドラッグ 狸小路店',null)+T('（南3条西3丁目）','（南3條西3丁目）'),'10:00–23:00'],
   ['tanuki',T('サツドラ 狸小路大王ビル店',null)+T('（南2条西5丁目）','（南2條西5丁目）'),T('10:00–23:00・',null)+tf],
   ['tanuki',T('サツドラ 狸小路5丁目店',null)+T('（南3条西5丁目）','（南3條西5丁目）'),T('12:00–23:00・',null)+tf],
   ['tanuki',T('ツルハドラッグ 狸小路5丁目店',null)+T('（南2条西5丁目）','（南2條西5丁目）'),'10:00–23:00'],
   ['tanuki',T('コクミンドラッグ 狸小路5丁目店',null)+T('（南2条西5丁目）','（南2條西5丁目）'),'10:00–23:00'],
   ['susu',T('サツドラ すすきの店',null)+T('（南4条西3丁目）','（南4條西3丁目）'),T('13:00–0:00・',null)+tf],
   ['susu',T('薬マツモトキヨシ 札幌すすきの店',null)+T('（南4条西3丁目）','（南4條西3丁目）'),'10:00–22:00'],
   ['south',T('ツルハドラッグ 南6条店',null)+T('（南6条西9丁目）','（南6條西9丁目）'),T('24時間','24小時')],
   ['south',T('ツルハドラッグ 南8条店',null)+T('（南8条西7丁目）','（南8條西7丁目）'),T('24時間','24小時')],
   ['south',T('サツドラ 南11条店',null)+T('（南11条西10丁目）','（南11條西10丁目）'),T('9:00–0:00・',null)+tf],
   ['east',T('サツドラ ファクトリー店',null)+T('（サッポロファクトリー フロンティア館2階）','（札幌工廠 Frontier館2樓）'),T('10:00–20:00・',null)+tf],
   ['east',T('ツルハドラッグ 北6条店',null)+T('（北6条東3丁目）','（北6條東3丁目）'),'8:00–23:00']],
   foot:T('「免税あり」はサツドラ公式に書いてある店です。ほかのチェーンの免税は、お店で確認してください。','「可免稅」為SATUDORA官網有標示的店。其他連鎖店是否可免稅請在店內確認。'),
   src:[[T('サツドラ',null),'https://shop.satudora.co.jp/all/'],[T('ツルハ','鶴羽'),'https://shop.tsuruha-g.com/hokkaido/sapporoshi'],[T('マツキヨ','松本清'),'https://www.matsukiyococokara-online.com/map?kid=15106911'],[T('コクミン','KOKUMIN'),'https://www.kokumin.co.jp/service/line']]}};
 var ORDER=['atm','lock','wc','ev','drug'],cur=null,pins=[];
 function areaOf(id){for(var i=0;i<AREAS.length;i++)if(AREAS[i].id===id)return AREAS[i];}
 function posOf(a){return ugW(a.p||N[a.n]);}
 function flyTo(a){var p=posOf(a);
  if(tour)finishTour();setPanelOpen(false);vel.az=vel.pol=vel.x=vel.z=0;
  focusAnim={t:0,dur:1.1,fromTarget:target.clone(),fromAz:orbit.az,fromPol:orbit.pol,fromDist:orbit.dist,
   endTarget:new THREE.Vector3(p[0],0,p[1]),endAz:orbit.az,endPol:0.95,endDist:innerWidth<600?440:400};}
 var seg=box.querySelector('.seg');
 if(!seg||!box.querySelector('.flist')||!box.querySelector('.fsrc'))return;
 seg.innerHTML=ORDER.map(function(k){return '<button data-kind="'+k+'">'+KINDS[k].label+'</button>';}).join('');
 function show(kind){cur=kind;pins.forEach(function(l){l.hidden=true;});pins=[];
  Array.prototype.forEach.call(seg.querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.kind===kind);});
  var K=KINDS[kind],html='<div class="ftitle">'+K.title+'</div>';
  AREAS.forEach(function(a){var rows=K.rows.filter(function(r){return r[0]===a.id;});if(!rows.length)return;
   var p=posOf(a);
   var el=addLabel(p[0],14,p[1],K.pin+' ×'+rows.length,'find');pins.push(labels[labels.length-1]);
   el.style.pointerEvents='auto';el.style.cursor='pointer';
   el.addEventListener('click',function(){flyTo(a);});
   html+='<div class="fa"><button data-area="'+a.id+'">'+(L3(a.ja,a.zh))+' ›</button>';
   rows.forEach(function(r){html+='<div class="fi">'+r[1]+(r[2]?'<span>'+r[2]+'</span>':'')+'</div>';});
   html+='</div>';});
  if(K.foot)html+='<div class="ffoot">'+K.foot+'</div>';
  box.querySelector('.flist').innerHTML=html;
  box.querySelector('.fsrc').innerHTML=T('出典（公式）：','資料來源（官方）：')+K.src.map(function(s){
   return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+s[0]+'</a>';}).join('・');
  Array.prototype.forEach.call(box.querySelectorAll('.fa button'),function(b){
   b.addEventListener('click',function(){flyTo(areaOf(b.dataset.area));});});}
 Array.prototype.forEach.call(seg.querySelectorAll('button'),function(b){
  b.addEventListener('click',function(){show(b.dataset.kind);});});
 function setOpen(o){box.style.display=o?'block':'none';btn.classList.toggle('on',o);
  if(o){if(helpBox)helpBox.style.display='none';if(!cur)show('atm');}}
 btn.addEventListener('click',function(){setOpen(box.style.display!=='block');});
 var cl=box.querySelector('.fclose');if(cl)cl.addEventListener('click',function(){setOpen(false);});
 if(qp.get('find')){setOpen(true);if(KINDS[qp.get('find')])show(qp.get('find'));}
})();

// query presets for screenshots / deep links: ?from=odori&to=richmond
if(qp.get('from')&&STARTS[qp.get('from')]){curStart=qp.get('from');
 startBtns.forEach(function(x){x.classList.toggle('on',x.dataset.start===curStart);});
 placeStartMarker();}
if(qp.get('focus')&&STARTS[qp.get('focus')]){curStart=qp.get('focus');
 startBtns.forEach(function(x){x.classList.toggle('on',x.dataset.start===curStart);});
 focusStation(qp.get('focusT')==='1');}
if(qp.get('to')){var d0=DESTS.filter(function(d){return d.id===qp.get('to');})[0];
 if(d0){curDest=d0;
  renderDestList();showRoute();}}
// headless checks: draw another route without reloading the page
window.__UG_GO=function(s,id){var d1=DESTS.filter(function(d){return d.id===id;})[0];
 if(!d1||!STARTS[s])return false;curStart=s;curDest=d1;showRoute();
 fadingRoutes.forEach(function(f){scene.remove(f.group);});fadingRoutes.length=0;return true;};

// ---------- animate ----------
var clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 var dtRaw=clock.getDelta(),dt=Math.min(dtRaw,0.05),t=clock.elapsedTime;
 var clockMin=new Date().getMinutes();
 if(clockMin!==lastClockMin){lastClockMin=clockMin;
  LIVE_CLOCKS.forEach(function(c){c.draw();c.tex.needsUpdate=true;});}
 if(Object.keys(pointers).length===0&&!tour&&!focusAnim){
  orbit.az+=vel.az*dt;orbit.pol+=vel.pol*dt;
  if(vel.x||vel.z){target.x+=vel.x*dt;target.z+=vel.z*dt;
   var damp=Math.pow(0.001,dt);vel.x*=damp;vel.z*=damp;
   if(Math.abs(vel.x)<2&&Math.abs(vel.z)<2)vel.x=vel.z=0;}
  var damp=Math.exp(-dt*11);vel.az*=damp;vel.pol*=damp;
  if(Math.abs(vel.az)<0.001)vel.az=0;if(Math.abs(vel.pol)<0.001)vel.pol=0;
  clampOrbit();}
 if(focusAnim&&!tour){
  focusAnim.t+=dtRaw;var ff2=smooth01(focusAnim.t/focusAnim.dur);
  target.copy(focusAnim.fromTarget.clone().lerp(focusAnim.endTarget,ff2));
  orbit.az=angleLerp(focusAnim.fromAz,focusAnim.endAz,ff2);
  orbit.pol=focusAnim.fromPol+(focusAnim.endPol-focusAnim.fromPol)*ff2;
  orbit.dist=targetDist=focusAnim.fromDist+(focusAnim.endDist-focusAnim.fromDist)*ff2;
  vel.az=vel.pol=0;
  if(ff2>=1)focusAnim=null;}
 var pulseS=1+Math.sin(t*3.2)*0.10;
 startMarker.visible=!(tour&&(tour.phase==='approach'||tour.phase==='follow'||tour.phase==='exit'));
 startRing.scale.set(pulseS,1,pulseS);
 startRing.material.opacity=0.65+Math.sin(t*3.2)*0.25;
 updateTourHud();
 var camOverride=null;
 tourFadeOp=0;
 if(tour){
  var APPROACH=0,FOLLOW_END=tour&&tour.ph?tour.ph[0]:0.48,
   EXIT_END=tour&&tour.ph?tour.ph[1]:0.66,SURF_END=tour&&tour.ph?tour.ph[2]:0.77,
   ARRIVE_END=tour&&tour.ph?tour.ph[3]:0.86;
  // Turn arrow + rotation easing: fade the big arrow in from 16 m
  // before the corner/escalator/stairs, hold it through the turn,
  // fade it out by 12 m past. Near a turn the view rotation also
  // eases slower (smoothAz rate below).
  function turnNear(arc){
   if(!tour||!tour.turns)return null;
   var best=null;
   for(var ti=0;ti<tour.turns.length;ti++){var tn=tour.turns[ti],d=arc-tn.arc;
    if(d>-16&&d<12){var op=d<-6?(d+16)/10:(d>4?1-(d-4)/8:1);
     if(!best||op>best.op)best={dir:tn.dir,op:op,d:d};}}
   return best;}
  function updateTurnArrow(arc){
   var tn=turnNear(arc);
   if(tn)showTurnArrow(tn.dir,tn.op);else showTurnArrow(null,0);
   return tn;}
  var endAz=null;
  // The camera target is the arrow head itself (nudged a little ahead),
  // so the dart stays near screen centre through every phase. Direction
  // comes from the real path, not the smoothed copy, so corners cannot
  // swing the arrow out of frame.
  function followState(arc){
   var head=tourPoint(arc);
   var ahead=tourPoint(Math.min(tour.total,arc+45));
   var behind=tourPoint(Math.max(0,arc-45));
   var dx=ahead.pos.x-behind.pos.x,dz=ahead.pos.z-behind.pos.z;
   var ln=Math.hypot(dx,dz)||1;
   var az=(Math.abs(dx)+Math.abs(dz)<0.001)?tour.fromAz:Math.atan2(-dx,-dz);
   var tg=head.pos.clone();tg.x+=dx/ln*10;tg.z+=dz/ln*10;
   return{target:tg,az:az,head:head};}
  function applyCam(tg,az,pol,dist){
   target.copy(tg);orbit.az=az;orbit.pol=pol;orbit.dist=targetDist=dist;
   vel.az=vel.pol=0;}
  function smoothAz(desired,rate){
   if(tour.camAz===undefined||tour.freeze)tour.camAz=desired;
   else tour.camAz=angleLerp(tour.camAz,desired,Math.min(1,dt*rate));
   return tour.camAz;}
  function placeArrow(arc){
   var head=tourPoint(arc);
   tour.arc=arc;
   tour.reveal=tour.underLen?Math.min(1,arc/tour.underLen):1;
   var surfF=tour.total>tour.exitArc?
    Math.max(0,Math.min(1,(arc-tour.exitArc)/(tour.total-tour.exitArc))):1;
   var exitF=tour.exitArc>tour.underLen?
    Math.max(0,Math.min(1,(arc-tour.underLen)/(tour.exitArc-tour.underLen))):0;
   setReveal(tour.reveal,surfF);
   if(exitRing){var rp=exitF>0&&exitF<1?exitF:(arc>=tour.exitArc?1:0);
    // gone once the walk is on its way to the hotel: it stayed up through
    // the arrival as a big red ellipse in front of the hotel (v221)
    exitRing.material.opacity=rp>0&&tour.phase!=='arrival'&&tour.phase!=='overview'?0.35*(1-rp*0.4)*(1-smooth01(surfF/0.45)):0;
    var rs=1+rp*0.45;exitRing.scale.set(rs,1,rs);}
   if(pulse){pulse.position.copy(head.pos);pulse.position.y=head.pos.y+0.12;
    pulse.rotation.order='YXZ';
    pulse.rotation.x=-Math.asin(Math.max(-1,Math.min(1,head.dir.y)))*0.85;
    pointArrow(head.dir);
    if(Math.hypot(head.dir.x,head.dir.z)<0.30){
     var hb=tourPoint(Math.max(0,arc-70)),ha=tourPoint(Math.min(tour.total,arc+70));
     pointArrow({x:ha.pos.x-hb.pos.x,z:ha.pos.z-hb.pos.z});}}
   return head;}
  // Direct camera for the exit / surface / arrival / overview legs:
  // the camera walks the route itself behind the arrow at eye level,
  // so it cannot swing through a ceiling, wall or building the way
  // an orbit camera pulled back from the arrow head did.
  function behindArrowCam(arc,backDist,lookUp){
   if(UGR&&UGR.eyeCam){var uec=UGR.eyeCam(tour,arc,backDist||16,lookUp,tourPoint);if(uec)return uec;}
   var bd=backDist||16;
   if(UG_CAMFIX&&arc>bd){ // shorter at bends so the view to the arrow stays in the corridor
    var sb=ugSafeBack(arc);
    if(tour._bsA===undefined||sb<tour._bsA)tour._bsA=sb;
    else tour._bsA=Math.min(sb,tour._bsA+0.6*Math.max(0,arc-(tour._bsArc||arc)));
    tour._bsArc=arc;bd=Math.min(bd,Math.max(2,tour._bsA));}
   var back=camPoint(Math.max(0,arc-bd));
   var pos=back.pos.clone();pos.y=back.pos.y+1.4; // eye level
   var head=tourPoint(arc);
   var ahead=tourPoint(Math.min(tour.total,arc+9));
   var look=head.pos.clone();
   look.x+=(ahead.pos.x-head.pos.x)*0.6;
   look.z+=(ahead.pos.z-head.pos.z)*0.6;
   // going down (the JR escalator): look down it, not level at the wall
   // across the well (critique 2026-12-17)
   look.y=Math.min(head.pos.y,0.4*head.pos.y+0.6*ahead.pos.y)+(lookUp===undefined?1.1:lookUp);
   return{pos:pos,look:look};}
  // Above ground the camera leaves walking eye level and watches
  // from斜め上 (obliquely above, behind the arrow along the road):
  // the eye-level surface walk read as buggy. Underground stays
  // at walking eye level.
  function obliqueCam(arc,backDist,height){
   var back=tourPoint(Math.max(0,arc-(backDist||60)));
   var head=tourPoint(arc);
   var pos=back.pos.clone();
   pos.y=Math.max(0,head.pos.y)+(height||38);
   var look=head.pos.clone();look.y=Math.max(0,head.pos.y)+2;
   return{pos:pos,look:look};}
  // Above-ground follow camera: rise until the sight line to the arrow
  // clears the roofs in between, eased so it never pops. At a fixed
  // 30 m the last street before a hotel often put a neighbour's dark
  // wall across the whole screen at night (v221 sweep 2026-12-21).
  function liftObl(c){
   var L=Math.hypot(c.look.x-c.pos.x,c.look.z-c.pos.z),need=c.pos.y;
   for(var d=2;d<L*0.85;d+=2){var f=d/L,H=buildingH1(c.pos.x+(c.look.x-c.pos.x)*f,c.pos.z+(c.look.z-c.pos.z)*f);
    if(H>0){var y=(H+3-c.look.y*f)/(1-f);if(y>need)need=y;}}
   for(var ra=0;ra<8;ra++){var rr=buildingH(c.pos.x+Math.cos(ra*0.785)*10,c.pos.z+Math.sin(ra*0.785)*10)+4;if(rr>need)need=rr;} // not between two walls
   need=Math.min(need,c.pos.y+45);
   tour._oY=tour._oY===undefined?need:tour._oY+(need-tour._oY)*Math.min(1,dt*(need>tour._oY?4:1.5));
   c.pos.y=Math.max(c.pos.y,tour._oY);return c;}
  // A tall spot landmark (the 144 m TV Tower) is not a hotel facade:
  // the 40 m default put the camera at the foot of the lattice with
  // the tower filling the screen (2026-12-18, Claude item 2). Frame
  // the whole tower from across Odori Park instead: about 1.8x its
  // height back on the street/park side, halfway up, looking at
  // 0.40x its height so base, park and top all stay in frame.
  function tallSpotH(){return tour.dest.area==='spot'&&(tour.dest._h||0)>90?tour.dest._h:0;}
  function destLook(){
   var hh=tour.dest._h||40,th=tallSpotH();
   return new THREE.Vector3(tour.dest.pos[0],
    th?th*0.40:Math.min(30,hh*0.45),tour.dest.pos[1]);}
  function arrivalCamPos(){
   // Oblique view from in front of the entrance, on the street side:
   // grounded facade reads whole, camera never inside a neighbour.
   var hh=tour.dest._h||40,th=tallSpotH();
   if(th)return new THREE.Vector3(
    tour.entrance[0]+tour.away[0]*th*1.8,th*0.55,
    tour.entrance[1]+tour.away[1]*th*1.8);
   var ad=Math.max(88,Math.min(155,72+hh*0.75));
   if(tour.arrCam)return tour.arrCam.clone();
   // Pick the side that sees the hotel: straight out from the entrance
   // first, then turned left/right and higher, keeping the one whose
   // sight line to the hotel crosses the fewest other roofs. Straight
   // out alone put a neighbour's dark roof or wall in front of the
   // hotel at night (dormy, richmond: v221 sweep 2026-12-21).
   var lk=destLook(),a0=Math.atan2(tour.away[0],tour.away[1]),best=null,
    hr=Math.max(24,Math.hypot(tour.entrance[0]-tour.dest.pos[0],tour.entrance[1]-tour.dest.pos[1])+10);
   [0,20,-20,40,-40,60,-60,90,-90,120,-120].forEach(function(off){
    [0,22].forEach(function(up){
     var a=a0+off*Math.PI/180,cx=tour.entrance[0]+Math.sin(a)*ad,cz=tour.entrance[1]+Math.cos(a)*ad,cy=hh*1.05+20+up;
     if(buildingH(cx,cz)>cy-6)return;
     var L=Math.hypot(lk.x-cx,lk.z-cz),blk=0;
     [lk.y,Math.min(hh*0.8,lk.y+14)].forEach(function(ly){
      for(var d=4;d<L;d+=2){var f=d/L,px=cx+(lk.x-cx)*f,pz=cz+(lk.z-cz)*f;
       if(Math.hypot(px-tour.dest.pos[0],pz-tour.dest.pos[1])<hr)break; // the hotel's own walls
       if(buildingH1(px,pz)>cy+(ly-cy)*f)blk++;}});
     var sc=Math.max(0,blk-14)+Math.abs(off)/10+up/15; // a sign or the hotel's own wing may graze the line
     if(!best||sc<best.sc)best={sc:sc,v:new THREE.Vector3(cx,cy,cz)};});});
   tour.arrCam=best?best.v:new THREE.Vector3(
    tour.entrance[0]+tour.away[0]*ad,hh*1.05+20,
    tour.entrance[1]+tour.away[1]*ad);
   return tour.arrCam.clone();}
  // Surface/arrival start for a tall spot: pull the oblique camera
  // toward the arrival framing as the arrow reaches the foot, so the
  // tower is never entered and its lower part and the park stay in
  // view; arrival then continues the same move to the full framing.
  function tallFrame(obl,f){
   if(!tallSpotH()||f<=0)return obl;
   return{pos:obl.pos.clone().lerp(arrivalCamPos(),f),
    look:obl.look.clone().lerp(destLook(),f)};}
  // Last 80 m before the hotel: the follow camera backs off and rises
  // (52 m back, 30 m up -> 80 m back, 44 m up) so the hotel's entrance
  // canopy and lower walls don't fill the screen just before arrival
  // (InterContinental at night, v222). Arrival starts from the same
  // values, so the move stays continuous.
  function nearN(arc){var hp=tourPoint(arc).pos;
   return tallSpotH()?0:smooth01(1-Math.hypot(hp.x-tour.entrance[0],hp.z-tour.entrance[1])/80);}
  function overviewCamPos(){
   var sp2=Math.sin(tour.overviewPol);
   return new THREE.Vector3(
    tour.overviewTarget.x+tour.overviewDist*sp2*Math.sin(tour.overviewAz),
    tour.overviewTarget.y+tour.overviewDist*Math.cos(tour.overviewPol),
    tour.overviewTarget.z+tour.overviewDist*sp2*Math.cos(tour.overviewAz));}
  function riseFirstLerp(a,b,f){
   // climb above the roofs first, then travel: never through a building
   var fxz=smooth01((f-0.25)/0.75),fy=smooth01(f/0.85);
   return new THREE.Vector3(a.x+(b.x-a.x)*fxz,
    a.y+(b.y-a.y)*fy,a.z+(b.z-a.z)*fxz);}
  if(tour.skip){
   if(!tour.freeze)tour.skip.t+=dt;
   var sfRaw=Math.min(1,tour.skip.t/tour.skip.dur);
   var sf=smooth01(sfRaw/0.55);tour.fov=46;
   tour.phase=sfRaw<0.55?'surface':'overview';
   var skipArc=tour.skip.fromArc+(tour.total-tour.skip.fromArc)*sf;
   placeArrow(skipArc);
   corridorTarget=skipArc<tour.underLen?1:0;
   var walkCam=skipArc<tour.exitArc?behindArrowCam(skipArc):tallFrame(obliqueCam(skipArc,60,38),0.9*sf);
   // blend in from wherever the camera actually was: no jump
   var blendIn=smooth01(sfRaw/0.18);
   walkCam.pos=tour.skip.fromCam.clone().lerp(walkCam.pos,blendIn);
   walkCam.look=tour.skip.fromTarget.clone().lerp(walkCam.look,blendIn);
   var sf2=smooth01((sfRaw-0.55)/0.45);
   if(sf2>0){
    var endWalk={pos:arrivalCamPos(),look:destLook()};
    camOverride={pos:riseFirstLerp(endWalk.pos,overviewCamPos(),sf2),
     look:endWalk.look.clone().lerp(tour.overviewTarget,tallSpotH()?smooth01((sf2-0.30)/0.70):sf2)};}
   else camOverride=walkCam;
   if(bigExitLabel){bigExitLabel.fade=0.9*Math.max(sf,sf2);
    if(sf2>0){bigExitLabel.el.style.fontSize='12px';
     bigExitLabel.el.style.padding='4px 10px';}}
   if(destLabel&&sf2>0.2){destLabel.hidden=false;
    destLabel.el.style.fontSize='13px';destLabel.el.style.padding='4px 10px';
    destLabel.el.style.opacity=String(smooth01((sf2-0.2)/0.5));}
   if(sfRaw>=1)finishTour();
  }else{
   // Opening: no glide down from the sky. The view fades to black,
   // the camera is placed at the ticket gate while the screen is dark
   // (the passage geometry is drawn for the first time here, out of
   // sight), fades back in standing at the gate, holds a moment, then
   // the walk starts. ?tourT= freezes skip the opening.
   // With a gate scene: the camera stands on the platform side a few
   // steps before the gate line, walks up at a walking pace, the IC pad
   // lights, the flap doors open, it steps through, and the usual walk
   // takes over just past the gate (the arrow is waiting ahead).
   var G=tour.gate,WALK0=0.6,WALKD=4.2,S0=-7.5,S1=2.0;
   var INTRO_OUT=0.30,INTRO_BLACK=0.45,INTRO_IN=1.05,INTRO_END=G?WALK0+WALKD:2.0;
   if(tour.introT===undefined)tour.introT=tour.freeze?INTRO_END:0;
   if(tour.introT<INTRO_END){tour.phase='approach';
    tour.introT+=Math.min(dt,1/30); // a slow first frame cannot skip the fade
    var it=tour.introT;
    placeArrow(tour.arc0||0);
    if(it<INTRO_OUT){
     tourFadeOp=smooth01(it/INTRO_OUT);
     tour.approachF=0;
     applyCam(tour.fromTarget,tour.fromAz,tour.fromPol,tour.fromDist);
    }else{
     if(!tour.atGate){tour.atGate=true;tour.camAz=undefined;
      corridorTarget=corridorFade=1;camera.fov=58;camera.updateProjectionMatrix();
      if(G&&!gateScene){gateScene=buildGateScene({x:G.lx,z:G.lz,y:G.y,az:G.az,style:G.style,
       name:G.name,nameEn:G.nameEn,badges:G.badges,exitA:G.exitA,exitB:G.exitB,side:G.side});
       // trial: a doorway where the walk and the camera really leave the room
       ugGateDoorway(gateScene.group,[tour.path,tour.camPath]);
       routeGroup.add(gateScene.group);}}
     tourFadeOp=it<INTRO_BLACK?1:1-smooth01((it-INTRO_BLACK)/(INTRO_IN-INTRO_BLACK));
     corridorTarget=1;tour.fov=58;tour.approachF=1;
     if(G){
      var u=Math.max(0,Math.min(1,(it-WALK0)/WALKD));
      var ue=(u<0.2?u*u/0.4:u-0.1)/0.9; // ease in from standing, then steady
      var sP=S0+(S1-S0)*ue;tour.gateS=sP;
      var bob=Math.sin(sP*4.3)*0.025;
      var gPos=new THREE.Vector3(G.lx+G.dx*sP,G.y+1.65+bob,G.lz+G.dz*sP);
      // eyes drop to the IC pad and the doors as the gate comes close,
      // with a small turn toward the pad on the right, then look up
      var bell=Math.exp(-Math.pow((sP+1.8)/1.3,2));
      var pitch=-(0.03+0.07*bell),yaw=0.04*bell;
      // trial: past the gate line the eyes come up to the signs overhead
      if(UGR)pitch+=0.10*smooth01((sP-0.4)/1.4);
      var fx=G.dx*Math.cos(yaw)-(-G.dz)*Math.sin(yaw)*-1,fz=G.dz*Math.cos(yaw)-G.dx*Math.sin(yaw);
      var gLook=new THREE.Vector3(gPos.x+fx*8,gPos.y+8*Math.tan(pitch),gPos.z+fz*8);
      camOverride={pos:gPos,look:gLook};tour.beatPos=gPos;tour.beatLook=gLook;
      if(pulse)pulse.visible=false;
     }else{
     // look straight out along the gate lane; the walk then turns the
     // view toward the route at its usual easing
     var st0=followState(0),l0=tour.path[0],l1=tour.path[1];
     var laneAz=Math.atan2(-(l1.x-l0.x),-(l1.z-l0.z));
     st0.target.copy(l0);st0.target.x+=Math.sin(laneAz)*-10;st0.target.z+=Math.cos(laneAz)*-10;
     st0.target.y=l0.y-0.3+1.6;
     applyCam(st0.target,smoothAz(laneAz,2.0),1.565,26);}}
   }else{
   // after the gate walk-through the walk picks up speed gradually
   if(!tour.freeze){var tsc=1;if(tour.beatPos){tour.followT=(tour.followT||0)+dt;tsc=0.55+0.45*smooth01(tour.followT/1.2);}
    tour.t+=dt*tsc;}
   var tf=Math.min(1,tour.t/tour.dur);
   if(tf<FOLLOW_END){tour.phase='follow';
    var ff=(tf-APPROACH)/(FOLLOW_END-APPROACH);
    // time-warp lookup: slow in front of gates, steady between them
    var arcFrac=ff;
    if(tour.warp){var lo=0,hi=tour.warp.length-1;
     while(lo<hi){var mid=(lo+hi)>>1;
      if(tour.warp[mid]<ff)lo=mid+1;else hi=mid;}
     var w1=tour.warp[lo],w0=lo>0?tour.warp[lo-1]:0;
     arcFrac=(lo-1+(w1>w0?(ff-w0)/(w1-w0):0))/(tour.warp.length-1);
     arcFrac=Math.max(0,Math.min(1,arcFrac));}
    if(tour.beatPos&&tour.handT===undefined){tour.handT=0;tour.camAz=undefined;if(pulse)pulse.visible=true;}
    var arc=(tour.arc0||0)+arcFrac*(tour.underLen-(tour.arc0||0)),st=followState(arc);
    if(bigExitLabel)bigExitLabel.fade=
     0.95*smooth01((160-(tour.underLen-arc))/160);
    placeArrow(arc);var tnF=updateTurnArrow(arc);
    corridorTarget=1;
    tour.fov=58;
    // walking eye level inside the passage: eyes about 1.6 m above
    // the floor, signs overhead, arrow at foot level ahead
    st.target.y=tourPoint(arc).pos.y-0.3+1.6+Math.sin(t*7)*0.04;
    // No sideways shift toward the gates: the camera stays on the
    // passage centre line and the gates pass by on the side, at a
    // distance where the sign and machines read without wall-filling.
    applyCam(st.target,smoothAz(st.az,tnF?2.0-0.55*Math.min(1,tnF.op):2.0),1.565,
     26+3*Math.sin(Math.PI*ff));
    // eye camera on the route itself, 8 m behind the arrow (18 m until
    // 2026-12-17: closer reads as walking it yourself), on long
    // underground walks: the orbit camera pulled sideways through
    // walls, ceilings and hanging signs at bends (screen check
    // #9-11/#13/#15-20). Short walks (Susukino exit 5) and the JR
    // ground-floor start keep the orbit camera: 18 m behind would
    // clamp to the gate lane and fill the screen with the route band.
    if(tour.underLen>120&&arc>30)camOverride=behindArrowCam(arc,8);
    // JR ground-floor start (south hall): eye camera on the centre line,
    // the 26 m orbit camera clipped pillars and the glass wall
    if(tour.gate&&tour.gate.style==='jr'&&!tour.esc&&arc<tour.exitArc)
     camOverride=behindArrowCam(arc,7,1.5);
    // JR start through the escalator and out of its foot: ONE camera
    // for the whole stretch, with back distance, look height and fov
    // all smooth functions of arc. The old code switched cameras at
    // esc[0]-8 (7 m behind -> 16 m behind, look 1.5 -> 2.7, fov
    // 58 -> 64): measured an 8.1 m one-frame jump at the mouth,
    // the judder the owner reported 2026-12-12. After the foot the
    // camera also stayed 8 m back, still descending the shaft while
    // the gaze was already in the passage, reading as passing
    // through the foot wall/doors; it now closes to 6 m through
    // the foot turn and only opens back to 8 m in the passage.
    if(tour.esc&&arc<tour.esc[1]+24){
     var e0=tour.esc[0],e1=tour.esc[1];
     var ride=smooth01((arc-e0)/10);          // mouth -> riding down
     var out=smooth01((arc-(e1-2))/14);       // foot -> passage
     var out2=smooth01((arc-(e1+10))/14);     // passage -> usual 8 m
     var back=(2.5+4.5*(tour.handT||0))*(1-ride)+7.5*ride;
     back=back*(1-out)+6*out;
     back=back*(1-out2)+8*out2;
     var lookUp=(1.5*(1-ride)-0.7*ride)*(1-out)+1.3*out; // -8 m: less downward than at -16, foot signs in frame
     lookUp=lookUp*(1-out2)+1.1*out2;
     var jrCam=behindArrowCam(arc,back,lookUp);
     // Stand in the escalator lane, not beside it (item 3, 3a): the
     // approach path runs diagonally in from the concourse and the
     // safe-back trail collapses at that bend, so the camera ended
     // up over the stairs lane, ~0.5 m from its handrail, looking
     // diagonally across all four black belts. Blend the camera
     // onto the lane centre line (mouth -> foot axis) from 14 m
     // before the mouth (full by 6 m before it; starting later
     // left the belt crossing the frame at 7 m out), trailing
     // 3.5 m behind the arrow at first so the blend path stays
     // south of the concourse column, opening to 5.5 m at the
     // mouth and 6.5 m while riding, until 8 m past the foot,
     // then release it back to the usual trail by e1+24 where
     // this block ends. The handrails then frame the edges and
     // the escalator, the sign over the mouth and the B1 shops
     // beyond stay in view.
     var align=smooth01((arc-(e0-14))/8)*(1-smooth01((arc-(e1+8))/16));
     if(align>0){
      var escA=tourPoint(e0).pos,escB=tourPoint(e1).pos;
      var ax=escB.x-escA.x,az=escB.z-escA.z,escH=Math.hypot(ax,az)||1;
      ax/=escH;az/=escH;
      var headP=tourPoint(arc).pos;
      var camAlong=(headP.x-escA.x)*ax+(headP.z-escA.z)*az
       -(3.5+2.0*smooth01((arc-(e0-10))/8)+1.0*ride*(1-out));
      var laneY=camAlong<=0?escA.y:camAlong>=escH?escB.y
       :escA.y+(escB.y-escA.y)*camAlong/escH;
      jrCam.pos.lerp(new THREE.Vector3(
       escA.x+ax*camAlong,laneY+1.4,escA.z+az*camAlong),align);
      // stepping off at the foot: rise a little over the belts so
      // they drop to the bottom edge and the B1 passage and shops
      // ahead carry the frame (item 3, 3b; looking up instead put
      // the shaft ceiling's black wedge across the top)
      jrCam.pos.y+=0.4*smooth01((arc-(e1-2))/8)*align;}
     // out of the West Gates, look left into the south concourse
     // before turning, so the left turn reads as one move (owner
     // 2026-12-11); the glance blends out well before the mouth
     var glance=1-smooth01((arc-(e0-16))/10);
     if(glance>0){
      var aheadP=tourPoint(Math.min(tour.total,arc+16)).pos;
      var nearP=tourPoint(Math.min(tour.total,arc+9)).pos;
      var turnF=0.6*smooth01((arc-10)/14)*(1-smooth01((arc-(e0-14))/8));
      var gx=nearP.x+(aheadP.x-nearP.x)*turnF;
      var gz=nearP.z+(aheadP.z-nearP.z)*turnF;
      jrCam.look.x+=(gx-jrCam.look.x)*glance;
      jrCam.look.z+=(gz-jrCam.look.z)*glance;
      jrCam.look.y+=((nearP.y+1.5)-jrCam.look.y)*glance;}
     jrCam.pos.y+=0.55*ride*(1-out);
     tour.fov=58+9*ride*(1-out);
     camOverride=jrCam;}
   }else if(tf<EXIT_END){tour.phase='exit';
    // Close up on the exit: the arrow rises from underground to the street.
    var xf=(tf-FOLLOW_END)/(EXIT_END-FOLLOW_END);
    // dwell at the foot of the exit so the exit number can be read,
    // then rise, then settle at street level
    var xe=smooth01((xf-0.20)/0.74); // stairs on the slow side (v155)
    var exitHeadArc=tour.underLen+xe*(tour.exitArc-tour.underLen);
    placeArrow(exitHeadArc);updateTurnArrow(exitHeadArc);
    if(bigExitLabel)bigExitLabel.fade=Math.max(
     bigExitLabel.fade,smooth01(xf/0.25));
    corridorTarget=1-0.85*smooth01((xe-0.78)/0.22);
    if(pulse)pulse.visible=xe>0.85;
    tour.fov=58-6*xe;
    // climb the stairs at eye level, easing up to the oblique
    // above-ground view as the arrow reaches the street
    var eyeCam=behindArrowCam(exitHeadArc,(tour.gate&&tour.gate.style==='jr')?9:16);
    var oblCam=obliqueCam(exitHeadArc,52,30);
    var oblF=smooth01((xe-0.74)/0.26);
    camOverride={pos:eyeCam.pos.clone().lerp(oblCam.pos,oblF),
     look:eyeCam.look.clone().lerp(oblCam.look,oblF)};
    // walk ends underground (hotel joined to the passage): no climb, so
    // the camera stays in the passage and the view fades to the hotel
    // instead of floating up through the ceiling (owner 2026-12-17)
    if(tour.exitArc-tour.underLen<1){camOverride=behindArrowCam(tour.underLen,8);
     tourFadeOp=smooth01((xf-0.55)/0.4);if(pulse)pulse.visible=false;corridorTarget=1;}
    // live: climb the stairs behind the arrow, under the stair ceiling;
    // the camera leaves the shaft only after the arrow is on the street
    // (owner 2026-12-17: 「天井を突き破る」)
    if(!UGR&&tour.exitArc-tour.underLen>=1){camOverride=behindArrowCam(exitHeadArc,8);corridorTarget=1;
     // look up the stairs, not round the next corner: the steps fill the
     // lower screen and the daylight shows at the top (critique 2026-12-17)
     if(tour._climb)camOverride.look.lerp(tour._climb.look,smooth01((0.8-camOverride.pos.y)/1.6));}
    if(UGR&&UGR.exitCam&&tour.ugrExit){var uxc=UGR.exitCam(tour,exitHeadArc,xe,tourPoint);
     if(uxc){camOverride=uxc.cam;corridorTarget=uxc.corr;if(pulse)pulse.visible=false;tour.fov=uxc.fov;}}
   }else if(tf<SURF_END){tour.phase='surface';
    // Surface walk to the hotel along the thin gold line, still one move.
    var wf=(tf-EXIT_END)/(SURF_END-EXIT_END),we=smooth01(wf);
    var surfArc=tour.exitArc+we*(tour.total-tour.exitArc);
    placeArrow(surfArc);updateTurnArrow(surfArc);
    // exit sign stays up on the street: look back and it is still there
    if(bigExitLabel)bigExitLabel.fade=0.95;
    tour.fov=52;if(pulse)pulse.visible=true;
    corridorTarget=0.15*(1-smooth01((surfArc-tour.exitArc)/20));
    var nN=nearN(surfArc);camOverride=liftObl(obliqueCam(surfArc,52+28*nN,30+14*nN));
    if(tour.exitArc-tour.underLen<1)tourFadeOp=1-smooth01(wf/0.6);
    else if(!UGR){ // follow the arrow up and out of the stairway, then rise
     var su=surfArc-tour.exitArc,sbd=Math.max(1.5,8-su),sw=behindArrowCam(surfArc,sbd);
     var sF=smooth01((su-6.5)/Math.max(1,Math.min(14,tour.total-tour.exitArc-6.5)));
     if(tour._climb)sw.look.lerp(tour._climb.look,smooth01((0.8-sw.pos.y)/1.6));
     camOverride={pos:sw.pos.clone().lerp(camOverride.pos,sF),look:sw.look.clone().lerp(camOverride.look,sF)};
     corridorTarget=(1-sF)+sF*corridorTarget;}
    if(UGR&&UGR.surfCam&&tour.ugrExit){var usc=UGR.surfCam(tour,surfArc,tourPoint,camOverride);
     if(usc){camOverride=usc.cam;corridorTarget=usc.corr;tour.fov=usc.fov;if(pulse)pulse.visible=usc.cam.pos.y>8;}}
    camOverride=tallFrame(camOverride,0.6*we);
   }else if(tf<ARRIVE_END){tour.phase='arrival';
    // Arrival: push in close on the hotel itself, name readable, one move.
    var hf=(tf-SURF_END)/(ARRIVE_END-SURF_END);
    var he=smooth01((hf-0.10)/0.62); // pull back, then hold on the hotel
    placeArrow(tour.total);showTurnArrow(null,0);corridorTarget=0;
    if(bigExitLabel)bigExitLabel.fade=0.95*(1-he);
    if(destLabel&&hf>0.25){destLabel.hidden=false;
     destLabel.el.style.opacity=String(smooth01((hf-0.25)/0.5));}
    tour.fov=46;
    var arrStart=tallFrame(liftObl(obliqueCam(tour.total,52+28*nearN(tour.total),30+14*nearN(tour.total))),0.6),arrEnd=arrivalCamPos();
    var arrPos=riseFirstLerp(arrStart.pos,arrEnd,he);
    var doorLook=destLook();
    camOverride={pos:arrPos,
     look:arrStart.look.clone().lerp(doorLook,he)};
   }else{tour.phase='overview';
    // Pull back in the same move: the whole route, station to hotel, in gold.
    var of=(tf-ARRIVE_END)/(1-ARRIVE_END),oe=smooth01(of);
    var stE3=followState(tour.total);
    placeArrow(tour.total);showTurnArrow(null,0);corridorTarget=0;
    if(bigExitLabel){bigExitLabel.fade=0.9*smooth01(of/0.45);
     bigExitLabel.el.style.fontSize='12px';bigExitLabel.el.style.padding='4px 10px';}
    if(destLabel){destLabel.hidden=false;destLabel.el.style.opacity='1';
     destLabel.el.style.fontSize='13px';destLabel.el.style.padding='4px 10px';}
    if(of>0.45){var infoO=document.getElementById('routeInfo');
     if(infoO)infoO.classList.add('open');}
    tour.fov=46;
    // Tall spot: keep looking at the tower while the camera rises
    // (riseFirstLerp delays the travel the same way); shifting the
    // gaze to the route centre at once pushed the tower out of the
    // narrow portrait frame sideways (tourT=0.90 shot, item 2).
    var lookF=tallSpotH()?smooth01((oe-0.30)/0.70):oe;
    camOverride={pos:riseFirstLerp(arrivalCamPos(),overviewCamPos(),oe),
     look:tour.endTarget.clone().lerp(tour.overviewTarget,lookF)};
   }
   if(tf>=1)finishTour();
   }
  }
 }else{
  orbit.dist+=(targetDist-orbit.dist)*Math.min(1,dt*7);
 }
 // the gate scene: shown while the walk is at the gate, then faded
 if(gateScene){var gop=1;
  if(!tour||tour.skip)gop=0;
  else if(tour.phase!=='approach'){tour.gateOut=(tour.gateOut||0)+dt;gop=1-smooth01((tour.gateOut-0.4)/1.0);}
  gateScene.update(tour&&tour.gateS!==undefined?tour.gateS:S1G,gop);
  if(pulse)pulse.renderOrder=gop>0?60:11;
  if(gop<=0){routeGroup.remove(gateScene.group);
   gateScene.group.traverse(function(o){if(o.geometry)o.geometry.dispose();});
   gateScene.mats.forEach(function(m){if(m.map)m.map.dispose();m.dispose();});
   gateScene=null;}}
 if(tourFadeEl&&tourFadeOp!==tourFadeShown){tourFadeShown=tourFadeOp;
  tourFadeEl.style.opacity=String(tourFadeOp);
  tourFadeEl.style.display=tourFadeOp>0?'block':'none';}
 var wantFov=tour?(tour.fov||46):46;
 if(Math.abs(camera.fov-wantFov)>0.01){
  camera.fov+=(wantFov-camera.fov)*Math.min(1,dt*3.5);
  camera.updateProjectionMatrix();}
 var sp=Math.sin(orbit.pol),cp=Math.cos(orbit.pol);
 if(!tour)clampOrbit();
 camera.position.set(target.x+orbit.dist*sp*Math.sin(orbit.az),
  target.y+orbit.dist*cp,target.z+orbit.dist*sp*Math.cos(orbit.az));
 // Keep the camera on the route itself behind the arrow underground,
 // so bends cannot swing it into a wall, pillar or sign.
 // The opening (at the gate) uses the same pull, so the hand-over to
 // the walk has no jump. At the start the camera trails a few metres
 // (tour.startBack: standing just inside the ticket gate), growing
 // to 24 m, from a point extended back along the first stretch: it
 // moves with the arrow from the first step instead of standing
 // still at the start until the arrow is 24 m ahead.
 if(tour&&tour.camPath&&(tour.phase==='follow'||tour.phase==='approach')){
  // (0.97 left 3% of the orbit offset in, several metres off the route;
  // with UG_CAMFIX the walk camera sits on the route itself)
  var pullF=tour.phase==='approach'?0.97*(tour.approachF||0):(UG_CAMFIX?1:0.97);
  var b0=tour.startBack||12,backW=b0+(14-b0)*smooth01((tour.arc-(tour.arc0||0))/90);
  if(UG_CAMFIX&&tour.arc>=backW){var bs=Math.min(backW,ugSafeBack(tour.arc));
   if(tour.backS===undefined||bs<tour.backS)tour.backS=bs;
   else tour.backS+=(bs-tour.backS)*Math.min(1,dt*1.2);backW=Math.min(backW,tour.backS);}
  var backArc=tour.arc-backW;
  var backPt;
  if(backArc>=0)backPt=camPoint(backArc).pos;
  else{var c0=tour.path[0],c1=tour.path[1]; // straight back out of the gate lane
   var bx=c1.x-c0.x,bz=c1.z-c0.z,bl=Math.hypot(bx,bz)||1;
   backPt={x:c0.x+bx/bl*backArc,z:c0.z+bz/bl*backArc};}
  camera.position.x+=(backPt.x-camera.position.x)*pullF;
  camera.position.z+=(backPt.z-camera.position.z)*pullF;}
 // hand-over from the gate walk-through to the follow camera
 if(tour&&tour.beatPos&&tour.phase==='follow'&&tour.handT<1){
  tour.handT=Math.min(1,tour.handT+dt/0.9);var hk=smooth01(tour.handT);
  if(camOverride){camOverride.pos=tour.beatPos.clone().lerp(camOverride.pos,hk);
   camOverride.look=tour.beatLook.clone().lerp(camOverride.look,hk);}
  camera.position.lerpVectors(tour.beatPos,camera.position,hk);
  target.lerpVectors(tour.beatLook,target,hk);}
 // trial: walk the passages yourself
 if(UGR&&UGR.freeCam){var fcm=UGR.freeCam(tour,dt);if(fcm){camOverride=fcm;corridorTarget=1;}}
 if(camOverride){
  camera.position.copy(camOverride.pos);
  target.copy(camOverride.look);
  orbit.dist=targetDist=Math.max(5,camera.position.distanceTo(target));
  orbit.pol=Math.acos(Math.max(-1,Math.min(1,
   (camera.position.y-target.y)/orbit.dist)));
  orbit.az=Math.atan2(camera.position.x-target.x,
   camera.position.z-target.z);
  if(tour)tour.camAz=orbit.az;} // the skip glide can end the tour this frame
 camOverrideActive=!!camOverride;
 // Above ground, never let the camera pass through a building.
 resolveCameraCollision(dt);
 camera.lookAt(target);
 // buildings: fully automatic - fades when zooming in or when a route is shown
 var indoorTour=!!(tour&&(tour.phase==='approach'||tour.phase==='follow'||tour.phase==='exit'));
 if(indoorTour&&tour.ugrOut)indoorTour=false; // trial: the street shows through the top of the exit stairs
 // live: the street shows again a few metres before the top of the exit
 // stairs, so the opening is the street (it was a white or black screen)
 if(indoorTour&&tour.phase==='exit'&&tour._lsgSky&&tour._lsgSky.userData.open&&camera.position.distanceTo(tour._lsgSky.userData.c)<4.5)indoorTour=false;
 {
  var f=(orbit.dist-750)/(1900-750);f=Math.max(0,Math.min(1,f));
  buildTarget=0.88+f*0.08;               // solid city at every zoom (0.52 read as overlapping ghosts)
  if(orbit.dist<320&&!tour)buildTarget=0.97; // street level: solid walls
  if(routeActive&&orbit.dist>=320)buildTarget=Math.max(Math.min(buildTarget,0.82),0.78);
  buildTarget=buildTarget*(1-0.62*corridorFade)+0.05*corridorFade; // cross-section: buildings ghost overhead
  if(tour&&(tour.phase==='surface'||tour.phase==='arrival'))
   buildTarget=Math.max(buildTarget,0.94); // solid city above ground: nothing floats
  if(indoorTour)buildTarget=Math.min(buildTarget,0.04); // indoors: no surface city through the ceiling
 }
 if(cutMode)buildTarget=Math.min(buildTarget,0.07);
 destPinMark.forEach(function(o){o.visible=orbit.dist>280;});
 var lineF=Math.max(corridorFade,smooth01((orbit.dist-260)/240));
 if(routeLine)routeLine.material.opacity=lineF*(indoorTour?0.35:1);
 if(routeHalo)routeHalo.material.opacity=0.92*lineF*(indoorTour?0.3:1);
 buildOpacity+=(buildTarget-buildOpacity)*Math.min(1,dt*(cutMode||indoorTour?14:4));
 if(tour&&tour.freeze)buildOpacity=buildTarget;
 buildingGroup.visible=!indoorTour&&buildOpacity>0.012;
 ground.visible=!indoorTour;
 if(tour&&tour.ugrCamLow)ground.visible=false; // trial: eye still below street level on the exit stairs
 if(UGR){var ugEye=!!(tour&&(tour.phase==='exit'||tour.phase==='surface')&&camera.position.y<10);
  // trial: at eye level the street route lies on the road, and the see-through ghost (drawn over everything for the bird's-eye view) is off
  if(ugEye){if(surfGhost)surfGhost.visible=false;if(exitRing)exitRing.visible=false;}
  [surfLine,surfCase,surfChev].forEach(function(o){if(o)o.position.y=ugEye?-1.85:0;});}
  buildingMats.forEach(function(m){
  if(m.uniforms){m.uniforms.uOpacity.value=buildOpacity;
   // hide the original building where the selected hotel stands,
   // so the hotel never doubles with the source building data
   if(curDest&&curDest.pos&&!LANDMARK_HOTEL[curDest.id])
    m.uniforms.uHotel.value.set(curDest.pos[0],curDest.pos[1],curDest._hideR||40,curDest._h||45);
   else m.uniforms.uHotel.value.set(0,0,0,0);
   m.uniforms.uFogNear.value=scene.fog.near;m.uniforms.uFogFar.value=scene.fog.far;
   m.uniforms.uDetail.value=1-0.88*corridorFade;}
  else m.opacity=buildOpacity;
  m.depthWrite=buildOpacity>0.55;});
 ground.material.opacity=(0.60+buildOpacity*0.28)*(1-0.90*corridorFade)*(cutMode?0.16:1)*(indoorTour?0.12:1);
 // underground feeling: corridor interior in, snow/labels down, but the
 // buildings above stay visible so the cross-section reads clearly.
 corridorFade+=(corridorTarget-corridorFade)*Math.min(1,dt*3.2);
 if(tour&&tour.freeze)corridorFade=corridorTarget;
 corridorMats.forEach(function(m){
  m.opacity=(m.userData.baseOpacity||1)*corridorFade;
  if(m.userData.depth0===undefined)m.userData.depth0=m.depthTest;
  m.depthTest=indoorTour?true:m.userData.depth0;
  m.depthWrite=indoorTour&&(m.userData.baseOpacity||1)>0.6&&
   m.blending===THREE.NormalBlending;});
 // cross-section pieces are for the overview; at walking eye level
 // they would be solid slabs the camera rises through, so fade them
 var ugF=camera.position.y<-2?0.10
  :0.10+0.90*smooth01((camera.position.y+2)/27);
 rangeFade+=(((cutMode||rangeShow)?1:0)-rangeFade)*Math.min(1,dt*5);
 ugStaticMats.forEach(function(m){
  m.opacity=(m.userData.baseOpacity||1)*ugF*(m.userData.surface?1:rangeFade);
  m.visible=m.opacity>0.01;});
 // Namboku subway spine: visible underground / in cutaway only,
 // never as a green line painted on the surface road.
 var subF=Math.max(corridorFade,cutMode?1:0);
 subwayMats.forEach(function(m){
  m.opacity=(m.userData.baseOpacity||1)*subF;});
 // street markings are not visible from the stairwell below
 var markF=camera.position.y<-2?0.04:1;
 markingMats.forEach(function(m){
  m.opacity=(m.userData.baseOpacity||1)*markF;});
 labelDim=(1-0.94*corridorFade)*(cutMode?0.25:1)*(indoorTour?0.05:1);
 if(cutMode)TREE_MESHES.forEach(function(m){m.visible=false;}); // every frame: surface toggle must not revive them
 snowMat.opacity=0.75*(1-corridorFade)*(indoorTour?0:1);
 if(surfaceHidden!==indoorTour){surfaceHidden=indoorTour;
  SURFACE_HIDE.forEach(function(o){o.visible=!indoorTour&&!(cutMode&&TREE_MESHES.indexOf(o)>=0);});}
 // trial: flat street layers stay hidden while the eye is still on the exit
 // stairs. Run after the surface toggle above, which turned them back on
 // the moment the eye came out (the park sheet over the stairwell, 2026-12-14)
 // live page: the camera waits below the street, then rises through the
 // street layers while the walker is still on the ramp up
 // within a few metres of the top of the exit stairs the street shows
 // again (seen from below the flat street layers are culled anyway), so
 // the opening is the real street, not a white or black screen
 var nearTop=!!(tour&&tour._lsgSky&&tour._lsgSky.userData.open&&camera.position.distanceTo(tour._lsgSky.userData.c)<4.5);
 ugLowHide(scene,!!(tour&&!nearTop&&(UGR?tour.ugrCamLow:(camera.position.y<0.2||tourPoint(tour.arc||0).pos.y<-0.05))&&(tour.phase==='exit'||tour.phase==='surface')),surfaceHidden);
 if(UGR&&UGR.inBldHide)UGR.inBldHide(scene,tour,camera,!!(tour&&tour.ugrExit&&(tour.phase==='exit'||tour.phase==='surface')));
 if(UGR&&UGR.uiFocus)UGR.uiFocus(tour);
 if(tour&&(tour.phase==='approach'||tour.phase==='follow'))ugWalkHoles(scene,tour);
 ugBumpHide(scene,camera,!!(tour&&(tour.phase==='approach'||tour.phase==='follow'||tour.phase==='exit')),tour);
 if(UG_CAMFIX){var shOn=!!(tour&&(tour.phase==='approach'||tour.phase==='follow'||tour.phase==='exit'));
  ugSightHide(scene,camera,shOn,tour,shOn?tourPoint(tour.arc||0).pos.add(new THREE.Vector3(0,1,0)):null);}
 if(tour&&!UGR&&(tour.phase==='follow'||tour.phase==='exit'||tour.phase==='surface'))ugStairHoles(scene,tour);
 if(tour&&tour._lsgSky){var lsk=tour._lsgSky;
  // fade the daylight out as the camera nears the top step, where the
  // street itself shows (branch shot j-surf-day: it filled the screen)
  if(!lsk.userData.c){lsk.geometry.computeBoundingSphere();lsk.updateMatrixWorld(true);lsk.userData.c=lsk.localToWorld(lsk.geometry.boundingSphere.center.clone());
   // an exit that comes up inside a building keeps the street hidden (and
   // its daylight) to the top: the street walls would cut the view there
   lsk.userData.open=!(typeof buildingH==='function'&&buildingH(lsk.userData.c.x,lsk.userData.c.z)>0);}
  var lskD=camera.position.distanceTo(lsk.userData.c);
  lsk.material.opacity=lsk.userData.open?0.95*Math.max(0,Math.min(1,(lskD-4.5)/2.5)):0.95;
  lsk.visible=camera.position.y<0.15&&lsk.material.opacity>0.01;
  if(typeof skyUni!=='undefined'&&skyUni.low)tour._lsgSky.material.color.copy(skyUni.low.value);} // the sky at the horizon, day or night
 for(var edi=0;edi<EXIT_DOTS.length;edi++)EXIT_DOTS[edi].visible=camera.position.y>300&&EXIT_DOTS[edi].material.opacity>0.01;
 if(tour&&tour._lsg)tour._lsg.visible=tour.phase==='exit'||tour.phase==='surface'||(tour.phase==='follow'&&(tour.arc||0)>tour.underLen-30);
 ugRiseHide(scene,camera,!!(tour&&!UGR&&(tour.phase==='exit'||tour.phase==='surface')),tour&&tourPoint(tour.arc||0).pos);
 ugDotHide(scene,camera,!!(tour&&(tour.phase==='exit'||tour.phase==='surface')),tour&&tourPoint(tour.arc||0).pos);
 if(routeLine)routeLine.material.depthTest=indoorTour;
 if(routeHalo)routeHalo.material.depthTest=indoorTour;
 hemi.intensity=0.92-0.10*corridorFade;
 // indoors the fog closes to room depth, so the
 // surface city cannot be seen through the stair opening; it opens
 // back up as the arrow climbs to the street (corridorFade falls)
 scene.fog.near=2200-2150*corridorFade;
 scene.fog.far=5600-5440*corridorFade;
 scene.fog.color.setHex(0x141c30);
 fxFrame(dt,t); // v164 look: time-of-day light, cars, snow
 if(UGR&&UGR.fog)UGR.fog(scene.fog,corridorFade);
 if(UGR&&UGR.bldTick)UGR.bldTick({sun:sun,hemi:hemi,fog:scene.fog,sky:skyUni,hour:fxHour,light:fxState.light,cf:corridorFade,scene:scene,ground:ground,
  blds:function(){return fillDone?cityBuildings:null;},
  hgrid:function(){return colGrid?{g:colGrid,X0:COL_X0,Z0:COL_Z0,C:COL_CELL,W:COL_W,H:COL_H}:null;}});
 // old routes fade out (no cut when switching hotels)
 for(var fi=fadingRoutes.length-1;fi>=0;fi--){var fr=fadingRoutes[fi];
  fr.t+=dt/0.45;var fo=1-smooth01(fr.t);
  fr.group.traverse(function(o){var mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[]);
   mats.forEach(function(m){m.opacity=(m.userData.baseOpacity===undefined?1:
    m.userData.baseOpacity)*fo;});});
  if(fr.t>=1){scene.remove(fr.group);fadingRoutes.splice(fi,1);}}
 if(TRAMS.length)updateTrams(dt);
 // car lights
 if(carPts){var cpos=carPts.geometry.attributes.position.array;
  for(var ci2=0;ci2<carData.length;ci2++){var cd=carData[ci2];
   cd.t+=cd.sp*cd.dir*dt;if(cd.t>1)cd.t-=1;if(cd.t<0)cd.t+=1;
   var sg=cd.seg,nx2=-(sg.b[1]-sg.a[1])/sg.len,nz2=(sg.b[0]-sg.a[0])/sg.len;
   cpos[ci2*3]=sg.a[0]+(sg.b[0]-sg.a[0])*cd.t+nx2*cd.dir*3.2;
   cpos[ci2*3+1]=1.6;
   cpos[ci2*3+2]=sg.a[1]+(sg.b[1]-sg.a[1])*cd.t+nz2*cd.dir*3.2;}
  carPts.geometry.attributes.position.needsUpdate=true;}
 // snow fall
 var arr=snowGeo.attributes.position.array;
 for(var i=0;i<SNOW_N;i++){arr[i*3+1]-=dt*16;arr[i*3]+=Math.sin(t+i)*dt*3;
  if(arr[i*3+1]<0)arr[i*3+1]=420;}
 snowGeo.attributes.position.needsUpdate=true;
 // route pulse
 if(pulse&&pulseLen>0&&!tour){
  var d=(t*90)%pulseLen,acc=0;
  for(var j=1;j<pulsePts.length;j++){
   var seg=Math.hypot(pulsePts[j][0]-pulsePts[j-1][0],pulsePts[j][1]-pulsePts[j-1][1]);
   if(acc+seg>=d){var f2=seg?(d-acc)/seg:0;
    pulse.position.set(pulsePts[j-1][0]+(pulsePts[j][0]-pulsePts[j-1][0])*f2,
     DEPTH+0.45,pulsePts[j-1][1]+(pulsePts[j][1]-pulsePts[j-1][1])*f2);
    pulse.rotation.x=0;
    pointArrow({x:pulsePts[j][0]-pulsePts[j-1][0],z:pulsePts[j][1]-pulsePts[j-1][1]});break;}
   acc+=seg;}}
 if(pulse){
  var walking=tour&&(tour.phase==='approach'||tour.phase==='follow'||
   tour.phase==='exit'||tour.phase==='surface');
  var ps=walking?(tour.phase==='exit'?0.008:0.013) // smaller dart at eye level (screen check: red band too big)
   :Math.max(0.055,Math.min(0.60,
     camera.position.distanceTo(pulse.position)*0.0017));
  ps*=1+Math.sin(t*5)*0.05;pulse.scale.set(ps,1,ps);}
 escTexs.forEach(function(tx){tx.offset.y=(tx.offset.y-dt*0.45)%1;});
 renderer.render(scene,camera);
 updateLabels();
 if(qp.get('debug')){
  var dbg=document.getElementById('ugDebug');
  if(!dbg){dbg=document.createElement('div');dbg.id='ugDebug';
   dbg.style.cssText='position:fixed;left:4px;top:120px;z-index:99;'+
    'background:rgba(0,0,0,.75);color:#0f0;font:11px monospace;'+
    'padding:4px 6px;white-space:pre';
   document.body.appendChild(dbg);}
  dbg.textContent='phase '+(tour?tour.phase:'-')+
   '\ncam '+camera.position.x.toFixed(0)+','+camera.position.y.toFixed(0)+
   ','+camera.position.z.toFixed(0)+
   '\ntgt '+target.x.toFixed(0)+','+target.y.toFixed(0)+','+
   target.z.toFixed(0)+
   '\narc '+(tour?Math.round(tour.arc)+'/'+Math.round(tour.total):'-')+
   ' exit '+(tour?Math.round(tour.exitArc):'-')+
   '\narrCam '+(tour&&tour.arrCam?
     tour.arrCam.x.toFixed(0)+','+tour.arrCam.y.toFixed(0)+','+
     tour.arrCam.z.toFixed(0):'-')+
   ' lift '+(tour?tour.arrLift:'-')+
   '\nbHcam '+buildingH(camera.position.x,camera.position.z)+
   ' grid '+(colGrid?1:0);}
}
// ---------- look (v164, owner approved 2026-12-13; photo boards rejected) ----------
// Five toggles behind a small gear: light/shadow by time of day (starts at
// Sapporo time), night windows + snow, window rows + colour signs (no shop
// names), cars + people, and the cut-away ground slab (cutaway mode only).
var FX_TXT={
 ja:{set:'表示設定',light:'光と影',night:'夜の窓・雪',sign:'窓と看板',life:'車と人',cut:'切り取った地面',
  words:['ススキノ','駅前','大通','地下街','狸小路','テレビ塔'],band:'地下街（アピア〜ポールタウン）　南北線　東豊線・東西線'},
 en:{set:'Display settings',light:'Light & shadow',night:'Night windows & snow',sign:'Windows & signs',life:'Cars & people',cut:'Cut-away ground',
  words:['SUSUKINO','STATION','ODORI','UNDERGROUND','TANUKIKOJI','TV TOWER'],band:'Underground malls   Namboku Line   Toho / Tozai Lines'},
 zh:{set:'顯示設定',light:'光影',night:'夜窗與雪',sign:'窗戶與招牌',life:'車與人',cut:'切開的地面',
  words:['薄野','車站前','大通','地下街','狸小路','電視塔'],band:'地下街（APIA〜Pole Town）　南北線　東豐線・東西線'},
 'zh-cn':{set:'显示设置',light:'光影',night:'夜窗与雪',sign:'窗户与招牌',life:'车与人',cut:'切开的地面',
  words:['薄野','车站前','大通','地下街','狸小路','电视塔'],band:'地下街（APIA〜Pole Town）　南北线　东丰线・东西线'},
 ko:{set:'표시 설정',light:'빛과 그림자',night:'밤 창문·눈',sign:'창문과 간판',life:'차와 사람',cut:'잘라낸 땅',
  words:['스스키노','역 앞','오도리','지하상가','다누키코지','TV타워'],band:'지하상가(APIA~Pole Town)  난보쿠선  도호선·도자이선'}};
var fxTxt=FX_TXT[LANG]||FX_TXT.zh;
var fxState={light:true,night:true,sign:true,life:false,cut:true};
var fxRoot=new THREE.Group();scene.add(fxRoot); // one surface-hide entry; children keep toggle state indoors
var fxGroups={};
['light','night','sign','life'].forEach(function(k){fxGroups[k]=new THREE.Group();fxRoot.add(fxGroups[k]);});
fxGroups.cut=new THREE.Group();cutGroup.add(fxGroups.cut); // slab shows in cutaway mode only
function fxRnd(seed){return function(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};}
var fxR=fxRnd(42);
// 1 light & shadow: soft ellipse shadows under the big blocks
var fxShadowTex=(function(){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');
 var gr=g.createRadialGradient(64,64,8,64,64,62);gr.addColorStop(0,'rgba(10,16,30,0.55)');gr.addColorStop(1,'rgba(10,16,30,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
[[358,-230,90],[132,-394,44],[-40,-990,260],[83,-44,110],[94,28,110],[245,-74,110],[100,-450,700],[100,100,700]].forEach(function(s){
 var m=new THREE.Mesh(new THREE.PlaneGeometry(s[2],s[2]*0.55),
  new THREE.MeshBasicMaterial({map:fxShadowTex,transparent:true,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.rotation.z=0.5;m.position.set(s[0]+18,0.6,s[1]+12);m.renderOrder=3;fxGroups.light.add(m);});
// 2 night windows (random lit points, fade in after dusk) + falling snow
var fxWinMat,fxSnow;
(function(){
 var N=2600,pos=new Float32Array(N*3);
 for(var i=0;i<N;i++){
  if(fxR()<0.55){pos[i*3]=100+(fxR()<0.5?-1:1)*(28+fxR()*160);pos[i*3+2]=-1000+fxR()*1450;}
  else{pos[i*3]=-350+fxR()*800;pos[i*3+2]=-180+(fxR()<0.5?-1:1)*(30+fxR()*150);}
  pos[i*3+1]=6+fxR()*70;}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 fxWinMat=new THREE.PointsMaterial({color:0xffd98a,size:3.2,transparent:true,opacity:0});
 // Not added (2026-12-16): random points, not on any wall, floated over
 // roads and roofs. Building facades carry their own lit windows.
 var SN=900,sp=new Float32Array(SN*3);
 for(var j=0;j<SN;j++){sp[j*3]=-400+fxR()*1000;sp[j*3+1]=fxR()*220;sp[j*3+2]=-1100+fxR()*1700;}
 var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
 fxSnow=new THREE.Points(sg,snowFlakeMat(new THREE.PointsMaterial({color:0xffffff,size:2.4,transparent:true,opacity:0.85})));
 fxSnow.userData.pointsOk='falling snow';fxGroups.night.add(fxSnow);})();
// 3 window rows + colour signs (place names only, no shop names/logos).
// Attached to registry buildings with BLD/bFace so they sit on the wall,
// turned like the building (check_attach: no floating/turned pieces).
(function(){
 var c=document.createElement('canvas');c.width=128;c.height=128;var g=c.getContext('2d');
 g.fillStyle='#2c3542';g.fillRect(0,0,128,128);
 for(var y=0;y<8;y++)for(var x=0;x<6;x++){g.fillStyle=fxR()<0.35?'#ffd98a':'#9fb6c9';g.fillRect(8+x*20,8+y*15,13,9);}
 var tex=new THREE.CanvasTexture(c);
 function fxWall(b,face,along,yy,w,h,material){
  var q=bFace(b,face,along,0.18);
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
  m.position.set(q.x,yy,q.z);m.rotation.y=q.ry;m.renderOrder=4;fxGroups.sign.add(m);return m;}
 ['parco','mitsukoshi','maruiImai','pivotCross','meijiYasuda','linkTower',
  'cityHall','megaDonki','norbesa','rokkatei'].forEach(function(id){
  var b;try{b=BLD(id);}catch(e){return;}
  ['S','E'].forEach(function(face){
   var fw=face==='S'?b.w:b.d;
   fxWall(b,face,0,Math.max(8,b.h*0.55),Math.min(42,Math.max(8,fw-6)),Math.min(36,Math.max(8,b.h*0.62)),
    new THREE.MeshBasicMaterial({map:tex}));});});
 var cols=['#e63a6e','#2a9df4','#f4a62a','#37c978','#e63a6e','#2a9df4'];
 var spots=[['megaDonki','S'],['yodobashi','S'],['mitsukoshi','N'],
  ['parco','W'],['norbesa','S'],['rokkatei','S']];
 fxTxt.words.forEach(function(word,i){
  var cv=document.createElement('canvas');cv.width=256;cv.height=80;var gg=cv.getContext('2d');
  gg.fillStyle=cols[i];gg.fillRect(0,0,256,80);gg.fillStyle='#fff';gg.font='700 40px sans-serif';
  gg.textAlign='center';gg.fillText(word,128,54);
  var b;try{b=BLD(spots[i][0]);}catch(e){return;}
  fxWall(b,spots[i][1],0,Math.max(12,b.h-6),Math.min(30,(spots[i][1]==='S'||spots[i][1]==='N'?b.w:b.d)-4),9.4,
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));});})();
// 4 cars + people dots: removed 2026-12-16 (アニキ 「いらないぞ」「本番も外して」).
var fxCars,fxPeople,fxCarData=[];
false&&(function(){
 fxCars=new THREE.InstancedMesh(new THREE.BoxGeometry(4.4,1.7,2),
  new THREE.MeshLambertMaterial({color:0xd8dde2}),70);
 for(var i=0;i<70;i++)fxCarData.push({axis:i<44?'z':'x',lane:(fxR()<0.5?-1:1)*(6+fxR()*8),
  p:-1050+fxR()*2100,v:(14+fxR()*16)*(fxR()<0.5?1:-1),c:new THREE.Color().setHSL(fxR(),0.5,0.55)});
 fxCarData.forEach(function(d,i){fxCars.setColorAt(i,d.c);});
 fxGroups.life.add(fxCars);
 var N=500,pos=new Float32Array(N*3);
 for(var j=0;j<N;j++){if(fxR()<0.6){pos[j*3]=100+(fxR()<0.5?-1:1)*20;pos[j*3+2]=-1000+fxR()*1500;}
  else{pos[j*3]=-350+fxR()*800;pos[j*3+2]=-180+(fxR()<0.5?-1:1)*34;}pos[j*3+1]=1;}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 fxPeople=new THREE.Points(g,new THREE.PointsMaterial({color:0x33404f,size:2.6}));
 fxPeople.userData.pointsOk='people on the pavement (y=1)';fxGroups.life.add(fxPeople);})();
// 5 cut-away ground slab + underground/subway bands on the south face
(function(){
 var slab=new THREE.Mesh(new THREE.BoxGeometry(760,26,1620),
  new THREE.MeshLambertMaterial({color:0x8a7a63}));
 slab.position.set(90,-13.4,-260);fxGroups.cut.add(slab);
 var edge=new THREE.Mesh(new THREE.BoxGeometry(768,3,1628),
  new THREE.MeshBasicMaterial({color:0xe8c87a}));
 edge.position.set(90,-1.7,-260);fxGroups.cut.add(edge);
 [[-6,0x37c978],[-12,0x2a9df4],[-19,0xe63a6e]].forEach(function(b){
  var m=new THREE.Mesh(new THREE.BoxGeometry(700,4,2),new THREE.MeshBasicMaterial({color:b[1]}));
  m.position.set(90,b[0],552);fxGroups.cut.add(m);});
 var cv=document.createElement('canvas');cv.width=1024;cv.height=96;var g=cv.getContext('2d');
 g.fillStyle='#241d16';g.fillRect(0,0,1024,96);g.fillStyle='#f4f1e8';g.font='700 34px sans-serif';
 g.textAlign='center';g.fillText(fxTxt.band,512,60);
 var lab=new THREE.Mesh(new THREE.PlaneGeometry(320,30),
  new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
 lab.position.set(90,-13,554);fxGroups.cut.add(lab);})();
// time of day: Sapporo (UTC+9) now, slider overrides
var fxNow=new Date(),fxHour=qp.get('fxTime')!==null?parseFloat(qp.get('fxTime'))
 :((fxNow.getUTCHours()+9)%24)+fxNow.getUTCMinutes()/60;
var fxClockEl=null,fxSliderEl=null;
function fxClockText(h){var hh=Math.floor(h)%24,mm=Math.floor((h%1)*60);
 return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;}
var fxSkyDay={top:new THREE.Color(0x6f9fd8),mid:new THREE.Color(0xa8c4e4),low:new THREE.Color(0xd8e2ee)};
var fxSkyNight={top:new THREE.Color(0x101a33),mid:new THREE.Color(0x27355c),low:new THREE.Color(0x4c4258)};
var fxSkyDuskLow=new THREE.Color(0xe8a06a),fxTmpC=new THREE.Color();
function fxApplyLight(){
 var h=fxHour,day=Math.max(0,Math.sin((h-6)/12*Math.PI));
 var dusk=Math.max(0,1-Math.abs(h-17.5)/2.5);
 if(fxState.light){
  sun.intensity=(0.02+0.81*day)*(1-0.7*corridorFade); // night: walls go dark, signs (unlit) carry the street; noon unchanged
  sun.color.setHSL(0.09-0.04*dusk,0.75*dusk+0.15,0.72);
  sun.position.set(-900+1800*(h-6)/12,250+800*day,650);
  if(UGR&&UGR.sunPos)UGR.sunPos(sun.position,h); // trial: low December sun
  hemi.intensity=(0.26+0.94*day)*(1-corridorFade)+(0.92-0.10*corridorFade)*corridorFade; // night floor 0.26: v209's 0.14 turned the station and JR Tower roofs into a black blob at night (owner's iPhone 2026-12-19); v201 0.35 was day-bright; noon same 1.20
  ['top','mid','low'].forEach(function(k){
   skyUni[k].value.copy(fxSkyNight[k]).lerp(fxSkyDay[k],day);});
  skyUni.low.value.lerp(fxSkyDuskLow,dusk*0.8);
  scene.fog.color.copy(skyUni.mid.value).lerp(fxTmpC.setHex(0x141c30),corridorFade);
  fxGroups.light.children.forEach(function(m){m.material.opacity=0.25+0.75*day;});
 }else{
  sun.intensity=0.55;sun.color.setHex(0xffc9a0);sun.position.set(-800,900,600);
  ['top','mid','low'].forEach(function(k){skyUni[k].value.copy(fxSkyNight[k]);});
 }
 // unlit road layers follow the hour too, or the brighter v207 asphalt
 // glows at night while the lit buildings go dark (street-height shots)
 var roadDim=fxState.light?0.66+0.34*day:0.75; // night asphalt: not pitch black, dark blue-grey catching sign light (wet Susukino nights)
 roadMats.forEach(function(m){var n=fxState.light?1-day:0.5;
  m.color.setRGB(roadDim*(1-0.10*n),roadDim*(1-0.03*n),roadDim*(1+0.14*n));});
 markingMats.forEach(function(m){if(m.userData.baseColor)
  m.color.copy(m.userData.baseColor).multiplyScalar(0.55+0.45*(fxState.light?day:0.5));});
 var dayEff=fxState.light?day:0.55;fxDayEff=dayEff;
 buildingMats.forEach(function(m){if(m.uniforms.uDay)m.uniforms.uDay.value=dayEff;});
 wallMats.forEach(function(m){var f=0.34+0.66*dayEff,n=1-dayEff;
  m.color.copy(m.userData.baseColor).multiplyScalar(f);
  m.color.b*=1+0.18*n;m.color.r*=1-0.08*n;}); // night facade: dark, slightly blue; day factor 1
 fxWinMat.opacity=fxState.night?0.95*Math.max(0,1-day*1.6):0;
 WI_MATS.forEach(function(m){m.opacity=0.85*Math.max(0,1-day*1.8);}); // illumination only toward evening/night
 if(fxClockEl)fxClockEl.textContent=fxClockText(h);
}
var fxDummy=new THREE.Object3D();
function fxFrame(dt,t){
 fxApplyLight();
 // large visions: screen texture stays readable by day (near-full
 // opacity, true colours); at night brightness goes above 1 so the
 // screens glow against the dark facades. Colour only, no lights,
 // no canvas redraw. Slow warm/cool drift suggests changing content.
 VISION_MATS.forEach(function(m){
  var night=1-fxDayEff,drift=0.5+0.5*Math.sin(t*0.35+m.userData.phase*2.1);
  var b=0.92+0.55*night;
  m.color.setRGB(b*(0.96+0.07*drift),b,b*(1.03-0.07*drift));
  m.opacity=0.97+0.03*night;});
 // Susukino neon: night only, 4 blink patterns, brightness only.
 // Day (fxDayEff near 1) restores every sign to its base colour.
 var neonNight=Math.max(0,Math.min(1,(0.35-fxDayEff)/0.35));
 var neonF=[0.92+0.08*Math.sin(t*1.4),
  (t%2.4)<1.7?1:0.38,
  ((t%3.1)<0.18||((t+0.35)%3.1)<0.12)?0.45:1,
  (t%1.6)<0.8?1:0.62];
 NEON_GROUPS.forEach(function(grp,gi){
  var f=1-neonNight*(1-neonF[gi]);
  grp.forEach(function(m){
   m.color.copy(m.userData.baseColor).multiplyScalar(f);
   m.opacity=m.userData.baseOpacity*(0.72+0.28*f);});});
 if(fxState.life){
  fxCarData.forEach(function(cd,i){
   var p=((cd.p+cd.v*t+1050)%2100+2100)%2100-1050;
   if(cd.axis==='z'){fxDummy.position.set(100+cd.lane,1,p-260);fxDummy.rotation.y=cd.v>0?0:Math.PI;}
   else{fxDummy.position.set(p*0.45,1,-180+cd.lane);fxDummy.rotation.y=cd.v>0?Math.PI/2:-Math.PI/2;}
   fxDummy.updateMatrix();fxCars.setMatrixAt(i,fxDummy.matrix);});
  fxCars.instanceMatrix.needsUpdate=true;
  fxPeople.position.y=Math.sin(t*6)*0.15;}
 if(fxState.night)fxSnow.position.y=-((t*24)%220);
}
function fxApplyToggles(){
 ['light','night','sign','life','cut'].forEach(function(k){fxGroups[k].visible=fxState[k];});
}
// gear UI (not in embed=top; the top page keeps its clean first screen)
if(!qp.get('embed')){
 var fxBtn=document.createElement('button');fxBtn.id='fxGearBtn';
 fxBtn.setAttribute('aria-label',fxTxt.set);fxBtn.setAttribute('aria-expanded','false');
 fxBtn.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>';
 fxBtn.style.cssText='position:fixed;right:10px;top:176px;z-index:11;width:38px;height:38px;border-radius:999px;'+
  'color:#efe9df;background:rgba(20,24,36,.62);border:1px solid rgba(239,233,223,.4);cursor:pointer;'+
  'display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);padding:0';
 document.body.appendChild(fxBtn);
 var fxPanel=document.createElement('div');fxPanel.id='fxPanel';
 fxPanel.style.cssText='display:none;position:fixed;right:10px;top:220px;z-index:12;color:#efe9df;'+
  'background:rgba(10,17,29,.88);border:1px solid rgba(239,233,223,.3);border-radius:14px;'+
  'padding:10px 14px;font-size:13px;line-height:2;backdrop-filter:blur(5px)';
 ['light','night','sign','cut'].forEach(function(k){
  var lab=document.createElement('label');lab.style.cssText='display:block;cursor:pointer;white-space:nowrap';
  var cb=document.createElement('input');cb.type='checkbox';cb.checked=fxState[k];cb.id='fx-'+k;
  cb.addEventListener('change',function(){fxState[k]=cb.checked;fxApplyToggles();});
  lab.appendChild(cb);lab.appendChild(document.createTextNode(' '+fxTxt[k]));
  fxPanel.appendChild(lab);
  if(k==='light'){
   var row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px';
   fxSliderEl=document.createElement('input');fxSliderEl.type='range';fxSliderEl.id='fx-time';
   fxSliderEl.min='0';fxSliderEl.max='24';fxSliderEl.step='0.5';fxSliderEl.value=String(fxHour);
   fxSliderEl.style.cssText='width:110px';
   fxSliderEl.setAttribute('aria-label',fxTxt.light);
   fxSliderEl.addEventListener('input',function(){fxHour=parseFloat(fxSliderEl.value);});
   fxClockEl=document.createElement('span');fxClockEl.id='fx-clock';
   fxClockEl.textContent=fxClockText(fxHour);
   row.appendChild(fxSliderEl);row.appendChild(fxClockEl);fxPanel.appendChild(row);}});
 document.body.appendChild(fxPanel);
 fxBtn.addEventListener('click',function(){
  var open=fxPanel.style.display!=='block';
  fxPanel.style.display=open?'block':'none';
  fxBtn.setAttribute('aria-expanded',open?'true':'false');});
}
fxApplyToggles();
window.__FX={state:fxState,setTime:function(h){fxHour=h;if(fxSliderEl)fxSliderEl.value=String(h);},
 getTime:function(){return fxHour;},groups:fxGroups};

// Everything on the surface (hand landmarks, trees, signs, sky, snow)
// is hidden while the camera is indoors; only the route/corridor,
// underground statics and lights stay. Snapshot before the first frame.
SURFACE_HIDE.length=0;
scene.children.forEach(function(o){
 if(o!==routeGroup&&o!==buildingGroup&&o!==ground&&o!==UGS&&
    o!==cutGroup&&!o.isLight)SURFACE_HIDE.push(o);});
animate();
addEventListener('resize',function(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);});
})();
