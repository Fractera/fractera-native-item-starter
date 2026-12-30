// Written by `npm run own` out of the folders of own/. Do not edit: change the folder and run it again.
import * as tool_pictures_cover from './tools/pictures/cover/run.mjs'
import * as tool_sound_voice$over from './tools/sound/voice-over/run.mjs'
import * as tool_texts_post from './tools/texts/post/run.mjs'
import * as engine_painter from './engines/painter/call.mjs'
import * as engine_speaker from './engines/speaker/call.mjs'
import * as engine_writer from './engines/writer/call.mjs'

/** @type {Record<string, any>} */
export const GROUPS = {
  "pictures": { what: "Pictures for a post, a page or a letter.", tools: {
    "cover": { sheet: {"name":"cover","what":"Draws a cover with a title and a line under it.","version":"1.0.0","changed":"2026-12-30","engines":["painter"],"input":{"type":"object","required":["title"],"properties":{"title":{"type":"string","minLength":1,"maxLength":90,"description":"the words on the cover"},"line":{"type":"string","maxLength":120,"description":"a smaller line under the title"},"shape":{"type":"string","enum":["wide","square","tall"],"default":"wide","description":"wide for a page, square for a post, tall for a story"},"mood":{"type":"string","enum":["day","night"],"default":"day"}}},"answer":"The size of the picture, and the picture itself as a file: cover.svg.","wait":20,"seats":2}, examples: [{"when":"A cover for a post about a fishing trip","ask":{"order":"214","number":"post-31-cover","input":{"title":"Fishing at dawn","line":"What the bay gave us in December","shape":"square"}},"answer":{"file":"cover.svg","width":1080,"height":1080}},{"when":"A dark cover for a page","ask":{"input":{"title":"Northern lights","mood":"night"}},"answer":{"file":"cover.svg","width":1200,"height":630}}], ...tool_pictures_cover },
  } },
  "sound": { what: "Voice and sound for a film or a page.", tools: {
    "voice-over": { sheet: {"name":"voice-over","what":"Reads a text aloud, part by part.","version":"1.0.0","changed":"2026-12-30","engines":["speaker"],"input":{"type":"object","required":["text"],"properties":{"text":{"type":"string","minLength":1,"maxLength":4000,"description":"what is read; every sentence becomes a part"},"voice":{"type":"string","enum":["low","high"],"default":"low"}}},"answer":"How many parts and seconds there are, and a file for each part: part-1.wav, part-2.wav.","wait":1,"seats":1,"queue":5,"erase":["text"],"events":[{"name":"part-ready","what":"one more part of a voice-over can be taken"}]}, examples: [{"when":"The voice of a short film, taken later by its number","ask":{"order":"209","number":"film-7-voice","wait":0,"input":{"text":"The bay is quiet. The ice sings under the boots. Nobody is in a hurry.","voice":"low"}},"answer":{"parts":3,"seconds":4.1}}], ...tool_sound_voice$over },
  } },
  "texts": { what: "Short texts, ready to be sent or published.", tools: {
    "post": { sheet: {"name":"post","what":"Writes a post of a few lines, dated by the day of the person it is for.","version":"1.0.0","changed":"2026-12-30","engines":["writer"],"needs":["tz"],"input":{"type":"object","required":["topic"],"properties":{"topic":{"type":"string","minLength":3,"maxLength":200,"description":"what the post is about"},"points":{"type":"array","maxItems":5,"items":{"type":"string","maxLength":160},"description":"what must be said, a line each"}}},"answer":"The text and the day it is dated by.","wait":20,"seats":4}, examples: [{"when":"A post for a person who lives in Vladivostok, asked for while it is still yesterday in Madrid","ask":{"order":"214","number":"post-31-text","at":"2026-12-30T08:10:00+10:00","tz":"Asia/Vladivostok","input":{"topic":"Fishing at dawn","points":["The ice held","Three smelts and a frozen thermos"]}},"answer":{"text":"Wednesday, 30 December. Fishing at dawn.\n\n· The ice held\n· Three smelts and a frozen thermos","date":"2026-12-30"}}], ...tool_texts_post },
  } },
}

/** @type {Record<string, any>} */
export const ENGINES = {
  "painter": { sheet: {"name":"painter","service":"Sample painter","what":"Draws a cover by code. A sample: replace it with a service that draws.","model":null,"price":{"micros":0,"per":"call"},"payer":"nobody","limit":30,"changed":"2026-12-30"}, ...engine_painter },
  "speaker": { sheet: {"name":"speaker","service":"Sample speaker","what":"Makes a soft tone for every word. A sample that asks for a key, so that every refusal can be rehearsed for nothing.","model":null,"price":{"micros":0,"per":"call"},"payer":"caller","env":"SAMPLE_SPEAKER_KEY","keys":"https://fractera.ai","limit":5,"changed":"2026-12-30"}, ...engine_speaker },
  "writer": { sheet: {"name":"writer","service":"Sample writer","what":"Puts a post together by code. A sample: replace it with a service that writes.","model":null,"price":{"micros":0,"per":"call"},"payer":"nobody","limit":30,"changed":"2026-12-30"}, ...engine_writer },
}

/** @type {any[]} */
export const VERSIONS = [{"version":"1.0.0","date":"2026-12-30","title":"The starter with three sample tools","tools":{"pictures/cover":"1.0.0","texts/post":"1.0.0","sound/voice-over":"1.0.0"},"what":"Three sample tools of three groups: a cover, a post and a voice-over. They cost nothing."}]
