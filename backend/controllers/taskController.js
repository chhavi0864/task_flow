const Task = require("../models/Task");
const {
  enrichTaskWithDeadline,
  summarizeDeadlineMetrics,
} = require("../utils/deadlineHelper");

/*
 *  @desc   get all tasks (admin: all, user: assigned)
 *  @route  GET /api/tasks/
 *  @access private
 */
const getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (status) {
      filter.status = status;
    }

    let tasks;
    if (req.user.role === "admin") {
      tasks = await Task.find(filter).populate(
        "assignedTo",
        "name email profileImageUrl"
      );
    } else {
      tasks = await Task.find({
        ...filter,
        assignedTo: req.user._id,
      }).populate("assignedTo", "name email profileImageUrl");
      // console.log("ID---->", req.user._id);
    }

    //add todoChecklist count and dynamic deadline classification to each task
    const now = new Date();
    tasks = tasks.map((task) => {
      const completedCount = task.todoChecklist.filter(
        (item) => item.completed
      ).length;
      return {
        ...enrichTaskWithDeadline(task, now),
        completedTodoCount: completedCount,
      };
    });

    // status summary counts
    const allTasks = await Task.countDocuments(
      req.user.role === "admin" ? {} : { assignedTo: req.user._id }
    );

    const pendingTasks = await Task.countDocuments({
      ...filter,
      status: "Pending",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    const inProgressTasks = await Task.countDocuments({
      ...filter,
      status: "In Progress",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });
    const completedTasks = await Task.countDocuments({
      ...filter,
      status: "Completed",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    res.json({
      tasks,
      statusSummary: {
        all: allTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   get task by id
 *  @route  GET /api/tasks/:id
 *  @access private
 */
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAssigned = task.assignedTo.some(
      (user) => user._id.toString() === req.user._id.toString()
    );
    if (req.user.role !== "admin" && !isAssigned) {
      return res.status(403).json({ message: "Access Denied" });
    }

    res.json(enrichTaskWithDeadline(task));
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   create a new task (admin only)
 *  @route  POST /api/tasks/
 *  @access private (Admin)
 */
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      attachments,
      todoChecklist,
    } = req.body;

    if (!Array.isArray(assignedTo)) {
      return res
        .status(400)
        .json({ message: "assignedTo must be an array of user IDs" });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      createdBy: req.user._id,
      todoChecklist,
      attachments,
    });
    res.status(201).json({ message: "Task created Successfully", task });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   update task details
 *  @route  PUT /api/tasks/:id
 *  @access private
 */
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
    task.attachments = req.body.attachments || task.attachments;

    if (req.body.assignedTo) {
      if (!Array.isArray(req.body.assignedTo)) {
        return res
          .status(400)
          .json({ message: "assignedTo must be an unique IDs" });
      }
      task.assignedTo = req.body.assignedTo;
    }

    const updatedTask = await task.save();
    res.json({ message: "Task updated successfully", updatedTask });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   delete a task (admin only)
 *  @route  DELETE /api/tasks/:id
 *  @access private (Admin)
 */
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   update task status
 *  @route  PUT /api/tasks/:id/status
 *  @access private
 */
const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAssigned = task.assignedTo.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (!isAssigned && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not Authorized" });
    }

    task.status = req.body.status || task.status;

    if (task.status === "Completed") {
      task.todoChecklist.forEach((item) => (item.completed = true));
      task.progress = 100;
    }

    await task.save();
    res.json({ message: "Task status updated", task });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   update task checklist
 *  @route  PUT /api/tasks/:id/ todo
 *  @access private
 */
const updateTaskChecklist = async (req, res) => {
  try {
    const { todoChecklist } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (!task.assignedTo.includes(req.user._id) && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not Authorized to update checklist" });
    }

    task.todoChecklist = todoChecklist;

    // auto-update progress based on checklist completion
    const completedCount = task.todoChecklist.filter(
      (item) => item.completed
    ).length;

    const totalItems = task.todoChecklist.length;

    task.progress =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    //auto-mark task is completed if all items are checked
    if (task.progress === 100) {
      task.status = "Completed";
    } else if (task.progress > 0) {
      task.status = "In Progress";
    } else {
      task.status = "Pending";
    }

    await task.save();
    const updatedTask = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    res.json({ message: "Task checklist updated", task: updatedTask });
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   shared dashboard aggregation across all accessible tasks
 */
const buildDashboardPayload = async (matchFilter = {}) => {
  const now = new Date();

  const [
    allAccessibleTasks,
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    taskDistributionRaw,
    taskPrioritiesLevelsRaw,
    recentTaskDocs,
  ] = await Promise.all([
    Task.find(matchFilter)
      .populate("assignedTo", "name email profileImageUrl")
      .select("title status priority dueDate createdAt progress assignedTo todoChecklist"),
    Task.countDocuments(matchFilter),
    Task.countDocuments({ ...matchFilter, status: "Pending" }),
    Task.countDocuments({ ...matchFilter, status: "In Progress" }),
    Task.countDocuments({ ...matchFilter, status: "Completed" }),
    Task.aggregate([
      { $match: matchFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: matchFilter },
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]),
    Task.find(matchFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status priority dueDate createdAt"),
  ]);

  const { deadlineCounts, attentionTasks } = summarizeDeadlineMetrics(
    allAccessibleTasks,
    now
  );

  const taskStatuses = ["Pending", "In Progress", "Completed"];
  const taskDistribution = taskStatuses.reduce((acc, status) => {
    const formattedKey = status.replace(/\s+/g, "");
    acc[formattedKey] =
      taskDistributionRaw.find((item) => item._id === status)?.count || 0;
    return acc;
  }, {});
  taskDistribution["All"] = totalTasks;

  const taskPriorities = ["Low", "Medium", "High"];
  const taskPriorityLevels = taskPriorities.reduce((acc, priority) => {
    acc[priority] =
      taskPrioritiesLevelsRaw.find((item) => item._id === priority)?.count || 0;
    return acc;
  }, {});

  const recentTask = recentTaskDocs.map((task) =>
    enrichTaskWithDeadline(task, now)
  );

  return {
    statistics: {
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      ...deadlineCounts,
    },
    charts: {
      taskDistribution,
      taskPriorityLevels,
    },
    attentionTasks: attentionTasks.slice(0, 8),
    attentionTotal: attentionTasks.length,
    recentTask,
  };
};

/*
 *  @desc   dashboard data (admin only)
 *  @route  GET /api/tasks/dashboard-data
 *  @access private (Admin)
 */
const getDashboardData = async (req, res) => {
  try {
    const payload = await buildDashboardPayload({});
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

/*
 *  @desc   dashboard data (user-specific)
 *  @route  GET /api/tasks/user-dashboard-data
 *  @access private
 */
const getUserDashboardData = async (req, res) => {
  try {
    const payload = await buildDashboardPayload({ assignedTo: req.user._id });
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ message: "server error!", error: error.message });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  updateTaskChecklist,
  getDashboardData,
  getUserDashboardData,
};
