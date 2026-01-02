'use client';

// Force dynamic rendering and disable all caching for this page
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Save, X, Upload, ArrowUp, ArrowDown } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { TeaCategory, CreateTeaCategoryInput, UpdateTeaCategoryInput } from '@azctea/shared';
import { InfoPopover } from '@/components/ui/info-popover';

interface CategoryForm {
  id?: string;
  name: string;
  description: string;
  imageUrl?: string;
  harvestPeriod: string;
  yieldPercentage: number;
  sortOrder: number;

  // Sensory Profile Fields
  aromaType?: string;
  aromaIntensity?: string;
  tasteInitial?: string;
  tasteAfter?: string;
  brewCount?: string;
  brewTemp?: string;
  brewTime?: string;

  // Badge Field
  badge?: string;
}

// Sensory Profile Help Content - Granular per Field
const AromaTypeHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">香气特征</h4>
    <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
        <li><span className="font-medium text-slate-800">清鲜</span>: 像嫩叶、清新青草感，干净不杂</li>
        <li><span className="font-medium text-slate-800">嫩香</span>: 更"嫩甜"的新芽气息，细、柔、轻</li>
        <li><span className="font-medium text-slate-800">毫香</span>: 带毫毛的清甜香（偏"鲜甜"），更细腻</li>
        <li><span className="font-medium text-slate-800">豆香</span>: 类似青豆/豆仁的清香（常见于部分工艺风格）</li>
        <li><span className="font-medium text-slate-800">栗香</span>: 类似板栗/坚果的熟香（更容易被大众喜欢）</li>
        <li><span className="font-medium text-slate-800">花香</span>: 清雅花香调（不细分到兰花/栀子，避免玄学）</li>
        <li><span className="font-medium text-slate-800">蜜甜香</span>: 甜香更明显，闻起来更"甜润"</li>
    </ul>
  </div>
);

const AromaIntensityHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">强度分级</h4>
    <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
        <li><span className="font-medium text-slate-800">轻</span>: 靠近闻才明显</li>
        <li><span className="font-medium text-slate-800">显</span>: 一开盖能闻到</li>
        <li><span className="font-medium text-slate-800">浓</span>: 香气饱满留香</li>
    </ul>
  </div>
);

const TasteInitialHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">入口主感</h4>
    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 list-disc list-inside">
        <li><span className="font-medium text-slate-800">鲜爽</span>: 清利收口快</li>
        <li><span className="font-medium text-slate-800">清甜</span>: 甜感明显不厚</li>
        <li><span className="font-medium text-slate-800">甜润</span>: 甜+润不干</li>
        <li><span className="font-medium text-slate-800">醇厚</span>: 汤感厚饱满</li>
        <li><span className="font-medium text-slate-800">甘醇</span>: 甜感沉</li>
        <li><span className="font-medium text-slate-800">劲道</span>: 茶气强</li>
        <li><span className="font-medium text-slate-800">柔和</span>: 刺激低顺口</li>
    </ul>
  </div>
);

const TasteAfterHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">回味收口</h4>
    <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
        <li><span className="font-medium text-slate-800">回甘快</span>: 咽下很快回甜</li>
        <li><span className="font-medium text-slate-800">回甘久</span>: 持续时间长</li>
        <li><span className="font-medium text-slate-800">生津强</span>: 口腔生津明显</li>
        <li><span className="font-medium text-slate-800">收口净</span>: 干净利落</li>
        <li><span className="font-medium text-slate-800">微涩感</span>: 帮助预期</li>
    </ul>
  </div>
);

const BrewHelp = (
  <div className="space-y-2">
    <p>建议输入格式示例：</p>
    <div className="bg-slate-100 p-2 rounded text-xs font-mono">
      80℃ · 30s<br/>
      90℃ · 25s
    </div>
  </div>
);

const BadgeStrategyHelp = (
  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">1) 季节/时令 (最自然)</h4>
      <p className="text-xs text-slate-500">示例：当季、即将开采、已过季、头采、尾采</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">2) 稀缺度 (促转化)</h4>
      <p className="text-xs text-slate-500">示例：稀缺、少量、主产</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">3) 适合人群 (低决策成本)</h4>
      <p className="text-xs text-slate-500">示例：入门友好、送礼推荐、老茶客</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">4) 风味类 (差异化)</h4>
      <p className="text-xs text-slate-500">示例：清香型、鲜爽型、醇厚型、甜润型</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">5) 工艺/等级 (专业向)</h4>
      <p className="text-xs text-slate-500">示例：手工、精选、单芽、传统工艺</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">6) 购买状态 (强驱动)</h4>
      <p className="text-xs text-slate-500">示例：预售中、现货、余量不多</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">7) 推荐/爆款 (情绪价值)</h4>
      <p className="text-xs text-slate-500">示例：推荐、热卖、人气</p>
    </div>
  </div>
);

