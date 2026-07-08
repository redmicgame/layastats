const https = require('https');
https.get('https://itunes.apple.com/search?term=Madonna+Danceteria&limit=1', (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const json = JSON.parse(data);
    if(json.results && json.results.length > 0) {
       const id = json.results[0].trackId || json.results[0].collectionId;
       const type = json.results[0].wrapperType === 'track' ? 'song' : 'album';
       console.log(`Type: ${type}, ID: ${id}`);
       
       https.get(`https://api.song.link/v1-alpha.1/links?platform=appleMusic&type=${type}&id=${id}`, (res2) => {
         let data2 = '';
         res2.on('data', c => data2+=c);
         res2.on('end', () => {
           const sJson = JSON.parse(data2);
           const spotifyLink = sJson.linksByPlatform?.spotify?.url;
           console.log("Spotify:", spotifyLink);
         });
       });
    }
  });
});
