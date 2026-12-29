// The words on the seven topic pages. Scripture is named by reference only;
// build.mjs fills in the text from verses.json, so a verse can't be mistyped.
// The first three verses, "Hold on to this" and "A short prayer" come from the home page.
const call988 = 'If tonight is heavier than you can hold, a real person will answer: <a href="tel:988">call 988</a> or <a href="sms:988">text 988</a>. Free, private, any hour.';

export const topics = [
{
  slug: 'fear', name: 'Fear', hue: 'blue', art: 'Bible Verses for Fear',
  h1: 'Bible Verses for When You’re Afraid',
  title: 'Bible Verses for Fear (KJV) and a Short Prayer',
  desc: 'Eight King James Bible verses for when you’re afraid, with plain words about each one, a short prayer, and small things that help tonight.',
  intro: ['Fear gets louder at night. The house is quiet, nobody’s texting back, and your mind starts showing you everything that could go wrong.', 'You don’t have to talk yourself out of it. Read one of these slowly. If one line is all you can take in, one line is enough.'],
  notes: {
    'Isaiah 41:10': ['He says “I will” three times', 'I will strengthen you. I will help you. I will hold you up. None of those is something you have to do.'],
    'Psalm 56:3': ['Afraid and trusting at the same time', 'David wrote this when his enemies had hold of him. He doesn’t say “if” I’m afraid. He says what time I am, meaning whenever it comes.'],
    '2 Timothy 1:7': ['What God gave you instead', 'Paul wrote this from prison to a younger man who needed courage. A sound mind is on the list. You can ask for it by name.']
  },
  more: [
    ['Joshua 1:9', 'For the thing you have to face tomorrow', 'Moses was gone and Joshua had to lead. God didn’t shrink the job. He promised to go along, whithersoever, which means wherever.'],
    ['Psalm 27:1', 'For the dark', 'Two questions, and David lets them hang there. If God is your light, ask your fear the same thing: whom shall I fear?'],
    ['Psalm 34:4', 'For when you need to be heard', 'He looked for God, and God heard him. Then came the help. You can start at the first part right now by saying one sentence to Him.'],
    ['Isaiah 43:2', 'For when you’re already in it', 'It says when you pass through the waters. God never said there’d be no water. He said you wouldn’t be in it by yourself.'],
    ['Psalm 4:8', 'For trying to sleep', 'You’re allowed to sleep before it’s fixed. Try reading this one last, with the light off.']
  ],
  hold: ['Fear is loud, but loud isn’t the same as true.', 'I’ve been afraid before, and I’m still here.', 'I don’t have to feel brave. I only have to do the next small thing.', 'God is not surprised by what’s scaring me.'],
  prayers: [['When you can’t find words', 'Lord, I’m scared. Stay. Amen.'], ['Before you try to sleep', 'Father, I can’t watch over everything tonight, and I’m tired of trying. You don’t sleep, so I’m going to. Keep the people I love. Keep me. Amen.']],
  tonight: [['Name it.', 'Say what you’re afraid of in one sentence, out loud or on paper. A fear with a name is usually smaller than one without.'], ['Ask if it’s happening right now.', 'If it isn’t, tell yourself that: “This is not happening right now.” Then look around and name five things you can see.'], ['Slow your breath down.', 'In for four, hold for four, out for six. The guide on this page will count for you.']],
  help: 'If the person you’re afraid of is someone in your life, that isn’t your fault. The National Domestic Violence Hotline is free, private and open all night: <a href="tel:18007997233">1-800-799-7233</a>. If you’re in danger right now, <a href="tel:911">call 911</a>.',
  qa: [['Is it a sin to be afraid?', 'The Bible is full of scared people God didn’t throw away: David, Elijah, Gideon, the disciples in the boat. “Fear not” is often said to somebody who is already afraid, and it usually comes with a reason: I am with you.'], ['What if I pray and I’m still scared?', 'Then pray scared. David did. The feeling may take a while to catch up, and God isn’t waiting on it before He stays with you.']],
  related: ['anxiety', 'loneliness', 'armor-of-god']
},
{
  slug: 'anxiety', name: 'Anxiety', hue: 'teal', art: 'Bible Verses for Anxiety',
  h1: 'Bible Verses for Anxiety',
  title: 'Bible Verses for Anxiety (KJV) and a Short Prayer',
  desc: 'King James Bible verses for anxiety and a mind that won’t slow down, with plain words about each one, a short prayer, and help for tonight.',
  intro: ['Your body’s in bed and your mind is three weeks ahead. You’ve run the same conversation nine times, and none of the endings were good.', 'These verses were written by people who knew what that was like. Take one. You don’t have to read them all.'],
  notes: {
    'Philippians 4:6–7': ['Trade the worry for a request', 'Paul was a prisoner when he wrote this. The peace he’s talking about passes understanding, so you don’t have to understand things before you can have it.'],
    '1 Peter 5:7': ['All of it, even the small stuff', 'Casting means throwing. And look at the reason: He cares for you. You’re not bothering Him.'],
    'Psalm 94:19': ['For a crowded mind', 'A multitude of thoughts. Somebody felt this thousands of years ago and wrote it down, and it’s in your Bible.']
  },
  more: [
    ['Psalm 55:22', 'For when it’s too heavy', 'To sustain you is to hold you up and keep you going. He doesn’t only take the weight. He takes hold of the person who was carrying it.'],
    ['Psalm 61:2', 'For when you’re overwhelmed', 'The word is right there in the verse. When you can’t climb any higher, you can ask to be led to something higher than you.'],
    ['Isaiah 26:3', 'For a mind that keeps wandering', 'Stayed means resting on, or leaning on. Your mind will wander off. Bring it back as many times as you need to. That still counts.'],
    ['Matthew 6:34', 'For tomorrow', 'Old English for “don’t be anxious about tomorrow.” Jesus was honest about it, too. Today has enough trouble of its own, and today is all you have to do.'],
    ['John 14:27', 'For a troubled heart', 'Jesus said this the night before the cross. The peace He’s giving away is the peace He had on His own worst night.']
  ],
  hold: ['A thought can visit without moving in.', 'My mind is trying to protect me. It’s just working too hard.', 'I have never once fixed tomorrow by losing sleep tonight.', 'I can put this down and still care about it.'],
  prayers: [['When your thoughts won’t stop', 'Lord, that’s one. I’m giving it to You. Here comes another one. You can have that too. Amen.'], ['For the morning', 'God, before the day starts asking for things, steady me. Give me what I need for the next hour, and then the one after that. Amen.']],
  tonight: [['Park it on paper.', 'Write down every worry, one to a line. Put a mark by anything you can do something about tomorrow. The rest goes to God.'], ['Get the clock out of sight.', 'Counting the hours you’ve lost makes it worse. Turn it around, and turn your phone face down once you’re done here.'], ['Breathe out longer than you breathe in.', 'It helps your body settle. The guide on this page does four in, four held, six out.']],
  help: 'Anxiety that won’t let go is worth telling a doctor about, the same as you would with chest pain or a bad back. Getting help isn’t a lack of faith. ' + call988,
  qa: [['Does “be careful for nothing” mean anxiety is a sin?', 'It’s an invitation. In the same breath it tells you what to do with the worry, which is bring it to God and ask. And right before it, Paul writes, “The Lord is at hand.” He’s close by. That’s why you can ask.'], ['Can I trust God and still take medicine or see a counselor?', 'Yes. Luke, who wrote one of the four Gospels, was a doctor. God helps people through people all the time.']],
  related: ['fear', 'affirmations', 'psalm-91']
},
{
  slug: 'grief', name: 'Grief', hue: 'violet', art: 'Bible Verses for Grief',
  h1: 'Bible Verses for Grief and Loss',
  title: 'Bible Verses for Grief and Loss (KJV)',
  desc: 'King James Bible verses for grief and losing someone you love, with a few gentle words about each one, a short prayer, and help for tonight.',
  intro: ['I’m sorry. Whoever they were, and however long it’s been, I’m sorry you’re missing them tonight.', 'Nothing on this page is going to tell you to be strong, or that it was all for the best. These are just places in Scripture where God comes near to people who hurt.'],
  notes: {
    'Psalm 34:18': ['He comes closer', 'Nigh means near. A broken heart doesn’t push God away. It’s where He says He’ll be.'],
    'Matthew 5:4': ['Mourning is allowed', 'Jesus didn’t say blessed are they that get over it. He said the ones who mourn shall be comforted.'],
    'Revelation 21:4': ['One day', 'God does the wiping Himself. It’s a picture of a hand on a face. This is where the story ends up, even if tonight is nowhere near it.']
  },
  more: [
    ['John 11:35', 'He cried too', 'Jesus was minutes away from raising Lazarus, and He knew it. He still stood there with Lazarus’s sisters and wept. Hope and tears can stand in the same place.'],
    ['Psalm 56:8', 'Every tear is counted', 'Tellest means counts, and a wandering is every restless hour. The ones nobody else saw got written down.'],
    ['Psalm 147:3', 'For the slow part', 'Binding up a wound takes time, and somebody has to stay close to do it. Healing here doesn’t mean forgetting.'],
    ['1 Thessalonians 4:13–14', 'You’ll grieve, and you can still have hope', 'Paul doesn’t say don’t sorrow. He says you don’t have to sorrow as if this were the end.'],
    ['Psalm 23:4', 'For the valley', 'Halfway through this psalm, David stops talking about God and starts talking to Him: “thou art with me.” The valley is where it gets personal.']
  ],
  hold: ['Grief is love with nowhere to put it.', 'A good hour isn’t a betrayal. A bad day isn’t going backward.', 'I can say their name. I’m allowed to keep saying it.', 'I don’t have to be okay for anybody tonight.'],
  prayers: [['When you’re angry', 'God, I don’t understand this, and I’m not going to pretend I do. I’m mad, and I’m still talking to You. Don’t leave. Amen.'], ['For the first of everything', 'Lord, there’s a chair that’s empty now. Help me through this birthday, this holiday, this plain old Tuesday. Let me remember more than the end. Amen.']],
  tonight: [['Say their name out loud.', 'Tell God one thing you miss about them. It can be small, like how they laughed or how they took their coffee.'], ['Do one thing for your body.', 'Drink a glass of water. Eat something plain. Lie down, even if sleep doesn’t come.'], ['Text one person.', 'It can be four words: “Tonight is hard. Hi.” They don’t have to fix it.']],
  help: 'If part of you wants to go be with them, please tell somebody right now. <a href="tel:988">Call 988</a> or <a href="sms:988">text 988</a>. They talk with grieving people every night, and it’s free and private.',
  qa: [['How long is grief supposed to last?', 'There isn’t a set day. Jacob, David and Mary all grieved in the Bible, and nobody handed them a schedule. If months have gone by and you can’t eat, sleep, or get through a day, let a doctor, a counselor or a pastor help you carry it.'], ['What do I send a friend who’s grieving?', 'Something short that doesn’t need an answer. “I’m thinking about you and about her. You don’t have to write back.” Then send another one in three weeks, when everybody else has stopped.']],
  related: ['loneliness', 'psalm-91', 'salvation']
},
{
  slug: 'money', name: 'Money Trouble', hue: 'green', art: 'Bible Verses for Money Trouble',
  h1: 'Bible Verses for Money Trouble',
  title: 'Bible Verses for Money Trouble (KJV) and a Prayer',
  desc: 'King James Bible verses for when the bills are bigger than the check, with a short prayer, one next step, and free help with rent, food and power.',
  intro: ['You’ve done the math four different ways, and it comes out the same. Being short on money is tiring in a way that’s hard to explain to somebody who isn’t.', 'God isn’t embarrassed by the subject. Jesus talked about food, clothes and debt, and He taught us to ask for bread.'],
  notes: {
    'Matthew 6:31–32': ['He already knows', 'What we’ll eat, what we’ll drink, what we’ll wear. Jesus named the actual bills. Your Father knows you need these things before you say a word.'],
    'Philippians 4:19': ['Need is the promise', 'Paul wrote this to people who had given even though they didn’t have much. It says need. It doesn’t promise rich, and it doesn’t say you’ll never sweat.'],
    'Hebrews 13:5': ['You could lose the money and still have Him', '“Conversation” here means the way you live. Money comes and goes. The last line of this verse doesn’t.']
  },
  more: [
    ['Matthew 6:11', 'Just today’s', 'It’s seven words, and it’s about one day. You’re allowed to pray for this week’s groceries.'],
    ['Matthew 6:26', 'For when you feel overlooked', 'Birds still get up and look for food. They just don’t lie awake over it. And Jesus says you matter more than they do.'],
    ['Proverbs 3:5–6', 'For a decision you can’t see the end of', 'You may not be able to make it add up tonight. You can ask to be shown the next step, and then take that one.'],
    ['Psalm 37:25', 'From somebody who had seen a lot of years', 'David wrote this as an old man looking back. He’d been hungry and on the run himself. He’s telling you what he saw.'],
    ['Galatians 6:2', 'For when it’s hard to ask', 'We’re told to carry each other’s load. Somebody can’t do that for you if you never tell them it’s heavy.']
  ],
  hold: ['Being broke is a season. It isn’t a grade on my life.', 'Asking for help early is wisdom.', 'I can be out of money and still be a good mother, a good father, a good friend.', 'I don’t have to solve the whole year. I have to make one call.'],
  prayers: [['When a bill is due', 'Father, You see the date and You see the balance. Open a door I don’t know about. Give me a clear head on the phone, and somebody kind on the other end. Amen.'], ['For work', 'Lord, give me honest work and the strength to do it. Keep me from trading what matters for what pays. Amen.']],
  tonight: [['Write down three numbers.', 'What’s due, when it’s due, and what you have. Then close the notebook. It’ll keep until morning.'], ['Pick one call for tomorrow.', 'Many power companies, landlords and lenders have a hardship plan. They hardly ever bring it up first, so ask: “What can you do for me before I miss this?”'], ['Put food, power and a roof first.', 'Card companies are often the loudest. That doesn’t put them at the front of the line.']],
  help: 'For help with rent, food, or a power bill, <a href="tel:211">call 211</a> or visit <a href="https://www.211.org" target="_blank" rel="noopener">211.org</a>. It’s free, and it’s there for exactly this. Be careful with anybody who wants money up front to fix your debt.',
  qa: [['Does God promise to make me rich if I have enough faith?', 'No. Paul had plenty of faith, and he wrote about being hungry. God promises to be with you and to care about what you need. Anybody telling you to send money to get a miracle is selling something.'], ['Is it wrong to be worried about money?', 'It’s human. Jesus brought it up because He knew we would be. He doesn’t scold you for needing things. He tells you your Father knows.']],
  related: ['anxiety', 'failure', 'affirmations']
},
{
  slug: 'addiction', name: 'Addiction', hue: 'coral', art: 'Bible Verses for Addiction',
  h1: 'Bible Verses for Addiction and Recovery',
  title: 'Bible Verses for Addiction and Recovery (KJV)',
  desc: 'King James Bible verses for addiction, cravings and starting over, with a short prayer, help for the next hour, and a free 24/7 helpline.',
  intro: ['Maybe you’re fighting it right now. Maybe you already gave in tonight and you feel sick about it. Either way, you’re welcome here.', 'You won’t be shamed on this page. You’ve probably done plenty of that yourself.'],
  notes: {
    '1 Corinthians 10:13': ['There’s a way out of this hour', '“Suffer” means allow. Look for the way to escape, because sometimes it’s plain: a door, a phone, a different road home.'],
    'John 8:36': ['Free indeed', 'Indeed means really, for real. Most of us can’t free ourselves from this. That’s why somebody else had to be in the sentence.'],
    'Lamentations 3:22–23': ['New every morning', 'This was written in the ruins of a city, by someone who’d lost nearly everything. There’s fresh mercy in the morning, even after last night.']
  },
  more: [
    ['Romans 7:15', 'For “why do I keep doing this?”', 'In plain words: I don’t understand what I’m doing. What I want to do, I don’t, and the thing I hate is what I do. The apostle Paul wrote that. You’re not the only one.'],
    ['Psalm 40:1–2', 'For the pit', 'Miry clay is mud that pulls you back in when you climb. David didn’t climb out of it. He cried out, and he was brought up.'],
    ['Proverbs 24:16', 'For after a relapse', 'Seven times. The person in this verse is still called just, and what sets them apart is that they got up again.'],
    ['James 5:16', 'For keeping it a secret', 'Secrets feed this thing. Telling one safe person is one of the ways the Bible says healing comes.'],
    ['Galatians 5:1', 'For staying free', 'A yoke is the beam an ox wears to pull a load. You’ve been let out of it. Stand where you are and don’t put it back on tonight.']
  ],
  hold: ['A craving is a wave. It rises, and it passes, even if I don’t feed it.', 'A slip is something that happened. It doesn’t cancel the days I fought for.', 'I’m a person God loves who is fighting an addiction. The first part comes first.', 'I can tell the truth to one person today.'],
  prayers: [['In the middle of a craving', 'Jesus, right now. Not tomorrow, right now. Get me through ten minutes, and then I’ll ask You again. Amen.'], ['After you’ve slipped', 'Lord, I did it again. I’m not going to hide from You this time. Forgive me, clean me up, and help me tell somebody before I talk myself out of it. Amen.']],
  tonight: [['Give it ten minutes.', 'Tell yourself you’ll decide in ten. Then change rooms, go outside, or get in the shower. When it’s up, do another ten.'], ['Put distance in between.', 'Pour it out, hand it over, block the number, leave the house. Do it now while you’re thinking straight.'], ['Text one safe person.', '“I’m having a hard night and I don’t want to use. Can you talk?” If you’ve got nobody, the number below picks up.']],
  help: 'SAMHSA’s National Helpline: <a href="tel:18006624357">1-800-662-4357</a>. Free, confidential, 24/7. They can point you to treatment near you. <b>Two safety things:</b> stopping alcohol or benzos (like Xanax) all at once can be dangerous, so talk to a doctor first. And if someone won’t wake up, is barely breathing, or has a seizure, <a href="tel:911">call 911</a> right away.',
  qa: [['Will God forgive me for the same thing again?', 'Yes. His compassions fail not, and they’re new every morning. That isn’t permission to stay stuck. It means you can come back tonight, and you don’t have to wait until you’ve cleaned up first.'], ['Shouldn’t faith be enough? Do I really need treatment or meetings?', 'Taking the help is a way of using faith. The way to escape in 1 Corinthians 10:13 might turn out to be a counselor, a doctor, or a folding chair in a church basement.']],
  related: ['failure', 'armor-of-god', 'salvation']
},
{
  slug: 'loneliness', name: 'Loneliness', hue: 'steel', art: 'Bible Verses for Loneliness',
  h1: 'Bible Verses for Loneliness',
  title: 'Bible Verses for Loneliness (KJV) and a Prayer',
  desc: 'King James Bible verses for when you feel alone or forgotten, with plain words about each one, a short prayer, and one small way to reach out.',
  intro: ['You can be lonely in an empty apartment. You can be just as lonely in a full house, with people right there on the couch.', 'Whichever one this is, somebody thought of you when they made this page. They just didn’t know your name yet.'],
  notes: {
    'Deuteronomy 31:8': ['He got there first', 'He goes before you. Whatever room you walk into tomorrow, He’s been in it.'],
    'Psalm 27:10': ['For when it was family', 'David names the worst one, his own father and mother. Even then, somebody takes him up, the way you’d pick up a child.'],
    'Psalm 139:9–10': ['There’s no such place as too far', 'The other side of the sea was as far away as a person could think of. Even there. His hand holds you there.']
  },
  more: [
    ['Psalm 25:16', 'For saying it plainly', 'Desolate means alone. That word is a prayer in the Bible, so it can be one in your bedroom.'],
    ['John 14:18', 'For feeling orphaned', '“Comfortless” is a translation of the Greek word for orphans. Jesus was about to leave, and He promised His friends they wouldn’t be left on their own.'],
    ['Genesis 16:13', 'For feeling invisible', 'Hagar was a pregnant servant who had run off into the desert. As far as we’re told, nobody came looking for her. God did, and she gave Him a name: Thou God seest me.'],
    ['Isaiah 49:15–16', 'For feeling forgotten', 'Graven means carved. You don’t carve something into your hands if you’re planning to forget it.'],
    ['Hebrews 10:24–25', 'For the next step out', 'God’s answer to lonely is often a room with people in it. You could sit in the back row the first time. That counts.']
  ],
  hold: ['Lonely is something I feel. It isn’t proof that nobody cares.', 'People get quiet for a hundred reasons, and most of them aren’t about me.', 'I am seen right now, in this room, exactly as I am.', 'Reaching out first isn’t weak. Somebody has to go first.'],
  prayers: [['For an empty house', 'Lord, it’s too quiet. Sit with me while I make supper. Sit with me while I turn off the lights. Let me know You’re here. Amen.'], ['For a friend', 'God, I need a friend, a real one. Show me who else is lonely, and give me the nerve to say hello. Amen.']],
  tonight: [['Send one honest text.', '“Hey, you crossed my mind. How are you, really?” You’re not bothering them. There’s a good chance it makes their night.'], ['Put a voice in the room.', 'Read one of these verses out loud, or play an audio Bible. A quiet house feels different with Scripture in it.'], ['Pick one place to be this week.', 'A church, a class, a coffee counter, a place that needs volunteers. Same place, same time, every week. That’s how strangers turn into friends.']],
  help: call988 + ' You don’t have to be in danger to call. Lonely is reason enough.',
  qa: [['Why do I feel alone if God is with me?', 'Because you were made to need people, too. In Genesis, before anything had gone wrong, God looked at a man who had Him and said it wasn’t good to be alone. Missing people doesn’t mean your faith is weak.'], ['What if I’ve pushed everyone away?', 'Then start small with one of them. “I’ve been gone and I’m sorry. I miss you.” Some will answer and some may not. You’ll have told the truth, and that’s a real beginning.']],
  related: ['grief', 'fear', 'next-step']
},
{
  slug: 'failure', name: 'Feeling Like a Failure', hue: 'rose', art: 'When You Feel Like a Failure',
  h1: 'Bible Verses for When You Feel Like a Failure',
  title: 'Bible Verses for Feeling Like a Failure (KJV)',
  desc: 'King James Bible verses for when you feel like a failure, with plain words about each one, a short prayer, and a way to stand back up tomorrow.',
  intro: ['Maybe it was the marriage, the job, the business, the kids, or a promise you swore you’d keep. You’ve been over it so many times you could recite it.', 'The Bible is mostly about people who blew it. God kept showing up for them anyway.'],
  notes: {
    'Psalm 37:24': ['You can fall without being thrown away', 'It says though he fall. The falling is expected. So is the hand.'],
    '2 Corinthians 12:9': ['God’s strength shows up where yours quits', 'Paul begged three times for his trouble to be taken away. This was the answer he got, and he ended up glad of it.'],
    'Romans 8:1': ['Now', 'No condemnation, now. It doesn’t say later, after you’ve made up for it.']
  },
  more: [
    ['Micah 7:8', 'For the ones waiting to see you fail', 'When I fall, I shall arise. He says both parts out loud, and he says the second one while he’s still on the ground.'],
    ['Luke 22:31–32', 'For letting down someone you love', 'Peter was about to say three times that he never knew Jesus. Jesus knew it was coming and had already prayed for him. He’d also already given him something to do afterward.'],
    ['Philippians 3:13–14', 'For the past you keep replaying', 'Paul had hurt people before he met Jesus. “Forgetting” here means he quit letting it steer.'],
    ['Philippians 1:6', 'For feeling unfinished', 'You are unfinished. So is everybody. The One who started the work in you hasn’t put down His tools.'],
    ['Psalm 103:13–14', 'For being too hard on yourself', 'He remembers you’re dust. God’s expectations of you were never as unreasonable as yours are.']
  ],
  hold: ['It didn’t work. That’s a sentence about it, not a sentence on me.', 'I know things now that I didn’t know before. That isn’t nothing.', 'Shame says hide. God says come here.', 'I can make one thing right this week, even if I can’t make it all right.'],
  prayers: [['When you owe somebody an apology', 'Lord, I hurt someone, and I can’t undo it. Give me plain words and no excuses. Help me say it, and help me live with whatever they answer. Amen.'], ['For tomorrow', 'God, I have to get up and face it. Go in ahead of me. Let me do one thing well tomorrow, and let that be enough. Amen.']],
  tonight: [['Write one true sentence.', 'Change “I’m a failure” to what happened: “I lost the job.” “I yelled at my son.” You can work with a sentence like that.'], ['Pick one repair.', 'An apology, a phone call, a form, a sink full of dishes. Choose the smallest one and do it tomorrow before noon.'], ['Stop the trial for tonight.', 'You’re the judge, the jury and the one in the chair, and it’s two in the morning. Court’s closed. Go to bed.']],
  help: call988,
  qa: [['Who failed in the Bible and still got used by God?', 'Moses killed a man. David took another man’s wife and had him killed. Jonah ran the other way. Peter denied Jesus three times. Not one of those was small, and God wasn’t finished with any of them.'], ['How do I know God isn’t done with me?', 'You’re still here, and something in you still wants to be right with Him. Philippians 1:6 says the One who began a good work will perform it, which means He’ll see it through.']],
  related: ['addiction', 'affirmations', 'salvation']
}
];
