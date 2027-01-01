import { songs } from './songs.mjs';
// The words on the other pages. Each one starts with its card from the home page,
// then adds what is written here. v('Ref') puts in the verse from verses.json.
// ---------- Pieces the verse games share. games.js fills them in ----------
const questionTop = `<h2 id="verse-title" tabindex="-1">Question</h2>
          <blockquote><p id="verse-text"></p></blockquote>
          <p class="game-ref" id="verse-ref"></p>`;
const answer = `<div id="verse-answer" hidden>
            <p class="game-say" id="verse-verdict" role="status"></p>
            <blockquote><p id="verse-full"></p></blockquote>
            <p class="game-ref" id="verse-where"></p>
            <button type="button" class="game-btn" id="verse-next">Next</button>
          </div>`;
const missed = `<div id="verse-missed" hidden>
            <h3>Worth reading again</h3>
            <ul id="verse-missed-list"></ul>
          </div>`;
// The scene in Steps to the Gate: twelve steps, each 20 wide and 11 high, starting 60 across.
const jewel = (x, y, color) => `<path class="${color}" d="M${x} ${y - 4}l3.500 4-3.500 4-3.500-4z"/>`;
const door = (side) => `<g class="door ${side}">${(side === 'left' ? [330, 337, 344, 351] : [353, 360, 367, 374]).map((x) => `<path d="M${x} 104V${Math.round(62 - Math.sqrt(Math.max(0, 23 ** 2 - (x - 352) ** 2)))}"/>`).join('')}<path d="M${side === 'left' ? '330 72H351' : '353 72H374'}M${side === 'left' ? '330 94H351' : '353 94H374'}"/></g>`;
const stairs = `<svg id="stair-scene" viewBox="0 0 400 250" aria-hidden="true">
          <defs>
            <radialGradient id="glory"><stop offset="0" stop-color="#fff6d0"/><stop offset=".35" stop-color="#ffd45e" stop-opacity=".75"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient>
            <linearGradient id="goldwork" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#ffcf4d"/><stop offset="1" stop-color="#c98a17"/></linearGradient>
            <linearGradient id="stone" x2="0" y2="1"><stop offset="0" stop-color="#5a4a94"/><stop offset="1" stop-color="#1b1338"/></linearGradient>
          </defs>
          <g class="stars">${[[24, 40], [58, 92], [92, 26], [120, 70], [150, 112], [168, 34], [204, 62], [228, 20], [250, 88], [40, 142], [86, 158], [282, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.600}"/>`).join('')}</g>
          <circle class="glory" cx="352" cy="66" r="100" fill="url(#glory)"/>
          <path class="light" d="M330 104V62a22 22 0 0 1 44 0v42z"/>
          ${door('left')}${door('right')}
          <g fill="url(#goldwork)">
            <path d="M318 104V50h11v54zM375 104V50h11v54zM315 46h17v6h-17zM372 46h17v6h-17zM315 100h17v5h-17zM372 100h17v5h-17z"/>
            <path d="M322 48a30 30 0 0 1 60 0h-7a23 23 0 0 0-46 0z"/>
            <path d="M350.500 2h3v5h5v3h-5v9h-3v-9h-5V7h5z"/>
          </g>
          <g class="pearls">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i + .5) / 9; return `<circle cx="${(352 - 26.5 * Math.cos(a)).toFixed(1)}" cy="${(48 - 26.5 * Math.sin(a)).toFixed(1)}" r="2.300"/>`; }).join('')}<circle cx="323.500" cy="41.500" r="4"/><circle cx="380.500" cy="41.500" r="4"/></g>
          ${jewel(323.5, 62, 'ruby')}${jewel(323.5, 76, 'emerald')}${jewel(323.5, 90, 'sapphire')}${jewel(380.5, 62, 'sapphire')}${jewel(380.5, 76, 'ruby')}${jewel(380.5, 90, 'emerald')}
          <g class="ground"><path d="M0 236h60v14H0z"/><path d="M300 104h100v146H300z"/></g>
          <path class="landing" d="M300 104h100"/>
          <g id="stairs">${Array.from({ length: 12 }, (_, i) => `<rect x="${60 + i * 20}" y="${225 - i * 11}" width="20" height="${25 + i * 11}"/>`).join('')}</g>
          <g id="climber">
            <circle class="lamp-glow" cx="7" cy="222" r="13" fill="url(#glory)"/>
            <path class="robe" d="M0 217c-3.500 0-4.500 4-5 9l-1.500 10h13L5 226c-.500-5-1.500-9-5-9z"/>
            <circle class="face" cx="0" cy="213" r="4"/>
            <path class="arm" d="M2 221l5-1"/>
            <circle class="lamp" cx="7.500" cy="222" r="2"/>
          </g>
        </svg>`;

export const sections = ({ v, passage, hold, pray, steps, breathe }) => [
{
  slug: 'take-a-breath', name: 'Take a Breath', hue: 'teal', begin: true,
  h1: 'Take a Breath', art: 'Take a Breath',
  title: 'Take a Breath: What Slow Breathing Does for You',
  desc: 'One slow minute before you begin. How to breathe when your mind is loud, what it does in your brain and body, and what the King James Bible says about breath.',
  intro: ['Before you read anything else, give yourself one slow minute. You don’t have to fix anything in it. You only have to breathe.', 'Tap the button and follow the circle. When you’re done, it’ll take you back to the home page to begin.'],
  body: [
    { id: 'how', hue: 'blue', h2: 'How to Do It', html: `
      ${steps([['Get comfortable.', 'Sit, stand, or stay in bed. Put a hand on your belly if that helps.'], ['Breathe in for 4.', 'Through your nose if you can. Let your belly rise.'], ['Hold for 4.', 'Easy, not tight. Skip this part if you don’t like it.'], ['Breathe out for 6.', 'Slowly, like you’re cooling soup. The long breath out is the part that matters most.'], ['Do it four times.', 'That’s about a minute. Keep going if it feels good.']])}
      ${breathe}` },
    { id: 'gentle', hue: 'red', h2: 'Please Read: Go Easy', html: `
      <p>Slow breathing is safe for most healthy people. Now and then it makes somebody dizzy or more anxious, so don’t push it.</p>
      <ul class="plain">
        <li>If you feel dizzy, stop and breathe the way you normally do.</li>
        <li>If you’re pregnant, or you have heart or lung trouble, skip the hold, go at your own pace, and ask your doctor.</li>
        <li>For some people, watching their breath makes them more anxious. If that’s you, look around and name five things you can see instead.</li>
        <li>If you have chest pain or you can’t catch your breath, <a href="tel:911">call 911</a>.</li>
      </ul>
      <p class="note">Where this comes from: the <a href="https://www.nccih.nih.gov/health/relaxation-techniques-what-you-need-to-know" target="_blank" rel="noopener">National Institutes of Health on relaxation and safety</a>, and the <a href="https://kb.wisc.edu/osher/150517" target="_blank" rel="noopener">University of Wisconsin on belly breathing</a>. <a href="#body">See what breathing does for you</a>.</p>` },
    { id: 'why', hue: 'green', h2: 'Why It’s Worth a Minute', html: `
      <h3>Release</h3>
      <p>Stress shows up in tight places: your jaw, your shoulders, your hands. Pick one, and let it loosen every time you breathe out.</p>
      <h3>Relax</h3>
      <p>You can’t order yourself to calm down. You can slow your breathing, and the rest of you tends to follow.</p>
      <h3>Block the noise</h3>
      <p>The phone, the argument, the bill, the thing they said. While you’re counting to six, your mind has one job, and it isn’t any of those.</p>
      <h3>Strengthen your mind</h3>
      <p>Your thoughts will wander off. That isn’t failing. Noticing it and coming back to the count is the exercise, and it’s the same thing you do when you bring a worried mind back to a verse.</p>` },
    { id: 'body', hue: 'coral', h2: 'What It Does in Your Body', html: `
      <ul class="plain">
        <li><b>Your heart slows as you breathe out.</b> It speeds up a little when you breathe in and slows when you breathe out. A longer breath out gives it more of the slow part.</li>
        <li><b>It reaches your “rest” system.</b> The vagus nerve runs from your brain down to your heart, lungs and belly. It’s part of how your body settles after a scare, and slow breathing works along with it.</li>
        <li><b>Your blood pressure can ease.</b> Studies have found it can come down for a while after slow breathing. It doesn’t take the place of medicine.</li>
      </ul>` },
    { id: 'brain', hue: 'violet', h2: 'What It Does in Your Brain', html: `
      <p>When you’re scared or worn out, your brain sounds an alarm, and your heart and breathing speed up to match. You can’t reach in and shut the alarm off. Your breathing is one part of it you can slow down on purpose.</p>
      <ul class="plain">
        <li><b>People feel calmer.</b> In a review of 15 studies, slow breathing went along with more comfort and relaxation, and less anxiety and anger.</li>
        <li><b>The thinking part gets involved.</b> One brain scan study in that review saw more activity in several areas during slow breathing, including the front of the brain, which helps you think things through and make decisions.</li>
      </ul>
      <p>It won’t take the hurt away. It can give you enough room to think, pray, or make a phone call.</p>
      <p class="note">Where this comes from: a <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2018.00353/full" target="_blank" rel="noopener">review of slow breathing studies</a>, and <a href="https://www.health.harvard.edu/blog/stress-raising-your-blood-pressure-take-a-deep-breath-201602159168" target="_blank" rel="noopener">Harvard Health on breathing and blood pressure</a>.</p>` },
    { id: 'god-gave-it', hue: 'gold', h2: 'God Gave You That Breath', html: `
      ${v('Genesis 2:7', 'The first breath anybody ever took came from God.')}
      ${v('Job 33:4', 'That goes for you too. The breath you just took was His gift.')}
      ${v('1 Kings 19:11-12', 'Elijah was worn out and wanted to die. God came to him quietly, after all the noise had passed.')}
      ${v('Psalm 46:10', 'Heathen is an old word for the nations. God is God whether you hold it all together tonight or not.')}
      ${v('Isaiah 26:3', 'To stay your mind is to lean it on something. When it wanders off, lean it back on Him.')}` },
    { id: 'pray', hue: 'rose', h2: 'Breathe and Pray', html: `
      ${hold('Say one line with each breath', ['Breathe in: “Come unto me.” Breathe out: “I will give you rest.”', 'Breathe in: “Be still.” Breathe out: “And know that I am God.”'])}
      ${pray('A short prayer', 'Lord, You gave me this breath. Slow me down. Quiet the noise. Help me lay down what I walked in with, and hear You. Amen.')}
      <p><a class="line-btn" href="/#carrying">I’m ready, let’s begin</a></p>` },
  ],
  related: ['anxiety', 'fear', 'psalm-91']
},
{
  slug: 'good-morning', name: 'Good Morning', hue: 'gold', card: 'good-morning', kind: 'WebPage',
  h1: 'Good Morning', art: 'Good Morning',
  title: 'Good Morning Bible Verse and Prayer for Today (KJV)',
  desc: 'A new good morning message, King James Bible verse and short prayer every day, ready to copy, text to a friend, or post on Facebook.',
  body: [
    { id: 'first-five', hue: 'coral', h2: 'Your First Five Minutes', html: `
      <p>Before the phone gets hold of you, try this. The coffee can brew while you do it.</p>
      ${steps([['Breathe.', 'One slow breath in, and a longer one out.'], ['Say thank You.', 'Name one thing. “I woke up” counts.'], ['Read one verse.', 'The one at the top of this page is new every day. Read it twice.'], ['Ask for today.', 'Only today. Tell God the part you’re dreading.'], ['Tell somebody good morning.', 'Send them the message above. It takes ten seconds, and they might need it.']])}` },
    { id: 'morning-verses', hue: 'blue', h2: 'Mornings in the Bible', html: `
      ${v('Mark 1:35', 'Jesus had a full day ahead and a crowd looking for Him. He got up early and prayed first.')}
      ${v('Psalm 59:16', 'David wrote this with enemies watching his house. He was already planning to sing in the morning.')}
      ${v('Psalm 88:13', 'Prevent is an old word for come before. Even in the saddest psalm in the book, he’s up early talking to God.')}` },
    { id: 'hard-morning', hue: 'violet', h2: 'If It Isn’t a Good Morning', html: `
      <p>Some mornings aren’t. If you didn’t sleep, or you woke up and remembered, you don’t have to put on a smile here.</p>
      ${pray('For a hard morning', 'Lord, I’m up, and that’s about all I’ve got. Stay with me until lunch. Then stay with me until supper. Amen.')}
      <p>You can go straight to what you’re carrying: <a href="/grief">grief</a>, <a href="/anxiety">anxiety</a>, <a href="/fear">fear</a>, <a href="/loneliness">loneliness</a>, or <a href="/#carrying">something else</a>.</p>
      ${breathe}` }
  ],
  related: ['affirmations', 'take-a-breath', 'psalm-91']
},
{
  slug: 'affirmations', name: 'Affirmations', hue: 'green', card: 'affirmations', open: true,
  h1: 'Affirmations From Scripture', art: 'See It. Believe It. Build It.',
  title: 'Bible Affirmations (KJV): See It, Believe It, Build It',
  desc: 'Affirmations rooted in King James Scripture for your mind, your faith and your work. See it, believe it, build it, with true things to say out loud.',
  body: [
    { id: 'see-it', hue: 'blue', h2: 'See It', html: `
      <p>Before anything gets built, somebody sees it. Seeing it doesn’t mean pretending. It means asking God what He’s putting in front of you, and writing it down so you can find it again on a bad day.</p>
      ${v('Habakkuk 2:2-3', 'Tables are tablets, the kind you write on. God told a discouraged man to write it plain enough to read on the run, and then to wait for it.')}
      ${v('Proverbs 29:18', 'Without something to look toward, people come apart. That’s as true of a family or a business as it is of a nation.')}
      ${v('Ephesians 3:20', 'Your picture of it may be too small, and that’s all right. He can do more than you know how to ask for.')}
      ${hold('Say it out loud', ['I can look past tonight. There’s something on the other side of this.', 'I’ll write down what God is showing me, even if I can only see the first step.', 'My past explains some things about me. It doesn’t get to draw the map.', 'I’m allowed to hope for something good.'])}
      <h3>Do this</h3>
      <p>Finish this sentence on paper: “By this time next year, with God’s help, I want to be a person who…” Put it where you’ll see it in the morning.</p>` },
    { id: 'believe-it', hue: 'violet', h2: 'Believe It', html: `
      <p>Some days you’ll see it clearly and not believe a word of it. The Bible has room for that. One of the most honest prayers in it came from a worried father who had about half the faith he wanted.</p>
      ${v('Mark 9:23-24', 'He believed and he doubted in the same breath. Jesus helped his boy anyway.')}
      ${v('Hebrews 11:1', 'Faith holds on to a thing before your eyes can see it.')}
      ${v('Romans 12:2', 'Renewing is something that keeps happening. You don’t change your mind once. You feed it better, day after day.')}
      ${v('Philippians 4:8', 'This is a filter for your thoughts. When one shows up, ask it: are you true? If it isn’t, it doesn’t get to stay for supper.')}
      ${hold('Say it out loud', ['Lord, I believe. Help the part of me that doesn’t yet.', 'I don’t have to believe every thought I think.', 'What God says about me is older than what anybody else has said.', 'I am fearfully and wonderfully made, and I’ll say so even when I don’t feel it.'])}
      <h3>Do this</h3>
      <p>Catch one lie you’ve been telling yourself. Write it down, draw a line through it, and write what’s true underneath. Read the second line, not the first.</p>` },
    { id: 'build-it', hue: 'gold', h2: 'Build It', html: `
      <p>Then you get up and put your hands on it. Affirmations don’t do the work for you. They help you get to the work. When Nehemiah’s people rebuilt their wall, they were tired and people were making fun of them, and it went up one stone at a time.</p>
      ${v('Nehemiah 4:6', 'They were half done, and they had a mind to work. Halfway is a good place to remember why you started.')}
      ${v('James 2:17', 'If you believe it, your feet will show it. Small steps count.')}
      ${v('Psalm 127:1', 'Work hard, and don’t do it without Him. He’s the one who makes it stand.')}
      ${v('Luke 14:28', 'Dreaming big and counting the cost go together. Jesus told people to do the math.')}
      ${v('Galatians 6:9', 'Due season means the right time. It’s coming. Don’t quit in the middle.')}
      ${hold('Say it out loud', ['I’ll do today’s piece today.', 'Slow progress is still progress.', 'I can start again on a Tuesday. I don’t have to wait for a new year.', 'I’ll work like it matters and rest like God’s got it.'])}
      <h3>Do this</h3>
      <p>Pick the smallest brick: ten minutes, one phone call, one page. Do it before you check your phone tomorrow.</p>` },
    { id: 'morning-and-night', hue: 'teal', h2: 'Morning and Night', html: `
      <p>These are short enough to learn by heart. Say them the same time every day and they’ll start showing up when you need them.</p>
      <h3>When you wake up</h3>
      ${v('Psalm 118:24')}
      ${v('Psalm 5:3')}
      ${hold('This morning', ['This day was made before I got to it.', 'I have what I need for the next hour.', 'I’ll be kind to one person, and one of them might be me.', 'I can do all things through Christ, and today I only have to do today.'])}
      <h3>Before you sleep</h3>
      ${v('Psalm 4:8')}
      ${hold('Tonight', ['I did what I could with what I had.', 'What’s unfinished can wait. God’s awake.', 'I’m forgiven, I’m loved, and I’m done for the day.'])}
      ${pray('A short prayer', 'Lord, let me see what You see. Help me believe You when it’s hard to. Then put a tool in my hand and show me where to start. Amen.')}
      ${breathe}` },
    { id: 'about-affirmations', h2: 'Does this really work?', html: `
      <p>Saying something out loud won’t make it come true, and God isn’t a machine you feed the right words into. What it can do is change what your mind goes back to when it’s tired.</p>
      <p>That’s why every line here is tied to Scripture. You’re not trying to talk yourself into something. You’re reminding yourself of something God already said.</p>
      ${v('Proverbs 18:21', 'Your words matter, including the ones you say to yourself.')}` }
  ],
  related: ['armor-of-god', 'anxiety', 'failure']
},
{
  slug: 'armor-of-god', name: 'The Armor of God', hue: 'steel', card: 'armor',
  h1: 'The Armor of God', art: 'The Armor of God',
  title: 'The Armor of God, Piece by Piece (Ephesians 6 KJV)',
  desc: 'The whole armor of God from Ephesians 6 in the King James Version. Tap each piece on the knight, read what it’s for, and learn how to put it on.',
  body: [
    { id: 'ephesians-6', hue: 'gold', h2: 'Ephesians 6:10–18', html: `
      <p>Paul wrote this while he was a prisoner. He had a good reason to be thinking about soldiers.</p>
      ${passage('Ephesians 6:10-18')}
      <p>Look how many times he says to stand. He never says charge. Some nights standing is the whole victory: you’re still here, and you still believe.</p>` },
    { id: 'the-real-fight', hue: 'coral', h2: 'Who the Fight Is With', html: `
      <p>“We wrestle not against flesh and blood” means your real enemy isn’t your ex, your boss, your brother, or you. There’s something behind the lies, and it wants you tired and by yourself.</p>
      ${v('2 Corinthians 10:5', 'To bring a thought into captivity is to arrest it. You get to stop it at the door and ask what it’s doing there.')}
      ${v('James 4:7', 'It comes in that order. Get close to God first, and then resist.')}` },
    { id: 'piece-by-piece', hue: 'steel', h2: 'How to Put It On', html: `
      <p>Here’s one more verse for each piece, and one way to use it tonight.</p>
      <h3>Belt of Truth</h3>
      ${v('John 17:17', 'A soldier’s belt held everything else in place. Start with what’s true.')}
      <p><b>Tonight:</b> Take the worst thought you’ve had today and ask, “Did God say that?”</p>
      <h3>Breastplate of Righteousness</h3>
      ${v('Proverbs 4:23', 'It covers your heart. “Issues” here means the springs that everything else flows from.')}
      <p><b>Tonight:</b> If you did something wrong, tell God and let Him forgive it. Then quit picking at it.</p>
      <h3>Shoes of Peace</h3>
      ${v('Isaiah 52:7', 'Good shoes keep you from slipping. They also carry you to somebody else who needs good news.')}
      <p><b>Tonight:</b> Put both feet flat on the floor and feel it hold you. Ask God for the next step, just the one.</p>
      <h3>Shield of Faith</h3>
      ${v('Proverbs 30:5', 'Roman shields were big enough to get behind. You don’t have to be strong. You have to stay behind Him.')}
      <p><b>Tonight:</b> When a fiery thought comes, say, “That one’s not mine,” and say one thing you know about God.</p>
      <h3>Helmet of Salvation</h3>
      ${v('Isaiah 26:3', 'The battle for your mind needs something over your mind. Remember who you belong to.')}
      <p><b>Tonight:</b> If you’ve trusted Jesus, say it: “I’m His.” If you haven’t, <a href="/salvation">here’s how to find salvation</a>.</p>
      <h3>Sword of the Spirit</h3>
      ${v('Matthew 4:4', 'When Jesus was tempted, He answered with Scripture every time. He was hungry and alone, and He used words He already knew.')}
      <p><b>Tonight:</b> Pick one verse on this page. Say it three times. That’s one you own now.</p>` },
    { id: 'prayer', hue: 'violet', h2: 'The Part People Forget', html: `
      <p>After the sword, Paul keeps going: “Praying always.” Prayer is how a soldier stays in touch with the one in charge. It’s also how we cover each other, because he says to pray for all saints.</p>
      ${hold('Hold on to this', ['I don’t fight for God’s love. I fight from inside it.', 'I can be tired and still be armored.', 'I’m not the only one in this line.', 'Having done all, I can stand.'])}
      ${pray('A prayer to put on the armor', 'Lord, wrap me in Your truth. Cover my heart with what Jesus did right. Set my feet in peace. Lift my faith up in front of me, and where it’s small, hold it for me. Guard my mind with the hope that I’m Yours. Put Your word in my mouth. And keep me talking to You all day long. Amen.')}
      <p>You can pray this while you get dressed in the morning, one piece at a time. It takes about a minute.</p>` }
  ],
  related: ['fear', 'psalm-91', 'affirmations']
},
{
  slug: 'salvation', name: 'How to Find Salvation', hue: 'gold', card: 'salvation',
  h1: 'How to Find Salvation', art: 'How to Find Salvation',
  title: 'How to Be Saved: What the Bible Says (KJV)',
  desc: 'How to find salvation, in plain words and King James Scripture. What Jesus did, how to pray, what to do next, and honest answers if you’re not sure.',
  body: [
    { id: 'the-whole-story', hue: 'blue', h2: 'The Whole Story, One Step at a Time', html: `
      <h3>1. God loves you</h3>
      ${v('John 3:16-17', 'It starts here, with love. He didn’t come to condemn you.')}
      <h3>2. We’ve all sinned</h3>
      ${v('Romans 3:23', 'All means the preacher too. Sin is the wrong we’ve done and the good we walked past.')}
      ${v('Romans 6:23', 'Wages are what you earn. A gift is what you’re given. We earned one, and God is holding out the other.')}
      <h3>3. Jesus took your place</h3>
      ${v('Romans 5:8', 'While we were yet sinners. He didn’t wait for you to get better first.')}
      ${v('1 Corinthians 15:3-4', 'This is the good news in one breath. He died, He was buried, and He got up.')}
      <h3>4. You receive it</h3>
      ${v('Ephesians 2:8-9', 'You can’t buy it, earn it, or pay it back. You take it by faith, the way you’d take a hand held out to you.')}
      ${v('John 1:12', 'Receive Him, and you’re family.')}` },
    { id: 'honest-questions', hue: 'coral', h2: 'If You’re Not Sure', html: `
      <h3>“You don’t know what I’ve done.”</h3>
      ${v('Isaiah 1:18', 'Scarlet dye didn’t wash out. That’s the point of the picture.')}
      ${v('Luke 23:42-43', 'This man was a criminal, dying next to Jesus. He had no time left to do one good thing. He asked, and that day was enough.')}
      <h3>“What if He says no?”</h3>
      ${v('John 6:37', '“In no wise” means not for any reason.')}
      <h3>“I prayed and I don’t feel any different.”</h3>
      ${v('1 John 5:13', 'It says know. Your feelings will go up and down with how you slept. This rests on what He said.')}
      <h3>“What if I mess up again?”</h3>
      ${v('1 John 1:9', 'You will, and here’s what to do about it. Tell Him the truth. He forgives, and He cleans.')}
      ${v('John 10:28', 'You’re not the one doing the holding.')}` },
    { id: 'what-next', hue: 'teal', h2: 'You Prayed. What Now?', html: `
      ${v('2 Corinthians 5:17')}
      ${steps([['Tell somebody today.', 'A friend, your grandma, a pastor. Saying it out loud makes it real.'], ['Start reading John.', 'It’s the fourth book of the New Testament and a good place to meet Jesus. <a href="https://ebible.org/kjv/JHN01.htm" target="_blank" rel="noopener">Read John 1 free</a>.'], ['Talk to God like you’d talk to anybody.', 'In the truck, in the shower, in bed. Plain words are fine.'], ['Find a church that teaches the Bible.', 'Tell them you’re new to this, and ask them about being baptized. <a href="/next-step">Here’s what to look for</a>.'], ['Expect some hard days.', 'Trouble doesn’t mean it didn’t take. Get up, tell Him the truth, and keep going.']])}
      ${hold('Hold on to this', ['I came to Him, and He said He won’t cast me out.', 'It’s a gift. I can quit trying to pay for it.', 'I’m new, even if my problems are the same ones I had yesterday.', 'My name is in His hand.'])}
      ${pray('For the days after', 'Jesus, thank You for taking me. I don’t know how to do this yet. Teach me. When I doubt it, remind me. When I fall, pick me up. I’m Yours. Amen.')}` }
  ],
  related: ['next-step', 'psalm-91', 'failure']
},
{
  slug: 'psalm-91', name: 'Psalm 91', hue: 'violet',
  h1: 'Psalm 91', art: 'Psalm 91',
  title: 'Psalm 91 KJV: Full Text and Plain-Words Meaning',
  desc: 'Psalm 91 in the King James Version, all 16 verses to read or hear out loud, with a plain-words walk through what each part means when life is hard.',
  intro: ['This is the psalm this site is named for. People have prayed it in foxholes, in hospital rooms, and in the dark at the end of a bad day.', 'Read it slowly, all the way through. Then, if you’d like, walk back through it a few verses at a time.'],
  psalm: true,
  body: [
    { id: 'plain-words', hue: 'blue', h2: 'Psalm 91 in Plain Words', html: `
      <h3>Verses 1–2: Where you live</h3>
      <p>To dwell is to stay. The secret place is a place close to God, close enough to be standing in His shadow. Then somebody says it out loud: He is <i>my</i> refuge, <i>my</i> fortress, <i>my</i> God.</p>
      <h3>Verses 3–4: Traps and feathers</h3>
      <p>A fowler catches birds. A snare is the trap you don’t see until you’re in it. God’s answer is a wing to get under, the way chicks run beneath a hen. This is where “under His cover” comes from.</p>
      <h3>Verses 5–6: Day and night</h3>
      <p>Terror by night, arrows by day, something in the dark, something at noon. That covers all twenty-four hours. There’s no time of day when He’s off duty, and that goes for 2 a.m.</p>
      <h3>Verses 7–8: When everybody around you is falling</h3>
      <p>It can look like it’s coming for you next. The psalm tells you to keep your eyes open and stay close to Him.</p>
      <h3>Verses 9–10: Your home address</h3>
      <p>A habitation is where you live. Make God the place you live, and not just somewhere you visit when things go wrong.</p>
      <h3>Verses 11–13: Angels and lions</h3>
      <p>God gives His angels charge over you. The devil quoted these very lines to Jesus to get Him to jump off a roof. Jesus wouldn’t do it. The promise is there for trusting God. It isn’t there for testing Him.</p>
      ${v('Matthew 4:6-7')}
      <h3>Verses 14–16: God speaks</h3>
      <p>At the end the voice changes, and God Himself is talking. Count the times He says “I will.” In the middle of them is the one to keep: “I will be with him in trouble.” He knew there would be trouble. He said He’d be in it with you.</p>` },
    { id: 'when-it-hurts', hue: 'coral', h2: 'But Bad Things Do Happen', html: `
      <p>They do, and to people who love God. You may have prayed this psalm over somebody and lost them. If so, I’m sorry, and you’re not foolish for asking about it.</p>
      <p>The psalm itself says “in trouble,” so it never promised a life without any. What it promises is Him: with you in it, and with you at the end of it. Three men about to be thrown into a fire said it better than most of us can.</p>
      ${v('Daniel 3:17-18', '“But if not.” They trusted Him either way.')}` },
    { id: 'wings', hue: 'gold', h2: 'More About His Wings', html: `
      ${v('Psalm 57:1', 'Overpast means passed over. Storms do that. Stay under until it’s gone.')}
      ${v('Matthew 23:37', 'Jesus used the same picture about Himself. He wanted to gather them in, and He still does.')}
      ${hold('Hold on to this', ['There’s room under His wing, and I don’t have to earn a spot.', 'He covers me at night, too.', 'I’m in trouble, and He’s in it with me.', 'I will say of the Lord, He is my refuge. I can say that tonight.'])}
      ${pray('Praying Psalm 91', 'Lord, You’re my refuge and my fortress. My God, I trust You. Cover me tonight. Cover my family. Keep me from the trap I can’t see. When I’m scared, remind me who I’m standing under. Be with me in this trouble, and show me Your salvation. Amen.')}
      <h3>One way to pray it for somebody else</h3>
      <p>Read it out loud and put their name in: “He shall cover <i>Kaleb</i> with his feathers, and under his wings shall <i>Kaleb</i> trust.” Then text them and tell them you did.</p>
      <p><a href="/series">I’m also going through Psalm 91 on Facebook, one part at a time</a>.</p>` }
  ],
  related: ['fear', 'armor-of-god', 'series']
},
{
  slug: 'series', name: 'The Series', hue: 'coral', card: 'series', kind: 'CollectionPage',
  h1: 'The Series', art: 'The Battle for Your Mind',
  title: 'Psalm 91 Series: The Battle for Your Mind',
  desc: 'Kaleb’s Facebook series through Psalm 91, The Battle for Your Mind. Every part in one place, with new ones added here as they’re posted.',
  body: [
    { id: 'read-along', hue: 'violet', h2: 'Read Along', html: `
      <p>You don’t have to start at Part 1, and you don’t have to keep up. Open whichever part sounds like your week.</p>
      ${steps([['Read the psalm first.', 'It’s sixteen verses, about two minutes. <a href="/psalm-91">Here’s Psalm 91 in the King James Version</a>, with plain words for each part.'], ['Read one post.', 'Then let it sit for a day before you open the next one.'], ['Pass it on.', 'If one of them helps, send it to somebody who’s fighting the same thing.']])}
      ${v('Psalm 91:4')}` }
  ],
  related: ['psalm-91', 'armor-of-god', 'my-story']
},
{
  slug: 'follow-the-light', name: 'Follow the Light', hue: 'coral', kind: 'WebPage', scripts: ['games.js'],
  h1: 'Follow the Light', art: 'Follow the Light',
  title: 'Follow the Light: A Quiet Memory Game',
  desc: 'A quiet memory game with four lights. Watch the order, tap it back, and try to beat your own best time. Free, no sound, no sign-up, no ads.',
  intro: 'Watch the lights. Tap them back in the same order.',
  game: `<div class="arcade js-only" id="light">
        <div class="levels" role="group" aria-label="Level">
          <button type="button" data-level="easy">Easy <span></span></button>
          <button type="button" data-level="medium">Medium <span></span></button>
          <button type="button" data-level="hard">Hard <span></span></button>
        </div>
        <div id="light-play">
          <p class="game-say" id="light-say" aria-live="polite"></p>
          <p class="sr-only" id="light-heard" aria-live="polite"></p>
          <button type="button" class="game-btn" id="light-start">Start</button>
          <p class="game-line"><span id="light-round"></span> <span id="light-time"></span></p>
          <div class="pads">
          <button type="button" class="pad pink" aria-label="Heart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.600 12.600a5.300 5.300 0 0 1 7.500-7.500l.9.9.9-.9a5.300 5.300 0 0 1 7.500 7.500z"/></svg></button>
          <button type="button" class="pad cyan" aria-label="Drop"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c4 5 7 8.500 7 12a7 7 0 0 1-14 0c0-3.500 3-7 7-12z"/></svg></button>
          <button type="button" class="pad lime" aria-label="Star"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z"/></svg></button>
          <button type="button" class="pad orange" aria-label="Sun"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5.400 5.400 4l2.800 2.800-1.400 1.400zM15.800 17.200l1.400-1.400L20 18.600 18.600 20zM4 18.600l2.800-2.800 1.400 1.400L5.400 20zM15.800 6.800 18.600 4 20 5.400l-2.800 2.800z"/></svg></button>
          </div>
        </div>
        <div id="light-done" hidden>
          <h2 id="light-result" tabindex="-1">Your time</h2>
          <p class="game-say" id="light-note"></p>
          <div class="game-row">
            <button type="button" class="game-btn" id="light-share" data-share="/follow-the-light">Share my time</button>
            <button type="button" class="game-btn quiet" id="light-again">Play again</button>
          </div>
        </div>
      </div>`,
  body: [
    { id: 'how-to-play', hue: 'teal', h2: 'How to Play', html: `
      <ul class="plain">
        <li><b>Watch, then tap.</b> It starts with one light and adds one more each round.</li>
        <li><b>You can’t lose.</b> If you tap the wrong one, the round plays again and you keep going.</li>
        <li><b>The clock runs until the last tap.</b> Easy is 5 rounds, Medium is 8, and Hard is 12. The lights come faster as you move up.</li>
        <li><b>Your best times stay on your phone.</b> Nobody else sees them unless you share.</li>
      </ul>` },
    { id: 'a-light', hue: 'gold', h2: 'A Light for the Next Step', html: `
      ${v('Psalm 119:105', 'A lamp at your feet lights the next step, not the whole road. One step at a time is enough here, too.')}
      <p>If your mind is still loud, <a href="/take-a-breath">take a breath</a> or go to <a href="/anxiety">anxiety</a>.</p>` }
  ],
  related: ['verse-games', 'steps-to-the-gate', 'take-a-breath']
},
{
  slug: 'verse-games', name: 'Verse Games', hue: 'green', kind: 'WebPage', scripts: ['verses.js', 'bible.js', 'games.js'],
  h1: 'Verse Games', art: 'Verse Games',
  title: 'Bible Verse Games: Psalm 91, Armor of God, Whole Bible (KJV)',
  desc: 'Five free King James Bible verse games: Know the Verse, Missing Word, Psalm 91, the Armor of God, and the Whole Bible. Ten questions a round, no sign-up.',
  intro: 'Five games to help good words stick.',
  game: `<div class="arcade js-only" id="verses">
        <div class="levels two" role="group" aria-label="Game">
          <button type="button" data-game="know">Know the Verse <span></span></button>
          <button type="button" data-game="word">Missing Word <span></span></button>
          <button type="button" data-game="psalm">Psalm 91 <span></span></button>
          <button type="button" data-game="armor">Armor of God <span></span></button>
          <button type="button" data-game="bible">The Whole Bible <span></span></button>
        </div>
        <div id="verse-ready">
          <p class="game-say" id="verse-say" aria-live="polite"></p>
          <button type="button" class="game-btn" id="verse-start">Start</button>
        </div>
        <div id="verse-ask" class="asking" hidden>
          <p class="game-line"><span id="verse-count"></span> <span id="verse-score"></span></p>
          ${questionTop}
          <div class="options" id="verse-options"></div>
          ${answer}
        </div>
        <div id="verse-done" hidden>
          <h2 class="game-result" id="verse-result" tabindex="-1">Your score</h2>
          <p class="game-say" id="verse-note"></p>
          <div class="game-row">
            <button type="button" class="game-btn" id="verse-share" data-share="/verse-games">Share my score</button>
            <button type="button" class="game-btn quiet" id="verse-again">Play again</button>
          </div>
          ${missed}
        </div>
      </div>`,
  body: [
    { id: 'why', hue: 'gold', h2: 'Why Learn a Verse?', html: `
      <p>On a bad night you may not feel like looking anything up. A verse you already know can come to you right there in the dark.</p>
      ${v('John 17:17', 'Jesus prayed this for the people He loved.')}
      ${steps([['Play a round.', 'Every answer shows you the whole verse.'], ['Pick one.', 'Take the one you needed today.'], ['Say it out loud.', 'Three times now, and once before bed.']])}` },
    { id: 'how-to-play', hue: 'teal', h2: 'How to Play', html: `
      <ul class="plain">
        <li><b>Know the Verse:</b> pick how a verse ends, or where it’s found in the Bible.</li>
        <li><b>Missing Word:</b> one word is left out. Pick the one that belongs.</li>
        <li><b>Psalm 91:</b> all sixteen verses. Missing words, endings, and what comes next. <a href="/psalm-91#psalm">Read or listen to it first</a> if you like.</li>
        <li><b>Armor of God:</b> Ephesians 6, what each piece is for, and other verses about the battle. <a href="/armor-of-god">Look over the armor</a>.</li>
        <li><b>The Whole Bible:</b> verses from every one of the 66 books, Genesis to Revelation. This is the hard one.</li>
        <li><b>Take your time.</b> There’s no clock. A wrong answer shows you the right one, and you can read it again at the end.</li>
        <li><b>New questions every time.</b> You’ll see them all before any come around again.</li>
        <li><b>Your best scores stay on your phone.</b> Nobody else sees them unless you share.</li>
      </ul>` },
    { id: 'more-games', hue: 'coral', h2: 'Two More to Try', html: `
      <h3>Steps to the Gate</h3>
      <p>Twelve steps up to a golden gate. The verses get harder as you climb.</p>
      <p><a class="line-btn" href="/steps-to-the-gate">Climb the steps</a></p>
      <h3>Falling Words</h3>
      <p>This one has a clock. Catch the right word before it lands, a little faster every level.</p>
      <p><a class="line-btn" href="/falling-words">Play Falling Words</a></p>` }
  ],
  related: ['steps-to-the-gate', 'falling-words', 'psalm-91', 'armor-of-god']
},
{
  slug: 'steps-to-the-gate', name: 'Steps to the Gate', hue: 'gold', kind: 'WebPage', scripts: ['verses.js', 'bible.js', 'games.js'],
  h1: 'Steps to the Gate', art: 'Steps to the Gate',
  title: 'Steps to the Gate: A Bible Verse Climbing Game (KJV)',
  desc: 'Climb twelve steps to a golden gate by answering King James Bible verses, easy at the bottom and hard at the top. Free, no clock, no sign-up, no ads.',
  intro: 'A verse for every step, all the way up.',
  game: `<div class="arcade gold js-only" id="steps">
        ${stairs}
        <div id="steps-ready">
          <p class="game-say" id="steps-say"></p>
          <div class="game-row">
            <button type="button" class="game-btn" id="steps-start">Start climbing</button>
            <button type="button" class="game-btn quiet" id="steps-bells" aria-pressed="true">Bells are on</button>
          </div>
        </div>
        <div id="steps-ask" class="asking" hidden>
          <p class="game-line"><span id="steps-count"></span> <span id="steps-level"></span></p>
          ${questionTop}
          <div class="options" id="verse-options"></div>
          ${answer}
        </div>
        <div id="steps-done" hidden>
          <h2 class="game-result" id="steps-result" tabindex="-1">You made it to the gate</h2>
          <p class="game-say" id="steps-note"></p>
          <p>This is only a game. Nobody has to climb to the real one, or get the answers right. Jesus came down to us, and He is the door. <a href="/salvation">How to find salvation</a></p>
          <div class="game-row">
            <button type="button" class="game-btn" id="steps-share" data-share="/steps-to-the-gate">Share my climb</button>
            <button type="button" class="game-btn quiet" id="steps-again">Climb again</button>
          </div>
          ${missed}
        </div>
      </div>`,
  body: [
    { id: 'real-gate', hue: 'gold', h2: 'The Real Gate', html: `
      <p>John saw the city of God, and he wrote down what the gates looked like.</p>
      ${v('Revelation 21:21', 'Twelve gates, so this game has twelve steps.')}
      <p>In the game you climb. The real way in isn’t like that. You don’t earn it one step at a time, and you can’t miss it because you got something wrong.</p>
      ${v('John 10:9')}
      ${v('Ephesians 2:8-9', 'It’s a gift. You just take it.')}
      <p><a class="line-btn" href="/salvation">How to find salvation</a></p>` },
    { id: 'how-to-play', hue: 'teal', h2: 'How to Play', html: `
      <ul class="plain">
        <li><b>Steps 1 to 4, easy:</b> pick the missing word.</li>
        <li><b>Steps 5 to 8, medium:</b> how a verse ends, what comes next, and what the armor is for.</li>
        <li><b>Steps 9 to 12, hard:</b> where a verse is found, from anywhere in the Bible.</li>
        <li><b>You never fall back down.</b> Miss one and you’ll see the whole verse. Then you get another try from the same step.</li>
        <li><b>There’s no clock.</b> Every climb brings new questions.</li>
        <li><b>Bells ring as you climb,</b> with a little of “Amazing Grace” at the top. You can turn them off before you start.</li>
      </ul>` }
  ],
  related: ['verse-games', 'falling-words', 'salvation']
},
{
  slug: 'falling-words', name: 'Falling Words', hue: 'violet', kind: 'WebPage', scripts: ['verses.js', 'bible.js', 'games.js'],
  h1: 'Falling Words', art: 'Falling Words',
  title: 'Falling Words: A Timed Bible Verse Game (KJV)',
  desc: 'A Bible verse game with a clock. Catch the missing word before it lands. Ten levels, a little faster each time. King James verses, free, no sign-up, no ads.',
  intro: 'Catch the right word before it lands.',
  game: `<div class="arcade js-only" id="falling">
        <div id="fall-ready">
          <p class="game-say" id="fall-hello"></p>
          <button type="button" class="game-btn" id="fall-start">Start</button>
        </div>
        <div id="fall-ask" class="asking" hidden>
          <p class="game-line"><span id="fall-level"></span> <span id="fall-score"></span> <span id="fall-left"></span></p>
          ${questionTop}
          <p id="fall-clock"></p>
          <div id="fall-well" role="group" aria-label="Words"></div>
          <button type="button" class="game-btn quiet" id="fall-pause">Pause</button>
          <p class="game-say" id="fall-say" role="status"></p>
          ${answer}
        </div>
        <div id="fall-done" hidden>
          <h2 class="game-result" id="fall-result" tabindex="-1">Your score</h2>
          <p class="game-say" id="fall-note"></p>
          <div class="game-row">
            <button type="button" class="game-btn" id="fall-share" data-share="/falling-words">Share my score</button>
            <button type="button" class="game-btn quiet" id="fall-again">Play again</button>
          </div>
          ${missed}
        </div>
      </div>`,
  body: [
    { id: 'how-to-play', hue: 'teal', h2: 'How to Play', html: `
      <ul class="plain">
        <li><b>Read the verse.</b> One word is missing, or you’re asked which book it’s from.</li>
        <li><b>Tap the right word before they all land.</b> Longer verses give you more time to read.</li>
        <li><b>Five right moves you up a level.</b> There are ten, and each one is a little faster.</li>
        <li><b>You get three misses.</b> Each one stops the clock and shows you the whole verse. Take as long as you want with it.</li>
        <li><b>Pause any time.</b> The words wait for you.</li>
        <li><b>Want them to hold still?</b> Turn Movement off with the moon button at the top. You’ll get a countdown in its place.</li>
      </ul>` },
    { id: 'slow-down', hue: 'steel', h2: 'If the Clock Is Too Much Tonight', html: `
      <p>Some nights the last thing you need is something else to hurry about. The <a href="/verse-games">verse games</a> have the same kind of questions and no clock.</p>
      ${v('Psalm 119:11', 'That’s what all these games are for. A verse you’ve hidden in your heart is there when you need it.')}` }
  ],
  related: ['verse-games', 'steps-to-the-gate', 'take-a-breath']
},
{
  slug: 'music', name: 'Music', hue: 'violet', kind: 'WebPage',
  h1: 'Songs to Rest In', art: 'Songs to Rest In',
  title: 'Songs to Rest In: Free Christian Music from Under His Cover',
  desc: 'Free songs of comfort and Scripture for a weary heart. Press play and rest, or keep listening while you read. No sign-up, no ads.',
  intro: [
    'Welcome in. Put on a song, set the phone down, and let somebody else carry the words for a few minutes.',
    'The songs start with hurting, move on to rest and strength, and end with helping the next one. Start wherever you are.',
    'Nothing plays until you tap it. You can keep listening while you read other pages, and pause any time. More songs are coming.'
  ],
  body: [
    ...songs.map((song) => ({ id: song.id, hue: song.hue, h2: song.name, html: `
      <p class="part">${song.part}</p>
      <img class="cover" src="assets/covers/${song.id}.jpg" width="1120" height="630" alt="" loading="lazy">
      <p>${song.about} <span class="song-length">${song.length}</span></p>
      <div class="share-row js-only">
        <button type="button" class="solid-btn song-play" data-song="${song.id}" data-name="${song.name}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M7 4.500v15l12.500-7.500z"/><path class="i-pause" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg><span data-word>Play the song</span></button>
        <button type="button" class="line-btn" data-share="/music#${song.id}" data-text="I thought you might like this song, “${song.name}.”">Send this song</button>
      </div>
      <div class="song-bar js-only" data-seek="${song.id}" hidden><input type="range" min="0" max="100" value="0" aria-label="Place in the song"><span></span></div>
      <noscript><p><a href="assets/songs/${song.file || song.id}.mp3">Listen to ${song.name}</a></p></noscript>
      ${v(song.verse)}${song.link ? `
      <p><a class="more-link" href="${song.link[0]}">${song.link[1]}</a></p>` : ''}` })),
    { id: 'why-songs', hue: 'blue', h2: 'Songs Around You', html: `
      ${v('Psalm 32:7', 'David called God his hiding place, and he said there was singing there. If you’re hiding from a hard day, this is a good place to do it.')}` }
  ],
  related: ['good-morning', 'psalm-91', 'take-a-breath']
},
{
  slug: 'my-story', name: 'My Story', hue: 'rose', card: 'my-story', kind: 'ProfilePage',
  h1: 'My Story', art: 'My Story',
  title: 'My Story: Why Kaleb Made This Site',
  desc: 'Who made Under His Cover, and why. Kaleb on troubles he couldn’t fix, telling God the truth, and building a quiet place for hurting minds.',
  body: [
    { id: 'why-its-free', hue: 'gold', h2: 'What This Site Is', html: `
      ${v('2 Corinthians 1:3-4')}
      <p>Comfort is meant to be passed along. That’s what this site is for.</p>
      <p>Under His Cover is a place to find Scripture, encouragement, prayer, and reminders of the strength that comes from keeping your mind grounded in God’s Word.</p>
      <ul class="plain">
        <li><b>It’s free. All of it.</b> Nothing is for sale, and nobody will ask you for money.</li>
        <li><b>It’s private.</b> No advertising, no sign-ups, and no tracking.</li>
        <li><b>It’s built around Scripture.</b> The verses are King James Version, checked against two copies of the KJV. The words and explanations surrounding them are simply one person’s effort to share what those Scriptures mean to him.</li>
        <li><b>It’s a place to grow.</b> You’ll find daily encouragement, Scripture-based activities and games, affirmations, prayers, and series designed to help you spend time with God’s Word.</li>
        <li><b>It’s yours to share.</b> Every page has its own sharing link. If something here speaks to you, pass it along to somebody who might need it.</li>
        <li><b>It’s not a substitute for professional help.</b> This site isn’t a counselor, doctor, or emergency service. If you need professional help, please reach out and get it. If you’re in immediate danger, tap In Danger Now at the top of any page.</li>
      </ul>
      <p>There is no membership, no obligation, and no expectation.</p>
      <p>Come as you are. Stay as long as you like. Take what encourages you, and share it with someone else.</p>` }
  ],
  related: ['salvation', 'series', 'next-step']
},
{
  slug: 'next-step', name: 'Next Step', hue: 'teal', card: 'next-step', kind: 'WebPage',
  h1: 'Next Step', art: 'Your Next Step',
  title: 'What to Do Next: Read John, Pray, Find a Church',
  desc: 'Simple next steps with God: a seven-day start in the Gospel of John, how to pray in plain words, and how to find a church that teaches the Bible.',
  body: [
    { id: 'seven-days', hue: 'blue', h2: 'Seven Days in John', html: `
      <p>John tells you why he wrote it, near the end:</p>
      ${v('John 20:31')}
      <p>One chapter a day, about five minutes each. If you miss a day, pick up where you left off.</p>
      <ol class="days">
        <li><a href="https://ebible.org/kjv/JHN01.htm" target="_blank" rel="noopener">John 1</a> <span>Who Jesus is</span></li>
        <li><a href="https://ebible.org/kjv/JHN03.htm" target="_blank" rel="noopener">John 3</a> <span>A man with questions comes at night</span></li>
        <li><a href="https://ebible.org/kjv/JHN04.htm" target="_blank" rel="noopener">John 4</a> <span>A woman at a well with a past</span></li>
        <li><a href="https://ebible.org/kjv/JHN09.htm" target="_blank" rel="noopener">John 9</a> <span>A blind man, and whose fault it wasn’t</span></li>
        <li><a href="https://ebible.org/kjv/JHN11.htm" target="_blank" rel="noopener">John 11</a> <span>Grief, and a tomb that opens</span></li>
        <li><a href="https://ebible.org/kjv/JHN14.htm" target="_blank" rel="noopener">John 14</a> <span>“Let not your heart be troubled”</span></li>
        <li><a href="https://ebible.org/kjv/JHN20.htm" target="_blank" rel="noopener">John 20</a> <span>The morning everything changed</span></li>
      </ol>` },
    { id: 'how-to-pray', hue: 'violet', h2: 'How to Pray', html: `
      <p>Talk to God the way you’d talk to somebody who already loves you. No special voice. Eyes open or shut. Jesus gave His friends this one to learn from:</p>
      ${passage('Matthew 6:9-13')}
      <p>If you don’t know where to start, use three words:</p>
      ${steps([['Thanks.', 'One thing, even if it’s only that you made it to tonight.'], ['Sorry.', 'Say what’s true. He already knows.'], ['Please.', 'Ask for what you need, and then name somebody else who needs something too.']])}` },
    { id: 'find-a-church', hue: 'gold', h2: 'Finding a Church', html: `
      ${v('Hebrews 10:24-25', 'Exhorting is encouraging. You need some of that, and somebody there needs it from you.')}
      ${steps([['Look for these.', 'They open the Bible and teach from it. Jesus is the center. People talk to you like you’re a person.'], ['Go twice.', 'Everybody feels strange the first time. Wear what you’ve got, and sit in the back if you want to.'], ['Ask a question.', '“What do you believe about how a person is saved?” A good church will be glad you asked.'], ['Trust your gut about pressure.', 'If they push you for money, keep secrets, or tell you to cut off your family, leave and try another one.']])}
      <p><a href="https://www.google.com/maps/search/churches+near+me" target="_blank" rel="noopener">See churches near you on a map</a></p>
      ${pray('A short prayer', 'Lord, I don’t want to do this by myself. Show me where to go and who to sit with. Give me the nerve to walk in. Amen.')}` }
  ],
  related: ['salvation', 'psalm-91', 'loneliness']
}
];
