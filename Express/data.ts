import type { Manga, Character } from "../Interfaces/interfaces.ts";

export async function jsonManga(): Promise<Manga[]> {
    try {
        const response = await fetch('https://raw.githubusercontent.com/lilpingpong609/jsonWithAllThePicturesForTheProject26_27/refs/heads/main/json/manga.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const mangafiles: Manga[] = await response.json();
        return mangafiles;
    } catch (error) {
        console.error("Fout bij ophalen manga:", error);
        throw error;
    }
}

export async function jsonCharacters(): Promise<Character[]> {
    try {
        const response = await fetch('https://raw.githubusercontent.com/lilpingpong609/jsonWithAllThePicturesForTheProject26_27/refs/heads/main/json/anime.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const characterfiles: Character[] = await response.json();
        return characterfiles;
    } catch (error) {
        console.error("Fout bij ophalen characters:", error);
        throw error;
    }
}