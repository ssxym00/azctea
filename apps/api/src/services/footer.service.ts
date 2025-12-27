import { prisma } from '../lib/prisma';
import { FooterConfig, UpdateFooterConfigInput } from '@azctea/shared';

export class FooterService {
  /**
   * 获取页脚配置 (单例模式)
   * 同时清理重复记录
   */
  static async getFooterConfig(): Promise<FooterConfig | null> {
    try {
      // 使用 ensureFooterConfig 来保证单例和清理重复
      return await FooterService.ensureFooterConfig();
    } catch (error) {
      console.error('[FooterService] 获取页脚配置失败:', error);
      return null;
    }
  }

  /**
   * 更新页脚配置 (严格的单例模式：去重 + 更新)
   * 首先清理重复记录，确保只保留最新的一个，然后更新
   */
  static async updateFooterConfig(data: UpdateFooterConfigInput): Promise<FooterConfig | null> {
    try {
      // 1. 获取所有记录，按更新时间倒序排列
      const allConfigs = await prisma.footerConfig.findMany({
        orderBy: { updatedAt: 'desc' } // 最新的排在前面
      });

      let activeId = '';

      if (allConfigs.length === 0) {
        // 情况1: 没有记录，创建新的
        console.log('[FooterService] 没有找到页脚配置记录，创建新的...');
        const newConfig = await prisma.footerConfig.create({
          data: {
            copyright: data.copyright,
            icpNumber: data.icpNumber,
            policeIcp: data.policeIcp,
            phone: data.phone,
            email: data.email,
            address: data.address,
            qrCodeUrl: data.qrCodeUrl,
          },
        });
        console.log('[FooterService] 页脚配置创建成功，ID:', newConfig.id);
        return newConfig;

      } else if (allConfigs.length > 1) {
        // 情况2: 发现重复记录，进行清理
        console.warn(`[FooterService] 发现 ${allConfigs.length} 个页脚配置记录，进行去重清理...`);

        const [winner, ...losers] = allConfigs; // 最新的保留，其他删除
        activeId = winner.id;

        // 删除重复记录
        const loserIds = losers.map((r: FooterConfig) => r.id);
        await prisma.footerConfig.deleteMany({
          where: { id: { in: loserIds } }
        });

        console.log(`[FooterService] 已清理 ${losers.length} 个重复记录，保留最新记录 ID: ${activeId}`);

      } else {
        // 情况3: 正常情况，只有一个记录
        activeId = allConfigs[0].id;
        console.log('[FooterService] 找到单个页脚配置记录，ID:', activeId);
      }

      // 2. 更新保留的记录
      const footerConfig = await prisma.footerConfig.update({
        where: { id: activeId },
        data: {
          copyright: data.copyright,
          icpNumber: data.icpNumber,
          policeIcp: data.policeIcp,
          phone: data.phone,
          email: data.email,
          address: data.address,
          qrCodeUrl: data.qrCodeUrl,
        },
      });

      console.log('[FooterService] 页脚配置更新成功，ID:', activeId);
      return footerConfig;

    } catch (error) {
      console.error('[FooterService] 更新页脚配置失败:', error);
      return null;
    }
  }

  /**
   * 确保页脚配置存在 (用于 GET 请求)
   * 同时清理重复记录，确保单例模式
   */
  static async ensureFooterConfig(): Promise<FooterConfig> {
    try {
      // 1. 获取所有记录
      const allConfigs = await prisma.footerConfig.findMany({
        orderBy: { updatedAt: 'desc' }
      });

      if (allConfigs.length === 0) {
        // 没有记录，创建默认的
        const config = await prisma.footerConfig.create({
          data: {},
        });
        console.log('[FooterService] 创建默认页脚配置，ID:', config.id);
        return config;

      } else if (allConfigs.length > 1) {
        // 发现重复，进行清理
        console.warn(`[FooterService] GET 请求发现 ${allConfigs.length} 个页脚配置记录，进行清理...`);

        const [winner, ...losers] = allConfigs;

        // 删除重复记录
        const loserIds = losers.map((r: FooterConfig) => r.id);
        await prisma.footerConfig.deleteMany({
          where: { id: { in: loserIds } }
        });

        console.log(`[FooterService] GET 请求已清理 ${losers.length} 个重复记录`);
        return winner;

      } else {
        // 正常情况，只有一个记录
        return allConfigs[0];
      }

    } catch (error) {
      console.error('[FooterService] 确保页脚配置存在失败:', error);
      throw error;
    }
  }
}
