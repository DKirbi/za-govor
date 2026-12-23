// Rank-three card copy. The illustration overlays live in foil.js.
const roster = {
  "krpan": {
    "key": "krpan",
    "name": "Martin Krpan",
    "slug": "martin-krpan",
    "subtitle": "Silak z Vrha",
    "bio": "Martin Krpan z Vrha pri Sveti Trojici je junak povesti Frana Levstika iz leta 1858. S kobilico je s Primorskega tovoril prepovedano angleško sol.",
    "lore": "Na Dunaju je z lipovim kijem in mesarico premagal Brdavsa. Za nagrado je prosil za cesarsko pismo, ki bi mu dovoljevalo prevažati sol.",
    "maxHp": 59,
    "skills": [
      {
        "name": "Lipov kij",
        "id": "lipov-kij",
        "icon": "lipov-kij",
        "summary": "Eni tarči zada|*20 točk škode*.",
        "effect": "Krpan zamahne z lipovim kijem in enemu sovražniku zada 20 točk škode.",
        "story": "Brdavsov meč se je pri udarcu zagozdil v mehki lipov les. Krpan je zasukal kij in velikana razorožil.",
        "damage": [
          16,
          20
        ],
        "row": 1
      },
      {
        "name": "Kmečka moč",
        "id": "kmecka-moc-sol",
        "icon": "salt",
        "summary": "Eni tarči zada *22 točk škode*,|dvema pa po *11*.",
        "effect": "Krpan zaluča vreči soli. Če obe zadeneta isto tarčo, ji zadata 22 točk škode. Če zadene vsaka svojo, tarči utrpita po 11 točk škode.",
        "story": "Krpan je tihotapil angleško sol. Ko je na ozki poti srečal cesarsko kočijo, je kobilico s tovorom vred prestavil s poti.",
        "damage": [
          20,
          22
        ],
        "row": 3
      },
      {
        "name": "Mesarica",
        "id": "mesarica",
        "icon": "mesarica",
        "summary": "Zada *20 točk škode*.|Tarča krvavi *4 sekunde*.",
        "effect": "Zasek enemu sovražniku zada 20 točk škode. Zaradi krvavitve nato 4 sekunde izgublja še po 2 točki zdravja na sekundo.",
        "story": "Krpan si je mesarico skoval sam. V cesarski kovačnici je pograbil najtežje kladivo in iz železa izdelal rezilo, podobno mesarski sekiri.",
        "damage": [
          14,
          20
        ],
        "row": 5
      }
    ]
  },
  "jurij": {
    "key": "jurij",
    "name": "Zeleni Jurij",
    "slug": "zeleni-jurij",
    "subtitle": "Glasnik pomladi",
    "bio": "Ko v Beli krajini ozeleni breza, se po vaseh oglasi pesem. Med pevci stopa fant, od glave do peta odet v zelenje.",
    "lore": "Pri jurjevanju otroci s pesmijo voščijo dobro letino. V igri moč pomladi pomaga ranjenim junakom.",
    "maxHp": 43,
    "skills": [
      {
        "name": "Popek",
        "id": "popek",
        "icon": "bud",
        "summary": "Zadene tarčo in zaceli|*najhujše rane*.",
        "effect": "Popek rahlo poškoduje tarčo. Najprej pomaga junaku z najmanjšim deležem zdravja. Preostala moč okrepi ščit.",
        "story": "V Črnomlju v sprevodu za okrašenim drevesom hodi človek, ki ga prekrivajo brezove veje."
      },
      {
        "name": "Brstenje",
        "id": "brstenje",
        "icon": "sprigbud",
        "summary": "Zdravi družino in|*odklene črke*.",
        "effect": "Zamah z vejo zadene sovražnika, zdravi družino, odklene črke in prebudi speče junake.",
        "story": "Jurijeva zelena obleka je od kraja do kraja drugačna. Na karti se ob dotiku veje izpod slane pokažejo prvi poganjki."
      },
      {
        "name": "Jurjevo",
        "id": "jurjevo",
        "icon": "blossom",
        "summary": "Enkrat na poti|*obudi junaka*.",
        "effect": "Jurij pozdravi družino in očisti mrežo črk. Enkrat na poti lahko na noge postavi tudi padlega junaka.",
        "story": "V nekaterih belokranjskih vaseh so otroci vodili Jurija od hiše do hiše. Za pesem so dobili jajca ali drobiž."
      }
    ]
  },
  "kurent": {
    "key": "kurent",
    "name": "Kurent",
    "slug": "kurent",
    "subtitle": "Preganjalec zime",
    "bio": "Na Ptujskem in Dravskem polju mu pravijo kurent ali korant. Prepoznaš ga po kožuhu, zvoncih in dolgem rdečem jeziku.",
    "lore": "S poskoki požene zvonce v tek. Njihovo bobnenje preganja zimo in kliče pomlad.",
    "maxHp": 49,
    "skills": [
      {
        "name": "Ježevka",
        "id": "jezevka",
        "icon": "staff",
        "summary": "Zada *10 točk škode* in|zadrži napad za *3,5 s*.",
        "effect": "Kurent z ježevko udari enega sovražnika. Udarec zada 10 točk škode in za 3,5 sekunde odloži njegov naslednji napad.",
        "story": "Ježevka je palica, ki jo kurent nosi v roki. Ime je dobila po ježevi koži, oviti okoli njenega konca."
      },
      {
        "name": "Zvonci",
        "id": "zvonci",
        "icon": "bell",
        "summary": "Za *2 sekundi* oslabi|do *tri sovražnike*.",
        "effect": "Med plesom Kurent strese zvonce. Zvonjenje za 2 sekundi zmanjša moč napada največ treh sovražnikov za 5 točk.",
        "story": "Veliki zvonci so pripeti okoli pasu. Ko kurent poskoči, se zanihajo in njihov glas se razlega daleč naokrog."
      },
      {
        "name": "Pregon zime",
        "id": "pregon-zime",
        "icon": "snow",
        "summary": "Zadrži *vse sovražnike*|za *4 sekunde*.",
        "effect": "Vsi sovražniki napadejo 4 sekunde pozneje. Duhovi ter bitja vetra in mraza utrpijo polovico škode lastnega napada in udarijo s polovično močjo.",
        "story": "Kurenti na pustnih obhodih obiskujejo domačije. Njihov hrup oznanja slovo od zime."
      }
    ]
  },
  "matjaz": {
    "key": "matjaz",
    "name": "Kralj Matjaž",
    "slug": "kralj-matjaz",
    "subtitle": "Speči kralj",
    "bio": "Pod goro Peco spi pravični kralj. Glavo je naslonil na kamnito mizo in z njim je zaspala vsa njegova vojska.",
    "lore": "Iz roda v rod se prenaša upanje, da se bo kralj vrnil, ko ga bo ljudstvo najbolj potrebovalo.",
    "maxHp": 56,
    "skills": [
      {
        "name": "Meč",
        "id": "mec",
        "icon": "sword",
        "summary": "Zada *18 točk škode* in|podeli *6 točk ščita*.",
        "effect": "Kralj z mečem zadene eno tarčo za 18 točk škode. Ob naslednjem napadu sovražnika ščit vsakega junaka obvaruje pred 6 točkami škode.",
        "story": "V ljudskem izročilu je Matjaž dober in pravičen kralj. V igri zato tudi med napadom varuje svojo družino."
      },
      {
        "name": "Kraljeva vojska",
        "id": "kraljeva-vojska",
        "icon": "banner",
        "summary": "Vsak junak ob naslednjem|udarcu zada *10 več škode*.",
        "effect": "Vsak junak ob naslednjem napadu zada 10 dodatnih točk škode. Naslednja dva sovražnikova udarca sta šibkejša za 3.",
        "story": "V votlini pod Peco kralj ni sam. Tam počiva tudi njegova zvesta vojska in čaka na njegov klic."
      },
      {
        "name": "Prebujenje",
        "id": "prebujenje",
        "icon": "crown",
        "summary": "*Obudi padle* in zadene|vse sovražnike za *12*.",
        "effect": "Padli vstanejo s 15 % zdravja. Vsak junak prejme 6 točk zdravja in 6 točk ščita. Vsak sovražnik utrpi 12 točk škode.",
        "story": "Po eni od pripovedk se bo kralj zbudil, ko se mu bo brada devetkrat ovila okoli kamnite mize."
      }
    ]
  },
  "erazem": {
    "key": "erazem",
    "name": "Erazem Predjamski",
    "slug": "erazem-predjamski",
    "subtitle": "Vitez iz Predjame",
    "bio": "Grad ob vhodu v kraško jamo je bil dom viteza Erazma. Med obleganjem mu je prišla prav vsaka skrivnost strme pečine.",
    "lore": "Pripovedke o njegovi iznajdljivosti so se spletle okoli resničnega viteza iz 15. stoletja.",
    "maxHp": 56,
    "skills": [
      {
        "name": "Zamah z mečem",
        "id": "zamah-z-mecem",
        "icon": "sword",
        "summary": "Z mečem zada eni tarči|*15 točk škode*.",
        "effect": "Erazem z vso močjo zamahne proti izbranemu sovražniku. En sam udarec mu zada 15 točk škode.",
        "story": "V zgodovinskih virih srečamo viteza tudi pod imenoma Erazem Jamski in Erazem Lueger."
      },
      {
        "name": "Češnje",
        "id": "cesnje",
        "icon": "cherries",
        "summary": "Zada *11 točk škode* in|zdravi *sosednja junaka*.",
        "effect": "Češnje zadenejo eno tarčo za 11 točk škode. Vsak sosednji junak dobi 3 točke zdravja. Erazem jih sam ne dobi.",
        "story": "Oblegovalci so pričakovali, da bo gradu zmanjkalo hrane. Erazem jim je po legendi v posmeh poslal sveže češnje."
      },
      {
        "name": "Skrivni rov",
        "id": "skrivni-rov",
        "icon": "arch",
        "summary": "Par se *izmakne*,|Erazem *udari nazaj*.",
        "effect": "Erazem in sosednji junak se izmakneta naslednjemu napadu. Le Erazem udari nazaj z 1,75-kratno močjo.",
        "story": "Za gradom se res razpredajo kraške jame. Legenda pravi, da je po skrivnem rovu med obleganjem prihajala hrana."
      }
    ]
  },
  "klepec": {
    "key": "klepec",
    "name": "Peter Klepec",
    "slug": "peter-klepec",
    "subtitle": "Pastir ob Kolpi",
    "bio": "V dolinah ob zgornji Kolpi in Čabranki si pripovedujejo zgodbe o drobnem pastirju z izjemno močjo.",
    "lore": "V eni od zgodb je Peter pomagal spečim vilam. V zahvalo so mu dale moč, s katero je lahko ruval drevesa.",
    "maxHp": 49,
    "skills": [
      {
        "name": "Pastirska palica",
        "id": "pastirska-palica",
        "icon": "crook",
        "summary": "Udari eno tarčo in jo|za hip *omami*.",
        "effect": "Peter s palico zadene izbranega sovražnika in ga za trenutek omami. Udarec je lahko tudi dvakrat močnejši.",
        "story": "Preden je zaslovel kot silak, je bil Peter pastir. Na karti ga ob ovci prepoznaš po zaviti pastirski palici."
      },
      {
        "name": "Izruvano drevo",
        "id": "izruvano-drevo",
        "icon": "tree",
        "summary": "Zamah z drevesom zadene|*vse sovražnike*.",
        "effect": "Peter z izruvanim drevesom udari tarčo in zadene še vse druge sovražnike. Včasih udari z dvojno močjo.",
        "story": "V eni od zgodb iz Osilnice Peter svojo novo moč pokaže tako, da iz zemlje izruje celo bukev."
      },
      {
        "name": "Vilin dar",
        "id": "vilin-dar",
        "icon": "fairy",
        "summary": "Po udarcu pridobi|*12 % moči*, do *60 %*.",
        "effect": "Po vsakem takem udarcu Peter do konca bitke pridobi 12 odstotnih točk moči za vse tri veščine. Dar se sešteje do petkrat.",
        "story": "Ko je sonce pripekalo na speče vile, jim je pastir z vejami naredil senco. Veje na karti spominjajo na to uslugo."
      }
    ]
  },
  "vida": {
    "key": "vida",
    "name": "Lepa Vida",
    "slug": "lepa-vida",
    "subtitle": "Pevka z obale",
    "bio": "Vida pere perilo ob morju, ko se ji približa ladja. S tem prizorom se začenjajo različne pesmi o hrepenenju po domu.",
    "lore": "V vsaki različici se Vidina pot obrne drugače. Na kartah ostaja na obali, od koder se njen glas širi čez zaliv.",
    "maxHp": 43,
    "skills": [
      {
        "name": "Hrepenenje",
        "id": "hrepenenje",
        "icon": "love",
        "summary": "Zada *14 točk škode*.|Naslednji udarec oslabi za *4*.",
        "effect": "Vidina pesem eni tarči zada 14 točk škode. Naslednji napad te tarče povzroči 4 točke manj škode.",
        "story": "V dolenjski različici balade Vida na tujem dvoru pogreša svojega otroka, moža in dom."
      },
      {
        "name": "Morska pena",
        "id": "morska-pena",
        "icon": "wave",
        "summary": "Zada *11 točk škode* in|odloži napad za *3 sekunde*.",
        "effect": "Pena oblije enega sovražnika. Utrpi 11 točk škode in mora na naslednji napad počakati še 3 sekunde.",
        "story": "Pesmi o Vidi poznajo več koncev. V eni od različic iz Krope ji sonce pomaga, da se vrne domov."
      },
      {
        "name": "Pesem z obale",
        "id": "pesem-z-obale",
        "icon": "song",
        "summary": "Vsem zada *7 točk škode*|in oslabi *dva napada*.",
        "effect": "Pesem zadene vse sovražnike. Vsak utrpi 7 točk škode in pri naslednjih dveh napadih povzroči po 3 točke manj škode.",
        "story": "Ljudsko balado je po svoje prepesnil tudi France Prešeren. Svojo pesem je naslovil Od lepe Vide."
      }
    ]
  },
  "ajda": {
    "key": "ajda",
    "name": "Ajdovska deklica",
    "slug": "ajdovska-deklica",
    "subtitle": "Varuhinja gorskih poti",
    "bio": "Visoko v steni Prisanka se iz skale izrisuje obraz. Pripovedka pravi, da je to obraz velikanke, ki je pomagala popotnikom.",
    "lore": "Bila je tudi sojenica. Njena napoved o lovcu, ki bo ustrelil Zlatoroga, je razjezila druge ajdovske deklice.",
    "maxHp": 68,
    "skills": [
      {
        "name": "Metanje skal",
        "id": "metanje-skal",
        "icon": "rock",
        "summary": "Z lučajem skal zadene|*vse sovražnike*.",
        "effect": "Velikanka zasuje sovražnike s skalami. Vsak zadeti sovražnik utrpi 12 točk škode.",
        "story": "V skalah nad Vršičem lahko od daleč razločiš čelo, oči in usta. Po tem obrazu je znana Ajdovska deklica."
      },
      {
        "name": "Varstvo popotnikov",
        "id": "varstvo-popotnikov",
        "icon": "shield",
        "summary": "Prestreže *tri napade*|in utrpi *polovico škode*.",
        "effect": "Pri naslednjih treh napadih prevzame škodo, ki bi zadela druge junake. Sama utrpi le polovico prestrežene škode.",
        "story": "Kadar so popotniki v snegu izgubili pot čez gore, jim je po pripovedki velikanka pokazala, kje lahko varno hodijo."
      },
      {
        "name": "Okamnitev",
        "id": "okamnitev",
        "icon": "peak",
        "summary": "Okameni *dve tarči*|za *dva kroga*.",
        "effect": "Dva sovražnika za dva kroga okamnita. Dokler sta iz kamna, ne moreta napasti.",
        "story": "Ajdovska deklica je napovedala Zlatorogovo smrt. Po pripovedki so jo druge velikanke za kazen spremenile v kamen."
      }
    ]
  },
  "kresnik": {
    "key": "kresnik",
    "name": "Kresnik",
    "slug": "kresnik",
    "subtitle": "Junak kresne noči",
    "bio": "Kresnika v slovenskem izročilu spremljajo ogenj, sonce in kresna noč. Nekatere zgodbe ga poznajo kot kraljeviča z zlatimi lasmi.",
    "lore": "Kadar se v pripovedkah spopade s kačo ali zmajem, je včasih na kocki usoda vse letine.",
    "maxHp": 46,
    "skills": [
      {
        "name": "Ognjeni meč",
        "id": "ognjeni-mec",
        "icon": "firesword",
        "summary": "Zada *16 točk škode*.|Tarča gori *5 sekund*.",
        "effect": "Zmaj ali kača ob udarcu utrpi 24 točk škode, drugi 16. Nato vsaka tarča 5 sekund izgublja po 2 točki zdravja na sekundo.",
        "story": "Med Kresnikovimi nasprotniki se pojavljata kača in zmaj. V nekaterih zgodbah jima iztrga ukradeno živino."
      },
      {
        "name": "Kresna strela",
        "id": "kresna-strela",
        "icon": "flame",
        "summary": "Ogenj preskoči na soseda.|Zada *18* in *8* točk škode.",
        "effect": "Plamen zadene prvo tarčo za 18 in sosednjo za 8 točk škode. Obe nato gorita 3 sekunde in vsako sekundo izgubita po 2 točki zdravja.",
        "story": "Kresnik je povezan s kresno nočjo, ko se na gričih prižigajo kresovi. Njegova strela je v igri iz ognja."
      },
      {
        "name": "Kresna moč",
        "id": "kresna-moc",
        "icon": "coin",
        "summary": "Povrne *70 %* izgubljenega|zdravja in prinese *zlato*.",
        "effect": "Kresnik si povrne 70 % izgubljenega zdravja. Za vsaki dve povrnjeni točki zdravja dobi še zlatnik.",
        "story": "V nekaterih pripovedih po zmagi nad zmajem pade dež ali pa na poljih dozori zlato žito."
      }
    ]
  },
  "perun": {
    "key": "perun",
    "name": "Perun",
    "slug": "perun",
    "subtitle": "Gromovnik",
    "bio": "Peruna na kartah spremljajo strele, hrast in orel. S sekiro v roki stoji visoko nad gorskimi vrhovi.",
    "lore": "Stara kronika opisuje lesen kip s srebrno glavo in zlatimi brki. Po tem zapisu so nastali tudi Perunovi lasje in brki v igri.",
    "maxHp": 59,
    "skills": [
      {
        "name": "Blisk",
        "id": "blisk",
        "icon": "bolt",
        "summary": "Blisk zadene tarčo in|*vse druge sovražnike*.",
        "effect": "Perun udari s strelo. Na najvišji stopnji blisk doseže še druge sovražnike in ima 30 % možnosti za dvojno škodo.",
        "story": "V stari kroniki so zapisane prisege, v katerih so ljudje klicali Peruna za pričo."
      },
      {
        "name": "Grom",
        "id": "grom",
        "icon": "axe",
        "summary": "Močan udar strele|za hip *omami tarčo*.",
        "effect": "Grom zadene eno tarčo in jo na kratko omami. Za dvojno škodo ima 30 % možnosti.",
        "story": "Hrast v ozadju se upogiba v vetru. V izročilu se s Perunom povezujejo tudi hrastovi gaji."
      },
      {
        "name": "Nevihta",
        "id": "nevihta",
        "icon": "storm",
        "summary": "Strela preskoči na|*vse sovražnike*.",
        "effect": "Prvi udarec omami tarčo. Od nje se strela razveji in zadene še vse druge sovražnike.",
        "story": "V eni od razlag slovanskega izročila se gromovnik visoko na nebu spopada z Velesom pri koreninah drevesa."
      }
    ]
  },
  "svarog": {
    "key": "svarog",
    "name": "Svarog",
    "slug": "svarog",
    "subtitle": "Nebeški kovač",
    "bio": "Svarog stoji za nakovalom. Kadar njegovo kladivo zadene železo, se čez nebo razletijo iskre.",
    "lore": "Stari slovanski zapis povezuje Svaroga s Hefajstom, grškim bogom kovaštva. Po tej povezavi je nastala njegova kovačnica v igri.",
    "maxHp": 69,
    "skills": [
      {
        "name": "Kladivo",
        "id": "kladivo",
        "icon": "hammer",
        "summary": "Udari s kladivom in|okrepi *ščit družine*.",
        "effect": "Svarog zadene enega sovražnika in doda ščit vsej družini. Udarec lahko povzroči dvojno škodo.",
        "story": "V starem zapisu o Svarogu ima pomembno mesto obdelovanje železa. Na karti železo pod kladivom še žari."
      },
      {
        "name": "Kovani ščit",
        "id": "kovani-scit",
        "icon": "shield",
        "summary": "Okrepi *ščit družine*|in *zažge tarčo*.",
        "effect": "Močan udarec zaneti ogenj na tarči. Pravkar skovani ščit prestreže del škode, ki bi jo utrpela družina.",
        "story": "Sončni znak na ščitu spominja na zapis, v katerem je sonce Dažbog sin nebeškega kovača."
      },
      {
        "name": "Nebeška kovačnica",
        "id": "nebeska-kovacnica",
        "icon": "anvil",
        "summary": "Zadene *vse sovražnike*|in skuje *velik ščit*.",
        "effect": "Udar po nakovalu zadene vse sovražnike. Družini podeli največ ščita med Svarogovimi veščinami.",
        "story": "V igri je kovačnica odprta proti nebu. Iskre, ki odletijo s sončnega diska, postanejo zvezde."
      }
    ]
  },
  "mokos": {
    "key": "mokos",
    "name": "Mokoš",
    "slug": "mokos",
    "subtitle": "Varuhinja preje",
    "bio": "Mokoš na kartah nosi preslico in venec iz klasja. Njeno prejo in vodo v igri povezuje moč zdravljenja.",
    "lore": "V stari kroniki najdemo Mokoš med božanstvi, katerih kipe je dal postaviti knez Vladimir v Kijevu.",
    "maxHp": 56,
    "skills": [
      {
        "name": "Kapljica",
        "id": "kapljica",
        "icon": "drop",
        "summary": "Zdravi ranjene in|okrepi *ščit družine*.",
        "effect": "Kapljica rahlo poškoduje sovražnika. Mokoš najprej pozdravi najbolj ranjene junake in utrdi skupni ščit.",
        "story": "Poznejše vzhodnoslovansko izročilo povezuje Mokoš s predenjem in volno. Zato tudi ob studencu nosi preslico."
      },
      {
        "name": "Vir",
        "id": "vir",
        "icon": "spring",
        "summary": "Zdravi, *odklene črke*|in prebudi speče.",
        "effect": "Voda iz studenca pozdravi družino, odklene črke in prebudi speče junake. Zadeta tarča napada šibkeje.",
        "story": "Nekateri raziskovalci povezujejo Mokoš z vlažno zemljo. Na karti se voda med kamni zbira v bistrem tolmunu."
      },
      {
        "name": "Materina roka",
        "id": "materina-roka",
        "icon": "thread",
        "summary": "Enkrat v bitki|*obudi junaka*.",
        "effect": "Mokoš pozdravi družino, očisti mrežo in okrepi ščit. Enkrat v vsaki bitki lahko na noge postavi padlega junaka.",
        "story": "Na karti Mokoš pod mavrico združi pretrgano nit. S to podobo predice igra ponazori vrnitev v življenje."
      }
    ]
  },
  "veles": {
    "key": "veles",
    "name": "Veles",
    "slug": "veles",
    "subtitle": "Varuh čred",
    "bio": "Velesa spremljajo črede, gozdne živali in kača, ki se ovija okoli palice. Njegov prostor v igri je med koreninami svetovnega drevesa.",
    "lore": "V stari kroniki se ob prisegah pojavlja tudi ime Volos. Zapis ga povezuje z živino.",
    "maxHp": 75,
    "skills": [
      {
        "name": "Kačji pik",
        "id": "kacji-pik",
        "icon": "snake",
        "summary": "Kačji pik *zastrupi*|in *oslabi* eno tarčo.",
        "effect": "Kača šine s palice in zadene sovražnika. Strup mu še naprej jemlje zdravje, njegovi napadi pa oslabijo.",
        "story": "Po eni od razlag izročila se Veles pred Perunom skriva pri koreninah drevesa. Od tod tudi podzemni svet na njegovih kartah."
      },
      {
        "name": "Medvedja šapa",
        "id": "medvedja-sapa",
        "icon": "paw",
        "summary": "Šapa *omami tarčo*,|kača jo *zastrupi*.",
        "effect": "Veles pokliče medveda. Udarec šape za hip omami sovražnika, kačji strup pa ga rani še po udarcu.",
        "story": "Nekateri raziskovalci povezujejo Velesa tudi z medvedom. Na karti mu iz gozda odgovori dvignjena šapa."
      },
      {
        "name": "Korenine sveta",
        "id": "korenine-sveta",
        "icon": "roots",
        "summary": "Korenine zadenejo in|*zastrupijo vse*.",
        "effect": "Najmočnejši udarec doleti izbrano tarčo. Korenine dosežejo tudi vse druge sovražnike, strup pa deluje na vsakega od njih.",
        "story": "V Pesmi o Igorjevem pohodu je pevec Bojan imenovan Velesov vnuk. Zato Veles na svoji prvi karti igra na liro."
      }
    ]
  },
  "dazbog": {
    "key": "dazbog",
    "name": "Dažbog",
    "slug": "dazbog",
    "subtitle": "Prinašalec sonca",
    "bio": "Kjer Dažbog razgrne zlati plašč, prvi žarki dosežejo strehe in polja. Na kartah ga prepoznaš po krogu svetlobe za glavo.",
    "lore": "Slovanski prevod stare kronike ga povezuje s soncem in ga imenuje Svarogov sin.",
    "maxHp": 59,
    "skills": [
      {
        "name": "Žarek",
        "id": "zarek",
        "icon": "ray",
        "summary": "Žarek zadene eno tarčo|in *zdravi družino*.",
        "effect": "Dažbog usmeri sončni žarek v sovražnika. Udarec lahko povzroči dvojno škodo, družini pa povrne nekaj zdravja.",
        "story": "V pripovedi, zapisani v kroniki pod letom 1114, nosi sonce ime Dažbog."
      },
      {
        "name": "Jutranja zarja",
        "id": "jutranja-zarja",
        "icon": "dawn",
        "summary": "Naslednja beseda ima|*50 % več moči*.",
        "effect": "Jutranja svetloba doseže vse sovražnike. Naslednja beseda, ki jo sestaviš, udari s 50 % večjo močjo.",
        "story": "Dažbogovo ime najdemo tudi na seznamu božanstev, katerih kipi so nekoč stali v Kijevu."
      },
      {
        "name": "Sončni voz",
        "id": "soncni-voz",
        "icon": "wheel",
        "summary": "Naslednja beseda udari|z *dvojno močjo*.",
        "effect": "Voz preleti nebo in zadene izbrano tarčo. Družini povrne nekaj zdravja in podvoji moč naslednje besede.",
        "story": "Sonce v igri potuje na vozu. Njegovo zlato kolo ponovi obliko sončnega kroga za Dažbogovo glavo."
      }
    ]
  },
  "stribog": {
    "key": "stribog",
    "name": "Stribog",
    "slug": "stribog",
    "subtitle": "Ded vetrov",
    "bio": "Striboga na kartah izdajo vihravi beli lasje in plašč barve neba. Ko zatrobi v rog, se na morju dvignejo valovi.",
    "lore": "V Pesmi o Igorjevem pohodu so vetrovi, ki pihajo z morja, Stribogovi vnuki.",
    "maxHp": 56,
    "skills": [
      {
        "name": "Sapica",
        "id": "sapica",
        "icon": "wind",
        "summary": "Sapica zadene *vse* in|oslabi izbrano tarčo.",
        "effect": "Že najblažji Stribogov veter doseže vse sovražnike. Izbrana tarča napada šibkeje.",
        "story": "Stribogovo ime je zapisano med imeni božanstev, ki jim je dal knez Vladimir postaviti kipe v Kijevu."
      },
      {
        "name": "Burja",
        "id": "burja",
        "icon": "horn",
        "summary": "Burja zadene *vse* in|za hip omami tarčo.",
        "effect": "Sunkovit veter zadene vsakega sovražnika. Izbrani tarči za kratek čas prepreči napad.",
        "story": "Ob burji se upogibajo bori. Na Krasu so ljudje pred močnim vetrom strešnike zavarovali s kamni."
      },
      {
        "name": "Vihar",
        "id": "vihar",
        "icon": "gale",
        "summary": "Zadene *vse sovražnike*|in *očisti mrežo*.",
        "effect": "Vihar zadene vse, oslabi izbrano tarčo in odklene črke. Speči junaki se zbudijo.",
        "story": "V starem epu se vetrovi z morja zaganjajo kakor puščice. Na karti lahko njihovo moč razbereš iz nagnjenega jadra."
      }
    ]
  }
};
