import Image from "next/image";
import EngBio from "./EngBio";
import { Arrow, Disclosure } from "./Sections";

export default function Biography() {
    return (
        <div className="spread biography">
            <Image src="/gallery/mr2.jpg" width={500} height={750}
                alt="Portrait of Maxim Rysanov in a white shirt" className="bio-photo" />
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
