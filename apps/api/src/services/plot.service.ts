import { prisma } from '../lib/prisma';
import { Plot, CreatePlotInput, UpdatePlotInput } from '@azctea/shared';

/**
 * 地块服务层
 * 负责地块数据的数据库操作
 */
export class PlotService {
  /**
   * 获取所有地块
   */
  static async findAll(): Promise<Plot[]> {
    return prisma.plot.findMany({
      orderBy: { name: 'asc' },
    });
  }

  /**
   * 根据ID获取地块
   */
  static async findById(id: string): Promise<Plot | null> {
    return prisma.plot.findUnique({
      where: { id },
    });
  }

  /**
   * 创建新地块
   */
  static async create(data: CreatePlotInput): Promise<Plot> {
    return prisma.plot.create({
      data: {
        name: data.name,
        location: data.location,
        elevation: data.elevation,
        variety: data.variety,
        soilType: data.soilType,
        imageUrl: data.imageUrl,
        status: data.status || 'ACTIVE',
      },
    });
  }

  /**
   * 更新地块
   */
  static async update(id: string, data: UpdatePlotInput): Promise<Plot> {
    return prisma.plot.update({
      where: { id },
      data,
    });
  }

  /**
   * 删除地块
   */
  static async delete(id: string): Promise<Plot> {
    return prisma.plot.delete({
      where: { id },
    });
  }

  /**
   * 获取地块的采摘记录数量
   */
  static async getHarvestCount(plotId: string): Promise<number> {
    return prisma.harvestRecord.count({
      where: { plotId },
    });
  }

  /**
   * 获取地块详情（包含统计信息）
   */
  static async findByIdWithStats(id: string) {
    const plot = await prisma.plot.findUnique({
      where: { id },
      include: {
        harvestRecords: {
          select: {
            id: true,
            weight: true,
            date: true,
          },
          orderBy: { date: 'desc' },
          take: 5, // 最近5条记录
        },
        growthJournals: {
          select: {
            id: true,
            date: true,
            type: true,
          },
          orderBy: { date: 'desc' },
          take: 3, // 最近3条日记
        },
      },
    });

    if (!plot) return null;

    // 计算统计信息
    const totalHarvestWeight = plot.harvestRecords.reduce(
      (sum: number, record: { id: string; weight: number; date: Date }) => sum + record.weight,
      0
    );

    return {
      ...plot,
      stats: {
        harvestCount: plot.harvestRecords.length,
        totalHarvestWeight,
        recentJournals: plot.growthJournals.length,
      },
    };
  }
}
