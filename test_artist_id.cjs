const https = require('https');
https.get('https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const artistIdMatch = data.match(/artist\/([a-zA-Z0-9]+)/);
    console.log(artistIdMatch ? artistIdMatch[1] : 'not found');
  });
});
