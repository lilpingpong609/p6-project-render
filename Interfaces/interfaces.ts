export interface Manga {
    id: string;
    title: string;
    description: string;
    volume: number;
    isOngoing: boolean;
    releaseDate: string;
    imageUrl: string;
    genre: string;
    themes: string[];
    animeId: string; 
}

export interface Character {
    id: string;
    name: string;
    imageUrl: string;
    description: string;
    role: "Main" | "Side";
    mangaId: string;
    age: number;
    abilities: string[];
    affiliation: string;
}
export interface User {
    id: string,
    username: string,
    password: string,
    role: "ADMIN" | "USER"
}