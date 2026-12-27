import { useEffect, useState } from "react";
import { Arrow, jump, SectionLink, sections, Strings, type SectionId } from "./Sections";
import { CloseButton, useModal } from "./Modal";

function Mark() {
    return (
        <svg viewBox="0 -42 100 64" className="mark" aria-hidden="true" fill="currentColor">
            {/* Tilt the staff and alto clef together so the clef stays on the third line. */}
            <g transform="skewY(-11.31)">
                <path fill="none" stroke="currentColor" strokeWidth="1.7" opacity=".85"
                    d="M0 -20H100M0 -10H100M0 0H100M0 10H100M0 20H100" />
                <g transform="translate(7 0)">
                    <path d="M0 -21H5.5V21H0ZM8 -21H10V21H8Z" />
                    <path d="M11 0Q15 -4 16 -9C17 -6 18 -5 20 -5C26 -5 26 -19 20 -19
                        Q17 -19 16 -17C21 -18 21 -12.5 17 -12.5C11 -12.5 12 -21 20 -21
                        C34 -21 33 -3 20 -3Q18 -3 17 -4L20 0L17 4Q18 3 20 3
                        C33 3 34 21 20 21C12 21 11 12.5 17 12.5C21 12.5 21 18 16 17
                        Q17 19 20 19C26 19 26 5 20 5C18 5 17 6 16 9Q15 4 11 0Z" />
                </g>
            </g>
        </svg>
    );
}

export default function Header() {
    const menu = useModal();
    const [active, setActive] = useState<SectionId>("home");

    useEffect(() => {
        const header = document.querySelector("header")!;
        const targets = sections.map(section => document.getElementById(section.id));
        const footer = document.querySelector("footer");
        let observer: IntersectionObserver;
        function measure() {
            const offset = header.offsetHeight;
            document.documentElement.style.setProperty("--offset", offset + "px");
            observer?.disconnect();
            const check = () => {
                const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
                let id: SectionId = "home";
                targets.forEach((element, index) => {
                    if (element && element.getBoundingClientRect().top <= offset + 8) id = sections[index].id;
                });
                setActive(end ? "contact" : id);
            };
            observer = new IntersectionObserver(check, { rootMargin: "-" + (offset + 7) + "px 0px 0px" });
            targets.forEach(target => target && observer.observe(target));
            if (footer) observer.observe(footer.lastElementChild || footer);
            check();
        }
        const resize = new ResizeObserver(measure);
        resize.observe(header);
        window.addEventListener("resize", measure);
        return () => {
            resize.disconnect();
            observer?.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);

    return (
        <header className="mast">
            <SectionLink id="home"><Mark /><span className="sr-only">Maxim Rysanov home</span></SectionLink>
            <button type="button" className="bars trigger" aria-label="Open menu"
                aria-expanded={menu.open} aria-controls="menu" onClick={menu.show}>
                <span /><span />
            </button>
            <dialog {...menu.props} id="menu" aria-label="Site menu" onKeyDown={menu.trapTab}>
                <div className="drawer">
                    <div className="drawer-head">
                        <Mark />
                        <CloseButton label="Close menu" close={menu.close} />
                    </div>
                    <nav aria-label="Main navigation">
                        {sections.map(({ id, label }, i) => (
                            <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}
                                style={{ animationDelay: i * 25 + "ms" }}
                                onClick={event => {
                                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                                    event.preventDefault();
                                    menu.close(() => jump(id));
                                }}>
                                {label}<Arrow direction="in" />
                            </a>
                        ))}
                    </nav>
                    <Strings />
                </div>
            </dialog>
        </header>
    );
}
