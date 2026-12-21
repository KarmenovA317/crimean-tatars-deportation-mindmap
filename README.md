# Deportation of the Crimean Tatars to Kazakhstan (1944)

An interactive mind map for the university course theme “Soviet Deportation Policy: The fate of peoples deported to Kazakhstan”.

**Live site:** https://karmenova317.github.io/crimean-tatars-deportation-mindmap/

![The mind map with all branches open](docs/screenshot.png)

## What is on the site

- **Mind map** with six branches and 40 topics: chronology and geography, causes and motives, local Kazakh response, conditions and adaptation, losses and consequences, source analysis. Dashed lines connect topics in different branches.
- **Evidence markers.** Every topic shows whether its facts are well supported, partly supported, disputed, corrected or not verified.
- **Route map** from Crimea to Kazakhstan and the other places of exile.
- **Timeline** from 1941 to 1990.
- **Sources** with links, and credits for every image.
- **Defense mode**, a full-screen walk through the branches with short talking points and a clock.

On phones the mind map becomes an accordion list.

## Keyboard

| Key | Action |
| --- | --- |
| Arrow keys | Move between topics |
| Enter | Open a branch or read a topic |
| Esc | Close the reading panel or leave defense mode |
| 1 to 6 | Jump to a branch |
| E | Expand or collapse all |
| + − 0 | Zoom in, zoom out, fit to screen |
| / | Search |
| D | Defense mode |

## How to edit the text

All text, numbers, sources, timeline events and map points are in [`data.json`](data.json). There is no build step: change the file, commit and push, and GitHub Pages updates the site.

- `branches[].nodes[]` holds the topics. `lead`, `text`, `figures`, `chart`, `quote`, `check` and `sources` are shown in the reading panel.
- `check.status` is one of `confirmed`, `partial`, `disputed`, `corrected`, `unverified`.
- `talking` holds the points for defense mode.
- `sources` and `images` are listed once and referred to by their keys.

To run the site on your own computer, start any static server in this folder, for example `python3 -m http.server`, and open http://localhost:8000. Opening `index.html` as a file does not work, because browsers block `data.json` there. After the first visit the site also works offline.

## Claims that could not be verified

- The text of a State Defense Committee decree of 2 April 1944. Only Bugai mentions it.
- The figure of 3,725 Crimean Tatars in a memo of 1 February 1946.
- The memoir of Chongar Umerov.
- “Over 17,000” Crimean Tatars in the Red Army.
- The exact number of Crimean Tatar Heroes of the Soviet Union, 6 to 8.
- Crimean Tatars working on cotton fields in Kazakhstan.
- The number of Crimean Tatars who died in Kazakhstan.
- Why settlement places in 1944 and 1953 do not match.

## Sources

### Archival document

