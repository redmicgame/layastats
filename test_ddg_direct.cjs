const https = require('https');
const postData = 'q=' + encodeURIComponent('site:open.spotify.com Madonna Danceteria');
const req = https.request('https://lite.duckduckgo.com/lite/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData),
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
}, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => console.log(data));
});
req.write(postData);
req.end();
