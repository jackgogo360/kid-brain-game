import { useState, useEffect } from 'react';
import { Volume2, Mic, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { type KnowledgeCard, SUBJECT_META, DIFFICULTY_META } from '../types';
import { useSpeech } from '../hooks/useSpeech';

interface KnowledgeRescueModalProps {
  card: KnowledgeCard;
  reasonText: string;
  onSuccess: (card: KnowledgeCard, stars: number, coins: number) => void;
  onWrongAttempt: (card: KnowledgeCard) => void;
}

export const KnowledgeRescueModal: React.FC<KnowledgeRescueModalProps> = ({
  card,
  reasonText,
  onSuccess,
  onWrongAttempt,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [quizPassed, setQuizPassed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [speechPassed, setSpeechPassed] = useState(false);
  const [hadWrong, setHadWrong] = useState(false);

  const {
    ttsSupported,
    isSpeaking,
    isListening,
    speechResult,
    speak,
    listenAndVerify,
    resetSpeech,
  } = useSpeech();

  useEffect(() => {
    setSelected(null);
    setQuizPassed(false);
    setShowHint(false);
    setSpeechPassed(false);
    setHadWrong(false);
    resetSpeech();
  }, [card.id, resetSpeech]);

  const subj = SUBJECT_META[card.subject];
  const diff = DIFFICULTY_META[card.difficulty];
  const baseStars = Math.round(10 * diff.multiplier);
  const baseCoins = Math.round(8 * diff.multiplier);

  const handleOptionClick = (opt: string) => {
    if (quizPassed) return;
    setSelected(opt);
    if (opt === card.answer) {
      setQuizPassed(true);
    } else {
      setShowHint(true);
      if (!hadWrong) {
        setHadWrong(true);
        onWrongAttempt(card);
      }
    }
  };

  const handleContinue = () => {
    const bonus = speechPassed ? 5 : 0;
    onSuccess(card, baseStars + bonus, baseCoins + bonus);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel">
        {/* Top Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge-pill" style={{ background: subj.bg, color: subj.color }}>
              {subj.emoji} {subj.label}
            </span>
            <span className={`badge-pill ${diff.badgeClass}`}>{diff.label}</span>
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#2563eb' }}>
            ⭐ +{baseStars} · 🪙 +{baseCoins}
          </span>
        </div>

        <div
          style={{
            background: '#eff6ff',
            border: '2px solid #bfdbfe',
            borderRadius: 12,
            padding: '10px 14px',
            marginBottom: 16,
            fontSize: 14,
            fontWeight: 800,
            color: '#1e40af',
          }}
        >
          💡 {reasonText}
        </div>

        {/* Micro-Learning Knowledge Card */}
        <div
          style={{
            background: '#fffbeb',
            border: '2px solid #fde68a',
            borderRadius: 16,
            padding: 16,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 8,
              flexWrap: 'wrap',
            }}
          >
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#92400e' }}>
              📖 知识小卡片：{card.title}
            </h3>
            {ttsSupported && (
              <button
                type="button"
                className="btn-tactile btn-amber"
                style={{ padding: '6px 12px', fontSize: 13 }}
                onClick={() =>
                  speak(
                    card.speechText || `${card.title}。${card.knowledge}`,
                    card.speechLang || 'zh-CN'
                  )
                }
              >
                <Volume2 size={15} /> {isSpeaking ? '朗读中...' : '听一听示范'}
              </button>
            )}
          </div>

          <p
            style={{
              margin: '0 0 8px',
              fontSize: 15,
              fontWeight: 700,
              color: '#1e293b',
              whiteSpace: 'pre-line',
            }}
          >
            {card.knowledge}
          </p>
          {card.extension && (
            <p style={{ margin: 0, fontSize: 13, color: '#78350f' }}>
              ✨ <strong>扩展小百科：</strong>
              {card.extension}
            </p>
          )}

          {card.svgAsset && (
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <img
                src={card.svgAsset}
                alt={card.title}
                style={{ maxWidth: 280, borderRadius: 10, background: '#fff' }}
              />
            </div>
          )}

          {/* Optional Speech Recognition Challenge */}
          {card.speechText && (
            <div
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px dashed #fcd34d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: '#92400e' }}>
                🎤 跟读奖励挑战（+5⭐/🪙）：大声读出「<strong>{card.speechText}</strong>」
                {card.speechPinyin ? ` (${card.speechPinyin})` : ''}
              </div>
              <button
                type="button"
                className={`btn-tactile ${speechPassed ? 'btn-success' : 'btn-soft'}`}
                style={{ padding: '6px 12px', fontSize: 13 }}
                disabled={isListening || speechPassed}
                onClick={() =>
                  listenAndVerify(
                    card.speechText!,
                    card.speechLang || 'zh-CN',
                    () => setSpeechPassed(true)
                  )
                }
              >
                <Mic size={15} />{' '}
                {speechPassed ? '发音已过关！' : isListening ? '请大声朗读...' : '开始跟读'}
              </button>
              {speechResult && (
                <div
                  style={{
                    width: '100%',
                    fontSize: 13,
                    fontWeight: 700,
                    color: speechResult.matched ? '#15803d' : '#b45309',
                  }}
                >
                  {speechResult.message}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quiz Check */}
        <h4 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 900, color: '#0f172a' }}>
          ✅ 检验小问题：{card.question}
        </h4>

        <div style={{ display: 'grid', gap: 10 }}>
          {card.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (quizPassed && opt === card.answer) cls += ' option-correct';
            else if (selected === opt && opt !== card.answer) cls += ' option-wrong';
            return (
              <button
                key={idx}
                type="button"
                className={cls}
                disabled={quizPassed}
                onClick={() => handleOptionClick(opt)}
              >
                <span style={{ marginRight: 8, opacity: 0.6 }}>
                  {String.fromCharCode(65 + idx)}.
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {showHint && !quizPassed && (
          <div
            style={{
              marginTop: 12,
              padding: '10px 14px',
              borderRadius: 12,
              background: '#fef3c7',
              color: '#92400e',
              fontSize: 14,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Lightbulb size={18} />
            <span>别灰心，再想想看！提示：{card.hint}</span>
          </div>
        )}

        {quizPassed && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 14,
              background: '#dcfce7',
              color: '#14532d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900 }}>
                <CheckCircle2 size={20} /> 答对啦！知识能量已充满！
              </div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{card.explanation}</div>
            </div>
            <button type="button" className="btn-tactile btn-success" onClick={handleContinue}>
              <Sparkles size={16} /> 立即继续游戏
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
