// Point demo: what people write on a shopping list, and what Point answers.
// Any word gets an answer: a known food, a close match, or a plain bag with the word on it.
// Brands, prices and scores are invented and illustrative. Portions are the Swiss dietary recommendations (BLV and SGE).
(function (root) {
  "use strict";
  // ---------- the catalogue ----------
  // id | english / german / italian / french (first = shown; "!" = understood, never suggested) | section | pack:drawing:argument |
  // size | price | origin (c = Switzerland, e = Europe, f = overseas, with a place) | diet | kinds (name~taste~drawing:argument) | portion | extras (d = days fresh, t = typical score)
  const CAT = `
apples|apples,apple,!pink lady,!golden delicious,!gala,!jonagold,!elstar,!boskoop,!granny smith,!braeburn,!fuji,!cox orange/Äpfel,Apfel,!öpfel/mele,mela/pommes,pomme|fv|loose:apple|1 kg|3.40|c:Thurgau|fruit|Gala~sweet and crisp;Granny Smith~tart~apple:#8DBB47;Braeburn~more aromatic~apple:#B8433A|1 apple|d28
pears|pears,pear/Birnen,Birne/pere,pera/poires,poire|fv|loose:pear|1 kg|3.90|c:Thurgau|fruit|Conference~sweet, firm;Williams~juicy, soft~pear:#D8CF55;Kaiser~spicy~pear:#A98A4A|1 pear|d7
bananas|bananas,banana/Bananen,Banane/banane,!banana/bananes,banane|fv|loose:banana|1 kg|2.90|f:Ecuador|fruit|Fair-trade bananas~sweet;Mini bananas~sweeter;Ripe bananas~for baking|1 banana|d5
oranges|oranges,orange,blood oranges/Orangen,Orange/arance,arancia/oranges|fv|loose:orange|1 kg|3.95|e:Sicily|fruit|Blood oranges~tart and sweet~orange:#D9502E;Navel oranges~sweet, no pips;Juice oranges~more juice|1 orange|d14
mandarins|mandarins,mandarin,tangerines,clementines,satsumas/Mandarinen,Mandarinli,Clementinen/mandarini,clementine/mandarines,clémentines|fv|net:mandarin|1 kg|3.60|e:Sicily|fruit|Clementines~sweet, no pips;Satsumas~mild, easy to peel;Mandarins~more aromatic|2 mandarins|d10
lemons|lemons,lemon/Zitronen,Zitrone/limoni,limone/citrons,citron|fv|loose:lemon|500 g|2.40|e:Sicily|taste|Amalfi lemons~fragrant, thick peel;Juice lemons~more juice;Meyer lemons~sweeter~lemon:#F2B93A||d21
limes|limes,lime/Limetten,Limette/lime/citrons verts,citron vert|fv|loose:lime|4 pcs|2.20|f:Brazil|taste|Limes~sharp and fresh;Juice limes~more juice;Small limes~stronger||d14
grapefruit|grapefruit,grapefruits,pomelo/Grapefruits/pompelmi,pompelmo/pamplemousses,pamplemousse|fv|loose:grapefruit|2 pcs|2.60|e:Spain|fruit|Pink grapefruit~sweeter;White grapefruit~more bitter;Pomelo~mild|half a grapefruit|d21
grapes|grapes,grape/Trauben,Traube/uva/raisin|fv|punnet:grapes|500 g|3.80|e:Puglia|fruit|Red grapes~sweet;White grapes~fresh, crisp~grapes:#A9B950;Seedless grapes~no pips~grapes:#8A3F5E|a handful|d6
strawberries|strawberries,strawberry/Erdbeeren,Erdbeere,!Erdbeeri/fragole,fragola/fraises,fraise|fv|punnet:strawberry|250 g|3.90|e:Spain|berry|Strawberries~sweet;Wild strawberries~small, intense;Jam strawberries~soft, ripe|a handful|d3
blueberries|blueberries,blueberry,berries/Heidelbeeren,Blaubeeren,Beeren/mirtilli,mirtillo/myrtilles,myrtille|fv|punnet:blueberry|250 g|3.95|e:Spain|berry|Blueberries~mild, sweet;Wild blueberries~stronger;Large blueberries~juicy|a handful|d6
raspberries|raspberries,raspberry/Himbeeren,Himbeere/lamponi,lampone/framboises,framboise|fv|punnet:raspberry|125 g|3.50|e:Spain|berry|Raspberries~fresh, tart;Autumn raspberries~sweeter;Yellow raspberries~mild~raspberry:#E9B949|a handful|d2
blackberries|blackberries,blackberry/Brombeeren,Brombeere/more,mora/mûres,mûre|fv|punnet:raspberry:#4A3157|125 g|3.50|e:Spain|berry|Blackberries~sweet and tart;Wild blackberries~stronger;Large blackberries~juicy|a handful|d2
cherries|cherries,cherry/Kirschen,Kirsche/ciliegie,ciliegia/cerises,cerise|fv|punnet:cherry|500 g|6.90|e:Puglia|fruit|Dark cherries~sweet;Sour cherries~tart;Large cherries~crunchy|a handful|d4
peaches|peaches,peach/Pfirsiche,Pfirsich/pesche,pesca/pêches,pêche|fv|loose:peach|1 kg|4.50|e:Emilia|fruit|Yellow peaches~juicy;White peaches~delicate;Flat peaches~very sweet|1 peach|d4
nectarines|nectarines,nectarine/Nektarinen/nettarine,nettarina/brugnons|fv|loose:nectarine|1 kg|4.40|e:Emilia|fruit|Yellow nectarines~juicy;White nectarines~delicate;Firm nectarines~crunchy|1 nectarine|d4
apricots|apricots,apricot/Aprikosen/albicocche,albicocca/abricots,abricot|fv|punnet:apricot|500 g|4.20|c:Valais|fruit|Valais apricots~aromatic;Early apricots~fresh, tart;Jam apricots~soft|3 apricots|d4
plums|plums,plum/Zwetschgen,Pflaumen/prugne,prugna,susine/prunes,prune|fv|punnet:plum|500 g|3.40|c:Basel area|fruit|Damsons~tart;Red plums~juicy~plum;Yellow plums~sweet|3 plums|d6
kiwis|kiwis,kiwi/Kiwi/kiwi/kiwis|fv|punnet:kiwi|6 pcs|2.95|e:Lazio|fruit|Green kiwis~fresh, tart;Gold kiwis~sweeter;Small kiwis~eat with the skin|2 kiwis|d14
mangoes|mangoes,mango,mangos/Mango/mango,manghi/mangues,mangue|fv|loose:mango|1 pc|2.90|f:Peru|fruit|Kent mango~sweet, no fibre;Palmer mango~firm;Alphonso mango~very aromatic|half a mango|d5 t72
pineapple|pineapple,pineapples/Ananas/ananas/ananas|fv|loose:pineapple|1 pc|3.50|f:Costa Rica|fruit|Pineapple~sweet;Baby pineapple~intense;Pineapple, very ripe~eat today|2 slices|d4 t73
watermelon|watermelon/Wassermelone/anguria,cocomero/pastèque|fv|loose:watermelon|1 pc|5.90|e:Puglia|fruit|Watermelon~fresh;Seedless watermelon~no pips;Mini watermelon~for two|1 slice|d5
melon|melon,melons,!cantaloupe,!honeydew/Melone,Melonen/melone,meloni/melons|fv|loose:melon|1 pc|3.90|e:Provence|fruit|Cantaloupe~very sweet;Galia~fresh;Honeydew~mild|1 slice|d4
avocados|avocados,avocado/Avocado/avocado/avocats,avocat|fv|loose:avocado|2 pcs|3.20|f:Peru|veg|Hass avocados~creamy;Fuerte avocados~lighter;Ready-to-eat avocados~soft today|half an avocado|d3 t69
figs|figs,fig/Feigen/fichi,fico/figues|fv|punnet:fig|250 g|3.90|e:Puglia|fruit|Purple figs~sweet;Green figs~fresher;Dried figs~keep for months|2 figs|d3
pomegranates|pomegranates,pomegranate/Granatapfel,Granatäpfel/melograno,melagrana/grenades,grenade|fv|loose:pomegranate|1 pc|2.50|e:Spain|fruit|Pomegranate~sweet and tart;Large pomegranate~more juice;Ready seeds~no peeling|half a pomegranate|d14
dates|dates/Datteln/datteri/dattes|fv|punnet:dates|250 g|4.50|f:Tunisia|fruit|Deglet Nour~firm, nutty;Medjool~soft, like caramel;Stoned dates~ready to eat|3 dates|d90 t74
coconut|coconut,coconuts/Kokosnuss/cocco,noce di cocco/noix de coco|fv|loose:coconut|1 pc|2.60|f:Ivory Coast|fruit|Coconut~mild;Young coconut~more water;Coconut pieces~ready to eat|a small piece|d10 t70
persimmons|persimmons,persimmon,kaki/Kaki/cachi/kakis|fv|loose:persimmon|3 pcs|2.95|e:Spain|fruit|Persimmons~firm, sweet;Soft kaki~eat with a spoon;Vanilla kaki~crisp|1 persimmon|d5
tomatoes|tomatoes,tomato,vine tomatoes/Tomaten,Tomate/pomodori,pomodoro/tomates,tomate|fv|loose:tomato|1 kg|4.20|c:Rheintal|veg|Field tomatoes~full flavour;Vine tomatoes~firm;Yellow tomatoes~milder~tomato:#F0B53A|1 tomato|d7
cherrytomatoes|cherry tomatoes,cherry tomato,datterini/Cherrytomaten,Kirschtomaten,Cherry-Tomaten/pomodorini,pomodori ciliegini,ciliegini/tomates cerises|fv|punnet:cherrytomato|250 g|3.50|c:Rheintal|veg|Cherry tomatoes~sweet;Yellow cherry tomatoes~milder~cherrytomato:#F0B53A;Datterini~very sweet~plumtomato|a handful|d7
oxheart|oxheart tomatoes,beef tomatoes,beefsteak tomatoes,oxheart tomato/Ochsenherztomaten,Fleischtomaten/cuore di bue,pomodori cuore di bue,!occhio di bue,!pomodori occhio di bue/tomates cœur de bœuf,cœur de bœuf|fv|loose:oxheart|500 g|3.90|c:Rheintal|veg|Oxheart tomatoes~meaty, few seeds;Pink oxheart~milder~oxheart:#E58A86;Beef tomatoes~firm slices~tomato|half a tomato|d4
plumtomatoes|plum tomatoes,roma tomatoes,san marzano/Peretti-Tomaten,Pelati frisch/pomodori san marzano,pomodori perini/tomates roma|fv|loose:plumtomato|500 g|2.95|e:Campania|veg|San Marzano~for sauce;Roma~firm;Small plum tomatoes~sweet|2 tomatoes|d7
cucumber|cucumber,cucumbers/Gurke,Gurken,Salatgurke/cetrioli,cetriolo/concombres,concombre|fv|loose:cucumber|1 pc|1.40|c:Seeland|veg|Cucumber~fresh;Mini cucumbers~crunchy snack;Ridge cucumber~stronger|a third of a cucumber|d6
lettuce|lettuce,salad,green salad/Kopfsalat,Salat,Blattsalat/insalata,lattuga/salade,laitue|fv|loose:lettuce|1 pc|1.60|c:Seeland|leaf|Butterhead~soft;Romaine~crunchy;Oak leaf~nutty~lettuce:#A5563F|a big handful|d3
rocket|rocket,arugula/Rucola/rucola,rughetta/roquette|fv|pouch:rocket|100 g|2.20|c:Ticino|leaf|Rocket~peppery;Baby rocket~milder;Wild rocket~strong|a big handful|d3
lambslettuce|lamb’s lettuce,lambs lettuce,corn salad/Nüsslisalat,Feldsalat/valeriana,songino/mâche,doucette|fv|pouch:lambs|100 g|2.95|c:Seeland|leaf|Lamb’s lettuce~nutty;Washed lamb’s lettuce~ready to eat;Large leaves~milder|a big handful|d3
spinach|spinach/Spinat/spinaci/épinards|fv|pouch:spinach|250 g|2.80|c:Seeland|leaf|Leaf spinach~for the pan;Baby spinach~for salad;Spinach in a bunch~stronger|a big handful|d3
broccoli|broccoli/Broccoli,Brokkoli/broccoli/brocoli|fv|loose:broccoli|500 g|2.95|c:Seeland|veg|Broccoli~classic;Tenderstem~tender, sweet;Purple broccoli~nutty|a handful|d5
cauliflower|cauliflower/Blumenkohl/cavolfiore/chou-fleur|fv|loose:cauliflower|1 pc|3.40|c:Seeland|veg|Cauliflower~mild;Mini cauliflower~for two;Romanesco~nutty|a handful|d7
carrots|carrots,carrot/Karotten,Rüebli,Möhren/carote,carota/carottes,carotte|fv|bunch:carrot|1 kg|2.20|c:Seeland|veg|Carrots~sweet;Purple carrots~earthier~carrot:#7B3F73;Baby carrots~tender|1 carrot|d21
potatoes|potatoes,potato,potato salad/Kartoffeln,Kartoffel,Härdöpfel,Rösti/patate,patata/pommes de terre,patates|fv|net:potato|1.5 kg|3.20|c:Seeland|potato|Firm potatoes~for salad and gratin;Floury potatoes~for mash;New potatoes~eat with the skin~potato:#E8CD93|3 potatoes|d30
sweetpotatoes|sweet potatoes,sweet potato/Süsskartoffeln/patate dolci,patata dolce/patates douces|fv|loose:sweetpotato|1 kg|3.90|c:Seeland|potato|Orange sweet potatoes~sweet;Purple sweet potatoes~nutty;Small sweet potatoes~quick to cook|1 sweet potato|d21
onions|onions,onion/Zwiebeln,Zwiebel,Bölle/cipolle,cipolla/oignons,oignon|fv|net:onion|1 kg|1.90|c:Seeland|taste|Onions~strong;Sweet onions~milder;Small onions~for roasting||d60
redonions|red onions,red onion/rote Zwiebeln/cipolle rosse,cipolla rossa/oignons rouges|fv|net:onion:#9B3F6B,#7A2C52|500 g|1.90|c:Seeland|taste|Red onions~mild, good raw;Tropea onions~very sweet;Small red onions~sharper||d45
shallots|shallots,shallot/Schalotten/scalogni,scalogno/échalotes,échalote|fv|net:onion:#B9745A,#93523C|250 g|2.20|c:Seeland|taste|Shallots~delicate;Banana shallots~easy to peel;Grey shallots~intense||d45
springonions|spring onions,scallions/Frühlingszwiebeln,Bundzwiebeln/cipollotti,cipollotto/oignons nouveaux|fv|bunch:springonion|1 bunch|1.50|c:Seeland|taste|Spring onions~fresh;Red spring onions~sweeter;Thin spring onions~finer||d5
garlic|garlic/Knoblauch/aglio/ail|fv|loose:garlic|2 pcs|1.60|e:Emilia|taste|White garlic~strong;Violet garlic~more aromatic;Fresh garlic~milder||d60
ginger|ginger/Ingwer/zenzero/gingembre|fv|loose:ginger|150 g|1.40|f:Peru|taste|Ginger~hot, fresh;Young ginger~milder;Turmeric root~earthy||d21
peppers|peppers,pepper,bell peppers,red peppers/Peperoni,Paprika frisch/peperoni,peperone/poivrons,poivron|fv|loose:pepper|3 pcs|3.40|e:Spain|veg|Red peppers~sweet;Yellow peppers~fruity~pepper:#F0B52C;Green peppers~more bitter~pepper:#5E9E4B|half a pepper|d7
chillies|chillies,chilli,chili,chilies/Chili,Peperoncini/peperoncini,peperoncino/piments,piment|fv|loose:chilli|100 g|1.80|e:Calabria|taste|Red chillies~hot;Green chillies~fresh, hot;Mild chillies~for the pan||d10
aubergine|aubergine,aubergines,eggplant/Auberginen,Aubergine/melanzane,melanzana/aubergines|fv|loose:aubergine|1 pc|1.80|e:Sicily|veg|Aubergine~classic;Striped aubergine~milder;Mini aubergines~for the grill|half an aubergine|d5
courgettes|courgettes,courgette,zucchini/Zucchetti,Zucchini/zucchine,zucchina/courgettes|fv|loose:courgette|500 g|2.40|c:Rheintal|veg|Courgettes~mild;Yellow courgettes~sweeter;Round courgettes~to fill|half a courgette|d6
mushrooms|mushrooms,mushroom,champignons,!porcini,!shiitake,!chanterelles/Champignons,Pilze/funghi,champignon/champignons|fv|punnet:mushroom|250 g|2.60|c:Wauwil|veg|White mushrooms~mild;Brown mushrooms~nuttier~mushroom:#B88A5E;Portobello~meaty~mushroom:#8F6746|a handful|d4
leek|leek,leeks/Lauch/porri,porro/poireaux,poireau|fv|bunch:leek|1 pc|1.60|c:Seeland|veg|Leek~mild;Young leek~tender;Green leek~stronger|half a leek|d10
celery|celery/Stangensellerie,Sellerie/sedano/céleri|fv|bunch:celery|1 pc|2.20|c:Seeland|veg|Celery~crunchy;Celery hearts~tender;Celeriac~for soup|2 stalks|d10
fennel|fennel/Fenchel/finocchi,finocchio/fenouil|fv|loose:fennel|2 pcs|2.80|c:Ticino|veg|Fennel~fresh, aniseed;Mini fennel~tender;Wild fennel~strong|half a fennel|d7
cabbage|cabbage/Kabis,Weisskohl,Kohl/cavolo,verza/chou|fv|loose:cabbage|1 pc|2.40|c:Seeland|veg|White cabbage~mild;Pointed cabbage~tender;Savoy~for stews|a big handful|d21
redcabbage|red cabbage/Rotkraut,Rotkabis,Blaukraut/cavolo rosso/chou rouge|fv|loose:cabbage:#A0567F,#7A3560|1 pc|2.60|c:Seeland|veg|Red cabbage~sweet;Cooked red cabbage~ready to warm;Small red cabbage~for two|a big handful|d21
kale|kale/Federkohl,Grünkohl/cavolo nero,cavolo riccio/chou frisé,chou kale|fv|pouch:kale|200 g|3.20|c:Seeland|leaf|Kale~hearty;Baby kale~for salad;Black kale~milder|a big handful|d5
freshsprouts|fresh sprouts,broccoli sprouts,radish sprouts,alfalfa sprouts,!microgreens/Sprossen,Keimsprossen,Brokkolisprossen,Radieschensprossen/germogli,germogli di broccoli/pousses,graines germées|fv|punnet:seedling|40 g|2.95|c:Zurich|sprout|Broccoli sprouts~mild;Radish sprouts~peppery;Alfalfa sprouts~milder|a handful|d4
sprouts|brussels sprouts,sprouts/Rosenkohl/cavoletti di bruxelles/choux de bruxelles|fv|pouch:sprouts|500 g|2.90|c:Seeland|veg|Brussels sprouts~nutty;Small sprouts~sweeter;Red sprouts~milder|a handful|d7
asparagus|asparagus,green asparagus/Spargeln,Spargel,grüne Spargeln/asparagi,asparago/asperges|fv|bunch:asparagus|500 g|5.90|c:Seeland|veg|Green asparagus~fresh, nutty;White asparagus~delicate~asparagus:#F1ECD3,#E2D8B0;Thin asparagus~quick to cook|5 spears|d3
freshpeas|peas/Erbsen/piselli,pisello/petits pois|fv|pouch:peas|250 g|2.90|c:Thurgau|veg|Peas~sweet;Sugar snaps~eat whole;Mangetout~crunchy|a handful|d3
greenbeans|green beans,french beans/Bohnen,grüne Bohnen/fagiolini/haricots verts|fv|pouch:greenbeans|500 g|3.60|e:Spain|veg|Green beans~classic;Fine beans~tender;Yellow beans~milder|a handful|d4
sweetcorn|corn on the cob,corn,sweetcorn/Maiskolben,Mais/pannocchie,mais/épis de maïs,maïs|fv|loose:corn|2 pcs|2.60|e:Spain|veg|Corn on the cob~sweet;Cooked corn~ready to eat;Baby corn~for the wok|1 cob|d4
radishes|radishes,radish/Radieschen,Radiesli/ravanelli,rapanelli/radis|fv|bunch:radish|1 bunch|1.80|c:Seeland|veg|Radishes~peppery;Long radishes~milder;Black radish~strong|5 radishes|d5
beetroot|beetroot,beetroots,beet,beets/Randen,Rote Bete/barbabietole,rape rosse/betteraves,betterave|fv|bunch:beetroot|500 g|1.90|c:Seeland|veg|Beetroot~earthy, sweet;Cooked beetroot~ready to eat;Golden beetroot~milder|1 beetroot|d14
pumpkin|pumpkin,squash,butternut/Kürbis,Butternuss/zucca/courge,potiron|fv|loose:pumpkin|1 kg|2.90|c:Seeland|veg|Hokkaido~eat with the skin;Butternut~sweet;Muscat~for soup|1 slice|d30
artichokes|artichokes,artichoke/Artischocken/carciofi,carciofo/artichauts,artichaut|fv|loose:artichoke|2 pcs|3.60|e:Sardinia|veg|Artichokes~nutty;Baby artichokes~eat whole;Violet artichokes~intense|1 artichoke|d5
basil|basil/Basilikum/basilico/basilic|fv|bunch:basil|1 pot|2.50|c:Ticino|taste|Basil~sweet;Thai basil~aniseed;Red basil~spicier||d7
parsley|parsley,herbs/Peterli,Petersilie,Kräuter/prezzemolo,erbe/persil,herbes|fv|bunch:parsley|1 bunch|1.50|c:Seeland|taste|Flat parsley~stronger;Curly parsley~milder;Potted parsley~lasts longer||d6
mint|mint/Minze,Pfefferminze/menta/menthe|fv|bunch:mint|1 bunch|1.80|c:Ticino|taste|Garden mint~fresh;Moroccan mint~for tea;Peppermint~strong||d6
rosemary|rosemary/Rosmarin/rosmarino/romarin|fv|bunch:rosemary|1 bunch|1.80|c:Ticino|taste|Rosemary~resinous;Long rosemary~for the grill;Potted rosemary~lasts longer||d10
vegbox|vegetables,vegetable,veggies,veg/Gemüse/verdura,verdure/légumes|fv|punnet:carrot|2 kg|9.80|c:Seeland|veg|Seasonal vegetable box~what is ripe now;Vegetables for soup~root vegetables;Salad vegetables~raw and crunchy|a handful|d7
fruitbox|fruit,fruits,fruit salad/Früchte,Obst/frutta/fruits|fv|punnet:apple|2 kg|8.90|c:Thurgau|fruit|Seasonal fruit box~what is ripe now;Fruit for juicing~ripe;Small fruit for children~easy to hold|1 piece|d7
bread|bread,sourdough,loaf,wholemeal bread/Brot,Ruchbrot,Vollkornbrot/pane/pain|br|sleeve:loaf|500 g|3.40|c:Seeland|bread|Sourdough~tangy crust;Dark bread~hearty~loaf:#9A6232;Seeded bread~nutty|2 slices|d4
zopf|zopf,plaited loaf,butter plait/Zopf,Butterzopf,Grittibänz/treccia/tresse|br|sleeve:zopf|500 g|4.20|c:Emmental|bread|Butter plait~soft, buttery;Wholemeal plait~nuttier;Small plait~for two|2 slices|d3
baguette|baguette,baguettes,!ciabatta/Baguette,Pariserbrot/baguette/baguettes|br|sleeve:baguette|250 g|2.20|c:Seeland|bread|Baguette~crisp;Wholemeal baguette~nutty;Part-baked baguette~finish at home|a hand’s length|d1
toastbread|toast,sliced bread,sandwich bread/Toastbrot/pane in cassetta,pancarré/pain de mie|br|bag:toast|400 g|2.60|c:Seeland|bread|Wholemeal toast~nutty;White toast~soft;Butter toast~richer|2 slices|d7
rolls|bread rolls,rolls,buns,burger buns/Brötli,Brötchen,Weggli,Bürli/panini,panino/petits pains|br|sleeve:roll|4 pcs|2.60|c:Seeland|bread|Dark rolls~crusty;Milk rolls~soft;Seeded rolls~nutty|2 rolls|d2
croissants|croissants,croissant,pain au chocolat/Gipfeli,Croissants/cornetti,cornetto,brioche/croissant|br|sleeve:croissant|4 pcs|4.40|c:Seeland|sweet|Butter croissants~flaky;Wholemeal croissants~nuttier;Almond croissants~sweeter|half a croissant|d2
pretzels|pretzels,pretzel,laugen/Brezel,Brezeln,Silserli/bretzel/bretzels|br|sleeve:pretzel|2 pcs|3.20|c:Seeland|bread|Pretzels~salty crust;Pretzel rolls~soft;Butter pretzels~richer|1 pretzel|d1
wraps|wraps,wrap,tortillas,tortilla/Wraps/piadine,piadina/galettes|br|bag:wrap|6 pcs|3.20|e:Emilia|bread|Wheat wraps~soft;Corn wraps~no wheat;Wholemeal wraps~nuttier|2 wraps|d20
panettone|panettone,pandoro/Panettone/panettone,pandoro/panettone|br|box:panettone|750 g|9.90|e:Lombardy|sweet|Panettone~raisins and peel;Chocolate panettone~no raisins;Pandoro~plain, buttery|a thin slice|d60
milk|milk,whole milk,skimmed milk,lactose-free milk/Milch,Vollmilch/latte/lait|da|carton:cow|1 l|1.85|c:Appenzell|milk|Whole milk~full;Skimmed milk~lighter;Hay milk~herbal|1 glass|d7
oatdrink|oat milk,oat drink,!oatly/Hafermilch,Haferdrink/latte d’avena,bevanda d’avena/lait d’avoine,boisson d’avoine|da|carton:oatear|1 l|2.60|c:Thurgau|milk|Oat drink~mild;Barista oat drink~froths well;Oat drink, no sugar~plain|1 glass|d7
soydrink|soy milk,soya milk,soy drink,!alpro/Sojamilch,Sojadrink/latte di soia/lait de soja|da|carton:greenbeans|1 l|2.40|e:Alsace|milk|Soya drink, plain~neutral;Soya drink, vanilla~sweeter;Barista soya~froths well|1 glass|d7
almonddrink|almond milk,almond drink/Mandelmilch,Mandeldrink/latte di mandorla/lait d’amande|da|carton:almond|1 l|2.90|e:Spain|milk|Almond drink, unsweetened~light;Almond drink~sweeter;Rice drink~mild|1 glass|d7 t72
cream|cream,whipping cream/Rahm,Sahne/panna/crème|da|pot:swirl|250 ml|2.60|c:Appenzell|butter|Whipping cream~rich;Half cream~lighter;Oat cream~no milk|1 spoon|d10
butter|butter,margarine/Butter,Anken,Margarine/burro,margarina/beurre,margarine|da|block:cow|250 g|3.90|c:Emmental|butter|Butter~classic;Salted butter~saltier;Rapeseed spread~no milk|a small knob|d30
yoghurt|yoghurt,yogurt,natural yoghurt,plain yoghurt/Joghurt,Jogurt/yogurt/yaourt,yogourt|da|jar:cow|500 g|2.40|c:Appenzell|yog|Natural yoghurt~fresh;Creamy yoghurt~richer;Berry yoghurt~sweeter~blueberry|1 small bowl|d14
greekyoghurt|greek yoghurt,greek yogurt,skyr,!fage/griechischer Joghurt,Skyr/yogurt greco/yaourt grec|da|pot:swirl|450 g|3.20|c:Emmental|yog|Greek yoghurt~creamy;Skyr~firm, more protein;Sheep’s yoghurt~stronger|1 small bowl|d14
quark|quark,fromage frais/Quark/quark/séré,fromage blanc|da|tub:swirl|250 g|1.60|c:Emmental|yog|Quark~fresh;Berry quark~sweeter;Half-fat quark~creamier|half a tub|d10
eggs|eggs,egg/Eier,Ei/uova,uovo/œufs,œuf|da|eggbox:egg|6 pcs|4.80|c:Thurgau|egg|Free-range eggs~classic;Organic eggs~from small flocks;Large eggs~for baking|2 eggs|d28
gruyere|gruyère,gruyere,cheese,hard cheese/Gruyère,Greyerzer,Käse,Appenzeller,Tête de Moine/gruviera,formaggio/fromage|da|cheese:gruyere|250 g|5.90|c:Fribourg|hard|Gruyère, 12 months~spicy;Gruyère, mild~softer;Mountain cheese~herbal|a slice|d21 t73
emmental|emmental,emmentaler,swiss cheese,!tilsiter/Emmentaler/emmental,emmentaler/emmental|da|cheese:emmental|250 g|4.60|c:Emmental|hard|Emmental~nutty;Aged Emmental~stronger;Emmental slices~for bread~slicecheese|a slice|d21 t73
parmesan|parmesan,parmigiano,grana/Parmesan,Sbrinz/parmigiano,parmigiano reggiano,grana padano/parmesan|da|cheese:parmesan|200 g|5.80|e:Emilia|hard|Parmesan, 24 months~savoury;Grana~milder;Sbrinz~fruity~parmesan~c:Lucerne|a small piece|d60 t72
mozzarella|mozzarella/Mozzarella/mozzarella/mozzarella|da|tray:mozzarella|150 g|1.95|c:Ticino|softc|Mozzarella~fresh;Buffalo mozzarella~creamier;Mini mozzarella~for salad|half a ball|d5 t76
burrata|burrata/Burrata/burrata/burrata|da|tray:burrata|125 g|3.60|e:Puglia|softc|Burrata~creamy heart;Smoked burrata~smoky;Mini burrata~for two|half a burrata|d3 t73
feta|feta/Feta/feta/feta|da|tray:feta|200 g|3.40|e:Greece|softc|Feta~salty;Mild feta~less salt;Goat’s cheese~stronger|a small piece|d21 t72
brie|brie,camembert,soft cheese,tomme/Brie,Camembert,Weichkäse/camembert/brie,camembert|da|cheese:brie|200 g|4.20|c:Vaud|softc|Tomme~creamy;Camembert~stronger;Brie~mild|a small piece|d10 t74
creamcheese|cream cheese,!philadelphia/Frischkäse/formaggio spalmabile/fromage à tartiner|da|tub:swirl|200 g|2.60|c:Emmental|softc|Cream cheese~fresh;With herbs~savoury;Light cream cheese~less fat|2 spoons|d14 t75
raclette|raclette,raclette cheese/Raclette,Raclettekäse/raclette/fromage à raclette|da|cheese:raclette|400 g|8.90|c:Valais|hard|Raclette~melts softly;Raclette with pepper~spicier;Smoked raclette~smoky|3 slices|d14 t73
fondue|fondue,fondue cheese,cheese fondue/Fondue/fonduta/fondue|da|pouch:fondue|600 g|12.90|c:Fribourg|hard|Moitié-moitié~creamy;Gruyère fondue~stronger;Herb fondue~savoury|once in a while|d30 t73
ricotta|ricotta/Ricotta/ricotta/ricotta|da|tub:swirl|250 g|2.40|c:Ticino|softc|Ricotta~light;Sheep’s ricotta~richer;Smoked ricotta~savoury|2 spoons|d7 t76
tofu|tofu,tempeh,seitan/Tofu,Tempeh/tofu/tofu|da|tray:tofu|200 g|3.20|c:Zurich|tofu|Tofu, plain~neutral;Smoked tofu~smoky;Tempeh~nutty|half a block|d14
hummus|hummus,houmous,!falafel,!falafels/Hummus/hummus/houmous|da|tub:hummus|200 g|2.90|c:Zurich|pulse|Hummus~creamy;Hummus with chilli~hot;Beetroot hummus~sweeter|3 spoons|d7
chocmilk|chocolate milk,iced coffee/Schoggimilch,Eiskaffee/latte al cioccolato/lait au chocolat|da|carton:choc|500 ml|1.60|c:Appenzell|soft|Chocolate milk~sweet;Dark chocolate milk~less sweet;Iced coffee~with caffeine|1 small glass|d7 t74
chickenbreast|chicken breast,chicken fillet/Pouletbrust/petto di pollo/blanc de poulet|mf|tray:chicken|300 g|7.90|c:Fribourg|meat|Chicken breast~mild;Free-range chicken~firmer;Chicken strips~quick|1 small fillet|d2 t67
chicken|chicken,drumsticks,chicken wings,whole chicken/Poulet,Hähnchen,Güggeli/pollo/poulet|mf|tray:drumstick|600 g|8.50|c:Fribourg|meat|Drumsticks~juicy;Wings~for the oven;Whole chicken~also makes soup|1 drumstick|d2 t68
mince|minced meat,mince,ground beef,minced beef/Hackfleisch,Gehacktes/carne macinata,macinato/viande hachée|mf|tray:mince|400 g|7.60|c:Bern|meat|Beef mince~classic;Half beef, half lentils~lighter;Plant mince~no meat|a fistful|d1 t62
steak|steak,beef,beef steak,meat,entrecôte/Rindfleisch,Steak,Rind,Fleisch,Fondue Chinoise/manzo,bistecca,carne/bœuf,entrecôte,viande|mf|tray:steak|300 g|14.90|c:Bern|meat|Pasture beef~juicy;Flank steak~more bite;Fillet~very tender|1 small steak|d2 t58
pork|pork,pork chops/Schweinefleisch,Kotelett/maiale,costine/porc|mf|tray:chop|400 g|8.90|c:Lucerne|meat|Pork chops~juicy;Pork fillet~tender;Pork belly~richer|1 chop|d2 t63
ham|ham,cooked ham/Schinken/prosciutto cotto/jambon|mf|tray:ham|150 g|3.90|c:Lucerne|proc|Cooked ham~mild;Farmer’s ham~smoky;Turkey ham~leaner|2 slices|d6 t62
prosciutto|prosciutto,cured ham,parma ham,dried beef/Rohschinken,Bündnerfleisch/prosciutto crudo,bresaola/jambon cru|mf|tray:prosciutto|100 g|5.90|c:Graubünden|proc|Cured ham~mild, sweet;Dried beef~lean, spicy;Bresaola~delicate|4 thin slices|d10 t64
salami|salami/Salami/salame/salami|mf|tray:salami|100 g|3.60|c:Ticino|proc|Ticino salami~mild;Fennel salami~aromatic;Spicy salami~hot|4 slices|d21 t61
bacon|bacon,pancetta,lardons/Speck,Speckwürfeli/pancetta,guanciale/lard,lardons|mf|tray:bacon|150 g|3.80|c:Lucerne|proc|Smoked bacon~smoky;Bacon cubes~for the pan;Pancetta~milder|2 slices|d10 t60
sausages|sausages,sausage,cervelat,bratwurst/Wurst,Würste,Cervelat,Bratwurst/salsicce,salsiccia/saucisses,saucisse|mf|tray:sausage|2 pcs|4.20|c:St. Gallen|proc|St. Gallen bratwurst~mild;Cervelat~smoky;Veggie sausages~no meat|1 sausage|d5 t62
burgers|burgers,burger,hamburger,burger patties/Burger,Hamburger/hamburger/burger,steak haché|mf|tray:burger|2 pcs|5.90|c:Bern|meat|Plant burgers~no meat;Beef burgers~classic;Bean burgers~spicy|1 burger|d3 t66
salmon|salmon,salmon fillet,smoked salmon/Lachs,Räucherlachs/salmone,salmone affumicato/saumon,saumon fumé|mf|tray:salmon|250 g|9.90|e:Norway|fish|Salmon fillet~rich;Smoked salmon~for bread;Arctic char~Swiss, finer~salmon:#F3A27E~c:Lake Constance|1 small fillet|d2 t68
whitefish|white fish,cod,fish,fish fillet,perch/Fisch,Fischfilet,Dorsch,Egli,Zander/pesce,merluzzo/poisson,cabillaud,perche|mf|tray:whitefish|250 g|8.90|c:Lake Constance|fish|Perch~Swiss lakes, fine;Cod~flaky;Pollock~mild|1 small fillet|d2 t73
trout|trout,whole fish/Forelle/trota/truite|mf|tray:fish|300 g|7.50|c:Ticino|fish|Trout~delicate;Smoked trout~smoky;Salmon trout~richer|1 trout|d2 t76
tunasteak|tuna steak,fresh tuna/Thunfischsteak/tonno fresco/thon frais|mf|tray:tunasteak|200 g|10.90|f:Atlantic|fish|Tuna steak~meaty;Swordfish~firm;Bonito~stronger|1 small steak|d1 t58
shrimps|shrimps,shrimp,prawns/Crevetten,Garnelen/gamberi,gamberetti/crevettes|mf|tray:shrimp|200 g|8.90|f:Vietnam|fish|Prawns~sweet;Swiss prawns~firmer~shrimp~c:Aargau;Small shrimps~for salad|a handful|d2 t60
sushi|sushi/Sushi/sushi/sushi|mf|tray:sushi|300 g|12.90|e:Norway|fish|Salmon sushi~classic;Vegetable sushi~no fish;Mixed sushi~a bit of each|6 pieces|d1 t67
pizza|pizza,frozen pizza/Pizza,Tiefkühlpizza/pizza,pizza surgelata/pizza|fz|box:pizza|350 g|4.90|e:Veneto|bread|Margherita~classic;Vegetables~lighter;Four cheeses~richer|half a pizza|d180
frozenpeas|frozen peas,frozen vegetables,frozen veg/Tiefkühlerbsen,Tiefkühlgemüse/piselli surgelati,verdure surgelate/petits pois surgelés,légumes surgelés|fz|pouch:peas|750 g|3.60|c:Thurgau|veg|Garden peas~sweet;Mixed vegetables~colourful;Young peas~tender|a handful|d300
frozenspinach|frozen spinach/Tiefkühlspinat,Blattspinat/spinaci surgelati/épinards surgelés|fz|box:spinach|600 g|2.95|c:Seeland|veg|Leaf spinach~whole leaves;Creamed spinach~mild;Chopped spinach~for filling|a handful|d300
frozenberries|frozen berries,frozen fruit/Tiefkühlbeeren/frutti di bosco surgelati/fruits rouges surgelés|fz|pouch:blueberry|500 g|4.60|e:Poland|berry|Mixed berries~tart;Blueberries~mild~blueberry;Raspberries~fresh~raspberry|a handful|d300
fries|french fries,fries/Pommes frites/patatine fritte/frites|fz|pouch:fries|750 g|3.40|c:Seeland|snack|Oven fries~crisp;Thick fries~soft inside;Sweet potato fries~sweeter|a small handful|d300
fishfingers|fish fingers,!findus/Fischstäbchen/bastoncini di pesce/bâtonnets de poisson|fz|box:fishfingers|450 g|5.60|e:Germany|fish|Fish fingers~crisp;Veggie fingers~no fish;Wholegrain crust~nuttier|4 fish fingers|d300 t68
icecream|ice cream,icecream,gelato,sorbet,!magnum,!ben and jerrys/Glace,Eis,Glacé/gelato,sorbetto/glace|fz|tub:icecream|500 ml|6.90|c:Appenzell|sweet|Vanilla ice cream~creamy;Chocolate ice cream~richer;Lemon sorbet~no milk|1 small scoop|d200 t70
icecubes|ice cubes,ice/Eiswürfel/ghiaccio,cubetti di ghiaccio/glaçons|fz|pouch:ice|2 kg|2.90|c:Zurich|none|Ice cubes~large;Crushed ice~for cocktails;Small cubes~melt faster||d300
pasta|pasta,!barilla,!de cecco/Teigwaren,Pasta,Nudeln/pasta/pâtes|pr|box:spaghetti|500 g|2.95|c:Ticino|starch|Spaghetti integrali~nutty~spaghetti:#B98A4E;Tagliatelle, Swiss spelt~silky~tagliatelle:#C79B55~c:Thurgau;Penne rigate~hold the sauce~penne|1 small plate|d700
spaghetti|spaghetti,spaghettis,!long pasta/Spaghetti/spaghetti,spaghettoni/spaghettis|pr|box:spaghetti|500 g|2.40|e:Puglia|starch|Spaghetti~classic;Wholegrain spaghetti~nutty~spaghetti:#B98A4E;Spaghettoni~thicker, more bite|1 small plate|d700
linguine|linguine,bavette/Linguine/linguine,bavette,trenette/linguines|pr|box:linguine|500 g|2.60|e:Liguria|starch|Linguine~flat, for pesto;Wholegrain linguine~nutty;Trenette~wider|1 small plate|d700
penne|penne,penne rigate,!short pasta/Penne/penne,penne rigate,mezze penne/penne|pr|box:penne|500 g|2.20|e:Puglia|starch|Penne rigate~ridged, hold sauce;Wholegrain penne~nutty;Mini penne~for children|1 small plate|d700
rigatoni|rigatoni,tortiglioni/Rigatoni/rigatoni,tortiglioni,paccheri/rigatoni|pr|box:rigatoni|500 g|2.40|e:Campania|starch|Rigatoni~for thick sauces;Paccheri~very large;Tortiglioni~twisted|1 small plate|d700
fusilli|fusilli,spirals/Fusilli,Spiralen/fusilli,eliche/fusilli,torsades|pr|bag:fusilli|500 g|2.20|e:Puglia|starch|Fusilli~good for salad;Red lentil fusilli~more protein;Wholegrain fusilli~nutty|1 small plate|d700
farfalle|farfalle,bow ties/Farfalle/farfalle/farfalle,papillons|pr|box:farfalle|500 g|2.40|e:Emilia|starch|Farfalle~for light sauces;Mini farfalle~for soup;Egg farfalle~richer|1 small plate|d700
tagliatelle|tagliatelle,fettuccine,pappardelle/Tagliatelle,Nüdeli,Bandnudeln/tagliatelle,fettuccine,pappardelle/tagliatelles|pr|tray:tagliatelle|250 g|3.60|c:Thurgau|starch|Egg tagliatelle~silky;Spelt tagliatelle~nutty~tagliatelle:#C79B55;Pappardelle~wider|1 small plate|d300
lasagne|lasagne,lasagna,lasagne sheets/Lasagne,Lasagneblätter/lasagne,sfoglie/lasagnes|pr|box:lasagne|500 g|2.90|e:Emilia|starch|Lasagne sheets~no pre-cooking;Egg lasagne~richer;Green lasagne~with spinach|1 portion|d500
macaroni|macaroni,elbow pasta,hörnli/Hörnli,Makkaroni,Älplermagronen/maccheroni/macaronis,cornettes|pr|bag:macaroni|750 g|2.60|c:Thurgau|starch|Hörnli~small elbows;Large elbows~for gratin;Wholegrain hörnli~nutty|1 small plate|d700
gnocchi|gnocchi/Gnocchi,Spätzli,Knöpfli/gnocchi/gnocchis|pr|tray:gnocchi|500 g|2.90|c:Ticino|potato|Potato gnocchi~soft;Spinach gnocchi~greener;Wholegrain gnocchi~firmer|1 small plate|d20
ravioli|ravioli,tortellini,fresh pasta/Ravioli,Tortellini/ravioli,tortellini,tortelli/raviolis|pr|tray:ravioli|250 g|4.60|c:Ticino|starch|Spinach and ricotta~mild;Mushroom ravioli~savoury;Meat ravioli~hearty|1 small plate|d20
orecchiette|orecchiette/Orecchiette/orecchiette/orecchiette|pr|bag:orecchiette|500 g|2.90|e:Puglia|starch|Orecchiette~for broccoli;Wholegrain orecchiette~nutty;Fresh orecchiette~softer|1 small plate|d500
noodles|noodles,ramen,asian noodles,rice noodles,!udon,!soba/Asia-Nudeln,Ramen,Reisnudeln/noodles,spaghetti di riso/nouilles|pr|bag:noodles|250 g|2.40|e:Germany|starch|Wheat noodles~for the wok;Rice noodles~no wheat;Udon~thick, soft|1 small bowl|d500
rice|rice,white rice,long grain rice/Reis,Langkornreis/riso/riz|pr|bag:rice|1 kg|3.20|e:Piedmont|starch|Long-grain rice~loose;Wholegrain rice~nuttier;Parboiled rice~never sticky|1 small cup|d700
basmati|basmati rice,basmati,jasmine rice/Basmatireis,Jasminreis/riso basmati/riz basmati|pr|bag:basmati|1 kg|4.20|f:India|starch|Basmati~fragrant;Jasmine rice~softer;Wholegrain basmati~nuttier|1 small cup|d700 t70
risotto|risotto rice,risotto,arborio,carnaroli/Risottoreis,Risotto/riso per risotti,carnaroli,arborio/riz à risotto|pr|box:risotto|1 kg|4.40|c:Ticino|starch|Ticino rice~creamy;Carnaroli~firmer;Arborio~softer|1 small cup|d700
couscous|couscous/Couscous/cuscus,couscous/couscous|pr|box:couscous|500 g|2.60|e:France|starch|Couscous~ready in 5 minutes;Wholegrain couscous~nutty;Pearl couscous~larger|1 small cup|d700
bulgur|bulgur,bulgur wheat/Bulgur/bulgur/boulgour|pr|box:bulgur|500 g|2.60|e:France|starch|Bulgur~nutty;Fine bulgur~for tabbouleh;Spelt~firmer|1 small cup|d700
quinoa|quinoa/Quinoa/quinoa/quinoa|pr|box:quinoa|400 g|4.60|f:Peru|starch|White quinoa~mild;Swiss quinoa~milder~quinoa~c:Vaud;Three-colour quinoa~nuttier|1 small cup|d700 t74
polenta|polenta,cornmeal/Polenta,Maisgriess,Bramata/polenta/polenta|pr|bag:polenta|1 kg|2.80|c:Ticino|starch|Bramata~coarse;Fine polenta~creamy;Two-minute polenta~quick|1 small cup|d500
lentils|lentils,green lentils,red lentils/Linsen,rote Linsen/lenticchie/lentilles|pr|bag:lentils|500 g|3.20|c:Vaud|pulse|Green lentils~hold their shape;Red lentils~soft, quick~lentils:#D9743C;Beluga lentils~nutty~lentils:#3A3634|1 small cup|d700
chickpeas|chickpeas,chickpea,garbanzo/Kichererbsen/ceci/pois chiches|pr|can:chickpeas|400 g|1.60|c:Vaud|pulse|Chickpeas~ready to eat;Dried chickpeas~to soak;Roasted chickpeas~crunchy|half a tin|d700
kidneybeans|beans,kidney beans,black beans,white beans/Kidneybohnen,weisse Bohnen,Borlotti/fagioli,borlotti,cannellini/haricots rouges,haricots blancs|pr|can:beans|400 g|1.60|e:Veneto|pulse|Kidney beans~for chilli;White beans~mild~beans:#EFE3C8;Black beans~stronger~beans:#3B3233|half a tin|d700
breadcrumbs|breadcrumbs/Paniermehl/pangrattato/chapelure|pr|paper:breadcrumbs|350 g|1.80|c:Seeland|taste|Breadcrumbs~fine;Panko~crunchy;Wholegrain crumbs~nutty||d200
oliveoil|olive oil,oil,extra virgin olive oil/Olivenöl,Öl/olio d’oliva,olio,olio extravergine/huile d’olive,huile|ti|bottle:olive|500 ml|9.80|c:Ticino|oil|Extra virgin~fruity;Mild olive oil~softer;Strong olive oil~peppery|1 tablespoon|d365
sunfloweroil|sunflower oil,frying oil/Sonnenblumenöl,Frittieröl/olio di semi,olio di girasole/huile de tournesol|ti|plastic:sunflower|1 l|3.90|e:France|oil|Sunflower oil~neutral;High-oleic oil~for hot pans;Cold-pressed~nutty|1 tablespoon|d365
rapeseedoil|rapeseed oil,canola oil/Rapsöl/olio di colza/huile de colza|ti|bottle:rapeseed|500 ml|4.90|c:Thurgau|oil|Cold-pressed rapeseed oil~nutty;Rapeseed oil~neutral;Holl rapeseed oil~for hot pans|1 tablespoon|d300
vinegar|vinegar,balsamic vinegar,balsamic,!salad dressing,!vinaigrette/Essig,Balsamico/aceto,aceto balsamico/vinaigre,balsamique|ti|bottle:grapes|500 ml|3.40|e:Emilia|taste|Balsamic~sweet;Apple vinegar~fruity~apple;Wine vinegar~sharper||d900
tinnedtomatoes|tinned tomatoes,canned tomatoes,chopped tomatoes,diced tomatoes,peeled tomatoes,passata,pelati/Pelati,Dosentomaten,Passata/pelati,passata,polpa di pomodoro/tomates pelées,passata|ti|can:plumtomato|400 g|1.60|e:Campania|veg|Whole tomatoes~for slow sauces;Chopped tomatoes~quick;Passata~smooth|a third of a tin|d700
tomatopaste|tomato paste,tomato puree/Tomatenpüree,Tomatenmark/concentrato di pomodoro/concentré de tomates|ti|tube:tomato|200 g|1.80|e:Emilia|taste|Tomato paste~intense;Double concentrate~stronger;With herbs~savoury||d300
tomatosauce|tomato sauce,pasta sauce,sugo/Tomatensauce,Pastasauce/sugo,sugo di pomodoro,ragù/sauce tomate|ti|jar:tomato::#C23A2E|350 g|3.20|e:Emilia|veg|Basil sauce~fresh;Arrabbiata~hot;Vegetable sauce~sweeter|a third of a jar|d500
pesto|pesto,green pesto/Pesto/pesto/pesto|ti|jar:basil::#6C9A3D|190 g|3.90|e:Liguria|oil|Basil pesto~classic;Red pesto~tomato;Rocket pesto~peppery|1 tablespoon|d300
ketchup|ketchup,bbq sauce,hot sauce,sriracha,!heinz,!tabasco/Ketchup/ketchup/ketchup|ti|plastic:tomato::#C23A2E|500 ml|3.20|c:Ticino|taste|Ketchup~classic;Less sugar~less sweet;Curry ketchup~spicy||d300
mayonnaise|mayonnaise,mayo,!thomy/Mayonnaise/maionese/mayonnaise|ti|tube:egg|265 g|2.60|c:Basel area|butter|Mayonnaise~classic;Egg-free mayo~lighter;Lemon mayo~fresher|1 small spoon|d120
mustard|mustard/Senf/senape/moutarde|ti|tube:rapeseed|200 g|1.80|c:Basel area|taste|Mild mustard~for sausages;Dijon~sharp;Grain mustard~crunchy||d300
soysauce|soy sauce,soya sauce,fish sauce/Sojasauce/salsa di soia/sauce soja|ti|bottle:greenbeans::#33241E|250 ml|3.40|e:Netherlands|taste|Soy sauce~salty;Less salt~milder;Tamari~no wheat||d500
olives|olives,olive,green olives,black olives/Oliven/olive,olive verdi,olive nere/olives|ti|jar:olive::#8C9B52|290 g|3.60|e:Greece|snack|Taggiasca olives~small, nutty~olive:#7B6A45~e:Liguria;Kalamata olives~fruity, strong~olive:#5C3B4C~e:Greece;Sardinian olives~fresh, firm~~e:Sardinia;Olives with herbs~aromatic~~e:Provence;Green olives in brine~classic~~e:Puglia;Black olives~mild~olive:#3B3442~e:Spain;Stuffed olives~with pepper~~e:Spain;Pitted olives~easy to eat~~e:Spain;Sliced olives~for pizza~~e:Spain|5 olives|d300
tunatin|tuna,tinned tuna,canned tuna,sardines/Thunfisch,Thon,Sardinen/tonno,sardine/thon,sardines|ti|flatcan:fish|155 g|2.60|e:Spain|fish|Pole-caught tuna~mild;Sardines~stronger;Tuna in water~lighter|half a tin|d900 t66
corntin|tinned corn,canned corn/Dosenmais,Maiskörner/mais in scatola/maïs en boîte|ti|can:corn|340 g|1.60|e:France|veg|Sweetcorn~sweet;No added sugar~plain;Mixed with peas~colourful|a third of a tin|d900
coconutmilk|coconut milk,coconut cream/Kokosmilch/latte di cocco/lait de coco|ti|can:coconut|400 ml|2.40|f:Sri Lanka|butter|Coconut milk~creamy;Light coconut milk~lighter;Coconut cream~thicker|2 spoons|d500 t68
stock|stock cubes,stock,bouillon,broth,!knorr,!maggi/Bouillon,Brühe/dado,brodo/bouillon|ti|box:parsley|120 g|3.60|c:Thurgau|taste|Vegetable stock~mild;Less salt~lighter;Mushroom stock~savoury||d500
soup|soup,tinned soup/Suppe/zuppa,minestrone/soupe,potage|ti|carton:soup|500 ml|3.90|c:Thurgau|veg|Pumpkin soup~sweet;Tomato soup~fresh~soup:#CF4632;Vegetable soup~hearty~soup:#8FA84E|1 bowl|d200
gherkins|gherkins,pickles,cornichons/Essiggurken,Cornichons/cetriolini,sottaceti/cornichons|ti|jar:cucumber::#9DB15C|330 g|2.80|e:Germany|taste|Cornichons~sharp;Sweet gherkins~milder;Dill gherkins~herbal||d500
salt|salt,sea salt/Salz/sale/sel|ti|box:salt|500 g|1.20|c:Basel area|taste|Swiss salt~plain;Sea salt flakes~crunchy;Herb salt~savoury||d900
blackpepper|black pepper,peppercorns,ground pepper/schwarzer Pfeffer,Pfeffer/pepe,pepe nero/poivre|ti|jar:peppercorn::#4A4340|50 g|3.20|f:Vietnam|taste|Whole pepper~to grind;Ground pepper~quick;Mixed pepper~milder||d700 t68
spices|spices,paprika,curry,curry powder,turmeric,cumin,!aromat/Gewürze,Paprika,Curry,Kurkuma/spezie,paprika,curry/épices,paprika,curry|ti|jar:spice::#C4502B|40 g|3.40|f:India|taste|Paprika~sweet;Curry~warm~spice:#E0A02E;Cumin~earthy~spice:#9A6A35||d700 t68
cinnamon|cinnamon/Zimt/cannella/cannelle|ti|jar:cinnamon::#A6622F|40 g|3.20|f:Sri Lanka|taste|Cinnamon sticks~to infuse;Ground cinnamon~for baking;Ceylon cinnamon~finer||d700 t68
oats|oats,porridge oats,oatmeal,porridge/Haferflocken,Flocken,Porridge/fiocchi d’avena,avena/flocons d’avoine|bb|paper:oats|500 g|1.90|c:Thurgau|flakes|Rolled oats~soft;Jumbo oats~more bite;Gluten-free oats~no wheat|1 small bowl|d300
muesli|muesli,birchermuesli/Müesli,Müsli,Birchermüesli/muesli/muesli,birchermuesli|bb|bag:muesli|500 g|4.60|c:Thurgau|flakes|Fruit muesli~sweet;Nut muesli~crunchy;No added sugar~plain|1 small bowl|d250
granola|granola,crunchy muesli/Granola,Knuspermüesli/granola/granola|bb|bag:granola|400 g|5.20|c:Zurich|flakes|Nut granola~crunchy;Berry granola~fruitier;Dark chocolate granola~richer|1 handful|d250
cornflakes|cornflakes,cereal,cereals,breakfast cereal,!kelloggs/Cornflakes,Cerealien/cornflakes,cereali/céréales|bb|box:cornflakes|375 g|3.60|e:Germany|flakes|Cornflakes~plain;Wholegrain flakes~nuttier;Spelt flakes~hearty|1 small bowl|d300
oatflour|oat flour,!oat flower/Hafermehl/farina d’avena/farine d’avoine|bb|paper:oatear|500 g|3.20|c:Thurgau|flour|Oat flour~mild;Wholegrain oat flour~nuttier;Spelt flour~hearty~wheat||d300
flour|flour,white flour,wheat flour/Mehl,Weissmehl/farina/farine|bb|paper:wheat|1 kg|1.90|c:Thurgau|flour|White flour~for cakes;Dark flour~for bread;Spelt flour~nuttier||d300
sugar|sugar,brown sugar,icing sugar/Zucker,Puderzucker/zucchero/sucre|bb|paper:sugar|1 kg|1.60|c:Thurgau|sweet|Swiss sugar~plain;Raw sugar~like caramel;Icing sugar~fine|2 small spoons|d900
honey|honey/Honig/miele/miel|bb|jar:honeycomb::#E9A52C|500 g|10.90|c:Thurgau|sweet|Blossom honey~mild;Forest honey~stronger;Creamy honey~spreads easily|1 small spoon|d700
jam|jam,marmalade,strawberry jam/Konfitüre,Konfi,Marmelade/marmellata,confettura/confiture|bb|jar:strawberry::#B92F3E|350 g|3.80|c:Valais|sweet|Strawberry jam~sweet;Apricot jam~tart~apricot;Raspberry jam~fresher~raspberry|1 small spoon|d300
hazelnutspread|chocolate spread,hazelnut spread,!nutella/Haselnussaufstrich,Schoggi-Aufstrich/crema di nocciole,crema spalmabile/pâte à tartiner|bb|jar:hazelnut::#6B4128|350 g|5.40|c:Zurich|sweet|Hazelnut spread~nutty;Dark spread~less sweet;No palm oil~creamier|1 small spoon|d300 t70
peanutbutter|peanut butter,almond butter/Erdnussbutter/burro di arachidi/beurre de cacahuète|bb|jar:peanut::#B98345|350 g|4.40|e:Netherlands|nut|Smooth~creamy;Crunchy~with pieces;100% peanuts~no sugar|1 spoon|d300 t72
bakingsoda|baking soda,bicarbonate,bicarbonate of soda/Natron/bicarbonato/bicarbonate|bb|box:salt|250 g|1.95|c:Aargau|taste|Baking soda~plain;In sachets~easy to dose;Large box~also cleans||d900
bakingpowder|baking powder,yeast/Backpulver,Hefe/lievito per dolci,lievito/levure chimique,levure|bb|box:cake|85 g|1.20|c:Aargau|taste|Baking powder~no phosphate;Dry yeast~for bread;Fresh yeast~stronger||d500
proteinpowder|protein powder,vanilla protein powder,protein,whey protein,whey/Proteinpulver,Protein/proteine in polvere/protéines en poudre|bb|pouch:cow|450 g|22.90|c:Appenzell|protein|Whey protein, vanilla~sweet;Whey protein, plain~neutral;Whey protein, cocoa~richer|1 scoop|d300
vanilla|vanilla,vanilla sugar,vanilla extract/Vanille,Vanillezucker/vaniglia/vanille|bb|box:vanilla|2 pcs|5.90|f:Madagascar|taste|Vanilla pods~intense;Vanilla extract~easy;Vanilla sugar~sweeter||d500 t68
chocolate|chocolate,!ragusa,milk chocolate,chocolate bar,!toblerone,!lindt,!kinder/Schokolade,Schoggi/cioccolato,cioccolata/chocolat|sw|bar:choc|100 g|2.60|f:Ghana|sweet|Milk chocolate~creamy;Dark chocolate~less sweet;Hazelnut chocolate~crunchy|1 row|d250 t71
darkchocolate|dark chocolate/dunkle Schokolade,dunkle Schoggi/cioccolato fondente/chocolat noir|sw|bar:choc|100 g|2.90|f:Peru|sweet|Dark, 70%~intense;Dark, 85%~stronger;Dark with orange~fruitier|1 row|d300 t73
biscuits|biscuits,butter biscuits,gingerbread,christmas cookies,!zimtsterne,!shortbread/Guetzli,Biscuits,Lebkuchen,Biberli,Mailänderli/biscotti/biscuits,sablés|sw|box:biscuit|250 g|3.60|c:Bern|sweet|Butter biscuits~crumbly;Spelt biscuits~nuttier;Lemon biscuits~fresh|2 biscuits|d150
cookies|cookies,!oreo/Cookies/cookies,biscotti al cioccolato/cookies|sw|bag:cookie|200 g|3.90|c:Bern|sweet|Chocolate cookies~soft;Oat cookies~hearty;Nut cookies~crunchy|1 cookie|d120
crackers|crackers,crispbread,rice cakes/Cracker,Knäckebrot,Darvida/cracker,gallette/crackers,biscottes|sw|box:cracker|200 g|2.90|c:Basel area|bread|Wholegrain crackers~nutty;Sesame crackers~toasted;Rice cakes~light|5 crackers|d200
crisps|crisps,potato chips,chips,nachos,snacks,!zweifel,!pringles/Pommes Chips,Nachos,Apéro/patatine,patatine in busta/chips|sw|bag:crisps|175 g|3.60|c:Seeland|snack|Salted crisps~classic;Paprika crisps~spicy;Less fat~lighter|a small handful|d90
popcorn|popcorn/Popcorn/popcorn/pop-corn|sw|bag:popcorn|100 g|2.40|e:France|snack|Salted popcorn~light;Sweet popcorn~sweeter;To pop at home~fresher|a handful|d150
candy|sweets,candy,gummy bears,!haribo,!ricola/Süssigkeiten,Gummibärli,Bonbons/caramelle/bonbons|sw|bag:candy|200 g|2.60|e:Germany|sweet|Fruit gums~soft;Herb drops~fresh;Liquorice~strong|5 pieces|d300
nuts|nuts,mixed nuts,trail mix/Nüsse,Nussmischung,Studentenfutter/frutta secca,noci miste/noix,mélange de noix|sw|bag:walnut|200 g|5.40|e:France|nut|Unsalted mix~plain;With raisins~sweeter;Roasted mix~crunchy~hazelnut|a small handful|d200
almonds|almonds,almond/Mandeln/mandorle,mandorla/amandes|sw|bag:almond|200 g|4.60|e:Sicily|nut|Almonds with skin~nutty;Peeled almonds~milder;Roasted almonds~crunchy|a small handful|d250 t70
hazelnuts|hazelnuts,hazelnut/Haselnüsse/nocciole,nocciola/noisettes|sw|bag:hazelnut|200 g|4.80|e:Piedmont|nut|Hazelnuts~sweet;Roasted hazelnuts~stronger;Ground hazelnuts~for baking|a small handful|d250
walnuts|walnuts,walnut/Baumnüsse,Walnüsse/noci,noce/noix de grenoble|sw|bag:walnut|200 g|5.60|c:Graubünden|nut|Swiss walnuts~mild;Walnut halves~ready to eat;In the shell~freshest|a small handful|d200
cashews|cashews,cashew/Cashews,Cashewnüsse/anacardi/noix de cajou|sw|bag:cashew|150 g|4.40|f:Vietnam|nut|Plain cashews~mild;Roasted cashews~crunchy;Salted cashews~savoury|a small handful|d250 t67
peanuts|peanuts,peanut/Erdnüsse,Spanische Nüssli/arachidi,noccioline/cacahuètes|sw|bag:peanut|300 g|2.60|f:Argentina|nut|In the shell~freshest;Unsalted~plain;Salted~savoury|a small handful|d200 t71
pistachios|pistachios,pistachio/Pistazien/pistacchi,pistacchio/pistaches|sw|bag:pistachio|150 g|5.40|e:Sicily|nut|Unsalted pistachios~sweet;Salted pistachios~savoury;Shelled pistachios~for baking|a small handful|d250 t69
seeds|seeds,sunflower seeds,pumpkin seeds,chia,linseed/Kerne,Sonnenblumenkerne,Leinsamen,Chia/semi,semi di girasole,semi di lino/graines|sw|bag:seeds|300 g|2.80|c:Thurgau|nut|Sunflower seeds~mild;Pumpkin seeds~nuttier;Linseed~for muesli|1 spoon|d250
broccoliseeds|broccoli seeds,!broccoli sprouting seeds,!sprouting seeds/Broccolisamen,Broccoli Samen,Keimsprossen,Sprossensamen/semi di broccoli/graines de brocoli|bb|paper:seedling|30 g|1.70|c:Seeland|taste|Broccoli seeds for sprouting~mild;Alfalfa seeds for sprouting~milder;Mustard seeds for sprouting~sharp|1 tbsp|d700
radishseeds|radish seeds,!radish sprouting seeds/Radieschensamen,Radieschen Samen,Rettichsamen/semi di ravanello,semi di ravanelli/graines de radis|bb|paper:seedling:#E58FB0|40 g|1.80|c:Seeland|taste|Radish seeds for sprouting~peppery;Cress seeds for sprouting~sharper;Red cabbage seeds for sprouting~mild|1 tbsp|d700
cake|cake,pie,tart,apple pie,cheesecake,dessert/Kuchen,Torte,Wähe,Dessert/torta,crostata,dolce/gâteau,tarte|sw|box:cake|400 g|6.90|c:Bern|sweet|Fruit cake~fresher;Chocolate cake~richer;Nut cake~nuttier|a thin slice|d5
water|water,still water,mineral water,drinks,!evian/Wasser,Mineralwasser/acqua,acqua naturale/eau,eau minérale|dr|plastic:drop:#A9D6EE,#7FB4DB|1.5 l|0.95|c:Valais|water|Still water~soft;Low-mineral water~neutral;Returnable bottle~same water|6 glasses a day|d500
sparklingwater|sparkling water,fizzy water,!san pellegrino/Mineralwasser mit Kohlensäure,Sprudel/acqua frizzante,acqua gassata/eau gazeuse|dr|plastic:bubbles|1.5 l|0.95|c:Graubünden|water|Sparkling water~lively;Lightly sparkling~softer;Lemon water~no sugar|6 glasses a day|d500
orangejuice|orange juice,juice,oj,!granini/Orangensaft,O-Saft,Saft/succo d’arancia,succo,spremuta/jus d’orange,jus|dr|carton:orange|1 l|3.40|e:Sicily|soft|Orange juice~sweet;With pulp~fuller;Blood orange juice~tart|1 small glass|d7
applejuice|apple juice,cider,sparkling apple juice/Apfelsaft,Süssmost,Most,Apfelschorle/succo di mela/jus de pomme|dr|bottle:apple::#D9A441|1 l|2.60|c:Thurgau|soft|Apple juice~mild;Cloudy apple juice~fuller;Apple spritzer~lighter|1 small glass|d7
cola|cola,coke,soda,soft drink,!coca cola,!coca-cola,!pepsi,!rivella,!fanta,!sprite/Cola,Süssgetränk/cola,bibita/cola,soda|dr|slim:bubbles|330 ml|1.20|c:Zurich|soft|Cola~classic;No sugar~less sweet;Herb cola~spicier|1 small glass|d300 t66
lemonade|lemonade/Limonade/limonata/limonade|dr|bottle:lemon::#F0DC8A|1 l|2.80|c:Aargau|soft|Lemonade~fresh;Mint lemonade~fresher;Orange lemonade~sweeter|1 small glass|d200
energydrink|energy drink,!red bull/Energydrink/bevanda energetica/boisson énergisante|dr|slim:bolt|250 ml|1.80|e:Austria|soft|Energy drink~sweet;No sugar~less sweet;Mate drink~herbal|1 small can|d300 t62
beer|beer,lager,ale,!heineken,!feldschlösschen/Bier/birra/bière|dr|slim:hop|500 ml|1.60|c:St. Gallen|alc|Lager~light;Dark beer~malty;Alcohol-free beer~same taste|1 small glass|d200
redwine|red wine,wine,mulled wine/Rotwein,Wein,Glühwein/vino rosso,vino/vin rouge,vin|dr|wine:grapes|750 ml|13.90|c:Ticino|alc|Merlot~soft;Pinot noir~lighter;Primitivo~stronger|1 glass|d900
whitewine|white wine,rosé/Weisswein,Rosé/vino bianco,rosato/vin blanc,rosé|dr|wine:grapes:#A9B950:#B7B36A|750 ml|12.90|c:Vaud|alc|Chasselas~fresh;Riesling~fruity;Rosé~lighter|1 glass|d500
prosecco|prosecco,champagne,sparkling wine/Prosecco,Champagner,Schaumwein/prosecco,spumante/champagne,mousseux|dr|wine:bubbles:#D9B65A:#3F5B3C|750 ml|14.90|e:Veneto|alc|Prosecco~fruity;Swiss sparkling~drier~bubbles:#D9B65A~c:Vaud;Champagne~finer bubbles~bubbles:#D9B65A~e:France;Alcohol-free sparkling~sweeter|1 glass|d700
gin|gin,spirits,schnapps,grappa/Gin,Spirituosen,Schnaps/gin,liquore,grappa/gin,spiritueux|dr|bottle:lime::#DCE8EE|700 ml|34.90|c:Appenzell|alc|Alpine gin~herbal;Dry gin~classic;Alcohol-free gin~same herbs|1 small glass|d900
coffee|coffee,coffee beans,espresso,decaf/Kaffee,Kaffeebohnen,Espresso/caffè,caffè in grani/café,café en grains|ct|bag:bean|500 g|8.90|f:Peru|hot|Medium roast beans~balanced;Espresso beans~stronger;Decaf beans~no caffeine|2–3 cups a day|d200
groundcoffee|ground coffee,filter coffee,instant coffee/gemahlener Kaffee,Filterkaffee,Löslicher Kaffee/caffè macinato,caffè solubile/café moulu|ct|bag:cup|500 g|7.90|f:Honduras|hot|Medium roast~balanced;Dark roast~stronger;Decaf~no caffeine|2–3 cups a day|d150 t70
capsules|coffee capsules,capsules,pods,!nespresso/Kaffeekapseln,Kapseln/capsule,capsule caffè/capsules de café|ct|box:capsule|10 pcs|4.60|f:Colombia|hot|Compostable capsules~balanced;Strong capsules~darker;Decaf capsules~no caffeine|2–3 cups a day|d300 t66
tea|tea,black tea,earl grey/Tee,Schwarztee/tè,tè nero/thé,thé noir|ct|box:teabag|20 bags|3.60|f:India|hot|Black tea~strong;Earl Grey~with bergamot;English breakfast~malty|2–3 cups a day|d500 t72
greentea|green tea,matcha/Grüntee,Matcha/tè verde,matcha/thé vert,matcha|ct|box:tealeaf|20 bags|4.20|f:Japan|hot|Green tea~fresh;Jasmine tea~floral;Matcha~intense|2–3 cups a day|d400 t71
herbaltea|herbal tea,camomile tea,camomile,chamomile,mint tea,verbena/Kräutertee,Kamillentee,Pfefferminztee/tisana,camomilla/tisane,infusion|ct|box:camomile|20 bags|3.90|c:Valais|water|Alpine herbs~mild;Peppermint~fresh~mint;Camomile~calming|as much as you like|d500
cocoa|hot chocolate,cocoa,cocoa powder,!ovomaltine,!ovo,!caotina/Kakao,Schoggipulver,heisse Schokolade/cacao,cioccolata calda/cacao,chocolat chaud|ct|box:choc|400 g|5.60|f:Ghana|sweet|Drinking chocolate~sweet;Pure cocoa~no sugar;Dark cocoa~stronger|1 cup|d400 t70
toiletpaper|toilet paper,loo roll/WC-Papier,Toilettenpapier/carta igienica/papier toilette,papier wc|hh|rolls:paperroll|9 pcs|7.90|c:Lucerne|none|Recycled~three layers;Unbleached~softer;Large pack~less often||
kitchenroll|kitchen roll,paper towels,kitchen paper/Haushaltpapier,Küchenrolle/carta da cucina,scottex/essuie-tout|hh|rolls:paperroll|4 pcs|4.90|c:Lucerne|none|Recycled~strong;Half sheets~you use less;Washable cloths~last for years||
tissues|tissues,handkerchiefs,!tempo,!kleenex/Taschentücher/fazzoletti/mouchoirs|hh|box:tissue|150 pcs|2.60|c:Lucerne|none|Recycled~soft;Pocket packs~for the bag;Balm tissues~gentler||
dishsoap|dish soap,washing-up liquid/Abwaschmittel,Spülmittel/detersivo per piatti/liquide vaisselle|hh|plastic:plate|500 ml|2.90|c:Basel area|none|Concentrate~you use less;Lemon~fresh;No perfume~gentle||
dishwashertabs|dishwasher tabs,dishwasher tablets/Geschirrspültabs,Spülmaschinentabs/pastiglie lavastoviglie/tablettes lave-vaisselle|hh|box:plate|30 pcs|7.90|e:Germany|none|Eco tabs~soluble film;Powder~dose it yourself;All in one~extra shine||
detergent|detergent,laundry detergent,washing powder,!ariel/Waschmittel/detersivo,detersivo lavatrice/lessive|hh|jug:shirt|1.5 l|9.90|c:Basel area|none|Works at 30°~saves power;Refill bag~less plastic;Wool wash~gentle||
cleaner|cleaner,cleaning spray,bleach/Putzmittel,Reiniger/detergente,sgrassatore/produit nettoyant|hh|plastic:bubbles|750 ml|3.60|c:Basel area|none|Vinegar cleaner~against limescale;All-purpose~for everything;Refill tabs~just add water||
sponges|sponges,sponge,cloths/Schwämme,Schwamm,Putzlappen/spugne,spugna/éponges|hh|bag:sponge|3 pcs|2.40|e:Germany|none|Plant sponges~compostable;Classic sponges~scratchy side;Copper cloth~lasts longer||
binbags|bin bags,rubbish bags,garbage bags/Abfallsäcke,Kehrichtsäcke,Züri-Sack/sacchi della spazzatura,sacchetti/sacs poubelle|hh|box:binbag|10 pcs|2.90|c:Zurich|none|Recycled bags~35 litres;Compost bags~for food scraps;Large bags~60 litres||
foil|foil,aluminium foil,baking paper,cling film/Alufolie,Backpapier,Frischhaltefolie/carta da forno,pellicola,alluminio/papier cuisson,film alimentaire|hh|box:foil|20 m|2.60|e:Germany|none|Baking paper~compostable;Beeswax wrap~use it for a year;Recycled foil~same strength||
candles|candles,candle/Kerzen/candele/bougies|hh|box:candle|4 pcs|4.90|c:Bern|none|Rapeseed candles~no palm oil;Beeswax candles~smell of honey;Tea lights~small||
batteries|batteries,battery/Batterien/pile,batterie/piles|hh|box:battery|4 pcs|5.90|e:Germany|none|Rechargeable~500 times;AA batteries~standard;AAA batteries~small||
shampoo|shampoo,conditioner/Shampoo/shampoo,balsamo/shampooing|hh|plastic:hair::#E4DDF3|250 ml|4.60|c:Basel area|none|Shampoo~gentle;Solid shampoo~no bottle;Anti-dandruff~stronger||
showergel|shower gel,soap,body wash,!nivea/Duschgel,Seife/bagnoschiuma,sapone/gel douche,savon|hh|block:soap|100 g|2.90|c:Basel area|none|Solid soap~no bottle;Shower gel~foams more;Sensitive~no perfume||
toothpaste|toothpaste,!colgate/Zahnpasta/dentifricio/dentifrice|hh|tube:tooth|75 ml|3.40|c:Basel area|none|Mint~fresh;Sensitive~gentler;Tooth tabs~no tube||
nappies|nappies,diapers,!pampers/Windeln/pannolini/couches|hh|bag:baby|40 pcs|9.90|e:Germany|none|Eco nappies~less plastic;Classic nappies~extra dry;Washable nappies~for years||
catfood|cat food/Katzenfutter/cibo per gatti/nourriture pour chat|hh|can:cat|400 g|1.80|c:Thurgau|none|With chicken~popular;With trout~fish lovers;Dry food~keeps longer||
dogfood|dog food,dog biscuits,dog treats/Hundefutter/cibo per cani/nourriture pour chien|hh|can:dog|400 g|2.20|c:Thurgau|none|With beef~popular;With insects~less land;Dry food~keeps longer||
flowers|flowers,tulips,roses,bouquet/Blumen,Tulpen,Rosen/fiori,tulipani/fleurs,tulipes,roses|hh|bunch:flowers|1 bunch|7.90|c:Seeland|none|Seasonal bouquet~mixed;Tulips~from Swiss greenhouses;Dried flowers~last for months||
dragonfruit|dragon fruit,dragonfruit,pitaya/Drachenfrucht/frutto del drago,pitaya/fruit du dragon|fv|loose:dragonfruit|1 pc|4.50|f:Vietnam|fruit|White dragon fruit~mild;Red dragon fruit~sweeter;Yellow dragon fruit~sweetest|half a fruit|d7 t70
passionfruit|passion fruit,passionfruit,maracuja/Passionsfrucht,Maracuja/frutto della passione,maracuja/fruit de la passion|fv|loose:passionfruit|3 pcs|2.95|f:Colombia|fruit|Purple passion fruit~tart, fragrant;Maracuja~milder;Granadilla~very sweet|1 passion fruit|d10 t71
papaya|papaya/Papaya/papaya/papaye|fv|loose:papaya|1 pc|4.20|f:Brazil|fruit|Papaya~sweet;Small papaya~for one;Green papaya~for salad|half a papaya|d4 t70
lychees|lychees,lychee,litchi/Litschi,Litchi/litchi/litchis|fv|punnet:lychee|250 g|4.20|f:Madagascar|fruit|Lychees~sweet, floral;Rambutan~milder;Longan~like melon|5 lychees|d7 t71
rhubarb|rhubarb/Rhabarber/rabarbaro/rhubarbe|fv|bunch:rhubarb|500 g|2.90|c:Seeland|fruit|Red rhubarb~milder;Green rhubarb~more tart;Young rhubarb~tender|1 stalk|d6
quinces|quinces,quince/Quitten,Quitte/cotogne,mele cotogne/coings,coing|fv|loose:pear:#E0BE3A|1 kg|4.60|c:Thurgau|fruit|Pear quinces~milder;Apple quinces~aromatic;Small quinces~for jelly|half a quince|d30
currants|redcurrants,currants,blackcurrants,gooseberries,!cranberries,!cranberry/Johannisbeeren,Cassis,Stachelbeeren/ribes,uva spina/groseilles,cassis|fv|punnet:grapes:#C7313B|250 g|4.50|c:Thurgau|berry|Redcurrants~tart;Blackcurrants~strong~grapes:#3F2F52;Gooseberries~sweet and tart~grapes:#A9B950|a handful|d3
chard|chard,swiss chard/Krautstiel,Mangold/coste,bietole/bettes,côtes de bette|fv|bunch:chard|500 g|2.60|c:Seeland|veg|White chard~mild;Rainbow chard~earthy;Baby chard~tender|2 handfuls|d5
radicchio|radicchio,red chicory,trevisano/Radicchio,Cicorino,Trevisano/radicchio,trevisana/trévise|fv|loose:cabbage:#93375C,#6A2142|1 pc|2.80|e:Veneto|veg|Chioggia~bitter;Trevisano~milder;Castelfranco~delicate|a quarter|d10
endive|endives,endive,chicory/Chicorée,Chicoree/indivia,cicoria belga/endives,endive|fv|loose:endive|500 g|2.95|c:Vaud|veg|White endives~mildly bitter;Red endives~softer;Small endives~for salad|1 endive|d10
kohlrabi|kohlrabi/Kohlrabi/cavolo rapa/chou-rave,colrave|fv|loose:kohlrabi|1 pc|1.40|c:Thurgau|veg|Green kohlrabi~mild;Purple kohlrabi~nuttier~kohlrabi:#A77BB0,#A77BB0;Young kohlrabi~tender|half a kohlrabi|d14
turnips|turnips,turnip/Räben,Herbstrüben/!rape,rapa bianca/navets,navet|fv|loose:turnip|500 g|2.20|c:Seeland|veg|White turnips~mild;Young turnips~sweeter;Large turnips~for soup|1 turnip|d14
parsnips|parsnips,parsnip/Pastinaken,Pastinake/pastinaca/panais|fv|loose:carrot:#E9DAB2|500 g|3.20|c:Thurgau|veg|Parsnips~sweet, nutty;Young parsnips~milder;Large parsnips~for soup|1 parsnip|d21
wildgarlic|wild garlic/Bärlauch/aglio orsino/ail des ours|fv|bunch:spinach|1 bunch|2.40|c:Thurgau|taste|Wild garlic~fresh;Young leaves~milder;With buds~stronger||d3
coriander|coriander,cilantro/Koriander/coriandolo/coriandre|fv|bunch:parsley|1 bunch|1.80|c:Ticino|taste|Fresh coriander~citrusy;With roots~for curry;Potted coriander~lasts longer||d5
chives|chives/Schnittlauch/erba cipollina/ciboulette|fv|bunch:chives|1 bunch|1.50|c:Seeland|taste|Chives~mild;Garlic chives~stronger;Potted chives~lasts longer||d6
dill|dill/Dill/aneto/aneth|fv|bunch:dill|1 bunch|1.60|c:Seeland|taste|Dill~fresh;Dill flowers~for pickles;Potted dill~lasts longer||d5
sage|sage/Salbei/salvia/sauge|fv|bunch:sage|1 bunch|1.80|c:Ticino|taste|Garden sage~warm;Small-leaf sage~milder;Potted sage~lasts longer||d8
thyme|thyme,oregano/Thymian,Oregano/timo,origano/thym,origan|fv|bunch:thyme|1 bunch|1.80|c:Ticino|taste|Thyme~fine;Oregano~for pizza;Lemon thyme~fresh||d10
guacamole|guacamole/Guacamole/guacamole/guacamole|fv|tub:avocado|200 g|3.90|f:Peru|veg|Guacamole~mild;Spicy guacamole~hot;Chunky guacamole~fresher|2 spoons|d3 t68
bagels|bagels,bagel/Bagels/bagel/bagels|br|bag:bagel|4 pcs|3.60|c:Seeland|bread|Sesame bagels~toasty;Plain bagels~mild;Wholemeal bagels~nuttier|1 bagel|d3
donuts|donuts,donut,doughnuts/Donuts,Berliner/ciambelle,krapfen,bomboloni/donuts,beignets|br|box:donut|4 pcs|4.80|c:Seeland|sweet|Glazed donuts~sweet;Jam donuts~fruity;Sugar donuts~plain|half a donut|d2 t70
muffins|muffins,muffin,cupcakes,brownies,brownie/Muffins,Brownies/muffin/muffins|br|box:muffin|4 pcs|4.90|c:Seeland|sweet|Blueberry muffins~fruity;Chocolate muffins~richer;Brownies~dense|half a muffin|d4 t74
flatbread|pita,pita bread,flatbread,naan/Pitabrot,Fladenbrot,Naan/pane pita/pain pita|br|bag:pita|6 pcs|2.90|c:Zurich|bread|Wholemeal pita~nutty;White pita~soft;Naan~softer|1 pita|d5
focaccia|focaccia/Focaccia/focaccia/focaccia|br|sleeve:focaccia|300 g|3.90|c:Ticino|bread|Rosemary focaccia~fragrant;Olive focaccia~savoury;Plain focaccia~salty|1 piece|d2
gorgonzola|gorgonzola,blue cheese,roquefort/Gorgonzola,Blauschimmelkäse,Roquefort/gorgonzola/roquefort,fromage bleu|da|cheese:bluecheese|150 g|3.90|e:Piedmont|softc|Sweet gorgonzola~creamy;Aged gorgonzola~spicy;Swiss blue~milder~bluecheese~c:Thurgau|a small piece|d14 t72
halloumi|halloumi,grilling cheese/Halloumi,Grillkäse/halloumi,formaggio da griglia/halloumi|da|tray:halloumi|200 g|4.60|c:Emmental|softc|Swiss grilling cheese~mild;Halloumi~salty, squeaky;Herb grilling cheese~savoury|2 slices|d40 t73
goatcheese|goat cheese,goat’s cheese/Ziegenkäse/caprino,formaggio di capra/fromage de chèvre,chèvre|da|tray:goatlog|150 g|4.90|c:Ticino|softc|Fresh goat cheese~mild;Aged goat cheese~stronger;Goat cheese with herbs~savoury|a small piece|d14 t76
mascarpone|mascarpone/Mascarpone/mascarpone/mascarpone|da|tub:swirl|250 g|2.90|c:Ticino|butter|Mascarpone~creamy;Light mascarpone~lighter;Lemon mascarpone~fresh|1 spoon|d14 t70
cottagecheese|cottage cheese/Hüttenkäse/fiocchi di latte/cottage cheese|da|tub:swirl|200 g|1.80|c:Emmental|yog|Cottage cheese~mild;With chives~savoury;Low-fat cottage cheese~lighter|half a tub|d10
kefir|kefir,!ayran,!lassi/Kefir/kefir/kéfir|da|bottle:cow::#F6F3EA|500 ml|1.95|c:Appenzell|yog|Kefir~fresh;Berry kefir~sweeter;Goat kefir~stronger|1 glass|d14
tiramisu|tiramisu,tiramisù/Tiramisu/tiramisù/tiramisu|da|tray:tiramisu|250 g|4.90|c:Ticino|sweet|Classic tiramisu~coffee;Berry tiramisu~fruity;Lemon tiramisu~fresh|a small piece|d5 t70
pudding|pudding,flan,panna cotta,!custard/Pudding,Flan,Caramelköpfli,Panna cotta/budino,panna cotta/flan,crème caramel|da|pot:pudding|150 g|1.40|c:Appenzell|sweet|Caramel flan~classic;Vanilla pudding~mild;Chocolate pudding~richer|1 small pot|d14 t70
lamb|lamb,lamb chops/Lamm,Lammkoteletts,Gigot/agnello/agneau,gigot|mf|tray:chop|400 g|13.90|c:Graubünden|meat|Lamb chops~tender;Leg of lamb~for Sunday;Lamb mince~for meatballs|1 chop|d2 t61
veal|veal,escalopes,schnitzel/Kalbfleisch,Kalbsschnitzel,Schnitzel,Plätzli/vitello,scaloppine/veau,escalopes|mf|tray:steak|300 g|15.90|c:Bern|meat|Veal escalopes~tender;Breaded schnitzel~crisp;Veal stew~for slow cooking|1 small escalope|d2 t59
turkey|turkey,turkey breast/Trutenbrust,Truthahn/tacchino/dinde|mf|tray:chicken|300 g|7.20|c:Fribourg|meat|Turkey breast~lean;Turkey escalopes~quick;Minced turkey~for burgers|1 small fillet|d2 t67
duck|duck,duck breast,goose/Ente,Entenbrust,Gans/anatra,petto d’anatra,oca/canard,magret|mf|tray:steak|350 g|14.50|e:France|meat|Duck breast~juicy;Duck legs~for slow cooking;Smoked duck~for salad|half a breast|d3 t60
venison|venison,game/Wild,Hirsch,Reh,Hirschpfeffer/selvaggina,cervo/gibier,cerf|mf|tray:steak|300 g|16.90|c:Graubünden|meat|Venison steak~lean, tender;Venison stew~hearty;Roe deer~finer|1 small steak|d3 t68
mortadella|mortadella,cold cuts,lyoner/Mortadella,Lyoner,Aufschnitt,Fleischkäse/mortadella,affettati/mortadelle,charcuterie|mf|tray:mortadella|150 g|2.95|c:Zurich|proc|Lyoner~mild;Mortadella~with pistachio;Meat loaf~hearty|3 slices|d7 t62
chorizo|chorizo,merguez/Chorizo,Merguez/chorizo/chorizo,merguez|mf|tray:sausage:#A5382A|200 g|4.90|c:Ticino|proc|Chorizo~paprika;Merguez~hot;Mild chorizo~softer|a small piece|d20 t62
seabass|sea bass,sea bream/Wolfsbarsch,Dorade/branzino,orata/bar,loup de mer,dorade|mf|tray:fish|400 g|12.90|e:Greece|fish|Sea bass~delicate;Sea bream~firmer;Sea bass fillets~no bones|1 fillet|d2 t70
mussels|mussels,clams,seafood/Miesmuscheln,Muscheln,Meeresfrüchte/cozze,vongole,frutti di mare/moules,palourdes,fruits de mer|mf|net:mussel|1 kg|8.90|e:Netherlands|fish|Mussels~need no feed at all;Clams~sweeter;Mixed seafood~for pasta|1 small bowl|d2 t82
calamari|calamari,squid,octopus/Tintenfisch,Calamares,Oktopus/calamari,polpo,seppia/calamars,poulpe|mf|tray:calamari|250 g|7.90|e:Spain|fish|Squid rings~tender;Octopus~firmer;Cuttlefish~sweeter|1 small bowl|d2 t67
lobster|lobster,crab,crayfish/Hummer,Krabben,Krebs/astice,aragosta,granchio/homard,crabe|mf|tray:lobster|400 g|24.90|e:France|fish|Lobster~sweet;Crab~delicate~crab;Crayfish~mild|half a lobster|d1 t58
oysters|oysters,oyster/Austern/ostriche,ostrica/huîtres,huître|mf|net:oyster|6 pcs|14.90|e:France|fish|Oysters~salty, fresh;Flat oysters~nuttier;Small oysters~milder|6 oysters|d2 t84
caviar|caviar,fish roe/Kaviar/caviale/caviar|mf|flatcan:caviar|50 g|39.00|c:Bern|fish|Swiss caviar~buttery;Trout roe~fruity;Lumpfish roe~salty|1 spoon|d20 t66
edamame|edamame,soybeans,soya beans,soy/Edamame,Sojabohnen/edamame,soia/edamame,soja|fz|pouch:peas|300 g|3.80|c:Zurich|pulse|Swiss edamame~mild;Shelled edamame~quick;Salted edamame~as a snack|2 handfuls|d200
dumplings|dumplings,gyoza,dim sum/Gyoza,Teigtaschen/gyoza,ravioli al vapore/gyoza,raviolis vapeur|fz|bag:dumpling|300 g|5.90|c:Zurich|starch|Vegetable gyoza~fresh;Chicken gyoza~savoury;Prawn dumplings~sweeter|6 dumplings|d200
springrolls|spring rolls,spring roll/Frühlingsrollen/involtini primavera/rouleaux de printemps,nems|fz|box:springroll|300 g|4.90|c:Zurich|snack|Vegetable spring rolls~crisp;Chicken spring rolls~savoury;Mini spring rolls~for guests|2 rolls|d200
ricepaper|rice paper/Reispapier/carta di riso/papier de riz|pr|bag:wrap|200 g|2.60|f:Vietnam|starch|Rice paper~neutral;Brown rice paper~nuttier;Small sheets~for starters|3 sheets|d500
capers|capers/Kapern/capperi/câpres|ti|jar:caper::#8FA25A|100 g|3.20|e:Sicily|taste|Capers in salt~strong;Capers in vinegar~sharper;Caper berries~milder||d500
sundried|sun-dried tomatoes,sundried tomatoes,antipasti/getrocknete Tomaten,Antipasti/pomodori secchi,antipasti/tomates séchées|ti|jar:plumtomato::#B5482E|190 g|4.60|e:Puglia|snack|Sun-dried, in oil~soft;Sun-dried, dry~more intense;Mixed antipasti~varied|3 pieces|d300
anchovies|anchovies,anchovy/Sardellen,Anchovis/acciughe,alici/anchois|ti|jar:fish::#C9985F|80 g|3.60|e:Sicily|taste|Anchovies in oil~savoury;In salt~stronger;Marinated~milder||d300
saffron|saffron/Safran/zafferano/safran|ti|box:saffron|1 g|9.90|c:Valais|taste|Saffron threads~floral;Ground saffron~quick;Saffron from Mund~rare||d700
tahini|tahini,sesame paste/Tahini,Sesampaste/tahina,tahin/tahini,tahin|ti|jar:seeds::#D8C39E|300 g|4.90|e:Greece|nut|Light tahini~creamy;Dark tahini~stronger;Whole sesame~nuttier|1 spoon|d300
harissa|harissa,curry paste,chilli paste,sambal/Harissa,Currypaste,Sambal/harissa,pasta di curry/harissa,pâte de curry|ti|tube:chilli|70 g|2.40|f:Tunisia|taste|Harissa~hot;Red curry paste~aromatic;Sambal~very hot||d300
miso|miso,miso paste/Miso,Misopaste/miso/miso|ti|jar:soup::#B07A42|300 g|5.40|f:Japan|taste|Light miso~mild;Dark miso~stronger;Swiss miso~made in Zurich~soup~c:Zurich||d400
wasabi|wasabi,horseradish/Wasabi,Meerrettich/wasabi,rafano/wasabi,raifort|ti|tube:basilpesto|43 g|3.20|e:Germany|taste|Horseradish~sharp;Wasabi~sharper;Creamy horseradish~milder||d300
kimchi|kimchi/Kimchi/kimchi/kimchi|ti|jar:cabbage:#EBB27C,#D5743F:#C8502F|300 g|6.40|c:Zurich|veg|Kimchi~spicy;Mild kimchi~less hot;White kimchi~no chilli|2 spoons|d120
sauerkraut|sauerkraut/Sauerkraut/crauti/choucroute|ti|pouch:cabbage:#EFE9B8,#D8CF93|500 g|2.60|c:Thurgau|veg|Raw sauerkraut~crunchy;Cooked sauerkraut~softer;With juniper~aromatic|2 spoons|d40
nori|nori,seaweed/Nori,Algen/alghe,alga nori/algues,nori|ti|pouch:nori|25 g|3.90|f:Japan|taste|Nori sheets~toasted;Wakame~for soup;Seaweed snack~salty||d300
salsa|salsa,salsa dip/Salsa-Dip,Tacosauce/salsa messicana/salsa mexicaine|ti|jar:chilli::#C23A2E|300 g|3.20|e:Spain|taste|Mild salsa~fruity;Hot salsa~hotter;Green salsa~fresher||d200
maplesyrup|maple syrup,agave syrup,agave/Ahornsirup,Agavendicksaft,Birnel/sciroppo d’acero,sciroppo d’agave/sirop d’érable|bb|bottle:maple::#A5652A|250 ml|7.90|c:Thurgau|sweet|Swiss pear syrup~fruity~pear;Maple syrup~like caramel~maple~f:Canada;Agave syrup~neutral~drop~f:Mexico|1 small spoon|d500
stevia|stevia,sweetener/Stevia,Süssstoff/stevia,dolcificante/stévia,édulcorant|bb|box:sugar|100 g|4.20|c:Basel area|taste|Stevia~no sugar;Birch sugar~mild;Sweetener tablets~for coffee||d700
cornflour|cornflour,cornstarch/Maizena,Speisestärke/maizena,amido di mais/maïzena,fécule|bb|box:corn|250 g|1.90|c:Basel area|flour|Corn starch~neutral;Potato starch~glossy;Thickener~quick||d700
gelatine|gelatine,gelatin,agar/Gelatine,Agar-Agar/gelatina,colla di pesce/gélatine,agar-agar|bb|box:jelly|20 g|1.80|c:Basel area|taste|Agar, from seaweed~plant-based;Gelatine sheets~classic;Gelatine powder~quick||d700
raisins|raisins,sultanas,dried fruit/Rosinen,Sultaninen,Dörrobst/uvetta,uva passa,frutta disidratata/raisins secs,fruits secs|sw|bag:grapes:#6B4636|250 g|2.80|e:Greece|snack|Sultanas~mild;Dark raisins~stronger;Dried apricots~tart~apricot|a small handful|d300
proteinbar|protein bar,protein bars,cereal bar,granola bar/Proteinriegel,Müesliriegel,Riegel/barretta proteica,barrette/barre protéinée,barre de céréales|sw|box:granola|3 pcs|3.90|c:Bern|snack|Oat and nut bar~hearty;Protein bar~filling;Fruit bar~sweeter|1 bar|d150
kombucha|kombucha/Kombucha/kombucha/kombucha|dr|bottle:tealeaf::#DDAA5C|330 ml|3.60|c:Bern|soft|Green tea kombucha~fresh;Ginger kombucha~spicy~ginger;Berry kombucha~fruity|1 small glass|d60 t78
smoothie|smoothie,smoothies,fruit smoothie,!true fruits,!innocent/Smoothie,Smoothies,Frucht-Smoothie/frullato,smoothie/smoothie|dr|bottle:mango::#E7A23A|750 ml|6.20|e:Spain|soft|Mango smoothie~sweet;Berry smoothie~tart~raspberry;Green smoothie~fresh~kiwi|two fingers|d7 t74
greensmoothie|green smoothie,!small smoothie/grüner Smoothie/frullato verde/smoothie vert|dr|bottle:kiwi::#5E9A3C|250 ml|2.90|e:Spain|soft|Apple and spinach~fresh;Kiwi and pear~sweeter;Cucumber and mint~less sweet|1 small glass|d7 t76
icedtea|iced tea,ice tea/Eistee/tè freddo/thé froid|dr|carton:tealeaf|1 l|1.60|c:Zurich|soft|Herbal iced tea~less sweet;Lemon iced tea~fresh;Peach iced tea~sweeter|1 small glass|d200 t76
syrup|syrup,cordial/Sirup,Holundersirup/sciroppo,sciroppo di sambuco/sirop|dr|bottle:raspberry::#B8324E|500 ml|4.90|c:Thurgau|soft|Raspberry syrup~fruity;Elderflower syrup~floral;Grenadine~sweeter|1 spoon in water|d400 t80
tonic|tonic water,tonic,ginger ale,ginger beer/Tonic,Ginger Ale/acqua tonica/eau tonique,ginger ale|dr|slim:lime|4 pcs|4.80|e:Germany|soft|Tonic water~bitter;Ginger ale~spicy~ginger;Light tonic~less sugar|1 small glass|d400 t68
vodka|vodka/Wodka/vodka/vodka|dr|bottle:potato::#E3ECF2|700 ml|24.90|c:Zurich|alc|Swiss potato vodka~soft;Wheat vodka~neutral;Vodka with herbs~aromatic|1 small glass|d900 t72
whisky|whisky,whiskey,bourbon/Whisky/whisky/whisky|dr|bottle:wheat::#C98A3C|700 ml|39.90|c:Appenzell|alc|Swiss single malt~mild;Scotch~smoky;Bourbon~sweeter|1 small glass|d900 t71
rum|rum/Rum/rum/rhum|dr|bottle:sugar::#8F5428|700 ml|28.90|f:Brazil|alc|White rum~light;Dark rum~like caramel;Spiced rum~spicier|1 small glass|d900 t60
aperitif|aperitif,spritz,bitter,!aperol,!aperol spritz,!campari/Aperitif,Spritz/aperitivo,bitter/apéritif,spritz|dr|bottle:orange::#E8702A|700 ml|16.90|e:Veneto|alc|Orange bitter~bittersweet;Vermouth~herbal~grapes;Alcohol-free bitter~same taste|1 glass|d900 t70
deodorant|deodorant,deo/Deo,Deodorant/deodorante/déodorant|hh|plastic:leafdrop::#DDEBE3|50 ml|3.90|c:Basel area|none|Refillable deodorant~fresh;Deodorant stick~mild;Unscented~no perfume||
suncream|sun cream,sunscreen/Sonnencreme/crema solare/crème solaire|hh|tube:sun|200 ml|9.90|c:Basel area|none|Factor 50~for the mountains;Factor 30~lighter;For children~gentler||
pads|pads,tampons,sanitary pads/Binden,Tampons/assorbenti,tamponi/serviettes hygiéniques,tampons|hh|box:cotton|20 pcs|3.20|e:Germany|none|Organic cotton~soft;Classic~extra dry;Washable~for years||
wipes|wipes,wet wipes,baby wipes/Feuchttücher/salviette,salviettine/lingettes|hh|pouch:tissue|80 pcs|1.90|e:Germany|none|Plant fibre~compostable;Sensitive~no perfume;Washable cloths~for years||
razors|razors,razor,razor blades/Rasierer,Rasierklingen/rasoio,lamette/rasoir,lames de rasoir|hh|box:razor|4 pcs|6.90|e:Germany|none|Refill blades~fits most;Safety razor~for years;Disposable razors~light||
cottonpads|cotton pads,cotton wool/Wattepads,Watte/dischetti di cotone,cotone/cotons|hh|bag:cotton|80 pcs|1.60|e:Greece|none|Organic cotton~soft;Washable pads~for years;Large pads~thicker||
softener|fabric softener,softener/Weichspüler/ammorbidente/adoucissant|hh|jug:flowers|1 l|3.90|c:Basel area|none|Vinegar softener~no perfume;Flower softener~scented;Concentrate~smaller bottle||
charcoal|charcoal,barbecue coal/Grillkohle,Holzkohle/carbonella,carbone/charbon de bois|hh|paper:coal|2.5 kg|7.90|c:Bern|none|Swiss beech charcoal~lasts long;Briquettes~even heat;Coconut charcoal~less smoke||
lightbulbs|light bulbs,light bulb,bulb/Glühbirnen,Glühbirne,LED-Lampe/lampadine,lampadina/ampoules,ampoule|hh|box:bulb|2 pcs|7.90|e:Germany|none|LED, warm white~15 years;LED, daylight~brighter;Small socket~for lamps||
magazine|newspaper,magazine/Zeitung,Zeitschrift/giornale,rivista/journal,magazine|hh|sleeve:paper|1 pc|3.90|c:Zurich|none|Newspaper~recycled paper;Magazine~thicker paper;Crosswords~for the train||
plants|plant,plants,houseplant,orchid/Pflanze,Topfpflanze,Orchidee/pianta,orchidea/plante,orchidée|hh|sleeve:plant|1 pc|8.90|c:Seeland|none|House plant~easy care;Orchid~flowers for months;Kitchen herbs~to eat||
plasters|plasters,band aids,!vitamins,!first aid kit/Pflaster/cerotti,cerotto/pansements|hh|box:plaster|20 pcs|3.60|e:Germany|none|Cotton plasters~breathe;Waterproof~for swimming;For children~colourful||
toothbrush|toothbrush,toothbrushes/Zahnbürste/spazzolino/brosse à dents|hh|box:toothbrush|1 pc|3.40|c:Basel area|none|Wooden toothbrush~no plastic;Soft toothbrush~gentler;Children’s toothbrush~small head||
matches|matches/Streichhölzer,Zündhölzer/fiammiferi/allumettes|hh|box:matches|3 boxes|1.80|c:Bern|none|Matches~Swiss wood;Long matches~for candles;Storm matches~for outside||
babyfood|baby food,baby puree/Babynahrung,Babybrei/omogeneizzato,omogeneizzati,pappa/petit pot,nourriture pour bébé|bb|jar:carrot::#E79A4B|125 g|1.90|c:Thurgau|none|Carrot puree~mild;Apple puree~sweet~apple;Pumpkin puree~soft~pumpkin||d400
catlitter|cat litter/Katzenstreu,Katzensand/lettiera,lettiera per gatti/litière|hh|bag:cat|5 l|5.90|c:Bern|none|Wood litter~compostable;Clay litter~fine;Straw litter~light||
nuggets|chicken nuggets,nuggets/Chicken Nuggets,Pouletnuggets/crocchette di pollo,crocchette/nuggets de poulet|fz|bag:nuggets|500 g|6.90|c:Fribourg|meat|Chicken nuggets~crisp;Plant nuggets~no meat;Wholegrain crust~nuttier|5 nuggets|d300 t68
vegancheese|vegan cheese,plant-based cheese/veganer Käse/formaggio vegano/fromage végan,fromage végétal|da|block:halloumi|150 g|4.90|c:Thurgau|softc|Vegan cheese~mild;Vegan feta~salty;Cashew cheese~nutty|a slice|d30 t82
`;
  const SECTIONS = { fv: "Fruit & veg", br: "Bread", da: "Dairy", mf: "Meat & fish", fz: "Frozen", pr: "Pasta & rice", ti: "Tins & sauces", bb: "Breakfast & baking", sw: "Sweets & snacks", dr: "Drinks", ct: "Coffee & tea", hh: "Household", se: "Seasonal" };

  // ---------- diet: how much is a good amount ----------
  // Swiss dietary recommendations for adults (BLV and SGE). p = one portion, g = its weight, f = how often, grp = its place on the plate.
  const DIET = {
    veg: { grp: "veg", g: 120, p: "120 g", f: "one of your 3 vegetables a day", tip: "Gone soft? It still makes a good soup." },
    sprout: { grp: "veg", g: 10, p: "10 g", f: "a topping, next to your 3 vegetables a day", tip: "Keep them dry in the fridge and rinse them before you eat them." },
    leaf: { grp: "veg", g: 120, p: "120 g", f: "one of your 3 vegetables a day", tip: "Wrap it in a damp cloth in the fridge and eat it first." },
    fruit: { grp: "fruit", g: 120, p: "120 g", f: "one of your 2 fruits a day", tip: "A brown spot is fine: cut it out, eat the rest." },
    berry: { grp: "fruit", g: 120, p: "120 g", f: "one of your 2 fruits a day", tip: "Wash them just before you eat them. Freeze what is left." },
    starch: { grp: "starch", g: 60, p: "60 g, uncooked", f: "with one or two meals a day", tip: "Cook it with the lid on. Leftovers make tomorrow’s lunch." },
    flakes: { grp: "starch", g: 60, p: "60 g", f: "a good breakfast", tip: "Add fruit instead of sugar." },
    bread: { grp: "starch", g: 100, p: "100 g", f: "with one or two meals a day", tip: "Freeze half of it in slices. Toast it straight from frozen." },
    potato: { grp: "starch", g: 250, p: "250 g", f: "with one or two meals a day", tip: "Keep them dark and cool, away from onions." },
    milk: { grp: "dairy", g: 200, p: "2 dl", f: "2–3 portions of dairy a day", tip: "Past its date? Smell and taste it first. It is often still good." },
    yog: { grp: "protein", g: 180, p: "180 g", f: "2–3 portions of dairy a day", tip: "Past its date? Smell and taste it first. It is often still good." },
    hard: { grp: "protein", g: 30, p: "30 g", f: "2–3 portions of dairy a day", tip: "A dry end is fine: grate it over pasta." },
    softc: { grp: "protein", g: 60, p: "60 g", f: "2–3 portions of dairy a day", tip: "Take out only what you eat. The rest stays cold." },
    pulse: { grp: "protein", g: 60, p: "60 g, uncooked", f: "at least once a week", tip: "Good for you and for the planet. Cook double and freeze half." },
    tofu: { grp: "protein", g: 120, p: "120 g", f: "as your protein of the day", tip: "Press it dry, then fry it until golden." },
    egg: { grp: "protein", g: 110, p: "2–3 eggs", f: "as your protein of the day", tip: "Not sure? A fresh egg sinks in water." },
    meat: { grp: "protein", g: 110, p: "110 g", f: "2–3 times a week at most", tip: "Eat it within two days, or freeze it in portions." },
    proc: { grp: "protein", g: 110, p: "a few slices", f: "counts as meat: 2–3 times a week at most", tip: "Use a little for taste, not as the main thing." },
    fish: { grp: "protein", g: 110, p: "110 g", f: "as your protein of the day", tip: "Eat fresh fish today or tomorrow." },
    nut: { grp: "extra", g: 25, p: "25 g", f: "a small handful a day", tip: "Keep them in a closed jar, away from light." },
    oil: { grp: "extra", g: 10, p: "10 g", f: "2 tablespoons of oil a day", tip: "Make one of the two rapeseed oil." },
    butter: { grp: "extra", g: 10, p: "10 g", f: "once a day at most", tip: "A little goes a long way." },
    sweet: { grp: "treat", g: 20, p: "20 g", f: "once a day at most", tip: "Take one portion out and put the rest away." },
    snack: { grp: "treat", g: 20, p: "20 g", f: "once a day at most", tip: "Put a handful in a bowl and close the bag." },
    soft: { grp: "treat", g: 200, p: "2 dl", f: "once a day at most", tip: "Half juice, half water tastes just as good." },
    alc: { grp: "treat", g: 200, p: "1 glass", f: "not every day", tip: "A glass of water next to it helps." },
    water: { grp: "drink", g: 300, p: "1 glass", f: "1–2 litres a day", tip: "Tap water is just as good, with no bottle." },
    hot: { grp: "drink", g: 8, p: "1 cup", f: "in moderation, because of the caffeine", tip: "Boil only the water you need." },
    protein: { grp: "protein", g: 30, p: "30 g", f: "only if your meals lack protein", tip: "Beans, eggs or yoghurt do the same job." },
    flour: { grp: "extra", g: 60, p: "60 g", f: "when you bake", tip: "Keep it dry, in a closed jar." },
    taste: { grp: "extra", g: 0, p: "to taste", f: "as much as you like", tip: "Adds flavour, so you need less salt." },
    none: null,
  };

  // ---------- products on a shelf ----------
  const COLORS = ["#4A8C5C", "#C8463D", "#1F8A8A", "#A8834F", "#3A5FA0", "#7A4E7E", "#B9821B", "#2E4374", "#7C8B3A", "#C4684A"];
  const BRANDS = {
    fv: ["Seeblick", "Rheinfeld", "Lindenhof", "Feldgrün", "Orto Quieto", "Thurgarten"], br: ["Backhaus Au", "Dorfbeck", "Steinofen Ost", "Kornblume"],
    da: ["Alpe Säntis", "Molki Au", "Latteria Alta", "Weidegut", "Cremosa"], mf: ["Hof Lindenau", "Bergweide", "Wiesental", "Talhof"],
    fz: ["Frostfeld", "Polarküche", "Nordfrost", "Winterkorb"], pr: ["Campo Alto", "Grano Lento", "Pastificio Lago", "Alpenkorn", "Mezzodì"],
    ti: ["Olio Sereno", "Orto Chiaro", "Cucina Nove", "Vorrat & Co", "Levantina"], bb: ["Mühle Au", "Kornhof", "Morgenrot", "Frühstück Nord"],
    sw: ["Cacao Lento", "Knuspergut", "Nussberg", "Dolce Nord"], dr: ["Klarbach", "Hopfengrund", "Vigna Quieta", "Obstpresse"],
    ct: ["Altura", "Teeberg", "Casa Bruno", "Röstwerk Ost"], hh: ["Klarwasch", "Waldweich", "Reinblick", "Hausgut"], se: ["Dorfladen", "Marktkorb", "Allerlei", "Vorrat & Co"], fish: ["Seefang", "Klarfjord", "Hafenkorb", "Stillwasser"],
  };
  const PACKTXT = { loose: ["loose, no packaging", 97], net: ["net, little plastic", 78], punnet: ["cardboard tray", 82], bunch: ["paper band", 92], sleeve: ["paper bag, recyclable", 90], paper: ["paper, recyclable", 88], box: ["cardboard, recyclable", 85], carton: ["carton", 76], eggbox: ["recycled cardboard", 90], bottle: ["glass, recyclable", 74], wine: ["glass, recyclable", 72], jar: ["glass jar, recyclable", 76], can: ["steel tin, recyclable", 64], flatcan: ["steel tin, recyclable", 62], slim: ["aluminium can, recyclable", 60], plastic: ["recycled PET", 58], jug: ["recycled plastic", 56], pouch: ["thin plastic bag", 58], bag: ["thin plastic bag", 60], pot: ["plastic pot", 48], tub: ["plastic tub", 48], tray: ["plastic tray", 44], block: ["paper wrap", 84], bar: ["paper wrap", 84], tube: ["aluminium tube", 62], rolls: ["thin plastic wrap", 62], cheese: ["plastic wrap", 50], plain: ["paper bag, recyclable", 88] };
  const CHEAPPACK = { loose: "bag", net: "bag", punnet: "tray", bunch: "pouch", sleeve: "bag", paper: "bag", box: "bag", bottle: "plastic", jar: "tub", carton: "plastic", block: "tub" };
  const SWISS = { Thurgau: 45, Rheintal: 25, Appenzell: 20, Seeland: 170, "St. Gallen": 10, Zurich: 85, Emmental: 175, Bern: 200, Fribourg: 230, Vaud: 290, Valais: 310, Ticino: 240, Graubünden: 110, Lucerne: 140, Aargau: 120, "Basel area": 165, Wauwil: 150, "Lake Constance": 15 };
  const FAR = { Emilia: 520, Lombardy: 330, Piedmont: 440, Veneto: 450, Liguria: 480, Lazio: 860, Campania: 1050, Puglia: 1200, Calabria: 1400, Sicily: 1600, Sardinia: 1100, Provence: 720, France: 680, Alsace: 240, Germany: 420, Austria: 300, Spain: 1500, Greece: 1900, Netherlands: 820, Poland: 1100, Norway: 1900, Tunisia: 1500, Canada: 6200, Mexico: 9700, Ecuador: 10000, Peru: 10500, Brazil: 9300, "Costa Rica": 9100, "Ivory Coast": 5200, Ghana: 5300, India: 7200, "Sri Lanka": 8200, Vietnam: 9600, Japan: 9500, Colombia: 9000, Honduras: 9300, Madagascar: 8300, Argentina: 11500, Atlantic: 4000 };
  const km = (n) => n.toString().replace(/\B(?=(\d{3})+$)/g, ",") + " km";
  function rng(seed) { let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const LEVELS = ["top shelf", "eye level", "bottom shelf"]; // the cheaper one stands at the bottom, as in real shops
  const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));

  const FOODS = {}, ORDERED = [];
  const parseArt = (s) => { const [k, g, a, fill] = s.split(":"); return { k, g, a: a ? (a.includes(",") ? a.split(",") : a) : undefined, o: fill ? (k === "jar" ? { fill, cap: "#8D97A5" } : { glass: fill }) : undefined }; };
  CAT.trim().split("\n").forEach((line) => {
    const [id, names, sect, art, size, price, org, diet, kinds, portion, extra = ""] = line.split("|");
    const langs = names.split("/").map((l) => l.split(",").map((x) => x.trim()).filter(Boolean));
    const x = Object.fromEntries((extra.match(/[a-z]\d+/g) || []).map((q) => [q[0], +q.slice(1)]));
    const f = { id, name: langs[0][0], langs, sect, art: parseArt(art), size, price: +price, org: org.split(":"), diet, portion, days: x.d ?? null, t: x.t ?? null,
      kinds: (kinds || "").split(";").filter(Boolean).map((k) => { const [n, taste, g, org] = k.split("~"); return { n, taste, g, org: org && org.split(":") }; }) };
    FOODS[id] = f; ORDERED.push(f);
  });

  const PLANT = /plant|vegan|veggie|tofu|tempeh|seitan|falafel|hummus|soya|soy |oat|almond|coconut|cashew|rice drink|insect/i;
  function waterText(f, w, kind) {
    const k = w >= 82 ? 0 : w >= 62 ? 1 : 2;
    if (PLANT.test(kind.n + " " + f.name) && f.sect !== "bb") return ["rain-fed, no irrigation", "drip irrigation", "irrigated, in a dry region"][k];
    if (f.diet === "fish") return (/tuna|anchov|lobster|crab|squid|perch|cod|sardine/i.test(kind.n) ? ["caught in clean open water", "caught in open water", "caught far out at sea"] : ["clean open water", "water reused on the farm", "high water use"])[k];
    if (f.sect === "da" || f.sect === "mf") return ["animals on rain-fed pasture", "mostly rain-fed feed", "needs a lot of water"][k];
    if (["hh", "se", "dr"].includes(f.sect) || (f.diet === "taste" && f.sect !== "fv")) return ["little water to make", "some water to make", "a lot of water to make"][k];
    return ["rain-fed, no irrigation", "drip irrigation", "irrigated, in a dry region"][k];
  }
  // The shelf for one food: the same word always gives the same products.
  // 0 = Point's pick · 1 = another taste, just as good · 2 = the same thing, cheaper · 3 = one more taste
  const SHELVES = {};
  // A few shelves are longer, so that a scanned product has a real place among many (points below the best one)
  const WIDE = { olives: [88, 0, 5, 9, 16, 24, 30, 37, 43, 49], penne: [86, 0, 4, 9, 13, 19, 24, 31], groundcoffee: [79, 0, 3, 6, 12, 17, 21, 27, 33] };
  function shelf(f) {
    if (SHELVES[f.id]) return SHELVES[f.id];
    const pin = PIN[f.id], wide = WIDE[f.id], r = rng("point" + f.id), br = BRANDS[f.sect === "mf" && f.diet === "fish" ? "fish" : f.sect].slice().sort(() => r() - 0.5).filter((b) => !pin || b !== pin.b);
    const top = wide ? wide[0] : pin ? Math.round(pin.d.reduce((a, b) => a + b, 0) / 4) : clamp((f.t || 85) + r() * 7 - 2, 55, 94);
    const kinds = f.kinds.length ? f.kinds : [{ n: f.name.charAt(0).toUpperCase() + f.name.slice(1), taste: "classic" }];
    const plan = [[kinds[0], 0, 1.06, f.art.k], [kinds[1] || kinds[0], -(2 + Math.floor(r() * 3)), 1.02 + r() * 0.2, f.art.k], [kinds[0], -(14 + Math.floor(r() * 9)), 0.62 + r() * 0.12, CHEAPPACK[f.art.k] || f.art.k], [kinds[2] || kinds[0], -(8 + Math.floor(r() * 7)), 1.1 + r() * 0.3, f.art.k]];
    if (wide) plan.splice(0, 4, ...wide.slice(1).map((off, i) => [kinds[i % kinds.length], -off, 1.55 - i * 0.11, i > 5 ? CHEAPPACK[f.art.k] || f.art.k : f.art.k]));
    const cols = COLORS.slice().sort(() => r() - 0.5), pl = rng("place" + f.id), num = Math.floor(pl() * 80), lv = Math.floor(pl() * 2), at = Math.floor(pl() * 6), maxE = 76 + Math.floor(pl() * 21), maxW = 74 + Math.floor(pl() * 23); let base = top, first = null;
    const list = plan.map(([kind, off, pf, k], i) => {
      const org = kind.org || f.org, avg = clamp(base + off, 38, 95), place = i === 2 && org[0] === "c" && f.sect !== "hh" ? (["da", "mf"].includes(f.sect) ? "Austria" : "Germany") : org[1] || "Seeland";
      const dist = SWISS[place] || FAR[place] || 900, transport = pin && !i ? pin.d[3] : clamp(dist < 400 ? 98 - dist / 14 : dist < 2100 ? 80 - dist / 55 : 42 - dist / 900, 14, 98);
      const pack = clamp((PACKTXT[k] || ["", 70])[1] + r() * 6 - 3, 30, 99);
      const left = avg * 4 - transport - pack; let energy = clamp(left / 2 + (r() - 0.5) * 14, 26, maxE); const water = clamp(left - energy, 22, maxW); energy = clamp(left - water, 26, maxE);
      const d = pin && !i ? { energy: pin.d[0], water: pin.d[1], pack: pin.d[2], transport: pin.d[3] } : { energy, water, pack, transport };
      if (wide) for (let n = 0; n < 900 && Math.round(avg4(d) * 4) !== avg * 4; n++) { const x = ["energy", "water", "pack", "transport"][n % 4], v = d[x] + Math.sign(avg * 4 - avg4(d) * 4); if (v >= 12 && v <= 97) d[x] = v; } // exactly the points above
      else if (!i) base = Math.min(top, Math.round(avg4(d))); else while (Math.round(avg4(d)) >= Math.round(avg4(first))) d.energy -= 2; // nothing ever stands above Point’s pick
      if (!i) first = d;
      const why = [["transport", "Transport", dist < 400 ? `${km(dist)}, from ${place}` : dist < 2100 ? `${km(dist)} ${dist > 700 && r() > 0.5 ? "by rail" : "by truck"}, from ${place}` : `${km(dist)} by ship, from ${place}`],
        ["pack", "Packaging", (PACKTXT[k] || ["recyclable"])[0]], ["energy", "Energy", `${d.energy}% renewable`], ["water", "Water", waterText(f, d.water, kind)]]
        .sort((a, b) => d[b[0]] - d[a[0]]).slice(0, 3).map(([, t, v]) => [t, v]);
      const g = kind.g ? parseArt("x:" + kind.g) : { g: f.art.g, a: f.art.a }, b = pin && !i ? pin.b : br[i % br.length];
      const art = { k, g: g.g, a: g.a, c: pin && !i ? pin.c : cols[i] === (pin && pin.c) ? cols[5] : cols[i], b, o: inside(f, g.g), choc: /dark|85|70%/i.test(kind.n) ? "#3E261A" : undefined };
      return { id: f.id + i, b, n: kind.n, taste: kind.taste || "", pk: f.size + (k === "loose" ? ", loose" : ""), pr: pin && !i ? pin.pr : Math.max(0.5, Math.round((pin ? pin.pr : f.price) * pf * 20) / 20), qty: pin && pin.qty, d, why, art,
        h: f.sect === "fv" && k === "loose" ? "number " + (11 + ((num + i * 7) % 80)) : LEVELS[wide ? (lv + i + Math.floor(i / 6)) % 3 : i === 2 ? 2 : (lv + i) % 3], col: 1 + ((at + [1, 4, 3, 5, 0, 2][i % 6]) % 6) };
    });
    // Illustrative: on about half of the shelves, one product calls itself green and shows no proof for it (about 4 in 10 new foods make such a claim,
    // 4 in 10 of these claims come without evidence, 4 products on a shelf). It costs 0 to 16% more than Point’s pick, 8% on average: the price
    // difference measured for environmental claims on 210,515 US foods launched from 2012 to 2024 (7.9%).
    const gr = rng("claim" + f.id), has = gr() < 0.5 || f.id === "olives", q = list[wide ? 4 : 3], say = CLAIMS[Math.floor(gr() * CLAIMS.length)], more = gr() * 0.16;
    if (has && q) { q.claim = say; q.pr = Math.round(list[0].pr * (1 + more) * 20) / 20; }
    return (SHELVES[f.id] = list);
  }
  const CLAIMS = ["eco-friendly", "climate-friendly", "good for the planet", "nature-friendly", "sustainable"];
  const PIN = {
    broccoliseeds: { b: "Kornhof", c: "#4A8C5C", pr: 1.8, d: [90, 93, 88, 93], qty: 30 }, radishseeds: { b: "Kornhof", c: "#7A4E7E", pr: 1.9, d: [89, 92, 88, 93], qty: 40 },
    pasta: { b: "Campo Alto", c: "#4A8C5C", pr: 2.95, d: [92, 81, 88, 74] }, oranges: { b: "Sicilia Viva", c: "#B9821B", pr: 3.95, d: [88, 84, 98, 78] }, apples: { b: "Seeblick", c: "#4A8C5C", pr: 3.4, d: [90, 88, 99, 96] },
    oliveoil: { b: "Olio Sereno", c: "#5F7A35", pr: 9.8, d: [94, 92, 85, 81] }, tomatoes: { b: "Rheinfeld", c: "#4A8C5C", pr: 4.2, d: [90, 74, 98, 97] }, milk: { b: "Alpe Säntis", c: "#3A5FA0", pr: 1.85, d: [74, 66, 90, 92] },
    coffee: { b: "Altura", c: "#6B3F2D", pr: 8.9, d: [78, 66, 80, 48] }, yoghurt: { b: "Alpe Säntis", c: "#3A5FA0", pr: 2.4, d: [78, 70, 92, 92], qty: 500 }, oatdrink: { b: "Avenalp", c: "#A8834F", pr: 2.6, d: [84, 92, 76, 92], qty: 1000 },
    oatflour: { b: "Avenalp", c: "#A8834F", pr: 3.2, d: [86, 90, 86, 94], qty: 500 }, bananas: { b: "Finca Verde", c: "#1F8A8A", pr: 2.9, d: [82, 74, 97, 38], qty: 6 }, bakingsoda: { b: "Alpina Back", c: "#2E4374", pr: 1.95, d: [80, 88, 90, 86], qty: 250 },
    bakingpowder: { b: "Alpina Back", c: "#C8463D", pr: 1.2, d: [82, 90, 88, 86], qty: 85 }, proteinpowder: { b: "Alpe Säntis", c: "#7A4E7E", pr: 22.9, d: [78, 84, 74, 92], qty: 450 },
  };
  const JAM = { apricot: "#E79A3C", peach: "#EBA557", plum: "#5E2F50", cherry: "#8E1F2F", blueberry: "#3F3361", fig: "#7A4650", orange: "#E8932F", mandarin: "#E8932F", lemon: "#E9C64A", raspberry: "#BE2F4B", strawberry: "#B92F3E", apple: "#D9A85A", quince: "#DE9A4E", rhubarb: "#C9566B", grapes: "#4B2B4E", mango: "#E9A23A", kiwi: "#8EAF3F" };
  const inside = (f, g) => (f.id.startsWith("jam") && JAM[g] ? { ...f.art.o, fill: JAM[g] } : f.art.o); // jam has the colour of its fruit
  const avg4 = (d) => (d.energy + d.water + d.pack + d.transport) / 4;

  // ---------- understanding a word ----------
  const norm = (x) => String(x).toLowerCase().replace(/[’`´]/g, "'").replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9' -]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();
  const EMOJI = { "🍎": "apples", "🍏": "apples", "🍐": "pears", "🍌": "bananas", "🍊": "mandarins", "🍋": "lemons", "🍉": "watermelon", "🍇": "grapes", "🍓": "strawberries", "🫐": "blueberries", "🍒": "cherries", "🍑": "peaches", "🥭": "mangoes", "🍍": "pineapple", "🥝": "kiwis", "🥥": "coconut", "🍅": "tomatoes", "🥑": "avocados", "🍆": "aubergine", "🥔": "potatoes", "🥕": "carrots", "🌽": "corn", "🌶️": "chillies", "🌶": "chillies", "🫑": "peppers", "🥒": "cucumber", "🥬": "lettuce", "🥦": "broccoli", "🧄": "garlic", "🧅": "onions", "🍄": "mushrooms", "🥜": "peanuts", "🌰": "nuts", "🍞": "bread", "🥐": "croissants", "🥖": "baguette", "🥨": "pretzels", "🧀": "cheese", "🥚": "eggs", "🍳": "eggs", "🧈": "butter", "🥓": "bacon", "🥩": "steak", "🍗": "chicken", "🍖": "chicken", "🌭": "sausages", "🍔": "burgers", "🍟": "fries", "🍕": "pizza", "🍝": "spaghetti", "🍜": "noodles", "🍚": "rice", "🍣": "salmon", "🐟": "fish", "🍤": "shrimps", "🦐": "shrimps", "🍦": "ice cream", "🍨": "ice cream", "🍪": "cookies", "🎂": "cake", "🍰": "cake", "🍫": "chocolate", "🍬": "candy", "🍿": "popcorn", "🍯": "honey", "🥛": "milk", "☕": "coffee", "☕️": "coffee", "🍵": "green tea", "🧃": "juice", "🥤": "cola", "🍺": "beer", "🍷": "red wine", "🍾": "prosecco", "💧": "water", "🧻": "toilet paper", "🧼": "soap", "🧽": "sponges", "💐": "flowers", "🌷": "flowers", "🕯️": "candles", "🔋": "batteries" };
  const SKIP = /^(organic|bio|biologico|biologica|biologique|biologische?r?|fresh|frische?r?|fresco|fresca|freschi|frais|fraiche|ripe|big|small|large|little|some|a|an|the|of|my|few|couple|un|una|uno|il|la|le|lo|i|gli|les|des|du|de|di|ein|eine|der|die|das|paar|good|nice|best|cheap|swiss|local|box|pack|packs|packet|bag|bags|bottle|bottles|can|cans|tin|tins|jar|jars|bunch|kg|g|gr|l|dl|cl|ml|x|pcs|stk|stuck)$/;
  const TAIL = /^(zero|light|diet|classic|original|max|mini|family|xl|on|with|for|from|in|without|no|and|the|vine|free|salad|cooking|baking|kids|breakfast|dinner|lunch|tonight|me|us|please|mit|fur|ohne|aus|per|con|senza|pour|avec|sans)$/;
  const forms = (w) => { const s = new Set([w]); if (w.length > 3) { if (/ies$/.test(w)) s.add(w.slice(0, -3) + "y"); if (/(oes|ches|shes|sses|xes)$/.test(w)) s.add(w.slice(0, -2)); if (/s$/.test(w) && !/ss$/.test(w)) s.add(w.slice(0, -1)); else s.add(w + "s"); } return [...s]; };
  const core = (n) => n.replace(/\b(?:d'|di |de |du |des |del |della |dell'|dei |degli |delle |al |allo |alla |all'|ai |alle |au |aux |a la |a l')/g, "").replace(/\s+/g, " ").trim();
  const INDEX = new Map(), BARE = new Map(), ALIAS = [];
  ORDERED.forEach((f, fi) => f.langs.forEach((l, li) => l.forEach((a, ai) => {
    const hidden = a[0] === "!", label = hidden ? a.slice(1) : a, n = norm(label);
    ALIAS.push({ f, n, label, hidden, li, ai, fi }); if (!INDEX.has(n)) INDEX.set(n, f); if (!BARE.has(core(n))) BARE.set(core(n), f);
  })));
  ALIAS.forEach((a) => forms(a.n).forEach((w) => { if (!INDEX.has(w)) INDEX.set(w, a.f); }));
  function dist(a, b, max) { // edits between two words, swapped letters count once
    if (Math.abs(a.length - b.length) > max) return 99;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; let best = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); best = Math.min(best, c[j]); } if (best > max) return 99; p2 = p; p = c; }
    return p[b.length];
  }
  const memo = new Map();
  function find(word) {
    const key = String(word); if (memo.has(key)) return memo.get(key);
    const hit = look(key); memo.set(key, hit); return hit;
  }
  function look(word) {
    for (const [e, n] of Object.entries(EMOJI)) if (word.includes(e)) return INDEX.get(norm(n));
    const full = norm(word); if (!full) return null;
    if (INDEX.has(full)) return INDEX.get(full);
    const pair = /^(.+?) (?:d'|di |de |du |des |del |della |dell'|al |allo |alla |all'|ai |alle |au |aux |a la |a l')(.+)$/.exec(full);
    if (pair) { if (BARE.has(core(full))) return BARE.get(core(full)); const h = pair[1].split(" ").filter((w) => !SKIP.test(w)).join(" "); for (const w of forms(h)) if (INDEX.has(w)) return INDEX.get(w); }
    let ws = full.replace(/\b(x\d+|\d+x|\d+([.,]\d+)?)\b/g, " ").replace(/\b\d+(kg|g|l|dl|cl|ml)\b/g, " ").split(" ").filter(Boolean);
    const bare = ws.filter((w) => !SKIP.test(w)); if (bare.length) ws = bare;
    const q = ws.join(" "); if (!q) return null;
    for (const w of forms(q)) if (INDEX.has(w)) return INDEX.get(w);
    const before = /^(.{3,}?) (?:with|without|for|on|in|from|mit|ohne|fur|auf|aus|vom|von|con|senza|per|avec|sans|pour) /.exec(full); if (before) { const h = look(before[1]); if (h) return h; }
    // the thing itself comes last in English and German ("strawberry yoghurt"), first in Italian and French ("latte intero")
    let best = null;
    ALIAS.forEach((a) => {
      if (a.n.length < 3) return;
      const n = a.n, end = q.endsWith(" " + n) || forms(n).some((x) => q.endsWith(" " + x)), start = q.startsWith(n + " ") || forms(n).some((x) => q.startsWith(x + " "));
      const tail = start ? q.slice(n.length).trim().split(" ").slice(0) : [], okTail = start && (a.li >= 2 || tail.every((t, i) => i > 0 && TAIL.test(tail[0]) ? true : TAIL.test(t)));
      const glued = a.li === 1 && n.length >= 4 && !q.includes(" ") && q.endsWith(n) && q !== n;
      const sc = end ? 300 + n.length : okTail ? 200 + n.length : start && a.li === 1 ? 150 + n.length : glued ? 100 + n.length : 0;
      if (sc && (!best || sc > best.sc)) best = { sc, f: a.f };
    });
    if (best) return best.f;
    if (q.length >= 4) { // a typing slip
      const max = q.length >= 8 ? 2 : 1; let b = null;
      ALIAS.forEach((a) => { if (a.n.length < 4 || a.n[0] !== q[0]) return; const d = dist(q, a.n, max); if (d <= max && (!b || d < b.d)) b = { d, f: a.f }; });
      if (b) return b.f;
    }
    return null;
  }
  // nobody has drawn it yet: a plain paper bag with the word on it
  function unknown(word) {
    const id = "x:" + norm(word).replace(/ /g, "_"); if (FOODS[id]) return FOODS[id];
    const label = String(word).trim().slice(0, 28), r = rng(id), n = label.charAt(0).toUpperCase() + label.slice(1);
    return (FOODS[id] = { id, name: label.toLowerCase(), langs: [[label]], sect: "se", art: { k: "plain", g: "", o: { word: label.length > 16 ? label.slice(0, 14) + "…" : label } }, size: "1 pc", price: 2 + Math.round(r() * 140) / 20, org: ["c", ["Thurgau", "Zurich", "Bern", "Lucerne"][Math.floor(r() * 4)]], diet: "none", portion: "", days: null, t: 76 + Math.floor(r() * 12), kinds: [{ n, taste: "the usual one" }, { n: n + ", another kind", taste: "a little different" }, { n: n + ", small pack", taste: "to try it first" }] });
  }
  // ---------- which kind of it ----------
  // "smoked salmon" and "skyr" name one kind of a food: that kind comes first. "plum jam" has no kind yet: it becomes one.
  // Only food words and describing words may name a product. A brand name never does, because the scores here are made up.
  const SAY = new Set(("smoked raw dried frozen canned tinned chopped diced peeled sliced grated whole ground minced salted unsalted sweet sour spicy hot mild roasted grilled marinated fat low skimmed semi sugar gluten lactose vegan vegetarian veggie plant baby mini thick thin long short round crunchy smooth creamy soft hard firm yellow green red black white brown purple orange pink blue golden wild young mature aged plain natural greek turkish italian french spanish japanese thai indian mexican german american birthday summer winter christmas easter seedless pitted stuffed filled mixed cold instant extra virgin double strong dark crispy homemade rustic lean boneless skinless iced sparkling still mulled seeded spelt rye wholemeal wholegrain wholewheat multigrain barley buffalo " +
    "dunkel dunkle dunkles hell helle rot rote roter rotes grun grune gruner gelb gelbe weiss weisse schwarz schwarze getrocknet getrocknete gerieben geriebener gehackt gehackte gesalzen gesalzene ungesalzen mild scharf suss susse sauer klein kleine gross grosse reif reife mager vegan vegane nature natur " +
    "rosso rossa rossi rosse verde verdi giallo gialla gialli gialle bianco bianca bianchi bianche nero nera neri nere secco secca secchi secche affumicato affumicata integrale integrali dolce piccante grattugiato magro intero scremato misto mista crudo cotto stagionato naturale " +
    "rouge rouges vert verte verts vertes jaune jaunes blanc blanche blancs noir noire noirs sec seche fume fumee complet complete entier doux sucre sale cru cuit").split(" "));
  const FOODWORD = new Map(); ALIAS.forEach((a) => { if (!a.hidden && !a.n.includes(" ")) forms(a.n).forEach((w) => FOODWORD.has(w) || FOODWORD.set(w, a.f)); });
  const BROAD = new Set("cheese,hard cheese,soft cheese,swiss cheese,meat,beef,fish,berries,fruit,fruits,fruit salad,vegetable,vegetables,veggies,veg,salad,herbs,nuts,snacks,juice,oil,dessert,drinks,spirits,candy,cereal,cereals,seafood,game,cold cuts,seeds,protein,ice,loaf,frozen fruit,frozen veg".split(","));
  const FLAVOUR = new Set("yoghurt greekyoghurt jam icecream orangejuice applejuice herbaltea tea kombucha tonic syrup icedtea smoothie babyfood chewinggum".split(" ")); // the pack shows the flavour
  const HUE = { "#8DBB47": /^(green|grune?r?|verdi?|vertes?|verts)$/, "#C8372F": /^(red|rote?r?s?|ross[oaie]|rouges?)$/, "#F0B52C": /^(yellow|golden|gelbe?r?|giall[oaie]|jaunes?)$/, "#EE8A2E": /^(orange)$/, "#6B3F7D": /^(purple|violett?e?|viola)$/, "#9A6232": /^(brown|rye|dark|dunkle?s?|wholemeal|wholegrain|integrali?|complet)$/ };
  function variant(f, k, id) {
    if (FOODS[id]) return FOODS[id];
    const own = f.art.g + (f.art.a ? ":" + [].concat(f.art.a).join(",") : ""), kinds = f.kinds.map((x) => (x.g ? x : { ...x, g: own })), first = typeof k === "number" ? kinds[k] : { ...kinds[0], g: own, ...k }, a = parseArt("x:" + first.g);
    return (FOODS[id] = { ...f, id, name: first.n.toLowerCase(), art: { ...f.art, g: a.g, a: a.a, o: inside(f, a.g) }, org: first.org || f.org, kinds: [first, ...kinds.slice(typeof k === "number" ? 0 : 1).filter((x) => x !== first)] });
  }
  function get(word) {
    const f = find(word); if (!f) return unknown(word);
    if (!f.kinds.length) return f;
    const n = norm(word), main = new Set(f.langs.flatMap((l) => norm(l[0] || "").split(" ").flatMap(forms)));
    const said = n.replace(/\b(x\d+|\d+x|\d+([.,]\d+)?(kg|g|l|dl|cl|ml)?)\b/g, " ").split(" ").filter((w) => w.length > 2 && !SKIP.test(w) && !forms(w).some((x) => main.has(x)));
    if (!said.length) return f;
    const hits = f.kinds.map((k) => { const ks = new Set(norm(k.n).split(" ").flatMap(forms)); return said.filter((w) => forms(w).some((x) => ks.has(x))).length; }), i = hits.indexOf(Math.max(...hits));
    if (hits[i]) return i ? variant(f, i, f.id + "." + i) : f;
    const other = ALIAS.find((a) => a.f === f && a.n === n);
    if (BROAD.has(n) || (other && (other.li || other.hidden)) || !said.every((w) => SAY.has(w) || FOODWORD.has(w))) return f;
    const t = String(word).replace(/(^|\s)(x\d+|\d+x|\d+([.,]\d+)?\s*(kg|g|l|dl|cl|ml|x)?)(?=\s|$)/gi, " ").replace(/\s+/g, " ").trim().replace(/^((a|an|some|the|my|few|of|organic|bio|fresh|swiss)\s+)+/i, "").slice(0, 28), label = t.charAt(0).toUpperCase() + t.slice(1);
    const fl = FLAVOUR.has(f.id) && said.map((w) => FOODWORD.get(w)).find((x) => x && x !== f && ["fv", "sw", "ct"].includes(x.sect));
    // "green apples" are drawn green, if that drawing can change colour
    const hue = f.kinds.some((k) => k.g && k.g.startsWith(f.art.g + ":#")) && said.map((w) => Object.keys(HUE).find((h) => HUE[h].test(w))).find(Boolean);
    const g = fl ? fl.art.g + (fl.art.a ? ":" + [].concat(fl.art.a).join(",") : "") : hue ? f.art.g + ":" + hue : "";
    return variant(f, { n: label, ...(g ? { g } : {}) }, f.id + "." + norm(label).replace(/ /g, "_"));
  }
  const POPULAR = ["bananas", "milk", "eggs", "bread", "tomatoes", "avocados", "spaghetti", "coffee", "chocolate", "gruyere", "apples", "yoghurt", "carrots", "salmon", "redwine", "toiletpaper", "lettuce", "potatoes", "chickenbreast", "butter", "rice", "cherrytomatoes", "lemons", "oliveoil"];
  const pop = new Map(POPULAR.map((id, i) => [id, i]));
  function suggest(text, have = [], n = 7) {
    const q = norm(text), skip = new Set(have), out = [], seen = new Set();
    const push = (_, label) => { const f = get(label); if (seen.has(f.id) || skip.has(f.id)) return; seen.add(f.id); out.push({ id: f.id, label }); };
    if (!q) { POPULAR.forEach((id) => out.length < n && push(FOODS[id], FOODS[id].name)); return out; }
    const raw = String(text).toLowerCase().trim(), accents = raw !== q;
    const rank = (a) => { const pre = a.n.startsWith(q), mid = a.n.includes(" " + q); if (!pre && !mid) return 99; return (accents && a.label.toLowerCase().startsWith(raw) ? -3 : 0) + (a.n === q ? 0 : a.li === 0 ? (pre ? 1 : 2) : pre ? 3 : 4) + (a.f.sect === "hh" ? 1.5 : 0) + (a.ai ? 0.4 : 0) - (pop.has(a.f.id) ? 0.6 : 0); };
    ALIAS.filter((a) => !a.hidden).map((a) => [rank(a), a]).filter(([k]) => k < 90).sort((x, y) => x[0] - y[0] || (pop.get(x[1].f.id) ?? 99) - (pop.get(y[1].f.id) ?? 99) || x[1].n.length - y[1].n.length).forEach(([, a]) => out.length < n && push(a.f, a.label));
    return out;
  }
  const PACKICON = new Set(["carton", "bottle", "wine", "plastic", "jug", "can", "flatcan", "slim", "jar", "pot", "tub", "tube", "rolls", "plain", "block"]), INPACK = new Set(["bakingsoda", "bakingpowder", "proteinpowder", "stock", "proteinbar", "catlitter", "cocoa"]); // known by their pack
  const icon = (id, label) => { const f = FOODS[id]; if (!f) return ""; return PACKICON.has(f.art.k) || INPACK.has(id) || !root.FoodArt.has(f.art.g) ? root.FoodArt.pack({ ...f.art, c: COLORS[rng(id)() * COLORS.length | 0], b: "" }, label) : root.FoodArt.food(f.art.g, f.art.a, label); };

  const known = (w) => INDEX.has(norm(w));
  root.Food = { FOODS, ORDERED, known, SECTIONS, DIET, COLORS, find, unknown, shelf, suggest, icon, norm, rng, get };
})(typeof window !== "undefined" ? window : globalThis);
