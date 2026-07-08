const https = require('https');
const query = 'Madonna Danceteria';
https.get('https://itunes.apple.com/search?term=' + encodeURIComponent(query) + '&entity=song&limit=1', (res) => {
  let data = ''; res.on('data', c => data+=c); res.on('end', () => console.log("Song:", JSON.parse(data).results[0]?.trackName, JSON.parse(data).results[0]?.artistName));
});
