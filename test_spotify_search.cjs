const https = require('https');
https.get('https://open.spotify.com/search/Madonna%20Danceteria', { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    console.log("Length:", data.length);
    const trackMatches = data.match(/href="\/track\/([a-zA-Z0-9]+)"/g);
    console.log("Matches:", trackMatches ? trackMatches.slice(0, 5) : null);
  });
});
