import { dimensions } from "@/lib/images";
import Photo from "./Photo";
import { Arrow, SectionLink } from "./Sections";
import HeroStaff from "./HeroStaff";

const portraits = {
    violist: { photo: "/violist-cutout.png", sizes: "(max-aspect-ratio: 1/1) 84vw, 49vw", alt: "Maxim Rysanov smiling with his viola and bow" },
    conductor: { photo: "/conductor-cutout.png", sizes: "(max-aspect-ratio: 1/1) 74vw, 58vw", alt: "Maxim Rysanov conducting with outstretched arms" },
};

export default function Hero() {
    return (
        <>
            <div className="poster">
                <HeroStaff />
                <div className="poster-portraits">
                    {Object.entries(portraits).map(([role, { photo, sizes, alt }]) => (
                        <Photo key={role} className={"portrait " + role} src={photo} alt={alt}
                            {...dimensions(photo)} sizes={sizes} loading="eager" fetchPriority="high" />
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
