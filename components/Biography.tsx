import { getImageProps } from "next/image";
import { biographyPortrait } from "@/lib/links";
import { portraitCredits } from "@/lib/photoCredits";
import EngBio from "./EngBio";
import Photo from "./Photo";
import { Arrow, Disclosure } from "./Sections";

// On dense screens the wider original provides a 2000px crop of the same portrait.
const { props: largePortrait } = getImageProps({
    src: "/homemrlg.png", width: 3704, height: 3000, alt: "",
    sizes: "(max-width: 859px) 186vw, (max-width: 1844px) 84vw, 1540px",
});

export default function Biography() {
    return (
        <div className="spread biography">
            <figure>
                <div className="bio-frame">
                    <Photo src={biographyPortrait} width={853} height={1280} unoptimized
                        source={<source media="(min-resolution: 2.25dppx), (min-width: 426px) and (min-resolution: 1.25dppx)"
                            srcSet={largePortrait.srcSet} sizes={largePortrait.sizes} />}
                        alt="Portrait of Maxim Rysanov in a white shirt" className="bio-photo" />
                </div>
                {portraitCredits.biography && <figcaption className="photo-credit">Photo by {portraitCredits.biography}</figcaption>}
            </figure>
            <div>
                <p className="intro">Maxim Rysanov is a Grammy-nominated Ukrainian-British violist and conductor whose vivid colors and charismatic energy light up concert halls and the studio alike.</p>
                <Disclosure label="Read biography" className="biography-text">
                    <EngBio />
                </Disclosure>
                <a className="line" href="/Rysanov_Biography_24-25.pdf" download>Download PDF <Arrow direction="down" /></a>
            </div>
        </div>
    );
}
