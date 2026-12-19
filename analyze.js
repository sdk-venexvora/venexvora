const s = require('fs').readFileSync('railway-modal.js', 'utf8');
// Find the email-login OTP input (6-digit code input after email submit)
// search for 'code' input near 'challenge' in the email login flow
const re = /name:`([a-z_]*code[a-z_]*|[a-z_]*token[a-z_]*)`/g;
let m; const names = new Set();
while ((m = re.exec(s)) !== null) names.add(m[1]);
console.log('INPUT NAMES:', [...names].join(', '));

// find verifyEmailLogin flow usage to know what OTP input looks like
const j = s.indexOf('verifyEmailLogin');
console.log('\n--- verifyEmailLogin usage ---');
console.log(s.slice(j - 100, j + 500));
