import names from "@/photo-credits.json";

const credits: Record<string, string> = names;

export function photoCredit(filename: string) {
    const credit = credits[filename]?.trim() ?? "";
    if (credit.startsWith("@event:")) {
        return { photographer: "", eventCredit: credits[credit]?.trim() ?? "" };
    }
    const photographer = credit === "@provisional" ? credits["@provisional"].trim() : credit;
    return { photographer, eventCredit: "" };
}

export const portraitCredits = {
    biography: photoCredit("002-white-shirt-portrait.jpg").photographer,
};
