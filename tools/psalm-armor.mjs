// The questions in the Psalm 91 and Armor of God games. The verses come from verses.json. Three kinds of line:
//   word | verse | the word left out | three wrong words      (a verse can have as many of these as you like)
//   end  | verse | where the ending starts
//   ask  | verse that answers it | question | right answer | three wrong answers
// "What comes next?" questions make themselves when two verses in a row are listed.
// The build stops if a word or an ending isn't in the verse.
const read = (book, text) => {
  const set = {};
  for (const line of text.trim().split('\n')) {
    const [kind, place, ...rest] = line.split('|').map((part) => part.trim());
    const ref = /^[\d:]+$/.test(place) ? `${book} ${place}` : place;
    const verse = set[ref] ??= { ref, words: [], end: '', asks: [] };
    const split = (items) => items.split(/[,;] /);
    if (kind === 'word') verse.words.push([rest[0], ...split(rest[1])]);
    else if (kind === 'end') verse.end = rest[0];
    else verse.asks.push([rest[0], rest[1], ...split(rest[2])]);
  }
  return Object.values(set);
};

export const psalm = read('Psalm', `
word | 91:1 | secret | quiet, lofty, golden
word | 91:1 | shadow | mountain, crown, roof
word | 91:1 | dwelleth | singeth, laboureth, kneeleth
end | 91:1 | shall abide
word | 91:2 | refuge | shepherd, captain, lantern
word | 91:2 | fortress | garden, river, harvest
word | 91:2 | trust | boast, sing, wait
end | 91:2 | my God; in him
ask | 91:2 | What two things does verse 2 call the LORD? | My refuge and my fortress | My shepherd and my king; My lamp and my light; My rock and my song
word | 91:3 | snare | hand, sword, voice
word | 91:3 | fowler | soldier, stranger, giant
word | 91:3 | noisome | sudden, bitter, silent
end | 91:3 | and from the
word | 91:4 | feathers | branches, garments, walls
word | 91:4 | wings | hands, clouds, gates
word | 91:4 | truth | name, mercy, voice
word | 91:4 | buckler | helmet, banner, tower
end | 91:4 | his truth shall
ask | 91:4 | What is your shield and buckler? | His truth | His angels; His name; His feathers
word | 91:5 | terror | thunder, stranger, silence
word | 91:5 | arrow | eagle, sparrow, spear
word | 91:5 | afraid | ashamed, weary, hungry
end | 91:5 | nor for the arrow
ask | 91:5 | When does the arrow fly? | By day | By night; At noonday; In the morning
word | 91:6 | pestilence | enemy, thief, wolf
word | 91:6 | darkness | silence, winter, anger
word | 91:6 | noonday | midnight, evening, harvest
end | 91:6 | nor for the destruction
ask | 91:6 | When does the destruction waste? | At noonday | At midnight; At harvest; At evening
word | 91:7 | side | door, gate, table
word | 91:7 | nigh | against, upon, before
end | 91:7 | but it shall
word | 91:8 | eyes | hands, ears, lips
word | 91:8 | reward | pride, riches, house
end | 91:8 | and see the
word | 91:9 | habitation | inheritance, companion, song
word | 91:9 | refuge | strength, banner, reward
end | 91:9 | even the most
word | 91:10 | plague | storm, stranger, sorrow
word | 91:10 | dwelling | children, table, vineyard
word | 91:10 | evil | danger, darkness, trouble
end | 91:10 | neither shall
word | 91:11 | angels | servants, shepherds, prophets
word | 91:11 | charge | power, honour, light
word | 91:11 | ways | days, dreams, battles
end | 91:11 | to keep thee
ask | 91:11 | Who does He give charge over you? | His angels | His prophets; His shepherds; His kings
word | 91:12 | hands | wings, arms, cloaks
word | 91:12 | foot | head, knee, heart
word | 91:12 | stone | wall, thorn, root
end | 91:12 | lest thou
word | 91:13 | adder | bear, wolf, eagle
word | 91:13 | dragon | serpent, leopard, scorpion
word | 91:13 | trample | chase, scatter, carry
end | 91:13 | the young lion
word | 91:14 | love | eyes, hope, hand
word | 91:14 | high | free, apart, firm
word | 91:14 | name | ways, voice, promise
end | 91:14 | I will set him on
ask | 91:14 | Why does He say He will deliver him? | Because he hath set his love upon me | Because he is strong; Because he never fell; Because he fought well
word | 91:15 | answer | lead, teach, heal
word | 91:15 | trouble | battle, sickness, plenty
word | 91:15 | honour | comfort, remember, strengthen
end | 91:15 | I will deliver
ask | 91:15 | Where does God say He will be when trouble comes? | With him in it | Waiting on the other side; High above it; Far from it
word | 91:16 | life | peace, sleep, rest
word | 91:16 | satisfy | surround, clothe, crown
word | 91:16 | salvation | kingdom, glory, mercy
end | 91:16 | and shew
`);

