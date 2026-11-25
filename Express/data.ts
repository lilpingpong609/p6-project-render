import type{ Manga,Anime } from "../Interfaces/interfaces";
export async function jsonManga():Promise<Manga[]> {
    try {
        const response  =await fetch('https://raw.githubusercontent.com/lilpingpong609/jsonWithAllThePicturesForTheProject26_27/refs/heads/main/json/manga.json')
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const mangafiles:Manga[] = await response.json();

        return mangafiles;
    } catch (error) {
        console.error("Fout bij ophalen manga:", error);
        throw error;
    }
}
export async function jsonAnime():Promise<Anime[]> {
    try {
        const response  =await fetch('https://raw.githubusercontent.com/lilpingpong609/jsonWithAllThePicturesForTheProject26_27/refs/heads/main/json/anime.json')
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const animefiles:Anime[] = await response.json();
        return animefiles;   
    } catch (error) {
         console.error("Fout bij ophalen anime:", error);
        throw error;
    }
}
