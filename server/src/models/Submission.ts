import mongoose, { Document, Schema } from 'mongoose';

export interface ISubmission extends Document {
  userId: mongoose.Types.ObjectId;
  imageUrl: string;
  verified: boolean;
  smileScore: number;
  creditsEarned: number;
  submittedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  smileScore: {
    type: Number,
    min: 0,
    max: 1,
  },
  creditsEarned: {
    type: Number,
    default: 0,
    min: 0,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
});

SubmissionSchema.index({ userId: 1, submittedAt: -1 });

export default mongoose.model<ISubmission>('Submission', SubmissionSchema);
