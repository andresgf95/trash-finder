import type { Report } from '@models';
import { Object, User } from '@models';
import { reportRepository } from '@repositories/reportRepository';
import { objectRepository } from '@repositories/objectRepository';
import { NotFoundError, ConflictError, ValidationError } from '@middlewares/errorHandler';
import { KARMA_RULES } from '@utils/constants';

export interface ReportData {
  id: number;
  objectId: number;
  reporterId: number;
  reason: string;
  details: string | null;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewedBy: number | null;
  reviewedAt: Date | null;
  createdAt: Date;
  object: {
    id: number;
    title: string;
    author: {
      id: number;
      userName: string;
    };
  };
  reporter: {
    id: number;
    userName: string;
  } | null;
}

export class ReportService {
  async createReport(
    reporterId: number,
    objectId: number,
    reason: string,
    details?: string
  ): Promise<ReportData> {
    const object = await objectRepository.findById(objectId);

    if (!object) {
      throw new NotFoundError('Obxeto non atopado');
    }

    if (object.userId === reporterId) {
      throw new ValidationError('Non podes reportar os teus proprios obxectos');
    }

    const existing = await reportRepository.findByObjectAndReporter(objectId, reporterId);

    if (existing) {
      throw new ConflictError('Xa reportaches este obxeto');
    }

    const report = await reportRepository.createReport({
      objectId,
      reporterId,
      reason,
      details: details || null,
    });

    await objectRepository.incrementKarma(object.userId, KARMA_RULES.OBJECT_REPORTED);

    return this.formatReport(report, object);
  }

  async getReports(objectId: number, cursor?: string, limit: number = 20) {
    return reportRepository.findByObjectId(objectId, { cursor, limit });
  }

  async getUserReports(userId: number, cursor?: string, limit: number = 20) {
    return reportRepository.findByReporterId(userId, { cursor, limit });
  }

  async updateReportStatus(
    id: number,
    data: {
      status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
      reviewedBy: number;
    }
  ): Promise<ReportData> {
    const report = await reportRepository.updateStatus(id, {
      ...data,
      reviewedAt: new Date(),
    });

    if (!report) {
      throw new NotFoundError('Report non atopado');
    }

    return this.formatReport(report);
  }

  private formatReport(report: Report, object?: any): ReportData {
    return {
      id: report.id,
      objectId: report.objectId,
      reporterId: report.reporterId,
      reason: report.reason,
      details: report.details,
      status: report.status,
      reviewedBy: report.reviewedBy,
      reviewedAt: report.reviewedAt,
      createdAt: report.createdAt,
      object:
        object ||
        (report.object
          ? {
              id: report.object.id,
              title: report.object.title,
              author: report.object.author
                ? {
                    id: report.object.author.id,
                    userName: report.object.author.userName,
                  }
                : null,
            }
          : null),
      reporter: report.reporter
        ? {
            id: report.reporter.id,
            userName: report.reporter.userName,
          }
        : null,
    };
  }
}

export const reportService = new ReportService();
