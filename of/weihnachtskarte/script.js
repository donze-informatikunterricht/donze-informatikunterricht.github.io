"use strict";
const $ = (id) => document.getElementById(id),
  NS = "http://www.w3.org/2000/svg";
const files = [
  "aurora-borealis-1156479_640.jpg",
  "home-4666831_640.jpg",
  "fir-trees-235167_640.jpg",
  "snow-7646952_640.jpg",
  "trees-7646958_640.jpg",
  "winter-7621278_640.jpg",
  "winter-3974511_640.jpg",
  "winter-1055469_640.jpg",
  "late-autumn-3841454_640.jpg",
  "winter-2949606_640.jpg",
  "snow-87670_640.jpg",
  "snow-5908412_640.jpg",
  "branch-591346_1920.jpg",
];
const names = [
  "Polarlicht",
  "Winterdorf",
  "Tannen",
  "Schneelandschaft",
  "Winterbäume",
  "Winternebel",
  "Schneefeld",
  "Winterberge",
  "See",
  "Winterwald",
  "Schnee",
  "Nadelwald",
  "Winterzweig",
];
let bg = "bilder/" + files[0],
  uploaded = "",
  timer,
  revision = 0;
const starter = (w = 600, h = 400) =>
  `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n  <!-- Hier entsteht Ihre Weihnachtskarte. -->\n\n</svg>`;
