export const levels = { A1: '入门', A2: '基础', B1: '进阶' }

export const topics = {
  daily: { label: '日常对话', title: '从日常对话开始', description: '练习开口、回应和自然衔接。' },
  travel: { label: '旅行英语', title: '带着英语去旅行', description: '练习问路、点餐和办理入住。' },
  work: { label: '职场英语', title: '自信地用英语工作', description: '练习会议、协作和日常沟通。' },
}

const lessons = {
  daily: {
    A1: [
      ['nearby', '在附近', 'Is there a café nearby?', '这附近有咖啡馆吗？'],
      ['usually', '通常', 'I usually walk to work.', '我通常走路去上班。'],
      ['later', '稍后', 'Can I call you later?', '我可以稍后给你打电话吗？'],
      ['busy', '忙碌的', 'Are you busy this afternoon?', '你今天下午忙吗？'],
      ['together', '一起', 'We can go together.', '我们可以一起去。'],
      ['early', '提早、提前', 'I got here a little early.', '我到得早了一点。'],
    ],
    A2: [
      ['grab', '（非正式）去买或吃喝点东西', 'Do you want to grab a coffee?', '要不要一起去喝杯咖啡？'],
      ['sounds good', '听起来不错', 'That sounds good to me.', '我觉得这样挺好。'],
      ['caught', '听清了、听懂了', "I didn't catch your name.", '我没听清你的名字。', 'catch'],
      ['drop by', '顺道拜访', 'Feel free to drop by this weekend.', '这个周末有空就过来坐坐。'],
      ['running late', '快要迟到', "I'm running a little late.", '我可能要晚到一会儿。'],
      ['pick up', '顺路接人', 'Can you pick me up after class?', '下课后你能来接我吗？'],
    ],
    B1: [
      ['catch up', '叙旧、聊聊近况', "Let's catch up over lunch sometime.", '改天一起吃午饭聊聊近况吧。'],
      ['mean to', '打算、想要', "I've been meaning to ask you about that.", '我一直想问问你那件事。'],
      ['work for', '（时间或安排）对某人合适', 'Would next Friday work for you?', '下周五你方便吗？'],
      ['turn out', '最后发现、结果是', 'It turned out to be much easier than I expected.', '结果比我想象的容易多了。'],
      ['in the mood for', '有兴致做某事', "I'm in the mood for something spicy.", '我想吃点辣的。'],
      ['on second thought', '再一想、改变主意', "On second thought, let's stay in tonight.", '再想想，我们今晚还是待在家吧。'],
    ],
  },
  travel: {
    A1: [
      ['station', '车站', 'Where is the train station?', '火车站在哪里？'],
      ['ticket', '票', 'I need a ticket to Oxford.', '我需要一张去牛津的车票。'],
      ['room', '房间', "I'd like a room for two.", '我想要一间双人房。'],
      ['map', '地图', 'Do you have a map of the city?', '你有城市地图吗？'],
      ['menu', '菜单', 'Can I see the menu, please?', '可以给我看一下菜单吗？'],
      ['leave', '离开、出发', 'What time does the bus leave?', '公交车几点出发？'],
    ],
    A2: [
      ['reservation', '预订', 'I have a reservation under Chen.', '我用陈这个名字预订了。'],
      ['transfer', '换乘', 'Where do I transfer to the blue line?', '我在哪里换乘蓝线？'],
      ['receipt', '收据', 'Could I get a receipt, please?', '可以给我一张收据吗？'],
      ['platform', '站台', 'Which platform does the train leave from?', '火车从哪个站台出发？'],
      ['check in', '办理入住', 'Is it too early to check in?', '现在办理入住会不会太早？'],
      ['tap water', '自来水', 'Is the tap water safe to drink?', '这里的自来水可以直接喝吗？'],
    ],
    B1: [
      ['recommend', '推荐', 'Could you recommend a quieter spot nearby?', '你能推荐附近一个安静些的地方吗？'],
      ['hold on to', '替人保管、留着', 'Could you hold on to my luggage until this evening?', '可以帮我保管行李到今晚吗？'],
      ['included', '包含在内的', 'Is breakfast included in the room rate?', '房费包含早餐吗？'],
      ['delayed', '延误的', 'Our flight has been delayed by two hours.', '我们的航班延误了两个小时。'],
      ['get around', '四处出行', "What's the easiest way to get around the city?", '在这座城市里怎么出行最方便？'],
      ['accommodate', '容纳、安排', 'Would you be able to accommodate a group of six?', '可以安排我们六个人的座位吗？'],
    ],
  },
  work: {
    A1: [
      ['meeting', '会议', 'The meeting starts at ten.', '会议十点开始。'],
      ['send', '发送', 'Can you send me the file?', '你能把文件发给我吗？'],
      ['ready', '准备好的', 'The report is ready.', '报告已经准备好了。'],
      ['help', '帮助', 'Do you need any help?', '你需要帮忙吗？'],
      ['email', '电子邮件', 'I got your email this morning.', '我今天早上收到了你的邮件。'],
      ['join', '参加', 'Can you join our call?', '你能参加我们的电话会议吗？'],
    ],
    A2: [
      ['deadline', '截止时间', 'When is the deadline for this project?', '这个项目的截止时间是什么时候？'],
      ['update', '最新进展', 'Could you give me a quick update?', '你能简要告诉我最新进展吗？'],
      ['available', '有空的、可用的', "I'm available after lunch.", '我午饭后有空。'],
      ['review', '审阅、检查', 'Could you review this before Friday?', '你能在周五前审阅一下这个吗？'],
      ['reschedule', '重新安排时间', 'Can we reschedule the meeting for tomorrow?', '我们能把会议改到明天吗？'],
      ['feedback', '反馈意见', "I'd appreciate your feedback on the draft.", '希望你能对这份草稿提些意见。'],
    ],
    B1: [
      ['clarify', '澄清、说明', 'Could you clarify what you mean by that?', '你能说明一下你的意思吗？'],
      ['follow up', '后续跟进', "I'll follow up with a summary after the meeting.", '会后我会发一份总结来跟进。'],
      ['prioritize', '优先处理', 'We should prioritize the changes that affect customers.', '我们应该优先处理影响客户的变更。'],
      ['scope', '范围', 'That request is outside the scope of this project.', '那个请求超出了本项目的范围。'],
      ['walk through', '逐步讲解', 'Could you walk us through your proposal?', '你能带我们逐步了解一下你的提案吗？'],
      ['hand over', '移交', "I'll hand over the project once the tests are complete.", '测试完成后我会移交这个项目。'],
    ],
  },
}

