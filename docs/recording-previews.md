# Adding recording previews

Place finished MP3 clips of up to 30 seconds in `public/recordings/previews/`. Create the folder if needed. Only include audio cleared for public hosting. Visitors can download the whole file, so keep full recordings outside `public/`.

Each clip uses its cover image’s filename with the extension changed to `.mp3`. Match the spelling and case below. You can add one album at a time without editing the catalogue or configuring an API key.

| Album | MP3 filename |
| --- | --- |
| Dobrinka Tabakova: Sun Triptych | `sun-triptych.mp3` |
| Schumann: Viola | `schumann.mp3` |
| Mozart: Divertimento in E-flat major, K. 563 | `mozart.mp3` |
| Dobrinka Tabakova: Orchestral Works & Concerti | `1-tabakova.mp3` |
| Around the World in 80 Minutes | `1-minutes.mp3` |
| Pēteris Vasks: Viola Concerto & Voices | `1_vasks.mp3` |
| In Schubert’s Company | `2_shubert.mp3` |
| Maxim Rysanov plays Martinů | `3_martinu.mp3` |
| Mozart: Sinfonia Concertante | `4_mozart.mp3` |
| Dobrinka Tabakova: String Paths | `5_dobrinka.mp3` |
| Pavane | `6_pavane.mp3` |
| Schubert, Tchaikovsky & Bruch | `7_bruch.mp3` |
| Beethoven | `8_beethoven.mp3` |
| Brahms Viola II | `9_brahms.mp3` |
| J. S. Bach: Suites Nos. 1, 4 & 5 | `10_bach.mp3` |
| J. S. Bach: Suites Nos. 2, 3 & 6 | `10_bach2.mp3` |
| Brahms Viola | `11_brahms.mp3` |
| Bach: Inventions & Partita | `12_janine.mp3` |
| Kancheli: Styx / Tavener: The Myrrh-Bearer | `13_kanchelli.mp3` |
| Works for Viola and Piano | `14_chang.mp3` |

Restart the development server after adding files or build a new deployment for Vercel. Open `/#recordings` to check the Play buttons. Albums without clips still show their streaming and label links.
