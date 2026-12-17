import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const fields = Object.fromEntries(["balance","amount","demo","check","status"].map(k=>[k,{value:""}]));
let paths = {};
const sandbox = vm.createContext({
  document: { getElementById: id=>fields[id], addEventListener(){} },
  AbortSignal,
  fetch: async (url, opts) => {
    assert.equal(url, "/openapi.json");
    assert.equal(opts.credentials, "omit");
    return {ok:true, json:async()=>({paths})};
  }
});
vm.runInContext(html.split("<script>")[1].split("</script>")[0], sandbox);

test("USDC precision and invalid inputs",()=>{
  for (const [balance,amount,expected] of [
    ["2,50","1.75","PROCEED · Reste 0,750000"],
    ["0","0.000001","FUND_USDC · Il manque 0,000001"],
    ["1","1","PROCEED · Reste 0,000000"],
    ["-1","1","Saisissez"],["1","0.0000001","Saisissez"]
  ]) {
    fields.balance.value=balance;
    fields.amount.value=amount;
    sandbox.simulate();
    assert.ok(fields.demo.textContent.startsWith(expected));
  }
});
test("catalogue matches configured routes and detects missing services", async()=>{
  const config=readFileSync(new URL("../wrangler.jsonc",import.meta.url),"utf8");
  const source=readFileSync(new URL("../src/index.ts",import.meta.url),"utf8");
  for (const {pattern,price} of JSON.parse(config.slice(config.indexOf("{"))).vars.PROTECTED_PATTERNS) {
    assert.ok(source.includes('"'+pattern+'": {'));
    paths[pattern]={get:{responses:{402:{}}, "x-payment-info":{protocols:["x402"],price:{currency:"USD",amount:price.slice(1)}}}};
  }
  await fields.check.onclick();
  assert.match(fields.status.textContent,/3 routes sur 3/);
  delete paths["/wallet"];
  await fields.check.onclick();
  assert.match(fields.status.textContent,/Écart de catalogue sur \/wallet/);
});
