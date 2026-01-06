'use client';

import React, { useEffect, useState, useRef } from 'react';
import {
  getGradeTemplates,
  createGradeTemplate,
  updateGradeTemplate,
  deleteGradeTemplate
} from '@/lib/api-client';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, Medal } from 'lucide-react';

type GradeTemplate = {
  id: string;
  name: string;
  iconUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function GradeTemplatesPage() {
  const [list, setList] = useState<GradeTemplate[]>([]);
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<number | ''>('');
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const load = async () => {
    const data = await getGradeTemplates();
    setList(data);
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('error', '请输入等级名称');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('sortOrder', String(sortOrder));
      fd.append('isActive', String(isActive));
      if (file) fd.append('icon', file);

      if (editingId) {
        const updated = await updateGradeTemplate(editingId, fd);
        if (updated) {
          showToast('success', '保存成功');
          resetForm();
          await load();
        } else {
          showToast('error', '保存失败');
        }
      } else {
        const created = await createGradeTemplate(fd);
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

  const resetForm = () => {
    setName('');
    setFile(null);
    setPreview(null);
    setSortOrder('');
    setIsActive(true);
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除此等级模板？')) return;
    const ok = await deleteGradeTemplate(id);
    if (ok) {
      showToast('success', '删除成功');
      load();
    } else {
      showToast('error', '删除失败');
    }
  };

  const handleEdit = (template: GradeTemplate) => {
    setEditingId(template.id);
    setName(template.name);
    setSortOrder(template.sortOrder);
    setIsActive(template.isActive);
    setPreview(template.iconUrl);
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
          <h1 className="text-2xl font-bold">等级模板管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理等级图标和模板</p>
        </div>
      </header>

      <section>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Form column */}
          <div className="lg:col-span-1 bg-white rounded-xl border p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? '编辑等级模板' : '新增等级模板'}</h2>
              {editingId && (
                <button
                  onClick={resetForm}
                  className="text-sm text-slate-500 hover:text-slate-700"
                >
                  取消编辑
                </button>
              )}
            </div>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm text-slate-700">等级名称</label>
                <input
                  className="mt-1 block w-full px-3 py-2 border rounded-md"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：特级、一级"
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

              <div>
                <label className="block text-sm text-slate-700">状态</label>
                <div className="mt-2">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">启用</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-700">等级图标</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-1"
                />
                {preview && <img src={preview} alt="preview" className="mt-2 w-16 h-16 rounded-full object-cover" />}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-sky-600 text-white py-2 rounded-md hover:bg-sky-700 disabled:opacity-50"
                >
                  {loading ? (editingId ? '保存中...' : '添加中...') : (editingId ? '保存修改' : '添加等级模板')}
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
          <div className="lg:col-span-3">
            <section>
              <div className="mb-4">
                <h3 className="text-xl font-semibold">等级模板列表</h3>
              </div>

              <div className="flex flex-col gap-3">
                {list.length === 0 && <div className="text-sm text-slate-500">暂无等级模板</div>}
                {list.map((template) => (
                  <div
                    key={template.id}
                    className={`group flex items-center justify-between p-3 border rounded-lg bg-white transition-all hover:shadow-sm ${
                      editingId === template.id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {/* Left: Icon & Name */}
                    <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => handleEdit(template)}>
                      <div className="h-10 w-10 shrink-0 bg-slate-50 rounded-md p-1 flex items-center justify-center border border-slate-100">
                        {template.iconUrl ? (
                          <img src={template.iconUrl} alt={template.name} className="h-full w-full object-contain" />
                        ) : (
                          <Medal className="h-5 w-5 text-slate-300" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{template.name}</span>
                        <span className="text-xs text-slate-400">排序: {template.sortOrder}</span>
                      </div>
                    </div>

                    {/* Right: Status & Delete */}
                    <div className="flex items-center gap-3">
                      {/* Status Badge */}
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        template.isActive ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {template.isActive ? '已启用' : '已停用'}
                      </span>

                      {/* Delete Action */}
                      <button
                        className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent triggering edit
                          handleDelete(template.id);
                        }}
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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