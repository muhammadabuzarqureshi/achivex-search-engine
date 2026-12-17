// Simple pattern checks on generated code. They catch common mistakes only and
// are never reported as proof that the code is safe.
const RULES = [
  ['Hard-coded secret', /(?:api[_-]?key|secret|token|passwd|password)\s*[:=]\s*["'`][^"'`\s]{8,}["'`]/i],
  ['Known key format', /\b(?:nvapi-[\w-]{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_\w{30,}|AIza[\w-]{30,})/],
  ['SQL built from strings', /["'`]\s*(?:SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*(?:["']\s*\+|\$\{|["']\s*%|["']\.format\()/i],
  ['Python f-string in SQL', /\bf["']{1,3}\s*(?:SELECT|INSERT|UPDATE|DELETE)\b[^\n]*\{/i],
  ['Runs text as code', /\b(?:eval|exec)\s*\(|new\s+Function\s*\(/],
  ['Shell command from strings', /shell\s*=\s*True|\bos\.system\s*\(|\bexecSync?\s*\(\s*`/],
  ['HTML inserted without escaping', /\.innerHTML\s*=|dangerouslySetInnerHTML/],
  ['Endless loop', /\bwhile\s*\(\s*(?:true|1)\s*\)|\bwhile\s+True\s*:/],
  ['Certificate checks turned off', /rejectUnauthorized\s*:\s*false|verify\s*=\s*False/]
];

function auditCode(code) {
  const findings = [];
  String(code).split('\n').forEach((line, i) => {
    for (const [name, pattern] of RULES) {
      if (pattern.test(line)) findings.push({ name, line: i + 1 });
    }
  });
  return { checks: RULES.length, findings };
}

module.exports = { auditCode };
