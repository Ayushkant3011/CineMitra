const AppError = require("../utils/AppError");
const movieBrowseRepo = require("../repositories/movieBrowse.repository");
const showBrowseRepo = require("../repositories/showBrowse.repository");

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

        if(!movie) throw new AppError(404, "MOVIE_NOT_FOUND", "Movie not found");

        return movie;
    }   
    catch(err){
        throw err;
    }
}


// rows come sorted by theatre then start time, so shows stay in order
function groupByTheatre(rows) {
  const theatres = new Map();
  for (const r of rows) {
    if (!theatres.has(r.theatreId)) {
      theatres.set(r.theatreId, {
        theatreId: r.theatreId,
        name: r.theatreName,
        city: r.city,
        address: r.address,
        shows: [],
      });
    }
    theatres.get(r.theatreId).shows.push({
      showId: r.showId,
      screenId: r.screenId,
      screenName: r.screenName,
      startTime: r.startTime,
      endTime: r.endTime,
      prices: r.prices,
    });
  }
  return [...theatres.values()];
}

async function getMovieShows(movieId, { city, date }) {
  try {
    const exists = await showBrowseRepository.movieExists(movieId);
    if (!exists) {
      throw new AppError(404, "MOVIE_NOT_FOUND", "Movie not found");
    }

    const rows = await showBrowseRepository.findUpcomingShowsByMovie(movieId, {
      city,
      date,
    });

    return { movieId, theatres: groupByTheatre(rows) };
  } catch (err) {
    throw err;
  }
}


module.exports = { listMovies, getMovie, getMovieShows };