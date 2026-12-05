const express = require("express");
const publicRouter = express.Router();

const { listMovies, getMovie, getMovieShows } = require("../controllers/browse");



publicRouter.get("/movies", listMovies);
publicRouter.get("/movies/:id", getMovie);
publicRouter.get("/movies/:id/shows", getMovieShows);

module.exports = publicRouter;