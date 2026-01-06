'use client';

import { useRouter } from 'next/navigation';
import { LayoutTemplate, Sprout, ClipboardList, CloudSun, FileBox, Settings } from 'lucide-react';

// 导航卡片数据
const navigationCards = [
  {
    id: 'landing',
    title: '落地页管理',
    description: '管理首页轮播、地块信息与欢迎词',
    icon: LayoutTemplate,
    textColor: 'text-green-600',
    bgColor: 'bg-green-50',
    hoverColor: 'hover:shadow-green-100',
    link: '/admin/landing',
  },
  {
    id: 'growth',
    title: '生长过程管理',
    description: '记录农事活动、生长状态与环境监测',
    icon: Sprout,
    textColor: 'text-amber-600',
    bgColor: 'bg-amber-50',
    hoverColor: 'hover:shadow-amber-100',
    link: '/admin/growth',
  },
  {
    id: 'traceability',
    title: '批次追溯管理',
    description: '统一管理茶叶采摘记录与加工制作批次',
    icon: ClipboardList,
    textColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
    hoverColor: 'hover:shadow-blue-100',
    link: '/admin/traceability',
  },
  {
    id: 'adoption',
    title: '云养茶园管理',
    description: '管理认养方案与客户订单',
    icon: CloudSun,
    textColor: 'text-orange-600',
    bgColor: 'bg-orange-50',
    hoverColor: 'hover:shadow-orange-100',
    link: '/admin/adoption',
  },
  {
    id: 'templates',
    title: '模板管理',
    description: '管理系统通用的内容模板',
    icon: FileBox,
    textColor: 'text-purple-600',
    bgColor: 'bg-purple-50',
    hoverColor: 'hover:shadow-purple-100',
    link: '/admin/templates',
  },
  {
    id: 'settings',
    title: '账号设置',
    description: '修改密码与管理员信息',
    icon: Settings,
    textColor: 'text-slate-600',
    bgColor: 'bg-slate-50',
    hoverColor: 'hover:shadow-slate-100',
    link: '/admin/settings',
  },
];

export default function AdminDashboard() {
  const router = useRouter();

  const handleCardClick = (link: string) => {
    router.push(link);
  };

  return (
    <div className="space-y-8">
      {/* 欢迎区域 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          欢迎回来，管理员
        </h1>
        <p className="text-gray-600">
          选择以下功能模块开始管理工作
        </p>
      </div>

      {/* 导航卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {navigationCards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.link)}
            className={`
              ${card.bgColor} ${card.hoverColor}
              border border-gray-200 rounded-lg p-6 cursor-pointer
              transition-all duration-200 hover:shadow-lg hover:scale-105
              group relative overflow-hidden
            `}
          >
            {/* 背景装饰 */}
            <div className={`absolute top-0 right-0 w-24 h-24 ${card.bgColor} opacity-50 rounded-bl-full transform translate-x-6 -translate-y-6`}></div>

            {/* 卡片内容 */}
            <div className="relative z-10">
              {/* 图标 */}
              <div className={`flex items-center justify-center w-12 h-12 bg-white rounded-lg shadow-sm mb-4 group-hover:scale-110 transition-transform duration-200 ${card.textColor}`}>
                <card.icon className="w-6 h-6" />
              </div>

              {/* 标题 */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-gray-800">
                {card.title}
              </h3>

              {/* 描述 */}
              <p className="text-sm text-gray-600 leading-relaxed">
                {card.description}
              </p>

              {/* 箭头指示器 */}
              <div className="mt-4 flex items-center text-sm text-gray-500 group-hover:text-gray-700">
                <span>进入管理</span>
                <svg
                  className="ml-2 w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 底部信息 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center text-gray-500">
          <p className="text-sm">
            AZCTEA 管理系统 v1.0 • 基于 Next.js + Prisma + PostgreSQL
          </p>
        </div>
      </div>
    </div>
  );
}
