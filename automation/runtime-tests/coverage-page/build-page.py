#!/usr/bin/env python3
"""Build coverage.html from coverage.json (same folder). Usage: build-page.py [out.html]"""
import json, sys, os, html, collections

here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, "coverage.json")))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "coverage.html")
LAYERS = ["jest", "component", "runx", "runtime"]
CODE = {"covered": "c", "touched": "t", "none": "n", "unknown": "u"}


def short(c):
    return c.split(" [")[0]


api = []
for a in d["api"]:
    items = sorted({u["item"] for u in a["usedBy"]})
    row = {
        "t": a["type"], "m": a["member"], "k": a.get("kind", ""),
        "u": items[:12], "un": len(items),
        "l": [CODE[a["layers"][l]["state"]] for l in LAYERS],
        "c": [[short(c) for c in a["layers"][l]["cites"][:2]] for l in LAYERS],
        "n": [a["layers"][l].get("note", "") if l in ("runx", "runtime") or a["layers"][l]["state"] == "unknown" else "" for l in LAYERS],
    }
    api.append(row)

items = []
for i in d["items"]:
    items.append({
        "m": i["name"], "p": i["package"].replace("@mendix/", ""), "f": i.get("file", ""),
        "h": bool(i["package"].endswith("harness-web")),
        "a": len(i.get("apiMembers") or []),
        "s": CODE[i["runtime"]["state"]],
        "c": [short(c) for c in i["runtime"]["cites"][:2]], "n": i["runtime"].get("note", ""),
    })

assum = []
for a in d["assumptions"]:
    assum.append({"l": a["list"][0], "x": a["number"], "m": a["text"], "s": CODE[a["state"]],
                  "c": [short(c) for c in a["cites"][:2]], "n": a.get("note", "")})

used = [a for a in api if a["un"]]
real = sum(1 for a in used if "c" in (a["l"][2], a["l"][3]))
cnt = lambda rows, key: collections.Counter(key(r) for r in rows)
ic = cnt([i for i in items if not i["h"]], lambda r: r["s"])
hc = cnt([i for i in items if i["h"]], lambda r: r["s"])
ac = cnt(assum, lambda r: r["s"])
summary = {
    "apiAll": len(api), "apiUsed": len(used), "real": real, "gap": len(used) - real,
    "items": [ic["c"], ic["t"], ic["n"]], "atoms": [hc["c"], hc["t"], hc["n"]],
    "assum": [ac["c"], ac["t"], ac["n"]],
    "gen": d["generatedAt"][:10], "mx": d["mendixVersion"],
}
data = json.dumps({"api": api, "items": items, "assum": assum, "sum": summary}, separators=(",", ":")).replace("</", "<\\/")

