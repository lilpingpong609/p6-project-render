import express, { type Express } from "express";
import dotenv from "dotenv";
import path from "path";
import {
    connectToMongoDB,
    FindCharacters,
    FindOnMangaID,
    InsertData,
    updateManga,
    sorting,
    EnsureDefaultUsers,
    FindUserByUsername,
    CreateUser,
    FindManga
} from "./data.ts";
import type { Manga } from "../Interfaces/interfaces.ts";
import { isLoggedIn,IsAdmin } from "./middleware/auth.ts";
import session from "express-session";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
dotenv.config();

const app: Express = express();

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({secret: process.env.SESSION_SECRET||"een-langewillekeurige-string",resave:false,saveUninitialized:false,cookie:{maxAge:7*24*60*60*1000}}))
app.use(express.static(path.join(import.meta.dirname, "public")));
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});
app.set('views', path.join(import.meta.dirname, "views"));

app.set("port", process.env.PORT || 3000);
app.get("/login", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("login");
});

app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await FindUserByUsername(username);

        const klopt = user ? await bcrypt.compare(password, user.password) : false;
        if (!user || !klopt) {
                return res.render("login", { error: "Gebruikersnaam of wachtwoord is fout." });
        }
        req.session.user = { id: user.id, username: user.username, role: user.role };
        res.redirect("/");
    } catch (error) {
        console.error(error);
        res.render("login", { error: "Er ging iets mis, probeer opnieuw." });
    }
});

app.get("/register", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("register");
});

app.post("/register", async (req, res) => {
    const { username, password } = req.body;
    const bestaatAl = await FindUserByUsername(username);
    if (bestaatAl) {
        return res.render("register", { error: "Gebruikersnaam bestaat al." });
    }
    const hash = await bcrypt.hash(password, 10);
    await CreateUser({
        id: crypto.randomUUID(),
        username,
        password: hash,
        role: "USER"
    });
    res.redirect("/login");
});

app.get("/logout", (req, res) => {
    req.session.destroy(() => res.redirect("/login"));
});
app.get("/",isLoggedIn, async (req, res) => {
    try {
        let search: string = typeof req.query.search === "string" ? req.query.search : "";
        let sortField: string = typeof req.query.sortField === "string" ? req.query.sortField : "";
        let sortDirection: string = typeof req.query.sortDirection === "string" ? req.query.sortDirection : "asc";

        let manga: Manga[] = await sorting(search, sortField, sortDirection);

        res.render("index", {
            manga: manga,
            search: search,
            sortField,
            sortDirection,
            user: req.session.user || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});

app.get("/manga/:id",isLoggedIn, async (req, res) => {
    try {
        const manga = await FindOnMangaID(req.params.id as string);
        if (!manga) {
            return res.status(404).send("Manga niet gevonden.");
        }
        
        const characters = await FindCharacters();
        const mangaCharacters = characters.filter(c => c.mangaId === manga.id);
        const mainCharacters = mangaCharacters.filter(c => c.role === "Main");
        const sideCharacters = mangaCharacters.filter(c => c.role === "Side");

        res.render("detailpage", {
            mangaType: manga,
            mainCharacters,
            sideCharacters
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});

app.get("/characters",isLoggedIn, async (req, res) => {
    try {
        const characters = await FindCharacters();
        const sorted = characters.sort((a, b) => a.name.localeCompare(b.name));
        res.render("characters", { characters: sorted });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});

app.get("/characters/:id",isLoggedIn, async (req, res) => {
    try {
        const characters = await FindCharacters();
        const character = characters.find(c => c.id === req.params.id);
        if (!character) {
            return res.status(404).send("Character niet gevonden.");
        }
        res.render("characterDetail", { character });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});
app.get("/manga/:id/edit",isLoggedIn,IsAdmin, async (req, res) => {
    try {
        const manga = await FindOnMangaID(req.params.id as string);
        if (!manga) {
            return res.status(404).send("Manga niet gevonden.");
        }
        res.render("editManga", { manga: manga });
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
});
app.get("/manga", isLoggedIn,  async (req,res)=>{
    try {
        const manga = await FindManga()
        const mangaSorted = manga.sort((a,b)=> a.title.localeCompare(b.title))
        res.render("manga", {manga : mangaSorted})
    } catch (error) {
        console.error(error)
        res.status(500).send("Interne server fout.");
    }
})
app.post("/manga/:id/edit",isLoggedIn,IsAdmin,async(req,res)=>{
    try {
        const { title, description, volume, isOngoing, genre, releaseDate } = req.body;

        await updateManga(req.params.id as string, {
            title,
            description,
            volume: Number(volume),
            isOngoing: isOngoing === "true",
            genre,
            releaseDate
        });

        res.redirect("/");
    } catch (error) {
        console.error(error);
        res.status(500).send("Interne server fout.");
    }
})
async function start() {
    app.listen(app.get("port"), async() => {
        await connectToMongoDB();
        await InsertData();
        await EnsureDefaultUsers();
        console.log("Server started on http://localhost:" + app.get('port'));
    });
}
start().catch(err => {
    console.error("Opstarten mislukt:", err);
    process.exit(1);
});
