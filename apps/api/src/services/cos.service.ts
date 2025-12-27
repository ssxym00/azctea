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

export default {
  uploadAvatar,
};