const dailyPhrases = [
  ['One step at a time.', '一步一步来。'],
  ["It's worth a try.", '值得一试。'],
  ['A little progress each day adds up.', '每天进步一点点，积少成多。'],
  ['What do you have in mind?', '你有什么想法？'],
  ['Let me think about it.', '让我想一想。'],
  ['Take your time.', '慢慢来。'],
  ["That makes sense.", '这就说得通了。'],
]

export function getLesson(topic, level) {
  return lessons[topic][level].map(([word, definition, sentence, translation, dictionaryWord], index) => ({
    id: `${topic}-${level}-${index + 1}`, word: dictionaryWord ?? word, definition, sentence, translation,
  }))
}

export const phrases = dailyPhrases.map(([sentence, translation], index) => ({
  id: `phrase-${index + 1}`, word: sentence, definition: translation, sentence, translation,
}))

export const allEntries = new Map([
  ...Object.keys(topics).flatMap((topic) => Object.keys(levels).flatMap((level) => getLesson(topic, level))),
  ...phrases,
].map((entry) => [entry.id, entry]))

export const skills = [
  { id: 'vocab', title: '词汇练习', description: '在句子里认识新词，记住真实用法。', minutes: 3 },
  { id: 'listening', title: '听力理解', description: '听懂常用句子，抓住关键信息。', minutes: 4 },
  { id: 'sentence', title: '句子表达', description: '动手排列单词，组成地道的英文句子。', minutes: 5 },
]

// Reuse saved word IDs and sentence playback in the existing notebook.
import {weekData} from './weekData.js'
weekData.forEach(({words},day)=>words.forEach(([word,,definition,,sentence,translation],i)=>{
  const id='week-'+day+'-'+i
  allEntries.set(id,{id,word,definition,sentence,translation})
}))
