const testService = require('../services/testService');
const asyncHandler = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  const result = await testService.createResult(req.userId, req.body);
  res.status(201).json({ success: true, data: { result } });
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await testService.listResults(req.userId, req.query);
  res.status(200).json({ success: true, data: { results: items, pagination } });
});

const getOne = asyncHandler(async (req, res) => {
  const result = await testService.getResult(req.userId, req.params.id);
  res.status(200).json({ success: true, data: { result } });
});

const remove = asyncHandler(async (req, res) => {
  const deleted = await testService.deleteResult(req.userId, req.params.id);
  res.status(200).json({ success: true, data: deleted });
});

module.exports = { create, list, getOne, remove };
