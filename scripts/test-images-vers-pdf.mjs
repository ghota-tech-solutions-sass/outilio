import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

// The Pages workflow uses Node 20; avoid relying on native TS stripping.
const { outputText } = ts.transpileModule(readFileSync(new URL("../src/app/outils/images-vers-pdf/model.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
});
const { getImageSize, a4Placement } = await import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));

function png(w,h){ const b=Buffer.alloc(24); Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.writeUInt32BE(13,8);b.write("IHDR",12);b.writeUInt32BE(w,16);b.writeUInt32BE(h,20);return b;}
test("dimensions PNG et JPEG lues avant décodage",()=>{
  assert.deepEqual(getImageSize(png(200,100)),{width:200,height:100});
  assert.deepEqual(getImageSize(Uint8Array.from([255,216,255,224,0,4,0,0,255,192,0,11,8,0,44,0,88,1,1,1,0])),{width:88,height:44});
});
test("taille nulle, dimensions excessives, fichiers tronqués ou de mauvais type refusés",()=>{
  for(const s of [png(0,20),png(20000,20000),png(32768,1),Uint8Array.of(255,216,255),Uint8Array.of(12,13,14)]) assert.throws(()=>getImageSize(s));
});
test("A4 paysage/portrait avec proportions et marges préservées",()=>{
  for(const [w,h] of [[100,200],[600,300],[100,100],[1200,7]]){
    const p=a4Placement(w,h);
    assert.equal(p.w>p.h,w>h); assert.ok(Math.abs((p.width/p.height)-(w/h))<1e-8);
    assert.ok(p.x>=10*72/25.4-1e-8 && p.y>=10*72/25.4-1e-8);assert.ok(Math.abs(p.x*2+p.width-p.w)<1e-8);
  }
});
