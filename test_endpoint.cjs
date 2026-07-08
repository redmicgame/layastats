const express = require('express');
const https = require('https');
const app = express();
app.get('/api/search', (req, res) => {
  const query = req.query.q;
  const postData = 'q=' + encodeURIComponent('site:open.spotify.com ' + query);
  const searchReq = https.request('https://lite.duckduckgo.com/lite/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(postData),
      'User-Agent': 'Mozilla/5.0'
    }
  }, (searchRes) => {
    let data = '';
    searchRes.on('data', c => data+=c);
    searchRes.on('end', () => {
      const match = data.match(/https:\/\/open\.spotify\.com\/(album|track)\/[a-zA-Z0-9]+/);
      if (match) {
        res.json({ url: match[0] });
      } else {
        console.error("FAILED. Data starts with:", data.substring(0, 200));
        res.status(404).json({ error: 'Could not find a Spotify link for that search' });
      }
    });
  });
  searchReq.write(postData);
  searchReq.end();
});
const server = app.listen(3001, () => {
  const http = require('http');
  http.get('http://localhost:3001/api/search?q=Madonna%20Danceteria', (res) => {
    let data = ''; res.on('data', c => data+=c); res.on('end', () => {
      console.log("Response:", data);
      server.close();
    });
  });
});
