/**
 * Consistent JSON response helpers used by all controllers.
 */

export function successResponse(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function paginatedResponse(res, data, pagination) {
  return res.status(200).json({
    success:    true,
    data,
    pagination: {
      page:       pagination.page,
      limit:      pagination.limit,
      total:      pagination.total,
      totalPages: Math.ceil(pagination.total / pagination.limit),
    },
  });
}

export function errorResponse(res, message, statusCode = 500, errors = null) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
}
