 'use client';

// Force dynamic rendering and disable all caching for this page
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

import React, { useEffect, useState, useMemo } from 'react';
import { MapPin, Mountain, Leaf, Layers, ChevronRight, Plus, Trash2, RefreshCw, MousePointerClick, FileText, Phone, Mail, QrCode } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { TeaCategory, SiteAsset, FooterConfig, CreatePlotInput } from '@azctea/shared';

type Plot = {
  id: string;
  name: string;
  images: string[];
  properties?: Array<{ icon: string; label: string; value: string; subValue: string }>;
  status: string;
};

// Template for new plot creation
const NEW_PLOT_TEMPLATE: Plot = {
  id: 'new', // distinct ID to identify creation mode
  name: '',
  images: [],
  properties: [],
  status: 'INACTIVE' // Default to OFF
};

 export default function LandingAdminPage() {
  const [activeTab, setActiveTab] = useState<'plots' | 'categories' | 'backgrounds' | 'footer'>('plots');
  const [plots, setPlots] = useState<Plot[]>([]);
  const [categories, setCategories] = useState<TeaCategory[]>([]);
  const [assets, setAssets] = useState<SiteAsset[]>([]);
  const [footerConfig, setFooterConfig] = useState<FooterConfig | null>(null);
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedAssetKey, setSelectedAssetKey] = useState<string | null>(null);

  // form state
  const [form, setForm] = useState<Partial<Plot>>({});
  const [categoryForm, setCategoryForm] = useState<Partial<TeaCategory>>({});
  const [assetForm, setAssetForm] = useState<Partial<SiteAsset>>({});
  const [footerForm, setFooterForm] = useState<Partial<FooterConfig>>({});

  // delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCategoryDeleteConfirm, setShowCategoryDeleteConfirm] = useState(false);
  const [showAssetDeleteConfirm, setShowAssetDeleteConfirm] = useState(false);

  // switch active confirmation state
  const [showSwitchAlert, setShowSwitchAlert] = useState(false);
  const [pendingActiveUpdate, setPendingActiveUpdate] = useState(false);

  // toast notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string; description?: string } | null>(null);

  useEffect(() => {
    loadPlots();
    loadCategories();
    loadAssets();
    loadFooterConfig();
  }, []);

  const loadPlots = async () => {
    try {
      const data = await apiClient.getPlots();
      setPlots(data);
    } catch (e) {
      console.error('loadPlots error', e);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await apiClient.getCategories();
      setCategories(data);
    } catch (e) {
      console.error('loadCategories error', e);
    }
  };

  const loadAssets = async () => {
    try {
      const data = await apiClient.getAssets();
      setAssets(data);

      // Pre-populate with default CTA_BG if not exists
      if (!data.some(asset => asset.key === 'CTA_BG')) {
        const defaultAsset = await apiClient.createAsset({
          key: 'CTA_BG',
          name: 'CTA区域背景',
          description: '推荐尺寸 1920x1080px',
        });
        if (defaultAsset) {
          setAssets(prev => [...prev, defaultAsset]);
        }
      }
    } catch (e) {
      console.error('loadAssets error', e);
    }
  };

  const loadFooterConfig = async () => {
    try {
      // Add cache-busting timestamp to force fresh footer data
      const timestamp = new Date().getTime();
      const random = Math.random().toString(36).substring(2);
      const data = await apiClient.getFooterConfig(`?_t=${timestamp}&_r=${random}`);
      if (data) {
        setFooterConfig(data);
        setFooterForm(data);
      }
    } catch (e) {
      console.error('loadFooterConfig error', e);
    }
  };

  const handleSave = async () => {
    if (!form.name?.trim()) {
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请填写地块名称'
      });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    const payload: CreatePlotInput = {
      name: form.name,
      images: form.images ?? [],
      properties: form.properties ?? [],
      status: form.status,
    };
    try {
      if (selectedPlotId === 'new') {
        // Create new plot
        const newPlot = await apiClient.createPlot(payload);
        await loadPlots();
                             // After creation, select the newly created plot
                             if (newPlot && newPlot.id) {
                               setSelectedPlotId(newPlot.id);
                               setForm(newPlot);
                             }
                             setToast({
                               type: 'success',
                               text: '地块创建成功',
                               description: '新地块已添加到列表中'
                             });
                             setTimeout(() => setToast(null), 3000);
      } else {
        // Update existing plot
        await apiClient.updatePlot(selectedPlotId!, payload);
        await loadPlots();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '地块信息已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDeletePlot = async () => {
    if (!selectedPlotId || selectedPlotId === 'new') return;

    try {
      await apiClient.deletePlot(selectedPlotId);
      await loadPlots();
      setSelectedPlotId(null);
      setForm({});
      setToast({
        type: 'success',
        text: '地块删除成功',
        description: '地块及其所有影像文件已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete plot error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowDeleteConfirm(false);
  };

  const handleSaveCategory = async () => {
    const payload = {
      name: categoryForm.name || '',
      description: categoryForm.description || '',
      imageUrl: categoryForm.imageUrl,
      harvestPeriod: categoryForm.harvestPeriod || '',
      yieldPercentage: categoryForm.yieldPercentage || 0,
      sortOrder: categoryForm.sortOrder || 0,
    };
    try {
      if (selectedCategoryId === 'new') {
        // Create new category
        const newCategory = await apiClient.createCategory(payload);
        await loadCategories();
        // After creation, select the newly created category
        if (newCategory && newCategory.id) {
          setSelectedCategoryId(newCategory.id);
          setCategoryForm(newCategory);
        }
        setToast({
          type: 'success',
          text: '茶叶品类创建成功',
          description: '新品类已添加到列表中'
        });
        setTimeout(() => setToast(null), 3000);
      } else {
        // Update existing category
        await apiClient.updateCategory(selectedCategoryId!, payload);
        await loadCategories();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '茶叶品类信息已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategoryId || selectedCategoryId === 'new') return;

    try {
      await apiClient.deleteCategory(selectedCategoryId);
      await loadCategories();
      setSelectedCategoryId(null);
      setCategoryForm({});
      setToast({
        type: 'success',
        text: '茶叶品类删除成功',
        description: '品类及其封面图片已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete category error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowCategoryDeleteConfirm(false);
  };

  const handleSaveAsset = async () => {
    const payload = {
      name: assetForm.name || '',
      imageUrl: assetForm.imageUrl,
      description: assetForm.description,
    };
    try {
      if (selectedAssetKey) {
        // Update existing asset
        await apiClient.updateAsset(selectedAssetKey, payload);
        await loadAssets();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '网站资源已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDeleteAsset = async () => {
    if (!selectedAssetKey) return;

    try {
      await apiClient.deleteAsset(selectedAssetKey);
      await loadAssets();
      setSelectedAssetKey(null);
      setAssetForm({});
      setToast({
        type: 'success',
        text: '网站资源删除成功',
        description: '资源及其图片已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete asset error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowAssetDeleteConfirm(false);
  };

  const handleSaveFooter = async () => {
    try {
      // 确保只发送可更新的字段，排除 id 和 updatedAt
      const updateData = {
        copyright: footerForm.copyright,
        icpNumber: footerForm.icpNumber,
        policeIcp: footerForm.policeIcp,
        phone: footerForm.phone,
        email: footerForm.email,
        address: footerForm.address,
        qrCodeUrl: footerForm.qrCodeUrl,
      };

      const updatedConfig = await apiClient.updateFooterConfig(updateData);
      if (updatedConfig) {
        setFooterConfig(updatedConfig);
        setFooterForm(updatedConfig); // 同步更新表单状态
        setToast({
          type: 'success',
          text: '保存成功',
          description: '页脚配置已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const selectedPlot = selectedPlotId === 'new'
    ? NEW_PLOT_TEMPLATE
    : plots.find((p) => p.id === selectedPlotId) ?? null;

  // Sort plots: Active first, then by name
  const sortedPlots = useMemo(() => {
    return [...plots].sort((a, b) => {
      // Active comes first
      if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
      if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
      // Then sort by name
      return a.name.localeCompare(b.name);
    });
  }, [plots]);

   return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-md text-white shadow-lg max-w-sm ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          <div className="font-medium">{toast.text}</div>
          {toast.description && (
            <div className="text-sm opacity-90 mt-1">{toast.description}</div>
          )}
        </div>
      )}

      {/* Tabs */}
       <div className="sticky top-16 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 rounded-xl border border-b p-4 shadow-sm flex items-center gap-4">
         <nav className="flex gap-2">
           <button
             onClick={() => setActiveTab('plots')}
             className={`px-3 py-1 rounded-md ${activeTab === 'plots' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             地块信息
           </button>
           <button
             onClick={() => {
               setActiveTab('categories');
               loadCategories();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'categories' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             品类管理
           </button>
           <button
             onClick={() => {
               setActiveTab('backgrounds');
               loadAssets();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'backgrounds' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             背景图设置
           </button>
           <button
             onClick={() => {
               setActiveTab('footer');
               loadFooterConfig();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'footer' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             页脚设置
           </button>
         </nav>
       </div>

       {/* Content */}
       {activeTab === 'plots' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">地块列表</h3>
               <button
                className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                onClick={() => {
                  // new plot - use template
                  setSelectedPlotId(NEW_PLOT_TEMPLATE.id);
                  setForm(NEW_PLOT_TEMPLATE);
                }}
              >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
              {sortedPlots.map((p) => (
                <li
                  key={p.id}
                  onClick={() => {
                    setSelectedPlotId(p.id);
                    setForm(p);
                  }}
                  className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${selectedPlotId === p.id ? 'bg-green-50 border-l-4 border-green-600' : p.status === 'ACTIVE' ? 'bg-green-50/50 border-l-4 border-green-500' : 'hover:bg-slate-50'}`}
                >
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {p.name}
                      {p.status === 'ACTIVE' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          展示中
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.status === 'ACTIVE' ? '前台展示' : '未展示'}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </li>
              ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedPlotId ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                    <h2 className="text-xl font-semibold">编辑：{form?.name ?? '新建地块'}</h2>
                    <p className="text-sm text-slate-500">编辑地块信息与展示内容</p>
                   </div>
                   <div>
                    <button
                      className="bg-green-600 text-white px-4 py-2 rounded-md"
                      onClick={handleSave}
                    >
                      保存更改
                    </button>
                   </div>
                 </div>

             {/* Card: 基本信息 */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3">基本信息</h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600">名称</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={form?.name ?? ''}
                     onChange={(e) => setForm({ ...form, name: e.target.value })}
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600">地块状态</label>
                   <div className="mt-1">
                     <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form?.status === 'ACTIVE'}
                        onChange={(e) => {
                          const newStatus = e.target.checked ? 'ACTIVE' : 'INACTIVE';

                          if (newStatus === 'ACTIVE') {
                            // Check if there's already an active plot
                            const hasActivePlot = plots.some(p => p.status === 'ACTIVE' && p.id !== selectedPlotId);
                            if (hasActivePlot) {
                              // Show confirmation dialog
                              setShowSwitchAlert(true);
                              setPendingActiveUpdate(true);
                              return;
                            }
                          }

                          // No conflict, update immediately
                          setForm({ ...form, status: newStatus });
                        }}
                      />
                       <span className="text-sm">启用展示 (在前台可见)</span>
                     </label>
                   </div>
                 </div>
               </div>
             </div>

             {/* Card 1: Visuals */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3">地块影像</h3>
               <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                 {(form?.images ?? []).map((img, idx) => (
                   <div key={idx}>
                     {/* Mobile Layout (< md): Vertical stack */}
                     <div className="md:hidden flex flex-col">
                       <div className="h-32 rounded overflow-hidden">
                         <img src={img} alt={`img-${idx}`} className="w-full h-full object-cover" />
                       </div>
                       <div className="flex justify-between items-center mt-2 px-1">
                         <label className="flex items-center gap-1 px-3 py-1 border border-blue-200 rounded-md text-sm text-blue-600 hover:bg-blue-50 cursor-pointer">
                           <RefreshCw className="h-4 w-4" />
                           替换
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadPlotImage(file);
                                 if (url) {
                                   const newImages = [...(form.images ?? [])];
                                   newImages[idx] = url;
                                   setForm({ ...form, images: newImages });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                               } catch (err) {
                                 console.error(err);
                                 alert(`替换失败: ${file.name}`);
                               }
                             }}
                           />
                         </label>
                         <button
                           className="flex items-center gap-1 px-3 py-1 border border-red-200 rounded-md text-sm text-red-600 hover:bg-red-50"
                           onClick={() => {
                             const newImages = (form.images ?? []).filter((_, i) => i !== idx);
                             setForm({ ...form, images: newImages });
                           }}
                         >
                           <Trash2 className="h-4 w-4" />
                           删除
                         </button>
                       </div>
                     </div>

                     {/* Desktop Layout (>= md): Overlay style */}
                     <div className="hidden md:block relative h-24 rounded overflow-hidden group">
                       <img src={img} alt={`img-${idx}`} className="w-full h-full object-cover" />
                       <div className="absolute top-1 right-1 flex gap-2">
                         <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                           <RefreshCw className="h-4 w-4 text-blue-600" />
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadPlotImage(file);
                                 if (url) {
                                   const newImages = [...(form.images ?? [])];
                                   newImages[idx] = url;
                                   setForm({ ...form, images: newImages });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                               } catch (err) {
                                 console.error(err);
                                 alert(`替换失败: ${file.name}`);
                               }
                             }}
                           />
                         </label>
                         <button
                           className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                           onClick={() => {
                             const newImages = (form.images ?? []).filter((_, i) => i !== idx);
                             setForm({ ...form, images: newImages });
                           }}
                           title="删除"
                         >
                           <Trash2 className="h-4 w-4 text-red-600" />
                         </button>
                       </div>
                     </div>
                   </div>
                 ))}

                 {/* Upload box */}
                 <div className="h-24 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                   <label className="cursor-pointer">
                     上传
                     <input
                       type="file"
                       accept="image/*"
                       multiple
                       className="hidden"
                       onChange={async (e) => {
                         const files = e.target.files;
                         if (!files || files.length === 0) return;

                         for (let i = 0; i < files.length; i++) {
                           const file = files[i];
                           try {
                             const url = await apiClient.uploadPlotImage(file);
                             if (url) {
                               setForm({ ...form, images: [...(form.images ?? []), url] });
                             } else {
                               alert(`上传失败: ${file.name}`);
                             }
                           } catch (err) {
                             console.error(err);
                             setToast({
                               type: 'error',
                               text: '上传失败',
                               description: `文件: ${file.name}`
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         }
                       }}
                     />
                   </label>
                 </div>
               </div>

              {/* Card 3: Dynamic Properties */}
              <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                <h3 className="font-semibold mb-3">地块参数配置</h3>
                <div className="space-y-3">
                  {(form.properties ?? []).map((prop, idx) => (
                    <div key={idx} className="relative">
                      {/* Mobile Layout (< md) */}
                      <div className="md:hidden space-y-2 p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <input
                            className="w-12 text-center border rounded-md px-2 py-1 shrink-0"
                            value={prop.icon}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], icon: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="😊"
                          />
                          <input
                            className="w-full border rounded-md px-3 py-1"
                            value={prop.label}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], label: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数名称"
                          />
                        </div>
                        <div className="flex gap-2">
                          <input
                            className="w-full border rounded-md px-3 py-1"
                            value={prop.value}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], value: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数值"
                          />
                          <input
                            className="w-full border rounded-md px-3 py-1 text-slate-500"
                            value={prop.subValue}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], subValue: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="子值"
                          />
                        </div>
                        <button
                          className="absolute top-2 right-2 p-1 text-red-600 hover:bg-red-50 rounded"
                          onClick={() => {
                            const newProps = (form.properties ?? []).filter((_, i) => i !== idx);
                            setForm({ ...form, properties: newProps });
                          }}
                        >
                          🗑️
                        </button>
                      </div>

                      {/* Desktop Layout (>= md) */}
                      <div className="hidden md:flex items-center gap-2">
                        <input
                          className="w-12 text-center border rounded-md px-2 py-1"
                          value={prop.icon}
                          onChange={(e) => {
                            const newProps = [...(form.properties ?? [])];
                            newProps[idx] = { ...newProps[idx], icon: e.target.value };
                            setForm({ ...form, properties: newProps });
                          }}
                          placeholder="😊"
                        />
                        <input
                          className="flex-1 border rounded-md px-3 py-1"
                          value={prop.label}
                          onChange={(e) => {
                            const newProps = [...(form.properties ?? [])];
                            newProps[idx] = { ...newProps[idx], label: e.target.value };
                            setForm({ ...form, properties: newProps });
                          }}
                          placeholder="参数名称"
                        />
                        <input
                          className="flex-1 border rounded-md px-3 py-1"
                          value={prop.value}
                          onChange={(e) => {
                            const newProps = [...(form.properties ?? [])];
                            newProps[idx] = { ...newProps[idx], value: e.target.value };
                            setForm({ ...form, properties: newProps });
                          }}
                          placeholder="参数值"
                        />
                        <input
                          className="flex-1 border rounded-md px-3 py-1 text-slate-500"
                          value={prop.subValue}
                          onChange={(e) => {
                            const newProps = [...(form.properties ?? [])];
                            newProps[idx] = { ...newProps[idx], subValue: e.target.value };
                            setForm({ ...form, properties: newProps });
                          }}
                          placeholder="子值"
                        />
                        <button
                          className="p-2 text-red-600"
                          onClick={() => {
                            const newProps = (form.properties ?? []).filter((_, i) => i !== idx);
                            setForm({ ...form, properties: newProps });
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}

                  <div>
                    <button
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-sm text-slate-700 hover:bg-slate-100"
                      onClick={() => {
                        const newProps = [...(form.properties ?? []), { icon: '', label: '', value: '', subValue: '' }];
                        setForm({ ...form, properties: newProps });
                      }}
                    >
                      ➕ 添加参数
                    </button>
                  </div>
                </div>
              </div>
             </div>

             {/* Danger Zone - Delete Plot */}
             {selectedPlotId && selectedPlotId !== 'new' && (
               <div className="mt-8 pt-6 border-t border-red-200">
                 <div className="flex justify-between items-center">
                   <div>
                     <h4 className="text-sm font-medium text-red-600">删除此地块</h4>
                     <p className="text-xs text-slate-500">此操作不可逆，将删除地块及其所有影像文件。</p>
                   </div>
                   <button
                     className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                     onClick={() => setShowDeleteConfirm(true)}
                   >
                     删除地块
                   </button>
                 </div>
               </div>
             )}

             {/* Delete Confirmation Dialog */}
             {showDeleteConfirm && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                 <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                   <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                   <p className="text-sm text-slate-600 mb-6">
                     这将永久删除该地块及所有云端图片。此操作不可逆。
                   </p>
                   <div className="flex justify-end gap-3">
                     <button
                       className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                       onClick={() => setShowDeleteConfirm(false)}
                     >
                       取消
                     </button>
                     <button
                       className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                       onClick={handleDeletePlot}
                     >
                       删除
                     </button>
                   </div>
                 </div>
               </div>
             )}

             {/* Switch Active Confirmation Dialog */}
             {showSwitchAlert && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                 <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                   <h3 className="text-lg font-semibold text-slate-900 mb-2">切换展示地块？</h3>
                   <p className="text-sm text-slate-600 mb-6">
                     当前已有地块正在展示中。开启此地块将自动关闭旧地块的展示状态。
                   </p>
                   <div className="flex justify-end gap-3">
                     <button
                       className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                       onClick={() => {
                         setShowSwitchAlert(false);
                         setPendingActiveUpdate(false);
                       }}
                     >
                       取消
                     </button>
                     <button
                       className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                       onClick={async () => {
                         // Force UI update immediately (Visual feedback)
                         setForm({ ...form, status: 'ACTIVE' });

                         // Close alert FIRST to prevent UI glitch
                         setShowSwitchAlert(false);
                         setPendingActiveUpdate(false);

                        // Get the RAW form data snapshot and ensure status is TRUE
                        if (!form.name?.trim()) {
                          setToast({
                            type: 'error',
                            text: '操作失败',
                            description: '请填写地块名称'
                          });
                          setTimeout(() => setToast(null), 3000);
                          return;
                        }

                        const payload: CreatePlotInput = {
                          name: form.name,
                          images: form.images ?? [],
                          properties: form.properties ?? [],
                          status: 'ACTIVE', // Explicitly set to ACTIVE
                        };

                        // DIRECTLY call the save logic
                        try {
                          if (selectedPlotId === 'new') {
                            // Create new plot
                            const newPlot = await apiClient.createPlot(payload);
                             await loadPlots();
                             // After creation, select the newly created plot
                             if (newPlot && newPlot.id) {
                               setSelectedPlotId(newPlot.id);
                               setForm(newPlot);
                             }
                             setToast({
                               type: 'success',
                               text: '地块创建成功',
                               description: '新地块已添加到列表中'
                             });
                             setTimeout(() => setToast(null), 3000);
                           } else {
                             // Update existing plot
                             await apiClient.updatePlot(selectedPlotId!, payload);
                             await loadPlots();
                             setToast({
                               type: 'success',
                               text: '切换展示地块成功',
                               description: '当前地块已置顶并启用展示'
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         } catch (e) {
                           console.error(e);
                           setToast({
                             type: 'error',
                             text: '切换失败',
                             description: '请手动点击保存重试'
                           });
                           setTimeout(() => setToast(null), 3000);
                         }
                       }}
                     >
                       确认切换
                     </button>
                   </div>
                 </div>
               </div>
             )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择地块进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的地块列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}

       {activeTab === 'backgrounds' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">背景资源列表</h3>
               <button
                 className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                 onClick={() => {
                   // Create new asset - for now, just show a message
                   setToast({
                     type: 'info',
                     text: '功能开发中',
                     description: '新增资源槽位功能正在开发中'
                   });
                   setTimeout(() => setToast(null), 3000);
                 }}
               >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
               {assets.map((asset) => (
                 <li
                   key={asset.key}
                   onClick={() => {
                     setSelectedAssetKey(asset.key);
                     setAssetForm(asset);
                   }}
                   className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${
                     selectedAssetKey === asset.key ? 'bg-green-50 border-l-4 border-green-600' : 'hover:bg-slate-50'
                   }`}
                 >
                   <div>
                     <div className="font-medium">{asset.name}</div>
                     <div className="text-xs text-slate-500">
                       {asset.description || '无描述'}
                     </div>
                   </div>
                   <ChevronRight className="h-4 w-4 text-slate-400" />
                 </li>
               ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedAssetKey ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                     <h2 className="text-xl font-semibold">编辑：{assetForm?.name || '背景资源'}</h2>
                     <p className="text-sm text-slate-500">编辑网站背景资源</p>
                   </div>
                   <div>
                     <button
                       className="bg-green-600 text-white px-4 py-2 rounded-md"
                       onClick={handleSaveAsset}
                     >
                       保存更改
                     </button>
                   </div>
                 </div>

                 {/* Card: Basic Info */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">基本信息</h3>
                   <div className="space-y-4">
                     <div>
                       <label className="text-sm text-slate-600">资源名称</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={assetForm?.name ?? ''}
                         onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                       />
                     </div>
                     <div>
                       <label className="text-sm text-slate-600">使用说明</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={assetForm?.description ?? ''}
                         onChange={(e) => setAssetForm({ ...assetForm, description: e.target.value })}
                         placeholder="例如: 推荐尺寸 1920x1080px"
                       />
                     </div>
                   </div>
                 </div>

                 {/* Card: Visual */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">背景图片</h3>
                   <div className="space-y-3">
                     {assetForm?.imageUrl ? (
                       <div className="relative h-48 rounded overflow-hidden">
                         <img src={assetForm.imageUrl} alt="Background" className="w-full h-full object-cover" />
                         <div className="absolute top-2 right-2 flex gap-2">
                           <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                             <RefreshCw className="h-4 w-4 text-blue-600" />
                             <input
                               type="file"
                               accept="image/*"
                               className="hidden"
                               onChange={async (e) => {
                                 const file = e.target.files?.[0];
                                 if (!file) return;
                                 try {
                                   const url = await apiClient.uploadAssetImage(file);
                                   if (url) {
                                     setAssetForm({ ...assetForm, imageUrl: url });
                                   } else {
                                     setToast({
                                       type: 'error',
                                       text: '替换失败',
                                       description: `文件: ${file.name}`
                                     });
                                     setTimeout(() => setToast(null), 3000);
                                   }
                                 } catch (err) {
                                   console.error(err);
                                   setToast({
                                     type: 'error',
                                     text: '替换失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               }}
                             />
                           </label>
                           <button
                             className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                             onClick={() => {
                               setAssetForm({ ...assetForm, imageUrl: undefined });
                             }}
                             title="删除"
                           >
                             <Trash2 className="h-4 w-4 text-red-600" />
                           </button>
                         </div>
                       </div>
                     ) : (
                       <div className="h-32 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                         <label className="cursor-pointer">
                           上传背景图片
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadAssetImage(file);
                                 if (url) {
                                   setAssetForm({ ...assetForm, imageUrl: url });
                                 } else {
                                   setToast({
                                     type: 'error',
                                     text: '上传失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               } catch (err) {
                                 console.error(err);
                                 setToast({
                                   type: 'error',
                                   text: '上传失败',
                                   description: `文件: ${file.name}`
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             }}
                           />
                         </label>
                       </div>
                     )}
                   </div>
                 </div>

                 {/* Danger Zone - Delete Asset */}
                 {selectedAssetKey && (
                   <div className="mt-8 pt-6 border-t border-red-200">
                     <div className="flex justify-between items-center">
                       <div>
                         <h4 className="text-sm font-medium text-red-600">删除此资源</h4>
                         <p className="text-xs text-slate-500">此操作不可逆，将删除资源及其背景图片。</p>
                       </div>
                       <button
                         className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                         onClick={() => setShowAssetDeleteConfirm(true)}
                       >
                         删除资源
                       </button>
                     </div>
                   </div>
                 )}

                 {/* Asset Delete Confirmation Dialog */}
                 {showAssetDeleteConfirm && (
                   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                     <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                       <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                       <p className="text-sm text-slate-600 mb-6">
                         这将永久删除该网站资源及背景图片。此操作不可逆。
                       </p>
                       <div className="flex justify-end gap-3">
                         <button
                           className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                           onClick={() => setShowAssetDeleteConfirm(false)}
                         >
                           取消
                         </button>
                         <button
                           className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                           onClick={handleDeleteAsset}
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   </div>
                 )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择背景资源进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的资源列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}

       {activeTab === 'footer' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">页脚配置</h3>
             </div>

             <div className="space-y-2">
               <div className="cursor-pointer p-3 rounded-md bg-green-50 border-l-4 border-green-600">
                 <div className="font-medium">通用页脚配置</div>
                 <div className="text-xs text-slate-500 mt-1">
                   版权信息、联系方式、二维码等
                 </div>
               </div>
             </div>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
               <div>
                 <h2 className="text-xl font-semibold">页脚设置</h2>
                 <p className="text-sm text-slate-500">配置网站页脚显示信息</p>
               </div>
               <div>
                 <button
                   className="bg-green-600 text-white px-4 py-2 rounded-md"
                   onClick={handleSaveFooter}
                 >
                   保存页脚设置
                 </button>
               </div>
             </div>

             {/* Card 1: Legal & Copyright */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <FileText className="h-4 w-4" />
                 版权与备案
               </h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600">版权信息</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.copyright ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, copyright: e.target.value })}
                     placeholder="© 2025 AZCTEA. All rights reserved."
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600">ICP 备案号</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.icpNumber ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, icpNumber: e.target.value })}
                     placeholder="浙ICP备xxxxxxxx号"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600">公安备案 (可选)</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.policeIcp ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, policeIcp: e.target.value })}
                     placeholder="浙公网安备xxxxxxxxxxxx号"
                   />
                 </div>
               </div>
             </div>

             {/* Card 2: Contact Info */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <Phone className="h-4 w-4" />
                 联系方式
               </h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <Phone className="h-3 w-3" />
                     电话
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.phone ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, phone: e.target.value })}
                     placeholder="400-123-4567"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <Mail className="h-3 w-3" />
                     邮箱
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.email ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, email: e.target.value })}
                     placeholder="contact@azctea.com"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <MapPin className="h-3 w-3" />
                     地址
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.address ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, address: e.target.value })}
                     placeholder="浙江省杭州市西湖区"
                   />
                 </div>
               </div>
             </div>

             {/* Card 3: QR Code */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <QrCode className="h-4 w-4" />
                 二维码设置
               </h3>
               <div className="space-y-3">
                 {footerForm?.qrCodeUrl ? (
                   <div className="relative h-48 rounded overflow-hidden">
                     <img src={footerForm.qrCodeUrl} alt="Footer QR Code" className="w-full h-full object-contain" />
                     <div className="absolute top-2 right-2 flex gap-2">
                       <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                         <RefreshCw className="h-4 w-4 text-blue-600" />
                         <input
                           type="file"
                           accept="image/*"
                           className="hidden"
                           onChange={async (e) => {
                             const file = e.target.files?.[0];
                             if (!file) return;
                             try {
                               const url = await apiClient.uploadFooterQRCode(file);
                               if (url) {
                                 setFooterForm({ ...footerForm, qrCodeUrl: url });
                               } else {
                                 setToast({
                                   type: 'error',
                                   text: '替换失败',
                                   description: `文件: ${file.name}`
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             } catch (err) {
                               console.error(err);
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                           }}
                         />
                       </label>
                       <button
                         className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                         onClick={() => {
                           setFooterForm({ ...footerForm, qrCodeUrl: undefined });
                         }}
                         title="删除"
                       >
                         <Trash2 className="h-4 w-4 text-red-600" />
                       </button>
                     </div>
                   </div>
                 ) : (
                   <div className="h-32 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                     <label className="cursor-pointer">
                       上传二维码图片
                       <input
                         type="file"
                         accept="image/*"
                         className="hidden"
                         onChange={async (e) => {
                           const file = e.target.files?.[0];
                           if (!file) return;
                           try {
                             const url = await apiClient.uploadFooterQRCode(file);
                             if (url) {
                               setFooterForm({ ...footerForm, qrCodeUrl: url });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '上传失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                           } catch (err) {
                             console.error(err);
                             setToast({
                               type: 'error',
                               text: '上传失败',
                               description: `文件: ${file.name}`
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         }}
                       />
                     </label>
                   </div>
                 )}
               </div>
             </div>
           </main>
         </div>
       )}

       {activeTab === 'categories' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">茶叶品类列表</h3>
               <button
                 className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                 onClick={() => {
                   // new category - use template
                   setSelectedCategoryId('new');
                   setCategoryForm({
                     id: 'new',
                     name: '',
                     description: '',
                     harvestPeriod: '',
                     yieldPercentage: 0,
                     sortOrder: 0,
                   });
                 }}
               >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
               {categories.map((category) => (
                 <li
                   key={category.id}
                   onClick={() => {
                     setSelectedCategoryId(category.id);
                     setCategoryForm(category);
                   }}
                   className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${
                     selectedCategoryId === category.id ? 'bg-green-50 border-l-4 border-green-600' : 'hover:bg-slate-50'
                   }`}
                 >
                   <div>
                     <div className="font-medium">{category.name}</div>
                     <div className="text-xs text-slate-500">
                       产量 {category.yieldPercentage}%
                     </div>
                   </div>
                   <ChevronRight className="h-4 w-4 text-slate-400" />
                 </li>
               ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedCategoryId ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                     <h2 className="text-xl font-semibold">编辑：{categoryForm?.name || '新建茶叶品类'}</h2>
                     <p className="text-sm text-slate-500">编辑茶叶品类信息</p>
                   </div>
                   <div>
                     <button
                       className="bg-green-600 text-white px-4 py-2 rounded-md"
                       onClick={handleSaveCategory}
                     >
                       保存更改
                     </button>
                   </div>
                 </div>

                 {/* Card: Basic Info */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">基本信息</h3>
                   <div className="space-y-4">
                     <div>
                       <label className="text-sm text-slate-600">品类名称</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.name ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                       />
                     </div>
                     <div>
                       <label className="text-sm text-slate-600">品类描述</label>
                       <textarea
                         className="mt-1 block w-full border rounded-md px-3 py-2 h-24"
                         value={categoryForm?.description ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                         placeholder="描述茶叶品类的特点..."
                       />
                     </div>
                   </div>
                 </div>

                 {/* Card: Visual */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">封面图片</h3>
                   <div className="space-y-3">
                     {categoryForm?.imageUrl && (
                       <div className="relative h-32 rounded overflow-hidden">
                         <img src={categoryForm.imageUrl} alt="Category cover" className="w-full h-full object-cover" />
                         <div className="absolute top-1 right-1 flex gap-2">
                           <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                             <RefreshCw className="h-4 w-4 text-blue-600" />
                             <input
                               type="file"
                               accept="image/*"
                               className="hidden"
                               onChange={async (e) => {
                                 const file = e.target.files?.[0];
                                 if (!file) return;
                                 try {
                                   const url = await apiClient.uploadCategoryImage(file);
                                   if (url) {
                                     setCategoryForm({ ...categoryForm, imageUrl: url });
                                   } else {
                                     setToast({
                                       type: 'error',
                                       text: '替换失败',
                                       description: `文件: ${file.name}`
                                     });
                                     setTimeout(() => setToast(null), 3000);
                                   }
                                 } catch (err) {
                                   console.error(err);
                                   setToast({
                                     type: 'error',
                                     text: '替换失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               }}
                             />
                           </label>
                           <button
                             className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                             onClick={() => {
                               setCategoryForm({ ...categoryForm, imageUrl: undefined });
                             }}
                             title="删除"
                           >
                             <Trash2 className="h-4 w-4 text-red-600" />
                           </button>
                         </div>
                       </div>
                     )}

                     {!categoryForm?.imageUrl && (
                       <div className="h-24 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                         <label className="cursor-pointer">
                           上传封面图片
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadCategoryImage(file);
                                 if (url) {
                                   setCategoryForm({ ...categoryForm, imageUrl: url });
                                 } else {
                                   setToast({
                                     type: 'error',
                                     text: '上传失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               } catch (err) {
                                 console.error(err);
                                 setToast({
                                   type: 'error',
                                   text: '上传失败',
                                   description: `文件: ${file.name}`
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             }}
                           />
                         </label>
                       </div>
                     )}
                   </div>
                 </div>

                 {/* Card: Details */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">品类详情</h3>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-sm text-slate-600">采摘时期</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.harvestPeriod ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, harvestPeriod: e.target.value })}
                         placeholder="例如: 3.20-4.4"
                       />
                     </div>
                     <div>
                       <label className="text-sm text-slate-600">产量百分比 (%)</label>
                       <input
                         type="number"
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.yieldPercentage ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, yieldPercentage: Number(e.target.value) || 0 })}
                         placeholder="7"
                         min="0"
                         max="100"
                       />
                     </div>
                     <div className="col-span-2">
                       <label className="text-sm text-slate-600">排序顺序</label>
                       <input
                         type="number"
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.sortOrder ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: Number(e.target.value) || 0 })}
                         placeholder="0"
                         min="0"
                       />
                     </div>
                   </div>
                 </div>

                 {/* Danger Zone - Delete Category */}
                 {selectedCategoryId && selectedCategoryId !== 'new' && (
                   <div className="mt-8 pt-6 border-t border-red-200">
                     <div className="flex justify-between items-center">
                       <div>
                         <h4 className="text-sm font-medium text-red-600">删除此茶叶品类</h4>
                         <p className="text-xs text-slate-500">此操作不可逆，将删除品类及其封面图片。</p>
                       </div>
                       <button
                         className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                         onClick={() => setShowCategoryDeleteConfirm(true)}
                       >
                         删除品类
                       </button>
                     </div>
                   </div>
                 )}

                 {/* Category Delete Confirmation Dialog */}
                 {showCategoryDeleteConfirm && (
                   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                     <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                       <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                       <p className="text-sm text-slate-600 mb-6">
                         这将永久删除该茶叶品类及封面图片。此操作不可逆。
                       </p>
                       <div className="flex justify-end gap-3">
                         <button
                           className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                           onClick={() => setShowCategoryDeleteConfirm(false)}
                         >
                           取消
                         </button>
                         <button
                           className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                           onClick={handleDeleteCategory}
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   </div>
                 )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择茶叶品类进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的品类列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}
     </div>
   );
 }


