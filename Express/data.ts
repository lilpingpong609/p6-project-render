import type { Manga, Character, User } from "../Interfaces/interfaces.ts";
import dotenv from "dotenv";
import dns from "node:dns";
import { Collection, MongoClient } from 'mongodb';
import { error } from "node:console";
import bcrypt from "bcrypt";
dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config()

const url = process.env.MONGODB_URI;
if (!url) {
    throw new Error("MONGODB_URI ontbreekt in .env");
}
const linkManga = process.env.MANGA_LINK || ""
const linkCharacters = process.env.CHARACTERS_LINK || ""
if (!linkManga) throw new Error("MANGA_LINK ontbreekt in .env")
if (!linkCharacters) throw new Error("CHARACTERS_LINK ontbreekt in .env")
const client = new MongoClient(url);

let collectionManga : Collection<Manga>;
let collectionCharacters : Collection<Character>;
let collectionUser  : Collection<User>;

export async function connectToMongoDB() {
  try {
    await client.connect();
    const clientDb = client.db("MangaShuffel")
    collectionManga = clientDb.collection<Manga>("manga")
    collectionCharacters = clientDb.collection<Character>("Characters")
    collectionUser = clientDb.collection<User>("users")
    await clientDb.command({ ping: 1 }); 
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    const e = err as Error & { code?: string | number; cause?: unknown };
    console.error("Verbinding mislukt");
    console.error("Naam:", e.name);
    console.error("Bericht:", e.message);
    console.error("Code:", e.code);
    console.error("Oorzaak:", e.cause);
    throw err;
  }
}

export async function disconnectFromMongoDB() {
  await client.close();
}

export async function InsertData() {
    try {
        if (!collectionManga || !collectionCharacters) {
            throw new Error("Roep eerst await connectToMongoDB() aan");
        }
        const responseM = await fetch(linkManga);
        if (!responseM.ok) {
            throw new Error(`HTTP error! status: ${responseM.status}`);
        }
        const mangafiles: Manga[] = await responseM.json();
        if (await collectionManga.countDocuments() === 0 ) {
            await collectionManga.insertMany(mangafiles)
            console.log("Succesful insert of Manga")
        }
        else {
            console.log("Manga collectie is niet leeg, overslaan")
        }

        const responseC = await fetch(linkCharacters);
        if (!responseC.ok) {
            throw new Error(`HTTP error! status: ${responseC.status}`);
        }
        const characterfiles: Character[] = await responseC.json();
        if (await collectionCharacters.countDocuments() === 0) {
            await collectionCharacters.insertMany(characterfiles)
            console.log("Succesful insert of characters")
        }
        else {
            console.log("Characters collectie is niet leeg, overslaan")
        }
    } catch (error) {
        console.error("fout tijdens insertData:", error)
    }
}

export async function FindManga() {
    if (!collectionManga) throw new Error("Roep eerst await connectToMongoDB() aan");
    return await collectionManga.find({}).toArray();
}

export async function FindCharacters() {
    return await collectionCharacters.find({}).toArray()
}

export async function FindCharactersByManga(mangaId: string): Promise<Character[]> {
    return await collectionCharacters.find({ mangaId }).toArray();
}

export async function FindCharactersSortedByName(): Promise<Character[]> {
    return await collectionCharacters.find({}).sort({ name: 1 }).toArray();
}

export async function FindOnMangaID(paramsID: string) {
    return await collectionManga.findOne({ id: paramsID });
}

export async function FindOnCharacterID(paramsID: string) {
    return await collectionCharacters.findOne({ id: paramsID });
}
export async function updateManga(id: string, updates: Partial<Manga>) {
    if (!collectionManga) {
        throw new Error("Roep eerst await connectToMongoDB() aan");
    }
    const result = await collectionManga.updateOne(
        { id: id },
        { $set: updates }
    );
    return result;
}
export async function sorting(search: string, sortField: string, sortDirection: string) {
    if (!collectionManga) {
        throw new Error("Roep eerst await connectToMongoDB() aan");
    }
    const filter = search.trim() === ""
        ? {}
        : { title: { $regex: search, $options: "i" } };

    const cursor = collectionManga.find(filter);
    if (sortField !== "") {
        const numberDirection = sortDirection === "asc" ? 1 : -1;
        cursor.sort({ [sortField]: numberDirection });
    }
    return await cursor.toArray();
}
export async function EnsureDefaultUsers(){
    if(!collectionUser) throw new Error("Connect eerst")
    const existingUsers = await collectionUser.countDocuments();
    if (existingUsers > 0) return;

    const adminHash = await bcrypt.hash("admin123",10)
    const userHash = await bcrypt.hash("user123",10)
    await collectionUser.insertMany([{id:"admin-1",username:"admin",password: adminHash,role: "ADMIN"},{id:"user-1",username:"user",password:userHash,role:"USER"}])
}
export async function FindUserByUsername(username: string): Promise<User | null> {
    if (!collectionUser) {
        throw new Error("Roep eerst await connectToMongoDB() aan");
    }
    return await collectionUser.findOne({ username });
}

export async function CreateUser(user: User) {
    if (!collectionUser) {
        throw new Error("Roep eerst await connectToMongoDB() aan");
    }
    return await collectionUser.insertOne(user);
}