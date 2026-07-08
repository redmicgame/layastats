const https = require('https');
https.get('https://kworb.net/spotify/artist/1Xyo4u8uXC1ZmMpatF05PJ_songs.html', (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const match = data.match(/Alone Again.*?<\/tr>/);
    console.log(match ? match[0] : "Not found");
  });
});
