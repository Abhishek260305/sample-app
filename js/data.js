(function(){
  const artists = [
    { id: 'a1', name: 'Neon Skyline', image: 'https://picsum.photos/seed/neonsky/600/600', bio: 'Synth-driven, late-night city pop with melancholic hooks.' },
    { id: 'a2', name: 'Desert Bloom', image: 'https://picsum.photos/seed/desertbloom/600/600', bio: 'Sun-baked indie rock with jangly guitars and warm harmonies.' },
    { id: 'a3', name: 'Midnight Relay', image: 'https://picsum.photos/seed/midrelay/600/600', bio: 'Electronic duo exploring analog textures and nocturnal beats.' },
    { id: 'a4', name: 'Paper Trails', image: 'https://picsum.photos/seed/papertrails/600/600', bio: 'Acoustic storytelling with intimate arrangements and vivid lyrics.' }
  ];

  const albums = [
    { id: 'al1', title: 'Glass Towers', image: 'https://picsum.photos/seed/glasstowers/600/600', artistId: 'a1', year: 2024 },
    { id: 'al2', title: 'Cactus Roads', image: 'https://picsum.photos/seed/cactusroads/600/600', artistId: 'a2', year: 2023 },
    { id: 'al3', title: 'Nocturne Lines', image: 'https://picsum.photos/seed/nocturnelines/600/600', artistId: 'a3', year: 2022 },
    { id: 'al4', title: 'Letters Home', image: 'https://picsum.photos/seed/lettershome/600/600', artistId: 'a4', year: 2021 },
    { id: 'al5', title: 'Overpass Dreams', image: 'https://picsum.photos/seed/overpass/600/600', artistId: 'a1', year: 2020 }
  ];

  const sampleClips = [
    'https://samplelib.com/lib/preview/mp3/sample-3s.mp3',
    'https://samplelib.com/lib/preview/mp3/sample-6s.mp3',
    'https://samplelib.com/lib/preview/mp3/sample-9s.mp3',
    'https://samplelib.com/lib/preview/mp3/sample-12s.mp3'
  ];

  const songs = [
    { id: 's1', title: 'Arc Light', duration: 192, audioUrl: sampleClips[3], albumId: 'al1', artistId: 'a1' },
    { id: 's2', title: 'Skyline Driver', duration: 214, audioUrl: sampleClips[2], albumId: 'al1', artistId: 'a1' },
    { id: 's3', title: 'Chrome Heart', duration: 208, audioUrl: sampleClips[1], albumId: 'al1', artistId: 'a1' },

    { id: 's4', title: 'Dust & Echoes', duration: 202, audioUrl: sampleClips[0], albumId: 'al2', artistId: 'a2' },
    { id: 's5', title: 'Mirage Parade', duration: 236, audioUrl: sampleClips[2], albumId: 'al2', artistId: 'a2' },
    { id: 's6', title: 'Oasis Lights', duration: 225, audioUrl: sampleClips[1], albumId: 'al2', artistId: 'a2' },

    { id: 's7', title: 'Blue Hour', duration: 205, audioUrl: sampleClips[3], albumId: 'al3', artistId: 'a3' },
    { id: 's8', title: 'Analog Dreams', duration: 242, audioUrl: sampleClips[2], albumId: 'al3', artistId: 'a3' },
    { id: 's9', title: 'Relay Race', duration: 218, audioUrl: sampleClips[0], albumId: 'al3', artistId: 'a3' },

    { id: 's10', title: 'Paper Boats', duration: 198, audioUrl: sampleClips[1], albumId: 'al4', artistId: 'a4' },
    { id: 's11', title: 'Postmark', duration: 207, audioUrl: sampleClips[2], albumId: 'al4', artistId: 'a4' },
    { id: 's12', title: 'Ink & Air', duration: 231, audioUrl: sampleClips[3], albumId: 'al4', artistId: 'a4' },

    { id: 's13', title: 'Neon Rain', duration: 213, audioUrl: sampleClips[3], albumId: 'al5', artistId: 'a1' },
    { id: 's14', title: 'Night Bus', duration: 227, audioUrl: sampleClips[1], albumId: 'al5', artistId: 'a1' },
    { id: 's15', title: 'Vapor Trails', duration: 221, audioUrl: sampleClips[2], albumId: 'al5', artistId: 'a1' }
  ];

  const playlists = [
    { id: 'p1', name: 'Focus Flow', description: 'Ambient electronica for deep work.', image: 'https://picsum.photos/seed/focus/600/600', songIds: ['s7','s8','s9','s1','s3'] },
    { id: 'p2', name: 'Weekend Drive', description: 'Feel-good indie for open roads.', image: 'https://picsum.photos/seed/drive/600/600', songIds: ['s4','s5','s6','s10'] },
    { id: 'p3', name: 'Acoustic Mornings', description: 'Gentle acoustic to start your day.', image: 'https://picsum.photos/seed/morning/600/600', songIds: ['s10','s11','s12','s4'] }
  ];

  window.AppData = {
    artists,
    albums,
    songs,
    playlists
  };
})();
