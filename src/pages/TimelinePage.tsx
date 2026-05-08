import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { api } from '@/api';
import { Camera, Settings, LogOut, X, Sparkles, Wand2, Smile, Download, Check } from 'lucide-react';
import type { Cat } from '@/types';

type AI_Style = 'enhance' | 'anime' | 'meme' | null;

export default function TimelinePage() {
  const [showCatSelector, setShowCatSelector] = useState(false);
  const [showAISelector, setShowAISelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [processingStyle, setProcessingStyle] = useState<AI_Style>(null);
  const [optimizedImage, setOptimizedImage] = useState<string | null>(null);
  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, cats, photos, logout, fetchCats, fetchPhotos, addPhoto, loading } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCats();
    fetchPhotos();
  }, [fetchCats, fetchPhotos]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        setShowAISelector(true);
        setOptimizedImage(null);
        setAiDescription(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIProcess = async (style: AI_Style) => {
    if (!selectedImage || !style) return;

    setProcessingStyle(style);

    try {
      const selectedCat = cats.length > 0 ? cats[0] : null;
      const result = await api.generateAIImage(
        selectedImage,
        style,
        selectedCat?.nickname
      );

      if (result.success && result.description) {
        setAiDescription(result.description);
        
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          canvas.width = img.width;
          canvas.height = img.height;

          if (style === 'enhance') {
            ctx.filter = 'contrast(1.1) saturate(1.15)';
            ctx.drawImage(img, 0, 0);
          } else if (style === 'anime') {
            ctx.filter = 'contrast(1.15) saturate(1.2) brightness(1.05)';
            ctx.drawImage(img, 0, 0);
          } else if (style === 'meme') {
            const size = Math.min(img.width, img.height);
            canvas.width = size;
            canvas.height = size;
            ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, size, size);
          }

          setOptimizedImage(canvas.toDataURL('image/jpeg', 0.9));
        };
        img.src = selectedImage;
      } else {
        alert('AI 识别失败，请稍后重试');
      }
    } catch (error: any) {
      console.error('AI 处理错误:', error);
      alert(error.message || 'AI 处理失败，请稍后重试');
    } finally {
      setProcessingStyle(null);
    }
  };

  const handleUseOptimized = async (cat: Cat) => {
    const imageToUse = optimizedImage || selectedImage;
    if (imageToUse) {
      try {
        await addPhoto({
          catId: cat.id,
          imageData: imageToUse!,
        });
        setShowCatSelector(false);
        setShowAISelector(false);
        setSelectedImage(null);
        setOptimizedImage(null);
      } catch (error) {
        alert('添加照片失败');
      }
    }
  };

  const handleDirectUpload = async (cat: Cat) => {
    if (selectedImage) {
      try {
        await addPhoto({
          catId: cat.id,
          imageData: selectedImage,
        });
        setShowCatSelector(false);
        setShowAISelector(false);
        setSelectedImage(null);
        setOptimizedImage(null);
      } catch (error) {
        alert('添加照片失败');
      }
    }
  };

  const getCatById = (catId: number) => cats.find((c) => c.id === catId);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  const AIOptions: { id: AI_Style; icon: JSX.Element; title: string; description: string; color: string }[] = [
    {
      id: 'enhance',
      icon: <Sparkles className="w-6 h-6" />,
      title: '美化增强',
      description: '提升画质，让猫咪更可爱',
      color: 'from-pink-400 to-rose-500',
    },
    {
      id: 'anime',
      icon: <Wand2 className="w-6 h-6" />,
      title: '动漫风格',
      description: '变身二次元小猫咪',
      color: 'from-purple-400 to-indigo-500',
    },
    {
      id: 'meme',
      icon: <Smile className="w-6 h-6" />,
      title: '表情包',
      description: '制作可爱圆形表情包',
      color: 'from-amber-400 to-orange-500',
    },
  ];

  return (
    <div className="min-h-screen pb-24">
      <header className="glass-effect sticky top-0 z-50 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐱</span>
            <h1 className="text-xl font-bold text-warmbrown">猫咪日记</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/manage')}
              className="p-2 rounded-xl hover:bg-blush/20 transition-colors"
            >
              <Settings className="w-5 h-5 text-warmbrown" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl hover:bg-blush/20 transition-colors"
            >
              <LogOut className="w-5 h-5 text-warmbrown" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {loading && photos.length === 0 ? (
          <div className="text-center py-20">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-warmbrown/60">加载中...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 animate-float">📷</div>
            <h2 className="text-xl font-bold text-warmbrown mb-2">还没有照片</h2>
            <p className="text-warmbrown/60 text-sm">点击下方按钮，记录猫咪的第一个瞬间</p>
          </div>
        ) : (
          <div className="space-y-4">
            {photos.map((photo, index) => {
              const cat = getCatById(photo.catId);
              return (
                <div
                  key={photo.id}
                  className="bg-white rounded-2xl shadow-soft overflow-hidden animate-bounce-soft"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {cat && (
                    <div className="px-4 py-3 flex items-center gap-3 border-b border-latte">
                      {cat.avatar ? (
                        <img
                          src={cat.avatar}
                          alt={cat.nickname}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blush/30 flex items-center justify-center">
                        <span className="text-lg">🐱</span>
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-warmbrown">{cat.nickname}</p>
                        <p className="text-xs text-warmbrown/60">{formatDate(photo.timestamp)}</p>
                      </div>
                    </div>
                  )}
                  <img
                    src={photo.imageData}
                    alt="猫咪照片"
                    className="w-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        )}
      </main>

      <button
        onClick={handleCameraClick}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 w-16 h-16 gradient-blush rounded-full shadow-soft-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200 disabled:opacity-50"
        disabled={loading}
      >
        <Camera className="w-7 h-7 text-white" />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* AI 风格选择 */}
      {showAISelector && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-3xl p-6 animate-bounce-soft max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-warmbrown">✨ AI 照片优化</h3>
              <button
                onClick={() => {
                  setShowAISelector(false);
                  setShowCatSelector(false);
                  setSelectedImage(null);
                  setOptimizedImage(null);
                }}
                className="p-2 hover:bg-latte rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-warmbrown" />
              </button>
            </div>

            {/* 图片预览 */}
            <div className="mb-4">
              <img
                src={optimizedImage || selectedImage || ''}
                alt="预览"
                className="w-full max-h-64 object-contain rounded-xl bg-latte"
              />
            </div>

            {/* AI 选项 */}
            {!optimizedImage && (
              <div className="space-y-3 mb-4">
                <p className="text-sm text-warmbrown/60 mb-3">选择一种风格，让你的猫咪照片变得更有趣！</p>
                {AIOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleAIProcess(option.id)}
                    disabled={processingStyle !== null}
                    className={`w-full p-4 bg-gradient-to-r ${option.color} rounded-xl text-white flex items-center gap-4 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      {processingStyle === option.id ? (
                        <div className="animate-spin">
                          <Sparkles className="w-6 h-6" />
                        </div>
                      ) : (
                        option.icon
                      )}
                    </div>
                    <div className="text-left">
                      <p className="font-bold">{option.title}</p>
                      <p className="text-sm opacity-80">{option.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 处理完成 */}
            {optimizedImage && (
              <div className="space-y-3 mb-4">
                <div className="bg-green-50 text-green-600 p-3 rounded-xl text-center flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" />
                  <span>处理完成！✨</span>
                </div>
                
                {aiDescription && (
                  <div className="bg-blue-50 text-blue-700 p-3 rounded-xl text-sm italic">
                    💬 {aiDescription}
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setOptimizedImage(null)}
                    className="py-3 border-2 border-warmbrown/20 text-warmbrown font-medium rounded-xl hover:bg-latte transition-colors"
                  >
                    重新选择
                  </button>
                  <button
                    onClick={() => setShowCatSelector(true)}
                    className="py-3 gradient-blush text-white font-bold rounded-xl flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    保存
                  </button>
                </div>

                <button
                  onClick={() => handleDirectUpload(cats[0])}
                  className="w-full py-3 border-2 border-dashed border-blush text-blush font-medium rounded-xl hover:bg-blush/10 transition-colors mt-2"
                >
                  直接上传原图（不优化）
                </button>
              </div>
            )}

            {/* 选择猫咪 */}
            {showCatSelector && (
              <div className="border-t border-latte pt-4 mt-4">
                <p className="text-sm font-medium text-warmbrown mb-3">选择猫咪关联这张照片：</p>
                {cats.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-warmbrown/60 mb-3">还没有添加猫咪</p>
                    <button
                      onClick={() => {
                        setShowCatSelector(false);
                        setShowAISelector(false);
                        navigate('/manage');
                      }}
                      className="px-6 py-2 gradient-blush text-white font-bold rounded-xl"
                    >
                      去添加猫咪
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {cats.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleUseOptimized(cat)}
                        className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-latte transition-colors"
                      >
                        {cat.avatar ? (
                          <img
                            src={cat.avatar}
                            alt={cat.nickname}
                            className="w-14 h-14 rounded-full object-cover border-2 border-blush"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-blush/30 flex items-center justify-center border-2 border-blush">
                            <span className="text-2xl">🐱</span>
                          </div>
                        )}
                        <span className="font-medium text-warmbrown text-xs">{cat.nickname}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
