import { Router, Request, Response } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma';
import { uploadGrowthImage, deleteFile } from '../services/cos.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Helper to handle async errors
const asyncHandler = (fn: (req: Request, res: Response, next: (error?: any) => void) => Promise<any>) =>
  (req: Request, res: Response, next: (error?: any) => void) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// 1. GET / - List records (Optional ?month=YYYY-MM)
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const { month } = req.query;
  let where = {};

  if (month && typeof month === 'string') {
    const startDate = new Date(`${month}-01`);
    if (!isNaN(startDate.getTime())) {
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);
      where = {
        date: {
          gte: startDate,
          lt: endDate,
        },
      };
    }
  }

  const records = await prisma.growthRecord.findMany({
    where,
    orderBy: { date: 'desc' },
  });

  res.json({ success: true, data: records });
}));

// 2. GET /date/:dateString - Get single record
router.get('/date/:dateString', asyncHandler(async (req: Request, res: Response) => {
  const { dateString } = req.params;
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return res.status(400).json({ success: false, error: 'Invalid date format' });
  }

  const record = await prisma.growthRecord.findUnique({
    where: { date },
  });

  res.json({ success: true, data: record });
}));

// 3. GET /stats/:month - Get monthly stats
router.get('/stats/:month', asyncHandler(async (req: Request, res: Response) => {
  const { month } = req.params;
  const startDate = new Date(`${month}-01`);

  if (isNaN(startDate.getTime())) {
    return res.status(400).json({ success: false, error: 'Invalid month format' });
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 1);

  const records = await prisma.growthRecord.findMany({
    where: {
      date: { gte: startDate, lt: endDate },
    },
    select: {
      farmingType: true,
    }
  });

  const totalDays = records.length;
  const farmingDays = records.filter((r: { farmingType: string | null }) =>
    r.farmingType && r.farmingType !== 'None' && r.farmingType !== ''
  ).length;

  res.json({ success: true, data: { totalDays, farmingDays } });
}));

// 3.1. GET /calendar/:month - Get monthly calendar data (for date indicators)
router.get('/calendar/:month', asyncHandler(async (req: Request, res: Response) => {
  const { month } = req.params;
  const startDate = new Date(`${month}-01`);

  if (isNaN(startDate.getTime())) {
    return res.status(400).json({ success: false, error: 'Invalid month format' });
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 1);

  const records = await prisma.growthRecord.findMany({
    where: {
      date: { gte: startDate, lt: endDate },
    },
    select: {
      date: true,
      farmingType: true,
      coverUrl: true,
      images: true,
    }
  });

  // Process records into date-based indicators
  const dateIndicators: Record<string, { hasRecord: boolean; hasFarming: boolean }> = {};

  records.forEach(record => {
    // Use local date components to avoid UTC timezone shifts (ensure YYYY-MM-DD in server local timezone)
    const d = new Date(record.date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`; // YYYY-MM-DD format (local)

    // Normalize farmingType and determine if it's a real farming activity.
    const rawType = record.farmingType ? String(record.farmingType).trim() : '';
    const hasFarming = rawType !== '' && rawType.toLowerCase() !== 'none';

    const hasRecord = !!(record.coverUrl && String(record.coverUrl).trim() !== '');

    dateIndicators[dateKey] = {
      hasRecord,
      hasFarming: !!hasFarming,
      // keep original farmingType to allow frontend stricter checks if needed
      farmingType: rawType || null,
    } as any;
  });

  res.json({ success: true, data: dateIndicators });
}));

// 4. POST / - Create or Update (Upsert)
router.post('/', upload.fields([{ name: 'coverImage', maxCount: 1 }, { name: 'detailsImages', maxCount: 10 }]), asyncHandler(async (req: Request, res: Response) => {
  const body = req.body;

  if (!body.date) {
    return res.status(400).json({ success: false, error: 'Date is required' });
  }

  const recordDate = new Date(body.date);
  if (isNaN(recordDate.getTime())) {
    return res.status(400).json({ success: false, error: 'Invalid date' });
  }

  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  let coverUrl = body.coverUrl || '';
  let images: string[] = body.images ? JSON.parse(body.images) : [];

  // Upload Cover Image
  if (files?.coverImage?.[0]) {
    const file = files.coverImage[0];
    coverUrl = await uploadGrowthImage(file.buffer, file.originalname, body.date);
  }

  // Upload Details Images
  if (files?.detailsImages) {
    for (const file of files.detailsImages) {
       const imageUrl = await uploadGrowthImage(file.buffer, file.originalname, body.date);
       images.push(imageUrl);
    }
  }

  const upsertData = {
    coverUrl,
    weatherId: body.weatherId || null,
    minTemp: body.minTemp ? parseInt(body.minTemp) : null,
    maxTemp: body.maxTemp ? parseInt(body.maxTemp) : null,
    plotName: body.plotName || null,
    recorderId: body.recorderId || null,
    farmingType: body.farmingType || null,
    summary: body.summary || '',
    images: images,
    sunshineHours: body.sunshine ? parseFloat(body.sunshine) : null,
    precipitation: body.precipitation ? parseFloat(body.precipitation) : null,
    avgTemp: body.avgTemp ? parseFloat(body.avgTemp) : null,
    humidity: body.humidity ? parseFloat(body.humidity) : null,
    content: body.content || null,
    phenology: body.phenology || null,
    farmingDetails: body.farmingDetails || null,
  };

  const record = await prisma.growthRecord.upsert({
    where: { date: recordDate },
    update: upsertData,
    create: {
      date: recordDate,
      ...upsertData
    }
  });

  res.json({ success: true, data: record });
}));

// 5. DELETE /date/:dateString
router.delete('/date/:dateString', asyncHandler(async (req: Request, res: Response) => {
  const { dateString } = req.params;
  const date = new Date(dateString);

  await prisma.growthRecord.delete({
    where: { date }
  });

  res.json({ success: true, message: 'Record deleted' });
}));

// 6. DELETE /:date - Delete by date (compatible with frontend client: DELETE /growth-records/:date)
router.delete('/:date', asyncHandler(async (req: Request, res: Response) => {
  const { date } = req.params;
  const recordDate = new Date(date);

  if (isNaN(recordDate.getTime())) {
    return res.status(400).json({ success: false, error: 'Invalid date format' });
  }

  // Attempt to find record first
  // Use a date-range lookup to avoid timezone/equality issues (match any record on that calendar day)
  const startDate = new Date(recordDate);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 1);

  const existing = await prisma.growthRecord.findFirst({
    where: {
      date: { gte: startDate, lt: endDate },
    },
  });

  if (!existing) {
    return res.status(404).json({ success: false, error: 'Record not found' });
  }

  try {
    // TODO: call image deletion service for existing.coverUrl and existing.images if available
    // Attempt to delete files from COS if present (best-effort)
    try {
      if (existing.coverUrl) {
        await deleteFile(existing.coverUrl);
      }
      if (Array.isArray(existing.images) && existing.images.length > 0) {
        for (const imgUrl of existing.images) {
          await deleteFile(imgUrl);
        }
      }
    } catch (fileErr) {
      console.warn('Failed to delete some files from COS, continuing with DB deletion', fileErr);
    }

    await prisma.growthRecord.delete({
      where: { id: existing.id },
    });
    res.json({ success: true, message: 'Record deleted' });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }
    console.error('Delete error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete record' });
  }
}));
export default router;