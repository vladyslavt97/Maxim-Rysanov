import { social } from "@/lib/links";
import { Arrow, SectionLink } from "./Sections";

// Content task: add the owner's approved names and corresponding photo numbers.
const credits: string[] = [];

export default function Footer() {
    return (
        <footer>
            <SectionLink id="home">Back to top <Arrow direction="up" /></SectionLink>
            <div className="footer-links">
                {Object.entries(social).map(([name, href]) => (
                    <a key={name} href={href}>{name} <Arrow /></a>
                ))}
                {credits.length > 0 && (
                    <details>
                        <summary>Photo credits</summary>
                        {credits.map(line => <p key={line}>{line}</p>)}
                    </details>
                )}
                <p>Website by <a href="https://www.facebook.com/vladyslav.tsurkanenko/">Vladyslav Tsurkanenko</a></p>
            </div>
            <span className="end" aria-hidden="true" />
        </footer>
    );
}
