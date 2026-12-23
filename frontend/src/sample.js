// Made-up entries, dated back from today so the demo always looks lived in.
const S = [
  [0, "Slept eight hours and it shows. Made eggs, opened the window, got to class early. A quiet, good start.", "calm", "rest"],
  [1, "Hit a new bench record today. Three plates felt light for the first rep. The gym is the one place where my head goes quiet.", "proud", "the gym"],
  [2, "Called my mom tonight. It's hard being this far from home, and the time difference makes it worse. I miss the food more than I want to admit.", "sad", "family"],
  [3, "Exam went better than I thought. Two problems I practiced last night showed up almost exactly.", "relieved", "exams"],
  [4, "Midterm tomorrow and I don't feel ready. I keep rereading the same notes instead of doing practice problems.", "anxious", "exams"],
  [5, "Spent the whole afternoon debugging and it turned out to be one missing await. Annoyed at myself, but also kind of laughing about it.", "frustrated", "coding"],
  [6, "Went to Reading Terminal with friends after class. Didn't talk about school once. Needed that.", "happy", "friends"],
  [7, "Slept four hours. Everything today felt heavy and slow. I need to stop pushing work to midnight.", "tired", "sleep"],
  [8, "Got the internship interview email! Nervous but mostly excited. Going to prep this weekend.", "excited", "work"],
  [9, "Training felt off and the numbers went down. Trying not to read too much into one bad session.", "frustrated", "the gym"],
  [10, "Quiet day. Did my readings, cooked, went for a walk along the Schuylkill. Nothing special, and that was fine.", "calm", "rest"],
  [11, "The experiment finally showed the plateau I was looking for. Stayed up too late watching the curves.", "excited", "school"],
  [13, "Group project teammate went silent again two days before the deadline. Ended up doing their part.", "angry", "school"],
  [14, "Long call with my little brother about his exams. Proud of how hard he's working.", "loved", "family"],
  [16, "Finished the circuits lab report. The readings kept drifting, but it was a loose ground the whole time. Feels good to have it done.", "relieved", "school"],
  [18, "Cooked for my roommates and burned the garlic. They ate all of it anyway. We laughed for an hour.", "happy", "friends"],
  [20, "Worried about money this month. I made a list, and the list was shorter than the worry.", "anxious", "the day"],
  [21, "First cold day. Walked home the long way and listened to one album from start to finish.", "calm", "rest"],
  [24, "Nobody answered my messages today. I know they're busy. It still felt lonely.", "sad", "friends"],
  [26, "Deadlift day. Slow, heavy, honest. Left feeling like a person again.", "proud", "the gym"],
  [28, "Two exams in one week. I can feel my shoulders in my ears.", "anxious", "exams"],
  [31, "My professor said my question was a good one. I'm going to live on that for a week.", "happy", "school"],
  [33, "I'm starting to like it here. I noticed because I called it home by accident.", "hopeful", "family"],
]
export const sample = () => S.map(([d, text, feeling, about], i) => {
  const t = new Date()
  t.setDate(t.getDate() - d)
  t.setHours(d ? 21 + i % 3 : 9, (i * 23 + 40) % 60, 0, 0)
  return { id: `s${i}`, at: Math.min(t.getTime(), Date.now() - 6e5), text, feeling, about, star: i === 1 || i === 15 || i === 22 }
})