$("code").value = starter();
try {
  const s = JSON.parse(localStorage.getItem("weihnachtskarte-v1"));
  if (s) {
    for (const k of ["code", "mode", "c1", "c2", "format"])
      if (typeof s[k] === "string") $(k).value = s[k];
    if (s.bg) bg = s.bg;
    uploaded = s.uploaded || "";
  }
} catch (e) {}
function save() {
  try {
    localStorage.setItem(
      "weihnachtskarte-v1",
      JSON.stringify({
        code: $("code").value,
        mode: $("mode").value,
        c1: $("c1").value,
        c2: $("c2").value,
        format: $("format").value,
        bg,
        uploaded,
      }),
    );
    $("saved").textContent = "Lokal gespeichert";
  } catch (e) {
    $("saved").textContent = "Lokaler Speicher voll oder nicht verfügbar.";
  }
}
function selectImage(path) {
  bg = path;
  $("mode").value = "image";
  update();
}
files.forEach((f, i) => {
  const b = document.createElement("button"),
    im = document.createElement("img");
  im.src = "bilder/" + f;
  im.alt = names[i];
  b.title = names[i];
  b.append(im);
  b.onclick = () => selectImage(im.getAttribute("src"));
  $("gallery").append(b);
});
async function upload(file) {
  if (!file || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return;
  try {
    const data = await new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = no;
      r.readAsDataURL(file);
    });
    const im = await loadImage(data);
    const c = document.createElement("canvas"),
      scale = Math.min(1, 1600 / Math.max(im.width, im.height));
    c.width = Math.max(1, Math.round(im.width * scale));
    c.height = Math.max(1, Math.round(im.height * scale));
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    uploaded = c.toDataURL("image/webp", 0.85);
    selectImage("upload");
  } catch (e) {
    $("error").textContent = "Bild konnte nicht geladen werden.";
  }
}
$("upload").onchange = (e) => upload(e.target.files[0]);
$("left").ondragover = (e) => e.preventDefault();
$("left").ondrop = (e) => {
  e.preventDefault();
  upload(e.dataTransfer.files[0]);
};
function loadImage(src) {
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error("Bild konnte nicht geladen werden."));
    i.src = src;
  });
}
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function highlight() {
  const s = $("code").value;
  let out = "",
    last = 0;
  for (const m of s.matchAll(
    /<!--[\s\S]*?-->|<\/?[\w:-]+|\b[\w:-]+(?=\s*=)|"[^"]*"|'[^']*'/g,
  )) {
    out += esc(s.slice(last, m.index));
    const v = m[0],
      cls = v.startsWith("<!--")
        ? "comment"
        : v.startsWith("<")
          ? "tag"
          : /^['"]/.test(v)
            ? "str"
            : "attr";
    out += `<span class="${cls}">${esc(v)}</span>`;
    last = m.index + v.length;
  }
  $("highlight").innerHTML = out + esc(s.slice(last)) + "\n";
  $("numbers").textContent =
    s
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n") + "\n";
  sync();
}
function sync() {
  $("highlight").scrollTop = $("code").scrollTop;
  $("highlight").scrollLeft = $("code").scrollLeft;
  $("numbers").scrollTop = $("code").scrollTop;
}
$("code").onscroll = sync;
$("code").oninput = () => {
  highlight();
  clearTimeout(timer);
  timer = setTimeout(update, 180);
};
$("code").onkeydown = (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    $("code").setRangeText(
      "  ",
      $("code").selectionStart,
      $("code").selectionEnd,
      "end",
    );
    $("code").oninput();
  }
};
function parse() {
  let source = $("code").value;
  source = source.replace(
    /^(\s*)<svg(?=\s|>)(?![^>]*\bxmlns\s*=)/,
    '$1<svg xmlns="' + NS + '"',
  );
  const d = new DOMParser().parseFromString(source, "image/svg+xml");
  const root = d.documentElement;
  const syntax = d.querySelector("parsererror");
  if (syntax) {
    const message = syntax.textContent;
    const position = message.match(
      /(?:line|Zeile)\s*(\d+)(?:[^\d]+(?:column|Spalte)\s*(\d+))?/i,
    );
    const line = position ? Number(position[1]) : null;
    throw Error(
      "XML-Syntaxfehler" +
        (line ? " in Zeile " + line : "") +
        ". Prüfen Sie Tags und Anführungszeichen.",
    );
  }
  if (root.localName !== "svg" || root.namespaceURI !== NS)
    throw Error("Das äussere Element muss ein SVG-Element sein.");
  const allowed = new Set(
    "svg g defs use line rect circle ellipse polygon polyline path text tspan title desc linearGradient radialGradient stop pattern clipPath mask symbol".split(
      " ",
    ),
  );
  for (const el of [root, ...root.querySelectorAll("*")]) {
    if (!allowed.has(el.localName) || el.namespaceURI !== NS)
      throw Error("Nicht unterstütztes Element: " + el.localName);
    for (const a of [...el.attributes]) {
      if (
        /^on/i.test(a.name) ||
        a.localName === "style" ||
        (a.localName === "href" && !/^#[\w:.-]+$/.test(a.value)) ||
        (/url\s*\(/i.test(a.value) && !/^url\(#[\w:.-]+\)$/.test(a.value))
      )
        throw Error(
          (a.localName === "style"
            ? "Nicht unterstütztes Attribut: "
            : "Aus Sicherheitsgründen nicht erlaubtes Attribut: ") + a.name,
        );
    }
  }
  let v = (root.getAttribute("viewBox") || "")
    .trim()
    .split(/[ ,]+/)
    .map(Number);
  if (
    v.length !== 4 ||
    !v.every(Number.isFinite) ||
    v[2] <= 0 ||
    v[3] <= 0 ||
    v[2] > 3000 ||
    v[3] > 3000
  ) {
    throw Error(
      "viewBox benötigt vier Zahlen, z. B. 0 0 600 400 (max. 3000 Einheiten).",
    );
  }
  root.setAttribute("width", v[2]);
  root.setAttribute("height", v[3]);
  return { root, v, xml: new XMLSerializer().serializeToString(root) };
}
function svgImage(xml) {
  return loadImage(
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml),
  );
}
async function compose(parsed, scale) {
  const [, , w, h] = parsed.v,
    c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d");
  ctx.scale(c.width / w, c.height / h);
  const mode = $("mode").value;
  if (mode === "solid" || mode === "gradient") {
    let fill = $("c1").value;
    if (mode === "gradient") {
      fill = ctx.createLinearGradient(0, 0, w, h);
      fill.addColorStop(0, $("c1").value);
      fill.addColorStop(1, $("c2").value);
    }
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === "image") {
    const im = await loadImage(bg === "upload" ? uploaded : bg);
    const s = Math.max(w / im.width, h / im.height);
    ctx.drawImage(
      im,
      (w - im.width * s) / 2,
      (h - im.height * s) / 2,
      im.width * s,
      im.height * s,
    );
  }
  ctx.drawImage(await svgImage(parsed.xml), 0, 0, w, h);
  return c;
}
let currentView = [0, 0, 600, 400];
function grid() {
  const [x, y, w, h] = currentView,
    c = $("grid");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext("2d");
  ctx.scale(c.width / w, c.height / h);
  if (!$("showGrid").checked) return;
  for (let i = Math.ceil(x / 10) * 10; i < x + w; i += 10) {
    ctx.beginPath();
    ctx.strokeStyle = i % 100 === 0 ? "#53646cbb" : "#73858b66";
    ctx.lineWidth = i % 100 === 0 ? 1 : 0.5;
    ctx.moveTo(i - x, 0);
    ctx.lineTo(i - x, h);
    ctx.stroke();
  }
  for (let i = Math.ceil(y / 10) * 10; i < y + h; i += 10) {
    ctx.beginPath();
    ctx.strokeStyle = i % 100 === 0 ? "#53646cbb" : "#73858b66";
    ctx.lineWidth = i % 100 === 0 ? 1 : 0.5;
    ctx.moveTo(0, i - y);
    ctx.lineTo(w, i - y);
    ctx.stroke();
  }
}
async function update() {
  const rev = ++revision;
  try {
    const p = parse(),
      value = p.v[2] + " " + p.v[3];
    $("format").value = [...$("format").options].some((o) => o.value === value)
      ? value
      : "custom";
  } catch (error) {}
  save();
  highlight();
  [...$("gallery").children].forEach((b, i) =>
    b.setAttribute(
      "aria-pressed",
      String(bg === "bilder/" + files[i] && $("mode").value === "image"),
    ),
  );
  try {
    const p = parse(),
      c = await compose(p, 1);
    if (rev !== revision) return;
    $("previewStatus").textContent = "";
    $("render").src = c.toDataURL();
    currentView = p.v;
    $("stage").style.aspectRatio = p.v[2] + "/" + p.v[3];
    grid();
    $("error").textContent = "";
  } catch (e) {
    if (rev === revision) {
      $("previewStatus").textContent =
        "Vorschau nicht aktuell – bitte prüfen Sie den SVG-Code.";
      $("error").textContent =
        e.message +
        " Die Vorschau zeigt den letzten gültigen Stand, nicht den aktuellen Code.";
    }
  }
}
$("grid").onpointerleave = () => {
  $("coords").textContent = "x: – · y: –";
};
$("grid").onpointermove = (e) => {
  const r = e.currentTarget.getBoundingClientRect(),
    [x, y, w, h] = currentView;
  $("coords").textContent =
    `x: ${Math.round(x + ((e.clientX - r.left) * w) / r.width)} · y: ${Math.round(y + ((e.clientY - r.top) * h) / r.height)}`;
};
$("showGrid").onchange = grid;
for (const k of ["mode", "c1", "c2"]) $(k).onchange = update;
for (const k of ["c1", "c2"]) $(k).oninput = update;
$("format").onchange = () => {
  if ($("format").value === "custom") return;
  const [w, h] = $("format").value.split(" ").map(Number);
  try {
    const p = parse();
    p.root.setAttribute("width", w);
    p.root.setAttribute("height", h);
    p.root.setAttribute("viewBox", `0 0 ${w} ${h}`);
    $("code").value = new XMLSerializer().serializeToString(p.root);
    update();
  } catch (e) {
    $("error").textContent = e.message;
  }
};
$("reset").onclick = () => {
  if (confirm("Den bisherigen SVG-Code wirklich zurücksetzen?")) {
    $("code").value = starter(
      ...($("format").value === "custom" ? "600 400" : $("format").value)
        .split(" ")
        .map(Number),
    );
    update();
  }
};
const panelTabs = [...document.querySelectorAll("[data-panel]")];
function openPanel(id) {
  for (const button of panelTabs) {
    const active = button.dataset.panel === id;
    button.setAttribute("aria-expanded", String(active));
    $(button.dataset.panel).hidden = !active;
  }
  $("tools").hidden = !id;
}
for (const button of panelTabs)
  button.onclick = () =>
    openPanel(
      button.getAttribute("aria-expanded") === "true"
        ? null
        : button.dataset.panel,
    );
openPanel(null);
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
$("png").onclick = async () => {
  try {
    const p = parse(),
      c = await compose(p, Math.min(3, 4096 / Math.max(p.v[2], p.v[3])));
    c.toBlob((b) => {
      if (b) download(b, "weihnachtskarte.png");
    }, "image/png");
  } catch (e) {
    $("error").textContent = e.message;
  }
};
$("svg").onclick = () => {
  try {
    download(
      new Blob([parse().xml], { type: "image/svg+xml" }),
      "weihnachtskarte.svg",
    );
  } catch (e) {
    $("error").textContent = e.message;
  }
};
$("html").onclick = () => {
  try {
    const p = parse();
    const state = {
      mode: $("mode").value,
      c1: $("c1").value,
      c2: $("c2").value,
      format: $("format").value,
      bg,
      uploaded,
    };
    const metadata = JSON.stringify(state).replace(/</g, "\\u003c");
    download(
      new Blob(
        [
          '<!doctype html><html lang="de-CH"><meta charset="utf-8"><title>Weihnachtskarte</title><body>' +
            p.xml +
            '<script type="application/json" id="card-settings">' +
            metadata +
            "</" +
            "script></body></html>",
        ],
        { type: "text/html" },
      ),
      "weihnachtskarte.html",
    );
  } catch (e) {
    $("error").textContent = e.message;
  }
};
$("importCard").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const source = await file.text();
    const doc = new DOMParser().parseFromString(source, "text/html");
    const svg = doc.querySelector("svg");
    if (!svg) throw Error("Die Datei enthält kein SVG-Element.");
    const previous = $("code").value;
    $("code").value = new XMLSerializer().serializeToString(svg);
    try {
      parse();
    } catch (error) {
      $("code").value = previous;
      throw error;
    }
    const metadata = doc.querySelector("#card-settings");
    if (metadata) {
      try {
        const state = JSON.parse(metadata.textContent);
        for (const k of ["mode", "format"])
          if ([...$(k).options].some((o) => o.value === state[k]))
            $(k).value = state[k];
        for (const k of ["c1", "c2"])
          if (/^#[0-9a-f]{6}$/i.test(state[k])) $(k).value = state[k];
        if (files.some((f) => "bilder/" + f === state.bg)) bg = state.bg;
        else if (
          state.bg === "upload" &&
          /^data:image\/(png|jpeg|webp|gif);base64,/.test(state.uploaded)
        ) {
          bg = "upload";
          uploaded = state.uploaded;
        }
      } catch (error) {
        /* SVG bleibt auch ohne gültige Metadaten importierbar. */
      }
    }
    update();
    $("importStatus").textContent = "Ihre Karte wurde importiert.";
  } catch (error) {
    $("importStatus").textContent = error.message;
  }
  e.target.value = "";
};
const referenceItems = [
  {
    title: "Einführung in SVG",
    desc: "Pixelgrafiken bestehen aus einzelnen Bildpunkten (Pixeln). Beim starken Vergrössern können diese sichtbar werden: Das Bild wirkt pixelig.\n\nSVG steht für Scalable Vector Graphics (skalierbare Vektorgrafiken). Es ist ein Dateiformat und eine Auszeichnungssprache für Vektorgrafiken. Geometrische Formen werden durch Eigenschaften beschrieben, etwa Mittelpunkt, Radius und Farbe eines Kreises. Beim Vergrössern werden die Formen neu berechnet; ihre Konturen bleiben scharf.\n\nTags und Attribute beschreiben die Formen. Elemente werden normalerweise in Code-Reihenfolge gezeichnet. Spätere Elemente können frühere überdecken und liegen dann im Vordergrund.",
    code: '<circle cx="120" cy="65" r="30" fill="gold" />',
    attrs: [
      ["svg", "Umschliesst die Grafik."],
      [
        "viewBox",
        "Vier Zahlen: Start-x, Start-y, Breite, Höhe des sichtbaren Koordinatenbereichs.",
      ],
      [
        "width / height",
        "width / height – Anzeigegrösse; unabhängig von den Koordinaten der viewBox.",
      ],
    ],
    labels: [["120,65", 120, 65]],
    task: "Ändern Sie die Füllfarbe des Kreises.",
    advanced: false,
  },
  {
    title: "Tags und SVG-Grundgerüst",
    desc: "Ein Element wird durch Tags beschrieben und kann Attribute sowie Inhalt enthalten. Ein leeres Element kann in SVG mit /> enden. Textinhalt benötigt ein öffnendes und ein schliessendes Tag. Attributwerte stehen in Anführungszeichen. SVG unterscheidet Gross- und Kleinschreibung. Einrückungen machen verschachtelten Code lesbarer. Kommentare erscheinen nicht in der Grafik.",
    code: '<text x="100" y="100" fill="red">Frohe Weihnachten!</text>\n<circle cx="100" cy="100" r="30" fill="gold" />',
    attrs: [
      [
        "Element",
        "Zum Beispiel das vollständige <text …>Frohe Weihnachten!</text>.",
      ],
      [
        "Öffnendes / schliessendes Tag",
        "<text …> beginnt, </text> beendet das Element.",
      ],
      ["Inhalt", "Frohe Weihnachten! zwischen den Text-Tags."],
      ["Attribut", 'fill="red": fill ist der Name, "red" der Wert.'],
      [
        "Selbstschliessendes Tag",
        '<circle cx="100" cy="100" r="30" /> hat keinen Inhalt.',
      ],
      ["Verschachtelung", "Ein Kreis steht innerhalb von <svg> … </svg>."],
      ["Kommentar", "<!-- Mein Schneemann --> wird nicht gezeichnet."],
      [
        "xmlns",
        "XML Namespace (XML-Namensraum): Kennzeichnet Elemente als SVG. Die Adresse ruft keine Webseite auf und ist für eigenständige SVG-Dateien wichtig. Lassen Sie sie unverändert. In dieser Anwendung wird der SVG-Namensraum bei Bedarf automatisch ergänzt. Sie müssen ihn deshalb nicht selbst eingeben.",
      ],
      [
        "width / height",
        "width / height – Darstellungsbreite und -höhe. Diese Anwendung setzt beide intern auf die Breite und Höhe der viewBox und passt die Vorschau an den verfügbaren Platz an.",
      ],
      [
        "viewBox",
        "min-x min-y width height: Startkoordinaten und Breite/Höhe des sichtbaren Bereichs. Die letzten Werte sind keine maximalen Koordinaten.",
      ],
    ],
    labels: [],
    task: "Ändern Sie beim Textelement nur den Wert von fill. Beobachten Sie danach, was sich beim Vertauschen von Kreis und Text verändert.",
    advanced: false,
  },
  {
    title: "Koordinatensystem",
    desc: 'Bei der voreingestellten viewBox unserer Weihnachtskarte liegt der Ursprung (0,0) oben links. x wächst nach rechts, y nach unten. Bei viewBox="-300 -200 600 400" liegt der Ursprung dagegen in der Mitte. Negative Koordinaten sind erlaubt. Die viewBox bestimmt den sichtbaren Bereich. Eine SVG-Einheit entspricht nicht zwingend einem Bildschirmpixel.',
    code: '<circle cx="120" cy="65" r="5" fill="gold" />',
    attrs: [
      ["x / cx", "Waagrechte Position."],
      ["y / cy", "Senkrechte Position."],
    ],
    labels: [
      ["(0,0)", 0, 0],
      ["x →", 200, 0],
      ["y ↓", 0, 100],
      ["(120,65)", 120, 65],
    ],
    task: "Verschieben Sie den Punkt auf (60,100).",
    advanced: false,
  },
  {
    title: "Farben und Konturen",
    desc: 'Füllung und Kontur sind unabhängig. Standardmässig ist fill schwarz und stroke unsichtbar. fill="none" entfernt die Füllung. Farben: gold, #ffd700 oder rgb(255,215,0).',
    code: '<circle cx="45" cy="65" r="25" />\n<circle cx="120" cy="65" r="25" fill="gold" stroke="navy" stroke-width="4" />\n<circle cx="195" cy="65" r="25" fill="none" stroke="navy" stroke-width="4" />',
    attrs: [
      ["fill", "fill – Füllfarbe oder none."],
      ["stroke", "stroke – Konturfarbe oder none."],
      ["stroke-width", "stroke width – Breite der Kontur in SVG-Einheiten."],
      [
        "opacity",
        "opacity – Deckkraft des gesamten Elements: 0 bis 1. 0: vollständig transparent; 0.5: halbtransparent; 1: vollständig deckend. Dezimalzahlen werden mit einem Punkt geschrieben.",
      ],
      [
        "fill-opacity",
        "Deckkraft nur der Füllung: 0 bis 1. 0: vollständig transparent; 0.5: halbtransparent; 1: vollständig deckend. Dezimalzahlen werden mit einem Punkt geschrieben.",
      ],
      [
        "stroke-opacity",
        "Deckkraft nur der Kontur: 0 bis 1. 0: vollständig transparent; 0.5: halbtransparent; 1: vollständig deckend. Dezimalzahlen werden mit einem Punkt geschrieben.",
      ],
    ],
    labels: [
      ["Standard", 45, 65],
      ["Füllung + Kontur", 120, 65],
      ["Nur Kontur", 195, 65],
    ],
    task: 'Setzen Sie beim mittleren Kreis fill-opacity="0.3" und vergleichen Sie mit opacity="0.3".',
    advanced: false,
  },
  {
    title: "Linie (line)",
    desc: "Linien verbinden zwei Punkte. Kombinieren Sie mehrere Linien zu einer Schneeflocke.",
    code: '<line x1="70" y1="25" x2="170" y2="105" stroke="steelblue" stroke-width="4" />\n<line x1="70" y1="105" x2="170" y2="25" stroke="steelblue" stroke-width="4" />',
    attrs: [
      ["x1 / y1", "Koordinaten des Anfangspunkts."],
      ["x2 / y2", "Koordinaten des Endpunkts."],
      [
        "stroke / stroke-width",
        "Farbe und Breite; ohne stroke bleibt die Linie unsichtbar.",
      ],
    ],
    labels: [
      ["Anfang (70,25)", 70, 25],
      ["Ende (170,105)", 170, 105],
    ],
    task: "Ergänzen Sie eine senkrechte Linie durch die Mitte.",
    advanced: false,
  },
  {
    title: "Rechteck (rect)",
    desc: "Ein Rechteck kann die Grundform eines Geschenks bilden. x und y markieren die obere linke Ecke; width und height bestimmen seine Grösse.",
    code: '<rect x="60" y="35" width="120" height="70" fill="firebrick" />',
    attrs: [
      ["x / y", "Obere linke Ecke."],
      ["width / height", "width / height – Breite und Höhe."],
      ["rx / ry", "Optionale Rundung der Ecken."],
    ],
    labels: [
      ["Start (60,35)", 60, 35],
      ["Breite 120", 120, 35],
      ["Höhe 70", 180, 70],
    ],
    task: "Wie verschieben Sie das Rechteck um 50 Einheiten nach rechts?",
    advanced: false,
  },
  {
    title: "Kreis (circle)",
    desc: "Kreise eignen sich für Weihnachtskugeln und Schneebälle.",
    code: '<circle cx="120" cy="65" r="35" fill="gold" stroke="firebrick" stroke-width="3" />',
    attrs: [
      ["cx / cy", "center x / center y – Mittelpunkt."],
      ["r", "radius – Radius: Abstand vom Mittelpunkt zum Rand."],
    ],
    labels: [
      ["Mitte (120,65)", 120, 65],
      ["r = 35", 155, 65],
    ],
    task: "Verdoppeln Sie den Radius. Bleibt der Mittelpunkt an derselben Stelle? Welche Attribute verschieben den Kreis, ohne seine Grösse zu verändern?",
    advanced: false,
  },
  {
    title: "Ellipse (ellipse)",
    desc: "Eine Ellipse besitzt zwei Radien, zum Beispiel für einen Schatten im Schnee.",
    code: '<ellipse cx="120" cy="65" rx="70" ry="25" fill="steelblue" opacity="0.6" />',
    attrs: [
      ["cx / cy", "center x / center y – Mittelpunkt."],
      ["rx", "radius x – Waagrechter Radius."],
      ["ry", "radius y – Senkrechter Radius."],
    ],
    labels: [
      ["Mitte (120,65)", 120, 65],
      ["rx = 70", 190, 65],
      ["ry = 25", 120, 40],
    ],
    task: "Setzen Sie rx und ry auf denselben Wert. Welche Form entsteht?",
    advanced: false,
  },
  {
    title: "Vieleck (polygon)",
    desc: "Mit einem Polygon zeichnen Sie eine geschlossene Form aus Eckpunkten, etwa ein Dreieck für einen Tannenbaum. Der letzte Punkt wird automatisch mit dem ersten verbunden.",
    code: '<polygon points="120,20 60,105 180,105" fill="forestgreen" stroke="gold" stroke-width="3" />',
    attrs: [
      [
        "points",
        "points – Koordinatenpaare der Eckpunkte in ihrer Reihenfolge.",
      ],
      [
        "fill",
        'fill – Füllfarbe der geschlossenen Form. Mit fill="none" wird sie nicht ausgefüllt. Eine vorhandene Kontur bleibt sichtbar.',
      ],
      ["stroke", "stroke – Zeigt die tatsächlich gezeichnete Kontur."],
    ],
    labels: [
      ["(120,20)", 120, 20],
      ["(60,105)", 60, 105],
      ["(180,105)", 180, 105],
    ],
    task: "Fügen Sie einen vierten Eckpunkt hinzu. Wie verändert seine Position die geschlossene Form?",
    advanced: false,
  },
  {
    title: "Linienzug (polyline)",
    desc: "Eine Polyline verbindet mehrere Punkte durch aufeinanderfolgende Linien, etwa für eine Bergsilhouette. Der letzte Punkt wird nicht automatisch mit dem ersten verbunden. Eine Füllung ist trotzdem möglich: Für sie wird der Linienzug gedanklich geschlossen, ohne eine zusätzliche sichtbare Konturlinie.",
    code: '<polyline points="120,20 60,105 180,105" fill="forestgreen" stroke="gold" stroke-width="3" />',
    attrs: [
      [
        "points",
        "points – Koordinatenpaare der Eckpunkte in ihrer Reihenfolge.",
      ],
      ["fill", "fill – Für offene Berglinien meist none wählen."],
      ["stroke", "stroke – Zeigt die tatsächlich gezeichnete Kontur."],
    ],
    labels: [
      ["(120,20)", 120, 20],
      ["(60,105)", 60, 105],
      ["(180,105)", 180, 105],
    ],
    task: 'Setzen Sie fill="none". Ergänzen Sie dann das erste Koordinatenpaar am Ende der Punktliste: Was verändert sich an der Kontur?',
    advanced: false,
  },
  {
    title: "Text (text)",
    desc: "Ein Weihnachtsgruss wird an einer Textposition ausgerichtet. y liegt standardmässig auf der Grundlinie.",
    code: '<text x="120" y="65" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle" dominant-baseline="middle" fill="firebrick">Frohe Festtage!</text>',
    attrs: [
      ["x / y", "Position des Textankers."],
      ["font-size", "Schriftgrösse in SVG-Einheiten."],
      [
        "font-family",
        "serif: mit Serifen; sans-serif: ohne Serifen; monospace: gleich breite Zeichen; cursive: schreibschriftartig. Die konkrete Schrift hängt vom Gerät ab.",
      ],
      ["font-weight", "Schriftstärke, z. B. normal oder bold."],
      ["text-anchor", "start, middle, end: horizontale Ausrichtung."],
      [
        "dominant-baseline",
        "middle zentriert näherungsweise vertikal an y; auto verwendet die normale Grundlinie.",
      ],
    ],
    labels: [["Anker (120,65)", 120, 65]],
    task: "Entfernen Sie dominant-baseline. Vergleichen Sie dann start, middle und end.",
    advanced: false,
  },
  {
    title: "Pfade (path)",
    desc: "Fortgeschritten: Ein Pfad kombiniert Linien und Kurven. Dieses Beispiel zeichnet einen Halbmond aus zwei Kreisbögen. Grossbuchstaben verwenden absolute Koordinaten, Kleinbuchstaben relative Abstände zur aktuellen Position.",
    code: '<path d="M 150 20 A 48 48 0 1 0 150 110 A 60 60 0 0 1 150 20 Z" fill="gold" />',
    attrs: [
      ["d", "Folge von Befehlen und Zahlen."],
      ["M x y", "moveto: Startpunkt setzen."],
      ["L x y", "lineto: Linie zum Ziel. Beispiel: M 20 20 L 60 40."],
      [
        "H x / V y",
        "horizontal / vertical lineto: waagrechte oder senkrechte Linie.",
      ],
      [
        "Z",
        "closepath: Schliesst den aktuellen Teilpfad durch eine Verbindung zu seinem Anfangspunkt.",
      ],
      [
        "Q cx cy x y",
        "Quadratische Bézierkurve mit einem Kontrollpunkt. Beispiel: M 20 80 Q 80 0 140 80.",
      ],
      [
        "C c1x c1y c2x c2y x y",
        "Kubische Bézierkurve mit zwei Kontrollpunkten. Beispiel: M 20 80 C 40 0 120 0 140 80.",
      ],
      [
        "A rx ry rotation large-arc-flag sweep-flag x y",
        "Ellipsenbogen zum Endpunkt (x,y).",
      ],
      ["rx / ry", "Radien der ungedrehten Ellipse."],
      ["rotation", "Drehung der Ellipse in Grad."],
      ["large-arc-flag", "0: kleiner Bogen, 1: grosser Bogen."],
      [
        "sweep-flag",
        "0: negative, 1: positive Winkelrichtung. Im üblichen SVG-System entspricht positiv dem Uhrzeigersinn.",
      ],
    ],
    labels: [
      ["Start (150,20)", 150, 20],
      ["Bogenziel (150,110)", 150, 110],
    ],
    task: "Ersetzen Sie den Pfad durch M 40 40 h 80 v 50 H 40 Z. Welche Form entsteht?",
    advanced: true,
  },
  {
    title: "Gruppieren (g)",
    desc: "Fassen Sie zusammengehörende Formen zu einer Gruppe zusammen, etwa die Teile eines Schneemanns.",
    code: '<g fill="white" stroke="steelblue" stroke-width="2">\n  <circle cx="120" cy="90" r="28" />\n  <circle cx="120" cy="45" r="20" />\n</g>',
    attrs: [
      ["g", "Unsichtbarer Behälter für mehrere Elemente."],
      [
        "fill / stroke",
        "Werden an enthaltene Elemente vererbt, sofern diese keine eigene Angabe haben.",
      ],
      ["transform", "Verändert die ganze Gruppe gemeinsam."],
    ],
    labels: [
      ["Kopf (120,45)", 120, 45],
      ["Körper (120,90)", 120, 90],
    ],
    task: 'Geben Sie der Gruppe transform="translate(40,0)".',
    advanced: true,
  },
  {
    title: "Definieren und wiederverwenden (defs, id, use)",
    desc: "Definieren Sie einen Stern einmal und verwenden Sie ihn mehrfach. defs allein zeigt nichts an.",
    code: '<defs>\n  <polygon id="stern" points="0,-18 5,-5 18,-5 8,4 11,18 0,10 -11,18 -8,4 -18,-5 -5,-5" fill="gold" />\n</defs>\n<use href="#stern" x="70" y="65" />\n<use href="#stern" x="170" y="65" />',
    attrs: [
      ["defs", "Speichert wiederverwendbare Elemente."],
      ["id", "Eindeutiger Name im Dokument."],
      [
        "href",
        'hypertext reference – Verweist mit # auf ein Element mit der entsprechenden ID, z. B. href="#stern".',
      ],
      ["x / y", "Verschiebung der verwendeten Kopie."],
    ],
    labels: [
      ["Stern bei (70,65)", 70, 65],
      ["Kopie (170,65)", 170, 65],
    ],
    task: 'Ergänzen Sie eine dritte Kopie mit transform="scale(0.5)". Beachten Sie, dass auch die Position skaliert wird.',
    advanced: true,
  },
  {
    title: "Verschieben (translate)",
    desc: "translate(dx,dy) verschiebt eine Form um dx nach rechts und dy nach unten. Negative Werte verschieben in die Gegenrichtung.",
    code: '<rect x="40" y="45" width="50" height="50" fill="firebrick" />\n<rect x="40" y="45" width="50" height="50" fill="gold" transform="translate(110,0)" />',
    attrs: [
      [
        "translate(dx,dy)",
        "translate – Verschiebung; bei nur einem Wert ist dy gleich 0.",
      ],
      [
        "Reihenfolge",
        "Kombinierte Transformationen sind nicht vertauschbar. translate(50,0) scale(2) ergibt andere Positionen als scale(2) translate(50,0).",
      ],
    ],
    labels: [
      ["Original (40,45)", 40, 45],
      ["Neu (150,45)", 150, 45],
    ],
    task: "Ändern Sie dy auf 25. Wo liegt die obere linke Ecke?",
    advanced: true,
  },
  {
    title: "Drehen (rotate)",
    desc: "rotate(winkel,cx,cy) dreht um ein Zentrum. Positive Winkel wirken im SVG-Koordinatensystem im Uhrzeigersinn. Ohne Zentrum wird um (0,0) gedreht.",
    code: '<g stroke="steelblue" stroke-width="4">\n  <line x1="85" y1="65" x2="155" y2="65" />\n  <line x1="120" y1="30" x2="120" y2="100" />\n</g>\n<g stroke="gold" stroke-width="3" transform="rotate(30,120,65)">\n  <line x1="85" y1="65" x2="155" y2="65" />\n  <line x1="120" y1="30" x2="120" y2="100" />\n</g>',
    attrs: [
      [
        "rotate(a,cx,cy)",
        "rotate – Winkel in Grad und optionales Drehzentrum.",
      ],
      [
        "Zentrum",
        "Bestimmt die Lage nach dem Drehen; Reihenfolge mit anderen Transformationen beachten.",
      ],
    ],
    labels: [
      ["Zentrum (120,65)", 120, 65],
      ["Drehwinkel 30°", 175, 95],
    ],
    task: "Ändern Sie den Winkel auf 60 Grad und danach das Zentrum auf (0,0).",
    advanced: true,
  },
  {
    title: "Skalieren (scale)",
    desc: "scale verändert die Grösse relativ zum Ursprung des jeweiligen Koordinatensystems. Dabei können sich Position und normalerweise Konturbreite verändern. Beispielsweise wird der Punkt (60,20) mit scale(0.6) zu (36,12): Auch der Abstand zum Ursprung wird kleiner. Im Beispiel folgt danach translate(120,30), sodass die Spitze bei (156,42) liegt. Die rechts stehende Transformation wirkt zuerst auf die Koordinaten.",
    code: '<polygon points="60,20 30,100 90,100" fill="forestgreen" />\n<polygon points="60,20 30,100 90,100" fill="gold" transform="translate(120,30) scale(0.6)" />',
    attrs: [
      [
        "scale(s)",
        "scale – Gleicher Faktor für beide Achsen: 0.5 halbiert, 2 verdoppelt.",
      ],
      ["scale(sx,sy)", "Unterschiedliche Faktoren verzerren die Form."],
      [
        "Ursprung / Reihenfolge",
        "Im Beispiel wird zuerst skaliert und dann verschoben (rechte Transformation wirkt zuerst).",
      ],
    ],
    labels: [
      ["Original: Breite 60", 60, 100],
      ["Kopie: Breite 36", 156, 90],
    ],
    task: "Ändern Sie 0.6 auf 1.2. Vertauschen Sie danach translate und scale.",
    advanced: true,
  },
];
function referenceSyntax(source) {
  let out = "",
    last = 0;
  for (const m of source.matchAll(
    /<!--[\s\S]*?-->|<\/?[\w:-]+|\b[\w:-]+(?=\s*=)|"[^"]*"|'[^']*'/g,
  )) {
    out += esc(source.slice(last, m.index));
    const token = m[0],
      cls = token.startsWith("<!--")
        ? "comment"
        : token.startsWith("<")
          ? "tag"
          : /^['"]/.test(token)
            ? "str"
            : "attr";
    out += `<span class="${cls}">${esc(token)}</span>`;
    last = m.index + token.length;
  }
  return out + esc(source.slice(last));
}

let insertionSerial = 0;
function insertReference(fragment) {
  const t = $("code");
  try {
    parse();
    const doc = new DOMParser().parseFromString(
      `<svg xmlns="${NS}">${fragment}</svg>`,
      "image/svg+xml",
    );
    const used = new Set(
      [...t.value.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]),
    );
    const map = new Map();
    for (const node of doc.querySelectorAll("[id]")) {
      const old = node.id;
      let id;
      do {
        id = old + "-" + ++insertionSerial;
      } while (used.has(id));
      used.add(id);
      map.set(old, id);
      node.id = id;
    }
    for (const node of doc.querySelectorAll("*"))
      for (const attr of [...node.attributes]) {
        let value = attr.value;
        for (const [old, id] of map) {
          if (value === "#" + old) value = "#" + id;
          value = value.replaceAll("url(#" + old + ")", "url(#" + id + ")");
        }
        node.setAttribute(attr.name, value);
      }
    const wrapper = new XMLSerializer().serializeToString(doc.documentElement);
    const code = wrapper
      .slice(wrapper.indexOf(">") + 1, wrapper.lastIndexOf("</svg>"))
      .trim();
    const i = t.value.lastIndexOf("</svg>");
    if (i < 0) throw Error("Schliessendes SVG-Tag fehlt.");
    t.setRangeText(
      code
        .split("\n")
        .map((line) => "  " + line)
        .join("\n") + "\n",
      i,
      i,
      "end",
    );
    t.focus();
    update();
  } catch (error) {
    $("error").textContent = error.message;
  }
}
function referenceDiagram(content, height = 300) {
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="${NS}" viewBox="0 0 260 ${height}"><rect width="260" height="${height}" fill="#f4f6fa"/>${content}</svg>`,
    )
  );
}
function textComparison() {
  let content = "";
  for (const [index, middle] of [false, true].entries()) {
    const top = 15 + index * 145;
    content += `<g transform="translate(10,${top})"><text x="0" y="12" font-size="12" fill="#26344a">${middle ? "Mit middle: annähernd zentriert" : "Ohne middle: y ist die Grundlinie"}</text><path d="M0 65H240M120 25V100" stroke="#a33350" stroke-dasharray="3 3"/><text x="120" y="65" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle" ${middle ? 'dominant-baseline="middle"' : ""} fill="firebrick">Frohe Festtage!</text><circle cx="120" cy="65" r="3" fill="#26344a"/><text x="0" y="120" font-size="12" fill="#26344a">Anker (120,65); Hilfslinie bei y = 65</text></g>`;
  }
  return content;
}
function extraCode(parent, code) {
  const pre = document.createElement("pre");
  pre.className = "reference-code";
  pre.innerHTML = referenceSyntax(code);
  parent.append(pre);
}
function extraFigure(parent, content, alt, height) {
  const image = document.createElement("img");
  image.className = "reference-figure";
  image.alt = alt;
  image.src = referenceDiagram(content, height);
  parent.append(image);
}
function appendReferenceExtras(item, parent) {
  if (item.title.startsWith("Pfade")) {
    const note = document.createElement("p");
    note.textContent =
      "Kontrollpunkte beeinflussen Form und Richtung der Kurve. Die Kurve verläuft im Allgemeinen nicht durch die Kontrollpunkte.";
    parent.append(note);
    for (const cubic of [false, true]) {
      const path = cubic
        ? "M 20 80 C 40 0 120 0 140 80"
        : "M 20 80 Q 80 0 140 80";
      const points = cubic
        ? [
            [20, 80, "Start"],
            [40, 0, "K1"],
            [120, 0, "K2"],
            [140, 80, "Ende"],
          ]
        : [
            [20, 80, "Start"],
            [80, 0, "Kontrolle"],
            [140, 80, "Ende"],
          ];
      let diagram = `<g transform="translate(35,30)"><polyline points="${points.map((p) => p[0] + "," + p[1]).join(" ")}" fill="none" stroke="#8993a3"/><path d="${path}" fill="none" stroke="steelblue" stroke-width="2"/>`;
      for (const [x, y, label] of points)
        diagram += `<circle cx="${x}" cy="${y}" r="3" fill="#a33350"/><text x="${x}" y="${y - 9}" text-anchor="middle" font-size="11">${label}</text>`;
      diagram += "</g>";
      extraFigure(
        parent,
        diagram,
        cubic
          ? "Kubische Bézierkurve mit zwei Kontrollpunkten"
          : "Quadratische Bézierkurve mit einem Kontrollpunkt",
        145,
      );
      extraCode(parent, `<path d="${path}" fill="none" stroke="steelblue" />`);
    }
  }
  if (item.title.startsWith("Text")) {
    let diagram = "";
    for (const [i, family] of [
      "serif",
      "sans-serif",
      "monospace",
      "cursive",
    ].entries())
      diagram += `<text x="8" y="${25 + i * 45}" font-size="12" fill="#26344a">${family}</text><text x="8" y="${45 + i * 45}" font-family="${family}" font-size="18" fill="firebrick">Frohe Festtage!</text>`;
    extraFigure(
      parent,
      diagram,
      "Derselbe Gruss in vier generischen Schriftfamilien",
      190,
    );
  }
  if (item.title.startsWith("Rechteck")) {
    let diagram = "";
    const code = [];
    for (let i = 0; i < 3; i++) {
      const attributes =
        i === 0 ? "" : i === 1 ? ' rx="12"' : ' rx="20" ry="8"';
      diagram += `<rect x="20" y="${20 + i * 85}" width="180" height="45"${attributes} fill="firebrick"/><text x="20" y="${82 + i * 85}" font-size="12">${i === 0 ? "Ohne Rundung" : i === 1 ? "rx = 12 (ry übernimmt rx)" : "rx = 20, ry = 8"}</text>`;
      code.push(
        `<rect x="20" y="${20 + i * 85}" width="180" height="45"${attributes} fill="firebrick" />`,
      );
    }
    extraFigure(
      parent,
      diagram,
      "Eckrundungen ohne rx, mit rx sowie mit rx und ry",
      265,
    );
    extraCode(parent, code.join("\n"));
  }
  if (item.title === "Farben und Konturen") {
    let diagram =
      '<defs><pattern id="checker" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="white"/><path d="M0 0h6v6H0zM6 6h6v6H6z" fill="#b9c5d4"/></pattern></defs>';
    for (let i = 0; i < 3; i++)
      diagram += `<rect x="${10 + i * 85}" y="10" width="70" height="65" fill="url(#checker)"/><rect x="${10 + i * 85}" y="10" width="70" height="65" fill="firebrick" opacity="${i / 2}"/><text x="${10 + i * 85}" y="95" font-size="12">opacity=${i / 2}</text>`;
    extraFigure(
      parent,
      diagram,
      "Dieselbe Farbe mit Deckkraft 0, 0.5 und 1 vor einem Schachbrett",
      110,
    );
  }

  if (item.title === "Einführung in SVG") {
    let diagram = "";
    for (let i = 0; i < 2; i++) {
      const shapes = [
        '<rect x="25" y="30" width="70" height="60" fill="steelblue"/>',
        '<circle cx="85" cy="75" r="30" fill="gold"/>',
      ];
      diagram += `<g transform="translate(${i * 130},0)">${(i ? shapes.reverse() : shapes).join("")}<text x="5" y="130" font-size="11" fill="#26344a">${i ? "Kreis, dann Rechteck" : "Rechteck, dann Kreis"}</text></g>`;
    }
    extraFigure(
      parent,
      diagram,
      "Links liegt der später gezeichnete Kreis vorn; rechts das später gezeichnete Rechteck.",
      150,
    );
    extraCode(
      parent,
      '<!-- Links -->\n<rect x="25" y="30" width="70" height="60" fill="steelblue" />\n<circle cx="85" cy="75" r="30" fill="gold" />\n<!-- Rechts: dieselben Elemente, umgekehrte Reihenfolge -->\n<circle cx="85" cy="75" r="30" fill="gold" />\n<rect x="25" y="30" width="70" height="60" fill="steelblue" />',
    );
  }
  if (item.title === "Tags und SVG-Grundgerüst") {
    extraCode(
      parent,
      '<svg xmlns="http://www.w3.org/2000/svg"\n     width="600" height="400"\n     viewBox="0 0 600 400">\n  <!-- Hier entstehen Ihre SVG-Elemente. -->\n  <circle cx="100" cy="100" r="30" />\n</svg>',
    );
    const key = document.createElement("p");
    key.innerHTML =
      '<span class="tag">circle: Tagname</span> · <span class="attr">fill: Attributname</span> · <span class="str">"red": Attributwert</span>';
    parent.append(key);
  }
  if (item.title.startsWith("Text")) {
    extraCode(
      parent,
      '<!-- Beide Beispiele verwenden dieselben Koordinaten. -->\n<text x="120" y="65" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="firebrick">Frohe Festtage!</text>\n<text x="120" y="65" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle" dominant-baseline="middle" fill="firebrick">Frohe Festtage!</text>',
    );
    const note = document.createElement("p");
    note.textContent =
      "Die beiden Beispiele werden oben getrennt gezeigt. middle richtet Text näherungsweise vertikal aus, nicht zwingend exakt geometrisch. text-anchor legt horizontal start (Anfang), middle (Mitte) oder end (Ende) am Anker fest.";
    parent.append(note);
  }
  if (item.title.startsWith("Pfade")) {
    let diagram = "",
      code = "";
    for (let i = 0; i < 4; i++) {
      const large = Math.floor(i / 2),
        sweep = i % 2,
        x = (i % 2) * 130,
        y = Math.floor(i / 2) * 150;
      const path = `M 35 65 A 40 30 0 ${large} ${sweep} 95 65`;
      diagram += `<g transform="translate(${x},${y})"><path d="${path}" stroke="steelblue" stroke-width="2" fill="none"/><circle cx="35" cy="65" r="3" fill="#a33350"/><circle cx="95" cy="65" r="3" fill="#26344a"/><text x="10" y="115" font-size="12">Schalter ${large} ${sweep}</text><text x="8" y="135" font-size="10">Start (35,65) → (95,65)</text></g>`;
      code += `<path d="${path}" fill="none" stroke="steelblue" />\n`;
    }
    extraFigure(
      parent,
      diagram,
      "Vier Bögen mit gleichen Radien und Endpunkten; Schalter 0 0, 0 1, 1 0 und 1 1.",
      300,
    );
    extraCode(parent, code);
  }
}

