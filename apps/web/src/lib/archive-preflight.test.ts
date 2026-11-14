import {describe,it,expect} from "vitest";
import {inspectArchive} from "./archive-preflight";
const nested="UEsDBBQAAAAAAEOvbV2QgQSxEwAAABMAAAAPAAAAZm9sZGVyL3J1bi5odG1sPHRpdGxlPlBsYXk8L3RpdGxlPlBLAwQUAAAAAABDr21d/BkAmRMAAAATAAAACQAAAGhlbHAuaHRtbDx0aXRsZT5IZWxwPC90aXRsZT5QSwECFAAUAAAAAABDr21dkIEEsRMAAAATAAAADwAAAAAAAAAAAAAAgAEAAAAAZm9sZGVyL3J1bi5odG1sUEsBAhQAFAAAAAAAQ69tXfwZAJkTAAAAEwAAAAkAAAAAAAAAAAAAAIABQAAAAGhlbHAuaHRtbFBLBQYAAAAAAgACAHQAAAB6AAAAAAA=";
const single="UEsDBBQAAAAAAEOvbV0ez5XnNwAAADcAAAAMAAAAbXkgZ2FtZS5odG1sPHNjcmlwdCBzcmM9Imh0dHBzOi8vZXhhbXBsZS5pbnZhbGlkL2dhbWUuanMiPjwvc2NyaXB0PlBLAQIUABQAAAAAAEOvbV0ez5XnNwAAADcAAAAMAAAAAAAAAAAAAACAAQAAAABteSBnYW1lLmh0bWxQSwUGAAAAAAEAAQA6AAAAYQAAAAAA";
const index="UEsDBBQAAAAAAEOvbV3ywSLEFAAAABQAAAAKAAAAaW5kZXguaHRtbDx0aXRsZT5JbmRleDwvdGl0bGU+UEsDBBQAAAAAAEOvbV3rA9wdFAAAABQAAAAKAAAAb3RoZXIuaHRtbDx0aXRsZT5PdGhlcjwvdGl0bGU+UEsBAhQAFAAAAAAAQ69tXfLBIsQUAAAAFAAAAAoAAAAAAAAAAAAAAIABAAAAAGluZGV4Lmh0bWxQSwECFAAUAAAAAABDr21d6wPcHRQAAAAUAAAACgAAAAAAAAAAAAAAgAE8AAAAb3RoZXIuaHRtbFBLBQYAAAAAAgACAHAAAAB4AAAAAAA=";
const unsafe="UEsDBBQAAAAAAEOvbV1xTDahGgAAABoAAAALAAAALi4vcnVuLmh0bWw8dGl0bGU+VW5zYWZlIHBhdGg8L3RpdGxlPlBLAQIUABQAAAAAAEOvbV1xTDahGgAAABoAAAALAAAAAAAAAAAAAACAAQAAAAAuLi9ydW4uaHRtbFBLBQYAAAAAAQABADkAAABDAAAAAAA=";
const native="UEsDBBQAAAAAAEOvbV0saCjnDAAAAAwAAAAIAAAAR2FtZS5leGVuYXRpdmUgYnl0ZXNQSwMEFAAAAAAAQ69tXa7rZu8JAAAACQAAABoAAABHYW1lX0RhdGEvcmVzb3VyY2VzLmFzc2V0c3Jlc291cmNlc1BLAQIUABQAAAAAAEOvbV0saCjnDAAAAAwAAAAIAAAAAAAAAAAAAACAAQAAAABHYW1lLmV4ZVBLAQIUABQAAAAAAEOvbV2u62bvCQAAAAkAAAAaAAAAAAAAAAAAAACAATIAAABHYW1lX0RhdGEvcmVzb3VyY2VzLmFzc2V0c1BLBQYAAAAAAgACAH4AAABzAAAAAAA=";
const zip=(value:string)=>new File([Uint8Array.from(atob(value),c=>c.charCodeAt(0))],"build.zip");
describe("archive preflight",()=>{
  it("leaves multiple HTML entries for the creator to choose",async()=>{
    const result=await inspectArchive(zip(nested),true);
    expect(result.htmlFiles).toEqual(["folder/run.html","help.html"]);expect(result.defaultEntry).toBeNull();
    expect(result.sha256).toMatch(/^[a-f0-9]{64}$/);
  });
  it("accepts a custom entry and warns about external dependencies",async()=>{
    const result=await inspectArchive(zip(single),true);
    expect(result.defaultEntry).toBe("my game.html");expect(result.externalReferences).toBe(true);
  });
  it("prefers an existing root index",async()=>expect((await inspectArchive(zip(index),true)).defaultEntry).toBe("index.html"));
  it("rejects traversal before upload",async()=>expect(inspectArchive(zip(unsafe),true)).rejects.toThrow("HTML5_UNSAFE_PATH"));
  it("rejects corrupted file data even with an intact central directory",async()=>{
    const data=new Uint8Array(await zip(single).arrayBuffer());data[42]^=1;
    await expect(inspectArchive(new File([data],"build.zip"),true)).rejects.toThrow("HTML5_CORRUPT_ARCHIVE");
  });
  it("keeps native executables outside the HTML5 allowlist rules",async()=>{
    const result=await inspectArchive(zip(native),false);expect(result.entries).toBe(2);expect(result.expandedBytes).toBeGreaterThan(0);
    await expect(inspectArchive(zip(native),true)).rejects.toThrow("HTML5_UNSAFE_EXTENSION");
  });
});
