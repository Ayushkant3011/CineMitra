const express = require("express");
const publicRouter = express.Router();

const { listMovies, getMovie } = require("../controllers/browse");

