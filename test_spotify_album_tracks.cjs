const https = require('https');
https.get('https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const stateMatch = data.match(/<script id="initialState" type="text\/plain">([^<]+)<\/script>/);
    if (stateMatch) {
       console.log("State:", stateMatch[1].substring(0, 50));
    } else {
       console.log("initialState not found");
       // Look for anything that might contain track data
       const match = data.match(/<script id="session" type="application\/json">([^<]+)<\/script>/);
       if (match) console.log("Session:", match[1].substring(0,50));
       
       const tracks = data.match(/{"__typename":"Track","name":"([^"]+)"/g);
       console.log("Found tracks:", tracks ? tracks.length : 0);
    }
  });
});
