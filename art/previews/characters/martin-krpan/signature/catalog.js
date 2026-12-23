// Display copy for the collection. Opponents intentionally have no base stats or ranks.
// Names, effects and prices follow src/game.js, src/journey.js and data/world.json.
const opponents = [
  {
    "id": "skrat",
    "name": "Škrat",
    "subtitle": "Močvirski nagajivec",
    "lore": "Škrati se v pripovedkah skrivajo v gozdovih, hišah in rudnikih. Eni čuvajo skrite zaklade, drugi ljudem ponagajajo.",
    "tactics": "Med trstjem se najprej pokaže rdeča kapa. Škrat ima v roki kramp, a napade z zobmi.",
    "moves": [
      [
        "Ugriz",
        "Iz trstja plane na enega junaka."
      ]
    ]
  },
  {
    "id": "vesca",
    "name": "Vešča",
    "subtitle": "Luč na razpotju",
    "lore": "V ljudskih pripovedih se ponoči nad močvirji prikazujejo luči. Popotnika zavedejo, da zgreši pot.",
    "tactics": "Po dveh urokih pride na vrsto Zli pogled. Takrat lahko eden od junakov zaspi.",
    "moves": [
      [
        "Urok",
        "Z urokom zadene enega junaka."
      ],
      [
        "Zli pogled",
        "Uspava junaka."
      ]
    ]
  },
  {
    "id": "perkmandeljc",
    "name": "Perkmandeljc",
    "subtitle": "Varuh rudnika",
    "lore": "Pod Peco naj bi živel jamski škrat v rdečem suknjiču in zelenih hlačah. Včasih je rudarjem ponagajal, včasih jih je posvaril pred nesrečo.",
    "tactics": "Ko udari s krampom, se s stropa vsuje kamenje. Zasutih črk nekaj časa ne moreš uporabiti.",
    "moves": [
      [
        "Kramp",
        "S krampom udari enega junaka."
      ],
      [
        "Zasutje",
        "Začasno zaklene do štiri črke."
      ]
    ]
  },
  {
    "id": "pesjan",
    "name": "Pesjan",
    "subtitle": "Lovec na stezi",
    "lore": "V nekaterih pripovedih je pesjan človek s pasjo glavo. Na tej poti ima podobo divjega psa s kosmato rjavo dlako.",
    "tactics": "Po dveh ugrizih se potuhne in pripravi na Lov. Njegov naslednji skok je močnejši od navadnega ugriza.",
    "moves": [
      [
        "Ugriz",
        "Ugrizne enega junaka."
      ],
      [
        "Lov",
        "S skokom zadene vso družino."
      ]
    ]
  },
  {
    "id": "vila",
    "name": "Vodna vila",
    "subtitle": "Vladarica valov",
    "lore": "Vodne vile iz pripovedk se kopajo med ločjem in pojejo na bregovih rek. Nekatere človeku pomagajo, druge ga zvabijo v nevarnost.",
    "tactics": "Po vsakem valu se voda razlije čez spodnjo vrsto mreže. Za naslednjo besedo poišči črke višje.",
    "moves": [
      [
        "Val",
        "Z valom zadene enega junaka."
      ],
      [
        "Poplava",
        "Začasno zalije spodnjo vrsto črk."
      ]
    ]
  },
  {
    "id": "mora",
    "name": "Mora",
    "subtitle": "Nočna prikazen",
    "lore": "Pripovedovali so, da mora ponoči sede spečemu na prsi in mu vzame sapo. Spomin nanjo živi v izrazu »nočna mora«.",
    "tactics": "Med napadoma se prikrade uspavanka. Speči junak nekaj časa ne more napasti.",
    "moves": [
      [
        "Dušenje",
        "Enemu junaku vzame sapo."
      ],
      [
        "Uspavanka",
        "S pesmijo uspava junaka."
      ]
    ]
  },
  {
    "id": "volkodlak",
    "name": "Volkodlak",
    "subtitle": "Volk z razpotja",
    "lore": "V zgodbi iz okolice Sodražice se človek zvečer povalja v kotanji na razpotju in se spremeni v volka.",
    "tactics": "Vsaka beseda, ki jo v bitki ponoviš, ga okrepi. Poskusi vsakič sestaviti novo.",
    "moves": [
      [
        "Zobje",
        "Z zobmi rani enega junaka."
      ],
      [
        "Hrani se s ponovitvijo",
        "Ponovljene besede ga okrepijo."
      ]
    ]
  },
  {
    "id": "mladic",
    "name": "Zmajev mladič",
    "subtitle": "Zmaj iz podzemlja",
    "lore": "Voda iz kraških izvirov je včasih na plano prinesla človeške ribice. Nekoč so jih ljudje imeli za zmajeve mladiče.",
    "tactics": "Mladič pod Predjamskim gradom s taco dvigne oblak prahu. Prah prekrije črke in za nekaj časa prepreči njihovo uporabo.",
    "moves": [
      [
        "Ugriz",
        "Ugrizne enega junaka."
      ],
      [
        "Jamski prah",
        "Zakrije do štiri črke."
      ]
    ]
  },
  {
    "id": "povodni",
    "name": "Povodni mož",
    "subtitle": "Gospod Ljubljanice",
    "lore": "V Prešernovi baladi je neznanec na plesu zavrtel Urško. Plesala sta vse hitreje, dokler nista izginila v Ljubljanici.",
    "tactics": "Po dveh objemih se voda zavrti. Vrtinec te izzove, da rešiš križanko.",
    "moves": [
      [
        "Objem vode",
        "Z vodnim tokom stisne junaka."
      ],
      [
        "Vrtinec",
        "Pred družino postavi križanko."
      ]
    ]
  },
  {
    "id": "lintvern",
    "name": "Lintvern",
    "subtitle": "Zmaj z gradu",
    "lore": "V pripovedkah živijo zmaji v izvirih in jezerih. Ime Lintvern nosi tudi presihajoči izvir pri Vrhniki. V igri zmaj straži Ljubljanski grad.",
    "tactics": "Ko mu ostane polovica zdravja, pokliče zmajčke in napada hitreje. Takrat se njegovim napadom pridruži še Zmajeva uganka.",
    "moves": [
      [
        "Kremplji",
        "Zareže v enega junaka."
      ],
      [
        "Topot",
        "Strese družino in mrežo črk."
      ],
      [
        "Ognjeni dih",
        "Ožge junake in črke."
      ],
      [
        "Zmajeva uganka",
        "Zaklene mrežo s križanko."
      ]
    ]
  },
  {
    "id": "zmajcek",
    "name": "Zmajček",
    "subtitle": "Grajski pomočnik",
    "lore": "Pripovedka o izviru Lintvern povezuje zmaja in njegove mladiče z vodo. Grajski zmajček v igri namesto vode prinaša iskre.",
    "tactics": "V bitki prileti na pomoč Lintvernu. Po dveh ugrizih iz gobčka švignejo iskre.",
    "moves": [
      [
        "Ugriz",
        "Ugrizne enega junaka."
      ],
      [
        "Iskre",
        "Iskre zadenejo vse junake."
      ]
    ]
  },
  {
    "id": "jaga-baba",
    "name": "Jaga baba",
    "subtitle": "Preizkušnja v gozdu",
    "lore": "Jaga baba v vzhodnoslovanskih pravljicah potuje v možnarju in z metlo briše svoje sledi. Popotniku lahko pomaga ali mu naloži težko nalogo.",
    "tactics": "V Trnovskem gozdu si prehod prislužiš z besedami. Po dveh sunkih s tolkačem Jaga baba raztrese pepel.",
    "moves": [
      [
        "Sunek s tolkačem",
        "S tolkačem udari junaka."
      ],
      [
        "Pepelna koprena",
        "S pepelom zakrije do štiri črke."
      ]
    ]
  },
  {
    "id": "crni-pes",
    "name": "Črni pes",
    "subtitle": "Duh iz megle",
    "lore": "V istrski pripovedki iz Klunov se čarovnik spremeni v črnega psa. Nasproti mu stoji beli pes, v katerega se je spremenil Kresnik.",
    "tactics": "Na Ljubljanskem barju ga izda le jantarno oko. Po dveh ugrizih se skrije v meglo in skoči iz nje.",
    "moves": [
      [
        "Ugriz",
        "Iz megle ugrizne enega junaka."
      ],
      [
        "Skok iz megle",
        "Iz megle plane na vso družino."
      ]
    ]
  }
];
const items = [
  {
    "id": "perunova-sekira",
    "name": "Perunova sekira",
    "price": 60,
    "kind": "relic",
    "when": "passive",
    "effect": "Vsi udarci junakov +15 %.",
    "tip": "Moč sekire prejme vsa družina. Učinek velja pri vsakem udarcu, tudi ko beseda sproži več veščin."
  },
  {
    "id": "svarogovo-kladivo",
    "name": "Svarogovo kladivo",
    "price": 45,
    "kind": "relic",
    "when": "passive",
    "effect": "Vsako bitko začneš z 8 točkami ščita.",
    "tip": "Ščit prevzame del škode pred prvo rano. Ob začetku nove bitke se znova pojavi."
  },
  {
    "id": "velesov-rog",
    "name": "Velesov rog",
    "price": 40,
    "kind": "relic",
    "when": "passive",
    "effect": "Zlatniki iz bitk in skrinj +50 %.",
    "tip": "Rog deluje na zlatnike iz bitk in skrinj. Dodatno zlato lahko porabiš pri naslednjem krošnjarju."
  },
  {
    "id": "mokosino-vreteno",
    "name": "Mokošino vreteno",
    "price": 45,
    "kind": "relic",
    "when": "passive",
    "effect": "Zagovor se polni 30 % hitreje.",
    "tip": "Ko sestavljaš besede, se zagovor hitreje napolni. Spremljaj merilnik med bitko."
  },
  {
    "id": "stribogova-piscal",
    "name": "Stribogova piščal",
    "price": 50,
    "kind": "relic",
    "when": "passive",
    "effect": "Sovražniki napadajo 15 % počasneje.",
    "tip": "Med sovražnikovimi napadi imaš več časa za sestavljanje besed."
  },
  {
    "id": "dazbogov-kolut",
    "name": "Dažbogov kolut",
    "price": 50,
    "kind": "relic",
    "when": "passive",
    "effect": "Besede s šestimi ali več črkami +25 %.",
    "tip": "Prištej vse črke v besedi. Že šest jih zadostuje, da kolut okrepi udarec."
  },
  {
    "id": "zlatorogova-roza",
    "name": "Zlatorogova roža",
    "price": 55,
    "kind": "relic",
    "when": "passive",
    "effect": "Enkrat na poti junak preživi smrtni udarec z eno točko zdravja.",
    "tip": "Roža se sproži le enkrat na poti. Junak ostane na nogah, a je še vedno hudo ranjen."
  },
  {
    "id": "alatir",
    "name": "Kamen Alatir",
    "price": 60,
    "kind": "relic",
    "when": "passive",
    "effect": "Najvišje zdravje vseh junakov +20 %.",
    "tip": "Ko najdeš kamen, se meja zdravja zviša vsem junakom. Tistim, ki še stojijo, se poveča tudi trenutno zdravje."
  },
  {
    "id": "kurentov-zvonec",
    "name": "Kurentov zvonec",
    "price": 35,
    "kind": "relic",
    "when": "passive",
    "effect": "Prvi sovražnikov napad v vsaki bitki zamuja.",
    "tip": "Pred prvim udarcem si lahko vzameš več časa za iskanje dolge besede."
  },
  {
    "id": "krpanova-sol",
    "name": "Krpanova sol",
    "price": 30,
    "kind": "relic",
    "when": "passive",
    "effect": "Ponovljene besede izgubijo manj moči.",
    "tip": "Kadar v bitki znova uporabiš isto besedo, je kazen za ponovitev manjša."
  },
  {
    "id": "idrijska-cipka",
    "name": "Idrijska čipka",
    "price": 35,
    "kind": "relic",
    "when": "passive",
    "effect": "Besede s Č, Š ali Ž udarijo še 25 % močneje.",
    "tip": "Poskusi sestaviti besedo »ščit«. Že en sam šumnik v besedi zadostuje za dodatek."
  },
  {
    "id": "praprotno-seme",
    "name": "Praprotno seme",
    "price": 30,
    "kind": "relic",
    "when": "passive",
    "effect": "En namig več v vsaki bitki.",
    "tip": "Namig porabi med bitko, ko v mreži ne najdeš več besede. V naslednji bitki je spet na voljo."
  },
  {
    "id": "pisanica",
    "name": "Belokranjska pisanica",
    "price": 30,
    "kind": "relic",
    "when": "passive",
    "effect": "Pri skrinjah in plazovih imaš polovico več časa.",
    "tip": "Pisanica ti pomaga pri iskanju skrite besede v skrinji in pri umikanju skal pred plazom."
  },
  {
    "id": "ziva-voda",
    "name": "Živa voda",
    "price": 40,
    "kind": "use",
    "when": "hurt",
    "effect": "Ko junaku ostane tretjina zdravja ali manj, mu povrne 60 % zdravja.",
    "tip": "Junak jo lahko popije v bitki ali na poti. Če že leži, mu lahko pomaga Mrtva voda."
  },
  {
    "id": "mrtva-voda",
    "name": "Mrtva voda",
    "price": 70,
    "kind": "use",
    "when": "fallen",
    "effect": "Ko junak obleži, ga obudi s polovico zdravja.",
    "tip": "Deluje tudi na poti. Obujeni junak se vrne v družino in lahko spet sodeluje v boju."
  },
  {
    "id": "perunova-medica",
    "name": "Perunova medica",
    "price": 25,
    "kind": "use",
    "when": "start",
    "effect": "Prve tri besede udarijo 50 % močneje.",
    "tip": "Sestavi čim močnejše besede že na začetku bitke. Po tretji besedi moč medice pojenja."
  },
  {
    "id": "triglavov-napoj",
    "name": "Triglavov napoj",
    "price": 35,
    "kind": "use",
    "when": "start",
    "effect": "Zagovor je takoj poln.",
    "tip": "Če je zagovor ob začetku bitke že poln, napoj ostane v torbi."
  },
  {
    "id": "vesnin-venec",
    "name": "Vesnin venec",
    "price": 20,
    "kind": "use",
    "when": "hurt",
    "effect": "Ko junaku ostane največ pol zdravja in ni ščita, družina dobi 15 točk ščita.",
    "tip": "Venec se sproži največ enkrat v bitki, ko je eden od junakov pri polovici zdravja ali manj in družina nima ščita."
  },
  {
    "id": "rusalkina-solza",
    "name": "Rusalkina solza",
    "price": 15,
    "kind": "use",
    "when": "locked",
    "effect": "Ko so zaklenjene vsaj štiri črke ali junak zaspi, vse očisti.",
    "tip": "Kapljica prebuja speče in čisti mrežo. Ko je mreža zaprta s križanko, moraš najprej rešiti to uganko."
  },
  {
    "id": "velesov-strup",
    "name": "Velesov strup",
    "price": 30,
    "kind": "poison",
    "when": "start",
    "effect": "Počasi zastruplja nasprotnika z največ zdravja.",
    "tip": "Strup zadene živega nasprotnika z največ zdravja. Učinek traja še po prvem udarcu."
  },
  {
    "id": "volcja-jagoda",
    "name": "Volčja jagoda",
    "price": 25,
    "kind": "poison",
    "when": "start",
    "effect": "Najmočnejšemu napadalcu zmanjša moč napada za 30 %.",
    "tip": "Jagoda poišče nasprotnika z največjo močjo napada. Ni nujno, da ima ta tudi največ zdravja."
  },
  {
    "id": "morin-prah",
    "name": "Morin prah",
    "price": 30,
    "kind": "poison",
    "when": "hurt",
    "effect": "Ko junaku ostane 40 % zdravja ali manj, vsi sovražniki za nekaj časa zaspijo.",
    "tip": "Prah deluje največ enkrat v bitki. V mirnem načinu si z njim pridobiš dve besedi."
  },
  {
    "id": "kresna-zerjavica",
    "name": "Kresna žerjavica",
    "price": 25,
    "kind": "use",
    "when": "start",
    "effect": "Vsi sovražniki zagorijo.",
    "tip": "Žerjavica ob začetku bitke zajame vse žive nasprotnike. Ogenj jim še nekaj časa jemlje zdravje."
  },
  {
    "id": "zeliscni-caj",
    "name": "Zeliščni čaj",
    "price": 15,
    "kind": "heal",
    "when": "manual",
    "effect": "Izbranemu junaku povrne 40 % zdravja.",
    "tip": "Čaj lahko ponudiš junaku na poti ali med bitko. Če je le malo ranjen, se bo pozdravil do konca."
  },
  {
    "id": "arnikino-mazilo",
    "name": "Arnikino mazilo",
    "price": 30,
    "kind": "heal",
    "when": "manual",
    "effect": "Izbranemu junaku povrne vse zdravje.",
    "tip": "Mazilo lahko uporabiš na poti ali med bitko. Najbolj koristi junaku, ki je izgubil veliko zdravja in še stoji na nogah."
  }
];
