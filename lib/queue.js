import { v4 as uuidv4 } from "uuid";
import { sendEmail, getEmailTemplate } from "./email-templates";

export const JobStatus = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
};

export const JobPriority = {
  LOW: 1,
  NORMAL: 2,
  HIGH: 3,
};

const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

class JobQueue {
  constructor() {
    this.jobs = new Map();
    this.processing = new Set();
    this.maxConcurrent = 3;
  }

  add(type, payload, options = {}) {
    const job = {
      id: uuidv4(),
      type,
      payload,
      status: JobStatus.PENDING,
      priority: options.priority || JobPriority.NORMAL,
      retries: 0,
      maxRetries: options.maxRetries || MAX_RETRIES,
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      failedAt: null,
      error: null,
    };

    this.jobs.set(job.id, job);
    this.scheduleNext();
    
    return job.id;
  }

  scheduleNext() {
    if (this.processing.size >= this.maxConcurrent) return;

    const pending = Array.from(this.jobs.values())
      .filter(j => j.status === JobStatus.PENDING)
      .sort((a, b) => b.priority - a.priority);

    if (pending.length > 0) {
      this.processJob(pending[0].id);
    }
  }

  async processJob(jobId) {
    const job = this.jobs.get(jobId);
    if (!job || job.status !== JobStatus.PENDING) return;

    this.processing.add(jobId);
    job.status = JobStatus.PROCESSING;
    job.startedAt = new Date().toISOString();

    try {
      await this.executeJob(job);
      
      job.status = JobStatus.COMPLETED;
      job.completedAt = new Date().toISOString();
    } catch (error) {
      job.error = error.message;
      job.retries++;
      
      if (job.retries < job.maxRetries) {
        job.status = JobStatus.PENDING;
        setTimeout(() => this.scheduleNext(), RETRY_DELAY);
      } else {
        job.status = JobStatus.FAILED;
        job.failedAt = new Date().toISOString();
        console.error(`[QUEUE] Job ${jobId} failed after ${job.retries} retries: ${error.message}`);
      }
    }

    this.processing.delete(jobId);
    this.scheduleNext();
  }

  async executeJob(job) {
    switch (job.type) {
      case "SEND_EMAIL":
        await this.sendEmail(job.payload);
        break;
      case "GENERATE_CERTIFICATE":
        await this.generateCertificate(job.payload);
        break;
      case "UPDATE_ANALYTICS":
        await this.updateAnalytics(job.payload);
        break;
      case "PROCESS_UPLOAD":
        await this.processUpload(job.payload);
        break;
      default:
        console.log(`[QUEUE] Unknown job type: ${job.type}`);
    }
  }

  async sendEmail(payload) {
    const { to, template, data } = payload;
    
    if (!to || !template) {
      throw new Error("Missing 'to' or 'template' in email payload");
    }

    const { subject, html } = getEmailTemplate(template, data);
    
    console.log(`[QUEUE] Sending email to ${to}, subject: ${subject}`);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    console.log(`[QUEUE] Email sent successfully`);
  }

  async generateCertificate(payload) {
    console.log(`[QUEUE] Generating certificate for user: ${payload.userId}, course: ${payload.courseId}`);
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  async updateAnalytics(payload) {
    console.log(`[QUEUE] Updating analytics: ${payload.type}`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  async processUpload(payload) {
    console.log(`[QUEUE] Processing upload: ${payload.fileName}`);
    await new Promise(resolve => setTimeout(resolve, 150));
  }

  getJob(jobId) {
    return this.jobs.get(jobId);
  }

  getJobs(status) {
    if (status) {
      return Array.from(this.jobs.values()).filter(j => j.status === status);
    }
    return Array.from(this.jobs.values());
  }

  getStats() {
    const jobs = Array.from(this.jobs.values());
    return {
      total: jobs.length,
      pending: jobs.filter(j => j.status === JobStatus.PENDING).length,
      processing: jobs.filter(j => j.status === JobStatus.PROCESSING).length,
      completed: jobs.filter(j => j.status === JobStatus.COMPLETED).length,
      failed: jobs.filter(j => j.status === JobStatus.FAILED).length,
    };
  }
}

const jobQueue = new JobQueue();

export const queueJob = (type, payload, options) => jobQueue.add(type, payload, options);
export const getJob = (jobId) => jobQueue.getJob(jobId);
export const getJobs = (status) => jobQueue.getJobs(status);
export const getQueueStats = () => jobQueue.getStats();

export const sendEmailJob = (to, template, data = {}) => {
  return queueJob("SEND_EMAIL", { to, template, data }, { priority: JobPriority.NORMAL });
};

export const sendEmailWithRetry = (to, template, data = {}, maxRetries = MAX_RETRIES) => {
  return queueJob("SEND_EMAIL", { to, template, data }, { priority: JobPriority.NORMAL, maxRetries });
};

export const generateCertificateJob = (userId, courseId) => {
  return queueJob("GENERATE_CERTIFICATE", { userId, courseId }, { priority: JobPriority.LOW });
};

export const updateAnalyticsJob = (type, data) => {
  return queueJob("UPDATE_ANALYTICS", { type, data }, { priority: JobPriority.LOW });
};

export const processUploadJob = (fileName, fileType, userId) => {
  return queueJob("PROCESS_UPLOAD", { fileName, fileType, userId }, { priority: JobPriority.HIGH });
};

export default jobQueue;
