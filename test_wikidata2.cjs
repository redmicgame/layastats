const https = require('https');
const opts = { headers: { 'User-Agent': 'LayaStats/1.0 (hayub9968@gmail.com)' } };
https.get('https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Madonna&language=en&format=json&type=item', opts, (res) => {
  let data = '';
  res.on('data', c => data+=c);
  res.on('end', () => {
    const items = JSON.parse(data).search;
    if (items && items.length > 0) {
      const qId = items[0].id;
      console.log("Found QID:", qId);
      https.get(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qId}&property=P1902&format=json`, opts, (res2) => {
        let data2 = '';
        res2.on('data', c => data2+=c);
        res2.on('end', () => {
          const claims = JSON.parse(data2).claims;
          if (claims && claims.P1902) {
             console.log("Spotify Artist ID:", claims.P1902[0].mainsnak.datavalue.value);
          }
        });
      });
    }
  });
});
