import Photo from "./Photo";
import { dimensions } from "@/lib/images";
import reviews from "@/reviews.json";
import { Arrow, Disclosure, SectionLink } from "./Sections";

type Review = Partial<(typeof reviews)[number]> & { quote: string; recording?: string };

const gramophone = reviews.find(review => review.byWhom === "Gramophone" &&
    review.publicationDate === "June 2017") ?? reviews[0];

const featured: Review[] = [
    gramophone,
    {
        quote: "He conducted so fantastically that I realized we were dealing with an exceptionally great conductor, someone truly worthy of our admiration — and that’s remarkable considering he’s also one of the greatest living violists.",
        byWhom: "Bartók Radio Concert Review",
        author: "Kristóf Csengery",
    },
];

// The homepage's Vasks testimonial is also in the Crescendo review.
const press: Review[] = [
    {
        quote: "It’s wonderful to find a recording like this; one that, as soon as it finishes, you want to start it all over again.",
        byWhom: "BBC Music Magazine",
        note: "Chamber Choice",
        publicationDate: "Christmas Issue, December 2024",
        recording: "Schumann: Viola",
    },
    ...reviews.filter(review => !featured.includes(review)).map(review =>
        review.byWhom === "Crescendo" ? { ...review, recording: "Pēteris Vasks: Viola Concerto & Voices" } : review
    ),
];

function Artwork({ name }: { name: string }) {
    const src = "/" + encodeURIComponent(name) + ".png";
    return (
        <span className="review-logo">
            <Photo alt={name} src={src} {...dimensions(src)}
                sizes="(max-width: 859px) 24vw, (max-width: 1844px) 11vw, 200px" />
        </span>
    );
}

export default function Reviews() {
    return (
        <>
            <div className="featured-reviews">
                {featured.map(review => (
                    <figure className="pull-quote" key={review.quote}>
                        <blockquote><span aria-hidden="true">“</span>{review.quote}”</blockquote>
                        <figcaption>
                            <strong>{review.byWhom}</strong>
                            {review.author && <p>{review.author}</p>}
                            {review.publicationDate && <p>{review.publicationDate}</p>}
                            {review.CDTitle && (
                                <div className="quote-album">
                                    {review.CDTitle}
                                    <div className="artwork">
                                        {review.byWhom && <Artwork name={review.byWhom} />}
                                        {review.label && <Artwork name={review.label} />}
                                    </div>
                                </div>
                            )}
                        </figcaption>
                    </figure>
                ))}
            </div>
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
                                {review.byWhom && <Artwork name={review.byWhom} />}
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
