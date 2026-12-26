import { biographyPortrait } from "@/lib/links";
import EngBio from "./EngBio";
import Photo from "./Photo";
import { Arrow, Disclosure } from "./Sections";

export default function Biography() {
    return (
        <div className="spread biography">
            <div className="bio-frame">
                <Photo src={biographyPortrait} width={3704} height={3000}
                    sizes="(max-width: 859px) 186vw, (max-width: 1844px) 84vw, 1540px"
                    alt="Portrait of Maxim Rysanov in a white shirt" className="bio-photo" />
            </div>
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
