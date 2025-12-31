import { prisma } from '../lib/prisma';
import { Plot, CreatePlotInput, UpdatePlotInput } from '@azctea/shared';
import { deleteFile } from './cos.service';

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
    const status = data.status || 'ACTIVE';

    // Enforce Single Active Status: If creating ACTIVE plot, deactivate all others
    if (status === 'ACTIVE') {
      await prisma.plot.updateMany({
        where: { status: 'ACTIVE' },
        data: { status: 'INACTIVE' }
      });
    }

    return prisma.plot.create({
      data: {
        name: data.name,
        properties: data.properties ?? [],
        images: data.images ?? [],
        status,
        title: data.title,
        subtitle: data.subtitle,
        description: data.description,
      },
    });
  }

  /**
   * 更新地块
   */
  static async update(id: string, data: UpdatePlotInput): Promise<Plot> {
    // Fetch existing plot to compare images
    const existingPlot = await prisma.plot.findUnique({
      where: { id },
    });

    if (!existingPlot) {
      throw new Error('地块不存在');
    }

    // Enforce Single Active Status: If setting to ACTIVE, deactivate all others
    if (data.status === 'ACTIVE') {
      await prisma.plot.updateMany({
        where: {
          status: 'ACTIVE',
          id: { not: id } // exclude current plot if updating
        },
        data: { status: 'INACTIVE' }
      });
    }

    // Compare images and delete removed ones from COS
    if (existingPlot.images && data.images) {
      const existingImages = existingPlot.images;
      const newImages = data.images;

      // Find images that were removed (present in existing but not in new)
      const removedImages = existingImages.filter((img: string) => !newImages.includes(img));

      // Add Logging (CRITICAL for debugging)
      console.log(`[PlotUpdate] Found ${removedImages.length} images to delete from COS.`);

      // Execute Deletion with Promise.all (Do NOT use forEach)
      if (removedImages.length > 0) {
        await Promise.all(
          removedImages.map(async (url: string) => {
            console.log(`[PlotUpdate] Attempting to delete: ${url}`);
            try {
              const success = await deleteFile(url);
              if (success) {
                console.log(`[PlotUpdate] Successfully deleted: ${url}`);
              } else {
                console.error(`[PlotUpdate] Failed to delete (returned false): ${url}`);
              }
            } catch (error) {
              console.error(`[PlotUpdate] Failed to delete ${url}:`, error);
            }
          })
        );
      }
    }

    return prisma.plot.update({
      where: { id },
      data: {
        name: data.name,
        properties: data.properties,
        images: data.images,
        status: data.status,
        // 新增：页面展示字段
        title: data.title,
        subtitle: data.subtitle,
        description: data.description,
      },
    });
  }

  /**
   * 删除地块
   */
  static async delete(id: string): Promise<Plot> {
    console.log(`[PlotDelete] Starting deletion of plot: ${id}`);

    // Fetch plot to get images for cleanup
    const plot = await prisma.plot.findUnique({
      where: { id },
    });

    if (!plot) {
      console.log(`[PlotDelete] Plot ${id} not found`);
      throw new Error('地块不存在');
    }

    console.log(`[PlotDelete] Found plot ${id} with ${plot.images?.length || 0} images`);

    // Delete all associated images from COS
    if (plot.images && plot.images.length > 0) {
      console.log(`[PlotDelete] Starting COS cleanup for ${plot.images.length} images`);

      const deleteResults = await Promise.all(
        plot.images.map(async (url: string, index: number) => {
          console.log(`[PlotDelete] [${index}] Attempting to delete: ${url}`);
          try {
            const success = await deleteFile(url);
            if (success) {
              console.log(`[PlotDelete] [${index}] Successfully deleted: ${url}`);
              return { url, success: true };
            } else {
              console.error(`[PlotDelete] [${index}] Failed to delete (returned false): ${url}`);
              return { url, success: false };
            }
          } catch (error) {
            console.error(`[PlotDelete] [${index}] Exception deleting ${url}:`, error);
            return { url, success: false, error: error instanceof Error ? error.message : 'Unknown error' };
          }
        })
      );

      const successfulDeletes = deleteResults.filter(r => r.success).length;
      const failedDeletes = deleteResults.filter(r => !r.success).length;

      console.log(`[PlotDelete] COS cleanup complete: ${successfulDeletes} successful, ${failedDeletes} failed`);
    } else {
      console.log(`[PlotDelete] No images to clean up for plot ${id}`);
    }

    // Finally, delete the plot from database
    console.log(`[PlotDelete] Deleting plot ${id} from database`);
    const result = await prisma.plot.delete({
      where: { id },
    });

    console.log(`[PlotDelete] Successfully deleted plot ${id}`);
    return result;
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
