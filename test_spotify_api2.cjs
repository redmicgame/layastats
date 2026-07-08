const https = require('https');
https.get('https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT', (res) => {
  let d = ''; res.on('data', c => d+=c); res.on('end', () => {
    const token = d.match(/accessToken":"([^"]*)"/)[1];
    https.get('https://api.spotify.com/v1/search?q=The+Weeknd+Blinding+Lights&type=track&limit=1', { headers: { 'Authorization': 'Bearer ' + token } }, (res2) => {
      let data = ''; res2.on('data', c => data+=c); res2.on('end', () => console.log(res2.statusCode, data.substring(0, 500)));
    });
  });
});
