const https = require('https');
https.get('https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const fs = require('fs');
    fs.writeFileSync('spotify_after_hours.html', data);
    console.log("Wrote to spotify_after_hours.html");
  });
});
