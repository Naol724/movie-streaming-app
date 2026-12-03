import { describe, it, expect, vi } from 'vitest';
import { successResponse, paginatedResponse, errorResponse } from '../../src/utils/apiResponse.js';
import { createError } from '../../src/middleware/errorHandler.js';

function mockRes() {
  return {
    status: vi.fn().mockReturnThis(),
    json:    vi.fn().mockReturnThis(),
  };
}

describe('apiResponse helpers', () => {
  it('successResponse wraps data with success: true', () => {
    const res = mockRes();
    successResponse(res, { hello: 'world' }, 201);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { hello: 'world' } });
  });

  it('successResponse defaults to 200', () => {
    const res = mockRes();
    successResponse(res, {});
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('paginatedResponse computes totalPages', () => {
    const res = mockRes();
    paginatedResponse(res, [], { page: 1, limit: 20, total: 45 });
    const body = res.json.mock.calls[0][0];
    expect(body.pagination.totalPages).toBe(3);
    expect(body.pagination.total).toBe(45);
  });

  it('errorResponse includes errors array when passed', () => {
    const res = mockRes();
    errorResponse(res, 'Validation failed', 422, [{ field: 'email' }]);
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'email' }],
    });
  });
});

describe('createError', () => {
  it('sets statusCode and marks client errors as exposed', () => {
    const err = createError('Not found', 404);
    expect(err.statusCode).toBe(404);
    expect(err.expose).toBe(true);
    expect(err.message).toBe('Not found');
  });

  it('hides server errors from exposure', () => {
    const err = createError('DB exploded', 500);
    expect(err.expose).toBe(false);
  });
});
