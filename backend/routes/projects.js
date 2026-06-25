const express = require('express');
const router = express.Router();
const {
  getAllProjects,
  getProject,
  createProject,
  updateProject,
  publishProject,
  deleteProject,
} = require('../controllers/projectController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', getAllProjects);
router.get('/:id', getProject);
router.post('/', createProject);
router.put('/:id', updateProject);
router.patch('/:id/publish', publishProject);
router.delete('/:id', deleteProject);

module.exports = router;
