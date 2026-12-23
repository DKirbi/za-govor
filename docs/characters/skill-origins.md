# Where each skill comes from

**CONFIRMED and IMPLEMENTED in 0.49.0.** The Game Director approved the revised Slovene stories for all 45 skills.
Each story follows the effect on the back of a *karta veščine*. The book credit opens a short note and links to the
sources. *Zapri*, Escape and Android Back return the reader to the same card.

## Editing the stories

Keep the story and its references together in [data/deck.json](../../data/deck.json) under each hero's `skills`.
[signFaces](../../src/cards.js) reads the effect separately from the game rules.

- `story` tells a specific episode or describes a custom. Let the reader discover why the skill matters through
  the action. In *Lipov kij*, the softness of the wood traps Brdavs's sword. Leave out references to the card and the game.
- `sourceLine` is the short credit printed below the story.
- `sourceNote` gives the reader more context. Identify regional variants, later interpretations and poetic inventions.
  For instance, the link between Veles and the bear is disputed. The story of Dažbog's chariot draws on Greek imagery.
- `sources` lists each reference by `title` and `url`. Include the page, passage or variant in the title where available.

## References by skill

| Hero | Skill | References |
| --- | --- | --- |
| Martin Krpan | Lipov kij | [Fran Levstik · Martin Krpan z Vrha](<https://sl.wikisource.org/wiki/Martin_Krpan_z_Vrha>)<br>[SPread Karawanks · O Levstikovi povesti in letu prve objave](<https://spread-karawanks.eu/sl/martin-krpan-2/>) |
| Martin Krpan | Kmečka moč | [Fran Levstik · Martin Krpan z Vrha](<https://sl.wikisource.org/wiki/Martin_Krpan_z_Vrha>)<br>[SPread Karawanks · O Levstikovi povesti in letu prve objave](<https://spread-karawanks.eu/sl/martin-krpan-2/>) |
| Martin Krpan | Mesarica | [Fran Levstik · Martin Krpan z Vrha](<https://sl.wikisource.org/wiki/Martin_Krpan_z_Vrha>)<br>[SPread Karawanks · O Levstikovi povesti in letu prve objave](<https://spread-karawanks.eu/sl/martin-krpan-2/>) |
| Zeleni Jurij | Popek | [Monika Kropej Telban · Belokranjsko jurjevanje, ZRC SAZU](<https://vsakdanjik.zrc-sazu.si/jurjevanje/>)<br>[Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 45](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=46>) |
| Zeleni Jurij | Brstenje | [Monika Kropej Telban · Belokranjsko jurjevanje, ZRC SAZU](<https://vsakdanjik.zrc-sazu.si/jurjevanje/>)<br>[Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 45](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=46>) |
| Zeleni Jurij | Jurjevo | [Monika Kropej Telban · Belokranjsko jurjevanje, ZRC SAZU](<https://vsakdanjik.zrc-sazu.si/jurjevanje/>) |
| Kurent | Ježevka | [Fran · slovarski sestavek ježevka](<https://fran.si/iskanje?View=1&Query=ježevka>)<br>[Slovenski etnografski muzej · Obhodi kurentov](<https://www.etno-muzej.si/sl/obhodi-kurentov>) |
| Kurent | Zvonci | [Slovenski etnografski muzej · Obhodi kurentov](<https://www.etno-muzej.si/sl/obhodi-kurentov>)<br>[Unesco · Obhodi kurentov](<https://ich.unesco.org/en/RL/door-to-door-rounds-of-kurenti-01278>) |
| Kurent | Pregon zime | [Unesco · Obhodi kurentov](<https://ich.unesco.org/en/RL/door-to-door-rounds-of-kurenti-01278>)<br>[Slovenski etnografski muzej · Obhodi kurentov](<https://www.etno-muzej.si/sl/obhodi-kurentov>)<br>[Kurenti in kurentovanja · šolska raziskovalna naloga, 2020](<https://zbirke.zotks.si/resources/Bronasto_OS_Etnologija_584815.pdf>) |
| Kralj Matjaz | Meč | [Hubad · Kralj Matjaž, Pripovedke za mladino, II. zvezek](<https://sl.wikisource.org/wiki/Kralj_Matjaž_(Franc_Hubad)>) |
| Kralj Matjaz | Kraljeva vojska | [Hubad · Kralj Matjaž, Pripovedke za mladino, II. zvezek](<https://sl.wikisource.org/wiki/Kralj_Matjaž_(Franc_Hubad)>) |
| Kralj Matjaz | Prebujenje | [Hiša Matevž · Kralj Matjaž](<https://www.hisamatevz.si/kralj-matjaz/>)<br>[Hubad · Kralj Matjaž, Pripovedke za mladino, II. zvezek](<https://sl.wikisource.org/wiki/Kralj_Matjaž_(Franc_Hubad)>) |
| Erazem Predjamski | Zamah z mečem | [Pisno izročilo · Predjamski grad v nekaj starih (pisnih) virih](<https://pisno-izrocilo.com/to-in-ono/predjamski-grad-v-starih-pisnih-virih>) |
| Erazem Predjamski | Češnje | [Pisno izročilo · Predjamski grad v nekaj starih (pisnih) virih](<https://pisno-izrocilo.com/to-in-ono/predjamski-grad-v-starih-pisnih-virih>) |
| Erazem Predjamski | Skrivni rov | [Pisno izročilo · Predjamski grad v nekaj starih (pisnih) virih](<https://pisno-izrocilo.com/to-in-ono/predjamski-grad-v-starih-pisnih-virih>) |
| Peter Klepec | Pastirska palica | [Monika Kropej Telban · Tradicijski junak Peter Klepec na stičišču izročil, Traditiones 46, 2017, str. 13](<https://ojs.zrc-sazu.si/traditiones/article/download/6557/6202/16354#page=3>) |
| Peter Klepec | Izruvano drevo | [Monika Kropej Telban · Tradicijski junak Peter Klepec na stičišču izročil, Traditiones 46, 2017, str. 21](<https://ojs.zrc-sazu.si/traditiones/article/download/6557/6202/16354#page=11>) |
| Peter Klepec | Vilin dar | [Občina Osilnica · Peter Klepec](<https://osilnica.si/2021/09/20/peter-klepec/>)<br>[Monika Kropej Telban · Tradicijski junak Peter Klepec na stičišču izročil, Traditiones 46, 2017, str. 21](<https://ojs.zrc-sazu.si/traditiones/article/download/6557/6202/16354#page=11>) |
| Lepa Vida | Hrepenenje | [Lepa Vida · dolenjska različica, e-učbeniki SIO](<https://eucbeniki.sio.si/slo1/2672/Lepa%20Vida.pdf>) |
| Lepa Vida | Morska pena | [Lepa Vida · dolenjska različica, e-učbeniki SIO](<https://eucbeniki.sio.si/slo1/2672/Lepa%20Vida.pdf>) |
| Lepa Vida | Pesem z obale | [SIO · Različice Lepe Vide](<https://eucbeniki.sio.si/slo1/2672/index1.html>)<br>[France Prešeren · Od lepe Vide](<https://sl.wikisource.org/wiki/Od_lepe_Vide>) |
| Ajdovska Deklica | Metanje skal | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 134](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=135>)<br>[Triglavski narodni park · Miti in legende](<https://www.tnp.si/sl/park/narava-in-kultura/miti-in-legende/>) |
| Ajdovska Deklica | Varstvo popotnikov | [SIO · Legenda o Ajdovski deklici](<https://skupnost.sio.si/mod/page/view.php?id=313317>)<br>[Triglavski narodni park · Miti in legende](<https://www.tnp.si/sl/park/narava-in-kultura/miti-in-legende/>) |
| Ajdovska Deklica | Okamnitev | [Triglavski narodni park · Miti in legende](<https://www.tnp.si/sl/park/narava-in-kultura/miti-in-legende/>) |
| Kresnik | Ognjeni meč | [Gradovi Slovenije · Vurberški Kresnik, po Jakobu Kelemini (1930)](<https://gradovislovenije.si/vurberski-kresnik/>)<br>[Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 37](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=38>) |
| Kresnik | Kresna strela | [Zmago Šmitek · Kresnik: An Attempt at a Mythological Reconstruction, Studia mythologica Slavica 1, 1998, str. 105](<https://ojs.zrc-sazu.si/sms/article/download/1867/1614/#page=13>) |
| Kresnik | Kresna moč | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 39](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=40>)<br>[Gradovi Slovenije · Vurberški Kresnik, po Jakobu Kelemini (1930)](<https://gradovislovenije.si/vurberski-kresnik/>) |
| Perun | Blisk | [Staroruski letopis · zapis za leto 980, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-12>)<br>[Britannica · Perun](<https://www.britannica.com/topic/Perun>) |
| Perun | Grom | [Britannica · Perun](<https://www.britannica.com/topic/Perun>)<br>[Wiktionary · poljska beseda piorun](<https://en.wiktionary.org/wiki/piorun>) |
| Perun | Nevihta | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 34](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=35>)<br>[Angleška Wikipedija · Veles in rekonstrukcija mita](<https://en.wikipedia.org/wiki/Veles_(god)>) |
| Svarog | Kladivo | [Staroruski letopis · zapis za leto 1114, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-45>) |
| Svarog | Kovani ščit | [Homer · Iliada, 18. spev](<https://classics.mit.edu/Homer/iliad.18.xviii.html>)<br>[Staroruski letopis · zapis za leto 1114, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-45>)<br>[Hrvatska enciklopedija · Svarog](<https://www.enciklopedija.hr/clanak/svarog>) |
| Svarog | Nebeška kovačnica | [Angleška Wikipedija · razlage Svarogovega mita](<https://en.wikipedia.org/wiki/Svarog>)<br>[Staroruski letopis · zapis za leto 1114, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-45>) |
| Mokos | Kapljica | [Hrvatska enciklopedija · Mokoš](<https://www.enciklopedija.hr/clanak/mokos>)<br>[Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 48](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=49>) |
| Mokos | Vir | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 48](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=49>)<br>[Monika Kropej · o bajnih pericah, str. 53](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=54>) |
| Mokos | Materina roka | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 48](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=49>) |
| Veles | Kačji pik | [Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 34](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=35>)<br>[Angleška Wikipedija · Veles in rekonstrukcija mita](<https://en.wikipedia.org/wiki/Veles_(god)>) |
| Veles | Medvedja šapa | [Hrvatska enciklopedija · Volos](<https://www.enciklopedija.hr/clanak/veles>)<br>[Ruska Wikipedija · Veles in medved v razlagah mita](<https://ru.wikipedia.org/wiki/Велес>) |
| Veles | Korenine sveta | [Angleška Wikipedija · Veles in rekonstrukcija mita](<https://en.wikipedia.org/wiki/Veles_(god)>)<br>[Monika Kropej · Supernatural Beings from Slovenian Myth and Folktales, Založba ZRC, 2012, str. 34](<https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1#page=35>) |
| Dazbog | Žarek | [Staroruski letopis · zapis za leto 1114, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-45>)<br>[Internet Encyclopedia of Ukraine · Dažbog](<https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CA%5CDazhboh.htm>) |
| Dazbog | Jutranja zarja | [Hrvatska enciklopedija · Dabog](<https://www.enciklopedija.hr/clanak/dabog>)<br>[Wikipedija · Dažbog](<https://sl.wikipedia.org/wiki/Dažbog>) |
| Dazbog | Sončni voz | [Theoi · Helij](<https://www.theoi.com/Titan/Helios.html>)<br>[Angleška Wikipedija · Dažbog in grški vir](<https://en.wikipedia.org/wiki/Dazhbog>)<br>[Staroruski letopis · zapis za leto 1114, Mouseia](<https://en.mouseia.org/texts/primary-chronicle/chapter-45>) |
| Stribog | Sapica | [Pesem o Igorjevem pohodu, XVI. del · angleški prevod J. A. V. Haneya in E. Dahla, 1992](<https://faculty.washington.edu/dwaugh/rus/texts/igortxt2.htm>) |
| Stribog | Burja | [Slovenska Wikipedija · Burja](<https://sl.wikipedia.org/wiki/Burja>)<br>[Angleška Wikipedija · Bora (wind)](<https://en.wikipedia.org/wiki/Bora_(wind)>) |
| Stribog | Vihar | [Pesem o Igorjevem pohodu, XVI. del · angleški prevod J. A. V. Haneya in E. Dahla, 1992](<https://faculty.washington.edu/dwaugh/rus/texts/igortxt2.htm>) |
