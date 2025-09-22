(function(){
  // Thrivestack SDK loader and analytics helpers
  const Analytics = {
    ready: false,
    init(){
      // If script tag already present in head (added in HTML), hook load and/or mark ready
      const existing = document.querySelector('script[src*="thrivestack"]');
      if (existing) {
        if (existing.addEventListener) existing.addEventListener('load', () => { this.ready = true; this.page(); });
        if (window.thrivestack) { this.ready = true; setTimeout(() => this.page(), 0); }
        return;
      }
      // Fallback: dynamic inject (in case HTML missed it)
      const s = document.createElement('script');
      s.src = 'thrivestack.development.min.js';
      s.setAttribute('api-key', 'PTfnNjQUn3aqV3KtCI0dlO6FMEK3pfrA+IKmd7Zhe3Y=');
      s.setAttribute('source', 'marketing,product');
      s.onload = () => { this.ready = true; this.page(); };
      document.head.appendChild(s);
    },
    page(props={}){
      try { window.thrivestack?.track?.('page_view', { url: location.href, path: location.pathname, title: document.title, ...props }); } catch {}
    },
    event(name, props={}){
      try { window.thrivestack?.track?.(name, props); } catch {}
    },
    feature(featureName, extraProps={}){
      try {
        const userId = this.getUserId();
        const payload = [{
          event_name: 'feature_used',
          properties: {
            feature_name: featureName,
            user_role: 'user',
            ...extraProps
          },
          user_id: userId,
          timestamp: new Date().toISOString(),
          context: {
            group_id: 'music_app_users'
          }
        }];
        
        if (window.thriveStack && typeof window.thriveStack.track === 'function') {
          window.thriveStack.track(payload);
        } else if (window.thrivestack && typeof window.thrivestack.track === 'function') {
          window.thrivestack.track('feature_used', { 
            feature_name: featureName, 
            user_role: 'user',
            user_id: userId,
            timestamp: payload[0].timestamp,
            group_id: 'music_app_users',
            ...extraProps 
          });
        }
      } catch {}
    },
    getUserId(){
      try {
        const stored = localStorage.getItem('demo_user_id');
        if (stored) return stored;
        const id = crypto.randomUUID();
        localStorage.setItem('demo_user_id', id);
        return id;
      } catch { return '18f716ac-37a4-464f-adb7-3cc30032308c'; }
    }
  };
  const D = () => window.AppData;
  const qs = (sel, el=document) => el.querySelector(sel);
  const qsa = (sel, el=document) => Array.from(el.querySelectorAll(sel));
  const fmt = secs => {
    if (!isFinite(secs)) return '0:00';
    secs = Math.max(0, Math.floor(secs));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2,'0')}`;
  };
  const getParam = key => new URLSearchParams(location.search).get(key);

  const findArtist = id => D().artists.find(a => a.id === id);
  const findAlbum = id => D().albums.find(a => a.id === id);
  const findSong = id => D().songs.find(s => s.id === id);
  const findPlaylist = id => D().playlists.find(p => p.id === id);

  const songsForArtist = artistId => D().songs.filter(s => s.artistId === artistId);
  const albumsForArtist = artistId => D().albums.filter(a => a.artistId === artistId);
  const songsForAlbum = albumId => D().songs.filter(s => s.albumId === albumId);

  const songsForPlaylist = playlist => playlist.songIds.map(findSong).filter(Boolean);

  const img = (src, cls='') => `<img class="${cls}" src="${src}" alt="" />`;

  function card({image, title, sub, href, playSongId}){
    return `
      <div class="card" onclick="Analytics.feature('card_click', { card_title: '${title}', destination: '${href}' })">
        <a href="${href}"><img class="card-media" src="${image}" alt="${title}" /></a>
        <div class="card-body">
          <div class="card-title">${title}</div>
          <div class="card-sub">${sub || ''}</div>
        </div>
        <div class="card-actions">
          ${playSongId ? `<button class="play-badge" data-song-id="${playSongId}">▶ Play</button>` : ''}
        </div>
      </div>`;
  }

  function songRow(song, index) {
    const artist = findArtist(song.artistId);
    return `
      <div class="song-row" data-song-id="${song.id}">
        <div class="song-idx">${index+1}</div>
        <div>
          <div class="song-title">${song.title}</div>
          <div class="song-artist">${artist ? artist.name : ''}</div>
        </div>
        <div class="song-dur">${fmt(song.duration)}</div>
        <div class="song-play"><button class="play-btn" data-song-id="${song.id}">Play</button></div>
      </div>`;
  }

  const AppPlayer = {
    audio: new Audio(),
    queue: [],
    currentIndex: -1,
    els: {},

    init(){
      this.els = {
        cover: qs('#player-cover'),
        title: qs('#player-title'),
        artist: qs('#player-artist'),
        play: qs('#player-play'),
        prev: qs('#player-prev'),
        next: qs('#player-next'),
        current: qs('#player-current'),
        duration: qs('#player-duration'),
        seek: qs('#player-seek'),
        volume: qs('#player-volume')
      };
      const a = this.audio;
      a.preload = 'metadata';
      a.volume = parseFloat(this.els.volume?.value ?? '0.8');

      a.addEventListener('timeupdate', () => this.onTime());
      a.addEventListener('loadedmetadata', () => this.onMeta());
      a.addEventListener('ended', () => { 
        Analytics.event('player_end', this.current() || {}); 
        Analytics.feature('music_playback_complete', { song_id: this.current()?.id, song_title: this.current()?.title });
        this.next(); 
      });
      a.addEventListener('play', () => { 
        Analytics.event('player_play', this.current() || {}); 
        Analytics.event('button_click', { component: 'autoplay_or_resume', action: 'play', songId: this.current()?.id });
        Analytics.feature('music_playback_start', { song_id: this.current()?.id, song_title: this.current()?.title });
      });
      a.addEventListener('pause', () => { 
        Analytics.event('player_pause', this.current() || {}); 
        Analytics.event('button_click', { component: 'player_pause', action: 'pause', songId: this.current()?.id });
        Analytics.feature('music_playback_pause', { song_id: this.current()?.id, song_title: this.current()?.title });
      });

      this.els.play?.addEventListener('click', () => {
        const willAction = this.audio.paused ? 'play' : 'pause';
        Analytics.event('button_click', { component: 'player_play_toggle', action: willAction });
        Analytics.event('player_click_play_toggle');
        Analytics.feature('player_control_toggle', { action: willAction, song_id: this.current()?.id });
        this.toggle();
      });
      this.els.prev?.addEventListener('click', () => { 
        Analytics.event('button_click', { component: 'player_prev', action: 'prev', songId: this.current()?.id }); 
        Analytics.event('player_click_prev'); 
        Analytics.feature('player_control_previous', { current_song_id: this.current()?.id });
        this.prev(); 
      });
      this.els.next?.addEventListener('click', () => { 
        Analytics.event('button_click', { component: 'player_next', action: 'next', songId: this.current()?.id }); 
        Analytics.event('player_click_next'); 
        Analytics.feature('player_control_next', { current_song_id: this.current()?.id });
        this.next(); 
      });
      this.els.seek?.addEventListener('input', (e) => { 
        const percent = parseFloat(e.target.value);
        Analytics.event('player_seek', { percent }); 
        Analytics.feature('player_control_seek', { seek_percent: percent, song_id: this.current()?.id });
        this.seekTo(percent); 
      });
      this.els.volume?.addEventListener('input', (e) => { 
        const v = parseFloat(e.target.value); 
        a.volume = v; 
        Analytics.event('player_volume', { volume: v }); 
        Analytics.feature('player_control_volume', { volume_level: v });
      });
    },

    setQueue(songs, startIndex=0){
      this.queue = songs.slice();
      this.currentIndex = startIndex;
      this.loadCurrent(true);
    },

    playSongById(songId, queue) {
      const idx = (queue || this.queue).findIndex(s => s.id === songId);
      const list = queue || this.queue;
      if (idx >= 0 && list.length) {
        this.queue = list.slice();
        this.currentIndex = idx;
        this.loadCurrent(true);
      }
    },

    current(){ return this.queue[this.currentIndex]; },

    loadCurrent(autoplay=false){
      const s = this.current();
      if (!s) return;
      const artist = findArtist(s.artistId);
      const album = findAlbum(s.albumId);
      this.audio.src = s.audioUrl;
      this.els.cover && (this.els.cover.src = album?.image || '');
      if (this.els.title) this.els.title.textContent = s.title;
      if (this.els.artist) this.els.artist.textContent = artist?.name || '';
      if (autoplay) this.audio.play();
      this.refreshPlayButton();
      Analytics.event('player_song_loaded', { songId: s.id, title: s.title, artist: artist?.name, album: album?.title });
    },

    refreshPlayButton(){
      if (!this.els.play) return;
      this.els.play.textContent = this.audio.paused ? '▶️' : '⏸️';
    },

    toggle(){
      if (this.audio.paused) this.audio.play(); else this.audio.pause();
      this.refreshPlayButton();
    },

    next(){
      if (!this.queue.length) return;
      this.currentIndex = (this.currentIndex + 1) % this.queue.length;
      this.loadCurrent(true);
    },

    prev(){
      if (!this.queue.length) return;
      this.currentIndex = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
      this.loadCurrent(true);
    },

    onTime(){
      const c = this.audio.currentTime || 0;
      const d = this.audio.duration || 0;
      if (this.els.current) this.els.current.textContent = fmt(c);
      if (this.els.duration) this.els.duration.textContent = fmt(d);
      if (this.els.seek) this.els.seek.value = d ? String((c/d)*100) : '0';
    },

    onMeta(){
      const d = this.audio.duration || 0;
      if (this.els.duration) this.els.duration.textContent = fmt(d);
    },

    seekTo(percent){
      const d = this.audio.duration || 0;
      if (!d) return;
      const t = (percent/100) * d;
      this.audio.currentTime = t;
    }
  };

  function bindSongPlayClicks(container, queue){
    qsa('[data-song-id]', container).forEach(el => {
      el.addEventListener('click', (e) => {
        const id = el.getAttribute('data-song-id');
        if (!id) return;
        const idx = queue.findIndex(s => s.id === id);
        const song = queue[idx];
        Analytics.event('button_click', { component: 'song_play', action: 'play', songId: id, index: idx });
        Analytics.event('song_card_play_click', { songId: id, index: idx });
        Analytics.feature('song_selection', { 
          song_id: id, 
          song_title: song?.title, 
          artist_id: song?.artistId,
          album_id: song?.albumId,
          queue_position: idx,
          queue_length: queue.length 
        });
        AppPlayer.setQueue(queue, Math.max(0, idx));
      });
    });
  }

  // Page initializers
  function initHome(){
    const featuredWrap = qs('#home-featured-playlists');
    const newReleasesWrap = qs('#home-new-releases');
    const artistsWrap = qs('#home-trending-artists');

    if (featuredWrap){
      featuredWrap.innerHTML = D().playlists.slice(0,6).map(p => {
        const songs = songsForPlaylist(p);
        const first = songs[0]?.id;
        return card({ image: p.image, title: p.name, sub: p.description, href: `playlist.html?id=${p.id}` , playSongId: first});
      }).join('');
      bindSongPlayClicks(featuredWrap, songsForPlaylist(D().playlists[0]));
    }

    if (newReleasesWrap){
      const sorted = D().albums.slice().sort((a,b) => b.year - a.year).slice(0,8);
      newReleasesWrap.innerHTML = sorted.map(al => {
        const first = songsForAlbum(al.id)[0]?.id;
        const artist = findArtist(al.artistId);
        return card({ image: al.image, title: al.title, sub: `${artist?.name || ''} • ${al.year}`, href: `album.html?id=${al.id}`, playSongId: first });
      }).join('');
      // default queue: the first album's songs
      if (sorted[0]) bindSongPlayClicks(newReleasesWrap, songsForAlbum(sorted[0].id));
    }

    if (artistsWrap){
      const arr = D().artists.slice(0,8);
      artistsWrap.innerHTML = arr.map(ar => card({ image: ar.image, title: ar.name, sub: 'Artist', href: `artist.html?id=${ar.id}` })).join('');
    }
  }

  function initArtists(){
    const wrap = qs('#artists-grid');
    if (!wrap) return;
    wrap.innerHTML = D().artists.map(ar => card({ image: ar.image, title: ar.name, sub: 'Artist', href: `artist.html?id=${ar.id}` })).join('');
  }

  function initArtistDetail(){
    const id = getParam('id');
    const ar = findArtist(id);
    if (!ar) return;

    qs('#artist-image').src = ar.image;
    qs('#artist-name').textContent = ar.name;
    qs('#artist-bio').textContent = ar.bio;

    const albumsGrid = qs('#artist-albums');
    const albums = albumsForArtist(ar.id);
    albumsGrid.innerHTML = albums.map(al => card({ image: al.image, title: al.title, sub: `${al.year}`, href: `album.html?id=${al.id}`, playSongId: songsForAlbum(al.id)[0]?.id })).join('');

    const songsWrap = qs('#artist-songs');
    const songs = songsForArtist(ar.id);
    songsWrap.innerHTML = songs.map((s, i) => songRow(s, i)).join('');

    bindSongPlayClicks(songsWrap, songs);
    bindSongPlayClicks(albumsGrid, songsForAlbum(albums[0]?.id || ''));

    qs('#artist-play').addEventListener('click', () => { 
      Analytics.event('button_click', { component: 'artist_play_all', action: 'play', artistId: ar.id }); 
      Analytics.feature('artist_play_all', { artist_id: ar.id, artist_name: ar.name, song_count: songs.length });
      AppPlayer.setQueue(songs, 0); 
    });
  }

  function initAlbums(){
    const wrap = qs('#albums-grid');
    if (!wrap) return;
    wrap.innerHTML = D().albums.map(al => {
      const artist = findArtist(al.artistId);
      const first = songsForAlbum(al.id)[0]?.id;
      return card({ image: al.image, title: al.title, sub: `${artist?.name || ''} • ${al.year}`, href: `album.html?id=${al.id}`, playSongId: first });
    }).join('');
    // default bind to first album's songs
    if (D().albums[0]) bindSongPlayClicks(wrap, songsForAlbum(D().albums[0].id));
  }

  function initAlbumDetail(){
    const id = getParam('id');
    const al = findAlbum(id);
    if (!al) return;

    const artist = findArtist(al.artistId);
    qs('#album-image').src = al.image;
    qs('#album-title').textContent = al.title;
    qs('#album-year').textContent = al.year;
    const artistLink = qs('#album-artist-link');
    artistLink.textContent = artist?.name || '';
    artistLink.href = `artist.html?id=${artist?.id}`;

    const songs = songsForAlbum(al.id);
    const wrap = qs('#album-tracks');
    wrap.innerHTML = songs.map((s,i) => songRow(s,i)).join('');
    bindSongPlayClicks(wrap, songs);
    qs('#album-play').addEventListener('click', () => { 
      Analytics.event('button_click', { component: 'album_play_all', action: 'play', albumId: al.id }); 
      Analytics.feature('album_play_all', { album_id: al.id, album_title: al.title, artist_id: al.artistId, song_count: songs.length });
      AppPlayer.setQueue(songs, 0); 
    });
  }

  function initPlaylists(){
    const wrap = qs('#playlists-grid');
    if (!wrap) return;
    wrap.innerHTML = D().playlists.map(p => {
      const count = p.songIds.length;
      const first = p.songIds[0];
      return card({ image: p.image, title: p.name, sub: `${count} tracks`, href: `playlist.html?id=${p.id}`, playSongId: first });
    }).join('');
    if (D().playlists[0]) bindSongPlayClicks(wrap, songsForPlaylist(D().playlists[0]));
  }

  function initPlaylistDetail(){
    const id = getParam('id');
    const pl = findPlaylist(id);
    if (!pl) return;

    const songs = songsForPlaylist(pl);
    qs('#playlist-image').src = pl.image;
    qs('#playlist-title').textContent = pl.name;
    qs('#playlist-desc').textContent = pl.description || '';

    const wrap = qs('#playlist-tracks');
    wrap.innerHTML = songs.map((s,i) => songRow(s,i)).join('');
    bindSongPlayClicks(wrap, songs);
    qs('#playlist-play').addEventListener('click', () => { 
      Analytics.event('button_click', { component: 'playlist_play_all', action: 'play', playlistId: pl.id }); 
      Analytics.feature('playlist_play_all', { playlist_id: pl.id, playlist_name: pl.name, song_count: songs.length });
      AppPlayer.setQueue(songs, 0); 
    });
  }

  function initSearch(){
    const input = qs('#search-input');
    const songsWrap = qs('#search-songs');
    const artistsWrap = qs('#search-artists');
    const albumsWrap = qs('#search-albums');

    const run = () => {
      const q = (input.value || '').toLowerCase().trim();
      const songs = D().songs.filter(s => s.title.toLowerCase().includes(q) || findArtist(s.artistId)?.name.toLowerCase().includes(q));
      const artists = D().artists.filter(a => a.name.toLowerCase().includes(q));
      const albums = D().albums.filter(al => al.title.toLowerCase().includes(q) || findArtist(al.artistId)?.name.toLowerCase().includes(q));

      songsWrap.innerHTML = songs.map((s,i) => songRow(s,i)).join('') || '<div class="song-row"><div></div><div>No songs</div><div></div><div></div></div>';
      artistsWrap.innerHTML = artists.map(a => card({ image: a.image, title: a.name, sub: 'Artist', href: `artist.html?id=${a.id}` })).join('');
      albumsWrap.innerHTML = albums.map(al => card({ image: al.image, title: al.title, sub: `${findArtist(al.artistId)?.name || ''} • ${al.year}`, href: `album.html?id=${al.id}`, playSongId: songsForAlbum(al.id)[0]?.id })).join('');

      bindSongPlayClicks(songsWrap, songs);
      if (albums[0]) bindSongPlayClicks(albumsWrap, songsForAlbum(albums[0].id));
    };

    input.addEventListener('input', () => { 
      const query = input.value;
      Analytics.event('search_input', { query }); 
      Analytics.feature('search_query', { 
        query: query, 
        query_length: query.length,
        has_results: query.trim().length > 0 
      });
      run(); 
    });
    run();
  }

  document.addEventListener('DOMContentLoaded', () => {
    Analytics.init();
    AppPlayer.init();
    // Track nav link clicks
    Array.from(document.querySelectorAll('.nav .nav-link')).forEach((link) => {
      link.addEventListener('click', () => {
        try {
          const href = link.getAttribute('href');
          const label = (link.textContent || '').trim();
          Analytics.event('button_click', { component: 'nav_link', action: 'navigate', href, label });
          Analytics.feature('navigation', { 
            destination: href, 
            destination_name: label,
            source_page: document.body.dataset.page 
          });
        } catch {}
      });
    });
    const page = document.body.dataset.page;
    if (page === 'home') initHome();
    if (page === 'artists') initArtists();
    if (page === 'artist-detail') initArtistDetail();
    if (page === 'albums') initAlbums();
    if (page === 'album-detail') initAlbumDetail();
    if (page === 'playlists') initPlaylists();
    if (page === 'playlist-detail') initPlaylistDetail();
    if (page === 'search') initSearch();
    Analytics.page({ page });
    Analytics.feature('page_visit', { page_name: page, page_title: document.title });
  });
})();
