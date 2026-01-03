"use client";

import { SiteAsset, HeroConfig } from '@azctea/shared';
import { Leaf, ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Noto_Serif_SC } from 'next/font/google';

// 优雅宋体 - Noto Serif SC (文化韵味)
const serif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  preload: true,
});

interface HeroSectionProps {
  heroConfig: HeroConfig | null;
  heroAsset: SiteAsset | null;
}

export function HeroSection({ heroConfig, heroAsset }: HeroSectionProps) {
  // 优先使用heroConfig中的背景图片，如果没有则使用heroAsset
  const backgroundImage = heroConfig?.backgroundImageUrl || heroAsset?.imageUrl || null;

  // 使用动态内容，如果没有配置则使用默认值
  const brandName = heroConfig?.brandName || '安子冲茶园 · 溯源平台';
  const title = heroConfig?.title || '看得见 才安心';
  const subtitle = heroConfig?.subtitle || '我们呈现每一步，只为您每一口都放心。';

  // 动态副标题渲染函数，自动高亮"放心"关键词
  const renderSubtitle = () => {
    const subtitleText = subtitle;
    const keyword = "放心";

    if (subtitleText.includes(keyword)) {
      const parts = subtitleText.split(keyword);
      return (
        <>
          {parts[0]}
          <span className="font-semibold mx-1">
            {keyword}
          </span>
          {parts[1]}
        </>
      );
    }
    return subtitleText;
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* 背景图片 */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          {/* 背景遮罩 */}
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
      )}

      {/* 默认渐变背景（当没有背景图片时） */}
      {!backgroundImage && (
        <div className="absolute inset-0 bg-gradient-to-br from-green-900 via-green-800 to-green-900"></div>
      )}

      {/* 内容容器 */}
      <div className={`${serif.className} relative z-10 flex h-full flex-col items-center justify-center px-4 text-center text-white`}>

        {/* 1. 品牌名称: Eyebrow - 现代无衬线，小写字母间距 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6 flex items-center gap-4"
        >
          <div className="h-[1px] w-8 bg-white/60"></div>
          <span className="text-sm font-medium tracking-[0.15em] uppercase opacity-90 md:text-base">
            {brandName || "安子冲茶园 · 溯源平台"}
          </span>
          <div className="h-[1px] w-8 bg-white/60"></div>
        </motion.div>

        {/* 2. 主标题: 核心价值 - 字重和颜色对比效果 */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
          className="mb-8 text-6xl md:text-8xl leading-tight tracking-wide text-[#F7F8FA]"
        >
          {/* 如果是默认标题，实现字重和颜色对比效果 */}
          {title === "看得见 才安心" ? (
            <>
              {/* 1. Light Weight: Transparency (看得见) */}
              <span className="font-light">
                看得见
              </span>

              <span className="mx-3 font-bold"></span>

              {/* 2. Bold Weight + Teal Gradient: Trust (才安心) */}
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-br from-teal-200 via-teal-100 to-white">
                才安心
              </span>
            </>
          ) : (
            /* 如果标题包含空格，优雅渲染，否则按原样 */
            <span className="block">
              {title.includes(' ') ? title.split(' ').map((word, index) => (
                <span key={index} className={index > 0 ? 'block mt-2' : ''}>{word}</span>
              )) : title}
            </span>
          )}
        </motion.h1>

        {/* 3. 副标题: 叙述性文字 - 优雅静态设计 */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-12 max-w-2xl text-lg md:text-xl font-normal leading-relaxed text-[#F7F8FA]/80 tracking-wide"
        >
          {(() => {
            const text = subtitle;
            if (text.includes("放心")) {
              const parts = text.split("放心");
              return (
                <>
                  {parts[0]}
                  {/* Green Highlight for "放心" */}
                  <span className="font-bold text-[#22C55E]">放心</span>
                  {parts[1]}
                </>
              );
            }
            return text;
          })()}
        </motion.p>

        {/* 4. 行动按钮: 玻璃拟态风格 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-row items-center justify-center gap-4 w-full"
        >
          <Link
            href="/growth"
            className="group flex items-center justify-center px-6 py-3 rounded-full bg-white text-green-900 font-bold hover:bg-green-50 transition shadow-lg hover:shadow-xl active:scale-95"
          >
            <span>查看生长实况</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/adopt"
            className="flex items-center justify-center px-6 py-3 rounded-full border border-white/40 bg-white/10 backdrop-blur-sm text-white font-medium hover:bg-white/20 transition hover:border-white/60 active:scale-95"
          >
            认养一块茶地
          </Link>
        </motion.div>

        {/* 滚动指示器: 按钮下方，布局流中 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-16 cursor-pointer text-white/80 hover:text-white"
          onClick={() => {
            // 平滑滚动到下一屏
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
          }}
        >
          {/* 移动端: 更大的弹跳箭头 */}
          <div className="block md:hidden animate-bounce">
            <ChevronDown className="h-10 w-10" />
          </div>

          {/* 桌面端: 更大的鼠标动画 */}
          <div className="hidden md:block">
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-white/60">Scroll</span>
              <div className="flex justify-center h-14 w-9 rounded-full border-[3px] border-white/30 pt-2 backdrop-blur-sm">
                <motion.div
                  animate={{ y: [0, 24, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="h-3 w-2 rounded-full bg-white"
                />
              </div>
            </div>
          </div>
        </motion.div>

      </div>

      {/* 装饰元素 */}
      <div className="absolute top-20 left-10 h-32 w-32 rounded-full bg-white/10 blur-xl"></div>
      <div className="absolute bottom-20 right-10 h-48 w-48 rounded-full bg-white/5 blur-2xl"></div>
    </section>
  );
}
