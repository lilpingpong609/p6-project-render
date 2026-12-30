import * as readline from "readline-sync";
import Manga from "../json/manga.json" with { type: "json" };

const choicesinput: string[] = ["View all data", "Filter by ID", "Exit"];
let keepGoing: boolean = true;

do {
    let choices: number = readline.keyInSelect(choicesinput, "Please enter your choice: ");

    if (choices === 0) {
        for (const m of Manga) {
            console.log(`- ${m.title} (${m.id})`);
        }
    }
    else if (choices === 1) {
        let choicesBuyId: string = readline
            .question("Please enter the ID you want to filter by: ")
            .toUpperCase();

        let foundingManga = Manga.find(m => m.id === choicesBuyId);

        if (foundingManga) {
            console.log(`- ${foundingManga.title} (${foundingManga.id})`);
            console.log(`  - Description: ${foundingManga.discription}`);
            console.log(`  - Volume: ${foundingManga.volume}`);
            console.log(`  - Is Ongoing: ${foundingManga.isOngoing}`);
            console.log(`  - Release Date: ${foundingManga.releaseDate}`);
            console.log(`  - Genre: ${foundingManga.genre}`);
            console.log(`  - Themes: ${foundingManga.themes.join(", ")}`);
            console.log(`  - Image: ${foundingManga.imageUrl}`);
            console.log(`  - Anime:`);
            console.log(`    - ID: ${foundingManga.anime.id}`);
            console.log(`    - Studio: ${foundingManga.anime.studio}`);
            console.log(`    - Episodes: ${foundingManga.anime.episodes}`);
            console.log(`    - Is Finished: ${foundingManga.anime.isFinished}`);
        } else {
            console.log("No manga found with that ID.");
        }
    }
    else if (choices === 2 || choices === -1) {
        console.log("Programma gaat sluiten");
        keepGoing = false;
    }

} while (keepGoing);

export {};