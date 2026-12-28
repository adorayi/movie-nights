# Muhsinaire Movie Nights

[Browse the live catalogue](https://movies.muhsinaire.com/) · [How we choose films](https://movies.muhsinaire.com/#standards) · [Meet the Robinsons](https://movies.muhsinaire.com/films/meet-the-robinsons-2007/)

Movie Nights helps Muslim families find a film to watch together. Families can browse collections, filter by age, mood or running time, and save films to a watchlist in their browser.

We use AI to summarise published reviews and link to the original sources. Age suggestions are approximate, and summaries can miss details. A catalogue entry does not mean our family has watched the film.

## What’s live

Hostinger serves the prebuilt pages at [movies.muhsinaire.com](https://movies.muhsinaire.com/) from the root of `main`. The generated pages are committed to GitHub, so the host needs no build command or Node server.

The unfiltered Discover page shows the latest recommendation count. The sitemap, Markdown list and search tools include recommendations only.

## Updating the catalogue

1. Edit [catalogue.json](catalogue.json). Keep existing IDs and slugs stable so watchlists and shared links keep working. Use `pick` for recommendations and `skip` for titles outside the picks. Keep private notes and unpublished drafts out of the repository.
2. Run `node build.mjs` from the repository root to validate the records and regenerate the site. For a withdrawn film, also remove its old directory under `films/`.
3. Preview with `python3 -m http.server 8000`. Open [the local site](http://localhost:8000/), search for the changed film and reload its individual page.
4. Commit the source, generated pages, `catalogue.js`, sitemap and any new artwork together. After deployment, verify the live catalogue and the changed film URL in a private browser window.

## Linking a family review

Published Substack posts are linked manually. Add an `essay` object to the matching film with `title`, `date`, `excerpt` and the published Muhsinaire Substack `url`, then rebuild. The site shows **Our Family Reviews** once at least one film has an essay.

Font licences for Playfair Display and Inter are in [assets](assets/).

## Agent access

The catalogue and all film pages work as static files. The public read-only MCP endpoint requires PHP 8.1+ and the HTTP rules use Hostinger’s Apache-compatible .htaccess support. Keep hidden files in the deployment, including .well-known/mcp/server-card.json.

- [llms.txt](https://movies.muhsinaire.com/llms.txt) links to the Markdown list and other public resources. Send an Accept header of text/markdown to the homepage or request /index.md directly.
- The [server card](https://movies.muhsinaire.com/.well-known/mcp/server-card.json) describes the stateless Streamable HTTP endpoint at https://movies.muhsinaire.com/mcp.php. Use POST with JSON-RPC. GET returns 405 by design.
- The browser and remote search tools share tools.json. They read public recommendations only. Supply optional title, age, minutes and offset filters. Results include a total and up to ten films.
- Rebuild after changing catalogue data, tool definitions or scripts. Commit page-dates.json with sitemap.xml. The build retains dates for unchanged pages and ignores script version changes when comparing content.
- Local static preview does not run PHP or .htaccess. Test the endpoint and content negotiation separately on a compatible server.
