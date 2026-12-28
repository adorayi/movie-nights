# Muhsinaire Movie Nights

[Browse the live catalogue](https://movies.muhsinaire.com/) · [How we choose films](https://movies.muhsinaire.com/#standards) · [Meet the Robinsons](https://movies.muhsinaire.com/films/meet-the-robinsons-2007/)

Movie Nights helps Muslim families find a film to watch together. Families can browse collections, filter by age, mood or running time, and save films to a watchlist in their browser.

We use AI to summarise published reviews and link to the original sources. Age suggestions are approximate, and summaries can miss details. A catalogue entry does not mean our family has watched the film.

## What’s live

Hostinger serves the static site at [movies.muhsinaire.com](https://movies.muhsinaire.com/) from the root of `main`. The generated pages are committed to GitHub, so the host needs no build command or Node server.

The [28 December 2026 update](https://github.com/adorayi/movie-nights/commit/06158bb4ec62711ef6a3eb3db4f1343dfe4bfda5) brought Discover to **114 recommended films**. Three additional titles were available through opt-in search and direct links. The unfiltered Discover page shows the latest recommendation count.

## Updating the catalogue

1. Edit [catalogue.json](catalogue.json). Keep existing IDs and slugs stable so watchlists and shared links keep working. Use `pick` for recommendations and `skip` for titles outside the picks. Keep private notes and unpublished drafts out of the repository.
2. Run `node build.mjs` from the repository root to validate the records and regenerate the site. For a withdrawn film, also remove its old directory under `films/`.
3. Preview with `python3 -m http.server 8000`. Open [the local site](http://localhost:8000/), search for the changed film and reload its individual page.
4. Commit the source, generated pages, `catalogue.js`, sitemap and any new artwork together. After deployment, verify the live catalogue and the changed film URL in a private browser window.

## Linking a family review

Published Substack posts are linked manually. Add an `essay` object to the matching film with `title`, `date`, `excerpt` and the published Muhsinaire Substack `url`, then rebuild. The site shows **Our Family Reviews** once at least one film has an essay.

Font licences for Playfair Display and Inter are in [assets](assets/).
