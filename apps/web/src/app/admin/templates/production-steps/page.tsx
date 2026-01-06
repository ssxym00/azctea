'use client';

import React, { useEffect, useState, useRef } from 'react';
import {
  getProductionStepTemplates,
  createProductionStepTemplate,
  updateProductionStepTemplate,
  deleteProductionStepTemplate
} from '@/lib/api-client';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';

type ProductionStepTemplate = {
  id: string;
  name: string;
  sortOrder: number;
  manualPurpose?: string;
  manualOperation?: string;
  manualSensory?: string;
  manualValue?: string;
  modernPurpose?: string;
  modernOperation?: string;
  modernSensory?: string;
  modernValue?: string;
  createdAt: string;
  updatedAt: string;
};

type TabType = 'manual' | 'modern';

export default function ProductionStepsPage() {
  const [list, setList] = useState<ProductionStepTemplate[]>([]);
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState<number | ''>('');

  // Manual fields
  const [manualPurpose, setManualPurpose] = useState('');
  const [manualOperation, setManualOperation] = useState('');
  const [manualSensory, setManualSensory] = useState('');
  const [manualValue, setManualValue] = useState('');

  // Modern fields
  const [modernPurpose, setModernPurpose] = useState('');
  const [modernOperation, setModernOperation] = useState('');
  const [modernSensory, setModernSensory] = useState('');
  const [modernValue, setModernValue] = useState('');

  const [activeTab, setActiveTab] = useState<TabType>('manual');
  const [editingId, setEditingId] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await getProductionStepTemplates();
    setList(data);
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setName('');
    setSortOrder('');
    setManualPurpose('');
    setManualOperation('');
    setManualSensory('');
    setManualValue('');
    setModernPurpose('');
    setModernOperation('');
    setModernSensory('');
    setModernValue('');
    setActiveTab('manual');
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('error', '请输入步骤名称');
      return;
    }

    setLoading(true);
    try {
      const data = {
        name,
        sortOrder,
        manualPurpose,
        manualOperation,
        manualSensory,
        manualValue,
        modernPurpose,
        modernOperation,
        modernSensory,
        modernValue,
      };

      if (editingId) {
        const updated = await updateProductionStepTemplate(editingId, data);
        if (updated) {
          showToast('success', '保存成功');
          resetForm();
          await load();
        } else {
          showToast('error', '保存失败');
        }
      } else {
        const created = await createProductionStepTemplate(data);
        if (created) {
          showToast('success', '添加成功');
          resetForm();
          await load();
        } else {
          showToast('error', '添加失败');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('error', '网络错误');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除此制作步骤模板？')) return;
    const ok = await deleteProductionStepTemplate(id);
    if (ok) {
      showToast('success', '删除成功');
      load();
    } else {
      showToast('error', '删除失败');
    }
  };

  const handleEdit = (template: ProductionStepTemplate) => {
    setEditingId(template.id);
    setName(template.name);
    setSortOrder(template.sortOrder);
    setManualPurpose(template.manualPurpose || '');
    setManualOperation(template.manualOperation || '');
    setManualSensory(template.manualSensory || '');
    setManualValue(template.manualValue || '');
    setModernPurpose(template.modernPurpose || '');
    setModernOperation(template.modernOperation || '');
    setModernSensory(template.modernSensory || '');
    setModernValue(template.modernValue || '');
    setActiveTab('manual');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8" ref={topRef}>
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-2 rounded-md text-white ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">制作步骤模板管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理茶叶制作步骤的工艺说明</p>
        </div>
      </header>

      <section>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Form column */}
          <div className="lg:col-span-2 bg-white rounded-xl border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? '编辑制作步骤' : '新增制作步骤'}</h2>
              {editingId && (
                <button
                  onClick={resetForm}
                  className="text-sm text-slate-500 hover:text-slate-700"
                >
                  取消编辑
                </button>
              )}
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Basic Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-700">步骤名称</label>
                  <input
                    className="mt-1 block w-full px-3 py-2 border rounded-md"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：杀青、揉捻"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-700">排序顺序</label>
                  <input
                    type="number"
                    min={0}
                    className="mt-1 block w-full px-3 py-2 border rounded-md"
                    value={sortOrder === '' ? '' : String(sortOrder)}
                    onChange={(e) => setSortOrder(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="数字越小越靠前"
                  />
                </div>
              </div>

              {/* Tabs for Manual vs Modern */}
              <div>
                <div className="border-b border-gray-200 mb-4">
                  <nav className="-mb-px flex space-x-8">
                    <button
                      type="button"
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'manual'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                      onClick={() => setActiveTab('manual')}
                    >
                      手工匠心
                    </button>
                    <button
                      type="button"
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'modern'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                      onClick={() => setActiveTab('modern')}
                    >
                      现代工艺
                    </button>
                  </nav>
                </div>

                {/* Tab Content */}
                <div className="space-y-4">
                  {activeTab === 'manual' ? (
                    <>
                      <div>
                        <label className="block text-sm text-slate-700 mb-1">工艺目的</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={manualPurpose}
                          onChange={(e) => setManualPurpose(e.target.value)}
                          placeholder="描述手工工艺的目的和意义"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">操作方法</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={4}
                          value={manualOperation}
                          onChange={(e) => setManualOperation(e.target.value)}
                          placeholder="详细描述手工操作的具体步骤"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">感官变化</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={manualSensory}
                          onChange={(e) => setManualSensory(e.target.value)}
                          placeholder="描述茶叶在感官上的变化"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">工艺价值</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={manualValue}
                          onChange={(e) => setManualValue(e.target.value)}
                          placeholder="阐述手工工艺的文化和品质价值"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm text-slate-700 mb-1">工艺目的</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={modernPurpose}
                          onChange={(e) => setModernPurpose(e.target.value)}
                          placeholder="描述现代工艺的目的和意义"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">操作方法</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={4}
                          value={modernOperation}
                          onChange={(e) => setModernOperation(e.target.value)}
                          placeholder="详细描述现代设备操作的具体步骤"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">感官变化</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={modernSensory}
                          onChange={(e) => setModernSensory(e.target.value)}
                          placeholder="描述现代工艺下茶叶的感官特征"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-700 mb-1">工艺价值</label>
                        <textarea
                          className="w-full px-3 py-2 border rounded-md resize-none"
                          rows={3}
                          value={modernValue}
                          onChange={(e) => setModernValue(e.target.value)}
                          placeholder="阐述现代工艺的效率和标准化价值"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-sky-600 text-white py-2 rounded-md hover:bg-sky-700 disabled:opacity-50"
                >
                  {loading ? (editingId ? '保存中...' : '添加中...') : (editingId ? '保存修改' : '添加制作步骤')}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border rounded-md text-sm"
                  >
                    取消
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Templates List - Separate Section */}
          <div className="lg:col-span-2">
            <section>
              <div className="mb-4">
                <h3 className="text-xl font-semibold">制作步骤列表</h3>
              </div>

              <div className="flex flex-col gap-3">
                {list.length === 0 && <div className="text-sm text-slate-500">暂无制作步骤模板</div>}
                {list.map((template) => (
                  <div
                    key={template.id}
                    className={`group flex items-center justify-between p-3 border rounded-lg bg-white transition-all hover:shadow-sm ${
                      editingId === template.id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {/* Left: Step Number & Name */}
                    <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => handleEdit(template)}>
                      <div className="flex items-center justify-center w-8 h-8 bg-slate-100 rounded-full text-sm font-medium text-slate-600">
                        {template.sortOrder}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{template.name}</span>
                        <span className="text-xs text-slate-400">步骤 {template.sortOrder}</span>
                      </div>
                    </div>

                    {/* Right: Delete Action */}
                    <button
                      className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(template.id);
                      }}
                      title="删除"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}