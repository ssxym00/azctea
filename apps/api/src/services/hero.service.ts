import { prisma } from '../lib/prisma';
import { HeroConfig, CreateHeroConfigInput, UpdateHeroConfigInput } from '@azctea/shared';
import cosService from './cos.service';

/**
 * 获取所有首屏配置
 */
export class HeroService {
  static async getAllHeroConfigs(): Promise<HeroConfig[]> {
    return prisma.heroConfig.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * 获取单个首屏配置
   */
  static async getHeroConfigById(id: string): Promise<HeroConfig | null> {
    return prisma.heroConfig.findUnique({
      where: { id }
    });
  }

  /**
   * 获取激活状态的首屏配置（用于公共页面）
   */
  static async getActiveHeroConfig(): Promise<HeroConfig | null> {
    return prisma.heroConfig.findFirst({
      where: { status: 'ACTIVE' }
    });
  }

  /**
   * 创建首屏配置
   */
  static async createHeroConfig(data: CreateHeroConfigInput): Promise<HeroConfig> {
    // 如果创建时设置为ACTIVE，需要先将其他配置设为INACTIVE
    if (data.status === 'ACTIVE') {
      await this.deactivateAllHeroConfigs();
    }

    return prisma.heroConfig.create({
      data: {
        name: data.name,
        brandName: data.brandName || 'AZCTEA',
        title: data.title,
        subtitle: data.subtitle,
        backgroundImageUrl: data.backgroundImageUrl,
        status: data.status || 'INACTIVE'
      }
    });
  }

  /**
   * 更新首屏配置
   */
  static async updateHeroConfig(id: string, data: UpdateHeroConfigInput): Promise<HeroConfig | null> {
    try {
      // 1. 获取当前记录
      const current = await prisma.heroConfig.findUnique({ where: { id } });
      if (!current) {
        return null;
      }

      // 2. 检查图片是否被更改（新上传或清除）
      const isImageChanged = data.backgroundImageUrl !== undefined &&
                             data.backgroundImageUrl !== current.backgroundImageUrl;

      // 如果有旧图片且图片被更改，删除旧文件
      if (current.backgroundImageUrl && isImageChanged) {
        try {
          await cosService.deleteFile(current.backgroundImageUrl);
          console.log(`[HeroService] 已清理旧COS文件: ${id}`);
        } catch (error) {
          console.warn(`[HeroService] 清理旧COS文件失败 ${id}:`, error);
          // 继续执行，不因为COS删除失败而阻止数据库更新
        }
      }

      // 3. 如果更新时设置为ACTIVE，需要先将其他配置设为INACTIVE
      if (data.status === 'ACTIVE') {
        await this.deactivateAllHeroConfigs();
      }

      // 4. 更新数据库
      return prisma.heroConfig.update({
        where: { id },
        data
      });
    } catch (error) {
      console.error('[HeroService] 更新首屏配置失败:', error);
      return null;
    }
  }

  /**
   * 删除首屏配置
   */
  static async deleteHeroConfig(id: string): Promise<boolean> {
    try {
      // 1. 查找记录以获取背景图片URL
      const record = await prisma.heroConfig.findUnique({ where: { id } });
      if (!record) {
        return false;
      }

      // 2. 如果存在背景图片，先从COS删除文件
      if (record.backgroundImageUrl) {
        try {
          await cosService.deleteFile(record.backgroundImageUrl);
          console.log(`[HeroService] 已清理COS文件: ${id}`);
        } catch (error) {
          console.warn(`[HeroService] COS文件删除失败 ${id}:`, error);
          // 继续执行，不因为COS删除失败而阻止数据库删除
        }
      }

      // 3. 从数据库删除记录
      await prisma.heroConfig.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      console.error('[HeroService] 删除首屏配置失败:', error);
      return false;
    }
  }

  /**
   * 将所有首屏配置设为INACTIVE
   */
  private static async deactivateAllHeroConfigs(): Promise<void> {
    await prisma.heroConfig.updateMany({
      where: { status: 'ACTIVE' },
      data: { status: 'INACTIVE' }
    });
  }

  /**
   * 切换首屏配置的激活状态
   */
  static async toggleHeroConfigStatus(id: string): Promise<HeroConfig | null> {
    const config = await this.getHeroConfigById(id);
    if (!config) return null;

    const newStatus = config.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    // 如果设置为ACTIVE，先将其他配置设为INACTIVE
    if (newStatus === 'ACTIVE') {
      await this.deactivateAllHeroConfigs();
    }

    return prisma.heroConfig.update({
      where: { id },
      data: { status: newStatus }
    });
  }
}
