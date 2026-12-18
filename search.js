// Site search. The header box shows instant results as you type (decks, matchups, cards, attacks, sets, guides,
// stats); Enter or "See all" opens /search/?q=..., which lists every match. "/" or Cmd/Ctrl+K jumps to the box.
// Arrow keys move through results; Escape closes them. Without this script the box still submits to /search/.
(() => {
    let rows = null;
    const load = () => rows ? Promise.resolve(rows) : fetch("/search-index.json").then((r) => r.json()).then((r) => (rows = r));
    const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
    const ORDER = { Deck: 0, Guide: 1, Stats: 2, Attack: 3, Card: 4, Set: 5, Matchup: 6, Page: 7 };
    const find = (q, n) => {
        const words = norm(q).split(" ").filter(Boolean);
        if (!words.length) return [];
        const out = [];
        for (const [name, url, kind, idx] of rows) {
            const t = norm(name);
            if (!words.every((w) => t.includes(w))) continue;
            const score = (t === words.join(" ") ? 0 : t.startsWith(words[0]) ? 1 : t.split(" ").some((x) => x.startsWith(words[0])) ? 2 : 3) * 10
                + (ORDER[kind] ?? 9) + (idx ? 0 : 20) + t.length / 100;
            out.push([score, name, url, kind]);
        }
        return out.sort((a, b) => a[0] - b[0]).slice(0, n);
    };
    const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const item = ([, name, url, kind], i) =>
        `<li role="option" id="sr-${i}" aria-selected="false"><a href="${url}" tabindex="-1" class="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10"><span class="truncate">${esc(name)}</span><span class="shrink-0 text-xs text-white/50">${kind}</span></a></li>`;

    for (const form of document.querySelectorAll("[data-search-form]")) {
        const input = form.querySelector("input");
        const list = form.querySelector("[role=listbox]");
        let active = -1;
        const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); active = -1; };
        const mark = () => list.querySelectorAll("[role=option]").forEach((o, i) => {
            o.setAttribute("aria-selected", String(i === active));
            o.firstChild.classList.toggle("bg-white/10", i === active);
            if (i === active) input.setAttribute("aria-activedescendant", o.id);
        });
        const show = async () => {
            const q = input.value.trim();
            if (!q) return close();
            await load();
            const hits = find(q, 8);
            list.innerHTML = hits.length
                ? hits.map(item).join("") + `<li role="option" id="sr-all" aria-selected="false"><a href="/search/?q=${encodeURIComponent(q)}" tabindex="-1" class="block rounded-lg px-3 py-2 text-sm font-semibold text-gold hover:bg-white/10">See all results for “${esc(q)}”</a></li>`
                : `<li class="px-3 py-2 text-sm text-white/60">Nothing found for “${esc(q)}”</li>`;
            list.hidden = false; input.setAttribute("aria-expanded", "true"); active = -1;
        };
        input.addEventListener("focus", load, { once: true });
        input.addEventListener("input", show);
        input.addEventListener("keydown", (e) => {
            const opts = [...list.querySelectorAll("[role=option]")];
            if (e.key === "ArrowDown" && opts.length) { e.preventDefault(); active = (active + 1) % opts.length; mark(); }
            else if (e.key === "ArrowUp" && opts.length) { e.preventDefault(); active = (active - 1 + opts.length) % opts.length; mark(); }
            else if (e.key === "Enter" && active >= 0) { e.preventDefault(); location.href = opts[active].querySelector("a").href; }
            else if (e.key === "Escape") { close(); }
        });
        document.addEventListener("click", (e) => { if (!form.contains(e.target)) close(); });
    }
    document.addEventListener("keydown", (e) => {
        const typing = /^(input|textarea|select)$/i.test(document.activeElement?.tagName ?? "");
        if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
            const box = document.querySelector("[data-search-form] input");
            if (box) { e.preventDefault(); box.focus(); box.select(); }
        }
    });

    // the /search/ page: every match for ?q=
    const out = document.getElementById("search-page-results");
    if (out) {
        const q = new URLSearchParams(location.search).get("q") ?? "";
        const box = document.querySelector("[data-search-form] input");
        if (box) box.value = q;
        load().then(() => {
            const hits = find(q, 300);
            const groups = {};
            for (const h of hits) (groups[h[3]] ??= []).push(h);
            out.innerHTML = !q ? `<p class="text-white/70">Type in the search box above.</p>` : !hits.length ? `<p class="text-white/70">Nothing found for “${esc(q)}”. Try a Pokémon, deck, attack or set name.</p>`
                : `<p class="mb-6 text-white/70">${hits.length}${hits.length === 300 ? "+" : ""} results for “${esc(q)}”.</p>` + Object.entries(groups).map(([k, hs]) =>
                    `<section class="mb-8"><h2 class="mb-2 text-lg font-bold">${k === "Stats" ? "Stats" : k + "s"}</h2><ul class="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">${hs.map(([, n, u]) => `<li><a class="block rounded-lg px-3 py-2 text-white/90 hover:bg-white/10" href="${u}">${esc(n)}</a></li>`).join("")}</ul></section>`).join("");
        });
    }
})();
