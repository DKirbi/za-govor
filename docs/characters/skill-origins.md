# Where each skill comes from

**Status:** the rule is CONFIRMED (Game Director, 23 Dec 2026): every skill card (*karta veščine*) carries trivia about
**that skill**, the backstory that makes it the hero's. IMPLEMENTED in 0.49.0: `skills[].story` in `data/deck.json`, on the
card's back in italics (`signFaces`, `src/cards.js`). **The 45 Slovene texts are PROPOSED** and want a read by the Game Director.

Each text gives the story first and then why the skill does what it does. Codex's 45 lines
(`art/previews/characters/martin-krpan/signature/decks.js`) were the starting point.

This page holds only the source of each story and what the game added; the texts themselves live in `data/deck.json`.

| Skill | The story rests on | The game's own |
| --- | --- | --- |
| Krpan · Lipov kij | [1] Brdavs's sword sticks in the soft limewood; [2] the finest linden at court | |
| Krpan · Kmečka moč | [1] he carries mare and load aside, like moving a chair | throwing the salt |
| Krpan · Mesarica | [2] forged by himself in the emperor's smithy, handle from the same linden, ends the duel | bleeding |
| Ajda · Metanje skal | [3] pp. 126–129: giants toss hammers and hatchets between peaks; a pagan girl of the Mežiška dolina carries church stones in her apron. **Another girl, not the one from Prisank**, and the card says so | throwing rocks as a fight |
| Ajda · Varstvo popotnikov | [4] she treads the deep snow ahead of travellers; food left in thanks | taking the blow |
| Ajda · Okamnitev | [3] pp. 130–131, [4] the Zlatorog prophecy, the sisters' curse, the face in Prisank | turning it on enemies |
| Erazem · Zamah z mečem | [5] the duel with Marshal Pappenheim over Baumkircher's memory (legend) | |
| Erazem · Češnje | [6] ripe cherries sent to the besiegers when the village trees had barely finished flowering (legend) | healing |
| Erazem · Skrivni rov | [5] [6] food through the passage, by some from the Vipava side (legend); the karst cave is real | the counterblow |
| Jurij · Popek | [7] Črnomelj around 1830, wrapped in birch | healing |
| Jurij · Brstenje | [7] the decorated spruce or birch; the rite meant to strengthen the sun and bring fertility | unlocking letters |
| Jurij · Jurjevo | [7] the bridge in Črnomelj: only the green costume goes into the river | raising the fallen |
| Klepec · Pastirska palica | [8] Zima (about 1828): strength from a *kresnik* in ox form, whose rival the boy strikes with switches | the staff as a weapon |
| Klepec · Izruvano drevo | [8] a beech in an Osilnica telling, a cherry in Mali Lug, against the Turks | |
| Klepec · Vilin dar | [8] [9] shade for the sleeping vile, strength in return | growing with each use |
| Kurent · Ježevka | [10] [11] hedgehog skin, kerchiefs, fights between groups | delaying the attack |
| Kurent · Zvonci | [10] [11] hopping to ring the bells; belief that it drives evil away | weakening |
| Kurent · Pregon zime | [10] rounds in groups; driving winter away "by tradition" | the affinity for ghosts and cold |
| Kresnik · Ognjeni meč | [12] Vurberk: Count Kresnik "with a bright sword" on St George's Day | the flame |
| Kresnik · Kresna strela | [13] he leaves the snake queen with gold and shoots her snakes with a thunderbolt | fire instead of thunder |
| Kresnik · Kresna moč | [3] p. 39, [12] golden wheat falls after the victory | healing, gold coins |
| Matjaž · Meč | [14] Carinthian tale: the army stirs when he half-draws his sabre | the shield |
| Matjaž · Kraljeva vojska | [14] the carter looks over the king's right shoulder at the silent army | the bonus |
| Matjaž · Prebujenje | the character's [references](./kralj-matjaz/references/README.md): nine turns of the beard in the Peca version | raising the fallen |
| Vida · Hrepenenje | [15] Dolenjska variant: she asks the sun and the moon about her child | |
| Vida · Morska pena | [15] washing on the shore, the ship takes her away | delaying the attack |
| Vida · Pesem z obale | [16] 19 recorded versions; Prešeren's reworking | |
| Perun · Blisk | Procopius, 6th century: one god, maker of lightning, unnamed [17] | |
| Perun · Grom | Polish *piorun*; the usual reading of the name as "striker" † | |
| Perun · Nevihta | the reconstruction of Ivanov and Toporov, not a preserved tale | |
| Svarog · Kladivo | Primary Chronicle, 1114: the tongs fall, weapons are forged; clubs and stones before that † | the hammer |
| Svarog · Kovani ščit | Primary Chronicle, 1114: Dažbog, the Sun, is his son | the shield |
| Svarog · Nebeška kovačnica | the same passage: Feost is Hephaestus; the link of the name with the sky is debated † | the forge under the clouds |
| Mokoš · Kapljica | the common link of the name with *moker* † | |
| Mokoš · Vir | [3] pp. 47–53: water, spinning, laundry; washerwoman spirits by ponds and springs | cleaning letters |
| Mokoš · Materina roka | [3] p. 49: the heathen woman of the sunken castle carries off neglected children | raising the fallen |
| Stribog · Sapica | *The Tale of Igor's Campaign*: the winds are his grandsons | the youngest one |
| Stribog · Burja | stones on roofs in the Kras † | tying the *burja* to Stribog |
| Stribog · Vihar | *The Tale of Igor's Campaign*: winds like arrows over the army | |
| Dažbog · Žarek | Primary Chronicle, 1114 | |
| Dažbog · Jutranja zarja | the common reading of the name as "giving god" † | power for the next word |
| Dažbog · Sončni voz | [3] p. 37: Kresnik's golden carriage; the Greek sun chariot. No old source gives Dažbog one, and the card says so | the chariot |
| Veles · Kačji pik | the treaty of 971: oath-breakers "yellow as gold" [18] | poison |
| Veles · Medvedja šapa | cattle god in the Chronicle; the bear is a later interpretation, and the card says so [18] | |
| Veles · Korenine sveta | the reconstruction of Ivanov and Toporov | |

