import test from "node:test";
import assert from "node:assert/strict";
import { composerSurnames } from "./composers.ts";

test("keeps programme order and merges repeated and variant credits", () => {
    assert.deepEqual(composerSurnames([
        "Dohnányi Ernő: Amerikai rapszódia", "Edvard Grieg: Piano Concerto",
        "Antonín Dvořák: Symphony No. 9", "Ernst von Dohnányi – American Rhapsody",
        "A. Dvorak: Piano Quartet",
    ]), ["Dohnányi", "Grieg", "Dvořák"]);
});

test("handles compound surnames, dates, initials and older programmes", () => {
    assert.deepEqual(composerSurnames([
        "Nikolai Rimsky‑Korsakov: Overture", "Richard Dünser (*1959) Konzert",
        "J.S. Bach Cello Suite No. 1\nMozart and Britten", "Schubert, Poulenc, Debussy",
    ]), ["Rimsky-Korsakov", "Dünser", "Bach", "Mozart", "Britten", "Schubert", "Poulenc", "Debussy"]);
});

test("excludes the playwright, arranger and names inside work titles", () => {
    assert.deepEqual(composerSurnames([
        "Madách / Liszt: Az ember tragédiája / Via crucis",
        "Ludwig van Beethoven / Ervín Schulhoff – Rondo a capriccio",
        "Schubert : Arpeggione Sonata (arranged by D. Tabakova)",
        "Kurtag : Hommage à Robert Schumann",
    ]), ["Liszt", "Beethoven", "Schubert", "Kurtág"]);
});

test("omits unrecognised credits, session descriptions and missing programmes", () => {
    assert.deepEqual(composerSurnames(["", "Selected works", "Viola Masterclass",
        "Unknown composer: Variations on a theme by Mozart", "Jury of International Yuri Bashmet competition"]), []);
    assert.deepEqual(composerSurnames(), []);
});
