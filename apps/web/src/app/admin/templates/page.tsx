import React from 'react';
import Link from 'next/link';
import { Users, Trophy, CloudSun, Coffee, Palette, FilePenLine } from 'lucide-react';

type TemplateItem = {
  id: string;
  title: string;
  description: string;
  Icon: React.ComponentType<any>;
  theme: {
    text: string;
    bg: string;
    hoverBorder: string;
  };
  link: string;
};

const TEMPLATES: TemplateItem[] = [
  {
    id: 'personnel',
    title: '人员管理模板',
    description:
      '统一管理记录人、采摘队长、制茶师等人员信息，其他页面可直接下拉选择',
    Icon: Users,
    theme: { text: 'text-purple-600', bg: 'bg-purple-50', hoverBorder: 'hover:border-purple-200' },
    link: '/admin/templates/personnel',
  },
  {
    id: 'grades',
    title: '等级管理模板',
    description:
      '统一管理产品等级（等级名称、徽章图片），批次管理中可直接下拉选择',
    Icon: Trophy,
    theme: { text: 'text-amber-600', bg: 'bg-amber-50', hoverBorder: 'hover:border-amber-200' },
    link: '/admin/templates/grade',
  },
  {
    id: 'weather',
    title: '天气模板',
    description:
      '管理天气选项及对应的SVG图标，用于每日日志卡片的天气选择',
    Icon: CloudSun,
    theme: { text: 'text-blue-600', bg: 'bg-blue-50', hoverBorder: 'hover:border-blue-200' },
    link: '/admin/templates/weather',
  },
  {
    id: 'tasting',
    title: '鉴赏模板',
    description:
      '为不同茶叶品类设置成品鉴赏的默认文案，包括品鉴笔记、冲泡建议和储存方法',
    Icon: Coffee,
    theme: { text: 'text-rose-600', bg: 'bg-rose-50', hoverBorder: 'hover:border-rose-200' },
    link: '/admin/templates/tasting',
  },
  {
    id: 'steps',
    title: '制作步骤模板',
    description:
      '为五个制作步骤（摊晾、杀青、揉捻、干燥、分拣）设置默认文案，新增批次时自动填充',
    Icon: Palette,
    theme: { text: 'text-indigo-600', bg: 'bg-indigo-50', hoverBorder: 'hover:border-indigo-200' },
    link: '/admin/templates/production-steps',
  },
  {
    id: 'titles',
    title: '批次详情标题模板',
    description:
      '为不同茶叶品类设置诗意的批次详情标题，创建批次时根据品类自动填充',
    Icon: FilePenLine,
    theme: { text: 'text-slate-600', bg: 'bg-slate-50', hoverBorder: 'hover:border-slate-200' },
    link: '/admin/templates/titles',
  },
];

export default function TemplatesPage() {
  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">模板管理中心</h1>
        <p className="text-sm text-slate-500 mt-2">
          预设系统通用的基础数据和默认文案，简化日常操作
        </p>
      </header>

      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.Icon;
            return (
              <Link key={tpl.id} href={tpl.link} className="block">
                <div
                  className={`flex flex-col items-center text-center p-8 h-full bg-white rounded-xl border border-gray-200 transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${tpl.theme.hoverBorder}`}
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${tpl.theme.bg}`}>
                    <Icon className={`${tpl.theme.text} w-12 h-12`} />
                  </div>

                  <h3 className="mt-6 font-bold text-lg text-slate-900">{tpl.title}</h3>

                  <p className="mt-2 text-sm text-slate-500 leading-relaxed h-16 overflow-hidden">
                    {tpl.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}


