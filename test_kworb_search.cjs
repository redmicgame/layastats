const https = require('https');
https.get('https://kworb.net/spotify/', (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => console.log(data.substring(0, 1000)));
});
