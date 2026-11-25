import express, { type Express } from "express";
import dotenv from "dotenv";
import path from "path";
import { jsonAnime, jsonManga } from "./data.ts";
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
        if (manga) {
            res.render("index", {
                manga: manga,
                message: "Hello World"
            });
        } else {
            // Stuur een response als er geen data is, anders blijft de browser hangen
            res.status(404).send("Geen manga gevonden.");
        }
    } catch (error) {
        // Vang fouten op zodat de server niet crasht
        console.error("Er ging iets mis bij het ophalen van de manga:", error);
        res.status(500).send("Interne server fout.");
    }
});

app.listen(app.get("port"), () => {
    console.log("Server started on http://localhost:" + app.get('port'));
});