export default function CategoriesPage() {
  const [categories, setCategories] = useState<TeaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>({
    name: '',
    description: '',
    harvestPeriod: '',
    yieldPercentage: 0,
    sortOrder: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadCategories = async () => {
    try {
      const response = await apiClient.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to load categories:', error);
      alert('加载品类列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = () => {
    setForm({
      name: '',
      description: '',
      harvestPeriod: '',
      yieldPercentage: 0,
      sortOrder: categories.length,
    });
    setEditingId('new');
    setImageFile(null);
  };

  const handleEdit = (category: TeaCategory) => {
    setForm({
      id: category.id,
      name: category.name,
      description: category.description,
      imageUrl: category.imageUrl,
      harvestPeriod: category.harvestPeriod,
      yieldPercentage: category.yieldPercentage,
      sortOrder: category.sortOrder,
      aromaType: category.aromaType,
      aromaIntensity: category.aromaIntensity,
      tasteInitial: category.tasteInitial,
      tasteAfter: category.tasteAfter,
      brewCount: category.brewCount,
      brewTemp: category.brewTemp,
      brewTime: category.brewTime,
    });
    setEditingId(category.id);
    setImageFile(null);
  };

  const handleSave = async () => {
    try {
      let imageUrl = form.imageUrl;

      // Upload image if selected
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadResponse = await apiClient.post('/categories/upload?type=cover', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        imageUrl = uploadResponse.data.data;
      }

      const payload: CreateTeaCategoryInput | UpdateTeaCategoryInput = {
        name: form.name,
        description: form.description,
        imageUrl,
        harvestPeriod: form.harvestPeriod,
        yieldPercentage: form.yieldPercentage,
        sortOrder: form.sortOrder,
        aromaType: form.aromaType,
        aromaIntensity: form.aromaIntensity,
        tasteInitial: form.tasteInitial,
        tasteAfter: form.tasteAfter,
        brewCount: form.brewCount,
        brewTemp: form.brewTemp,
        brewTime: form.brewTime,
        badge: form.badge,
      };

      if (editingId === 'new') {
        await apiClient.post('/categories', payload);
      } else {
        await apiClient.put(`/categories/${editingId}`, payload);
      }

      setEditingId(null);
      loadCategories();
      alert('保存成功');
    } catch (error) {
      console.error('Failed to save category:', error);
      alert('保存失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这个品类吗？')) return;

    try {
      await apiClient.delete(`/categories/${id}`);
      loadCategories();
      alert('删除成功');
    } catch (error) {
      console.error('Failed to delete category:', error);
      alert('删除失败');
    }
  };

  const handleMove = async (id: string, direction: 'up' | 'down') => {
    const currentIndex = categories.findIndex(c => c.id === id);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= categories.length) return;

    const updatedCategories = [...categories];
    [updatedCategories[currentIndex], updatedCategories[newIndex]] =
      [updatedCategories[newIndex], updatedCategories[currentIndex]];

    // Update sort orders
    updatedCategories.forEach((cat, index) => {
      cat.sortOrder = index;
    });

    setCategories(updatedCategories);

    // Save to server
    try {
      await Promise.all(
        updatedCategories.map(cat =>
          apiClient.put(`/categories/${cat.id}`, { sortOrder: cat.sortOrder })
        )
      );
    } catch (error) {
      console.error('Failed to reorder categories:', error);
      loadCategories(); // Revert on error
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">加载中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">茶叶品类管理</h1>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="w-4 h-4" />
          新增品类
        </button>
      </div>

      {/* Categories List */}
      <div className="grid gap-4">
        {categories.map((category) => (
          <div key={category.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start gap-4">
              {/* Image */}
              <div className="w-24 h-24 flex-shrink-0">
                {category.imageUrl ? (
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">无图片</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{category.name}</h3>
                    <p className="text-gray-600 mt-1">{category.description}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                      <span>采摘期: {category.harvestPeriod}</span>
                      <span>产量: {category.yieldPercentage}%</span>
                    </div>

                    {/* Sensory Profile */}
                    {(category.aromaType || category.aromaIntensity || category.tasteInitial || category.tasteAfter || category.brewCount || category.brewTemp || category.brewTime) && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-sm mb-2">感官特征</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                          {category.aromaType && <div><strong>香气:</strong> {category.aromaType}</div>}
                          {category.aromaIntensity && <div><strong>强度:</strong> {category.aromaIntensity}</div>}
                          {category.tasteInitial && <div><strong>入口:</strong> {category.tasteInitial}</div>}
                          {category.tasteAfter && <div><strong>回味:</strong> {category.tasteAfter}</div>}
                          {category.brewCount && <div><strong>耐泡:</strong> {category.brewCount}</div>}
                          {category.brewTemp && category.brewTime && <div><strong>冲泡:</strong> {category.brewTemp} · {category.brewTime}</div>}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleMove(category.id, 'up')}
                      disabled={category.sortOrder === 0}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      title="上移"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleMove(category.id, 'down')}
                      disabled={category.sortOrder === categories.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      title="下移"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(category)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      title="编辑"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Form Modal */}
      {editingId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  {editingId === 'new' ? '新增茶叶品类' : '编辑茶叶品类'}
                </h2>
                <button
                  onClick={() => setEditingId(null)}
                  className="p-2 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">品类名称</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded"
                      placeholder="如: 明前茶"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">采摘时期</label>
                    <input
                      type="text"
                      value={form.harvestPeriod}
                      onChange={(e) => setForm({ ...form, harvestPeriod: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded"
                      placeholder="如: 3.20-4.4"
                    />
                  </div>
                </div>

                {/* Badge Input */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <label className="text-sm font-medium text-slate-700">推荐角标</label>
                    <InfoPopover label="" content={BadgeStrategyHelp} />
                  </div>
                  <input
                    type="text"
                    value={form.badge || ''}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full max-w-md p-2 border border-gray-300 rounded"
                    placeholder="如: 当季 / 稀缺 / 入门友好"
                  />
                  <p className="text-xs text-slate-400 mt-1">显示在品类卡片右上角的短标签 (建议2-4字)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">品类描述</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                    rows={3}
                    placeholder="描述这个茶叶品类的特点..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">产量百分比</label>
                    <input
                      type="number"
                      value={form.yieldPercentage}
                      onChange={(e) => setForm({ ...form, yieldPercentage: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 border border-gray-300 rounded"
                      placeholder="如: 7"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">封面图片</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full p-2 border border-gray-300 rounded"
                    />
                    {form.imageUrl && !imageFile && (
                      <div className="mt-2">
                        <img src={form.imageUrl} alt="Preview" className="w-20 h-20 object-cover rounded" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Sensory Profile Section */}
                <div className="border-t pt-6">
                  <span className="text-sm font-bold text-slate-700 block mb-4">感官特征</span>

                  {/* Aroma */}
                  <div className="mb-4 border p-4 rounded-lg bg-slate-50/50">
                    <h4 className="text-sm font-bold text-slate-700 mb-3">香型配置</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-xs text-slate-500">香气类型</span>
                          <InfoPopover label="" content={AromaTypeHelp} />
                        </div>
                        <input
                          type="text"
                          value={form.aromaType || ''}
                          onChange={(e) => setForm({ ...form, aromaType: e.target.value })}
                          className="w-full p-2 border border-gray-300 rounded text-sm"
                          placeholder="如: 栗香"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-xs text-slate-500">强度等级</span>
                          <InfoPopover label="" content={AromaIntensityHelp} />
                        </div>
                        <input
                          type="text"
                          value={form.aromaIntensity || ''}
                          onChange={(e) => setForm({ ...form, aromaIntensity: e.target.value })}
                          className="w-full p-2 border border-gray-300 rounded text-sm"
                          placeholder="如: 显"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Taste */}
                  <div className="mb-4 border p-4 rounded-lg bg-slate-50/50">
                    <h4 className="text-sm font-bold text-slate-700 mb-3">滋味特征</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-xs text-slate-500">入口主感</span>
                          <InfoPopover label="" content={TasteInitialHelp} />
                        </div>
                        <input
                          type="text"
                          value={form.tasteInitial || ''}
                          onChange={(e) => setForm({ ...form, tasteInitial: e.target.value })}
                          className="w-full p-2 border border-gray-300 rounded text-sm"
                          placeholder="如: 鲜爽"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-xs text-slate-500">回味收口</span>
                          <InfoPopover label="" content={TasteAfterHelp} />
                        </div>
                        <input
                          type="text"
                          value={form.tasteAfter || ''}
                          onChange={(e) => setForm({ ...form, tasteAfter: e.target.value })}
                          className="w-full p-2 border border-gray-300 rounded text-sm"
                          placeholder="如: 回甘快"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Brewing */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Brew Parameters */}
                    <div className="border p-4 rounded-lg bg-slate-50/50">
                      <InfoPopover label="冲泡卡 (温度 + 时间)" content={BrewHelp} />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">温度</label>
                          <input
                            type="text"
                            value={form.brewTemp || ''}
                            onChange={(e) => setForm({ ...form, brewTemp: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                            placeholder="85℃"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">时间</label>
                          <input
                            type="text"
                            value={form.brewTime || ''}
                            onChange={(e) => setForm({ ...form, brewTime: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                            placeholder="30s"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Brew Count */}
                    <div className="border p-4 rounded-lg bg-slate-50/50">
                      <InfoPopover label="耐泡度" content={<p>如: 4泡+, 7泡+</p>} />
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">耐泡数</label>
                        <input
                          type="text"
                          value={form.brewCount || ''}
                          onChange={(e) => setForm({ ...form, brewCount: e.target.value })}
                          className="w-full p-2 border border-gray-300 rounded text-sm"
                          placeholder="如: 4泡+"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4 pt-4 border-t">
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    保存
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
