import type { Manga, Character } from "../Interfaces/interfaces.ts";
import dotenv from "dotenv";

dotenv.config()
import { Collection, MongoClient } from 'mongodb';
const url = process.env.MONGODB_URI || ""
if (!url) {
    throw new Error("MONGODB_URI ontbreekt in .env")
}
const linkManga = process.env.MANGA_LINK || ""
const linkCharacters = process.env.CHARACTERS_LINK || ""
if (!linkManga) throw new Error("MANGA_LINK ontbreekt in .env")
if (!linkCharacters) throw new Error("CHARACTERS_LINK ontbreekt in .env")
const client = new MongoClient(url);

let collectionManga : Collection<Manga>;
let collectionCharacters : Collection<Character>;
export async function connectToMongoDB() {
  try {
    await client.connect();
    const clientDb = client.db("MangaShuffel")
    collectionManga = clientDb.collection<Manga>("manga")
    collectionCharacters = clientDb.collection<Character>("Characters")
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.error("Verbinding mislukt:", err);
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
        else{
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
        else{
            console.log("Characters collectie is niet leeg, overslaan")
        }
    } catch (error) {
        console.error("fout tijdens insertData:",error )
    }

}
export async function Search(search :string) {
    const result = await collectionManga.findOne<Manga>({title: search})
    return result;
}
