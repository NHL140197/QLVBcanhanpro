import {
  Document,
  Schedule,
  ReportHistory,
  DocumentType,
  WorkField,
  DocumentAmendment,
  ResultAudit,
  DocumentChangeLog,
  EnrichedReport,
  EnrichedDocument,
  AppDataState,
} from '../types';
import { generateDueDates, getReportDisplay } from '../utils/dateUtils';
import { showToast } from '../components/AppFeedback';
import { accountStorageKey } from './accountScopedStorage';

const STORAGE_KEY = 'k02_document_manager_data_v1';
let lastQuotaToastAt = 0;

export const DEFAULT_DOCUMENT_TYPES: DocumentType[] = [
  { id: 1, name: 'Luật', active: 1 },
  { id: 2, name: 'Pháp lệnh', active: 1 },
  { id: 3, name: 'Nghị quyết', active: 1 },
  { id: 4, name: 'Nghị định', active: 1 },
  { id: 5, name: 'Quyết định', active: 1 },
  { id: 6, name: 'Thông tư', active: 1 },
  { id: 7, name: 'Thông tư liên tịch', active: 1 },
  { id: 8, name: 'Chỉ thị', active: 1 },
  { id: 9, name: 'Công văn', active: 1 },
  { id: 10, name: 'Kế hoạch', active: 1 },
  { id: 11, name: 'Hướng dẫn', active: 1 },
  { id: 13, name: 'Quy định', active: 1 },
  { id: 12, name: 'Khác', active: 1 },
];

export const DEFAULT_WORK_FIELDS: WorkField[] = [
  { id: 1, name: 'Thi đua - Khen thưởng', active: 1 },
  { id: 2, name: 'Tổ chức cán bộ', active: 1 },
  { id: 3, name: 'Chính trị tư tưởng', active: 1 },
  { id: 4, name: 'Tham mưu - Tổng hợp', active: 1 },
  { id: 5, name: 'Huấn luyện', active: 1 },
  { id: 6, name: 'Hậu cần - Tài chính', active: 1 },
  { id: 8, name: 'Tuyển sinh - Đào tạo', active: 1 },
  { id: 9, name: 'Công tác quần chúng', active: 1 },
  { id: 10, name: 'Chế độ chính sách', active: 1 },
  { id: 11, name: 'Bảo vệ nội bộ', active: 1 },
  { id: 7, name: 'Khác', active: 1 },
];

/**
 * Start each local account with an empty workspace and standard catalogs.
 */
export function generateInitialData(): AppDataState {
  return {
    documents: [],
    schedules: [],
    reports: [],
    documentTypes: DEFAULT_DOCUMENT_TYPES.map((item) => ({ ...item })),
    workFields: DEFAULT_WORK_FIELDS.map((item) => ({ ...item })),
    documentFields: [],
    documentAmendments: [],
    resultAudits: [],
    changeLogs: [],
  };
}

function removeSeededTestDocuments(state: AppDataState): AppDataState {
  const seededDocumentIds = new Set(['doc-001', 'doc-002', 'doc-003', 'doc-004', 'doc-005']);
  const removedDocumentIds = new Set(
    (Array.isArray(state.documents) ? state.documents : [])
      .filter((document) => seededDocumentIds.has(document.id))
      .map((document) => document.id),
  );
  if (!removedDocumentIds.size) return state;

  const schedules = Array.isArray(state.schedules) ? state.schedules : [];
  const reports = Array.isArray(state.reports) ? state.reports : [];
  const removedScheduleIds = new Set(
    schedules.filter((schedule) => removedDocumentIds.has(schedule.document_id)).map((schedule) => schedule.id),
  );
  const removedReportIds = new Set(
    reports.filter((report) => removedScheduleIds.has(report.schedule_id)).map((report) => report.id),
  );

  return {
    ...state,
    documents: state.documents.filter((document) => !removedDocumentIds.has(document.id)),
    schedules: schedules.filter((schedule) => !removedScheduleIds.has(schedule.id)),
    reports: reports.filter((report) => !removedScheduleIds.has(report.schedule_id)),
    documentFields: (state.documentFields || []).filter((item) => !removedDocumentIds.has(item.document_id)),
    documentAmendments: (state.documentAmendments || []).filter((item) => !removedDocumentIds.has(item.document_id)),
    resultAudits: (state.resultAudits || []).filter((item) => !removedReportIds.has(item.report_id)),
    changeLogs: (state.changeLogs || []).filter((item) => !removedDocumentIds.has(item.document_id)),
  };
}

