import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { ArrowLeft, Plus, Edit2, Trash2, X, Check, Camera, Users, UserPlus } from 'lucide-react';
import type { Cat } from '@/types';

export default function ManagePage() {
  const { cats, fetchCats, addCat, updateCat, deleteCat, loading } = useAppStore();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [editingCat, setEditingCat] = useState<Cat | null>(null);
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState('');
  const [avatar, setAvatar] = useState('');
  const [familyUsername, setFamilyUsername] = useState('');
  const [familyMessage, setFamilyMessage] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchCats();
  }, [fetchCats]);

  const handleOpenModal = (cat?: Cat) => {
    if (cat) {
      setEditingCat(cat);
      setNickname(cat.nickname);
      setAge(cat.age.toString());
      setAvatar(cat.avatar);
    } else {
      setEditingCat(null);
      setNickname('');
      setAge('');
      setAvatar('');
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCat(null);
    setNickname('');
    setAge('');
    setAvatar('');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatar(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!nickname.trim()) return;

    const ageNum = parseInt(age) || 0;

    try {
      if (editingCat) {
        await updateCat(editingCat.id, { nickname: nickname.trim(), age: ageNum, avatar });
      } else {
        if (cats.length >= 3) {
          alert('最多只能添加3只猫咪');
          return;
        }
        await addCat({ nickname: nickname.trim(), age: ageNum, avatar });
      }
      handleCloseModal();
    } catch (error) {
      alert('保存失败');
    }
  };

  const handleDelete = async (cat: Cat) => {
    if (confirm(`确定要删除 ${cat.nickname} 吗？相关照片也会被删除。`)) {
      try {
        await deleteCat(cat.id);
      } catch (error) {
        alert('删除失败');
      }
    }
  };

  const handleAddFamilyMember = async () => {
    if (!familyUsername.trim()) {
      setFamilyMessage('请输入用户名');
      return;
    }

    try {
      const response = await fetch('/api/family', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('cat_diary_token')}`
        },
        body: JSON.stringify({ memberUsername: familyUsername.trim() })
      });

      const data = await response.json();

      if (response.ok) {
        setFamilyMessage('✅ 添加成功！该用户现在可以看到你的猫咪和照片了');
        setFamilyUsername('');
      } else {
        setFamilyMessage(data.error || '添加失败');
      }
    } catch (error) {
      setFamilyMessage('添加失败，请检查网络连接');
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="glass-effect sticky top-0 z-50 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-xl hover:bg-blush/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-warmbrown" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐱</span>
            <h1 className="text-xl font-bold text-warmbrown">猫咪管理</h1>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl shadow-soft p-4 mb-6">
          <button
            onClick={() => setShowFamilyModal(true)}
            className="w-full flex items-center justify-center gap-2 py-3 gradient-blush text-white font-medium rounded-xl hover:shadow-soft-lg transition-all"
          >
            <Users className="w-5 h-5" />
            邀请家人一起记录
          </button>
          <p className="text-center text-xs text-warmbrown/60 mt-2">
            分享账号给老婆，让她也能看到猫咪日记
          </p>
        </div>

        {cats.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😺</div>
            <h2 className="text-xl font-bold text-warmbrown mb-2">还没有添加猫咪</h2>
            <p className="text-warmbrown/60 text-sm mb-6">点击下方按钮添加你们的小可爱</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cats.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-2xl shadow-soft overflow-hidden animate-bounce-soft"
              >
                <div className="p-6 flex items-center gap-4">
                  {cat.avatar ? (
                    <img
                      src={cat.avatar}
                      alt={cat.nickname}
                      className="w-20 h-20 rounded-full object-cover border-4 border-blush/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blush/30 flex items-center justify-center border-4 border-blush/30">
                      <span className="text-4xl">🐱</span>
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-warmbrown">{cat.nickname}</h3>
                    <p className="text-warmbrown/60 text-sm mt-1">
                      {cat.age} 个月大
                    </p>
                    <div className="flex gap-1 mt-2">
                      {cat.age < 12 && (
                        <span className="px-2 py-0.5 bg-coral/10 text-coral text-xs rounded-full">小奶猫</span>
                      )}
                      {cat.age >= 12 && cat.age < 24 && (
                        <span className="px-2 py-0.5 bg-blush/20 text-blush text-xs rounded-full">青少年</span>
                      )}
                      {cat.age >= 24 && (
                        <span className="px-2 py-0.5 bg-warmbrown/10 text-warmbrown text-xs rounded-full">成年猫</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleOpenModal(cat)}
                      className="p-2 rounded-xl bg-blush/10 hover:bg-blush/20 transition-colors"
                    >
                      <Edit2 className="w-4 h-4 text-blush" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat)}
                      className="p-2 rounded-xl bg-coral/10 hover:bg-coral/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-coral" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cats.length < 3 && (
          <button
            onClick={() => handleOpenModal()}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-3 border-2 border-dashed border-blush rounded-full text-blush hover:bg-blush/10 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">添加猫咪</span>
          </button>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 animate-bounce-soft">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-warmbrown">
                {editingCat ? '编辑猫咪' : '添加猫咪'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-latte rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-warmbrown" />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <button
                onClick={() => avatarInputRef.current?.click()}
                className="relative group"
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt="头像预览"
                    className="w-24 h-24 rounded-full object-cover border-4 border-blush"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-blush/30 flex items-center justify-center border-4 border-dashed border-blush">
                    <span className="text-4xl">🐱</span>
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </button>
              <p className="text-sm text-warmbrown/60 mt-2">点击更换头像</p>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-warmbrown mb-2">昵称</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full px-4 py-3 bg-latte border-2 border-transparent rounded-xl focus:border-blush focus:outline-none transition-all text-warmbrown"
                  placeholder="给猫咪起个名字"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warmbrown mb-2">年龄（月龄）</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-4 py-3 bg-latte border-2 border-transparent rounded-xl focus:border-blush focus:outline-none transition-all text-warmbrown"
                  placeholder="猫咪多大（按月计算）"
                  min="0"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCloseModal}
                className="flex-1 py-3 border-2 border-warmbrown/20 text-warmbrown font-medium rounded-xl hover:bg-latte transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={!nickname.trim() || loading}
                className="flex-1 py-3 gradient-blush text-white font-bold rounded-xl hover:shadow-soft-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    保存
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showFamilyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 animate-bounce-soft">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-warmbrown flex items-center gap-2">
                <Users className="w-5 h-5 text-blush" />
                邀请家人
              </h3>
              <button
                onClick={() => {
                  setShowFamilyModal(false);
                  setFamilyMessage('');
                  setFamilyUsername('');
                }}
                className="p-2 hover:bg-latte rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-warmbrown" />
              </button>
            </div>

            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto bg-blush/10 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">👨‍👩‍👧</span>
              </div>
              <p className="text-warmbrown/70 text-sm">
                输入家人的用户名，让他们可以一起查看和记录猫咪的日常
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-warmbrown mb-2">
                  家人用户名
                </label>
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warmbrown/40" />
                  <input
                    type="text"
                    value={familyUsername}
                    onChange={(e) => setFamilyUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-latte border-2 border-transparent rounded-xl focus:border-blush focus:outline-none transition-all text-warmbrown"
                    placeholder="请输入对方注册的用户名"
                  />
                </div>
              </div>

              {familyMessage && (
                <div className={`text-sm text-center py-2 rounded-xl ${
                  familyMessage.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-coral/10 text-coral'
                }`}>
                  {familyMessage}
                </div>
              )}

              <button
                onClick={handleAddFamilyMember}
                className="w-full py-3 gradient-blush text-white font-bold rounded-xl hover:shadow-soft-lg transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-5 h-5" />
                添加家人
              </button>
            </div>

            <div className="mt-4 p-3 bg-latte rounded-xl">
              <p className="text-xs text-warmbrown/60">
                💡 提示：对方需要先注册账号，然后你才能添加他们为家庭成员。添加后，你们就可以看到彼此上传的猫咪照片了！
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
