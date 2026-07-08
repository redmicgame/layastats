import express from 'express';
import path from 'path';
import cors from 'cors';
import https from 'https';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(cors());

function fetchUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

app.get('/api/image', (req, res) => {
  const url = req.query.url as string;
  if (!url) return res.status(400).send('No URL provided');
  https.get(url, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 200, {
      'Content-Type': proxyRes.headers['content-type'] || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000',
      'Access-Control-Allow-Origin': '*'
    });
    proxyRes.pipe(res);
  }).on('error', (err) => {
    res.status(500).send(err.message);
  });
});

function parseKworbSongs(html: string) {
  const map = new Map<string, { totalStreams: number, dailyStreams: number }>();
  // Match rows like: <td class="text"><div><a href="../track/6b5P51m8xx2XA6U7sdNZ5E.html">Alone Again</a></div></td><td>227,203,457</td><td>44,296</td>
  const regex = /<td class="text"><div><a href="[^"]+"(?: target="_blank")?>([^<]+)<\/a><\/div><\/td><td>([0-9,]+)<\/td><td>([0-9,]+)<\/td>/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const name = match[1].trim();
    const total = parseInt(match[2].replace(/,/g, ''), 10);
    const daily = parseInt(match[3].replace(/,/g, ''), 10);
    map.set(name.toLowerCase(), { totalStreams: total, dailyStreams: daily });
  }
  return map;
}

app.get('/api/search', (req, res) => {
  const query = req.query.q as string;
  if (!query) return res.status(400).json({ error: 'Query is required' });

  const postData = 'q=' + encodeURIComponent('site:open.spotify.com ' + query);
  const searchReq = https.request('https://lite.duckduckgo.com/lite/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(postData),
      'User-Agent': 'Mozilla/5.0'
    }
  }, (searchRes) => {
    let data = '';
    searchRes.on('data', c => data+=c);
    searchRes.on('end', () => {
      const match = data.match(/https:\/\/open\.spotify\.com\/(album|track)\/[a-zA-Z0-9]+/);
      if (match) {
        res.json({ url: match[0] });
      } else {
        console.error("DDG Search Failed. Body:", data.substring(0, 500));
        res.status(404).json({ error: 'Could not find a Spotify link for that search' });
      }
    });
  });
  searchReq.on('error', (err) => res.status(500).json({ error: err.message }));
  searchReq.write(postData);
  searchReq.end();
});

app.get('/api/stats', async (req, res) => {
  const url = req.query.url as string;
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const match = url.match(/spotify\.com\/(track|album)\/([a-zA-Z0-9]+)/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid Spotify URL' });
    }

    const type = match[1];
    const id = match[2];

    const spotifyHtml = await fetchUrl(`https://open.spotify.com/${type}/${id}`);

    const titleMatch = spotifyHtml.match(/<meta property="og:title" content="([^"]+)"/);
    const imageMatch = spotifyHtml.match(/<meta property="og:image" content="([^"]+)"/);
    const descMatch = spotifyHtml.match(/<meta property="og:description" content="([^"]+)"/);
    const artistIdMatch = spotifyHtml.match(/artist\/([a-zA-Z0-9]+)/);

    const ogTitle = titleMatch ? titleMatch[1] : '';
    const ogImage = imageMatch ? imageMatch[1] : '';
    const artistId = artistIdMatch ? artistIdMatch[1] : '';
    
    let artist = '';
    let title = ogTitle;

    if (type === 'track') {
      title = ogTitle;
      if (descMatch) {
        const parts = descMatch[1].split(' · ');
        artist = parts[0] || '';
      }
    } else {
      title = ogTitle.split(' - Album by ')[0];
      artist = ogTitle.split(' - Album by ')[1]?.replace(' | Spotify', '') || '';
    }

    let kworbStats = new Map<string, { totalStreams: number, dailyStreams: number }>();
    let artistImage = '';
    if (artistId) {
      try {
        const kworbSongsHtml = await fetchUrl(`https://kworb.net/spotify/artist/${artistId}_songs.html`);
        kworbStats = parseKworbSongs(kworbSongsHtml);
        
        const artistHtml = await fetchUrl(`https://open.spotify.com/artist/${artistId}`);
        const artistImgMatch = artistHtml.match(/<meta property="og:image" content="([^"]+)"/);
        if (artistImgMatch) {
          artistImage = artistImgMatch[1];
        }
      } catch (e) {
        console.error('Failed to fetch artist or kworb info', e);
      }
    }

    if (type === 'track') {
      const stats = kworbStats.get(title.toLowerCase()) || { totalStreams: 0, dailyStreams: 0 };
      return res.json({
        type: 'track',
        title,
        artist,
        image: ogImage,
        artistImage,
        tracks: [
          {
            id,
            name: title,
            ...stats
          }
        ]
      });
    } else {
      const tracks: any[] = [];
      const stateMatch = spotifyHtml.match(/<script id="initialState" type="text\/plain">([^<]+)<\/script>/);
      if (stateMatch) {
        try {
          const jsonStr = Buffer.from(stateMatch[1], 'base64').toString('utf8');
          const data = JSON.parse(jsonStr);
          
          const uniqueTracks = new Map();
          JSON.stringify(data, (key, value) => {
            if (value && value.__typename === 'Track' && value.id && value.name) {
              if (!uniqueTracks.has(value.id)) {
                uniqueTracks.set(value.id, { id: value.id, name: value.name });
              }
            }
            return value;
          });
          
          tracks.push(...Array.from(uniqueTracks.values()));
        } catch (e) {
          console.error('Failed to parse initialState', e);
        }
      }

      const trackStats = tracks.map((t) => {
        const stats = kworbStats.get(t.name.toLowerCase()) || { totalStreams: 0, dailyStreams: 0 };
        return { ...t, ...stats };
      });

      return res.json({
        type: 'album',
        title,
        artist,
        image: ogImage,
        artistImage,
        tracks: trackStats
      });
    }

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();;
