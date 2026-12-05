module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=43200");
  if (req.method === "OPTIONS") return res.status(200).end();

  const num = String(req.query.number || req.query.train || "").replace(/\D/g, "").slice(0, 5);
  if (num.length !== 5) {
    return res.status(400).json({ ok: false, error: "5-digit train number required" });
  }

  const headers = {
    "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
    "Accept": "text/html,application/json,text/plain,*/*",
    "Accept-Language": "en-IN,en;q=0.9,hi;q=0.8"
  };

  function detectType(name = "") {
    const n = name.toUpperCase();
    if (n.includes("VANDE BHARAT") || n.includes("VB ")) return "vb";
    if (n.includes("RAJDHANI") || n.includes("TEJAS") || n.includes("DURONTO") || n.includes("HUMSAFAR") || n.includes("GARIB RATH")) return "lhb";
    return "icf";
  }

  function cleanStation(s = "") {
    return s.replace(/\s*\([A-Z0-9]{1,5}\)\s*/g, "").replace(/\s+/g, " ").trim();
  }

  // Source 1: eRail train-enquiry HTML (has train name, from, to, and intermediate stops)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const r = await fetch(`https://erail.in/train-enquiry/${num}`, { headers, signal: controller.signal });
    clearTimeout(timer);
    if (r.ok) {
      const html = await r.text();
      let name = "";
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) {
        let t = titleMatch[1].replace(/\|.*$/, "").replace(/-?\s*eRail\.in/gi, "").trim();
        t = t.replace(new RegExp("^" + num + "\\s*[-:]?\\s*", "i"), "").replace(/\s*Train\s*Route.*$/i, "").trim();
        if (t && t.length > 2 && !/train enquiry/i.test(t)) name = t;
      }

      const textOf = (s) => s.replace(/<[^>]*>/g, " ")
        .replace(/&(?:nbsp|#160);/gi, " ").replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ").trim();

      // Current eRail schedules list stations in order, with the code in parentheses.
      const section = html.match(/<h[2-6]\b[^>]*>\s*Stations on this route\s*<\/h[2-6]>([\s\S]*?)(?=<h[1-6]\b|$)/i);
      let stops = section ? [...section[1].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
        .map((m) => textOf(m[1]))
        .filter((label) => /\s+\([A-Z][A-Z0-9]{0,5}\)$/i.test(label))
        .map((label) => label.replace(/\s+\([A-Z][A-Z0-9]{0,5}\)$/i, "").trim()) : [];

      // Also accept the timetable itself: stop number, station name, arrival, departure.
      if (stops.length < 2) {
        const tables = html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi);
        const clock = /^(?:\d{1,2}[:.]\d{2}|first|last|[-–—]+)$/i;
        for (const [, table] of tables) {
          const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
            .map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)]
              .map(([, cell]) => textOf(cell)));
          const rowsWithTimes = rows.filter(([n, station, arr, dep]) =>
            /^\d+$/.test(n || "") && station && clock.test(arr || "") && clock.test(dep || ""));
          if (rowsWithTimes.length >= 2 &&
              (rows.some((cells) => cells.some((cell) => /^station(?: name)?$/i.test(cell))) ||
               /^first$/i.test(rowsWithTimes[0][2]) && /^last$/i.test(rowsWithTimes.at(-1)[3]))) {
            stops = rowsWithTimes.map((row) => row[1].replace(/\s+\(PQ\)$/i, ""));
            break;
          }
        }
      }

      if (stops.length >= 2) {
        const from = stops[0];
        const to = stops[stops.length - 1];
        const via = stops.slice(1, -1);
        return res.status(200).json({
          ok: true,
          source: "erail-enquiry",
          number: num,
          name: name || `${from} - ${to} Express`,
          from,
          to,
          via,
          type: detectType(name)
        });
      }
    }
  } catch (_) {}

  // Source 2: eRail getTrains.aspx with TrainNo
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const r = await fetch(`https://erail.in/rail/getTrains.aspx?TrainNo=${num}&DataSource=0&Language=0&Cache=true`, { headers, signal: controller.signal });
    clearTimeout(timer);
    if (r.ok) {
      const txt = await r.text();
      const rec = txt.split("^").find(part => part.startsWith(`${num}~`));
      if (rec) {
        const cols = rec.split("~");
        const name = (cols[1] || "").trim();
        const from = cleanStation(cols[2] || "");
        const to = cleanStation(cols[4] || "");
        if (name && from && to) {
          res.setHeader("Cache-Control", "no-store");
          return res.status(200).json({
            ok: true,
            source: "erail-feed",
            number: num,
            name,
            from,
            to,
            via: [],
            type: detectType(name)
          });
        }
      }
    }
  } catch (_) {}

  // Source 3: DataMeet open Indian Railways dataset (GitHub raw)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const r = await fetch("https://raw.githubusercontent.com/datameet/railways/master/trains.json", { signal: controller.signal });
    clearTimeout(timer);
    if (r.ok) {
      const data = await r.json();
      const feat = (data.features || []).find(f => String(f?.properties?.number || "") === num);
      if (feat && feat.properties) {
        const p = feat.properties;
        const name = (p.name || "").trim();
        const from = cleanStation(p.from_station_name || "");
        const to = cleanStation(p.to_station_name || "");
        if (name && from && to) {
          res.setHeader("Cache-Control", "no-store");
          return res.status(200).json({
            ok: true,
            source: "datameet",
            number: num,
            name,
            from,
            to,
            via: [],
            type: detectType(name)
          });
        }
      }
    }
  } catch (_) {}

  return res.status(404).json({ ok: false, error: "Train not found in free sources" });
}
