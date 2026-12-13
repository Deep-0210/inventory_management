import mongoose, { Schema, Types } from 'mongoose';

interface StockItem {
    vendorId: Types.ObjectId;
    productName: string;
    productQuantity: string;
    productPrice: string;
}

const stockSchema = new Schema<StockItem>({
    vendorId: { type: Schema.Types.ObjectId, required: true, ref: 'userData', index: true },
    productName: { type: String, required: true, trim: true },
    productQuantity: { type: String, required: true },
    productPrice: { type: String, required: true },
}, { timestamps: true });

export const Stock = mongoose.model<StockItem>('vendorStock', stockSchema);
