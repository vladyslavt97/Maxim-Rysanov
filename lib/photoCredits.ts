import names from "@/photo-credits.json";

const credits: Record<string, string> = names;

export function photographer(filename: string) {
    return credits[filename]?.trim() ?? "";
}

// These portraits share their credit wherever the same photograph is used.
export const portraitCredits = {
    violist: photographer("mr13.jpg"),
    conductor: photographer("mainconductor.jpg"),
    biography: photographer("mr2.jpg"),
};
