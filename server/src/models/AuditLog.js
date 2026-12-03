import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    admin:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action:   { type: String, required: true, maxlength: 100 },
    target:   { type: String, required: true, maxlength: 200 },
    details:  { type: mongoose.Schema.Types.Mixed, default: {} },
    ip:       { type: String, default: '' },
  },
  { timestamps: true }
);

auditLogSchema.index({ admin: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
