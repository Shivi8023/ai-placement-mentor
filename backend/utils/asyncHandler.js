// Higher-order function jo async route handlers ke errors catch karke next() middleware ko bhejta hai
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
