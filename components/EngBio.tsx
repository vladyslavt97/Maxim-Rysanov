import { paragraphs } from "@/lib/biography.json";

export default function EngBio() {
    return (
        <div className="biography-copy">
            {paragraphs.map((text, index) => <p key={index}>{text}</p>)}
        </div>
    );
}
