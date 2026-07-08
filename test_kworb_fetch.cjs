const https = require('https');
https.get('https://kworb.net/spotify/artist/1Xyo4u8uXC1ZmMpatF05PJ_songs.html', (res) => {
  let html = '';
  res.on('data', c => html+=c);
  res.on('end', () => {
    const map = new Map();
    const regex = /<td class="text"><div><a href="\.\.\/track\/.*?\.html">([^<]+)<\/a><\/div><\/td><td>([0-9,]+)<\/td><td>([0-9,]+)<\/td>/g;
    let match;
    while ((match = regex.exec(html)) !== null) {
      const name = match[1].trim();
      const total = parseInt(match[2].replace(/,/g, ''), 10);
      const daily = parseInt(match[3].replace(/,/g, ''), 10);
      map.set(name.toLowerCase(), { total, daily });
    }
    console.log("Parsed map size:", map.size);
    console.log("Alone Again stats:", map.get("alone again"));
  });
});
