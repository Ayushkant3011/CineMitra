const { z } = require("zod");

const optionalText = z.string().trim().min(1).max(100).optional();

const listMoviesQuery = z.object({
  city: optionalText,
  language: optionalText,
  genre: optionalText,
  search: optionalText,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// bigint ids: digits only, max 18 digits so it can never overflow bigint
const idParams = z.object({
  id: z.string().regex(/^\d{1,18}$/, "id must be a positive number"),
});

// "2026-02-31" matches the pattern but is not a real day
function isRealDate(value) {
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

const movieShowsQuery = z.object({
  city: optionalText,
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be in YYYY-MM-DD format")
    .refine(isRealDate, "date must be a real calendar date")
    .optional(),
});

module.exports = { listMoviesQuery, idParams, movieShowsQuery };