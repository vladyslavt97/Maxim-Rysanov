import { MongoClient } from "mongodb";
import { readConcerts } from "@/date";

// Connect only on demand. A rejected connection must not poison future ISR runs.
function connect() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("Missing MongoDB configuration");
    if (!global._mongoClientPromise) {
        const client = new MongoClient(uri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
            socketTimeoutMS: 8000,
        });
        global._mongoClientPromise = client.connect().catch(error => {
            global._mongoClientPromise = undefined;
            throw error;
        });
    }
    return global._mongoClientPromise;
}

export async function getCurrentConcerts() {
    const client = await connect();
    const rows = await client.db("Maxim_Rysanov").collection("concerts-2026")
        // Publish the event links and programme, keeping manager-only sources private.
        .find({}, { projection: {
            date: 1, year: 1, time: 1, city: 1, venue: 1, location: 1, kind: 1,
            viola: 1, conductor: 1, programme: 1, withwhom: 1,
            link: 1, ticketUrl: 1, pastconcert: 1, canceled: 1, cancelled: 1,
        } }).sort({ date: 1 }).maxTimeMS(5000).toArray();
    // Convert BSON values such as ObjectId to the same JSON the API returns.
    return readConcerts(JSON.parse(JSON.stringify(rows)));
}
