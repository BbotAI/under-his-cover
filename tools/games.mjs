// Know the Verse and Missing Word: verses from around the site. (Psalm 91 and the armor have their own
// lists in psalm-armor.mjs, and the whole Bible is in bible.mjs.) One line each:
// reference | the word left out | three wrong words | where the ending starts
// The verse itself comes from verses.json. The build stops if a word or an ending isn't in it.
export const games = `
Matthew 11:28 | rest | gold, bread, time | and I will give
Psalm 56:3 | trust | hide, doubt, sleep | I will trust
2 Timothy 1:7 | fear | joy, rest, faith | but of power
1 Peter 5:7 | care | money, luggage, pride | for he careth
Psalm 94:19 | comforts | gardens, rivers, thunders | thy comforts
Psalm 34:18 | broken | merry, golden, sleeping | and saveth such
Matthew 5:4 | comforted | forgotten, hurried, scattered | for they shall be
Philippians 4:19 | need | pride, barns, neighbours | according to his
John 8:36 | Son | Judge, Captain, Emperor | ye shall be free
Psalm 27:10 | forsake | feed, visit, teach | then the LORD
Psalm 37:24 | hand | horse, sword, cloud | for the LORD upholdeth
Psalm 118:6 | side | mountain, throne, ship | what can man
Psalm 73:26 | strength | sorrow, shadow, weight | but God is the
Isaiah 26:3 | peace | silence, health, weather | because he trusteth
2 Corinthians 5:17 | creature | stranger, shepherd, soldier | old things are
Isaiah 40:31 | eagles | sparrows, camels, bees | they shall run
Romans 10:13 | saved | crowned, wealthy, surprised | shall be saved
Isaiah 43:19 | desert | palace, harbour, market | I will even make
Psalm 119:11 | hid | sold, painted, lost | that I might
Psalm 121:2 | help | bread, song, gold | which made
Proverbs 16:24 | honeycomb | orchard, evening, ornament | sweet to the
John 8:32 | know | buy, forget, borrow | and the truth shall
John 16:33 | overcome | painted, measured, forgotten | but be of good
Psalm 28:7 | song | sword, silver, sandals | therefore my heart
Joshua 1:9 | courage | manners, height, fortune | for the LORD thy God
Psalm 27:1 | light | brother, harvest, tent | of whom shall
Psalm 34:4 | fears | sheep, debts, cousins | and delivered me
John 14:27 | troubled | thirsty, joyful, open | Let not your heart
Psalm 4:8 | sleep | run, plant, shout | for thou, LORD
Psalm 55:22 | burden | net, seed, shadow | he shall never suffer
Psalm 61:2 | rock | river, city, field | lead me to
Psalm 56:8 | bottle | basket, river, tent | are they not
Psalm 147:3 | wounds | sandals, sheaves, letters | and bindeth up
Psalm 23:4 | valley | garden, market, doorway | for thou art with me
Matthew 6:26 | fowls | fish, lions, stars | Are ye not much
Galatians 6:2 | burdens | names, houses, songs | and so fulfil
Proverbs 24:16 | seven | two, forty, ninety | but the wicked
Galatians 5:1 | liberty | silence, sorrow, palace | and be not entangled
John 14:18 | comfortless | hungry, barefoot, silent | I will come
Micah 7:8 | arise | sleep, wander, hide | when I sit in
Proverbs 29:18 | vision | bread, music, harvest | but he that keepeth
Hebrews 11:1 | faith | gold, sleep, anger | the evidence of
Philippians 4:13 | things | sums, dances, voyages | through Christ
Proverbs 16:3 | works | shoes, sheep, letters | and thy thoughts
Galatians 6:9 | weary | cheerful, early, quiet | for in due season
Psalm 139:14 | wonderfully | quickly, quietly, barely | marvellous are
Ephesians 2:10 | workmanship | neighbours, musicians, servants | which God hath before
Psalm 118:24 | rejoice | complain, hurry, hide | we will rejoice
Psalm 5:3 | voice | trumpet, song, letter | in the morning will
Proverbs 18:21 | tongue | river, sword, king | and they that love
Proverbs 4:23 | heart | purse, garden, cattle | for out of it
Proverbs 30:5 | pure | heavy, hidden, brief | he is a shield
Matthew 4:4 | bread | silver, music, fire | but by every word
James 4:7 | devil | rain, dog, crowd | Resist the devil
Romans 5:8 | sinners | shepherds, children, fishermen | Christ died
Romans 6:23 | gift | price, echo, shadow | but the gift
1 John 1:9 | confess | hide, count, paint | and to cleanse
Isaiah 1:18 | snow | milk, clouds, linen | though they be red
Job 33:4 | breath | hand, garden, trumpet | and the breath
Psalm 46:10 | still | early, tall, merry | I will be exalted among
Matthew 6:33 | kingdom | treasure, harvest, village | and all these things
Psalm 46:1 | refuge | memory, orchard, visitor | a very present
Psalm 30:5 | joy | rain, bread, thunder | weeping may endure
Ephesians 4:32 | kind | polite, taller, strangers | forgiving one another
James 1:5 | wisdom | sheep, sleep, silver | and it shall be
Matthew 5:16 | light | robe, horse, hair | and glorify your
Romans 8:28 | good | noise, sorrow, silver | to them who are
Psalm 37:5 | way | horse, field, silver | trust also in him
Psalm 19:14 | meditation | beating, sorrow, colour | be acceptable
Hebrews 4:16 | boldly | sadly, slowly, secretly | that we may obtain
Exodus 14:14 | fight | sing, sew, count | and ye shall hold
Matthew 7:7 | knock | whisper, wander, wait | knock, and it
1 John 4:19 | first | nearly, once, never | because he first
Isaiah 40:29 | power | bread, sandals, silver | and to them that have
Proverbs 15:1 | soft | clever, late, long | but grievous words
Micah 6:8 | humbly | quickly, proudly, silently | and to walk
Luke 1:37 | impossible | expensive, noisy, forgotten | nothing shall be
Psalm 32:8 | guide | paint, feed, chase | I will guide thee
John 8:12 | darkness | circles, winter, sandals | but shall have
Jeremiah 29:11 | evil | silver, music, harvest | to give you an
Proverbs 17:22 | medicine | trumpet, river, lantern | but a broken
Matthew 19:26 | possible | heavy, quiet, small | but with God
Psalm 126:5 | tears | gloves, winter, silence | shall reap
Romans 8:31 | against | beside, above, like | who can be
John 15:5 | branches | sheep, builders, rivers | for without me
Psalm 16:8 | moved | hungry, counted, painted | because he is at
Nahum 1:7 | trouble | harvest, music, plenty | and he knoweth
Psalm 107:1 | mercy | river, city, summer | for his mercy
Psalm 94:18 | foot | tongue, horse, lamp | thy mercy, O LORD
Psalm 119:105 | lamp | ladder, sandal, song | and a light
`.trim().split('\n').map((line) => {
  const [ref, word, wrong, end] = line.split('|').map((part) => part.trim());
  return { ref, word, wrong: wrong.split(',').map((item) => item.trim()), end };
});
