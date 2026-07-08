const https = require('https');
https.get('https://open.spotify.com/album/4FftCsAcXXD1nFO9EZmqxO', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const stateMatch = data.match(/<script id="initialState" type="text\/plain">([^<]+)<\/script>/);
    if (stateMatch) {
       console.log("State:", stateMatch[1].substring(0, 50));
    } else {
       console.log("initialState not found");
    }
  });
});
