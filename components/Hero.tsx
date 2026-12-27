import type { StaticImageData } from "next/image";
import violist from "../mainviolist.jpg";
import conductor from "../mainconductor.jpg";
import Photo from "./Photo";
import { Arrow, SectionLink } from "./Sections";
import HeroStaff from "./HeroStaff";

// The masks follow each original at native resolution, including the fine hair edges.
const portraits: Record<"violist" | "conductor", { photo: StaticImageData; mask: string; alt: string }> = {
    violist: { photo: violist, mask: "/violist-mask.png", alt: "Maxim Rysanov smiling with his viola and bow" },
    conductor: { photo: conductor, mask: "/conductor-mask.png", alt: "Maxim Rysanov conducting with outstretched arms" },
};

export default function Hero() {
    return (
        <>
            <div className="poster">
                <HeroStaff />
                <div className="poster-portraits">
                    {Object.entries(portraits).map(([role, { photo, mask, alt }]) => (
                        <Photo key={role} className={"portrait " + role} src={photo} alt={alt} preload
                            style={{ maskImage: "url(" + mask + ")", WebkitMaskImage: "url(" + mask + ")" }}
                            sizes="(max-aspect-ratio: 1/1) 95vw, 68vw" />
                    ))}
                </div>
                <div className="poster-title">
                    <h1 id="home-title" tabIndex={-1}>
                        <span className="title-line"><span>Maxim</span></span>{" "}
                        <span className="title-line"><span>Rysanov</span></span>
                    </h1>
                    <p className="title-line"><span>Violist &amp; Conductor</span></p>
                </div>
            </div>
            <div className="action-strip">
                <SectionLink id="recordings"><span className="play" aria-hidden="true" />Listen</SectionLink>
                <SectionLink id="concerts">Concerts <Arrow /></SectionLink>
            </div>
        </>
    );
}
