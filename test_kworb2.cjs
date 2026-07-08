const https = require('https');
https.get('https://kworb.net/spotify/track/0VjIjW4GlUZAMYd2vXMi3b.html', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const fs = require('fs');
    fs.writeFileSync('kworb_blinding_lights.html', data);
    console.log("Wrote to kworb_blinding_lights.html");
  });
});
