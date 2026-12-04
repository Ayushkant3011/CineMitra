const AppError = require("../utils/AppError");
const movieBrowseRepo = require("../repositories/movieBrowse.repository");


async function listMovies({ city, language, genre, search, page, limit }){
    try{
        const filter ={ city, language, genre, search };
        const offset = (page - 1)*limit;

        const [movies, total] = await Promise.all([
            movieBrowseRepo.findMovies(filter, limit, offset),
            movieBrowseRepo.countMovies(filter),
        ]);

        return {
            movies,
            pagination: { page, limit, total, totalPages: Math.ceil(total/limit) },
        };
    }
    catch(err){
        throw err;
    }
}


async function getMovie(id){
    try{
        const movie = await movieBrowseRepo.findMovieById(id);

        if(!movie) throw new AppError(404, "MOVIE_NOT_FOUND", "movie not found");

        return movie;
    }   
    catch(err){
        throw err;
    }
}


module.exports = { listMovies, getMovie };