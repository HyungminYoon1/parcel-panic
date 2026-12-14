import test from "node:test";
import assert from "node:assert/strict";
import {starterLayout,editLayout} from "../dist/src/model.js";
import * as storage from "../dist/src/storage.js";

test("different contracts merge, same-contract changes and deletion require a fresh choice", () => {
  const data = new Map();
  const device = {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const a = storage.openDesigns(device), b = storage.openDesigns(device);
  const one = editLayout(1,starterLayout(1),{x:2,y:1,type:"belt",dir:0});
  assert.equal(a.save(1,one,true).ok,true);
  const two = b.save(2,starterLayout(2),false);
  assert.deepEqual(two.save.entries[1].layout,one);
  assert.equal(two.save.entries[1].assisted,true);
  const c = storage.openDesigns(device);
  assert.ok(a.save(1,starterLayout(1),true).ok);
  assert.equal(c.save(1,one,false).conflict,true);
  assert.equal(storage.loadSave(device).entries[1].assisted,true);
  device.removeItem(storage.SAVE_KEY);
  assert.equal(b.save(2,starterLayout(2),false).conflict,true);
  assert.equal(device.getItem(storage.SAVE_KEY),null);
  device.setItem(storage.SAVE_KEY,"bad");
  assert.equal(a.save(1,one,false).ok,false);
  assert.equal(device.getItem(storage.SAVE_KEY),"bad");
});
