import type { ReactNode } from "react";
import type { ConcertProps } from "@/interfaces";
import { gallery } from "@/lib/gallery";
import { getArchiveYears } from "@/lib/pastConcerts";
import { getCurrentConcerts } from "@/lib/mongodb";
import { getUploads, type Upload } from "@/lib/youtube";
import { getRecordingPreviews } from "@/lib/recordingPreviews";
import { sections, Section, type SectionId } from "@/components/Sections";
import Hero from "@/components/Hero";
import Biography from "@/components/Biography";
import Concerts from "@/components/Concerts";
import RecordingsList from "@/components/RecordingsList";
import Media from "@/components/Media";
import Reviews from "@/components/Reviews";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export async function getStaticProps() {
    const [initialConcerts, archiveYears, previews, uploads] = await Promise.all([
        getCurrentConcerts().catch(() => {
            console.error("Concert feed unavailable during page generation.");
            return null;
        }),
        getArchiveYears().catch(() => {
            console.error("Concert archive index unavailable.");
            return null;
        }),
        getRecordingPreviews(),
        getUploads().catch(() => {
            console.warn("YouTube feed unavailable. Showing selected performances.");
            return null;
        }),
    ]);
    return {
        props: { initialConcerts, archiveYears, asOf: Date.now(), previews, uploads, gallery },
        revalidate: 60,
    };
}

type HomeProps = ConcertProps & {
    previews: Record<string, string>;
    uploads: Upload[] | null;
    gallery: typeof gallery;
};

export default function Home({ previews, uploads, gallery, ...props }: HomeProps) {
    const content: Record<SectionId, ReactNode> = {
        home: <Hero />,
        biography: <Biography />,
        concerts: <Concerts {...props} />,
        recordings: <RecordingsList previews={previews} />,
        media: <Media uploads={uploads} asOf={props.asOf} />,
        reviews: <Reviews />,
        gallery: <Gallery photos={gallery} />,
        contact: <><Contact /><Footer photos={gallery} /></>,
    };
    return sections.map(info => (
        <Section key={info.id} info={info}>{content[info.id]}</Section>
    ));
}
