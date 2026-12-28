import { responsiveImage } from "@/lib/images";
import { intro } from "@/lib/biography.json";
import { biographyPortrait } from "@/lib/links";
import { portraitCredits } from "@/lib/photoCredits";
import EngBio from "./EngBio";
import Photo from "./Photo";
import { Arrow, Disclosure } from "./Sections";

// On dense screens the wider original provides a 2000px crop of the same portrait.
const largePortrait = responsiveImage("/homemrlg.png");

export default function Biography() {
    return (
        <div className="spread biography">
            <figure>
                <div className="bio-frame">
                    <Photo src={biographyPortrait} width={853} height={1280} sizes="(max-width: 859px) 90vw, (max-width: 1844px) 42vw, 830px"
                        source={<source media="(min-resolution: 2.25dppx), (min-width: 426px) and (min-resolution: 1.25dppx)"
                            type="image/webp" srcSet={largePortrait.srcSet} sizes="(max-width: 859px) 186vw, (max-width: 1844px) 84vw, 1540px" />}
                        alt="Portrait of Maxim Rysanov in a white shirt" className="bio-photo" />
                </div>
                {portraitCredits.biography && <figcaption className="photo-credit">Photo by {portraitCredits.biography}</figcaption>}
            </figure>
            <div>
                <p className="intro">{intro}</p>
                <Disclosure label="Read biography" className="biography-text">
                    <EngBio />
                </Disclosure>
                <a className="line" href="/Maxim-Rysanov-Biography.pdf" download>Download PDF <Arrow direction="down" /></a>
            </div>
        </div>
    );
}
