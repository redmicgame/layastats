const http = require('http');
http.get('http://localhost:3000/api/stats?url=https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => {
    const d = JSON.parse(data);
    console.log("Album:", d.title);
    console.log("Tracks:", d.tracks ? d.tracks.length : 0);
    if(d.tracks) console.log(d.tracks[0]);
  });
}).on('error', (e) => console.log(e));
