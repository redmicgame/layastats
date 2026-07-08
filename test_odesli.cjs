const https = require('https');
https.get('https://api.song.link/v1-alpha.1/links?platform=appleMusic&type=song&id=1440854817', (res) => { // Example ID for Blinding Lights?
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    console.log(data.substring(0, 500));
  });
});
