/* Green-themed Growth Daily Form */
'use client'

import React, { useEffect, useState, useRef } from 'react';
import { format } from 'date-fns';
import { CloudSun, User, UploadCloud, Image as ImageIcon, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getWeatherTemplates,
  getPersonnelTemplates,
  getLandingPlots,
  getGrowthRecordByDate,
  upsertGrowthRecord,
  deleteGrowthRecord,
} from '@/lib/api-client';
import { GrowthFormState } from '@/types/growth';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  date: Date;
  onSuccess?: () => void;
}

export default function GrowthDailyForm({ date, onSuccess }: Props) {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const [weatherOptions, setWeatherOptions] = useState<any[]>([]);
  const [personnelOptions, setPersonnelOptions] = useState<any[]>([]);
  const [plotOptions, setPlotOptions] = useState<any[]>([]);

  const [form, setForm] = useState<GrowthFormState>({
    date,
    weatherId: '',
    minTemp: '',
    maxTemp: '',
    plotName: '',
    recorderId: '',
    farmingType: '',
    summary: '',
    coverImage: undefined,
    images: [],
    sunshine: '',
    precipitation: '',
    avgTemp: '',
    humidity: '',
    content: '',
    phenology: '',
    farmingDetails: '',
  });

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const imagesInputRef = useRef<HTMLInputElement | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | undefined>(undefined);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExistingRecord, setIsExistingRecord] = useState<boolean>(false);

  // Active selections for icon boxes
  const activeWeather = weatherOptions.find((w) => String(w.id) === String(form.weatherId));
  const activeRecorder = personnelOptions.find((p) => String(p.id) === String(form.recorderId));

  // Load options
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [weathers, plots] = await Promise.all([getWeatherTemplates(), getLandingPlots()]);

        // personnel fetch via helper (server-side filtering preferred)
        let personnels: any[] = [];
        try {
          personnels = await getPersonnelTemplates();
        } catch (personErr) {
          console.warn('Personnel API error', personErr);
          personnels = [];
        }

        if (!mounted) return;
        // Defensive mapping with multiple possible field names
        setWeatherOptions(
          (weathers || []).map((w: any, i: number) => ({
            id: w.id || w._id || `weather-${i}`,
            name: w.name || w.label || `天气-${i}`,
            icon: w.iconUrl || w.icon,
          }))
        );
        console.log('Personnel Data:', personnels);
        setPersonnelOptions(
          (personnels || []).map((p: any, i: number) => ({
            id: String(p.id ?? p.userId ?? p._id ?? `person-${i}`),
            name: p.name || p.username || p.displayName || `人员-${i}`,
            avatar: p.avatar || p.avatarUrl || p.photo,
          }))
        );
        setPlotOptions((plots || []).map((p: any, i: number) => ({ id: p.id ?? `plot-${i}`, name: p.name || `地块-${i}` })));
      } catch (e) {
        console.error('加载下拉选项失败', e);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Load record for date
  useEffect(() => {
    let mounted = true;
    async function loadRecord() {
      setLoading(true);
      try {
        const dateStr = format(date, 'yyyy-MM-dd');
        const data = await getGrowthRecordByDate(dateStr);
        if (!mounted) return;
        if (data) {
          setForm({
            date: new Date(data.date),
            weatherId: data.weatherId || '',
            minTemp: data.minTemp != null ? String(data.minTemp) : '',
            maxTemp: data.maxTemp != null ? String(data.maxTemp) : '',
            plotName: data.plotName || '',
            recorderId: data.recorderId ? String(data.recorderId) : '',
            farmingType: data.farmingType || '',
            summary: data.summary || '',
            coverImage: data.coverUrl || undefined,
            images: Array.isArray(data.images) ? data.images : [],
            sunshine: data.sunshineHours != null ? String(data.sunshineHours) : '',
            precipitation: data.precipitation != null ? String(data.precipitation) : '',
            avgTemp: data.avgTemp != null ? String(data.avgTemp) : '',
            humidity: data.humidity != null ? String(data.humidity) : '',
            content: data.content || '',
            phenology: data.phenology || '',
            farmingDetails: data.farmingDetails || '',
          });
          setCoverPreview(data.coverUrl || undefined);
          setImagePreviews(Array.isArray(data.images) ? data.images : []);
          setIsExistingRecord(true);
        } else {
          // reset
          setForm((s) => ({ ...s, date, weatherId: '', minTemp: '', maxTemp: '', plotName: '', recorderId: '', farmingType: '', summary: '', coverImage: undefined, images: [], sunshine: '', precipitation: '', avgTemp: '', humidity: '', content: '', phenology: '', farmingDetails: '' }));
          setCoverPreview(undefined);
          setImagePreviews([]);
          setIsExistingRecord(false);
        }
      } catch (e) {
        console.error('加载生长记录失败', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadRecord();
    return () => {
      mounted = false;
    };
  }, [date]);

  const handleChange = <K extends keyof GrowthFormState>(key: K, value: GrowthFormState[K]) => {
    setForm((s) => ({ ...s, [key]: value }));
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleChange('coverImage', file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;
    setForm((s) => ({ ...s, images: [...s.images, ...files] }));
    setImagePreviews((p) => [...p, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeImageAt = (idx: number) => {
    setForm((s) => {
      const imgs = [...s.images];
      imgs.splice(idx, 1);
      return { ...s, images: imgs };
    });
    setImagePreviews((p) => {
      const copy = [...p];
      copy.splice(idx, 1);
      return copy;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('date', format(form.date, 'yyyy-MM-dd'));
      fd.append('weatherId', form.weatherId || '');
      fd.append('minTemp', String(Number(form.minTemp || 0)));
      fd.append('maxTemp', String(Number(form.maxTemp || 0)));
      fd.append('plotName', form.plotName || '');
      fd.append('recorderId', String(form.recorderId || ''));
      fd.append('farmingType', form.farmingType || '');
      fd.append('summary', form.summary || '');
      // cover image: backend expects 'coverImage' for file uploads
      if (form.coverImage instanceof File) {
        fd.append('coverImage', form.coverImage);
      } else if (typeof form.coverImage === 'string') {
        fd.append('coverUrl', form.coverImage);
      }
      // details images: append files under 'detailsImages', existing URLs go into body.images as JSON
      const existingImageUrls: string[] = [];
      for (const img of form.images) {
        if (img instanceof File) {
          fd.append('detailsImages', img);
        } else if (typeof img === 'string') {
          existingImageUrls.push(img);
        }
      }
      if (existingImageUrls.length > 0) {
        fd.append('images', JSON.stringify(existingImageUrls));
      }
      fd.append('sunshineHours', form.sunshine || '');
      fd.append('precipitation', form.precipitation || '');
      fd.append('avgTemp', form.avgTemp || '');
      fd.append('humidity', form.humidity || '');
      fd.append('content', form.content || '');
      fd.append('phenology', form.phenology || '');
      fd.append('farmingDetails', form.farmingDetails || '');

      const res = await upsertGrowthRecord(fd);
      if (res) {
        onSuccess?.();
        setIsExistingRecord(true);
        setToast({ type: 'success', text: '保存成功！数据已更新' });
      } else {
        setToast({ type: 'error', text: '保存失败，请重试' });
      }
    } catch (e) {
      console.error('保存失败', e);
      setToast({ type: 'error', text: '保存失败，请查看控制台' });
    } finally {
      setSaving(false);
    }
  };

  const handleNextStep = () => {
    // Validation: farmingType is required before going to step 2
    if (!form.farmingType || String(form.farmingType).trim() === '') {
      setToast({ type: 'error', text: "请选择农事活动（如果没有请选择'无'）" });
      return;
    }
    setStep(2);
  };

  // auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <Card className="min-h-[600px] border-slate-200 shadow-sm bg-white">
      {/* Clean Header */}
      <div className="border-b px-6 py-4 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg text-slate-900">每日生长记录</h3>
          <p className="text-sm text-slate-500">{format(date, 'yyyy年M月d日')}</p>
        </div>
        {/* Minimal Stepper */}
        <div className="flex items-center gap-2 text-sm">
          <span className={cn("px-2 py-1 rounded", step === 1 ? "bg-slate-900 text-white" : "text-slate-500")}>1. 基础信息</span>
          <span className="text-slate-300">/</span>
          <span className={cn("px-2 py-1 rounded", step === 2 ? "bg-slate-900 text-white" : "text-slate-500")}>2. 详细数据</span>
        </div>
      </div>

      <CardContent className="p-6">
        {loading ? (
          <div>加载中...</div>
        ) : (
          <>
            {/* Toast */}
            {toast && (
              <div className={`fixed top-6 right-6 z-50 px-4 py-2 rounded-md text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                {toast.text}
              </div>
            )}
            {step === 1 && (
              <div className="space-y-6">
                {/* Cover area */}
                <div
                  className="border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 p-6 flex items-center justify-center cursor-pointer"
                  onClick={() => coverInputRef.current?.click()}
                >
                  <input ref={coverInputRef} type="file" accept="image/*" onChange={handleCoverSelect} className="hidden" />
                  <div className="text-center">
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                    <div className="text-sm text-slate-600 mt-2">点击上传本图</div>
                    {coverPreview && <img src={coverPreview} className="mt-3 mx-auto rounded-md w-48 h-28 object-cover" />}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                  <label className="text-sm font-semibold text-slate-800">日期</label>
                    <div className="mt-1 text-sm text-slate-700">{format(date, 'yyyy年M月d日')}</div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-900">天气</label>
                    <div className="mt-1 flex gap-2">
                      <div className="w-10 h-10 flex-shrink-0 border rounded-md flex items-center justify-center bg-slate-50">
                        {activeWeather?.icon ? <img src={activeWeather.icon} className="w-6 h-6" /> : <CloudSun className="w-5 h-5 text-slate-400" />}
                      </div>
                      <div className="flex-1">
                        <Select value={form.weatherId} onValueChange={(v) => handleChange('weatherId', v)}>
                          <SelectTrigger className="flex-1"><SelectValue placeholder="选择天气" /></SelectTrigger>
                          <SelectContent className="bg-white shadow-md border-slate-200">
                            {weatherOptions.length > 0 ? (
                              weatherOptions.map((w: any) => <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>)
                            ) : (
                              <SelectItem value="no-data" disabled>无天气数据</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-800">最低温 (°C)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" type="number" value={form.minTemp} onChange={(e) => handleChange('minTemp', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-800">最高温 (°C)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" type="number" value={form.maxTemp} onChange={(e) => handleChange('maxTemp', e.target.value)} />
                  </div>
                </div>

                {/* Farming Activity moved to Step 2 (unique entry point). */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-900">地块</label>
                    <div className="mt-1">
                      <Select value={form.plotName} onValueChange={(v) => handleChange('plotName', v)}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="选择地块" /></SelectTrigger>
                        <SelectContent className="bg-white shadow-md border-slate-200">
                          {plotOptions.length === 0 ? (
                            <SelectItem value="no-plots" disabled>未找到地块</SelectItem>
                          ) : (
                            plotOptions.map((p: any, i: number) => <SelectItem key={p.id ?? `plot-${i}`} value={p.name || `plot-${i}`}>{p.name}</SelectItem>)
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-800">
                      记录人
                      {personnelOptions.length === 0 && (
                        <a href="/admin/templates/personnel" target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline ml-2">去添加人员</a>
                      )}
                    </label>
                    <div className="mt-1 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">
                        {activeRecorder?.avatar ? <img className="w-full h-full object-cover" src={activeRecorder.avatar} /> : <User className="w-5 h-5 text-slate-400" />}
                      </div>
                      <div className="flex-1">
                        <Select value={String(form.recorderId || '')} onValueChange={(v) => handleChange('recorderId', v)}>
                          <SelectTrigger className="flex-1"><SelectValue placeholder="选择记录人" /></SelectTrigger>
                          <SelectContent className="bg-white shadow-md border-slate-200">
                            {personnelOptions.length === 0 ? (
                              <SelectItem value="no-data" disabled>暂无人员数据 (请检查接口)</SelectItem>
                            ) : (
                              personnelOptions.map((p: any, i: number) => <SelectItem key={p.id ?? `person-${i}`} value={String(p.id ?? `person-${i}`)}>{p.name}</SelectItem>)
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Farming Activity moved here: under cover/images and above summary */}
                <div className="mt-2">
                  <label className="text-sm font-semibold text-slate-900">农事活动</label>
                  <div className="mt-2">
                    <Select value={form.farmingType} onValueChange={(v) => {
                      handleChange('farmingType', v);
                      if (v === 'none') handleChange('farmingDetails', '');
                    }}>
                      <SelectTrigger className="flex-1"><SelectValue placeholder="选择农事活动" /></SelectTrigger>
                      <SelectContent className="bg-white shadow-md border-slate-200">
                        <SelectItem value="none">无</SelectItem>
                        <SelectItem value="fertilizing">施肥</SelectItem>
                        <SelectItem value="pruning">修剪</SelectItem>
                        <SelectItem value="irrigation">灌溉</SelectItem>
                        <SelectItem value="abnormal">异常</SelectItem>
                        <SelectItem value="other">其他</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.farmingType && form.farmingType !== 'none' && (
                    <div className="mt-3">
                      <label className="text-sm font-medium text-slate-800">农事详细描述</label>
                      <textarea
                        placeholder="请输入具体的作业内容、用量或异常情况..."
                        value={form.farmingDetails}
                        onChange={(e) => handleChange('farmingDetails', e.target.value)}
                        className="mt-1 w-full min-h-[80px] p-3 rounded-lg bg-white border border-slate-200"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">核心日志摘要</label>
                  <textarea value={form.summary} onChange={(e) => handleChange('summary', e.target.value)} className="mt-1 w-full min-h-[80px] p-3 rounded-lg bg-white border border-slate-200" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-800">日照 (小时)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" value={form.sunshine} onChange={(e) => handleChange('sunshine', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-800">降水 (mm)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" value={form.precipitation} onChange={(e) => handleChange('precipitation', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-800">平均温 (°C)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" value={form.avgTemp} onChange={(e) => handleChange('avgTemp', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-800">湿度 (%)</label>
                    <input className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200" value={form.humidity} onChange={(e) => handleChange('humidity', e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">图片 (多张)</label>
                  <div className="mt-2 flex items-center gap-3">
                    <input ref={imagesInputRef} type="file" accept="image/*" multiple onChange={handleImagesSelect} className="hidden" />
                    <div onClick={() => imagesInputRef.current?.click()} className="px-3 py-2 bg-white border border-slate-200 rounded-md cursor-pointer flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-slate-600" /> 选择图片
                    </div>
                    <div className="flex gap-2 overflow-x-auto">
                      {imagePreviews.map((src, idx) => (
                        <div key={idx} className="relative">
                          <img src={src} className="w-32 h-20 object-cover rounded-md" />
                          <button onClick={() => removeImageAt(idx)} className="absolute -top-2 -right-2 bg-white p-1 rounded-full shadow">✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">生长日记</label>
                  <textarea value={form.content} onChange={(e) => handleChange('content', e.target.value)} className="mt-1 w-full min-h-[120px] p-3 rounded-lg bg-white border border-slate-200" />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">物候观察</label>
                  <textarea value={form.phenology} onChange={(e) => handleChange('phenology', e.target.value)} className="mt-1 w-full min-h-[80px] p-3 rounded-lg bg-white border border-slate-200" />
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>

      {/* Footer Actions */}
      <div className="p-4 bg-white flex items-center justify-between border-t border-slate-100">
        <div className="flex items-center gap-2">
          {/* Left side: Cancel + Delete (Step 1) or Previous (Step 2) */}
          {step === 1 ? (
            <>
              <Button variant="outline" size="sm" onClick={() => { setStep(1); }}>
                取消
              </Button>
              {isExistingRecord && (
                <Button
                  className="bg-red-600 hover:bg-red-700 text-white"
                  size="sm"
                  onClick={async () => {
                    const confirmed = window.confirm('确定要删除该日期的生长记录吗？此操作不可撤销。');
                    if (!confirmed) return;
                    try {
                      setSaving(true);
                      const dateStr = format(form.date, 'yyyy-MM-dd');
                      const ok = await deleteGrowthRecord(dateStr);
                      if (ok) {
                        setToast({ type: 'success', text: '删除成功' });
                        // reset form
                        setForm((s) => ({ ...s, coverImage: undefined, images: [], weatherId: '', minTemp: '', maxTemp: '', plotName: '', recorderId: '', farmingType: '', summary: '', sunshine: '', precipitation: '', avgTemp: '', humidity: '', content: '', phenology: '', farmingDetails: '' }));
                        setCoverPreview(undefined);
                        setImagePreviews([]);
                        setIsExistingRecord(false);
                        onSuccess?.();
                      } else {
                        setToast({ type: 'error', text: '删除失败，请重试' });
                      }
                    } catch (e) {
                      console.error('删除失败', e);
                      setToast({ type: 'error', text: '删除失败，请查看控制台' });
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  删除
                </Button>
              )}
            </>
          ) : (
            <Button className="bg-slate-900 text-white hover:bg-slate-800" size="sm" onClick={() => setStep(1)}>上一步</Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Right side: Next (Step 1) or Save (Step 2) - Next sits at far right */}
          {step === 1 ? (
            <Button className="bg-slate-900 text-white hover:bg-slate-800" size="sm" onClick={handleNextStep}>
              下一步
            </Button>
          ) : (
            <Button className="bg-slate-900 text-white hover:bg-slate-800" size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-1" /> {saving ? '保存中...' : '保存'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

