// Een anime die bij een manga hoort
export interface Anime {
    id: string;
    studio: string;
    episodes: number;
    isFinished: boolean; // true = de anime is afgelopen
}

// Een manga, met de bijhorende anime erin
export interface Manga {
    id: string;
    title: string;
    discription: string;
    volume: number;
    isOngoing: boolean;  // true = de manga loopt nog
    releaseDate: string;
    imageUrl: string;
    genre: string;
    themes: string[];   
    anime: Anime;
}

// Uitgebreide versie van een anime, met extra info
export interface AnimeExtended {
    id: string;
    title: string;
    studio: string;
    episodes: number;
    isFinished: boolean;
    studioLocation: string;
    averageRating: number;
}

// De rollen die een gebruiker kan hebben
export type Role = "ADMIN" | "USER";

// Een gebruiker van de website
export interface User {
    username: string;
    password: string; // hier staat de gehashte versie, nooit het echte wachtwoord
    role: Role;
}