export const armor = read('Ephesians', `
word | 6:10 | strong | still, patient, quiet
word | 6:10 | might | voice, glory, mercy
end | 6:10 | and in the power
ask | 6:10 | Where does your strength come from? | The Lord, and the power of His might | Your own two hands; A bigger sword; The people beside you
word | 6:11 | whole | shining, heavy, golden
word | 6:11 | wiles | armies, chains, gates
word | 6:11 | armour | strength, counsel, raiment
end | 6:11 | that ye may be
ask | 6:11 | Whose armor are you told to put on? | God’s | David’s; Paul’s; The angels’
ask | 6:11 | How much of the armor are you told to put on? | The whole armor | Just the shield; Whatever fits; Only the helmet and sword
word | 6:12 | wrestle | argue, march, labour
word | 6:12 | flesh | iron, bone, stone
word | 6:12 | darkness | wisdom, armies, riches
end | 6:12 | against spiritual
ask | 6:12 | What are we not wrestling against? | Flesh and blood | Principalities; Powers; Spiritual wickedness
word | 6:13 | withstand | rejoice, travel, gather
word | 6:13 | evil | last, coming, appointed
end | 6:13 | and having done
ask | 6:13 | When you’ve done all, what’s left to do? | Stand | Run; Hide; Shout
word | 6:14 | truth | gold, courage, wisdom
word | 6:14 | breastplate | garment, crown, banner
word | 6:14 | righteousness | silver, patience, boldness
end | 6:14 | and having on
ask | 6:14 | What goes around your waist? | Truth | Peace; Faith; Salvation
ask | 6:14 | What is the breastplate? | Righteousness | Truth; Faith; Peace
word | 6:15 | feet | hands, hearts, minds
word | 6:15 | peace | power, hope, light
word | 6:15 | preparation | strength, beauty, promise
end | 6:15 | with the preparation
ask | 6:15 | What do your feet wear? | The preparation of the gospel of peace | The shield of faith; The word of God; The helmet of salvation
word | 6:16 | shield | banner, crown, robe
word | 6:16 | faith | hope, prayer, grace
word | 6:16 | fiery | hidden, flying, iron
word | 6:16 | quench | catch, count, bury
end | 6:16 | wherewith ye
ask | 6:16 | Which piece puts out the fiery darts? | The shield of faith | The helmet of salvation; The breastplate of righteousness; The sword of the Spirit
word | 6:17 | helmet | crown, garment, trumpet
word | 6:17 | sword | voice, fire, power
word | 6:17 | word | song, hand, gift
end | 6:17 | and the sword
ask | 6:17 | What protects your head? | The helmet of salvation | The shield of faith; The gospel of peace; The breastplate of righteousness
ask | 6:17 | What is the sword of the Spirit? | The word of God | Prayer; Courage; Good works
word | 6:18 | Praying | Singing, Working, Marching
word | 6:18 | saints | nations, soldiers, kings
word | 6:18 | perseverance | gladness, courage, honesty
end | 6:18 | and watching
ask | 6:18 | Once the armor is on, what do you keep doing? | Praying | Sleeping; Arguing; Counting enemies
word | 1 Thessalonians 5:8 | sober | merry, silent, merciful
word | 1 Thessalonians 5:8 | hope | song, gift, joy
end | 1 Thessalonians 5:8 | and for an helmet
ask | 1 Thessalonians 5:8 | In 1 Thessalonians, what is the breastplate? | Faith and love | Truth and mercy; Silver and gold; Hope and patience
word | Hebrews 4:12 | sharper | brighter, heavier, older
word | Hebrews 4:12 | twoedged | golden, burning, soldier’s
end | Hebrews 4:12 | and is a discerner
word | 2 Corinthians 10:4 | weapons | words, songs, wounds
word | 2 Corinthians 10:4 | carnal | hidden, broken, heavy
end | 2 Corinthians 10:4 | but mighty
word | 2 Corinthians 10:5 | thought | enemy, nation, soldier
word | 2 Corinthians 10:5 | obedience | kindness, patience, friendship
end | 2 Corinthians 10:5 | and bringing
word | James 4:7 | Resist | Follow, Question, Remember
word | James 4:7 | flee | steal, hide, borrow
end | James 4:7 | Resist the devil
ask | James 4:7 | What will the devil do when you resist him? | Flee from you | Grow stronger; Wait by the door; Call for help
word | 1 Peter 5:8 | vigilant | joyful, gentle, silent
word | 1 Peter 5:8 | lion | bear, wind, sea
end | 1 Peter 5:8 | as a roaring
word | 1 John 5:4 | victory | promise, secret, kingdom
word | 1 John 5:4 | faith | hope, strength, wisdom
end | 1 John 5:4 | and this is the victory
word | Romans 8:37 | conquerors | servants, soldiers, strangers
end | Romans 8:37 | we are more
word | Isaiah 54:17 | weapon | wall, army, kingdom
word | Isaiah 54:17 | prosper | remain, return, speak
end | Isaiah 54:17 | This is the heritage
`);
