import Image from "next/image";
import { useRef } from "react";
import { SiApplemusic, SiSpotify } from "react-icons/si";
import recordings from "@/recordings.json";
import RecordingPreview from "./RecordingPreview";
import { Arrow } from "./Sections";

const providers = {
    spotify: "Spotify", applemusic: "Apple Music", hyperion: "Hyperion",
    orchid: "Orchid Classics", bis: "BIS", onyx: "Onyx", warner: "Warner Classics",
    ecm: "ECM", decca: "Decca", avie: "Avie", hungaroton: "Hungaroton",
};

type Provider = keyof typeof providers;
type Recording = { title: string; imageSrc: string; newrelease?: string | boolean }
    & Partial<Record<Provider, string>>;

function ProviderLinks({ record }: { record: Recording }) {
    return (
        <div className="providers">
            {(Object.keys(providers) as Provider[]).map(key => {
                const url = record[key];
                if (!url || !/^https?:\/\//i.test(url)) return null;
                const Icon = key === "spotify" ? SiSpotify : key === "applemusic" ? SiApplemusic : null;
                return (
                    <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                        className={Icon ? "stream" : "label-link"} title={providers[key]}
                        aria-label={providers[key] + " — " + record.title}>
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
                        <Image src={record.imageSrc} alt={record.title + " album cover"} fill
                            sizes="(min-width: 1600px) 220px, (min-width: 1280px) 14vw, (min-width: 1050px) 17vw, (min-width: 800px) 21vw, (min-width: 550px) 28vw, 44vw" />
                        {previews[record.imageSrc] && (
                            <RecordingPreview title={record.title} src={previews[record.imageSrc]} onStart={select} />
                        )}
                    </div>
                    <h3>{record.title}</h3>
                    {(record.newrelease === "true" || record.newrelease === true) &&
                        <p className="eyebrow">New release</p>}
                    <ProviderLinks record={record} />
                </article>
            ))}
        </div>
    );
}
