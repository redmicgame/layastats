const https = require('https');
https.get('https://kworb.net/spotify/artist/1Xyo4u8uXC1ZmMpatF05PJ.html', (res) => { // The Weeknd
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const fs = require('fs');
    fs.writeFileSync('kworb_the_weeknd.html', data);
    console.log("Wrote to kworb_the_weeknd.html", res.statusCode);
  });
});
