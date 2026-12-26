import Image from "next/image";
import reviews from "@/reviews.json";
import { Arrow, Disclosure, SectionLink } from "./Sections";

type Review = Partial<(typeof reviews)[number]> & { quote: string; recording?: string };

const featured = reviews.find(review => review.byWhom === "Gramophone" &&
    review.publicationDate === "June 2017") ?? reviews[0];

// The homepage's Vasks testimonial is also in the Crescendo review.
const press: Review[] = [
    {
        quote: "He conducted so fantastically that I realized we were dealing with an exceptionally great conductor, someone truly worthy of our admiration — and that’s remarkable considering he’s also one of the greatest living violists.",
        byWhom: "Bartok Radio Concert Review",
        author: "Kristóf Csengery",
    },
    {
        quote: "It’s wonderful to find a recording like this; one that, as soon as it finishes, you want to start it all over again.",
        byWhom: "BBC Music Magazine",
        note: "Chamber Choice",
        publicationDate: "Christmas Issue, December 2024",
        recording: "Schumann: Viola",
    },
    ...reviews.filter(review => review !== featured).map(review =>
        review.byWhom === "Crescendo" ? { ...review, recording: "Pēteris Vasks: Viola Concerto & Voices" } : review
    ),
];

function Artwork({ name }: { name: string }) {
    return <Image alt={name} src={"/" + name + ".png"} width={110} height={48}
        sizes="(max-width: 859px) 24vw, (max-width: 1844px) 11vw, 200px" />;
}

export default function Reviews() {
    return (
        <>
            <figure className="pull-quote">
                <blockquote><span aria-hidden="true">“</span>{featured.quote}”</blockquote>
                <figcaption>
                    <strong>{featured.byWhom}</strong>{featured.publicationDate}
                    <div className="quote-album">
                        {featured.CDTitle}
                        <div className="artwork">
                            {featured.byWhom && <Artwork name={featured.byWhom} />}
                            {featured.label && <Artwork name={featured.label} />}
                        </div>
                    </div>
                </figcaption>
            </figure>
            <Disclosure label="All reviews" className="collection">
                {press.map(review => (
                    <article key={review.quote} className="review">
                        <div>
                            <h4>{review.link ? (
                                <a className="inline-action" href={review.link} target="_blank" rel="noopener noreferrer">
                                    {review.byWhom} <Arrow />
                                </a>
                            ) : review.byWhom || review.author}</h4>
                            {review.byWhom && review.author && <p>{review.author}</p>}
                            {review.publicationDate && <p>{review.publicationDate}</p>}
                            <div className="artwork">
                                {review.byWhom && review.byWhom !== "Bartok Radio Concert Review" &&
                                    <Artwork name={review.byWhom} />}
                                {review.label && <Artwork name={review.label} />}
                            </div>
                        </div>
                        <div>
                            {review.CDTitle && <h4>{review.CDTitle}</h4>}
                            {review.note && <p>{review.note}</p>}
                            <blockquote>“{review.quote}”</blockquote>
                            {review.recording &&
                                <SectionLink id="recordings">{review.recording} <Arrow /></SectionLink>}
                        </div>
                    </article>
                ))}
            </Disclosure>
        </>
    );
}
