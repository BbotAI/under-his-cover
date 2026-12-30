// The songs on the Music page, in order. To add one:
//   1. Put the MP3 in assets/songs/, named like the id: a-new-song.mp3
//   2. Copy a { ... } block below and change it. A square picture (cover) is optional.
//   3. Run node build.mjs
export const songs = [
  {
    id: 'under-his-cover', name: 'Under His Cover', length: '4:27', hue: 'violet', cover: 'assets/songs/under-his-cover.jpg',
    about: 'The app’s own song, for when the road is hard and you don’t know what to do. This is the one that shows you around.',
    verse: 'Psalm 91:4',
    link: ['/#app-song', 'Follow it around the app']
  },
  {
    id: 'there-is-room', name: 'There Is Room', length: '3:57', hue: 'gold', cover: 'assets/songs/there-is-room.jpg',
    about: 'For the weary heart. You don’t have to find the perfect words. Come as you are, and rest a while.',
    verse: 'Matthew 11:28'
  },
  {
    id: 'clean-the-inside', name: 'Clean the Inside', length: '4:58', hue: 'teal',
    about: 'A prayer that comes out of Matthew 23. It asks God to change the heart, not just how things look, and to start with me.',
    verse: 'Psalm 51:10'
  },
  {
    id: 'cover-those-sins', name: 'Cover Those Sins', length: '2:10', hue: 'rose',
    about: 'A song about charity, the kind of love that lifts somebody up when they’re down and covers what they got wrong.',
    verse: '1 Peter 4:8'
  }
];
