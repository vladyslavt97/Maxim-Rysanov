import { useEffect, useState } from "react";
import { Arrow, jump, SectionLink, sections, Strings, type SectionId } from "./Sections";
import { CloseButton, useModal } from "./Modal";

function Mark() {
    return (
        <svg viewBox="0 0 100 64" className="mark" aria-hidden="true" fill="none"
            stroke="currentColor" strokeWidth="3">
            <path d="M0 35 100 2M0 44 100 11M0 53 100 20M0 62 100 29" />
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
