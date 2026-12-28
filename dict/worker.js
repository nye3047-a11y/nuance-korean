/* Loads the Korean dictionary (see README.txt) away from the page and answers "is this word known?". */
import init from "./hunspell.js";
async function gz(name) {
  const r = await fetch(new URL(name, import.meta.url));
  if (!r.ok) throw new Error(name + " " + r.status);
  return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
const ready = (async () => {
  const [wasm, aff, dic] = await Promise.all([gz("hunspell.wasm.gz"), gz("ko.aff.gz"), gz("ko.dic.gz")]);
  const m = await init({ wasmBinary: wasm });
  m.FS.writeFile("ko.aff", aff); m.FS.writeFile("ko.dic", dic);
  const enc = new TextEncoder();
  const str = (s) => { const b = enc.encode(s), p = m._malloc(b.length + 1); m.HEAPU8.set(b, p); m.HEAPU8[p + b.length] = 0; return p; };
  const a = str("ko.aff"), d = str("ko.dic"), h = m._Hunspell_create(a, d);
  m._free(a); m._free(d); m.FS.unlink("ko.aff"); m.FS.unlink("ko.dic");
  if (!h) throw new Error("dictionary not loaded");
  return (w) => { const p = str(w), r = m._Hunspell_spell(h, p); m._free(p); return !!r; };
})();
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: String(e) }));
onmessage = async (e) => {
  try { const known = await ready; postMessage({ id: e.data.id, known: e.data.words.map(known) }); }
  catch (err) { postMessage({ id: e.data.id, failed: String(err) }); }
};
