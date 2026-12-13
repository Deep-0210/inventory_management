import mongoose, { Schema, Types } from 'mongoose';

export interface IRequestedStock {
    requestedId: Types.ObjectId;
    attendantId: Types.ObjectId;
    productName: string;
    productPrice: string;
    productQuantity: string;
    status: 'pending' | 'accepted' | 'rejected' | 'Accepted' | 'Rejected';
}

const RequestStockSchema = new mongoose.Schema<IRequestedStock>(
    {
        requestedId: { type: Schema.Types.ObjectId, ref: 'userData', required: true },
        attendantId: { type: Schema.Types.ObjectId, ref: 'userData', required: true },
        productName: { type: String, required: true, trim: true },
        productPrice: { type: String, required: true },
        productQuantity: { type: String, required: true },
        status: {
            type: String,
            required: true,
            enum: ['pending', 'accepted', 'rejected', 'Accepted', 'Rejected'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

RequestStockSchema.index({ requestedId: 1, createdAt: -1 });
RequestStockSchema.index({ attendantId: 1, status: 1, createdAt: -1 });

export const RequestedStock = mongoose.model<IRequestedStock>(
    'requestedStock',
    RequestStockSchema
);

export default RequestedStock;
