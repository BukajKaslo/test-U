/* ...existing code... */
const textarea = document.getElementById('textInput');
const wordCountEl = document.getElementById('wordCount');
const charCountEl = document.getElementById('charCount');
const charCountWithSpacesEl = document.getElementById('charCountWithSpaces');
const sentenceCountEl = document.getElementById('sentenceCount');
const avgSyllablesEl = document.getElementById('avgSyllables');
const fleschEl = document.getElementById('flesch');
const silentTimeEl = document.getElementById('silentTime');
const aloudTimeEl = document.getElementById('aloudTime');
const gradeExplainEl = document.getElementById('gradeExplain');
const clearBtn = document.getElementById('clearBtn');

clearBtn.addEventListener('click', ()=> {
  textarea.value = '';
  update();
  textarea.focus();
});

textarea.addEventListener('input', debounce(update, 200));

function update(){
  const text = textarea.value.trim();
  if(!text){
    wordCountEl.textContent = '0';
    charCountEl.textContent = '0';
    charCountWithSpacesEl.textContent = '0';
    sentenceCountEl.textContent = '0';
    avgSyllablesEl.textContent = '0.0';
    fleschEl.textContent = '0';
    silentTimeEl.textContent = '0s';
    aloudTimeEl.textContent = '0s';
    gradeExplainEl.textContent = '';
    return;
  }

  const charsWithSpaces = text.length;
  const charsNoSpaces = text.replace(/\s+/g,'').length;
  const words = tokenizeWords(text);
  const wordCount = words.length;
  const sentences = splitSentences(text).length || 1;

  // syllable counting: heuristic
  let totalSyllables = 0;
  for(const w of words){
    totalSyllables += countSyllables(w);
  }
  const avgSyllables = wordCount ? (totalSyllables / wordCount) : 0;

  // Flesch Reading Ease:
  // 206.835 - 1.015*(words/sentences) - 84.6*(syllables/words)
  const fleschRaw = 206.835 - 1.015 * (wordCount / sentences) - 84.6 * (avgSyllables);
  // clamp 0-100
  const flesch = Math.max(0, Math.min(100, Math.round(fleschRaw)));

  // reading times
  const silentWpm = 200;
  const aloudWpm = 130;
  const silentSec = Math.round((wordCount / silentWpm) * 60);
  const aloudSec = Math.round((wordCount / aloudWpm) * 60);

  // update UI
  wordCountEl.textContent = formatNumber(wordCount);
  charCountEl.textContent = formatNumber(charsNoSpaces);
  charCountWithSpacesEl.textContent = formatNumber(charsWithSpaces);
  sentenceCountEl.textContent = formatNumber(sentences);
  avgSyllablesEl.textContent = avgSyllables.toFixed(1);
  fleschEl.textContent = flesch;
  silentTimeEl.textContent = formatSeconds(silentSec);
  aloudTimeEl.textContent = formatSeconds(aloudSec);
  gradeExplainEl.innerHTML = explainFlesch(flesch);
}

function tokenizeWords(text){
  // split on whitespace and punctuation, keep simple words only
  return text
    .replace(/[\u2018\u2019\u201C\u201D]/g, "'")
    .split(/[\s\n\r]+/)
    .map(w => w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g,''))
    .filter(Boolean);
}

function splitSentences(text){
  // basic sentence splitter: .!? plus newlines with heuristics
  const cleaned = text.replace(/\n+/g, '. ');
  const parts = cleaned.split(/(?<=[.!?])\s+/);
  return parts.map(p => p.trim()).filter(Boolean);
}

function countSyllables(word){
  // simple heuristic algorithm (not perfect but fast)
  const w = word.toLowerCase().replace(/[^a-z]/g,'');
  if(!w) return 0;
  const exceptions = { 'the':1, 'people':2 };
  if(exceptions[w]) return exceptions[w];
  // remove trailing e
  let s = w.replace(/e$/,'');
  // count vowel groups
  const matches = s.match(/[aeiouy]{1,2}/g);
  let count = matches ? matches.length : 0;
  // adjustments
  if(w.length <= 3) count = 1;
  return Math.max(1, count);
}

function formatSeconds(sec){
  if(sec < 60) return sec + 's';
  const m = Math.floor(sec/60);
  const s = sec % 60;
  return `${m}m${s ? ' ' + s + 's' : ''}`;
}

function explainFlesch(score){
  // provide short explanation and recommendation
  let label = '';
  if(score >= 90) label = 'Very easy — easily understood by an average 11-year-old.';
  else if(score >= 80) label = 'Easy — conversational English.';
  else if(score >= 70) label = 'Fairly easy.';
  else if(score >= 60) label = 'Plain English — easily understood by 13- to 15-year-olds.';
  else if(score >= 50) label = 'Fairly difficult.';
  else if(score >= 30) label = 'Difficult to read.';
  else label = 'Very difficult — best for academic or specialized texts.';
  return `<strong>Score:</strong> ${score} — ${label}`;
}

function formatNumber(n){
  return n.toLocaleString();
}

function debounce(fn, t=150){
  let id;
  return (...args)=>{
    clearTimeout(id);
    id = setTimeout(()=>fn(...args), t);
  };
}

// initial update
update();
/* ...existing code... */

