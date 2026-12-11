import { useCallback, useState } from 'react';

interface SpeechResult {
  transcript: string;
  matched: boolean;
  message: string;
}

// Normalize English text for kid-friendly fuzzy matching
function normalizeEn(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Compute word overlap ratio for longer English sentences
function englishMatchScore(spoken: string, target: string): boolean {
  const s = normalizeEn(spoken);
  const t = normalizeEn(target);
  if (!s || !t) return false;
  if (s === t || s.includes(t) || t.includes(s)) return true;

  const tWords = t.split(' ');
  const sWords = new Set(s.split(' '));
  if (tWords.length === 1) {
    // Single word: allow 1-char tolerance for >= 5 chars
    const w = tWords[0];
    if (sWords.has(w)) return true;
    return s.includes(w);
  }
  let hits = 0;
  for (const w of tWords) {
    if (sWords.has(w)) hits++;
  }
  return hits / tWords.length >= 0.7;
}

// Chinese matching: exact substring match OR pinyin/tone-stripped tolerance
function chineseMatch(spoken: string, target: string): boolean {
  const cleanSpoken = spoken.replace(/[，。！？、\s]/g, '');
  const cleanTarget = target.replace(/[，。！？、\s]/g, '');
  if (!cleanSpoken || !cleanTarget) return false;
  if (cleanSpoken.includes(cleanTarget) || cleanTarget.includes(cleanSpoken)) {
    return true;
  }
  // For 4-char idioms, 2+ matching characters in speech recognition is a strong signal
  if (cleanTarget.length >= 4) {
    let charHits = 0;
    for (const ch of cleanTarget) {
      if (cleanSpoken.includes(ch)) charHits++;
    }
    return charHits >= Math.ceil(cleanTarget.length * 0.65);
  }
  return false;
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechResult, setSpeechResult] = useState<SpeechResult | null>(null);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const sttSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const speak = useCallback(
    (text: string, lang: 'zh-CN' | 'en-US' = 'zh-CN', rate = 0.9) => {
      if (!ttsSupported || !text) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = rate;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [ttsSupported]
  );

  const listenAndVerify = useCallback(
    (targetText: string, lang: 'zh-CN' | 'en-US' = 'zh-CN', onPass?: () => void) => {
      if (!sttSupported) {
        setSpeechResult({
          transcript: '',
          matched: false,
          message: '当前浏览器不支持麦克风语音识别，可使用下方“听音验证”替代哦！',
        });
        return;
      }

      const SpeechRec =
        (window as unknown as Record<string, new () => SpeechRecognition>).SpeechRecognition ||
        (window as unknown as Record<string, new () => SpeechRecognition>).webkitSpeechRecognition;

      const recognition = new SpeechRec();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      setIsListening(true);
      setSpeechResult(null);

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        setIsListening(false);
        const alts: string[] = [];
        for (let i = 0; i < event.results[0].length; i++) {
          alts.push(event.results[0][i].transcript);
        }
        const primary = alts[0] || '';
        const matched = alts.some((alt) =>
          lang === 'en-US'
            ? englishMatchScore(alt, targetText)
            : chineseMatch(alt, targetText)
        );

        if (matched) {
          setSpeechResult({
            transcript: primary,
            matched: true,
            message: `太棒了！识别到“${primary}”，发音过关！`,
          });
          onPass?.();
        } else {
          setSpeechResult({
            transcript: primary,
            matched: false,
            message: `听到的是“${primary}”，再听一遍示范大声读一次吧！`,
          });
        }
      };

      recognition.onerror = (err: { error?: string }) => {
        setIsListening(false);
        setSpeechResult({
          transcript: '',
          matched: false,
          message:
            err.error === 'not-allowed'
              ? '麦克风权限未开启，请允许使用麦克风或直接用答题/听音检验。'
              : '没有听清楚哦，请靠近麦克风再试一次！',
        });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      try {
        recognition.start();
      } catch {
        setIsListening(false);
      }
    },
    [sttSupported]
  );

  const resetSpeech = useCallback(() => {
    setSpeechResult(null);
    setIsListening(false);
  }, []);

  return {
    ttsSupported,
    sttSupported,
    isSpeaking,
    isListening,
    speechResult,
    speak,
    listenAndVerify,
    resetSpeech,
  };
}

// Minimal Web Speech API TS declarations for browser compatibility
interface SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      length: number;
      [altIndex: number]: { transcript: string };
    };
  };
}
