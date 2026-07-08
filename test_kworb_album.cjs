const https = require('https');
https.get('https://kworb.net/spotify/album/4yP0hdKOZPNshxUOjY0cZj.html', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const fs = require('fs');
    fs.writeFileSync('kworb_after_hours.html', data);
    console.log("Wrote to kworb_after_hours.html");
  });
});
