import type { PipelineStage } from 'mongoose';
import { User } from './Models/user.model';

function vendorDetails(localField: string, as: string): PipelineStage[] {
    return [
        {
            $lookup: {
                from: User.collection.name,
                localField,
                foreignField: '_id',
                pipeline: [{ $project: { firstName: 1, lastName: 1, email: 1, role: 1, vendorRef: 1 } }],
                as,
            },
        },
        { $unwind: { path: `$${as}`, preserveNullAndEmptyArrays: true } },
    ];
}

// Example aggregation for reports that include both parties and the requester's parent.
export const requestVendorDetailsPipeline: PipelineStage[] = [
    ...vendorDetails('requestedId', 'requestedVendor'),
    ...vendorDetails('attendantId', 'attendantVendor'),
    ...vendorDetails('requestedVendor.vendorRef', 'createdVendor'),
    {
        $project: {
            _id: 1,
            productName: 1,
            productPrice: 1,
            productQuantity: 1,
            status: 1,
            requestedVendor: 1,
            attendantVendor: 1,
            createdVendor: 1,
        },
    },
];