page = r"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><script>try{var t=localStorage.getItem("coverage-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>API coverage</title>
<style>
/* Theme: follows the system, or the toggle (saved in localStorage). */
:root{color-scheme:light;--background:#fff;--foreground:#171717;--card:#fff;--card-foreground:#171717;--muted:#f5f5f5;--muted-foreground:#666;--border:#e5e5e5;--input:#ccc;--secondary:#f3f3f3;--secondary-foreground:#171717;--primary:#171717;--primary-foreground:#fff;--accent:#f0f0f0;--accent-foreground:#171717;--ring:#2563eb;--ok:#15803d;--part:#b45309}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;--background:#0f1115;--foreground:#e6e6e6;--card:#15181d;--card-foreground:#e6e6e6;--muted:#1b1e24;--muted-foreground:#9aa0a6;--border:#2c3038;--input:#3a3f48;--secondary:#20242b;--secondary-foreground:#e6e6e6;--primary:#e6e6e6;--primary-foreground:#111;--accent:#232831;--accent-foreground:#fff;--ring:#60a5fa;--ok:#4ade80;--part:#fbbf24}}
:root[data-theme=dark]{color-scheme:dark;--background:#0f1115;--foreground:#e6e6e6;--card:#15181d;--card-foreground:#e6e6e6;--muted:#1b1e24;--muted-foreground:#9aa0a6;--border:#2c3038;--input:#3a3f48;--secondary:#20242b;--secondary-foreground:#e6e6e6;--primary:#e6e6e6;--primary-foreground:#111;--accent:#232831;--accent-foreground:#fff;--ring:#60a5fa;--ok:#4ade80;--part:#fbbf24}
button.theme{position:absolute;top:14px;right:16px;font:inherit;font-size:12.5px;padding:4px 10px;border:1px solid var(--border);border-radius:var(--radius,8px);background:var(--secondary);color:var(--secondary-foreground);cursor:pointer}
body{position:relative}
*{box-sizing:border-box}
body{margin:0;padding:16px;font:14px/1.45 var(--font-sans,system-ui,sans-serif);background:var(--background,#fff);color:var(--foreground,#171717)}
h1{font-size:18px;margin:0 0 4px}
.sub{color:var(--muted-foreground,#666);margin:0 0 14px;font-size:13px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px;margin-bottom:14px}
.fact{border:1px solid var(--border,#ddd);border-radius:var(--radius,8px);padding:10px 12px;background:var(--card,#fff);color:var(--card-foreground,#171717)}
.fact b{font-size:20px;display:block;font-variant-numeric:tabular-nums}
.fact span{color:var(--muted-foreground,#666);font-size:12.5px}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.tabs{display:flex;gap:4px}
button.tab{font:inherit;padding:6px 12px;border:1px solid var(--border,#ddd);border-radius:var(--radius,8px);background:var(--secondary,#f3f3f3);color:var(--secondary-foreground,#171717);cursor:pointer}
button.tab[aria-selected=true]{background:var(--primary,#171717);color:var(--primary-foreground,#fff);border-color:var(--primary,#171717)}
button.tab:focus-visible,input:focus-visible,tr:focus-visible{outline:2px solid var(--ring,#2563eb);outline-offset:1px}
input[type=search]{font:inherit;padding:6px 10px;border:1px solid var(--input,#ccc);border-radius:var(--radius,8px);background:var(--background,#fff);color:var(--foreground,#171717);min-width:180px;flex:1;max-width:320px}
label.ck{display:flex;gap:6px;align-items:center;font-size:13px}
.count{color:var(--muted-foreground,#666);font-size:13px;margin-left:auto}
.wrap{overflow-x:auto;border:1px solid var(--border,#ddd);border-radius:var(--radius,8px)}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{padding:6px 10px;text-align:left;border-bottom:1px solid var(--border,#e5e5e5);vertical-align:top}
th{background:var(--muted,#f5f5f5);color:var(--muted-foreground,#555);font-weight:600;white-space:nowrap;position:sticky;top:0}
tr.grp td{background:var(--muted,#f5f5f5);font-weight:600}
tr.row{cursor:pointer}
tr.row:hover td{background:var(--accent,#f0f0f0);color:var(--accent-foreground,#171717)}
td.m{font-family:var(--font-mono,ui-monospace,monospace);font-size:12.5px;word-break:break-word}
td.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.s{display:inline-block;padding:1px 7px;border-radius:999px;font-size:12px;white-space:nowrap;border:1px solid}
.s.c{--k:var(--ok);color:var(--k);border-color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);font-weight:600}
.s.t{--k:var(--part);color:var(--k);border-color:var(--k);background:color-mix(in srgb,var(--k) 12%,transparent)}
.s.n{color:var(--muted-foreground,#666);border-color:var(--border,#ccc)}
.s.u{color:var(--muted-foreground,#666);border-color:var(--border,#ccc);border-style:dashed}
tr.det td{background:var(--card,#fafafa);color:var(--card-foreground,#171717);font-size:12.5px}
tr.det dl{margin:0;display:grid;grid-template-columns:max-content 1fr;gap:3px 12px}
tr.det dt{color:var(--muted-foreground,#666)}
tr.det dd{margin:0;word-break:break-word}
code{font-family:var(--font-mono,ui-monospace,monospace);font-size:12px}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin:10px 0 0;color:var(--muted-foreground,#666);font-size:12.5px}
.note{color:var(--muted-foreground,#666);font-size:12.5px;margin:10px 0 0}
</style></head><body>
<button type="button" class="theme" id="theme" aria-label="Color theme">Theme: auto</button>
<h1>Pluggable Widgets API and our model layer: test coverage</h1>
<p class="sub" id="sub"></p>
<div class="facts" id="facts"></div>
<div class="bar">
  <div class="tabs" role="tablist">
    <button class="tab" role="tab" data-v="api" aria-selected="true">API members</button>
    <button class="tab" role="tab" data-v="items">Model items</button>
    <button class="tab" role="tab" data-v="assum">Assumptions</button>
  </div>
  <input type="search" id="q" placeholder="Filter by name" aria-label="Filter by name">
  <label class="ck" id="usedL"><input type="checkbox" id="used" checked> Used by our models</label>
  <label class="ck"><input type="checkbox" id="gap"> Gaps only</label>
  <span class="count" id="count"></span>
</div>
<div class="wrap"><table id="tb"></table></div>
<div class="legend">
  <span><span class="s c">covered</span> a test asserts on it</span>
  <span><span class="s t">touched</span> a test calls it, asserts nothing about it</span>
  <span><span class="s n">none</span> no test</span>
  <span><span class="s u">unknown</span> not determined</span>
</div>
<p class="note">Click a row for the tests behind it. "Covered" means a test asserts it, not that the test passes today: no test was run for this page. Jest and component columns come from a text scan and are rough; Runx and Runtime columns were read by hand.</p>
<script>
const D=__DATA__;
const L={c:"covered",t:"touched",n:"none",u:"unknown"};
const LN=["Jest (mocks)","Component (mocks)","Runx (real runtime)","Runtime specs (real runtime)"];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const chip=s=>`<span class="s ${s}">${L[s]}</span>`;
let view="api",open=new Set();
const S=D.sum;
$("#sub").textContent=`Data gathered ${S.gen} from the code, mendix typings ${S.mx}. Runtime tests run on Mendix 11.15.`;
$("#facts").innerHTML=[
 [S.apiUsed+" of "+S.apiAll,"API members are used by our model layer"],
 [S.real+" of "+S.apiUsed,"of those are asserted on a real runtime (Runx or runtime specs)"],
 [S.gap,"used members have no real-runtime test"],
 [S.items[0]+" / "+S.items[1]+" / "+S.items[2],"model items: covered / touched / none"],
 [S.atoms[0]+" / "+S.atoms[1]+" / "+S.atoms[2],"harness atoms: covered / touched / none"],
 [S.assum[0]+" / "+S.assum[1]+" / "+S.assum[2],"test assumptions: covered / touched / none"]
].map(f=>`<div class="fact"><b>${f[0]}</b><span>${f[1]}</span></div>`).join("");
function cites(c,n){return (c.length?c.map(x=>`<code>${esc(x)}</code>`).join("<br>"):"")+(n?(c.length?"<br>":"")+esc(n):"")||"—"}
function render(){
 const q=$("#q").value.trim().toLowerCase(),used=$("#used").checked,gap=$("#gap").checked;
 $("#usedL").style.display=view==="api"?"":"none";
 let h="",n=0,tot=0;
 if(view==="api"){
  h="<thead><tr><th>Member</th><th>Used by</th>"+LN.map(x=>`<th>${x}</th>`).join("")+"</tr></thead><tbody>";
  let g="";
  D.api.forEach((a,i)=>{tot++;
   if(used&&!a.un)return; if(gap&&(a.l[2]==="c"||a.l[3]==="c"))return;
   if(q&&!(a.t+"."+a.m+" "+a.u.join(" ")).toLowerCase().includes(q))return;
   n++; if(a.t!==g){g=a.t;h+=`<tr class="grp"><td colspan="6">${esc(g)}</td></tr>`}
   const id="a"+i;
   h+=`<tr class="row" tabindex="0" data-id="${id}"><td class="m">${esc(a.m)}</td><td class="num">${a.un||"—"}</td>${a.l.map(s=>`<td>${chip(s)}</td>`).join("")}</tr>`;
   if(open.has(id))h+=`<tr class="det"><td colspan="6"><dl><dt>Used by</dt><dd>${a.un?esc(a.u.join(", "))+(a.un>a.u.length?` and ${a.un-a.u.length} more`:""):"no model item"}</dd>${LN.map((x,j)=>`<dt>${x}</dt><dd>${cites(a.c[j],a.n[j])}</dd>`).join("")}</dl></td></tr>`;
  });
 }else if(view==="items"){
  h="<thead><tr><th>Item</th><th>Package</th><th>API members used</th><th>Runtime specs</th></tr></thead><tbody>";
  D.items.forEach((a,i)=>{tot++;
   if(gap&&a.s==="c")return; if(q&&!(a.m+" "+a.p).toLowerCase().includes(q))return;
   n++; const id="i"+i;
   h+=`<tr class="row" tabindex="0" data-id="${id}"><td class="m">${esc(a.m)}</td><td>${esc(a.p)}</td><td class="num">${a.h?"harness atom":a.a||"—"}</td><td>${chip(a.s)}</td></tr>`;
   if(open.has(id))h+=`<tr class="det"><td colspan="4"><dl><dt>File</dt><dd><code>${esc(a.f)||"—"}</code></dd><dt>Tests</dt><dd>${cites(a.c,a.n)}</dd></dl></td></tr>`;
  });
 }else{
  h="<thead><tr><th>No.</th><th>Assumption (item | API | expected behaviour)</th><th>Runtime specs</th></tr></thead><tbody>";
  let g="";
  D.assum.forEach((a,i)=>{tot++;
   if(gap&&a.s==="c")return; if(q&&!a.m.toLowerCase().includes(q))return;
   n++; if(a.l!==g){g=a.l;h+=`<tr class="grp"><td colspan="3">List ${g}: ${g==="B"?"datasource harness":"value harness"}</td></tr>`}
   const id="s"+i;
   h+=`<tr class="row" tabindex="0" data-id="${id}"><td class="num">${a.l}${a.x}</td><td>${esc(a.m)}</td><td>${chip(a.s)}</td></tr>`;
   if(open.has(id))h+=`<tr class="det"><td colspan="3"><dl><dt>Tests</dt><dd>${cites(a.c,a.n)}</dd></dl></td></tr>`;
  });
 }
 $("#tb").innerHTML=h+"</tbody>"; $("#count").textContent=`${n} of ${tot} shown`;
}
document.querySelectorAll("button.tab").forEach(b=>b.onclick=()=>{view=b.dataset.v;document.querySelectorAll("button.tab").forEach(x=>x.setAttribute("aria-selected",x===b));render()});
["q","used","gap"].forEach(i=>$("#"+i).oninput=render);
function tog(e){const r=e.target.closest("tr.row");if(!r)return;const id=r.dataset.id;open.has(id)?open.delete(id):open.add(id);render();const el=document.querySelector(`tr.row[data-id="${id}"]`);if(e.type==="keydown"&&el)el.focus()}
$("#tb").onclick=tog;
$("#tb").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tog(e)}};
render();
(function(){var b=document.getElementById("theme"),order=["auto","light","dark"];
function cur(){return document.documentElement.dataset.theme||"auto"}
function show(){b.textContent="Theme: "+cur()}
b.addEventListener("click",function(){var n=order[(order.indexOf(cur())+1)%3];
if(n==="auto")delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=n;
try{n==="auto"?localStorage.removeItem("coverage-theme"):localStorage.setItem("coverage-theme",n)}catch(e){}show()});show()})();
</script></body></html>
"""
open(out, "w").write(page.replace("__DATA__", data))
print(out, os.path.getsize(out), "bytes", summary)
