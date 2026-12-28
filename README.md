# Muhsinaire Movie Nights

The root of main is a ready-to-serve static site. Deploy the repository root to the document root for movies.muhsinaire.com. No build command, database, API keys or Node service are needed on the host. Preserve the assets and films directories, use index.html for directory requests and enable HTTPS. Do not rewrite all requests to the home page.

- Catalogue https://movies.muhsinaire.com/
- Meet the Robinsons https://movies.muhsinaire.com/films/meet-the-robinsons-2007/

Check both links in a signed-out browser after connecting hosting. The repository does not configure DNS.

## Maintenance

Edit public film records in catalogue.json. Keep IDs and slugs stable. Set selection to pick for discovery or skip for opt-in search only. No personal records, unapproved articles or research notes belong in this public repository. To pair a published essay, add an essay object containing title, date, excerpt and the verified Muhsinaire Substack post URL in url. Only include approved public material.

Run node build.mjs with Node 22+ from the project root. Commit the generated HTML, catalogue.js and sitemap with the source change. To withdraw a page remove the corresponding films directory as well. Preview with python3 -m http.server 8000 and visit http://localhost:8000/. Playfair Display and Inter notices are in assets.
