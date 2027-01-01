const { buildPattern, previewMatches, REGEX_PRESETS, getPreset } = require("../regex-generator.js");
function runTests(){
  let count=0;
  function eq(actual,expected){if(JSON.stringify(actual)!==JSON.stringify(expected))throw new Error(JSON.stringify({actual,expected}));count++;}
  eq(buildPattern("a\r\n b\n a\n \n").pattern,"(?i)(a|b)");
  eq(buildPattern("a|b\nx.y?").pattern,"(?i)(a\\|b|x\\.y\\?)");
  eq(buildPattern("a\nb","exact",true).pattern,"(?-i)^(a|b)$");
  eq(buildPattern("a\nb","prefix").pattern,"(?i)^(a|b)");
  eq(buildPattern("a\nb","suffix").pattern,"(?i)(a|b)$");
  eq(buildPattern(" \n").pattern,"");
  eq(buildPattern("\\^$.*+?()[]{}|").body,"(\\\\\\^\\$\\.\\*\\+\\?\\(\\)\\[\\]\\{\\}\\|)");
  eq(previewMatches(buildPattern("a.b","exact"),"A.B\naxb\n a.b").map(r=>r.match),[true,false,false]);
  eq(previewMatches(buildPattern("a","exact",true),"A\na",true).map(r=>r.match),[false,true]);
  eq(previewMatches(buildPattern("foo","prefix"),"foobar\nbarfoo").map(r=>r.match),[true,false]);
  eq(previewMatches(buildPattern("foo","suffix"),"foobar\nbarfoo").map(r=>r.match),[false,true]);
  eq(previewMatches(buildPattern(""),"foo"),[]);
  eq(previewMatches(buildPattern("https://example.com/p?a=1+2","exact"),"https://example.com/p?a=1+2\nhttps://exampleXcom/p?a=1+2").map(r=>r.match),[true,false]);
  eq(buildPattern("x".repeat(4096)).pattern.length,4102);

  // The preset set is finite and only known IDs resolve. These synthetic tests use
  // a JS approximation of the fixed RE2 strings, not a live GSC match.
  eq(REGEX_PRESETS.length,8);
  eq(new Set(REGEX_PRESETS.map(p=>p.id)).size,8);
  eq(getPreset("unknown"),null);
  eq(getPreset("__proto__"),null);
  const cases=[
    ["questions",["How does it work","what?"],["somehow works","howard"]],
    ["comparison",["crm vs. erp","CRM alternatives"],["versuslike","adversus"]],
    ["pricing",["CRM pricing","how much it costs"],["priceless","coastal"]],
    ["single-token",["seo","multi-word","  test  "],["","two words","   "]],
    ["four-plus",["what is organic search","a b c d e"],["a b c","  a b  c  ",""]],
    ["year",["2027 crm","best of 2000"],["1999","2100","12027","20270"]],
    ["parameters",["https://example.test/a?x=1","http://example.test/?x"],["https://example.test/a#fragment?x=1","https://example.test/a?","https://example.test/a"]],
    ["pdf",["https://example.test/report.PDF","https://example.test/x.pdf?a=1"],["https://example.test/x.pdf.html","https://example.test/?file=x.pdf","https://example.test/#x.pdf"]]
  ];
  for (const [id,yes,no] of cases) {
    const preset=getPreset(id);
    eq(Object.isFrozen(preset),true);
    eq(preset.pattern.length<=4096,true);
    const insensitive=preset.pattern.startsWith("(?i)");
    const re=new RegExp(insensitive?preset.pattern.slice(4):preset.pattern,insensitive?"iu":"u");
    for (const value of yes) eq(re.test(value),true);
    for (const value of no) eq(re.test(value),false);
  }
  return count;
}
console.log(`${runTests()} assertions passed`);
