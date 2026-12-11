import { useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { type GameProps } from './SpaceParkourGame';

export const ScienceLabGame: React.FC<GameProps> = ({
  onTriggerRescue,
  onAddScore,
}) => {
  const [tab, setTab] = useState<'lever' | 'acid' | 'circuit'>('lever');

  // Experiment 1: Lever Balance (Left weight * Left arm = Right weight * Right arm)
  const [leftWeight] = useState(4);
  const [leftArm] = useState(3);
  const [rightWeight, setRightWeight] = useState(2);
  const [rightArm, setRightArm] = useState(2);
  const isBalanced = leftWeight * leftArm === rightWeight * rightArm;

  // Experiment 2: Acid/Base Cabbage Indicator
  const [potionColor, setPotionColor] = useState('#7e22ce');
  const [potionLabel, setPotionLabel] = useState('紫甘蓝原液（中性紫色）');

  // Experiment 3: Simple Circuit
  const [sw1, setSw1] = useState(false);
  const [sw2, setSw2] = useState(true);
  const bulbLit = sw1 && sw2;

  const mixPotion = (type: 'vinegar' | 'soda' | 'mystery') => {
    if (type === 'vinegar') {
      setPotionColor('#e11d48');
      setPotionLabel('加入白醋（酸性）→ 变成魔法红色！');
      onAddScore(3, 2);
    } else if (type === 'soda') {
      setPotionColor('#0d9488');
      setPotionLabel('加入小苏打水（碱性）→ 变成翡翠蓝绿色！');
      onAddScore(3, 2);
    } else {
      onTriggerRescue({
        triggerType: 'powerup',
        reasonText: '想调配“神秘彩虹变色药水”？答对这题解锁隐藏化学配方！',
        onSuccess: () => {
          setPotionColor('#f59e0b');
          setPotionLabel('✨ 隐藏配方解锁：柠檬酸 + 小苏打剧烈冒泡！');
          onAddScore(10, 8);
        },
      });
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn-tactile ${tab === 'lever' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setTab('lever')}
        >
          ⚖️ 杠杆平衡天平
        </button>
        <button
          type="button"
          className={`btn-tactile ${tab === 'acid' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setTab('acid')}
        >
          🧪 酸碱变色魔法水
        </button>
        <button
          type="button"
          className={`btn-tactile ${tab === 'circuit' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setTab('circuit')}
        >
          💡 串联电路小开关
        </button>
      </div>

      {tab === 'lever' && (
        <div className="card-surface" style={{ padding: 20, background: '#f8fafc' }}>
          <h3 style={{ margin: '0 0 8px' }}>⚖️ 挑战：让杠杆天平保持水平平衡！</h3>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#475569' }}>
            左侧固定：<strong>{leftWeight} kg</strong> 放在距离支点 <strong>{leftArm} 格</strong>（力矩 = {leftWeight * leftArm}）。请调整右侧砝码重量和格数，使两边相等！
          </p>

          <div
            style={{
              height: 110,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: '80%',
                maxWidth: 420,
                height: 10,
                background: isBalanced ? '#16a34a' : '#334155',
                borderRadius: 99,
                transform: `rotate(${isBalanced ? 0 : leftWeight * leftArm > rightWeight * rightArm ? -8 : 8}deg)`,
                transition: 'transform 0.25s ease',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 14px',
              }}
            >
              <span style={{ background: '#2563eb', color: '#fff', padding: '4px 10px', borderRadius: 8, fontSize: 13, fontWeight: 800, marginTop: -34 }}>
                {leftWeight}kg × {leftArm}格
              </span>
              <span style={{ background: '#d97706', color: '#fff', padding: '4px 10px', borderRadius: 8, fontSize: 13, fontWeight: 800, marginTop: -34 }}>
                {rightWeight}kg × {rightArm}格
              </span>
            </div>
            <div style={{ fontSize: 28, marginTop: -4 }}>🔺</div>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
            <div>
              <label style={{ fontWeight: 800, fontSize: 14 }}>右侧重量：{rightWeight} kg</label>
              <input
                type="range"
                min={1}
                max={6}
                value={rightWeight}
                onChange={(e) => setRightWeight(Number(e.target.value))}
                style={{ display: 'block', width: 160 }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 800, fontSize: 14 }}>右侧距离：{rightArm} 格</label>
              <input
                type="range"
                min={1}
                max={6}
                value={rightArm}
                onChange={(e) => setRightArm(Number(e.target.value))}
                style={{ display: 'block', width: 160 }}
              />
            </div>
          </div>

          {isBalanced && (
            <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: '#dcfce7', color: '#14532d', fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span><CheckCircle2 size={18} style={{ verticalAlign: 'middle' }} /> 太棒了！F₁×L₁ = F₂×L₂ = 12，天平完美平衡！</span>
              <button
                type="button"
                className="btn-tactile btn-success"
                style={{ padding: '6px 12px', fontSize: 13 }}
                onClick={() => {
                  onAddScore(5, 3);
                  onTriggerRescue({
                    triggerType: 'powerup',
                    reasonText: '恭喜完成杠杆实验！再答一题物理知识领取双倍实验奖励！',
                    onSuccess: () => onAddScore(10, 8),
                  });
                }}
              >
                <Sparkles size={14} /> 领取实验奖励
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'acid' && (
        <div className="card-surface" style={{ padding: 20, background: '#f8fafc', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px' }}>🧪 紫甘蓝天然酸碱指示剂实验</h3>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#475569' }}>
            紫甘蓝汁里的花青素遇酸变红、遇碱变蓝绿！试着往烧杯里加入不同物质：
          </p>

          <div
            style={{
              width: 120,
              height: 130,
              margin: '0 auto 14px',
              border: '4px solid #64748b',
              borderTop: 'none',
              borderRadius: '0 0 22px 22px',
              background: potionColor,
              transition: 'background 0.4s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 900,
              fontSize: 32,
            }}
          >
            🫧
          </div>
          <div style={{ fontWeight: 800, marginBottom: 16, fontSize: 15 }}>{potionLabel}</div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-tactile btn-rose" onClick={() => mixPotion('vinegar')}>
              🍋 滴入白醋（酸）
            </button>
            <button type="button" className="btn-tactile btn-success" onClick={() => mixPotion('soda')}>
              🧼 加入小苏打（碱）
            </button>
            <button type="button" className="btn-tactile btn-amber" onClick={() => mixPotion('mystery')}>
              ✨ 解锁神秘配方
            </button>
          </div>
        </div>
      )}

      {tab === 'circuit' && (
        <div className="card-surface" style={{ padding: 20, background: '#f8fafc', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px' }}>💡 串联电路：闭合所有开关点亮灯泡！</h3>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#475569' }}>
            串联电路只有一条电流路径，任何一个开关断开，灯泡都不会亮哦！
          </p>

          <div style={{ fontSize: 64, marginBottom: 12 }}>{bulbLit ? '💡' : '🌑'}</div>
          <div style={{ fontWeight: 800, marginBottom: 16, color: bulbLit ? '#16a34a' : '#64748b' }}>
            {bulbLit ? '电路已接通，小灯泡亮起来啦！' : '电路断开中，请检查开关状态'}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn-tactile ${sw1 ? 'btn-success' : 'btn-soft'}`}
              onClick={() => setSw1(!sw1)}
            >
              开关 1：{sw1 ? '已闭合 (ON)' : '已断开 (OFF)'}
            </button>
            <button
              type="button"
              className={`btn-tactile ${sw2 ? 'btn-success' : 'btn-soft'}`}
              onClick={() => setSw2(!sw2)}
            >
              开关 2：{sw2 ? '已闭合 (ON)' : '已断开 (OFF)'}
            </button>
            {bulbLit && (
              <button
                type="button"
                className="btn-tactile btn-amber"
                onClick={() =>
                  onTriggerRescue({
                    triggerType: 'powerup',
                    reasonText: '电路点亮成功！答对一道科学题赢取实验勋章奖励！',
                    onSuccess: () => onAddScore(10, 8),
                  })
                }
              >
                <Sparkles size={15} /> 挑战实验加分题
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
