const AppError = require("../utils/AppError");
const browseService = require("../services/browse.service");
const { listMoviesQuery, idParams, movieShowsQuery } = require("../utils/browseValidation");


function validationError(zodError){
    const issue = zodError.issues[0];
    const field = issue.path.join(".");

    return new AppError(
        400,
        "VALIDATION_ERROR",
        field ? `${field}: ${issue.message}` : issue.message
    );
}


async function listMovies(req, res, next){
    try{
        const parsed = listMoviesQuery.safeParse(req.query);
        if(!parsed.success) throw validationError(parsed.error);

        const result = await browseService.listMovies(parsed.data);
        res.status(200).json( { data: result });
    }
    catch(err){
        next(err);
    }
}


async function getMovie(req,res, next){
    try{
        const parsed = idParams.safeParse(req.params);
        if(!parsed.success) throw validationError(parsed.error);

        const movie = await browseService.getMovie(parsed.data.id);

        res.status(200).json( { data: movie });
    }
    catch(err){
        next(err);
    }
}


async function getMovieShows(req, res, next){
    try{
        const params = idParams.safeParse(req.params);
        if(!params.success) throw validationError(params.error);

        const query = movieShowsQuery.safeParse(req.query);
        if(!query.success) throw validationError(query.error);

        const result = await browseService.getMovieShows(params.data.id, query.data);

        res.status(200).json( { data: result });
    }
    catch(err){
        next(err);
    }
}

module.exports = { listMovies, getMovie, getMovieShows };