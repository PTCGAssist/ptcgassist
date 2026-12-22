// Click a column heading to sort any table marked data-sortable; click again to reverse. Numbers ("787,529", "62%",
// "± 2.0", "turn 5") sort as numbers, everything else A to Z. Works by keyboard (each heading becomes a button) and tells screen
// readers the order through aria-sort. The tables are Untitled UI tables (src/site/kit.tsx Table) built as static HTML. Without this script the tables still read in their built order.
(() => {
    const val = (td) => {
        const t = (td?.dataset.sort ?? td?.textContent ?? "").trim();
        const n = parseFloat(t.replace(/[^0-9.\-]/g, ""));
        return /^(turn )?[^a-z0-9]*\d/i.test(t) && !Number.isNaN(n) ? n : t.toLowerCase();
    };
    for (const table of document.querySelectorAll("[data-sortable] table, table[data-sortable]")) {
        const heads = [...table.querySelectorAll("thead th")];
        if (!heads.length || heads[0].querySelector(".sort-btn")) continue;
        const body = table.tBodies[0];
        if (!body) continue;
        heads.forEach((th, col) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "sort-btn";
            b.innerHTML = th.innerHTML + '<span class="sort-arrow" aria-hidden="true"></span>';
            th.textContent = "";
            th.append(b);
            b.addEventListener("click", () => {
                const dir = th.getAttribute("aria-sort") === "descending" ? "ascending" : "descending";
                heads.forEach((h) => h.removeAttribute("aria-sort"));
                th.setAttribute("aria-sort", dir);
                const rows = [...body.rows];
                rows.sort((r1, r2) => {
                    const a = val(r1.cells[col]), z = val(r2.cells[col]);
                    const c = typeof a === "number" && typeof z === "number" ? a - z : String(a).localeCompare(String(z));
                    return dir === "ascending" ? c : -c;
                });
                body.append(...rows);
            });
        });
    }
})();
