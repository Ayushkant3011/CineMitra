const express = require("express");
const publicRouter = express.Router();

const { listMovies, getMovie } = require("../controllers/browse");



publicRouter.get("/movies", listMovies);
publicRouter.get("/movies/:id", getMovie);


module.exports = publicRouter;