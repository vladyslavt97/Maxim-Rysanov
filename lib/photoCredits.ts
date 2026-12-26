import names from "@/photo-credits.json";

const credits: Record<string, string> = names;

export function photographer(filename: string) {
    const credit = credits[filename]?.trim() ?? "";
    return credit === "@provisional" ? credits["@provisional"].trim() : credit;
}

// These portraits share their credit wherever the same photograph is used.
export const portraitCredits = {
    violist: photographer("001-viola-on-stage.jpg"),
    conductor: photographer("050-smiling-on-the-podium.jpg"),
    biography: photographer("002-white-shirt-portrait.jpg"),
};
