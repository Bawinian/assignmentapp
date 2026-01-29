import React, { useState, useEffect } from 'react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { User, Menu, X, Home, Calendar, Music, Mic2, Pause, Play } from 'lucide-react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useLocation, 
  Navigate
} from 'react-router-dom';
import { ref, set, get } from 'firebase/database'; //
import bcrypt from 'bcryptjs';


export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [music, setMusic] = useState([]);

  // Track Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);



  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setIsMenuOpen(false); // Close menu on login
    } catch (err) {
      console.error("Login Error", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (err) {
      console.error("Logout Error", err);
    }
  };

  const navLinks = [
    { id: '/', label: 'home', icon: <Home size={18} /> },
    { id: '/events', label: 'events', icon: <Calendar size={18} /> },
    { id: '/music', label: 'our music', icon: <Music size={18} /> },
    { id: '/join-us', label: 'become a singer', icon: <Mic2 size={18} /> },
  ];
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState(24); // Show events within next X hours
// const [events, setEvents] = useState([
//   { 
//     id: '1', 
//     name: 'Waymakerz Acoustic', 
//     venue: 'UniAbuja Mini-Campus, Gwagwalada', 
//     time: '2026-01-28T18:00:00', 
//     duration: '2h',
//     lat: 8.9500, 
//     lng: 7.0700 
//   },
//   { 
//     id: '2', 
//     name: 'Night of Revealing', 
//     venue: 'Gwagwalada Central Church', 
//     time: '2026-01-28T21:00:00', 
//     duration: '3h',
//     lat: 8.9450, 
//     lng: 7.0850 
//   },
//   { 
//     id: '3', 
//     name: 'Youth Revival', 
//     venue: 'Kutunku Area, Gwagwalada', 
//     time: '2026-01-29T17:00:00', 
//     duration: '1.5h',
//     lat: 8.9610, 
//     lng: 7.0920 
//   },
// ]);

// Helper to open Google Maps
const openInMaps = (lat, lng) => {
  window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
};
const [playingTrack, setPlayingTrack] = useState(null);
const [audioRef] = useState(new Audio());

const togglePlay = (track) => {
  if (playingTrack?.id === track.id) {
    audioRef.pause();
    setPlayingTrack(null);
  } else {
    audioRef.src = track.url;
    audioRef.play();
    setPlayingTrack(track);
  }
};
// const [music] = useState([
//   { id: 'm1', title: 'Waymaker Anthem', year: '2025', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', desc: 'A song of praise and location revealing.' },
//   { id: 'm2', title: 'Gwagwalada Worship', year: '2024', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', desc: 'Recorded live during the UniAbuja revival.' },
//   { id: 'm3', title: 'Eternal Light', year: '2024', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', desc: 'A minimalist piece for deep meditation.' },
// ]);



const [progress, setProgress] = useState(0);

// Update progress bar as music plays
useEffect(() => {
  const updateProgress = () => {
    if (audioRef.duration) {
      setProgress((audioRef.currentTime / audioRef.duration) * 100);
    }
  };
  const handleEnded = () => {
    setPlayingTrack(null);
  };
  audioRef.addEventListener('timeupdate', updateProgress);
  audioRef.addEventListener('ended', handleEnded);
  audioRef.addEventListener('loadedmetadata', updateProgress);
  return () => {
    audioRef.removeEventListener('timeupdate', updateProgress);
    audioRef.removeEventListener('ended', handleEnded);
    audioRef.removeEventListener('loadedmetadata', updateProgress);
  };
}, [audioRef]);

// Function to seek
const handleSeek = (e) => {
  const newTime = (parseFloat(e.target.value) / 100) * audioRef.duration;
  audioRef.currentTime = newTime;
};
const validateFile = (file, maxSizeMB) => {
  if (file && file.size > maxSizeMB * 1024 * 1024) {
    alert(`File is too large! Maximum size for this folder is ${maxSizeMB}MB. Please compress your file.`);
    return false;
  }
  return true;
};
const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#0a0a0a] w-full text-zinc-100 font-['Inter'] selection:bg-white selection:text-black">
      
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 w-full z-[100] bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 h-20 flex justify-between items-center">
        
        {/* Logo */}
        <div className="text-2xl font-['Playfair_Display'] font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent cursor-pointer" onClick={() => {setActiveTab('/');navigate('/')}}>
          waymakerz
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-10 text-[11px] uppercase tracking-[0.25em] font-semibold">
          {navLinks.map((link) => (
            <button 
              key={link.id} 
              onClick={() => {navigate(link.id);setActiveTab(link.id)}}
              className={`hover:text-white transition-all duration-500 relative group ${activeTab === link.id ? 'text-white' : 'text-zinc-500'}`}
            >
              {link.label}
              <span className={`absolute -bottom-2 left-0 w-full h-[1px] bg-white transition-transform duration-500 ${activeTab === link.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
            </button>
          ))}
        </div>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center">
          {user ? (
            <button 
              onClick={() => {navigate('/account');setActiveTab('/account')}} 
              className={`flex items-center space-x-3 px-5 py-2.5 rounded-full border border-white/10 transition-all ${activeTab === '/account' ? 'bg-white text-black' : 'bg-white/5 hover:bg-white/10'}`}
            >
              <User size={14} />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold">My Account</span>
            </button>
          ) : (
            <button 
              onClick={login}
              className="bg-white text-black px-7 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all"
            >
              Log In
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-zinc-400 hover:text-white transition-colors">
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {/* --- MOBILE OVERLAY MENU --- */}
      <div className={`fixed inset-0 z-[90] bg-black/95 backdrop-blur-2xl transition-transform duration-500 ease-in-out ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} md:hidden flex flex-col justify-center items-center space-y-8`}>
        {navLinks.map((link) => (
          <button 
            key={link.id} 
            onClick={() => { navigate(link.id);setActiveTab(link.id); setIsMenuOpen(false); }}
            className={`text-2xl font-['Playfair_Display'] capitalize ${activeTab === link.id ? 'text-white' : 'text-zinc-600'}`}
          >
            {link.label}
          </button>
        ))}
        <hr className="w-12 border-white/10" />
        {user ? (
          <button onClick={() => { navigate('/account'); setIsMenuOpen(false); }} className="text-zinc-400 uppercase tracking-widest text-xs flex items-center gap-2">
            <User size={16} /> My Account
          </button>
        ) : (
          <button onClick={login} className="bg-white text-black px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest">
            Log In
          </button>
        )}
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="pt-32 pb-12 px-6 w-screen  mx-auto overflow-x-hidden">
        <div className="animate-in fade-in duration-1000 max-w-7xl overflow-x-hidden">
              {/* --- HOME PAGE SECTION --- */}
              <Routes>
                <Route path='/' element={(()=>
                (
                <div className="relative min-h-[70vh] flex flex-col justify-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
                  
                  {/* Spotlight Background Effect */}
                  <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.03),transparent_70%)]" />

                  {/* Hero Headline */}
                  <div className="max-w-3xl mb-20">
                    <h1 className="text-5xl md:text-7xl font-['Playfair_Display'] leading-tight mb-6">
                      Transforming lives <br /> 
                      <span className="italic opacity-50 font-light text-4xl md:text-6xl">through worship.</span>
                    </h1>
                    <p className="text-zinc-500 text-lg md:text-xl font-light tracking-wide max-w-xl">
                      Join the Waymakerz movement as we reveal locations and bring music to the hearts of the faithful.
                    </p>
                  </div>

                  {/* Gateway Links */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                      { id: '/events', title: 'Experience', desc: 'Check out our upcoming Waymakerz concerts.', btn: 'View Events' },
                      { id: '/music', title: 'The Sound', desc: 'Listen to our past music and latest works.', btn: 'Listen Now' },
                      { id: '/account', title: 'Your Journey', desc: 'Access your saved songs and bookmarks.', btn: 'My Account' }
                    ].map((card) => (
                      <div 
                        key={card.id}
                        className="group relative p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all duration-700"
                      >
                        <div className="absolute inset-0 bg-white/[0.01] opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                        
                        <h3 className="text-2xl font-['Playfair_Display'] mb-3">{card.title}</h3>
                        <p className="text-zinc-500 text-sm font-light mb-8 leading-relaxed">
                          {card.desc}
                        </p>
                        
                        <button 
                          onClick={() => {navigate(card.id);setActiveTab(card.id)}}
                          className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] font-bold group-hover:text-white text-zinc-400 transition-colors"
                        >
                          <span>{card.btn}</span>
                          <div className="w-8 h-[1px] bg-zinc-700 group-hover:bg-white group-hover:w-12 transition-all duration-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
                )()}/>
                <Route path='/events' element={(()=>
                {
                  const [localEvents, setLocalEvents] = useState(null);

                  useEffect(() => {
                    const fetchEvents = async () => {
                      try {
                        const snapshot = await get(ref(db, 'events'));
                        setLocalEvents(snapshot.exists() ? snapshot.val() : []);
                      } catch (err) {
                        console.error("Events Fetch Error:", err);
                      }
                    };
                    fetchEvents();
                  }, []);

                  if (localEvents === null) return <div className="p-20 text-center animate-pulse text-zinc-500 uppercase tracking-widest text-xs">Loading Events...</div>;
                  // if (events.length===0) return <div className="text-zinc-500 animate-pulse">Loading Events...</div>;
                  return(
                <div className="animate-in fade-in slide-in-from-right-8 duration-700">
                  <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="max-w-md w-full">
                      <h2 className="text-3xl font-['Playfair_Display'] mb-6">Upcoming Events</h2>
                      <input 
                        type="text" 
                        placeholder="Search by name..." 
                        className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-sm outline-none focus:border-white/30 transition-all"
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    
                    <div className="flex flex-col items-start md:items-end">
                      <span className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">Filter by hour</span>
                      <select 
                        className="bg-black border border-white/10 rounded-lg px-4 py-2 text-xs outline-none cursor-pointer"
                        onChange={(e) => setTimeFilter(parseInt(e.target.value))}
                      >
                        <option value="24">Next 24 Hours</option>
                        <option value="48">Next 48 Hours</option>
                        <option value="120">Next 5 Days</option>
                      </select>
                    </div>
                  </div>

                  <div className="relative border-l border-white/10 ml-4 md:ml-8 pl-8 space-y-12">
                    {localEvents
                      .filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((event) => (
                        <div key={event.id} className="relative group">
                          <div className="absolute -left-[41px] top-2 w-4 h-4 rounded-full bg-[#0a0a0a] border-2 border-zinc-700 group-hover:border-white transition-colors duration-500" />
                          
                          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between hover:bg-white/[0.04] transition-all duration-500">
                            <div className="flex-1">
                              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">
                                {new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {event.duration}
                              </span>
                              <h3 className="text-xl font-['Playfair_Display'] mt-1 mb-2 group-hover:text-white transition-colors">{event.name}</h3>
                              <p className="text-zinc-500 text-sm font-light flex items-center gap-2 mb-4">
                                <span className="w-1 h-1 bg-zinc-700 rounded-full" /> {event.venue}
                              </p>
                              
                              {/* --- GOOGLE MAPS BUTTON --- */}
                              <button 
                                onClick={() => openInMaps(event.lat, event.lng)}
                                className="flex items-center gap-2 text-[10px] font-bold tracking-[0.15em] uppercase text-zinc-400 hover:text-white transition-colors border border-white/5 px-3 py-1.5 rounded-md bg-white/[0.02] hover:bg-white/[0.05]"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                See Location on Google Maps
                              </button>
                            </div>

                            <div className="flex items-center mt-6 md:mt-0 gap-3">
                              <button 
                                onClick={async () => {
                                  if (!user) {
                                    await login();
                                  } else {
                                    alert(`Event "${event.name}" saved to your account!`);
                                  }
                                }}
                                className="p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white text-zinc-400 hover:text-black transition-all duration-500"
                                title="Bookmark Event"
                              >
                                <Calendar size={18} />
                              </button>
                            </div>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
              )}
                )()}/>
                <Route path='/music' element={(()=>
                {
                  const [localMusic, setLocalMusic] = useState(null);
                  useEffect(() => {
                    const fetchMusic = async () => {
                      try {
                        const snapshot = await get(ref(db, 'music'));
                        setLocalMusic(snapshot.exists() ? snapshot.val() : []);
                      } catch (err) {
                        console.error("Music Fetch Error:", err);
                      }
                    };
                    fetchMusic();
                  }, []);

                  if (localMusic === null) return <div className="p-20 text-center animate-pulse text-zinc-500 uppercase tracking-widest text-xs">Loading Music...</div>;
                  // if (music.length===0) return <div className="text-zinc-500 animate-pulse">Loading Music...</div>;
                  return (
                <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 space-y-8">
                  <div className="mb-12">
                    <h2 className="text-4xl font-['Playfair_Display'] mb-2">Our Music</h2>
                    <p className="text-zinc-500 font-light tracking-widest uppercase text-[10px]">The sound of the movement</p>
                  </div>

                  {localMusic.map((track) => (
                    <div 
                      key={track.id}
                      className="relative w-full h-48 md:h-56 rounded-3xl overflow-hidden group border border-white/5 hover:border-white/20 transition-all duration-700"
                    >
                      {/* Cinematic Blurred Background */}
                      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
                      <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-sm group-hover:scale-110 transition-transform duration-1000" />
                      
                      {/* Content Overlay */}
                      <div className="relative z-20 h-full flex items-center px-8 md:px-12 justify-between">
                        <div className="flex items-center gap-8">
                  {/* Play/Pause Button */}
                  <button 
                    onClick={() => togglePlay(track)}
                    className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl"
                  >
                    {playingTrack?.id === track.id ? (
                      // PAUSE STATE: Perfectly centered
                      <Pause size={28} fill="black" strokeWidth={2.5} />
                    ) : (
                      // PLAY STATE: Wrapped in a div with a slight offset to visually center the triangle
                      <div className="pl-1">
                        <Play size={28} fill="black" strokeWidth={2.5} />
                      </div>
                    )}
                  </button>

                          {/* Track Info */}
                          <div>
                            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em]">{track.year} Release</span>
                            <h3 className="text-2xl md:text-3xl font-['Playfair_Display'] mt-1">{track.title}</h3>
                            <p className="text-zinc-400 text-sm font-light italic mt-1">{track.desc}</p>
                          </div>
                        </div>

                        {/* Action Button: SAVE */}
                        <button 
                          onClick={async () => {
                            if (!user) {
                              await login();
                            } else {
                              alert(`"${track.title}" added to your saved music!`);
                            }
                          }}
                          className="flex flex-col items-center gap-2 group/btn"
                        >
                          <div className="p-4 rounded-full border border-white/10 group-hover/btn:bg-white group-hover/btn:text-black transition-all duration-500 text-zinc-400">
                            <Music size={20} />
                          </div>
                          <span className="text-[9px] uppercase tracking-widest font-bold opacity-0 group-hover/btn:opacity-100 transition-opacity">Save Track</span>
                        </button>
                      </div>

                    {/* --- INTERACTIVE SEEKING BAR --- */}
                    {playingTrack?.id === track.id && (
                      <div className="absolute bottom-0 left-0 w-full px-8 pb-4 z-30 animate-in fade-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-4">
                          {/* Current Time Display */}
                          <span className="text-[9px] text-zinc-500 font-mono">
                            {Math.floor(audioRef.currentTime / 60)}:{Math.floor(audioRef.currentTime % 60).toString().padStart(2, '0')}
                          </span>

                          {/* The Slider */}
                          <input 
                            type="range" 
                            value={progress}
                            onChange={handleSeek}
                            className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white transition-all hover:h-1.5"
                          />

                          {/* Total Duration Display */}
                          <span className="text-[9px] text-zinc-500 font-mono">
                            {audioRef.duration ? `${Math.floor(audioRef.duration / 60)}:${Math.floor(audioRef.duration % 60).toString().padStart(2, '0')}` : '0:00'}
                          </span>
                        </div>
                      </div>
                    )}
                    </div>
                  ))}
                </div>
              )}
                )()}/>
                <Route path='/join-us' element={(()=>
                (
                <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000">
                  
                  {/* Mission & Vision Header */}
                  <header className="text-center mb-20">
                    <h2 className="text-5xl font-['Playfair_Display'] mb-8">Join the Movement</h2>
                    <div className="space-y-6 text-zinc-400 font-light leading-relaxed tracking-wide">
                      <p>
                        Our mission at <span className="text-white italic">Waymakerz</span> is to create an atmosphere 
                        where every note reveals a location and every lyric heals a soul. We aren't just looking for 
                        voices; we are looking for vessels.
                      </p>
                      <div className="h-px w-12 bg-zinc-800 mx-auto" />
                      <p>
                        Our vision is to bridge the gap between worship and location, bringing the gospel 
                        to the hidden corners of Gwagwalada and beyond through the power of sound.
                      </p>
                    </div>
                  </header>

                  {/* Application Form */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 md:p-12">
                    <form action="https://formspree.io/f/YOUR_FORM_ID" method="POST" className="space-y-12">
                      
                      {/* Personal Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Full Name</label>
                          <input name="name" type="text" required className="w-full bg-transparent border-b border-zinc-800 py-2 outline-none focus:border-white transition-colors" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Email Address</label>
                          <input name="email" type="email" required className="w-full bg-transparent border-b border-zinc-800 py-2 outline-none focus:border-white transition-colors" />
                        </div>
                      </div>

                      {/* File Uploads with Validation */}
                      <div className="space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                          <div>
                            <p className="text-sm font-medium">Headshot / Photo</p>
                            <p className="text-[10px] text-zinc-500">Max 2MB (JPG, PNG)</p>
                          </div>
                          <input type="file" name="photo" accept="image/*" onChange={(e) => validateFile(e.target.files[0], 2)} className="text-xs text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/5 file:text-white hover:file:bg-white/10" />
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                          <div>
                            <p className="text-sm font-medium">Audio Demo</p>
                            <p className="text-[10px] text-zinc-500">Max 10MB (MP3, WAV)</p>
                          </div>
                          <input type="file" name="audio" accept="audio/*" onChange={(e) => validateFile(e.target.files[0], 10)} className="text-xs text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/5 file:text-white hover:file:bg-white/10" />
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                          <div>
                            <p className="text-sm font-medium">Video Audition</p>
                            <p className="text-[10px] text-zinc-500">Max 20MB (MP4)</p>
                          </div>
                          <input type="file" name="video" accept="video/*" onChange={(e) => validateFile(e.target.files[0], 20)} className="text-xs text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/5 file:text-white hover:file:bg-white/10" />
                        </div>
                      </div>

                      {/* Submit Button */}
                      <button type="submit" className="w-full py-4 rounded-full bg-white text-black text-xs font-black uppercase tracking-[0.3em] hover:bg-zinc-200 transition-all">
                        Submit Application
                      </button>
                    </form>
                  </div>
                </div>
              )
                )()}/>
                <Route path='/account' element={(()=>
                (user? (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                  
                  {/* Profile Header */}
                  <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 bg-white/[0.02] border border-white/5 p-8 rounded-3xl">
                    <div className="flex items-center gap-6">
                      <img 
                        src={user.photoURL} 
                        alt="Profile" 
                        className="w-20 h-20 rounded-full border-2 border-white/10 p-1"
                      />
                      <div>
                        <h2 className="text-3xl font-['Playfair_Display']">{user.displayName}</h2>
                        <p className="text-zinc-500 text-xs tracking-[0.2em] uppercase">{user.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="px-8 py-3 rounded-full border border-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                    >
                      Sign Out
                    </button>
                  </div>

                  {/* Dashboard Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Saved Events Card */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 flex flex-col h-full">
                      <div className="flex items-center gap-3 mb-8">
                        <Calendar className="text-zinc-500" size={20} />
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-black">Saved Events</h3>
                      </div>
                      
                      <div className="space-y-4 flex-1">
                        {/* Placeholder for real data mapping from Firebase */}
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                          <p className="text-sm font-medium">Waymakerz Acoustic</p>
                          <p className="text-[10px] text-zinc-500 uppercase mt-1">Jan 28 • UniAbuja Mini-Campus</p>
                        </div>
                        <p className="text-[10px] text-zinc-600 italic">More events will appear here once bookmarked.</p>
                      </div>
                    </div>

                    {/* Saved Music Card */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 flex flex-col h-full">
                      <div className="flex items-center gap-3 mb-8">
                        <Music className="text-zinc-500" size={20} />
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-black">Saved Music</h3>
                      </div>
                      
                      <div className="space-y-4 flex-1">
                        {/* Placeholder for real data mapping from Firebase */}
                        <div className="relative p-4 rounded-2xl bg-white/5 border border-white/5 flex justify-between items-center group">
                          <div>
                            <p className="text-sm font-medium">Waymaker Anthem</p>
                            <p className="text-[10px] text-zinc-500 uppercase mt-1">2025 Release</p>
                          </div>
                          
                          {/* The Play/Pause Logic for the Dashboard */}
                          <button 
                            onClick={() => {
                              // Find the track object from your 'music' array that matches this title
                              const track = music.find(m => m.title === "Waymaker Anthem");
                              if (track) togglePlay(track);
                            }}
                            className="p-3 rounded-full bg-white/5 text-zinc-400 hover:bg-white hover:text-black transition-all"
                          >
                            {playingTrack?.title === "Waymaker Anthem" ? (
                              <Pause size={14} fill="currentColor" />
                            ) : (
                              <Play size={14} fill="currentColor" className="ml-0.5" />
                            )}
                          </button>
                          
                          {/* Seek Bar for Saved Music */}
                          {playingTrack?.title === "Waymaker Anthem" && (
                            <div className="absolute bottom-0 left-0 right-0 px-4 pb-2 pt-3 bg-white/5 rounded-b-2xl border-t border-white/5 animate-in fade-in slide-in-from-bottom-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] text-zinc-500 font-mono">
                                  {Math.floor(audioRef.currentTime / 60)}:{Math.floor(audioRef.currentTime % 60).toString().padStart(2, '0')}
                                </span>

                                <input 
                                  type="range" 
                                  value={progress}
                                  onChange={handleSeek}
                                  className="flex-1 h-0.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white transition-all hover:h-1"
                                />

                                <span className="text-[8px] text-zinc-500 font-mono">
                                  {audioRef.duration ? `${Math.floor(audioRef.duration / 60)}:${Math.floor(audioRef.duration % 60).toString().padStart(2, '0')}` : '0:00'}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-600 italic">Your liked tracks will be stored here.</p>
                      </div>
                    </div>

                  </div>
                </div>
              ) : <Navigate to='/' replace/>)
                )()}/>
                <Route path='/dashboard' element={(() => {
                  const [isAdmin, setIsAdmin] = useState(false);
                  const [loginData, setLoginData] = useState({ user: '', pass: '' });
                  const [dashboardTab, setDashboardTab] = useState('events');
                  const [editEvents, setEditEvents] = useState([]);
                  const [editMusic, setEditMusic] = useState([]);

                  // 1. Fetch complete existing data when admin logs in
                  useEffect(() => {
                    if (isAdmin) {
                      const loadData = async () => {
                        try {
                          const eventsSnap = await get(ref(db, 'events'));
                          const musicSnap = await get(ref(db, 'music'));
                          // Prime the state with the exact keys from your DB
                          if (eventsSnap.exists()) setEditEvents(eventsSnap.val());
                          if (musicSnap.exists()) setEditMusic(musicSnap.val());
                        } catch (err) {
                          console.error("Data Load Error:", err);
                        }
                      };
                      loadData();
                    }
                  }, [isAdmin]);

                  const handlePost = async (path, data) => {
                    try {
                      await set(ref(db, path), data);
                      alert(`${path.toUpperCase()} updated successfully!`);
                    } catch (err) { 
                      console.error(err);
                      alert("Save failed"); 
                    }
                  };

                  const handleAdminLogin = async (e) => {
                    e.preventDefault();
                    try {
                      const snapshot = await get(ref(db, 'admin_controls/admin_99283'));
                      if (snapshot.exists()) {
                        const admin = snapshot.val();
                        const passMatch = bcrypt.compareSync(loginData.pass, admin.p);
                        if (loginData.user === admin.u && passMatch) {
                          setIsAdmin(true);
                        } else {
                          alert("Invalid credentials.");
                        }
                      }
                    } catch (err) {
                      console.error("Login error", err);
                    }
                  };

                  if (!isAdmin) {
                    return (
                      <div className="min-h-[60vh] flex items-center justify-center animate-in fade-in duration-700">
                        <form onSubmit={handleAdminLogin} className="w-full max-w-sm p-8 rounded-3xl bg-white/[0.02] border border-white/10 space-y-6">
                          <div className="text-center mb-8">
                            <h2 className="text-2xl font-['Playfair_Display']">Admin Access</h2>
                            <p className="text-zinc-500 text-[10px] uppercase tracking-widest mt-2">Identify yourself to continue</p>
                          </div>
                          <input 
                            type="text" 
                            placeholder="Username"
                            className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-white/30 transition-all text-white"
                            onChange={(e) => setLoginData({...loginData, user: e.target.value})}
                          />
                          <input 
                            type="password" 
                            placeholder="Password"
                            className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-white/30 transition-all text-white"
                            onChange={(e) => setLoginData({...loginData, pass: e.target.value})}
                          />
                          <button type="submit" className="w-full py-3 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 transition-all">
                            Enter Dashboard
                          </button>
                        </form>
                      </div>
                    );
                  }

                  return (
                    <div className="animate-in fade-in duration-1000 max-w-5xl mx-auto pb-20 px-4">
                      <header className="flex flex-col md:flex-row justify-between items-center md:items-end mb-8 border-b border-white/10 pb-6 gap-6">
                        <div>
                          <h2 className="text-3xl font-['Playfair_Display'] text-white text-center md:text-left">Admin Panel</h2>
                          <div className="flex gap-6 mt-4 justify-center md:justify-start">
                            <button onClick={() => setDashboardTab('events')} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${dashboardTab === 'events' ? 'text-white border-b border-white pb-1' : 'text-zinc-500'}`}>Events</button>
                            <button onClick={() => setDashboardTab('music')} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${dashboardTab === 'music' ? 'text-white border-b border-white pb-1' : 'text-zinc-500'}`}>Our Music</button>
                          </div>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                          <button 
                            onClick={() => handlePost(dashboardTab, dashboardTab === 'events' ? editEvents : editMusic)}
                            className="flex-1 md:flex-none px-8 py-3 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                          >
                            Update Live {dashboardTab}
                          </button>
                          <button onClick={() => setIsAdmin(false)} className="px-4 py-3 text-[10px] text-zinc-500 hover:text-white uppercase tracking-widest transition-colors">Logout</button>
                        </div>
                      </header>

                      {/* --- EVENTS EDITOR SECTION --- */}
                      {dashboardTab === 'events' && (
                        <div className="space-y-6">
                          <button 
                            onClick={() => setEditEvents([{ id: Date.now(), name: 'New Event', venue: '', time: '', duration: '', lat: '', lng: '' }, ...editEvents])}
                            className="w-full py-6 border-2 border-dashed border-white/10 rounded-3xl text-zinc-500 hover:border-white/30 hover:text-white transition-all flex items-center justify-center gap-2 group"
                          >
                            <span className="text-xl group-hover:scale-125 transition-transform">+</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest">Add New Event Entry</span>
                          </button>
                          
                          <div className="grid grid-cols-1 gap-4">
                            {editEvents.map((ev, idx) => (
                              <div key={ev.id} className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4 hover:border-white/10 transition-colors">
                                <div className="flex justify-between items-start">
                                  <span className="text-[10px] text-zinc-600 font-mono uppercase">Event #{idx + 1}</span>
                                  <button onClick={() => setEditEvents(editEvents.filter((_, i) => i !== idx))} className="text-[9px] text-red-500/50 hover:text-red-500 uppercase font-bold tracking-tighter transition-colors">Remove</button>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="space-y-1">
                                    <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Event Name</label>
                                    <input value={ev.name} onChange={e => {
                                      const newData = [...editEvents];
                                      newData[idx].name = e.target.value;
                                      setEditEvents(newData);
                                    }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-white font-['Playfair_Display'] outline-none focus:border-blue-500/50 transition-all" />
                                  </div>
                                  
                                  <div className="space-y-1">
                                    <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Venue Name</label>
                                    <input value={ev.venue} onChange={e => {
                                      const newData = [...editEvents];
                                      newData[idx].venue = e.target.value;
                                      setEditEvents(newData);
                                    }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-blue-500/50 transition-all" />
                                  </div>

                                  <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Time</label>
                                      <input value={ev.time} placeholder="e.g. 19:00" onChange={e => {
                                        const newData = [...editEvents];
                                        newData[idx].time = e.target.value;
                                        setEditEvents(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-white text-xs outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Duration</label>
                                      <input value={ev.duration} placeholder="e.g. 2 hours" onChange={e => {
                                        const newData = [...editEvents];
                                        newData[idx].duration = e.target.value;
                                        setEditEvents(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-white text-xs outline-none" />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Latitude</label>
                                      <input value={ev.lat} onChange={e => {
                                        const newData = [...editEvents];
                                        newData[idx].lat = e.target.value;
                                        setEditEvents(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-zinc-400 text-xs outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Longitude</label>
                                      <input value={ev.lng} onChange={e => {
                                        const newData = [...editEvents];
                                        newData[idx].lng = e.target.value;
                                        setEditEvents(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-zinc-400 text-xs outline-none" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* --- MUSIC EDITOR SECTION --- */}
                      {dashboardTab === 'music' && (
                        <div className="space-y-6">
                          <button 
                            onClick={() => setEditMusic([{ id: Date.now(), title: 'New Track', desc: '', url: '', year: new Date().getFullYear() }, ...editMusic])}
                            className="w-full py-6 border-2 border-dashed border-white/10 rounded-3xl text-zinc-500 hover:border-white/30 hover:text-white transition-all flex items-center justify-center gap-2 group"
                          >
                            <span className="text-xl group-hover:scale-125 transition-transform">+</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest">Add New Music Track</span>
                          </button>

                          <div className="grid grid-cols-1 gap-4">
                            {editMusic.map((m, idx) => (
                              <div key={m.id} className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4 hover:border-white/10 transition-colors">
                                <div className="flex justify-between items-start">
                                  <span className="text-[10px] text-zinc-600 font-mono uppercase">Track #{idx + 1}</span>
                                  <button onClick={() => setEditMusic(editMusic.filter((_, i) => i !== idx))} className="text-[9px] text-red-500/50 hover:text-red-500 uppercase font-bold tracking-tighter transition-colors">Remove</button>
                                </div>

                                <div className="space-y-4">
                                  <div className="space-y-1">
                                    <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Song Title</label>
                                    <input value={m.title} onChange={e => {
                                      const newData = [...editMusic];
                                      newData[idx].title = e.target.value;
                                      setEditMusic(newData);
                                    }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-white font-['Playfair_Display'] outline-none focus:border-blue-500/50 transition-all" />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Short Description</label>
                                    <textarea value={m.desc} rows="2" onChange={e => {
                                      const newData = [...editMusic];
                                      newData[idx].desc = e.target.value;
                                      setEditMusic(newData);
                                    }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-zinc-400 text-xs outline-none focus:border-blue-500/50 transition-all resize-none" />
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Audio File URL</label>
                                      <input value={m.url} placeholder="https://..." onChange={e => {
                                        const newData = [...editMusic];
                                        newData[idx].url = e.target.value;
                                        setEditMusic(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-blue-400 text-[10px] outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase text-zinc-500 tracking-widest ml-1">Release Year</label>
                                      <input value={m.year} onChange={e => {
                                        const newData = [...editMusic];
                                        newData[idx].year = e.target.value;
                                        setEditMusic(newData);
                                      }} className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-zinc-400 text-xs outline-none" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}/>
              </Routes>
              {activeTab === 'home' && null}
              {/* --- EVENTS PAGE SECTION --- */}
              {/* --- EVENTS PAGE SECTION --- */}
              {activeTab === 'events' && null}
              {/* --- OUR MUSIC PAGE SECTION --- */}
              {activeTab === 'our music' && null}
              {/* --- BECOME A SINGER PAGE SECTION --- */}
              {activeTab === 'become a singer' && null}
              {/* --- MY ACCOUNT PAGE SECTION --- */}
              {activeTab === 'account' && null}
        </div>
      </main>

    </div>
  );
}