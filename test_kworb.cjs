const https = require('https');
https.get('https://kworb.net/spotify/track/6b5P51m8xx2XA6U7sdNZ5E.html', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => {
    const fs = require('fs');
    fs.writeFileSync('alone_again.html', data);
    console.log("Wrote");
  });
});
