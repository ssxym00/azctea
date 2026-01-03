import { Router } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma'; // Adjust path if needed
import { uploadFile } from '../services/cos.service'; // Adjust path if needed

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

// GET /api/footer
router.get('/', async (req, res) => {
  try {
    // Find the first record, or return null (Frontend will handle default)
    const config = await prisma.footerConfig.findFirst();
    res.json({ success: true, data: config || {} });
  } catch (error) {
    console.error('Footer GET Error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch footer config' });
  }
});

// POST /api/footer (Upsert)
router.post('/', async (req, res) => {
  try {
    console.log('Footer POST request body:', req.body);
    const {
      siteName, logoUrl, socialLinks, // New
      copyright, icp, police, phone, email, address, qrCodeUrl // Existing
    } = req.body;
    console.log('Extracted fields:', { siteName, logoUrl, copyright, icp, police, phone, email, address, qrCodeUrl });

    // Check if a config exists
    const existing = await prisma.footerConfig.findFirst();

    // Build data payload, filtering out undefined values to avoid Prisma issues
    const dataPayload: any = {};

    if (siteName !== undefined) dataPayload.siteName = siteName;
    if (logoUrl !== undefined) dataPayload.logoUrl = logoUrl;
    if (socialLinks !== undefined) {
      dataPayload.socialLinks = typeof socialLinks === 'object' ? JSON.stringify(socialLinks) : socialLinks;
    }
    if (copyright !== undefined) dataPayload.copyright = copyright;
    if (icp !== undefined) dataPayload.icp = icp;
    if (police !== undefined) dataPayload.police = police;
    if (phone !== undefined) dataPayload.phone = phone;
    if (email !== undefined) dataPayload.email = email;
    if (address !== undefined) dataPayload.address = address;
    if (qrCodeUrl !== undefined) dataPayload.qrCodeUrl = qrCodeUrl;

    let result;
    try {
      if (existing) {
        console.log('Updating existing footer config:', existing.id, 'with data:', dataPayload);
        result = await prisma.footerConfig.update({
          where: { id: existing.id },
          data: dataPayload,
        });
        console.log('Update successful:', result);
      } else {
        console.log('Creating new footer config with data:', dataPayload);
        result = await prisma.footerConfig.create({
          data: dataPayload,
        });
        console.log('Create successful:', result);
      }
    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      throw dbError; // Re-throw to be caught by outer catch
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Footer POST Error:', error);
    res.status(500).json({ success: false, error: 'Failed to save footer config' });
  }
});

// POST /api/footer/upload - Upload footer logo
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }

    // Check for type parameter to determine upload path
    const type = req.query.type as string;
    let uploadPath = 'azctea/落地页管理/页脚管理/logo图标';

    if (type === 'footer-logo') {
      uploadPath = 'azctea/落地页管理/页脚管理/logo图标';
    } else if (type === 'footer-social') {
      uploadPath = 'azctea/落地页管理/页脚管理/社媒图标';
    }

    const url = await uploadFile(req.file.buffer, uploadPath, req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload footer file failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});

export default router;
