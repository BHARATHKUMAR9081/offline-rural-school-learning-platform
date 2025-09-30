export function speakText(text, lang='en-IN') {
  if (!('speechSynthesis' in window)) {
    alert('Browser does not support Text-to-Speech');
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  window.speechSynthesis.speak(u);
}
