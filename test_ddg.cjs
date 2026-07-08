const https = require('https');
const postData = 'q=' + encodeURIComponent('site:open.spotify.com/album Clairo Immunity');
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
    const match = data.match(/https:\/\/open\.spotify\.com\/(album|track)\/[a-zA-Z0-9]+/g);
    console.log(match);
  });
});
req.write(postData);
req.end();
