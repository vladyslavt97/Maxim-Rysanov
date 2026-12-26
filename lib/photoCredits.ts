import names from "@/photo-credits.json";

const credits: Record<string, string> = names;

export function photographer(filename: string) {
    const credit = credits[filename]?.trim() ?? "";
    return credit === "@provisional" ? credits["@provisional"].trim() : credit;
}

export const portraitCredits = {
    biography: photographer("002-white-shirt-portrait.jpg"),
};
