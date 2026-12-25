import { FiCopy } from "react-icons/fi";
import { useState } from "react";
import contacts from "@/lib/contacts.json";
import { Arrow, Disclosure, Strings } from "./Sections";
import Footer from "./Footer";

function Email({ email }: { email: string }) {
    const [feedback, setFeedback] = useState("");
    async function copy() {
        try {
            await navigator.clipboard.writeText(email);
            setFeedback("Copied");
        } catch {
            setFeedback("Select the email to copy it.");
        }
    }
    return (
        <div className="email">
            <a href={"mailto:" + email}>{email}</a>
            <button type="button" onClick={copy} aria-label={"Copy " + email}><FiCopy aria-hidden="true" /></button>
            <span role="status">{feedback}</span>
        </div>
    );
}

export default function Contact() {
    return (
        <>
            {contacts.map(({ title, company, people, phones, websites }) => (
                <Disclosure label={title} key={title}>
                    <div className="contact-info">
                        <div>
                            {company && <p>{company}</p>}
                            {people.map(person => (
                                <div key={person.email}>
                                    <strong>{person.name}</strong>
                                    <Email email={person.email} />
                                </div>
                            ))}
                        </div>
                        <div>
                            {phones.map(phone => (
                                <a key={phone} href={"tel:" + phone.replace("(0)", "").replace(/\s/g, "")}>{phone}</a>
                            ))}
                            {websites.map(url => (
                                <a key={url} href={url}>
                                    {url.replace(/^https?:\/\/(www\.)?/, "").split("?")[0].replace(/\/$/, "")} <Arrow />
                                </a>
                            ))}
                        </div>
                    </div>
                </Disclosure>
            ))}
            <Strings />
            <Footer />
        </>
    );
}
