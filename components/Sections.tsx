import { useId, useState, type ReactNode, type MouseEvent } from "react";
import { motion } from "framer-motion";
import Router from "next/router";

export const sections = [
    { id: "home", label: "Home" },
    { id: "biography", label: "Biography" },
    { id: "concerts", label: "Concerts" },
    { id: "recordings", label: "Recordings" },
    { id: "media", label: "Media" },
    { id: "reviews", label: "Reviews" },
    { id: "gallery", label: "Gallery" },
    { id: "contact", label: "Contact" },
] as const;
type SectionInfo = (typeof sections)[number];
export type SectionId = SectionInfo["id"];
export const ease = [0.22, 1, 0.36, 1] as const;

export function jump(id: SectionId) {
    const target = document.getElementById(id);
    if (!target) {
        void Router.push("/#" + id);
        return;
    }
    const hash = "#" + id;
    if (location.hash !== hash) history.pushState(null, "", hash);
    document.getElementById(id + "-title")?.focus({ preventScroll: true });
    target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
}

export function sectionClick(e: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    jump(id);
}

export function SectionLink({ id, children }: { id: SectionId; children: ReactNode }) {
    return <a href={"#" + id} onClick={e => sectionClick(e, id)}>{children}</a>;
}

export function Section({ info, children }: { info: SectionInfo; children: ReactNode }) {
    const { id, label } = info;
    const dark = ["concerts", "media", "contact"].includes(id);
    return (
        <section id={id} aria-labelledby={id + "-title"}
            className={id === "home" ? "hero" : "chapter" + (dark ? " blue" : "")}>
            {id !== "home" && (
                <motion.h2 id={id + "-title"} tabIndex={-1} className="chapter-title"
                    initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={{ once: true }}>
                    {label}
                </motion.h2>
            )}
            {children}
        </section>
    );
}

export function Strings({ hero = false }: { hero?: boolean }) {
    return (
        <svg aria-hidden="true" className="strings" viewBox="0 0 1000 220" preserveAspectRatio="none">
            {[0, 1, 2, 3].map(i => (
                <path key={i} vectorEffect="non-scaling-stroke"
                    transform={"translate(0 " + i * 22 + ")"}
                    d={hero
                        ? "M-10 91 C154 126 263 176 465 107 S845 13 1010 7"
                        : "M-10 104 C366 171 573 -36 1010 24"} />
            ))}
        </svg>
    );
}

export function Arrow({ direction = "out" }: { direction?: "out" | "in" | "up" | "down" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={"arrow " + direction}>
            <path d="M12 22V2M2 12 12 2l10 10" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
    );
}

export function Disclosure({ label, children, className = "" }: {
    label: ReactNode; children: ReactNode; className?: string;
}) {
    const [expanded, setExpanded] = useState(false);
    const id = useId();
    return (
        <div className={"disclosure " + className}>
            <h3>
                <button type="button" className="line" aria-expanded={expanded}
                    aria-controls={id} onClick={() => setExpanded(!expanded)}>
                    {label}<span aria-hidden="true" className="plus" />
                </button>
            </h3>
            <div id={id} className="details">
                <div>{children}</div>
            </div>
        </div>
    );
}
