import test from "node:test";
import assert from "node:assert/strict";
import { loadSolarImportGoogleFallback, SOLARIMPORT_GOOGLE_FEED_URL } from "../scripts/lib/sync-solarimport-google.mjs";

const now = Date.parse("2026-12-09T07:44:00Z");
function response(status, retryAfter=null, url=SOLARIMPORT_GOOGLE_FEED_URL) {
  return {ok:status===200,status,url,headers:{get(key){return key==="retry-after"?retryAfter:key==="content-type"?"application/xml":null;}},text:async()=>"<rss/>"};
}
function harness(responses) {
  const calls=[], delays=[];
  return {calls,delays,options:{now,fetchImpl:async(url,options)=>{
    calls.push({url,options});
    const result=responses[calls.length-1];
    if(result instanceof Error)throw result;
    assert.ok(result,"unexpected extra fetch");
    return result;
  },sleep:async ms=>delays.push(ms),parseImpl:()=>[]}};
}
test("approved Solar-import export retries a transient 503 once and still requires complete evidence",async()=>{
  const h=harness([response(503,"2"),response(200)]);
  await assert.rejects(loadSolarImportGoogleFallback(h.options),/MISSING_REVIEWED_PATHS/);
  assert.deepEqual(h.delays,[2000]);
  assert.equal(h.calls.length,2);
  for(const call of h.calls){
    assert.equal(call.url,SOLARIMPORT_GOOGLE_FEED_URL);
    assert.equal(call.options.redirect,"error");
    assert.equal(call.options.credentials,"omit");
  }
});
test("Solar-import export reports safe status and does not retry access denial, rate limit or long Retry-After",async()=>{
  for(const [status,header] of [[403,null],[429,"1"],[503,"60"],[502,"invalid"]]){
    const h=harness([response(status,header)]);
    await assert.rejects(loadSolarImportGoogleFallback(h.options),new RegExp("UNAVAILABLE:HTTP_"+status));
    assert.equal(h.calls.length,1);assert.deepEqual(h.delays,[]);
  }
});
test("Solar-import retry is bounded, transport and destination errors expose no raw URLs or credentials",async()=>{
  const h=harness([response(502),response(504)]);
  await assert.rejects(loadSolarImportGoogleFallback(h.options),/UNAVAILABLE:HTTP_504/);
  assert.equal(h.calls.length,2);assert.deepEqual(h.delays,[1500]);
  const transport=harness([new Error("https://example.test/?key=secret")]);
  await assert.rejects(loadSolarImportGoogleFallback(transport.options),{message:"SOLARIMPORT_GOOGLE_FEED_UNAVAILABLE:TRANSPORT"});
  assert.equal(transport.calls.length,1);
  const redirect=harness([response(503,null,"https://other.example/")]);
  await assert.rejects(loadSolarImportGoogleFallback(redirect.options),{message:"SOLARIMPORT_GOOGLE_FEED_UNAVAILABLE:DESTINATION"});
  assert.equal(redirect.calls.length,1);
});
