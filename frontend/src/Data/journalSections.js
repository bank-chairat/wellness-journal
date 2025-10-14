
// Define prompts and sentence starters
const sections = {
  self: {
    title: "Self-Reflection",
    prompts: [
      { question: "What are three things I’ve learned about myself this week?", starter: "This week, I learned that..." },
      { question: "When did I feel most at peace recently, and why?", starter: "I felt most at peace when..." },
      { question: "What do I need to let go of right now?", starter: "Right now, I need to let go of..." },
      { question: "What are my biggest fears, and where do they come from?", starter: "One of my biggest fears is..." },
      { question: "How have I grown in the past year?", starter: "Over the past year, I’ve grown by..." }
    ]
  },
  goals: {
    title: "Goal & Productivity",
    prompts: [
      { question: "What are my top 3 goals for the month?", starter: "My top 3 goals are..." },
      { question: "What small step can I take today toward my long-term vision?", starter: "A small step I can take today is..." },
      { question: "What distracted me the most this week? How can I improve?", starter: "I was distracted by... and I can improve by..." },
      { question: "What’s one habit I’d like to develop, and why?", starter: "I’d like to develop the habit of..." },
      { question: "If I had no fear, what would I pursue?", starter: "If fear weren’t a factor, I’d pursue..." }
    ]
  },
  mental: {
    title: "Emotional Check-in",
    prompts: [
      { question: "How am I feeling right now—physically, emotionally, mentally?", starter: "Right now, I feel..." },
      { question: "What’s been weighing on my mind lately?", starter: "Lately, I’ve been thinking a lot about..." },
      { question: "What activities help me recharge?", starter: "I recharge by..." },
      { question: "What are three things I’m grateful for today?", starter: "Today I’m grateful for..." },
      { question: "How do I usually deal with stress—and is it working?", starter: "I deal with stress by..." }
    ]
  },
  mindfulness: {
    title: "Mindfulness & Gratitude",
    prompts: [
      { question: "What’s something beautiful I noticed today?", starter: "Something beautiful I noticed was..." },
      { question: "Describe a recent moment of joy or calm.", starter: "A moment of joy/calm was when..." },
      { question: "What does “being present” mean to me?", starter: "Being present means..." },
      { question: "Who or what am I most thankful for right now?", starter: "Right now, I’m thankful for..." },
      { question: "How can I bring more mindfulness into my daily routine?", starter: "I can be more mindful by..." }
    ]
  },
  relationships: {
    title: "Relationships & Social Life",
    prompts: [
      { question: "Who makes me feel seen and valued?", starter: "I feel seen and valued by..." },
      { question: "How have I shown love to someone this week?", starter: "I showed love to someone by..." },
      { question: "What’s a difficult conversation I’ve been avoiding?", starter: "A hard conversation I’ve been avoiding is..." },
      { question: "How do I support others, and how do they support me?", starter: "I support others by..." },
      { question: "Who do I want to reconnect with—and why?", starter: "I want to reconnect with..." }
    ]
  },
  morning: {
    title: "Morning Journal",
    prompts: [
      { question: "What am I looking forward to today?", starter: "Today, I’m looking forward to..." },
      { question: "What is one intention I want to set for the day?", starter: "My intention today is to..." },
      { question: "How do I want to feel today, and what can I do to support that?", starter: "I want to feel ___, and I can support that by..." },
      { question: "What are three things I’m grateful for this morning?", starter: "This morning, I’m grateful for..." },
      { question: "What is one thing I can do today to move closer to my goals?", starter: "To move toward my goals, I will..." },
      { question: "What mindset do I want to carry into the day?", starter: "The mindset I want today is..." },
      { question: "What’s something kind I can do for someone today?", starter: "A kind thing I can do today is..." },
      { question: "What’s one thing I’ll do today just for myself?", starter: "Something I’ll do for myself is..." },
      { question: "If today goes perfectly, what would it look like?", starter: "A perfect day today would look like..." },
      { question: "What’s one challenge I might face today, and how can I handle it gracefully?", starter: "A challenge I might face is..." }
    ]
  },
  evening: {
    title: "Evening Reflection",
    prompts: [
      { question: "What went well today?", starter: "Something that went well today was..." },
      { question: "What challenged me, and how did I respond?", starter: "A challenge I faced today was..." },
      { question: "Did I act in alignment with my values today?", starter: "Today, I lived my values by..." },
      { question: "What’s something I learned today?", starter: "Today I learned..." },
      { question: "How can I make tomorrow a little better?", starter: "I can make tomorrow better by..." }
    ]
  }
};

export default sections;