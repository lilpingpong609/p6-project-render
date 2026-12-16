import express, { type Express } from "express";
import dotenv from "dotenv";
import path from "path";
import {connectToMongoDB, InsertData, Search} from "./data.ts";
import type { Manga } from "../Interfaces/interfaces.ts";
dotenv.config();

const app: Express = express();

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));
app.set('views', path.join(import.meta.dirname, "views"));

app.set("port", process.env.PORT || 3000);

app.get("/", async (req, res) => {
    try {
        await InsertData();
        let search: string = typeof req.query.search === "string" ? req.query.search : "";
        let sortField: string = typeof req.query.sortField === "string" ? req.query.sortField : "";
        let sortDirection: string = typeof req.query.sortDirection === "string" ? req.query.sortDirection : "asc";

        let resultaat = await Search(search);
        // if (sortField !== "") {
        //     resultaat.sort((a, b) => {
        //         const valueA = (a as any)[sortField];
        //         const valueB = (b as any)[sortField];
        //         let comparison = 0;
        //         if (typeof valueA === "string" && typeof valueB === "string") {
        //             comparison = valueA.localeCompare(valueB);
        //         } else if (typeof valueA === "number" && typeof valueB === "number") {
        //             comparison = valueA - valueB;
        //         } else if (typeof valueA === "boolean" && typeof valueB === "boolean") {
        //             comparison = valueA === valueB ? 0 : valueA ? -1 : 1;
        //         }
        //         return sortDirection === "desc" ? -comparison : comparison;
        //     });
        // }

        res.render("index", {
            manga: resultaat,
            search,
            sortField,
            sortDirection
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});

app.get("/manga", (req, res) => res.redirect("/"));

// app.get("/manga/:id", async (req, res) => {
//     try {
//         const mangaList = await jsonManga();
//         const manga = mangaList.find(m => m.id === req.params.id);
//         if (!manga) {
//             return res.status(404).send("Manga niet gevonden.");
//         }
//         const characters = await jsonCharacters();
//         const mangaCharacters = characters.filter(c => c.mangaId === manga.id);
//         const mainCharacters = mangaCharacters.filter(c => c.role === "Main");
//         const sideCharacters = mangaCharacters.filter(c => c.role === "Side");

//         res.render("detailpage", {
//             mangaType: manga,
//             mainCharacters,
//             sideCharacters
//         });
//     } catch (error) {
//         console.error(error);
//         res.status(500).send("Interne server fout.");
//     }
// });

// app.get("/characters", async (req, res) => {
//     try {
//         const characters = await jsonCharacters();
//         const sorted = characters.sort((a, b) => a.name.localeCompare(b.name));
//         res.render("characters", { characters: sorted });
//     } catch (error) {
//         console.error(error);
//         res.status(500).send("Interne server fout.");
//     }
// });

// app.get("/characters/:id", async (req, res) => {
//     try {
//         const characters = await jsonCharacters();
//         const character = characters.find(c => c.id === req.params.id);
//         if (!character) {
//             return res.status(404).send("Character niet gevonden.");
//         }
//         res.render("characterDetail", { character });
//     } catch (error) {
//         console.error(error);
//         res.status(500).send("Interne server fout.");
//     }
// });

app.listen(app.get("port"), async() => {
    await connectToMongoDB();
    await InsertData();
    console.log("Server started on http://localhost:" + app.get('port'));
});