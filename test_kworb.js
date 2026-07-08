const https = require('https');
https.get('https://kworb.net/spotify/track/0VjIjW4GlUZAMYd2vXMi3b.html', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    if (data.includes('Blinding Lights')) {
      console.log("Found Blinding Lights");
      const match = data.match(/Total Streams.*?([0-9,]+)/s);
      if (match) console.log("Total Streams:", match[1]);
    } else {
      console.log("Not found in HTML");
      console.log(data.substring(0, 500));
    }
  });
}).on('error', (err) => {
  console.log("Error: " + err.message);
});
