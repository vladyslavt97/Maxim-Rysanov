import { useRef } from "react";
import { SiApplemusic, SiSpotify } from "react-icons/si";
import recordings from "@/recordings.json";
import Photo from "./Photo";
import RecordingPreview from "./RecordingPreview";
import { Arrow } from "./Sections";

const providers = {
    spotify: "Spotify", applemusic: "Apple Music",
    ecm: "ECM", onyx: "Onyx", hungaroton: "Hungaroton", halle: "Hallé",
    orchid: "Orchid Classics", bis: "BIS", warner: "Warner Classics",
    decca: "Decca", asiamuse: "AsiaMuse",
};

type Provider = keyof typeof providers;
type Recording = {
    title: string;
    imageSrc: string;
    awards?: string[];
} & Partial<Record<Provider, string>>;

function ProviderLinks({ record }: { record: Recording }) {
    return (
        <div className="providers">
            {(Object.keys(providers) as Provider[]).map(key => {
                const url = record[key];
                if (!url || !/^https?:\/\//i.test(url)) return null;
                const Icon = key === "spotify" ? SiSpotify : key === "applemusic" ? SiApplemusic : null;
                const destination = key === "asiamuse" ? "AsiaMuse on Apple Music China" : providers[key];
                return (
                    <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                        className={Icon ? "stream" : "label-link"} title={destination}
                        aria-label={destination + " — " + record.title}>
                        {Icon ? <Icon aria-hidden="true" /> : <>{providers[key].replace(/ Classics$/, "")} <Arrow /></>}
                    </a>
                );
            })}
        </div>
    );
}

export default function RecordingsList({ previews }: { previews: Record<string, string> }) {
    const current = useRef<HTMLAudioElement | null>(null);

    function select(audio: HTMLAudioElement) {
        if (current.current && current.current !== audio) {
            current.current.pause();
            current.current.currentTime = 0;
        }
        current.current = audio;
    }

    return (
        <div className="albums">
            {recordings.map((record: Recording) => (
                <article className="album" key={record.imageSrc}>
                    <div className="cover">
                        <Photo src={record.imageSrc} alt={record.title + " album cover"} fill
                            sizes="(min-width: 1600px) 220px, (min-width: 1280px) 14vw, (min-width: 1050px) 17vw, (min-width: 800px) 21vw, (min-width: 550px) 29vw, 44vw" />
                        {previews[record.imageSrc] && (
                            <RecordingPreview title={record.title} src={previews[record.imageSrc]} onStart={select} />
                        )}
                    </div>
                    <ProviderLinks record={record} />
                    <h3>{record.title}</h3>
                    {record.awards && (
                        <ul className="album-awards" aria-label="Awards and distinctions">
                            {record.awards.map(award => (
                                <li key={award}>
                                    <span className="award-medal" aria-hidden="true">
                                        <Photo src="/award-medal.svg" width={32} height={40} alt="" />
                                    </span>
                                    {award}
                                </li>
                            ))}
                        </ul>
                    )}
                </article>
            ))}
        </div>
    );
}
