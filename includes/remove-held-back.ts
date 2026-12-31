// Runs after every render (see "post-render" in _quarto.yml).
// Quarto empties the pages listed under "drafts", but it still copies their pictures.
// This script removes both from the finished site, so that nothing held back goes online.
const out = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site";

async function remove(path: string) {
  try {
    await Deno.remove(path, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  }
}

// the pages listed under "drafts:" in _quarto.yml
const lines = (await Deno.readTextFile("_quarto.yml")).split("\n");
const start = lines.findIndex((line) => line.trim() === "drafts:");
const pages: string[] = [];
for (let i = start + 1; start >= 0 && i < lines.length; i++) {
  const text = lines[i].trim();
  if (text === "" || text.startsWith("#")) continue;
  const page = text.match(/^- (.+)\.qmd$/);
  if (!page) break;
  pages.push(page[1]);
}
for (const page of pages) {
  await remove(`${out}/${page}.html`);
  await remove(`${out}/${page}_files`);
}

// folders that are now empty
for (const folder of new Set(pages.map((page) => page.split("/").slice(0, -1).join("/")))) {
  try {
    const rest = [...Deno.readDirSync(`${out}/${folder}`)];
    if (rest.length === 0) await remove(`${out}/${folder}`);
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  }
}

// the pictures listed in .gitignore
for (const line of (await Deno.readTextFile(".gitignore")).split("\n")) {
  if (line.startsWith("/assets/images/")) await remove(`${out}${line.trim()}`);
}
