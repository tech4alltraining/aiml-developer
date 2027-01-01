// Runs after every render (see "post-render" in _quarto.yml).
// Quarto empties the pages listed under "drafts", but it still copies their pictures.
// This script removes both from the finished site, so that nothing held back goes online.
const out = (Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site").replace(/[/\\]+$/, "");

// Which Quarto command started this script: "preview", "publish", "render"?
// If that cannot be found out, the answer is "", and everything held back is removed.
async function quartoCommand(): Promise<string> {
  try {
    let pid = Deno.ppid;
    for (let i = 0; i < 8 && pid > 1; i++) {
      const ps = await new Deno.Command("ps", {
        args: ["-ww", "-o", "ppid=,command=", "-p", String(pid)],
      }).output();
      const line = new TextDecoder().decode(ps.stdout).trim();
      const command = line.match(/quarto\.js\s+(preview|publish|render)\b/);
      if (command) return command[1];
      pid = parseInt(line);
    }
  } catch {
    // no "ps" on this computer
  }
  return "";
}
const command = await quartoCommand();

// The trainer's view (quarto preview --profile all) keeps every page, but it must never go online.
if (/[/\\]_preview$/.test(out) || out === "_preview") {
  if (command === "publish") {
    console.error("STOPPED: the profile 'all' contains held-back pages. Publish without it.");
    Deno.exit(1);
  }
  Deno.exit(0);
}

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

// "quarto preview" stops with an error if a page is missing, so there
// each held-back page is replaced by a short note instead of being removed.
const note = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Held back</title></head>
<body style="font-family: sans-serif; margin: 3rem">
<p>This page is held back. To see it, stop the preview and start it again with:</p>
<pre>quarto preview --profile all</pre>
</body></html>
`;
for (const page of pages) {
  await remove(`${out}/${page}_files`);
  if (command === "preview") {
    await Deno.mkdir(`${out}/${page}`.replace(/[/][^/]*$/, ""), { recursive: true });
    await Deno.writeTextFile(`${out}/${page}.html`, note);
  } else {
    await remove(`${out}/${page}.html`);
  }
}
if (command === "preview" && pages.length > 0) {
  console.log("Held-back pages are hidden. To see them: quarto preview --profile all");
}

// "Next" and "Previous" buttons can still lead to a held-back page: remove them.
// Any other link to a held-back page stops the command, so that it cannot be published.
if (command !== "preview") {
  const heldBack = new Set(pages.map((page) => `/${page}.html`));
  const isHeldBack = (page: string, href: string) =>
    heldBack.has(new URL(href, `http://site/${page}`).pathname);
  const walk = (folder: string): string[] =>
    [...Deno.readDirSync(`${out}/${folder}`)].flatMap((entry) =>
      entry.isDirectory ? walk(`${folder}${entry.name}/`) : [`${folder}${entry.name}`]
    );
  for (const page of walk("").filter((file) => file.endsWith(".html"))) {
    const before = await Deno.readTextFile(`${out}/${page}`);
    const after = before
      .replace(/<link href="([^"]+)" rel="(?:next|prev)">\n/g, (all, href) => isHeldBack(page, href) ? "" : all)
      .replace(/ *<a\s+href="([^"]+)" class="pagination-link"[^]*?<\/a>\n?/g, (all, href) => isHeldBack(page, href) ? "" : all);
    if (after !== before) await Deno.writeTextFile(`${out}/${page}`, after);
    for (const [, href] of after.matchAll(/\shref="([^"#][^"]*)"/g)) {
      if (!/^\w+:/.test(href) && isHeldBack(page, href)) {
        console.error(`STOPPED: ${page} still links to the held-back page ${href}`);
        Deno.exit(1);
      }
    }
  }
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

// the pictures listed in .gitignore, and anything from the trainer's view
for (const line of (await Deno.readTextFile(".gitignore")).split("\n")) {
  if (line.startsWith("/assets/images/")) await remove(`${out}${line.trim()}`);
}
await remove(`${out}/_preview`);
