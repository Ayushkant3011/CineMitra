const assert = require("node:assert/strict");
const http = require("node:http");
const { after, before, test } = require("node:test");

process.env.DATABASE_URL ||= "postgres://127.0.0.1:5432/cinemitra_test";
process.env.JWT_ACCESS_SECRET ||= "test-access-secret-at-least-32-characters";
process.env.JWT_REFRESH_SECRET ||= "test-refresh-secret-at-least-32-characters";
process.env.CLIENT_URL ||= "http://localhost:5173";

const app = require("../src/app");
const browseRepository = require("../src/repositories/movieBrowse.repository");

let server;
let baseUrl;

const movie = {
  id: "7",
  title: "The Test Film",
  description: "A movie for API tests",
  language: "English",
  genre: "Drama",
  durationMinutes: 120,
  posterUrl: "https://example.com/poster.jpg",
  releaseDate: "2026-01-15",
  cities: ["Toronto"],
};

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  const closed = new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  server.closeAllConnections();
  await closed;
});

test("GET /api/movies returns movies and default pagination", async () => {
  let listArguments;
  let countFilters;
  browseRepository.findMovies = async (filters, limit, offset) => {
    listArguments = { filters, limit, offset };
    return [movie];
  };
  browseRepository.countMovies = async (filters) => {
    countFilters = filters;
    return 21;
  };

  const response = await fetch(`${baseUrl}/api/movies`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(listArguments, {
    filters: {
      city: undefined,
      language: undefined,
      genre: undefined,
      search: undefined,
    },
    limit: 20,
    offset: 0,
  });
  assert.deepEqual(countFilters, listArguments.filters);
  assert.deepEqual(body.data, {
    movies: [movie],
    pagination: { page: 1, limit: 20, total: 21, totalPages: 2 },
  });
});

test("GET /api/movies applies filters and pagination", async () => {
  let listArguments;
  let countFilters;
  browseRepository.findMovies = async (filters, limit, offset) => {
    listArguments = { filters, limit, offset };
    return [movie];
  };
  browseRepository.countMovies = async (filters) => {
    countFilters = filters;
    return 1;
  };

  const response = await fetch(
    `${baseUrl}/api/movies?city=Toronto&language=English&genre=Drama&search=Test&page=3&limit=5`
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(listArguments, {
    filters: {
      city: "Toronto",
      language: "English",
      genre: "Drama",
      search: "Test",
    },
    limit: 5,
    offset: 10,
  });
  assert.deepEqual(countFilters, listArguments.filters);
  assert.deepEqual(body.data.pagination, {
    page: 3,
    limit: 5,
    total: 1,
    totalPages: 1,
  });
});

test("GET /api/movies rejects invalid query parameters", async () => {
  let repositoryCalled = false;
  browseRepository.findMovies = async () => {
    repositoryCalled = true;
    return [];
  };
  browseRepository.countMovies = async () => 0;

  const response = await fetch(`${baseUrl}/api/movies?page=0&limit=100`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error.code, "VALIDATION_ERROR");
  assert.equal(repositoryCalled, false);
});

test("GET /api/movies/:id returns the requested movie", async () => {
  let requestedId;
  browseRepository.findMovieById = async (id) => {
    requestedId = id;
    return movie;
  };

  const response = await fetch(`${baseUrl}/api/movies/7`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(requestedId, "7");
  assert.deepEqual(body.data, movie);
});

test("GET /api/movies/:id rejects an invalid id", async () => {
  let repositoryCalled = false;
  browseRepository.findMovieById = async () => {
    repositoryCalled = true;
    return movie;
  };

  const response = await fetch(`${baseUrl}/api/movies/not-a-number`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error.code, "VALIDATION_ERROR");
  assert.equal(repositoryCalled, false);
});

test("GET /api/movies/:id returns a not-found error for a missing movie", async () => {
  browseRepository.findMovieById = async () => null;

  const response = await fetch(`${baseUrl}/api/movies/999`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.error.code, "MOVIE_NOT_FOUND");
});
