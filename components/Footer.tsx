import type { GalleryPhoto } from "@/lib/gallery";
import { social } from "@/lib/links";
import { portraitCredits } from "@/lib/photoCredits";
import { Arrow, SectionLink } from "./Sections";

function PhotoCredits({ photos }: { photos: GalleryPhoto[] }) {
    const credits = new Map<string, { labels: string[]; numbers: number[] }>();
    function add(name: string, placement: string | number) {
        if (!name) return;
        const group = credits.get(name) ?? { labels: [], numbers: [] };
        if (typeof placement === "number") group.numbers.push(placement);
        else group.labels.push(placement);
        credits.set(name, group);
    }

    add(portraitCredits.violist, "Home · Viola");
    add(portraitCredits.conductor, "Home · Conductor");
    add(portraitCredits.biography, "Biography");
    photos.forEach(({ photographer }, index) => add(photographer, index + 1));

    if (!credits.size) return null;
    return (
        <details className="photo-credits">
            <summary>Photo credits <span className="plus" aria-hidden="true" /></summary>
            <dl>
                {Array.from(credits, ([name, { labels, numbers }]) => (
                    <div key={name}>
                        <dt>{name}</dt>
                        <dd>{labels.join(" · ")}{labels.length && numbers.length ? " · " : ""}
                            {numbers.length > 0 && "Gallery " + numbers.join(", ")}
                        </dd>
                    </div>
                ))}
            </dl>
        </details>
    );
}

export default function Footer({ photos }: { photos: GalleryPhoto[] }) {
    return (
        <footer>
            <SectionLink id="home">Back to top <Arrow direction="up" /></SectionLink>
            <PhotoCredits photos={photos} />
            <div className="footer-links">
                {Object.entries(social).map(([name, href]) => (
                    <a key={name} href={href}>{name} <Arrow /></a>
                ))}
                <p>Website by <a href="https://www.facebook.com/vladyslav.tsurkanenko/">Vladyslav Tsurkanenko</a></p>
            </div>
            <span className="end" aria-hidden="true" />
        </footer>
    );
}
