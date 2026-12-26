import { contact, paragraphs } from "@/lib/biography.json";

export default function EngBio() {
    return (
        <div className="biography-copy">
            {paragraphs.map((text, index) => <p key={index}>{text}</p>)}
            <aside className="biography-contact">
                <p>{contact.note}</p>
                <a href={`https://${contact.website}`}>{contact.website}</a>
                <a href="tel:+447798531819">{contact.phone}</a>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </aside>
        </div>
    );
}
