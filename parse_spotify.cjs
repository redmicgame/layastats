const fs = require('fs');
const html = fs.readFileSync('spotify_after_hours.html', 'utf8');
const match = html.match(/<script id="initialState" type="text\/plain">([^<]+)<\/script>/);
if (match) {
  const jsonStr = Buffer.from(match[1], 'base64').toString('utf8');
  const data = JSON.parse(jsonStr);
  
  function findTracks(obj) {
    let tracks = [];
    JSON.stringify(obj, (key, value) => {
      if (value && value.__typename === 'Track' && value.id && value.name) {
        tracks.push({ id: value.id, name: value.name });
      }
      return value;
    });
    return tracks;
  }
  const tracks = findTracks(data);
  const uniqueTracks = [];
  const seen = new Set();
  for (const t of tracks) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      uniqueTracks.push(t);
    }
  }
  console.log("Tracks:", uniqueTracks.length);
  console.log(uniqueTracks.slice(0, 3));
} else {
  console.log("No initialState found");
}
