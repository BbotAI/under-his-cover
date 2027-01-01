// Know the Verse and Missing Word: verses from around the site. (Psalm 91 and the armor have their own
// lists in psalm-armor.mjs, and the whole Bible is in bible.mjs.) One line each:
// reference | the word left out | three wrong words | where the ending starts | a second word to leave out | three wrong words
// The verse itself comes from verses.json. The build stops if a word or an ending isn't in it.
export const games = `
Matthew 11:28 | rest | gold, bread, time | and I will give | labour | wander, sleep, sing
Psalm 56:3 | trust | hide, doubt, sleep | I will trust | afraid | hungry, early, merry
2 Timothy 1:7 | fear | joy, rest, faith | but of power | power | silver, music, harvest
1 Peter 5:7 | care | money, luggage, pride | for he careth | Casting | Counting, Hiding, Painting
Psalm 94:19 | comforts | gardens, rivers, thunders | thy comforts | thoughts | cattle, neighbours, garments
Psalm 34:18 | broken | merry, golden, sleeping | and saveth such | nigh | hidden, silent, far
Matthew 5:4 | comforted | forgotten, hurried, scattered | for they shall be | mourn | travel, laugh, build
Philippians 4:19 | need | pride, barns, neighbours | according to his | riches | armies, letters, gardens
John 8:36 | Son | Judge, Captain, Emperor | ye shall be free | indeed | slowly, someday, never
Psalm 27:10 | forsake | feed, visit, teach | then the LORD | father | king, servant, tailor
Psalm 37:24 | hand | horse, sword, cloud | for the LORD upholdeth | fall | sing, travel, whisper
Psalm 118:6 | side | mountain, throne, ship | what can man | fear | sleep, fast, plant
Psalm 73:26 | strength | sorrow, shadow, weight | but God is the | portion | garden, captain, journey
Isaiah 26:3 | peace | silence, health, weather | because he trusteth | mind | ship, purse, harvest
2 Corinthians 5:17 | creature | stranger, shepherd, soldier | old things are | passed | tucked, floated, borrowed
Isaiah 40:31 | eagles | sparrows, camels, bees | they shall run | wings | sandals, chariots, ladders
Romans 10:13 | saved | crowned, wealthy, surprised | shall be saved | whosoever | shepherds, yesterday, mountains
Isaiah 43:19 | desert | palace, harbour, market | I will even make | wilderness | palace, orchard, village
Psalm 119:11 | hid | sold, painted, lost | that I might | heart | pocket, tent, garden
Psalm 121:2 | help | bread, song, gold | which made | heaven | silver, bread, music
Proverbs 16:24 | honeycomb | orchard, evening, ornament | sweet to the | Pleasant | Hurried, Angry, Borrowed
John 8:32 | know | buy, forget, borrow | and the truth shall | free | rich, tall, weary
John 16:33 | overcome | painted, measured, forgotten | but be of good | tribulation | holidays, silver, applause
Psalm 28:7 | song | sword, silver, sandals | therefore my heart | shield | garden, lantern, pillow
Joshua 1:9 | courage | manners, height, fortune | for the LORD thy God | strong | silent, clever, early
Psalm 27:1 | light | brother, harvest, tent | of whom shall | salvation | breakfast, garment, neighbour
Psalm 34:4 | fears | sheep, debts, cousins | and delivered me | sought | painted, forgot, outran
John 14:27 | troubled | thirsty, joyful, open | Let not your heart | world | river, baker, winter
Psalm 4:8 | sleep | run, plant, shout | for thou, LORD | safety | silver, silence, linen
Psalm 55:22 | burden | net, seed, shadow | he shall never suffer | righteous | mountains, furniture, sparrows
Psalm 61:2 | rock | river, city, field | lead me to | overwhelmed | entertained, polished, measured
Psalm 56:8 | bottle | basket, river, tent | are they not | tears | coins, seeds, sandals
Psalm 147:3 | wounds | sandals, sheaves, letters | and bindeth up | healeth | counteth, painteth, selleth
Psalm 23:4 | valley | garden, market, doorway | for thou art with me | staff | trumpet, blanket, kettle
Matthew 6:26 | fowls | fish, lions, stars | Are ye not much | barns | rivers, baskets, ships
Galatians 6:2 | burdens | names, houses, songs | and so fulfil | law | music, garden, colour
Proverbs 24:16 | seven | two, forty, ninety | but the wicked | riseth | sleepeth, singeth, hideth
Galatians 5:1 | liberty | silence, sorrow, palace | and be not entangled | yoke | song, blanket, morning
John 14:18 | comfortless | hungry, barefoot, silent | I will come | leave | paint, sell, number
Micah 7:8 | arise | sleep, wander, hide | when I sit in | light | garment, ladder, trumpet
Proverbs 29:18 | vision | bread, music, harvest | but he that keepeth | perish | dance, prosper, travel
Hebrews 11:1 | faith | gold, sleep, anger | the evidence of | substance | shadow, melody, price
Philippians 4:13 | things | sums, dances, voyages | through Christ | strengtheneth | counteth, painteth, forgetteth
Proverbs 16:3 | works | shoes, sheep, letters | and thy thoughts | established | erased, borrowed, scattered
Galatians 6:9 | weary | cheerful, early, quiet | for in due season | season | uniform, traffic, silence
Psalm 139:14 | wonderfully | quickly, quietly, barely | marvellous are | praise | outrun, question, visit
Ephesians 2:10 | workmanship | neighbours, musicians, servants | which God hath before | created | misplaced, purchased, hurried
Psalm 118:24 | rejoice | complain, hurry, hide | we will rejoice | day | song, road, house
Psalm 5:3 | voice | trumpet, song, letter | in the morning will | prayer | horse, letter, ship
Proverbs 18:21 | tongue | river, sword, king | and they that love | fruit | paper, dust, wool
Proverbs 4:23 | heart | purse, garden, cattle | for out of it | diligence | silver, noise, paint
Proverbs 30:5 | pure | heavy, hidden, brief | he is a shield | shield | song, river, lantern
Matthew 4:4 | bread | silver, music, fire | but by every word | mouth | garden, market, pocket
James 4:7 | devil | rain, dog, crowd | Resist the devil | Submit | Compare, Introduce, Hurry
Romans 5:8 | sinners | shepherds, children, fishermen | Christ died | love | army, garden, silver
Romans 6:23 | gift | price, echo, shadow | but the gift | wages | songs, colours, sandals
1 John 1:9 | confess | hide, count, paint | and to cleanse | faithful | distant, forgetful, sleepy
Isaiah 1:18 | snow | milk, clouds, linen | though they be red | scarlet | feathers, thunder, honey
Job 33:4 | breath | hand, garden, trumpet | and the breath | Almighty | neighbour, emperor, morning
Psalm 46:10 | still | early, tall, merry | I will be exalted among | earth | kitchen, boat, forest
Matthew 6:33 | kingdom | treasure, harvest, village | and all these things | seek | sell, paint, forget
Psalm 46:1 | refuge | memory, orchard, visitor | a very present | present | expensive, distant, sleepy
Psalm 30:5 | joy | rain, bread, thunder | weeping may endure | weeping | dancing, thunder, traffic
Ephesians 4:32 | kind | polite, taller, strangers | forgiving one another | tenderhearted | lighthearted, absentminded, highminded
James 1:5 | wisdom | sheep, sleep, silver | and it shall be | liberally | slowly, sadly, seldom
Matthew 5:16 | light | robe, horse, hair | and glorify your | shine | sleep, wander, rust
Romans 8:28 | good | noise, sorrow, silver | to them who are | purpose | garden, furniture, calendar
Psalm 37:5 | way | horse, field, silver | trust also in him | trust | paint, hide, dance
Psalm 19:14 | meditation | beating, sorrow, colour | be acceptable | redeemer | neighbour, messenger, gardener
Hebrews 4:16 | boldly | sadly, slowly, secretly | that we may obtain | throne | garden, market, mountain
Exodus 14:14 | fight | sing, sew, count | and ye shall hold | peace | horses, breakfast, tents
Matthew 7:7 | knock | whisper, wander, wait | knock, and it | find | sleep, wander, forget
1 John 4:19 | first | nearly, once, never | because he first | love | carry, paint, remind
Isaiah 40:29 | power | bread, sandals, silver | and to them that have | strength | noise, cattle, furniture
Proverbs 15:1 | soft | clever, late, long | but grievous words | wrath | rain, sheep, sleep
Micah 6:8 | humbly | quickly, proudly, silently | and to walk | justly | loudly, nothing, business
Luke 1:37 | impossible | expensive, noisy, forgotten | nothing shall be | nothing | breakfast, thunder, everything
Psalm 32:8 | guide | paint, feed, chase | I will guide thee | eye | trumpet, horse, lantern
John 8:12 | darkness | circles, winter, sandals | but shall have | world | summer, kitchen, army
Jeremiah 29:11 | evil | silver, music, harvest | to give you an | expected | expensive, hurried, empty
Proverbs 17:22 | medicine | trumpet, river, lantern | but a broken | merry | wooden, borrowed, sleepy
Matthew 19:26 | possible | heavy, quiet, small | but with God | men | maps, ships, sheep
Psalm 126:5 | tears | gloves, winter, silence | shall reap | sow | sing, sleep, travel
Romans 8:31 | against | beside, above, like | who can be | God | summer, silver, music
John 15:5 | branches | sheep, builders, rivers | for without me | vine | river, ladder, captain
Psalm 16:8 | moved | hungry, counted, painted | because he is at | always | never, seldom, yesterday
Nahum 1:7 | trouble | harvest, music, plenty | and he knoweth | strong | distant, paper, borrowed
Psalm 107:1 | mercy | river, city, summer | for his mercy | thanks | sheep, letters, silver
Psalm 94:18 | foot | tongue, horse, lamp | thy mercy, O LORD | slippeth | danceth, singeth, sleepeth
Psalm 119:105 | lamp | ladder, sandal, song | and a light | path | harvest, letter, table
`.trim().split('\n').map((line) => {
  const [ref, word, wrong, end, word2, wrong2] = line.split('|').map((part) => part.trim());
  const choices = (right, others) => [right, ...others.split(',').map((item) => item.trim())];
  return { ref, words: [choices(word, wrong), choices(word2, wrong2)], end };
});
