const https = require('https');
https.get('https://open.spotify.com/search/Madonna%20Danceteria/tracks', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const match = data.match(/<meta property="og:url" content="(https:\/\/open\.spotify\.com\/(track|album)\/[a-zA-Z0-9]+)"/);
    console.log("OG URL Match:", match ? match[1] : null);
    const links = data.match(/"url":"(https:\/\/open\.spotify\.com\/(track|album)\/[a-zA-Z0-9]+)"/g);
    console.log("Links found:", links ? links.slice(0, 5) : "none");
  });
});
