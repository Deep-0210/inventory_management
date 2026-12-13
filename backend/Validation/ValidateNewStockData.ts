import joi from 'joi';

const quantity = joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required();
const stockSchema = joi.object<{ productName: string; productQuantity: number; productPrice: number }>({
    productName: joi.string().trim().max(120).required(),
    productQuantity: quantity,
    productPrice: joi.number().positive().max(Number.MAX_SAFE_INTEGER).required(),
});

export const validateAddStockData = (data: object) => stockSchema.validate(data);
export const validateStockQuantity = (value: unknown) => quantity.validate(value);
