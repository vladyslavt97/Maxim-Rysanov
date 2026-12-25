import { useSyncExternalStore } from "react";

function subscribe(update: () => void) {
    window.addEventListener("popstate", update);
    window.addEventListener("archivechange", update);
    return () => {
        window.removeEventListener("popstate", update);
        window.removeEventListener("archivechange", update);
    };
}

export function useArchive() {
    return useSyncExternalStore(subscribe,
        () => new URLSearchParams(location.search).get("archive") || "",
        () => "");
}

export default function PastConcerts({ years, selected }: { years: string[] | null; selected: string }) {
    function choose(key: string) {
        const url = new URL(location.href);
        if (key) url.searchParams.set("archive", key);
        else url.searchParams.delete("archive");
        url.hash = "concerts";
        history.pushState(null, "", url);
        window.dispatchEvent(new Event("archivechange"));
    }

    return (
        <div className="archive-picker">
            <label htmlFor="archive">Past concerts</label>
            <div className="select-wrap">
                <select id="archive" value={selected} onChange={event => choose(event.target.value)}>
                    <option value="">Current</option>
                    {selected && !years?.includes(selected) && <option value={selected}>Unknown</option>}
                    {years?.map(key => <option key={key}>{key}</option>)}
                </select>
            </div>
            {!years && <p role="status">Archives unavailable. <button onClick={() => location.reload()}>Retry</button></p>}
        </div>
    );
}