**†** Common knowledge or a standard etymology, not checked against a page for this pass. Check before a public release.

The Primary Chronicle and *The Tale of Igor's Campaign* are linked in each god's `folk-art/character-card.md`.

## Sources

1. [Fran Levstik, *Martin Krpan z Vrha*](https://sl.wikisource.org/wiki/Martin_Krpan_z_Vrha)
2. [Spread Karawanks, *Martin Krpan*](https://spread-karawanks.eu/sl/martin-krpan-2/)
3. [Monika Kropej, *Supernatural Beings from Slovenian Myth and Folktales*, ZRC SAZU 2012](https://omp.zrc-sazu.si/zalozba/catalog/download/930/3945/440?inline=1)
4. [Legenda o Ajdovski deklici (SIO, after TNP)](https://skupnost.sio.si/mod/page/view.php?id=313317); [24ur, 2026](https://www.24ur.com/novice/slovenija/ajdovska-deklica-se-vedno-na-severni-steni-prisanka.html)
5. [Andrej Nared, *Erazem (Pred)jamski – slovenski Robin Hood?*](https://dlib.si/stream/URN:NBN:SI:DOC-EJIP2Y4S/193cefcc-2fac-4531-8fd9-d5b7ebcfa0a5/PDF)
6. [Pisno izročilo, *Predjamski grad v starih pisnih virih*](https://pisno-izrocilo.com/to-in-ono/predjamski-grad-v-starih-pisnih-virih)
7. [Monika Kropej Telban, *Belokranjsko jurjevanje*](https://vsakdanjik.zrc-sazu.si/jurjevanje/)
8. [*Tradicijski junak Peter Klepec na stičišču izročil*, Traditiones 46/1–2, 2017](https://ojs.zrc-sazu.si/traditiones/article/download/6557/6202/16354)
9. [Občina Osilnica, *Peter Klepec*](https://osilnica.si/2021/09/20/peter-klepec/)
10. [Slovenski etnografski muzej, *Obhodi kurentov*](https://www.etno-muzej.si/sl/obhodi-kurentov)
11. [*Kurenti in kurentovanja*, a pupils' research paper, 2020](https://zbirke.zotks.si/resources/Bronasto_OS_Etnologija_584815.pdf): the ježevka in fights
12. [*Vurberški Kresnik*, after Jakob Kelemina](https://gradovislovenije.si/vurberski-kresnik/)
13. [*Kresnik*, quoting Kelemina, *Bajke in pripovedke slovenskega ljudstva*](https://publishwall.si/hervardi/post/191966/kresnik): a secondary copy, check against the book
14. [*King Matjaž*, Thezaurus](https://thezaurus.org/indexbfc7.html)
15. [*Lepa Vida*, Dolenjska folk version](https://eucbeniki.sio.si/slo1/2672/Lepa%20Vida.pdf)
16. [*Lepa Vida*, e-učbeniki](https://eucbeniki.sio.si/slo1/2672/index1.html)
17. [Procopius quoted in *Slavic paganism*](https://wikipedia.com/wiki/Zirnitra)
18. [*Veles (god)*, with the text of the 971 treaty](https://en.wikipedia.org/wiki/Veles_(god))
