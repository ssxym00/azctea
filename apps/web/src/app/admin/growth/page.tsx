'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import GrowthDailyForm from '@/components/admin/growth-daily-form';
// Ensure this import path is correct based on your project structure
import { getGrowthStats, getGrowthCalendarData } from '@/lib/api-client';

interface Stats {
  totalDays: number;
  farmingDays: number;
}

export default function GrowthPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [month, setMonth] = useState<Date>(new Date()); // For Calendar view
  const [stats, setStats] = useState<Stats>({ totalDays: 0, farmingDays: 0 });
  const [calendarData, setCalendarData] = useState<Record<string, { hasRecord: boolean; hasFarming: boolean }>>({});

  // Load stats and calendar data when month changes
  useEffect(() => {
    const monthStr = format(month, 'yyyy-MM');

    // Load stats
    getGrowthStats(monthStr).then((data) => {
        // Handle potential null/undefined response safely
        if (data) {
            setStats(data);
        }
    });

    // Load calendar indicators
    getGrowthCalendarData(monthStr).then((data) => {
        console.debug('[GrowthPage] loaded calendar indicators for', monthStr, data);
        setCalendarData(data || {});
    });
  }, [month]);

  // Refresh stats and calendar data helper to be passed to child forms
  const refreshStats = async () => {
    try {
      const monthStr = format(month, 'yyyy-MM');

      // Refresh stats
      const statsData = await getGrowthStats(monthStr);
      if (statsData) setStats(statsData);

      // Refresh calendar indicators
      const calendarData = await getGrowthCalendarData(monthStr);
      console.debug('[GrowthPage] refreshed calendar indicators for', monthStr, calendarData);
      setCalendarData(calendarData || {});
    } catch (e) {
      console.error('刷新数据失败', e);
    }
  };

  // Calculate record rate
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const recordRate = Math.round((stats.totalDays / daysInMonth) * 100);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">生长过程管理</h2>
            <p className="text-sm text-slate-500 mt-1">
                记录并管理茶园的每日生长情况和月度总结
            </p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* === LEFT SIDEBAR (Calendar & Stats) === */}
        <div className="lg:col-span-3 flex flex-col gap-6 lg:sticky lg:top-6 h-fit">

          {/* Calendar */}
          <Card className="shadow-sm border-slate-200 bg-white">
            <CardContent className="p-3 flex justify-center">
              {/*
                Convert calendarData map into modifier arrays:
                - farmingDays: dates with hasFarming === true
                - recordDays: dates with hasRecord === true && !hasFarming
              */}
              {(() => {
                const farmingDays: Date[] = [];
                const recordDays: Date[] = [];
                Object.entries(calendarData || {}).forEach(([k, v]) => {
                  try {
                    const d = new Date(k);
                    if (!isNaN(d.getTime())) {
                      // Prefer explicit farmingType if backend provided it; otherwise fall back to boolean.
                      const maybeType = (v as any).farmingType;
                      const typeStr = maybeType ? String(maybeType).trim().toLowerCase() : '';
                      const isFarming = typeStr !== '' ? (typeStr !== 'none') : !!v.hasFarming;

                      if (isFarming) farmingDays.push(d);
                      else if (v.hasRecord) recordDays.push(d);
                    }
                  } catch (e) {
                    // ignore
                  }
                });

                return (
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    month={month}
                    onMonthChange={setMonth}
                    locale={zhCN}
                    className="rounded-md w-fit mx-auto"
                    modifiers={{
                      farming: farmingDays,
                      record: recordDays,
                    }}
                    modifiersClassNames={{
                      farming: 'bg-blue-100 text-blue-700 font-bold hover:bg-blue-200 rounded-md',
                      record: 'bg-green-100 text-green-700 font-bold hover:bg-green-200 rounded-md',
                    }}
                  />
                );
              })()}
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="shadow-sm border-slate-200 bg-white">
            <CardHeader className="pb-3 pt-4 px-4 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                📊 本月统计
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 py-4 space-y-4">
               <div className="flex justify-between items-center p-2.5 bg-green-50 rounded-lg border border-green-100">
                  <span className="text-sm text-green-700 font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    记录天数
                  </span>
                  <span className="text-lg font-bold text-green-700">{stats.totalDays} 天</span>
               </div>
               <div className="flex justify-between items-center p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                  <span className="text-sm text-blue-700 font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    农事活动
                  </span>
                  <span className="text-lg font-bold text-blue-700">{stats.farmingDays} 天</span>
               </div>

               {/* Progress */}
               <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs text-slate-500 font-medium">
                    <span>月度记录率</span>
                    <span>{recordRate}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full transition-all duration-500"
                      style={{ width: `${recordRate}%` }}
                    />
                  </div>
               </div>
            </CardContent>
          </Card>

        </div>

        {/* === RIGHT CONTENT (Form Placeholder) === */}
        <div className="lg:col-span-9">
          {date ? (
            <GrowthDailyForm date={date} onSuccess={refreshStats} />
          ) : (
            <Card className="min-h-[600px] border-slate-200 shadow-sm flex flex-col items-center justify-center bg-slate-50 border-dashed">
               <div className="text-center space-y-3">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm border border-slate-100 text-slate-400">
                     📅
                  </div>
                  <div>
                     <p className="text-lg font-medium text-slate-900">
                     未选择日期
                     </p>
                     <p className="text-sm text-slate-500 mt-1">
                     请在左侧日历选择日期开始编写生长日记
                     </p>
                  </div>
               </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}