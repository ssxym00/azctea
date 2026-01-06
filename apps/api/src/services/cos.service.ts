import COS from 'cos-nodejs-sdk-v5';

const secretId = process.env.TENCENT_SECRET_ID || process.env.TENCENT_SECRETID;
const secretKey = process.env.TENCENT_SECRET_KEY || process.env.TENCENT_SECRETKEY;
const bucket = process.env.TENCENT_BUCKET;
const region = process.env.TENCENT_REGION;

if (!secretId || !secretKey || !bucket || !region) {
  console.warn('COS 配置缺失：请设置 TENCENT_SECRET_ID/TENCENT_SECRET_KEY/TENCENT_BUCKET/TENCENT_REGION');
}

const cos = new COS({
  SecretId: secretId,
  SecretKey: secretKey,
});

export async function uploadAvatar(fileBuffer: Buffer, fileName: string, role: string = ''): Promise<string> {
  try {
    const timestamp = Date.now();

    // 根据角色确定头像上传路径
    const rolePathMap: Record<string, string> = {
      'RECORDER': '记录人头像',
      'TEA_MASTER': '制茶师头像',
      'HARVEST_LEAD': '采摘队长头像',
    };

    const folderName = rolePathMap[role] || 'general';
    const key = `azctea/模板管理/人员模板管理/${folderName}/${timestamp}_${fileName}`;

    return await new Promise((resolve, reject) => {
      cos.putObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
          Body: fileBuffer,
          ContentLength: fileBuffer.length,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('COS 上传失败', err);
            return reject(err);
          }

          // 构建 https URL
          const url = `https://${bucket}.cos.${region}.myqcloud.com/${key}`;
          resolve(url);
        }
      );
    });
  } catch (error) {
    console.error('uploadAvatar error', error);
    throw error;
  }
}

/**
 * Generic file upload function that uses the folder path exactly as provided
 * without hardcoding any path structure
 */
export async function uploadFile(fileBuffer: Buffer, folderPath: string, fileName: string): Promise<string> {
  try {
    const timestamp = Date.now();
    // Use folderPath exactly as provided - no modifications
    const key = `${folderPath}/${timestamp}_${fileName}`;

    return await new Promise((resolve, reject) => {
      cos.putObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
          Body: fileBuffer,
          ContentLength: fileBuffer.length,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('COS 上传失败', err);
            return reject(err);
          }

          // 构建 https URL
          const url = `https://${bucket}.cos.${region}.myqcloud.com/${key}`;
          resolve(url);
        }
      );
    });
  } catch (error) {
    console.error('uploadFile error', error);
    throw error;
  }
}

/**
 * Delete a file from COS given its full URL
 */
export async function deleteFile(keyOrUrl: string): Promise<boolean> {
  if (!keyOrUrl) return false;

  let key = keyOrUrl;

  // 1. Try to parse as URL. If it fails, assume it's already a Key.
  try {
    const urlObj = new URL(keyOrUrl);
    // If successful, extract the pathname as the key
    key = urlObj.pathname.startsWith('/') ? urlObj.pathname.slice(1) : urlObj.pathname;
  } catch (e) {
    // Input is likely just a Key (e.g. "azctea/image.png"), keep as is.
  }

  // 2. Decode the key to handle Chinese characters (CRITICAL)
  // Turns "azctea/%E8%90%BD..." into "azctea/落地页..."
  key = decodeURIComponent(key);

  console.log(`[COS] Deleting Object Key: "${key}"`);

  try {
    // 3. Call COS SDK
    return await new Promise((resolve) => {
      cos.deleteObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('[COS] Delete Error:', err);
            return resolve(false);
          }
          console.log('[COS] 文件删除成功:', key);
          resolve(true);
        }
      );
    });
  } catch (error) {
    console.error('[COS] Delete Error - Exception:', error);
    return false;
  }
}

/**
 * 上传天气模板图标
 */
export async function uploadWeatherIcon(fileBuffer: Buffer, fileName: string): Promise<string> {
  try {
    const timestamp = Date.now();
    const key = `azctea/模板管理/天气模板图标/${timestamp}_${fileName}`;

    return await new Promise((resolve, reject) => {
      cos.putObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
          Body: fileBuffer,
          ContentLength: fileBuffer.length,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('COS 上传失败', err);
            return reject(err);
          }

          // 构建 https URL
          const url = `https://${bucket}.cos.${region}.myqcloud.com/${key}`;
          resolve(url);
        }
      );
    });
  } catch (error) {
    console.error('uploadWeatherIcon error', error);
    throw error;
  }
}

/**
 * 上传等级模板图标
 */
export async function uploadGradeIcon(fileBuffer: Buffer, fileName: string): Promise<string> {
  try {
    const timestamp = Date.now();
    const key = `azctea/模板管理/等级管理图标/${timestamp}_${fileName}`;

    return await new Promise((resolve, reject) => {
      cos.putObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
          Body: fileBuffer,
          ContentLength: fileBuffer.length,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('COS 上传失败', err);
            return reject(err);
          }

          // 构建 https URL
          const url = `https://${bucket}.cos.${region}.myqcloud.com/${key}`;
          resolve(url);
        }
      );
    });
  } catch (error) {
    console.error('uploadGradeIcon error', error);
    throw error;
  }
}

/**
 * 上传生长记录图片，支持动态日期路径
 */
export async function uploadGrowthImage(fileBuffer: Buffer, fileName: string, recordDate: string): Promise<string> {
  try {
    const timestamp = Date.now();

    // 解析日期，构造中文路径格式
    const date = new Date(recordDate);
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // getMonth() returns 0-11
    const day = date.getDate();

    const key = `azctea/生长过程管理/${year}年/${month}月/${day}日/${timestamp}_${fileName}`;

    return await new Promise((resolve, reject) => {
      cos.putObject(
        {
          Bucket: bucket!,
          Region: region!,
          Key: key,
          Body: fileBuffer,
          ContentLength: fileBuffer.length,
        },
        (err: any, data: any) => {
          if (err) {
            console.error('COS 上传失败', err);
            return reject(err);
          }

          // 构建 https URL
          const url = `https://${bucket}.cos.${region}.myqcloud.com/${key}`;
          resolve(url);
        }
      );
    });
  } catch (error) {
    console.error('uploadGrowthImage error', error);
    throw error;
  }
}

export default {
  uploadAvatar,
  uploadFile,
  deleteFile,
  uploadWeatherIcon,
  uploadGradeIcon,
  uploadGrowthImage,
};


