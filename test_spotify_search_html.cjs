const https = require('https');
https.get('https://open.spotify.com/search/Clairo%20Immunity/albums', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const match = data.match(/<script id="initial-state".*?>.*?<\/script>/is) || data.match(/<script id="session".*?>.*?<\/script>/is);
    console.log(data.substring(0, 1000));
  });
});
