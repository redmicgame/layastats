import React, { useState, useRef, useEffect } from 'react';
import { FastAverageColor } from 'fast-average-color';
import { Search, Loader2, Play, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toPng, toJpeg } from 'html-to-image';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

type TrackStat = {
  id: string;
  name: string;
  totalStreams: number;
  dailyStreams: number;
};

type StatsData = {
  type: 'track' | 'album';
  title: string;
  artist: string;
  image: string;
  artistImage?: string;
  tracks: TrackStat[];
};

export default function App() {
  const [url, setUrl] = useState('');
  const [searchMode, setSearchMode] = useState<'search' | 'link'>('search');
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bgColor, setBgColor] = useState<string>('#a6a6a6');
  const captureRef = useRef<HTMLDivElement>(null);

  const fac = new FastAverageColor();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setLoading(true);
    setError('');
    setData(null);

    try {
      let targetUrl = url;
      if (searchMode === 'search') {
        const searchRes = await fetch(`/api/search?q=${encodeURIComponent(url)}`);
        const searchJson = await searchRes.json();
        if (!searchRes.ok) throw new Error(searchJson.error || 'Failed to search');
        targetUrl = searchJson.url;
      } else {
        if (!url.startsWith('http')) {
          throw new Error('Please enter a valid Spotify URL.');
        }
      }

      const res = await fetch(`/api/stats?url=${encodeURIComponent(targetUrl)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch');
      
      if (json.tracks && json.tracks.every((t: any) => !t.totalStreams)) {
        throw new Error("Streaming Data is unavailable for this release. Maybe it'll be added in the future?");
      }

      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const [base64Images, setBase64Images] = useState<{ main?: string, artist?: string }>({});

  useEffect(() => {
    if (data?.image) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `/api/image?url=${encodeURIComponent(data.image)}`;
      img.onload = () => {
        fac.getColorAsync(img, { algorithm: 'dominant' })
          .then((color) => {
            setBgColor(color.hex);
          })
          .catch((e) => {
            console.error('Failed to get color', e);
            setBgColor('#a6a6a6');
          });
      };

      // Load base64 images for reliable html-to-image rendering
      const fetchBase64 = async () => {
        try {
          const res = await fetch(`/api/image?url=${encodeURIComponent(data.image)}`);
          const blob = await res.blob();
          const reader = new FileReader();
          reader.onloadend = () => {
            setBase64Images(prev => ({ ...prev, main: reader.result as string }));
          };
          reader.readAsDataURL(blob);

          if (data.artistImage) {
            const resArtist = await fetch(`/api/image?url=${encodeURIComponent(data.artistImage)}`);
            const blobArtist = await resArtist.blob();
            const readerArtist = new FileReader();
            readerArtist.onloadend = () => {
              setBase64Images(prev => ({ ...prev, artist: readerArtist.result as string }));
            };
            readerArtist.readAsDataURL(blobArtist);
          }
        } catch (e) {
          console.error("Failed to load base64 images", e);
        }
      };
      fetchBase64();
    }
  }, [data?.image, data?.artistImage]);

  const formatNumber = (num: number) => {
    if (!num) return '0';
    return num.toLocaleString();
  };

  const handleDownload = async (format: 'png' | 'jpg') => {
    if (!captureRef.current) return;
    try {
      let dataUrl;
      if (format === 'jpg') {
        dataUrl = await toJpeg(captureRef.current, { cacheBust: true, pixelRatio: 2, quality: 0.95 });
      } else {
        dataUrl = await toPng(captureRef.current, { cacheBust: true, pixelRatio: 2 });
      }
        
      const link = document.createElement('a');
      link.download = `LayaStats_${data?.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${format}`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download image', err);
      alert('Failed to generate image. Please try again.');
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // Compute album totals
  const totalAlbumStreams = data?.tracks.reduce((sum, t) => sum + (t.totalStreams || 0), 0) || 0;
  const totalAlbumDaily = data?.tracks.reduce((sum, t) => sum + (t.dailyStreams || 0), 0) || 0;

  const biggestGainer = data?.type === 'album' || (data?.tracks && data.tracks.length > 1)
    ? data.tracks.reduce((max, track) => track.dailyStreams > max.dailyStreams ? track : max, data.tracks[0])
    : null;

  return (
    <div 
      className="min-h-screen w-full flex flex-col font-sans transition-colors duration-700 text-white pb-20"
      style={{
        background: `linear-gradient(to bottom, ${bgColor} 0%, #121212 100%)`
      }}
    >
      <div className="w-full max-w-5xl mx-auto p-6 md:p-8 flex-1 flex flex-col">
        {/* Header / Search */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <Play className="w-5 h-5 text-white fill-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">LayaStats</h1>
          </div>
          
          <div className="flex flex-col gap-2 w-full md:w-[400px]">
            <div className="flex gap-2 justify-end mr-2">
              <button 
                type="button"
                onClick={() => setSearchMode('search')}
                className={clsx("px-3 py-1 rounded-full text-xs font-semibold transition-colors", searchMode === 'search' ? "bg-white text-black shadow-md" : "bg-white/20 text-white hover:bg-white/30")}
              >
                Word Search
              </button>
              <button 
                type="button"
                onClick={() => setSearchMode('link')}
                className={clsx("px-3 py-1 rounded-full text-xs font-semibold transition-colors", searchMode === 'link' ? "bg-white text-black shadow-md" : "bg-white/20 text-white hover:bg-white/30")}
              >
                Link Search
              </button>
            </div>
            <form onSubmit={handleSearch} className="w-full relative">
              <input 
                type="text" 
                placeholder={searchMode === 'search' ? "Enter artist and track/album..." : "Paste Spotify URL..."}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-white/20 border border-white/30 rounded-full py-3 px-5 pl-12 text-sm text-white placeholder:text-white/70 focus:outline-none focus:ring-2 focus:ring-white transition-all shadow-lg backdrop-blur-sm"
              />
              <Search className="w-4 h-4 text-white/70 absolute left-4 top-1/2 -translate-y-1/2" />
              <button 
                type="submit" 
                disabled={loading || !url}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-black p-2 rounded-full hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/90 backdrop-blur-md text-white border border-red-400 p-4 rounded-xl text-center mb-8 shadow-2xl font-medium"
          >
            {error}
          </motion.div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          {data && !loading && !error && (
            <motion.div 
              key={data.title}
              initial={{ opacity: 0, scale: 0.98 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="flex-1 flex flex-col items-center"
            >
              <div className="flex gap-4 mb-6 w-full max-w-[800px] justify-end">
                <button onClick={() => handleDownload('png')} className="flex items-center gap-2 bg-white hover:bg-gray-200 text-black px-4 py-2 rounded-full text-sm font-semibold transition-colors shadow-xl">
                  <Download className="w-4 h-4" /> Download PNG
                </button>
                <button onClick={() => handleDownload('jpg')} className="flex items-center gap-2 bg-white hover:bg-gray-200 text-black px-4 py-2 rounded-full text-sm font-semibold transition-colors shadow-xl">
                  <Download className="w-4 h-4" /> Download JPG
                </button>
              </div>

              {/* CAPTURE WRAPPER */}
              <div className="shadow-2xl rounded-sm overflow-hidden" style={{ width: '800px' }}>
                <div 
                  ref={captureRef} 
                  className="w-[800px] relative text-black bg-white"
                  style={{
                    // Use a slightly desaturated/lightened version of bgColor for album background
                    background: data.type === 'album' || data.tracks.length > 1 
                      ? `linear-gradient(to bottom, ${bgColor} 0%, #dcdcdc 100%)`
                      : bgColor
                  }}
                >
                  {(data.type === 'album' || data.tracks.length > 1) ? (
                    // ALBUM LAYOUT
                    <div className="flex flex-col pt-16">
                      <div className="flex px-12 mb-10 items-center gap-8">
                        <img 
                          src={base64Images.main || `/api/image?url=${encodeURIComponent(data.image)}`} 
                          alt={data.title} 
                          crossOrigin="anonymous"
                          className="w-56 h-56 rounded-sm object-cover shadow-xl"
                        />
                        <div className="flex flex-col text-white pb-2" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
                          <span className="text-xl mb-1">{data.tracks.length === 1 ? 'Single' : 'Album'}</span>
                          <h2 className="text-6xl font-bold tracking-tight mb-2 leading-tight">{data.title}</h2>
                          <div className="flex items-center gap-2 text-2xl font-medium text-white/90">
                            <div className="w-8 h-8 rounded-full bg-black/20 overflow-hidden flex items-center justify-center mr-1 shadow-sm">
                               {data.artistImage ? (
                                 <img src={base64Images.artist || `/api/image?url=${encodeURIComponent(data.artistImage)}`} crossOrigin="anonymous" className="w-full h-full object-cover" />
                               ) : (
                                 <img src={base64Images.main || `/api/image?url=${encodeURIComponent(data.image)}`} crossOrigin="anonymous" className="w-full h-full object-cover scale-150 blur-sm" />
                               )}
                            </div>
                            <span>{data.artist}</span>
                            <span className="opacity-70">•</span>
                            <span className="opacity-90">{currentDate}</span>
                          </div>
                        </div>
                      </div>

                      <div className="w-full bg-white text-black font-sans">
                        <table className="w-full text-center border-collapse text-[17px]">
                          <thead>
                            <tr className="bg-[#8b8b8b] text-white border-b-2 border-white/20">
                              <th className="py-3 px-6 font-semibold text-left">Song</th>
                              <th className="py-3 px-6 font-semibold">Total Streams</th>
                              <th className="py-3 px-6 font-semibold">Daily Streams</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.tracks.map((track, idx) => (
                              <tr key={track.id} className={clsx(
                                "border-b border-gray-200",
                                idx % 2 === 0 ? "bg-white" : "bg-gray-100"
                              )}>
                                <td className="py-3 px-6 text-left font-bold text-gray-900 truncate max-w-[350px]">
                                  {track.name}
                                </td>
                                <td className="py-3 px-6 text-gray-800">
                                  {formatNumber(track.totalStreams)}
                                </td>
                                <td className="py-3 px-6 font-bold text-gray-900">
                                  {track.dailyStreams > 0 ? `+${formatNumber(track.dailyStreams)}` : '--'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        
                        {/* Footer */}
                        <div className="bg-[#595959] text-white flex justify-between items-center py-4 px-6 text-[17px] font-bold">
                          <div className="w-1/3 text-left">@LayaStats</div>
                          <div className="w-1/3 text-center">{formatNumber(totalAlbumStreams)}</div>
                          <div className="w-1/3 text-right">+{formatNumber(totalAlbumDaily)}</div>
                        </div>
                        {biggestGainer && biggestGainer.dailyStreams > 0 && (
                          <div className="bg-[#404040] text-white/90 text-[15px] py-3 px-6 text-center font-medium italic">
                            "{biggestGainer.name}" was the biggest gainer, up {((biggestGainer.dailyStreams / (biggestGainer.totalStreams - biggestGainer.dailyStreams)) * 100).toFixed(2)}% with {formatNumber(biggestGainer.dailyStreams)} streams!
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    // SINGLE TRACK LAYOUT
                    <div className="flex w-full h-[450px]">
                      {/* Left: Image */}
                      <div className="w-[400px] h-full shrink-0 relative bg-black/10">
                        <img 
                          src={base64Images.main || `/api/image?url=${encodeURIComponent(data.image)}`} 
                          alt={data.title} 
                          crossOrigin="anonymous"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Right: Info */}
                      <div className="flex-1 flex flex-col p-8 justify-between text-white" style={{ backgroundColor: bgColor }}>
                        <div className="flex justify-between items-center text-[15px] font-bold tracking-[0.2em] uppercase mb-4">
                          <span>Song</span>
                          <span className="normal-case tracking-normal">{currentDate}</span>
                        </div>
                        
                        <div className="flex flex-col flex-1 justify-center -mt-4">
                          <h2 className="text-[56px] font-bold tracking-tighter leading-[1.05] mb-2 break-words line-clamp-3">
                            {data.title}
                          </h2>
                          <p className="text-[26px] opacity-90 tracking-tight font-light">
                            {data.artist}
                          </p>
                        </div>
                        
                        <div className="flex flex-col mt-auto mb-6">
                          <div className="flex items-center gap-4 mb-2">
                            <div className="bg-white text-black/90 font-bold text-[32px] py-2 px-8 min-w-[220px] text-center shadow-lg">
                              {formatNumber(data.tracks[0]?.dailyStreams)}
                            </div>
                          </div>
                          <div className="text-[32px] font-bold tracking-tight pl-2">
                            {formatNumber(data.tracks[0]?.totalStreams)}
                          </div>
                        </div>

                        <div className="flex justify-between items-end mt-auto">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                               <svg viewBox="0 0 24 24" fill="white" width="22" height="22"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.573.398-.868.218-2.378-1.45-5.37-1.78-8.896-.976-.328.075-.653-.13-.728-.458-.075-.328.13-.653.458-.728 3.843-.876 7.153-.497 9.816 1.13.295.18.398.573.218.868zm1.237-2.756c-.226.368-.71.496-1.077.27-2.715-1.666-6.853-2.148-10.22-.176-.407.195-.91-.013-1.105-.42-.195-.407.013-.91.42-1.105 3.864-2.263 8.44-1.724 11.713.284.368.226.496.71.27 1.077zm.107-2.88c-3.23-1.92-8.544-2.096-11.604-1.16-.475.145-.96-.123-1.105-.598-.145-.475.123-.96.598-1.105 3.513-1.076 9.38-.87 13.084 1.33.428.254.57.8.316 1.228-.254.428-.8.57-1.228.316z"/></svg>
                              <span className="font-bold text-[20px] tracking-tight">Stats</span>
                            </div>
                            <div className="text-[13px] font-semibold text-white/90">
                              Layout by: @LayaStats
                            </div>
                          </div>
                          <div className="text-[64px] leading-none font-bold -mb-3 -mr-2">
                            ↗
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!data && !loading && !error && (
          <div className="flex-1 flex items-center justify-center text-center opacity-70">
            <div className="max-w-md">
              <Search className="w-12 h-12 mx-auto mb-6 opacity-50" />
              <p className="text-xl font-medium mb-2">Ready for Stats?</p>
              <p className="text-sm opacity-70">
                {searchMode === 'search' 
                  ? 'Enter an artist and track/album name (e.g., "Madonna Danceteria") to generate a shareable stats card.' 
                  : 'Paste a Spotify track or album URL to generate a shareable stats card.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

