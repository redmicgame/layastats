const https = require('https');
const postData = 'q=' + encodeURIComponent('site:open.spotify.com The Weeknd Blinding Lights');
const req = https.request('https://lite.duckduckgo.com/lite/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData),
    'User-Agent': 'Mozilla/5.0'
  }
}, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    console.log(data.substring(0, 1000));
  });
});
req.write(postData);
req.end();
