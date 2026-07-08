const https = require('https');
https.get('https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const descMatch = data.match(/<meta property="og:description" content="([^"]+)"/);
    console.log("Desc:", descMatch ? descMatch[1] : "not found");
  });
});
