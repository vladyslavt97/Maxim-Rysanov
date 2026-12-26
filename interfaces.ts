export interface ConcertType {
    _id?: string;
    year?: number | string;
    date: string;
    time?: string;
    city?: string;
    venue?: string;
    location?: string;
    kind?: "concert" | "masterclass" | "other";
    viola?: boolean | string;
    conductor?: boolean | string;
    programme?: string[];
    withwhom?: string;
    link?: string;
    ticketUrl?: string;
    pastconcert?: boolean | string;
    canceled?: boolean | string;
    cancelled?: boolean | string;
}

export type ConcertProps = {
    initialConcerts: ConcertType[] | null;
    archiveYears: string[] | null;
    asOf: number;
};
