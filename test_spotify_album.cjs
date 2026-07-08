const https = require('https');
https.get('https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    const titleMatch = data.match(/<meta property="og:title" content="([^"]+)"/);
    const imageMatch = data.match(/<meta property="og:image" content="([^"]+)"/);
    const descMatch = data.match(/<meta property="og:description" content="([^"]+)"/);
    console.log("Title:", titleMatch ? titleMatch[1] : "not found");
    console.log("Image:", imageMatch ? imageMatch[1] : "not found");
    console.log("Desc:", descMatch ? descMatch[1] : "not found");
  });
});
