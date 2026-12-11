import { Check, Lock } from 'lucide-react';
import { type UserProfile } from '../types';
import { SHOP_ITEMS } from '../store/useAppStore';

interface ShopViewProps {
  profile: UserProfile;
  onBuyOrEquip: (itemId: string, price: number) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({ profile, onBuyOrEquip }) => {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 900 }}>🛸 知识太空基地商店</h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: 14, fontWeight: 600 }}>
          用答题赚取的能量币（当前余额：<strong>🪙 {profile.coins}</strong>）兑换酷炫探险角色与基地伙伴！
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {SHOP_ITEMS.map((item) => {
          const owned = profile.ownedItems.includes(item.id);
          const equipped = profile.equippedSkin === item.id;
          const canAfford = profile.coins >= item.price;

          return (
            <div
              key={item.id}
              className="card-surface"
              style={{
                padding: 18,
                textAlign: 'center',
                borderColor: equipped ? '#2563eb' : undefined,
                background: equipped ? '#eff6ff' : '#ffffff',
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 8 }}>{item.icon}</div>
              <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 900 }}>{item.name}</h3>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: '#64748b' }}>{item.desc}</p>

              {equipped ? (
                <button type="button" className="btn-tactile btn-success" style={{ width: '100%' }} disabled>
                  <Check size={16} /> 使用中
                </button>
              ) : owned ? (
                <button
                  type="button"
                  className="btn-tactile btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => onBuyOrEquip(item.id, item.price)}
                >
                  穿戴使用
                </button>
              ) : (
                <button
                  type="button"
                  className={`btn-tactile ${canAfford ? 'btn-amber' : 'btn-soft'}`}
                  style={{ width: '100%' }}
                  disabled={!canAfford}
                  onClick={() => onBuyOrEquip(item.id, item.price)}
                >
                  {canAfford ? `🪙 ${item.price} 兑换` : <><Lock size={14} /> 需 🪙 {item.price}</>}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
