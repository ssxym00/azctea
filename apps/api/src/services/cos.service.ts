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

export async function uploadAvatar(fileBuffer: Buffer, fileName: string, folder: string = ''): Promise<string> {
  try {
    const timestamp = Date.now();
    const safeFolder = folder ? `${folder.replace(/[^a-zA-Z0-9_-]/g, '')}` : 'general';
    const key = `azctea/muban/avatars/${safeFolder}/${timestamp}_${fileName}`;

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
export async function deleteFile(fileUrl: string): Promise<boolean> {
  try {
    // 1. Parse Key safely
    // Example URL: https://azc-123456.cos.ap-guangzhou.myqcloud.com/azctea/folder/img.jpg
    const urlObj = new URL(fileUrl);
    // Key should be "azctea/folder/img.jpg" (No leading slash usually, depending on SDK)
    let key = urlObj.pathname;

    // Remove leading slash if present (Common COS SDK requirement)
    if (key.startsWith('/')) {
      key = key.substring(1);
    }

    // IMPORTANT: Decode URI components (in case of Chinese characters in filename)
    key = decodeURIComponent(key);

    console.log(`[COS] Deleting Object Key: "${key}"`); // Log the final key

    // 2. Call SDK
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

export default {
  uploadAvatar,
  uploadFile,
  deleteFile,
};