/**
 * Load app data from localStorage or generate defaults
 */
export function loadAppData(): AppDataState {
  try {
    const raw = localStorage.getItem(accountStorageKey(STORAGE_KEY));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.documents)) {
        const cleaned = removeSeededTestDocuments(parsed);
        const synced = ensureSchedulesAndReports(cleaned);
        saveAppData(synced);
        return synced;
      }
    }
  } catch (e) {
    console.error('Failed to load local data:', e);
  }

  const initial = generateInitialData();
  saveAppData(initial);
  return initial;
}

/**
 * Save data to localStorage
 */
export function saveAppData(state: AppDataState): void {
  try {
    localStorage.setItem(accountStorageKey(STORAGE_KEY), JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
    const now = Date.now();
    if (now - lastQuotaToastAt > 30000) {
      lastQuotaToastAt = now;
      showToast(
        'Bộ nhớ trình duyệt đã đầy hoặc bị khóa — không thể lưu thay đổi mới. Hãy sao lưu dữ liệu ngay!',
        'error'
      );
    }
  }
}

/**
 * Ensures all schedules have up-to-date due dates in report_history and syncs catalog defaults
 */
export function ensureSchedulesAndReports(state: AppDataState): AppDataState {
  const safeDocuments = Array.isArray(state.documents) ? state.documents : [];
  const safeSchedules = Array.isArray(state.schedules) ? state.schedules : [];
  const safeReports = Array.isArray(state.reports) ? state.reports : [];
  const safeDocumentFields = Array.isArray(state.documentFields) ? state.documentFields : [];
  const safeDocumentAmendments = Array.isArray(state.documentAmendments) ? state.documentAmendments : [];
  const safeResultAudits = Array.isArray(state.resultAudits) ? state.resultAudits : [];
  const safeChangeLogs = Array.isArray(state.changeLogs) ? state.changeLogs : [];

  const today = new Date();
  const existingSet = new Set(safeReports.map((r) => `${r.schedule_id}_${r.due_date}`));
  const newReports = [...safeReports];
  let idCounter = safeReports.length + 1;

  for (const s of safeSchedules) {
    const dates = generateDueDates(s, today);
    for (const d of dates) {
      const key = `${s.id}_${d}`;
      if (!existingSet.has(key)) {
        existingSet.add(key);
        newReports.push({
          id: `rep-gen-${idCounter++}-${Date.now().toString().slice(-4)}`,
          schedule_id: s.id,
          due_date: d,
          completed_date: null,
          notes: '',
          result_symbol: '',
          result_attachment: '',
          result_notes: '',
          result_updated: '',
        });
      }
    }
  }

  // Đồng bộ danh mục Loại văn bản với danh mục mặc định mới
  const existingDocTypes = Array.isArray(state.documentTypes) ? [...state.documentTypes] : [];
  for (const defType of DEFAULT_DOCUMENT_TYPES) {
    const hasMatch = existingDocTypes.some(
      (t) => t.id === defType.id || t.name.trim().toLowerCase() === defType.name.trim().toLowerCase()
    );
    if (!hasMatch) {
      existingDocTypes.push({ ...defType });
    }
  }
  const sortedDocTypes = [
    ...existingDocTypes.filter((t) => t.name.trim().toLowerCase() !== 'khác'),
    ...existingDocTypes.filter((t) => t.name.trim().toLowerCase() === 'khác'),
  ];

  // Đồng bộ danh mục Lĩnh vực công tác (thay Hậu cần - Kỹ thuật -> Hậu cần - Tài chính và bổ sung lĩnh vực mới)
  const existingWorkFields = (Array.isArray(state.workFields) ? [...state.workFields] : []).map((f) => {
    if (f.id === 6 || f.name.trim().toLowerCase() === 'hậu cần - kỹ thuật') {
      return { ...f, name: 'Hậu cần - Tài chính' };
    }
    return f;
  });
  for (const defField of DEFAULT_WORK_FIELDS) {
    const hasMatch = existingWorkFields.some(
      (f) => f.id === defField.id || f.name.trim().toLowerCase() === defField.name.trim().toLowerCase()
    );
    if (!hasMatch) {
      existingWorkFields.push({ ...defField });
    }
  }
  const sortedWorkFields = [
    ...existingWorkFields.filter((f) => f.name.trim().toLowerCase() !== 'khác'),
    ...existingWorkFields.filter((f) => f.name.trim().toLowerCase() === 'khác'),
  ];

  return {
    ...state,
    documents: safeDocuments,
    schedules: safeSchedules,
    reports: newReports,
    documentTypes: sortedDocTypes,
    workFields: sortedWorkFields,
    documentFields: safeDocumentFields,
    documentAmendments: safeDocumentAmendments,
    resultAudits: safeResultAudits,
    changeLogs: safeChangeLogs,
  };
}

/**
 * Join reports with schedule and document info
 */
export function getEnrichedReports(state: AppDataState): EnrichedReport[] {
  const schedMap = new Map<string, Schedule>(state.schedules.map((s) => [s.id, s]));
  const docMap = new Map<string, Document>(state.documents.map((d) => [d.id, d]));

  return state.reports
    .map((r) => {
      const sched = schedMap.get(r.schedule_id);
      if (!sched) return null;
      const doc = docMap.get(sched.document_id);
      if (!doc) return null;

      const disp = getReportDisplay({
        due_date: r.due_date,
        completed_date: r.completed_date,
        precision: sched.precision,
      });

      return {
        ...r,
        kind: sched.kind,
        precision: sched.precision,
        schedule_start: sched.start_date,
        document_id: doc.id,
        issued: doc.issued,
        number: doc.number,
        symbol: doc.symbol,
        summary: doc.summary,
        agency: doc.agency,
        security_level: doc.security_level,
        displayDue: disp.displayDue,
        countLabel: disp.label,
        tag: disp.tag,
      };
    })
    .filter((r): r is EnrichedReport => r !== null)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
}

/**
 * Join documents with type, fields and next upcoming report
 */
export function getEnrichedDocuments(state: AppDataState): EnrichedDocument[] {
  const enrichedReports = getEnrichedReports(state);
  const typeMap = new Map<number, string>(state.documentTypes.map((t) => [t.id, t.name]));
  const fieldMap = new Map<number, string>(state.workFields.map((f) => [f.id, f.name]));
  const docMap = new Map<string, Document>(state.documents.map((d) => [d.id, d]));

  // Group fields by document (deduplicated)
  const docFieldsMap = new Map<string, string[]>();
  state.documentFields.forEach((df) => {
    const list = docFieldsMap.get(df.document_id) || [];
    const fName = fieldMap.get(df.field_id);
    if (fName && !list.includes(fName)) list.push(fName);
    docFieldsMap.set(df.document_id, list);
  });

  // Group amendments by document (deduplicated)
  const amendMap = new Map<string, string[]>();
  state.documentAmendments.forEach((da) => {
    const list = amendMap.get(da.document_id) || [];
    const target = docMap.get(da.amendment_id);
    const label = target ? `${target.number}/${target.symbol}` : '';
    if (label && !list.includes(label)) list.push(label);
    amendMap.set(da.document_id, list);
  });

  // Reports by document
  const reportsByDoc = new Map<string, EnrichedReport[]>();
  enrichedReports.forEach((r) => {
    const list = reportsByDoc.get(r.document_id) || [];
    list.push(r);
    reportsByDoc.set(r.document_id, list);
  });

  return state.documents.map((d) => {
    const docReps = reportsByDoc.get(d.id) || [];
    const pendingReps = docReps.filter((r) => !r.completed_date);
    const nextR = pendingReps.length > 0 ? pendingReps[0] : null;

    return {
      ...d,
      typeName: (d.type_id && typeMap.get(d.type_id)) || 'Chưa phân loại',
      fieldNames: docFieldsMap.get(d.id) || [],
      linkedAmendments: amendMap.get(d.id) || [],
      nextReportDue: nextR ? nextR.displayDue : null,
      nextReportLabel: nextR ? nextR.countLabel : (docReps.length > 0 ? 'Đã hoàn thành hết' : 'Không có hạn'),
      nextReportTag: nextR ? nextR.tag : (docReps.length > 0 ? 'done' : 'none'),
      reportsCount: docReps.length,
      pendingReportsCount: pendingReps.length,
    };
  });
}

