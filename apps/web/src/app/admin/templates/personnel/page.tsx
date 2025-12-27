 'use client';

import React, { useEffect, useState, useRef } from 'react';
import { apiClient } from '@/lib/api-client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';

 type Personnel = {
   id: number;
   name: string;
   role: 'RECORDER' | 'HARVEST_LEAD' | 'TEA_MASTER';
   avatar?: string;
  experienceYears?: number | null;
 };

 const ROLE_LABEL: Record<Personnel['role'], string> = {
   RECORDER: '记录人',
   HARVEST_LEAD: '采摘队长',
   TEA_MASTER: '制茶师',
 };

 export default function PersonnelPage() {
   const [list, setList] = useState<Personnel[]>([]);
   const [name, setName] = useState('');
   const [role, setRole] = useState<Personnel['role']>('RECORDER');
  const [file, setFile] = useState<File | null>(null);
   const [preview, setPreview] = useState<string | null>(null);
  const [experienceYears, setExperienceYears] = useState<number | ''>('');
  const [editingId, setEditingId] = useState<number | null>(null);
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
     const data = await apiClient.getPersonnel();
     setList(data);
   };

   const showToast = (type: 'success' | 'error', text: string) => {
     setToast({ type, text });
     setTimeout(() => setToast(null), 3000);
   };

   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!name.trim()) {
       showToast('error', '请输入姓名');
       return;
     }
     setLoading(true);
     try {
       const fd = new FormData();
       fd.append('name', name);
       fd.append('role', role);
      if (file) fd.append('avatar', file);
      if (role === 'TEA_MASTER' && experienceYears !== '') {
        fd.append('experienceYears', String(experienceYears));
      }

      if (editingId) {
        const updated = await apiClient.updatePersonnel(editingId, fd);
        if (updated) {
          showToast('success', '保存成功');
          resetForm();
          await load();
        } else {
          showToast('error', '保存失败');
        }
      } else {
        const created = await apiClient.createPersonnel(fd);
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
    setRole('RECORDER');
    setFile(null);
    setPreview(null);
    setExperienceYears('');
    setEditingId(null);
  };

   const handleDelete = async (id: number) => {
     if (!confirm('确认删除此人员？')) return;
     const ok = await apiClient.deletePersonnel(id);
     if (ok) {
       showToast('success', '删除成功');
       load();
     } else {
       showToast('error', '删除失败');
     }
   };

  const handleEdit = (p: Personnel) => {
    setEditingId(p.id);
    setName(p.name);
    setRole(p.role);
    setExperienceYears(p.experienceYears ?? '');
    setPreview(p.avatar ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const grouped = {
    RECORDER: list.filter((i) => i.role === 'RECORDER'),
    HARVEST_LEAD: list.filter((i) => i.role === 'HARVEST_LEAD'),
    TEA_MASTER: list.filter((i) => i.role === 'TEA_MASTER'),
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
           <h1 className="text-2xl font-bold">人员管理模板</h1>
           <p className="text-sm text-slate-500 mt-1">管理人员信息与头像</p>
         </div>
        <div>
          <button
            onClick={() => router.push('/admin/templates')}
            className="inline-flex items-center gap-2 px-3 py-1.5 border rounded-md text-sm text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回模板中心
          </button>
        </div>
       </header>

      <section>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Form column */}
          <div className="lg:col-span-1 bg-white rounded-xl border p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? '编辑人员' : '新增人员'}</h2>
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
                <label className="block text-sm text-slate-700">姓名</label>
                <input
                  className="mt-1 block w-full px-3 py-2 border rounded-md"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="输入姓名"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-700">角色</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Personnel['role'])}
                  className="mt-1 block w-full px-3 py-2 border rounded-md"
                >
                  <option value="RECORDER">记录人</option>
                  <option value="HARVEST_LEAD">采摘队长</option>
                  <option value="TEA_MASTER">制茶师</option>
                </select>
              </div>

              {role === 'TEA_MASTER' && (
                <div>
                  <label className="block text-sm text-slate-700">经验年份 (年)</label>
                  <input
                    type="number"
                    min={0}
                    className="mt-1 block w-full px-3 py-2 border rounded-md"
                    value={experienceYears === '' ? '' : String(experienceYears)}
                    onChange={(e) => setExperienceYears(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm text-slate-700">头像</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-1"
                />
                {preview && <img src={preview} alt="preview" className="mt-2 w-28 h-28 rounded-full object-cover" />}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-sky-600 text-white py-2 rounded-md hover:bg-sky-700 disabled:opacity-50"
                >
                  {loading ? (editingId ? '保存中...' : '添加中...') : (editingId ? '保存修改' : '添加人员')}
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

          {/* Personnel Lists - Separate Sections */}
          <div className="lg:col-span-3 space-y-8">
            {/* Recorders */}
            <section>
              <h3 className="text-xl font-semibold mb-4">📋 记录人</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {grouped.RECORDER.length === 0 && <div className="text-sm text-slate-500">暂无记录人</div>}
                {grouped.RECORDER.map((p) => (
                  <div key={p.id} className="rounded-xl border bg-white text-card-foreground shadow-sm hover:shadow-md transition-all">
                    <div className="flex flex-row items-center p-4 gap-4">
                      <div className="shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt={p.name} className="h-14 w-14 rounded-full border border-gray-100 object-cover" />
                        ) : (
                          <div className="h-14 w-14 rounded-full border border-gray-100 bg-gray-100 flex items-center justify-center text-slate-500">
                            {p.name.slice(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-lg font-bold truncate text-gray-900 leading-tight">{p.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="bg-gray-100 text-slate-700 text-xs px-2 py-0.5 rounded-full w-fit">{ROLE_LABEL[p.role]}</span>
                        </div>
                      </div>
                      <div className="flex flex-row gap-1 shrink-0 ml-auto">
                        <button onClick={() => handleEdit(p)} title="编辑" className="h-8 w-8 rounded-md flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} title="删除" className="h-8 w-8 rounded-md flex items-center justify-center text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Harvest Leads */}
            <section>
              <h3 className="text-xl font-semibold mb-4">🌿 采摘队长</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {grouped.HARVEST_LEAD.length === 0 && <div className="text-sm text-slate-500">暂无采摘队长</div>}
                {grouped.HARVEST_LEAD.map((p) => (
                  <div key={p.id} className="rounded-xl border bg-white text-card-foreground shadow-sm hover:shadow-md transition-all">
                    <div className="flex flex-row items-center p-4 gap-4">
                      <div className="shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt={p.name} className="h-14 w-14 rounded-full border border-gray-100 object-cover" />
                        ) : (
                          <div className="h-14 w-14 rounded-full border border-gray-100 bg-gray-100 flex items-center justify-center text-slate-500">
                            {p.name.slice(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-lg font-bold truncate text-gray-900 leading-tight">{p.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="bg-gray-100 text-slate-700 text-xs px-2 py-0.5 rounded-full w-fit">{ROLE_LABEL[p.role]}</span>
                        </div>
                      </div>
                      <div className="flex flex-row gap-1 shrink-0 ml-auto">
                        <button onClick={() => handleEdit(p)} title="编辑" className="h-8 w-8 rounded-md flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} title="删除" className="h-8 w-8 rounded-md flex items-center justify-center text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Tea Masters */}
            <section>
              <h3 className="text-xl font-semibold mb-4">🍵 制茶师</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {grouped.TEA_MASTER.length === 0 && <div className="text-sm text-slate-500">暂无制茶师</div>}
                {grouped.TEA_MASTER.map((p) => (
                  <div key={p.id} className="rounded-xl border bg-white text-card-foreground shadow-sm hover:shadow-md transition-all">
                    <div className="flex flex-row items-center p-4 gap-4">
                      <div className="shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt={p.name} className="h-14 w-14 rounded-full border border-gray-100 object-cover" />
                        ) : (
                          <div className="h-14 w-14 rounded-full border border-gray-100 bg-gray-100 flex items-center justify-center text-slate-500">
                            {p.name.slice(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-lg font-bold truncate text-gray-900 leading-tight">{p.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="bg-gray-100 text-slate-700 text-xs px-2 py-0.5 rounded-full w-fit">{ROLE_LABEL[p.role]}</span>
                        </div>
                        {p.experienceYears ? <div className="text-xs text-gray-500 mt-1">从业 {p.experienceYears} 年</div> : null}
                      </div>
                      <div className="flex flex-row gap-1 shrink-0 ml-auto">
                        <button onClick={() => handleEdit(p)} title="编辑" className="h-8 w-8 rounded-md flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} title="删除" className="h-8 w-8 rounded-md flex items-center justify-center text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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


