import { SymptomRecord } from '../models/SymptomRecord.js';
import { Recommendation } from '../models/Recommendation.js';
import { EducationalResource } from '../models/EducationalResource.js';
import { CycleRecord } from '../models/CycleRecord.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { addDays, todayUTC } from '../utils/dates.js';
import { listCyclesWithMetrics } from '../services/cycleService.js';
import { cycleInsights, serializeSymptom, symptomInsights } from '../services/insightsService.js';
import { matchAll } from '../services/recommendationEngine.js';
import { UserRecommendation } from '../models/UserRecommendation.js';

export const cycleInsightsHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await cycleInsights(req.user._id, req.valid.query.months) });
});

export const symptomInsightsHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await symptomInsights(req.user._id, req.valid.query) });
});

export const dashboardSummary = asyncHandler(async (req, res) => {
  const uid = req.user._id;
  const since30 = addDays(todayUTC(), -30);

  const [{ rowsAsc, stats }, recentSymptoms, symptomCounts, recentCycleDocs, recentSymptomDocs, dismissed, symptomTotal] =
    await Promise.all([
      listCyclesWithMetrics(uid),
      SymptomRecord.find({ user: uid }).sort({ recordedAt: -1 }).limit(5),
      SymptomRecord.aggregate([
        { $match: { user: uid, recordedAt: { $gte: since30 } } },
        { $group: { _id: '$category', count: { $sum: 1 }, avg: { $avg: '$severity' } } },
        { $sort: { count: -1 } },
      ]),
      CycleRecord.find({ user: uid }).sort({ createdAt: -1 }).limit(4),
      SymptomRecord.find({ user: uid }).sort({ createdAt: -1 }).limit(4),
      UserRecommendation.find({ user: uid, status: 'dismissed' }).select('recommendation'),
      SymptomRecord.countDocuments({ user: uid }),
    ]);

  const dismissedIds = new Set(dismissed.map((d) => String(d.recommendation)));
  const recs = matchAll(await Recommendation.find({ active: true }), req.user.wellness)
    .filter((r) => !dismissedIds.has(r.id))
    .slice(0, 3);

  const interests = req.user.wellness?.interests?.length ? { category: { $in: req.user.wellness.interests } } : {};
  const resources = await EducationalResource.find(interests).sort({ reviewDate: -1 }).limit(3);

  const recentActivity = [
    ...recentCycleDocs.map((c) => ({ type: 'cycle', label: 'Logged a period', at: c.createdAt })),
    ...recentSymptomDocs.map((s) => ({ type: 'symptom', label: `Logged ${s.category === 'other' ? s.customName || 'a symptom' : s.category.replace(/-/g, ' ')}`, at: s.createdAt })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 6);

  res.json({
    success: true,
    data: {
      hasCycleData: rowsAsc.length > 0,
      hasSymptomData: symptomTotal > 0,
      cycleStats: stats,
      cycleChart: rowsAsc
        .filter((c) => c.cycleLengthDays !== null)
        .slice(-12)
        .map((c) => ({ startDate: c.startDate, cycleLengthDays: c.cycleLengthDays })),
      recentSymptoms: recentSymptoms.map(serializeSymptom),
      symptomSummary: symptomCounts.map((s) => ({
        category: s._id,
        count: s.count,
        averageSeverity: Math.round(s.avg * 10) / 10,
      })),
      recentActivity,
      suggestions: recs,
      resources: resources.map((r) => ({
        id: String(r._id),
        title: r.title,
        summary: r.summary,
        category: r.category,
        sourceName: r.sourceName,
      })),
    },
  });
});
