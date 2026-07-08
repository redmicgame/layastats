const https = require('https');
https.get('https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const match = data.match(/"artist_uri":"spotify:artist:([a-zA-Z0-9]+)"/);
    console.log("Artist URI match:", match ? match[1] : "no");
    if (!match) {
        const m2 = data.match(/artist\/([a-zA-Z0-9]+)/);
        console.log("Artist URL match:", m2 ? m2[1] : "no");
    }
  });
});
