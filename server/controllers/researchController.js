/**
 * Controllers for SSE research execution and research history CRUD.
 */

async function runResearch(req, res) {
  res.status(501).json({ error: 'POST /api/research not implemented yet' });
}

async function listResearch(req, res) {
  res.status(501).json({ error: 'GET /api/research not implemented yet' });
}

async function getResearchById(req, res) {
  res.status(501).json({ error: 'GET /api/research/:id not implemented yet' });
}

async function deleteResearch(req, res) {
  res.status(501).json({ error: 'DELETE /api/research/:id not implemented yet' });
}

module.exports = {
  runResearch,
  listResearch,
  getResearchById,
  deleteResearch,
};
