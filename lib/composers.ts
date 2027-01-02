// Each key is the public surname. Add verified programme spellings beside it.
// Match credits only at the start of a work, never names mentioned in its title.
const composers: Record<string, string[]> = {
    Akhunov: ["Sergey Akhunov"],
    Arensky: ["Anton Arensky"],
    Arnold: ["Malcolm Arnold", "Malcom Arnold"],
    Bacewicz: ["Grażyna Bacewicz"],
    Bach: ["J.S. Bach", "Johann Sebastian Bach", "C.P.E. Bach", "Carl Philipp Emanuel Bach"],
    Balogh: ["Máté Balogh"],
    Barber: ["Samuel Barber"],
    Bartók: ["Béla Bartók", "Bartók Béla"],
    Beethoven: ["Ludwig van Beethoven", "L. v. Beethoven", "L. van Beethoven", "van Beethoven"],
    Bloch: ["Ernest Bloch"],
    Boccherini: ["Luigi Boccherini"],
    Boulez: ["Pierre Boulez"],
    Brahms: ["Johannes Brahms", "J. Brahms"],
    Britten: ["Benjamin Britten"],
    Bruch: ["Max Bruch"],
    Bruckner: ["Anton Bruckner", "A. Bruckner"],
    Chausson: ["Ernest Chausson"],
    Chopin: ["Frédéric Chopin"],
    Copland: ["Aaron Copland"],
    Corelli: ["Arcangelo Corelli"],
    "d’Indy": ["Vincent d’Indy"],
    Debussy: ["Claude Debussy"],
    Desyatnikov: ["Leonid Desyatnikov"],
    Dohnányi: ["Dohnányi Ernő", "Ernő Dohnányi", "Ernst von Dohnányi"],
    Dünser: ["Richard Dünser"],
    Dvořák: ["Antonín Dvořák", "A. Dvořák"],
    Elgar: ["Edward Elgar", "E. Elgar"],
    Enescu: ["George Enescu"],
    Fauré: ["Gabriel Fauré"],
    Franck: ["César Franck"],
    Glass: ["Philip Glass"],
    Golijov: ["Osvaldo Golijov"],
    Górecki: ["Henryk Górecki"],
    Grieg: ["Edvard Grieg"],
    Grisey: ["Gérard Grisey"],
    Handel: ["Händel", "George Frideric Handel", "Georg Friedrich Händel", "Handel-Halvorsen"],
    Haydn: ["Joseph Haydn", "Franz Joseph Haydn"],
    Helps: ["Robert Helps"],
    Hidas: ["Frigyes Hidas"],
    Hindemith: ["Paul Hindemith"],
    Howells: ["Herbert Howells"],
    Ibert: ["Jacques Ibert"],
    Ichmouratov: ["Ichmuratov"],
    Jolivet: ["André Jolivet"],
    Kancheli: ["Giya Kancheli", "Gia Kancheli"],
    Khachaturian: ["Aram Khachaturian", "Aram Chatsjatoerjan"],
    Kodály: ["Zoltán Kodály", "Kodály Zoltán"],
    Korngold: ["Erich Wolfgang Korngold"],
    Kurtág: ["György Kurtág"],
    Liszt: ["Franz Liszt", "Liszt Ferenc"],
    Lučić: ["Franjo Lučić"],
    Lutosławski: ["Witold Lutosławski"],
    Mahler: ["Gustav Mahler"],
    Martinů: ["Bohuslav Martinů"],
    Mazzoli: ["Missy Mazzoli"],
    Mendelssohn: ["Felix Mendelssohn", "F. Mendelssohn Bartholdy"],
    Mozart: ["Wolfgang Amadeus Mozart", "W. A. Mozart"],
    Mussorgsky: ["Modest Mussorgsky"],
    Paganini: ["Niccolò Paganini"],
    Parać: ["Frano Parać"],
    Pärt: ["Arvo Pärt"],
    Penderecki: ["Krzysztof Penderecki"],
    Poulenc: ["Francis Poulenc"],
    Prokofiev: ["G. Prokofiev", "Gabriel Prokofiev", "Gabriel Prokofieff", "S. Prokofiev", "Sergei Prokofiev", "Sergej Prokofieff", "Sergej Prokofjev"],
    Rachmaninov: ["Rachmaninoff", "Sergei Rachmaninoff", "Sergei Rachmaninov"],
    Rautavaara: ["Einojuhani Rautavaara"],
    Ravel: ["Maurice Ravel"],
    Respighi: ["Ottorino Respighi"],
    "Rimsky-Korsakov": ["Nikolai Rimsky-Korsakov"],
    Saariaho: ["Kaija Saariaho"],
    Schnittke: ["Alfred Schnittke"],
    Schoenberg: ["Arnold Schoenberg", "Arnold Schönberg"],
    Schubert: ["Franz Schubert"],
    Schumann: ["Robert Schumann", "Clara Schumann"],
    Scriabin: ["Alexander Scriabin"],
    Shostakovich: ["Dmitri Shostakovich", "Dmitry Shostakovich", "Dmitrij Šostakovič", "Šostakovič", "Dmitri Sjostakovitsj"],
    Silvestrov: ["Valentin Silvestrov"],
    Skoryk: ["Myroslav Skoryk"],
    Strauss: ["Richard Strauss", "Johann Strauss"],
    Stravinsky: ["Igor Stravinsky", "Igor Stravinskij"],
    Tabakova: ["Dobrinka Tabakova", "D. Tabakova"],
    Taneyev: ["Taneïev", "Sergei Taneyev"],
    Tchaikovsky: ["Pyotr Ilyich Tchaikovsky", "Pjotr Iljitsch Tschaikowski", "Tschaikowski"],
    Vasks: ["Pēteris Vasks"],
    Verdi: ["Giuseppe Verdi"],
    Vivaldi: ["Antonio Vivaldi"],
    Wagner: ["Richard Wagner"],
    Weber: ["Carl Maria von Weber"],
    Woolrich: ["John Woolrich"],
    Zago: [],
};

