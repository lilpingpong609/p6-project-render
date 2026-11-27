import express, { type Express } from "express";
import dotenv from "dotenv";
import path from "path";
import { jsonAnime, jsonManga } from "./data.ts";
import type { Manga } from "../Interfaces/interfaces.ts";
dotenv.config();

const app : Express = express();

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));
app.set('views', path.join(import.meta.dirname, "views"));

app.set("port", process.env.PORT || 3000);
app.get("/", async(req, res) => {
    try {
        const manga = await jsonManga();
        let search: string = typeof req.query.search === "string" ? req.query.search : "";
        let sortField: string = typeof req.query.sortField === "string" ? req.query.sortField : "";
        let sortDirection: string = typeof req.query.sortDirection === "string" ? req.query.sortDirection : "asc";

        let resultaat: Manga[] = manga.filter((m) => {
            return m.title.toLocaleLowerCase().includes(search.toLocaleLowerCase());
        });

        if (sortField !== "") {
            resultaat.sort((a, b) => {
                const valueA = (a as any)[sortField];
                const valueB = (b as any)[sortField];
                
                let comparison = 0;

                if (typeof valueA === "string" && typeof valueB === "string") {
                    comparison = valueA.localeCompare(valueB);
                } else if (typeof valueA === "number" && typeof valueB === "number") {
                    comparison = valueA - valueB;
                } else if (typeof valueA === "boolean" && typeof valueB === "boolean") {
                    comparison = valueA === valueB ? 0 : valueA ? -1 : 1;
                }

                return sortDirection === "desc" ? -comparison : comparison;
            });
        }

        res.render("index", {
            manga: resultaat,
            search: search,
            sortField: sortField,
            sortDirection: sortDirection
        });

    } catch (error) {
        console.error("Er ging iets mis bij het ophalen van de manga:", error);
        res.status(500).send("Interne server fout.");
    }
});

app.get("/manga/:index", async(req, res) => {
    try {
        const manga = await jsonManga();
        res.send(manga[Number(req.params.index)]);
    } catch (error) {
        res.status(404).send("Geen manga gevonden.");
    }
});

app.listen(app.get("port"), () => {
    console.log("Server started on http://localhost:" + app.get('port'));
});