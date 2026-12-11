import { Eye, Sparkles, RotateCcw } from 'lucide-react';
import { type UserProfile } from '../types';

interface EyeCareLockProps {
  profile: UserProfile;
  sessionMinutes: number;
  sessionStars: number;
  sessionCoins: number;
  onRestartGate: () => void;
}

export const EyeCareLock: React.FC<EyeCareLockProps> = ({
  profile,
  sessionMinutes,
  sessionStars,
  sessionCoins,
  onRestartGate,
}) => {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #ecfdf5 0%, #eff6ff 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div className="card-surface" style={{ maxWidth: 520, width: '100%', padding: 32, textAlign: 'center' }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: '#dcfce7',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Eye size={36} color="#16a34a" />
        </div>
        <h1 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 900, color: '#0f172a' }}>
          护眼休息时间到啦！
        </h1>
        <p style={{ margin: '0 0 22px', color: '#475569', fontSize: 15 }}>
          {profile.avatar} <strong>{profile.nickname}</strong>，你已经专注探险了{' '}
          <strong>{sessionMinutes} 分钟</strong>！快去看看窗外远处的绿树、喝口水活动一下吧。
        </p>

        <div
          style={{
            background: '#f8fafc',
            borderRadius: 16,
            padding: 16,
            border: '2px solid #e2e8f0',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 700 }}>本局获得智慧星</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#2563eb' }}>⭐ +{sessionStars}</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 700 }}>本局获得能量币</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#d97706' }}>🪙 +{sessionCoins}</div>
          </div>
        </div>

        <button type="button" className="btn-tactile btn-primary" style={{ width: '100%' }} onClick={onRestartGate}>
          <RotateCcw size={18} /> 休息好了，重新答题解锁下一轮 <Sparkles size={16} />
        </button>
      </div>
    </div>
  );
};
