// The songs on the Music page, in order. The app's own song comes first. After it the songs go from
// hurting, to resting, to getting strong, to helping the next one. To add one:
//   1. Put the MP3 in assets/songs/, named like the id: a-new-song.mp3
//   2. Put a wide picture (1120 by 630) in assets/covers/ with the same name: a-new-song.jpg
//   3. Copy a { ... } block below to its place in the order, and change it
//   4. Run node build.mjs
const HURTING = 'For when you’re hurting';
const RESTING = 'For when you need rest';
const STRONG = 'For getting your strength back';
const HELPING = 'For helping the next one';

export const songs = [
  {
    id: 'under-his-cover', file: 'under-his-cover-there-is-room-for-you', name: 'Under His Cover', length: '3:42', hue: 'violet', part: 'The app’s own song',
    about: 'There is room for you. For when the night feels long and you don’t know what to do. This is the one that shows you around.',
    verse: 'Psalm 91:4',
    link: ['/#app-song', 'Follow it around the app']
  },
  {
    id: 'fine-on-the-outside', name: 'Fine on the Outside', length: '3:57', hue: 'rose', part: HURTING,
    about: 'For anybody who shakes every hand, says “I’m doing good,” and isn’t. You don’t have to be polished for Him to come in and sit down with you.',
    verse: '1 Samuel 16:7'
  },
  {
    id: 'jesus-our-comfort', name: 'Jesus, Our Comfort', length: '3:48', hue: 'steel', part: HURTING,
    about: 'For a heavy day, when you can’t find the words to carry on. He stays beside you, and He won’t let you go.',
    verse: '2 Corinthians 1:3'
  },
  {
    id: 'breathe-child', name: 'Breathe, Child', length: '3:34', hue: 'blue', part: RESTING,
    about: 'A slow one for the end of the day. Lay it down, let your shoulders settle, and rest. You don’t have to fix the night.',
    verse: 'Psalm 46:10',
    link: ['/take-a-breath', 'Take a slow breath with it']
  },
  {
    id: 'there-is-room', name: 'There Is Room', length: '3:57', hue: 'gold', part: RESTING,
    about: 'For the weary heart. You don’t have to find the perfect words. Come as you are, and rest a while.',
    verse: 'Matthew 11:28'
  },
  {
    id: 'clean-the-inside', name: 'Clean the Inside', length: '4:58', hue: 'teal', part: STRONG,
    about: 'A prayer that comes out of Matthew 23. It asks God to change the heart, not just how things look, and to start with me.',
    verse: 'Psalm 51:10'
  },
  {
    id: 'stand-in-the-light', name: 'Stand in the Light', length: '4:02', hue: 'gold', part: STRONG,
    about: 'The armor of God, put to music. Truth around you, faith held tight, and peace for your steps.',
    verse: 'Psalm 27:1',
    link: ['/armor-of-god', 'See the armor of God, piece by piece']
  },
  {
    id: 'i-lift-my-hands-to-thee', name: 'I Lift My Hands to Thee', length: '4:19', hue: 'green', part: STRONG,
    about: 'For a weary morning when the road is hard to see. Lift your head, lift your hands, and ask Him for faith for one more step.',
    verse: 'Psalm 143:6'
  },
  {
    id: 'cover-those-sins', name: 'Cover Those Sins', length: '2:10', hue: 'rose', part: HELPING,
    about: 'A song about charity, the kind of love that lifts somebody up when they’re down and covers what they got wrong.',
    verse: '1 Peter 4:8'
  },
  {
    id: 'reach-back', name: 'Reach Back', length: '2:35', hue: 'coral', part: HELPING,
    about: 'Somebody held up a light until you could see the road. Now you know the way, and somebody back there needs your hand.',
    verse: 'Isaiah 41:10',
    link: ['/#reach-back', 'Read “Reach Back for the Next One”']
  }
];