for (const advanced of [false, true]) {
  const heading = document.createElement("h3");
  heading.textContent = advanced ? "Für Fortgeschrittene" : "Grundlagen";
  $("help").append(heading);
  for (const item of referenceItems.filter((i) => i.advanced === advanced)) {
    const d = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = item.title;
    const p = document.createElement("p");
    p.textContent = item.desc;
    const figure = document.createElement("img");
    figure.className = "reference-figure";
    figure.alt = item.title + ": " + item.labels.map((l) => l[0]).join("; ");
    let guides = "";
    const circleDiagram =
      item.title.startsWith("Kreis") || item.title === "Einführung in SVG";
    if (circleDiagram) {
      const radius = item.title.startsWith("Kreis") ? 35 : 30;
      guides += `<circle cx="120" cy="65" r="3" fill="#a33350"/><path d="M120 65H${120 + radius}M120 61V69M${120 + radius} 61V69" stroke="#a33350" stroke-width="1.5" fill="none"/><text x="120" y="115" text-anchor="middle" fill="#26344a" font-family="sans-serif" font-size="12">Mittelpunkt (cx, cy)</text><text x="120" y="133" text-anchor="middle" fill="#26344a" font-family="sans-serif" font-size="12">cx = 120, cy = 65</text><text x="135" y="53" fill="#26344a" font-family="sans-serif" font-size="12">r</text><text x="8" y="164" fill="#26344a" font-family="sans-serif" font-size="12">Radius: r = ${radius} (vom Mittelpunkt zum Rand)</text>`;
    }

    if (item.title.startsWith("Ellipse"))
      guides += '<path d="M120 40V65H190" stroke="#a33350" fill="none"/>';
    const rectangleDiagram = item.title.startsWith("Rechteck");
    if (rectangleDiagram)
      guides +=
        '<path d="M60 24H180M60 20V28M180 20V28M196 35V105M192 35H200M192 105H200" stroke="#a33350" stroke-width="1.2" fill="none"/><text x="120" y="14" text-anchor="middle" fill="#26344a" font-family="sans-serif" font-size="12">width = 120</text><text x="213" y="70" text-anchor="middle" transform="rotate(90,213,70)" fill="#26344a" font-family="sans-serif" font-size="12">height = 70</text><circle cx="60" cy="35" r="3" fill="#26344a"/><text x="50" y="49" text-anchor="end" fill="#26344a" font-family="sans-serif" font-size="12">(x, y)</text><text x="8" y="155" fill="#26344a" font-family="sans-serif" font-size="12">Obere linke Ecke: x = 60, y = 35</text>';

    if (item.title.startsWith("Drehen"))
      guides +=
        '<path d="M145 65 A25 25 0 0 1 141.65 77.5" stroke="#a33350" stroke-width="2" fill="none"/><text x="152" y="80" font-size="12" fill="#26344a">30°</text>';
    const coordinateDiagram = item.title.startsWith("Koordinaten");
    if (coordinateDiagram)
      guides +=
        '<path d="M0 125V0H225" stroke="#65758b" fill="none"/><path d="M120 0V65H0" stroke="#a33350" stroke-dasharray="3 3" fill="none"/><text x="180" y="18" font-size="12">x nach rechts</text><text x="8" y="122" font-size="12">y nach unten</text>';
    if (coordinateDiagram)
      guides +=
        '<path d="M225 0l-7 -4v8zM0 125l-4 -7h8z" fill="#65758b"/><circle cx="0" cy="0" r="3" fill="#a33350"/><text x="8" y="18" font-family="sans-serif" font-size="12" fill="#26344a">(0,0)</text><circle cx="120" cy="65" r="3" fill="#a33350"/><text x="129" y="69" font-family="sans-serif" font-size="12" fill="#26344a">(120,65)</text>';
    if (!circleDiagram && !rectangleDiagram && !coordinateDiagram)
      item.labels
        .filter((l) => !l[0].startsWith("Drehwinkel"))
        .forEach(([label, x, y], i) => {
          const labelY = 155 + i * 23;
          guides += `<circle cx="${x}" cy="${y}" r="3" fill="#a33350"/><text x="${x + 5}" y="${y - 6}" fill="#a33350" font-family="sans-serif" font-size="11" font-weight="bold">${i + 1}</text><text x="8" y="${labelY}" fill="#26344a" font-family="sans-serif" font-size="12">${i + 1}. ${esc(label)}</text>`;
        });
    figure.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        `<svg xmlns="${NS}" viewBox="-12 -12 264 ${coordinateDiagram ? 160 : 175 + item.labels.length * 23}"><rect x="-12" y="-12" width="264" height="400" fill="#f4f6fa"/>${item.code}${guides}</svg>`,
      );
    if (item.title.startsWith("Text"))
      figure.src = referenceDiagram(textComparison());
    const table = document.createElement("table");
    const caption = document.createElement("caption");
    caption.textContent = "Wichtige Attribute und Begriffe";
    table.append(caption);
    for (const [name, description] of item.attrs) {
      const tr = document.createElement("tr"),
        th = document.createElement("th"),
        td = document.createElement("td");
      th.scope = "row";
      th.textContent = name;
      td.textContent = description;
      tr.append(th, td);
      table.append(tr);
    }
    const pre = document.createElement("pre");
    pre.className = "reference-code";
    const full = `<svg xmlns="${NS}" viewBox="0 0 240 130">\n${item.code
      .split("\n")
      .map((l) => "  " + l)
      .join("\n")}\n</svg>`;
    pre.innerHTML = referenceSyntax(full);
    const button = document.createElement("button");
    button.textContent = "Code einfügen";
    button.onclick = () => insertReference(item.code);
    const task = document.createElement("p");
    task.className = "experiment";
    task.textContent = "Ausprobieren: " + item.task;
    const legend = document.createElement("p");
    legend.className = "figure-key";
    legend.textContent = item.title.startsWith("Text")
      ? "Beide Darstellungen haben den Anker (120,65). Rot gestrichelt: die Linie y = 65 und die horizontale Mitte x = 120."
      : rectangleDiagram
        ? "Der Punkt markiert die obere linke Ecke. Die roten Masslinien zeigen Breite (width) und Höhe (height)."
        : circleDiagram
          ? "Die rote Strecke zeigt den Radius r. cx und cy bestimmen den Mittelpunkt."
          : item.title.startsWith("Koordinaten")
            ? "Grau: Achsen. Rot gestrichelt: vom Punkt zu den Achsen ablesen – x = 120, y = 65."
            : "Rote Nummern ordnen die markierten Stellen den Beschriftungen unter der Grafik zu. Rote Masslinien zeigen Längen oder Winkel.";
    d.append(summary, p, figure, legend, table, pre, button, task);
    if (/Vieleck|Linienzug/.test(item.title)) {
      const comparison = document.createElement("img");
      comparison.className = "reference-figure";
      comparison.alt =
        "Dieselben Punkte: links polygon mit geschlossener Kontur, rechts polyline ohne Verbindung vom letzten zum ersten Punkt.";
      comparison.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          `<svg xmlns="${NS}" viewBox="0 0 260 145"><rect width="260" height="145" fill="#f4f6fa"/><g transform="translate(0,5) scale(0.5)"><polygon points="120,20 60,105 180,105" fill="forestgreen" stroke="gold" stroke-width="4"/></g><g transform="translate(130,5) scale(0.5)"><polyline points="120,20 60,105 180,105" fill="forestgreen" stroke="gold" stroke-width="4"/></g><g font-family="sans-serif" font-size="12" fill="#26344a"><text x="10" y="85">polygon: geschlossen</text><text x="140" y="85">polyline: offen</text><text x="10" y="110">Beide: 120,20 60,105 180,105</text><text x="10" y="132">Rechts fehlt die Kontur zurück zur Spitze.</text></g></svg>`,
        );
      d.insertBefore(comparison, table);
    }
    appendReferenceExtras(item, d);
    $("help").append(d);
  }
}

update();

// Rein dekorativ: Der Schnee bleibt ausserhalb von Vorschau und Export.
const snow = document.createElement("div");
snow.className = "snowfall";
snow.setAttribute("aria-hidden", "true");
for (let i = 0; i < 32; i++) {
  const flake = document.createElement("span");
  flake.style.cssText = `--x:${(i * 37.17) % 100}%;--size:${2 + (i % 4)}px;--duration:${12 + (i % 13)}s;--delay:-${i * 1.73}s`;
  snow.append(flake);
}
document.body.append(snow);
