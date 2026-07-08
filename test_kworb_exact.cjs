const https = require('https');
https.get('https://kworb.net/spotify/artist/1Xyo4u8uXC1ZmMpatF05PJ_songs.html', (res) => {
  let html = '';
  res.on('data', c => html+=c);
  res.on('end', () => {
    const match = html.match(/<td.*?Alone Again.*?<\/tr>/);
    console.log(match ? match[0] : "Not found");
  });
});