- State Defense Committee of the USSR, 11 May 1944. [State Defense Committee Decree No. 5859ss, “On the Crimean Tatars”](https://en.wikisource.org/wiki/State_Defense_Committee_Decree_No._5859ss). English translation by the Library of Congress, on Wikisource.
- State Defense Committee of the USSR, 2 June 1944. [State Defense Committee Decree No. 5984ss on Bulgarians, Greeks and Armenians of Crimea](https://ru.wikisource.org/wiki/%D0%9F%D0%BE%D1%81%D1%82%D0%B0%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%93%D0%9A%D0%9E_%E2%84%96_5984%D1%81%D1%81_%D0%BE%D1%82_02.06.44). Russian text on Wikisource.
- Presidium of the Supreme Soviet of the USSR, 5 September 1967. [Decree No. 493, “On citizens of Tatar nationality, formerly living in the Crimea”](https://en.wikipedia.org/wiki/Ukaz_493). Overview with references on Wikipedia; scan of the gazette on Wikimedia Commons.

### Academic article

- Razhepaeva F. Z., 2021. [Crimean Tatars: deportation and fate of the people in Kazakhstan](https://bulhistphaa.enu.kz/index.php/main/article/view/138). Bulletin of L. N. Gumilyov ENU, 4(137), pp. 92–106. DOI 10.32523/2616-7255-2021-137-4-92-106.
- Suleimenova D. K., 2016. [Deportation of the Crimean Tatars to Kazakhstan](https://web.archive.org/web/20221104215904/https://articlekz.com/article/18277). Bulletin of KazNPU, 1(48), pp. 336–339. The live page is offline; this is the archived copy.
- Kalybekova M. Ch., 2015. [Deportation of peoples to Kazakhstan during the Great Patriotic War](https://www.sibran.ru/upload/iblock/b73/b738851c16c2418e1e096f0434f41b03.pdf). Humanities in Siberia, 22(1), pp. 98–102.
- Pohl J. O., 2024. [The 1944 Soviet Deportation of Crimean Tatars to Uzbekistan and the Urals as Special Settlers](https://ejournals.eu/en/journal_article_files/full_text/0193d441-3a8b-7213-9ad7-b3ed78705b3a/download). Wschodnioznawstwo. DOI 10.4467/20827695WSC.24.003.20618. Cites the State Archive of the Russian Federation.
- Bugai N. F., 1990s. [Deportation of Peoples](https://scepsis.net/library/id_1237.html). Republished by Scepsis (in Russian).
- Kurtseitov R. D., 2024. [Forced resettlement of the Crimean Tatar people in 1944 and the abolition of the Crimean ASSR](https://journals.rcsi.science/2313-612X/article/download/266527/245474). Crimean Historical Review, 11(1), pp. 46–82. DOI 10.22378/kio.2024.1.46-82.
- Kurtseitov R. D., 2016. [The Second World War and the Crimean Tatars: military service, Soviet and modern myths of collaboration](https://periodicals.karazin.ua/ssms/article/download/8040/7522). Karazin University Bulletin, issue 37.
- Kydyralina Zh. U., 2012. [From the history of the deportation of the Crimean Tatar people to Kazakhstan](http://dspace.nbuv.gov.ua/bitstream/handle/123456789/45865/19-Kydyralina.pdf). Kultura narodov Prichernomorya, 228, pp. 75–77. We could read it only through the Wikipedia summary. The library server does not always respond.
- Abdulkhairov A. Z., 2019. [Crimean Tatars in special settlement in the Kazakh SSR (1944–1957)](https://www.elibrary.ru/item.asp?id=39200501). Uchenye zapiski KIPU, 1–2, pp. 52–58. We could read it only through the Wikipedia summary.

### Oral history

- Zhankadamova G., Atantayeva B., Akhmetova R., 2023. [Deportation processes in East Kazakhstan in the context of oral history](https://bulletin-history.kaznu.kz/index.php/1-history/article/download/1727/957/4081). KazNU Bulletin, History series, 3(110). DOI 10.26577/JH.2023.v110.i3.07.

### Document collection

- Bekirova G. (ed.), 2014. [“We saw hell on earth…”: 70 years since the deportation of the Crimean Tatar people](https://vtoraya-literatura.com/pdf/my_videli_ad_na_zemle_k_70-letiyu_deportatsii_kryskotatarskogo_naroda_2014__ocr.pdf). Kyiv, Stylos. Documents and testimonies (in Russian).
- Archive of the President of the Republic of Kazakhstan, 2019. [From the History of Deportations. Kazakhstan, 1939–1945. Volume 3](http://archive.president.kz/ru/publications/sborniki/). Almaty, LEM, 708 pp. Catalogue page.
- Anes G. (ed.), 1998. [Deported Peoples of Kazakhstan: Time and Fate](https://kazneb.kz/kk/catalogue/view/1110971). Almaty, Arys. National Library catalogue record.

### Dataset or map

- Temirgaleev R., after Zemskov V. N., Special Settlers in the USSR, 1930–1960 (Nauka, 2005, pp. 213–224), 2022. [Map of Crimean Tatar special settlers by region on 1 January 1953](https://commons.wikimedia.org/wiki/File:%D0%A7%D0%B8%D1%81%D0%BB%D0%B5%D0%BD%D0%BD%D0%BE%D1%81%D1%82%D1%8C_%22%D1%81%D0%BF%D0%B5%D1%86%D0%BF%D0%BE%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D1%86%D0%B5%D0%B2%22-%D0%BA%D1%80%D1%8B%D0%BC%D1%81%D0%BA%D0%B8%D1%85_%D1%82%D0%B0%D1%82%D0%B0%D1%80_%D0%BF%D0%BE_%D1%81%D1%83%D0%B1%D1%8A%D0%B5%D0%BA%D1%82%D0%B0%D0%BC_%D0%A1%D0%A1%D0%A1%D0%A0_%D0%BD%D0%B0_1_%D1%8F%D0%BD%D0%B2%D0%B0%D1%80%D1%8F_1953_%D0%B3.png). Wikimedia Commons.

### Report

- Human Rights Watch (Helsinki Watch), 1991. [“Punished Peoples” of the Soviet Union: The Continuing Legacy of Stalin’s Deportations](https://www.hrw.org/reports/pdfs/u/ussr/ussr.919/usssr919full.pdf). New York.

### Encyclopedia

- Russian Wikipedia, read in 2026. [Crimean Tatars in Kazakhstan](https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D1%8B%D0%BC%D1%81%D0%BA%D0%B8%D0%B5_%D1%82%D0%B0%D1%82%D0%B0%D1%80%D1%8B_%D0%B2_%D0%9A%D0%B0%D0%B7%D0%B0%D1%85%D1%81%D1%82%D0%B0%D0%BD%D0%B5). Summarises Kydyralina, Abdulkhairov and the census.
- English Wikipedia, read in 2026. [Deportation of the Crimean Tatars](https://en.wikipedia.org/wiki/Deportation_of_the_Crimean_Tatars). Used as an index to Uehling, Williams, Buckley, Ediev and others.
- English Wikipedia, read in 2026. [Kazakh famine of 1930–1933](https://en.wikipedia.org/wiki/Kazakh_famine_of_1930%E2%80%931933). Compares the published death estimates.
- English Wikipedia, read in 2026. [Amet-khan Sultan](https://en.wikipedia.org/wiki/Amet-khan_Sultan). Biography with references.

### Textbook

- Atamura publishing house, online edition. [History of Kazakhstan, Grade 11](https://atamuraweb.kz/?page_id=18820). Chapter on deported peoples.

### Press

- Kazakhstanskaya Pravda, online. [Facts of history: the deportation of Turkic peoples to Kazakhstan](https://kazpravda.kz/n/fakty-istorii-deportatsiya-tyurkskih-narodov-v-kazahstan/). State newspaper.
- e-history.kz, online. [Deportation. The long resistance of the Crimean Tatars](https://e-history.kz/ru/news/show/28627/). Kazakhstan’s state history portal.
- Krym.Realii, 2016. [Crimean Tatars in the Second World War: myths and realities](https://ru.krymr.com/a/28100021.html). Radio Free Europe / Radio Liberty.
- crimeantatars.club, online. [Deported Crimean Tatars built up tobacco growing in Kazakhstan](https://www.crimeantatars.club/life/diaspora/deportirovannye-krymskie-tatary-podnimali-v-kazahstane-tabakovodstvo). Community website.

### Testimony

- Krym.Realii with the Unutma project, 2019. [Testimony of Uriye Memetova](https://ru.krymr.com/a/deportacia-krymskih-tatar-uriye-memetova/30052837.html). Radio Free Europe / Radio Liberty.
- Krym.Realii with the Unutma project, 2019. [Testimony of Abdugafar Mambetov](https://ru.krymr.com/a/depotaciya-krimskih-tatar-abdugafar-mambetov/29693147.html). Radio Free Europe / Radio Liberty.
- Argument, 2016. [Testimony of Kemal Dzhelilov, in “Memories of the repressed”, part 2](https://argumentua.com/stati/deportatsiya-krymskotatarskogo-naroda-vospominaniya-repressirovannykh-chast-2). Collected testimonies (in Russian).
- The New Times, 2014. [Family memoir of the 1944 deportation](https://newtimes.ru/articles/detail/82573/). Magazine article (in Russian).
- Sibir.Realii, 2024. [“Father remembered the deportation, drank and cried.” Crimean Tatars in Kazakhstan mark their day of memory](https://www.sibreal.org/a/otets-vspominal-deportatsiyu-vypival-i-plakal-krymskie-tatary-v-kazahstane-otmechayut-den-pamyati/32952099.html). Radio Free Europe / Radio Liberty.
- Current Time, 2024. [“Grandmother and grandfather did not like to be pitied”: descendants of deported peoples speak](https://www.currenttime.tv/a/32952097.html). Radio Free Europe / Radio Liberty.

## Image credits

| File | Description | Author, date | Licence | Original |
| --- | --- | --- | --- | --- |
| `prewar.webp` | Crimean Tatar men in a studio portrait, 1920. From the collection of the Crimean Ethnographic Museum. | Unknown, 1920 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crimean_Tatars,_1920.jpg) |
| `uskut.webp` | The mountain village of Uskut in 1945, a year after its Crimean Tatar residents were removed. | Unknown, 1945 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Uskut.jpg) |
| `funeral.webp` | A Crimean Tatar funeral in Krasnovishersk, Molotov Region (Urals), 1944. No free photograph from Kazakhstan was found. | Unknown, 1944 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Funeral.jpg) |
| `yazva.webp` | Exiled Crimean Tatars at timber rafting on the Yazva river, Urals, 1948. | Unknown, 1948 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Exiled_Crimean_Tatars_near_the_river_of_Yazva.jpg) |
| `deported48.webp` | Former residents of the Crimean villages of Otuzy and Shelen in exile near Krasnovishersk, Urals, 1948. | Unknown, 1948 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deported_from_Crimea.jpg) |
| `elderly.webp` | Ismi, a mother of nine, in front of wooden housing in Krasnovishersk, Urals, 1946. | Unknown, 1946 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crimean_Tatars_elderly_in_exile.jpg) |
| `amet.webp` | Amet-Khan Sultan beside his Yak-7 fighter, 1942. | Unknown, 1942 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amet-khan_Sultan_with_Yak-7.jpg) |
| `award.webp` | An archival record at work: the 1945 award list that put Amet-Khan Sultan forward for his second gold star. | Soviet military archive document, 1945 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Award_list_Amet-khan_Sultan.jpg) |
| `lyumanov.webp` | Nomination of battalion commander Emir Lyumanov for Hero of the Soviet Union. The form names him as a Crimean Tatar. He received the Order of Lenin instead. | Unknown, 1941 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Emir_Lyumanov_nomination_for_the_title_Hero_of_the_Soviet_Union.jpg) |
| `alphabet.webp` | The 1938 table that moved written Crimean Tatar from Latin to Cyrillic letters. Six years later publishing stopped altogether. | Unknown, 1938 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crimean_Tatar_alphabet_Janalif-Cyrillic.png) |
| `flyer.webp` | A 1951 flyer inviting collective farmers from other regions to move to “rich and fertile” Crimea. | Resettlement Department, 1951 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Agitation_flyer_crimea_russians_resettlement.jpg) |
| `gazette.webp` | The Supreme Soviet gazette of 1967 with Decree No. 493. It cleared the people of the mass charge but did not let them go home. | Supreme Soviet of the USSR, 1967 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%D0%A3%D0%BA%D0%B0%D0%B7_493_-_%D0%92%D0%B5%D0%B4%D0%BE%D0%BC%D0%BE%D1%81%D1%82%D0%B8_%D0%92%D0%B5%D1%80%D1%85%D0%BE%D0%B2%D0%BD%D0%BE%D0%B3%D0%BE_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D0%B0_%D0%A1%D0%BE%D1%8E%D0%B7%D0%B0_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D1%85_%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D0%B8%D1%81%D1%82%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D1%85_%D0%A0%D0%B5%D1%81%D0%BF%D1%83%D0%B1%D0%BB%D0%B8%D0%BA_%E2%84%96_36,_1967_%D0%B3.jpg) |
| `sudak.webp` | Memorial to the deportation of 18 May 1944 in Sudak, Crimea, photographed in 2010. | Lystopad, 2010 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:18_May_Monument_in_Sudak_%28Monument_of_Crimean_Tatars_Deportation%29.jpg) |

The images were resized and converted to WebP. The site shows them with a light sepia tone. Images under a CC BY-SA licence stay under that licence.

Map outlines come from [Natural Earth](https://www.naturalearthdata.com/) (public domain) through [world-atlas](https://github.com/topojson/world-atlas). The gold emblem is the tamga from the Crimean Tatar flag.

Fonts: [Cormorant](https://github.com/CatharsisFonts/Cormorant) and [Inter](https://github.com/rsms/inter), both under the SIL Open Font License 1.1.

## Technology

Plain HTML, CSS and JavaScript modules with hand-written SVG. No frameworks, no trackers, no requests to other servers.
