const { pool } = require("../config/database");

async function movieExists(movieId) {
  try {
    const { rowCount } = await pool.query(
      `SELECT 1 FROM movies WHERE id = $1`,
      [movieId]
    );
    return rowCount > 0;
  } catch (err) {
    throw err;
  }
}

// Upcoming scheduled shows of a movie, one row per show.
// date (optional) is an IST calendar day: [00:00 IST, next 00:00 IST)
async function findUpcomingShowsByMovie(movieId, { city, date }) {
  try {
    const params = [movieId];
    const conditions = [];

    if (city) {
      params.push(city);
      conditions.push(`lower(t.city) = lower($${params.length})`);
    }
    if (date) {
      params.push(date);
      const i = params.length;
      conditions.push(
        `s.start_time >= (($${i}::date)::timestamp AT TIME ZONE 'Asia/Kolkata')`
      );
      conditions.push(
        `s.start_time < ((($${i}::date + 1)::timestamp) AT TIME ZONE 'Asia/Kolkata')`
      );
    }

    const extra = conditions.length ? `AND ${conditions.join(" AND ")}` : "";

    const { rows } = await pool.query(
      `SELECT
         t.id   AS "theatreId",
         t.name AS "theatreName",
         t.city AS "city",
         t.address AS "address",
         sc.id   AS "screenId",
         sc.name AS "screenName",
         s.id         AS "showId",
         s.start_time AS "startTime",
         s.end_time   AS "endTime",
         COALESCE(
           (SELECT json_agg(
                     json_build_object('category', p.category, 'price', p.price::float8)
                     ORDER BY p.price
                   )
            FROM show_seat_prices p
            WHERE p.show_id = s.id),
           '[]'::json
         ) AS "prices"
       FROM shows s
       JOIN screens sc ON sc.id = s.screen_id
       JOIN theatres t ON t.id = sc.theatre_id
       WHERE s.movie_id = $1
         AND s.status = 'scheduled'
         AND s.start_time > now()
         ${extra}
       ORDER BY t.name, t.id, s.start_time`,
      params
    );
    return rows;
  } catch (err) {
    throw err;
  }
}

module.exports = { movieExists, findUpcomingShowsByMovie };