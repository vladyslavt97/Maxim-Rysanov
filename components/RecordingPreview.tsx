import { useRef, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa";

const seconds = 30;

type Props = {
    title: string;
    src: string;
    onStart: (audio: HTMLAudioElement) => void;
};

export default function RecordingPreview({ title, src, onStart }: Props) {
    const player = useRef<HTMLAudioElement>(null);
    const [remaining, setRemaining] = useState(seconds);
    const [status, setStatus] = useState<"idle" | "loading" | "playing" | "failed">("idle");
    const active = status === "playing" || status === "loading";

    function prepare() {
        const audio = player.current;
        if (audio && audio.preload === "none") audio.preload = "auto";
    }

    function toggle() {
        const audio = player.current;
        if (!audio) return;
        if (!audio.paused) {
            audio.pause();
            return;
        }
        onStart(audio);
        if (audio.error) audio.load();
        setStatus("loading");
        audio.play().catch(error => {
            if (error.name !== "AbortError") setStatus("failed");
        });
    }

    function updateTime(audio: HTMLAudioElement) {
        if (audio.ended || audio.currentTime >= seconds) {
            audio.pause();
            audio.currentTime = 0;
            setStatus("idle");
        }
        const duration = Math.min(seconds, audio.duration || seconds);
        setRemaining(Math.ceil(duration - audio.currentTime));
    }

    return (
        <>
            <audio ref={player} src={src} preload="none"
                onPlaying={() => setStatus("playing")}
                onError={() => setStatus("failed")}
                onPause={event => setStatus(event.currentTarget.error ? "failed" : "idle")}
                onTimeUpdate={event => updateTime(event.currentTarget)}
                onEnded={event => updateTime(event.currentTarget)} />
            <button type="button" className="preview" onClick={toggle}
                onPointerEnter={prepare} onFocus={prepare} onPointerDown={prepare}
                aria-label={(active ? "Pause" : status === "failed" ? "Retry" : "Play") + " preview of " + title}>
                {active ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
                {status === "loading" ? "Loading…" : status === "failed" ? "Retry" :
                    "0:" + String(remaining).padStart(2, "0")}
            </button>
            {status === "failed" && <span className="sr-only" role="status">Preview unavailable. Try again or use a streaming link.</span>}
        </>
    );
}