function normalize(text: string) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
        .replace(/[’‘]/g, "'").replace(/[‐‑]/g, "-").replace(/[.\s]+/g, " ").trim();
}

const names = new Map<string, string>();
for (const [surname, aliases] of Object.entries(composers)) {
    for (const name of [surname, ...aliases]) names.set(normalize(name), surname);
}

const longestName = Math.max(...Array.from(names.keys(), name => name.split(" ").length));

// Verified exceptions for mixed credits, archive misspellings and title-only entries.
// Keep these exact so an unrelated work is never assigned the same composer.
const workCredits = new Map([
    [normalize("Madách / Liszt: Az ember tragédiája / Via crucis"), "Liszt"],
    [normalize("Woolwich Ulysses awakes for viola and string"), "Woolrich"],
    [normalize("Shubert Sonata Arpedgione"), "Schubert"],
    [normalize("Frank Prélude, Aria et Final"), "Franck"],
    [normalize("Märchenbilder op 113"), "Schumann"],
    [normalize("Fantasiestücke op 73."), "Schumann"],
    [normalize("Mozart-Divertimento for String Trio in E-Flat Major K. 563"), "Mozart"],
]);

function openingCredit(line: string) {
    // Older entries often omit the colon between a composer's name and the work.
    // A second name after a slash can be the arranger (Beethoven / Schulhoff).
    const words = line.split(/[:(,;/–—]|\s+-\s+/, 1)[0].trim().split(" ");
    for (let n = Math.min(words.length, longestName); n > 0; n--) {
        const name = names.get(words.slice(0, n).join(" "));
        if (name) return name;
    }
}

export function composerSurnames(programme: string[] = []) {
    const result = new Set<string>();
    for (const work of programme) {
        for (const part of work.split(/[;\n]/)) {
            const line = normalize(part);
            const credit = workCredits.get(line);
            if (credit) {
                result.add(credit);
                continue;
            }

            // Only continue through a list of bare credits. Stop at the first
            // title so a dedication, soloist or arranger cannot become a composer.
            const credits = line.replace(/^recording /, "").replace(/\s*\(world premiere\)/g, "");
            for (const item of credits.split(/\s*,\s*|\s+(?:and|&)\s+/)) {
                const exact = names.get(item);
                if (exact) {
                    result.add(exact);
                    continue;
                }
                const name = openingCredit(item);
                if (name) result.add(name);
                if (name || !/^[\p{L}-]+\/[\p{L}-]+$/u.test(item)) break;
            }
        }
    }
    return [...result];
}
