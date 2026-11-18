import * as readline from "readline-sync";
import * as manga from "../json/manga.json";
let choicesOptions : string[] = ["View all data", "Filter by ID","Exit"]

let choices : number = readline.keyInSelect(choicesOptions,"Please enter your choice: ") 


