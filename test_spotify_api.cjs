const https = require('https');
const token = 'BQCYUf6ID2zrwCThnL-LOIV1uoqMljAIBQ0xIje5fuVndeiIUrFLT4XFfc42SA7OzWPknc3mKG_kq93WsrbBVmRo-wxvN2gzzAVbq0hjviQD_R1mHqxVYq5dCufeFbpJt_wPSPtTGVFD';
https.get('https://api.spotify.com/v1/search?q=Madonna%20Danceteria&type=track,album&limit=1', { headers: { 'Authorization': 'Bearer ' + token } }, (res) => {
  let data = ''; res.on('data', c => data+=c); res.on('end', () => console.log(data));
});
