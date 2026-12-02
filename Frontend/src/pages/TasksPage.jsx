import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckSquare,
  Plus,
  Search,
  MessageSquare,
  Paperclip,
  Send,
  Trash2,
  X,
  Upload,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { taskApi, projectApi, userApi, commentApi, attachmentApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Badge, Button, EmptyState, InputField, Modal, SelectField, Spinner } from '../components/ui';

const TASK_TRANSITIONS = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['IN_REVIEW', 'BLOCKED', 'TODO'],
  IN_REVIEW: ['DONE', 'IN_PROGRESS'],
  DONE: ['IN_PROGRESS'],
  BLOCKED: ['TODO', 'IN_PROGRESS'],
};

export const TasksPage = () => {
  const { user, activeOrgId, activeRole } = useAuth();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [onlyMyTasks, setOnlyMyTasks] = useState(false);

  // Create Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: '',
    assignedTo: '',
    priority: 'MEDIUM',
    dueDate: '',
    estimatedHours: 0,
  });

  // Detail Drawer
  const [activeTask, setActiveTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [drawerMembers, setDrawerMembers] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [uploading, setUploading] = useState(false);

  const canManage = activeRole === 'ADMIN' || activeRole === 'MANAGER';

  const loadTasks = useCallback(async () => {
    if (!activeOrgId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = {
        limit: 50,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(priorityFilter ? { priority: priorityFilter } : {}),
      };

      const [tRes, pRes] = await Promise.all([
        onlyMyTasks ? userApi.getMyTasks(params) : taskApi.list(params),
        projectApi.list({ limit: 50 }),
      ]);
      setTasks(tRes.data?.data?.tasks || []);
      setProjects(pRes.data?.data?.projects || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrgId, search, statusFilter, priorityFilter, onlyMyTasks, toast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Load project members when selecting project in Create modal
  useEffect(() => {
    if (!form.projectId) {
      setProjectMembers([]);
      return;
    }
    projectApi
      .getById(form.projectId)
      .then((res) => setProjectMembers(res.data?.data?.project?.members || []))
      .catch(() => setProjectMembers([]));
  }, [form.projectId]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await taskApi.create({
        title: form.title,
        description: form.description,
        projectId: form.projectId,
        assignedTo: form.assignedTo || null,
        priority: form.priority,
        dueDate: form.dueDate || null,
        estimatedHours: Number(form.estimatedHours) || 0,
      });
      toast.success(
        form.assignedTo
          ? 'Task created! Assignment email & notification dispatched.'
          : 'Task created successfully.'
      );
      setForm({
        title: '',
        description: '',
        projectId: '',
        assignedTo: '',
        priority: 'MEDIUM',
        dueDate: '',
        estimatedHours: 0,
      });
      setCreateOpen(false);
      loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openTaskDrawer = async (taskId) => {
    try {
      const [taskRes, cRes, aRes] = await Promise.all([
        taskApi.getById(taskId),
        commentApi.list(taskId, { limit: 50 }),
        attachmentApi.list(taskId),
      ]);
      const loadedTask = taskRes.data?.data?.task;
      setActiveTask(loadedTask);
      setComments(cRes.data?.data?.comments || []);
      setAttachments(aRes.data?.data?.attachments || []);

      if (loadedTask?.projectId?._id) {
        const pRes = await projectApi.getById(loadedTask.projectId._id);
        setDrawerMembers(pRes.data?.data?.project?.members || []);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!activeTask || !newStatus) return;
    try {
      await taskApi.updateStatus(activeTask._id, newStatus);
      toast.success(`Task moved to ${newStatus.replace('_', ' ')}`);
      openTaskDrawer(activeTask._id);
      loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAssignTask = async (assigneeId) => {
    if (!activeTask) return;
    try {
      await taskApi.assign(activeTask._id, assigneeId || null);
      toast.success(
        assigneeId
          ? 'Task assigned! Email & real-time notification triggered.'
          : 'Task unassigned.'
      );
      openTaskDrawer(activeTask._id);
      loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !activeTask) return;
    try {
      await commentApi.create(activeTask._id, newComment.trim());
      setNewComment('');
      const cRes = await commentApi.list(activeTask._id, { limit: 50 });
      setComments(cRes.data?.data?.comments || []);
      toast.success('Comment posted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.delete(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !activeTask) return;
    setUploading(true);
    try {
      await attachmentApi.upload(activeTask._id, files);
      const aRes = await attachmentApi.list(activeTask._id);
      setAttachments(aRes.data?.data?.attachments || []);
      toast.success(`${files.length} file(s) uploaded`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      await attachmentApi.delete(attachmentId);
      setAttachments((prev) => prev.filter((a) => a._id !== attachmentId));
      toast.success('Attachment removed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskApi.delete(taskId);
      toast.success('Task deleted');
      setActiveTask(null);
      loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!activeOrgId) {
    return (
      <EmptyState
        icon={CheckSquare}
        title="No Active Organization"
        description="Select or create an organization to view and manage tasks."
      />
    );
  }

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Assign tasks to project members, track status, and collaborate via comments &amp; files.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="wf-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks by title or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#0B1F3A]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
        >
          <option value="">All Statuses</option>
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="IN_REVIEW">IN REVIEW</option>
          <option value="DONE">DONE</option>
          <option value="BLOCKED">BLOCKED</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
        >
          <option value="">All Priorities</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="URGENT">URGENT</option>
        </select>
        <button
          onClick={() => setOnlyMyTasks((v) => !v)}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            onlyMyTasks
              ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          Assigned to Me
        </button>
      </div>

      {/* Task Table */}
      {loading ? (
        <Spinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match your filters"
          description="Create a task inside a project or clear your active filters."
          action={
            canManage && (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Create Task
              </Button>
            )
          }
        />
      ) : (
        <div className="wf-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Task</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tasks.map((t) => (
                  <tr
                    key={t._id}
                    onClick={() => openTaskDrawer(t._id)}
                    className="hover:bg-[#F2F6FB]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-semibold text-slate-900 max-w-xs truncate">
                      {t.title}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {t.projectId?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {t.assignedTo?.name || <span className="text-slate-400">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge value={t.status} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge value={t.priority} />
                    </td>
                    <td className="py-3.5 px-5 text-xs whitespace-nowrap">
                      {t.dueDate ? (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            t.isOverdue ? 'text-red-600 font-semibold' : 'text-slate-600'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(t.dueDate).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-slate-400">No deadline</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Task"
        subtitle="Assigning a user automatically queues a Brevo notification email."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <SelectField
            label="Project"
            required
            value={form.projectId}
            onChange={(e) => setForm({ ...form, projectId: e.target.value, assignedTo: '' })}
          >
            <option value="">Select project...</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </SelectField>

          <InputField
            label="Task Title"
            required
            placeholder="Implement OAuth callback"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>

          <SelectField
            label="Assign To (Project Members)"
            value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            disabled={!form.projectId}
          >
            <option value="">Unassigned</option>
            {projectMembers.map((m) => (
              <option key={m.user?._id} value={m.user?._id}>
                {m.user?.name} ({m.role})
              </option>
            ))}
          </SelectField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SelectField
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </SelectField>
            <InputField
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            <InputField
              label="Est. Hours"
              type="number"
              min={0}
              value={form.estimatedHours}
              onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Right-Side Task Detail Drawer */}
      {activeTask && createPortal(
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] animate-fade-in"
            onClick={() => setActiveTask(null)}
          />
          <div className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-drawer-in overflow-hidden">
            {/* Drawer Header */}
            <div className="shrink-0 px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge value={activeTask.status} />
                  <Badge value={activeTask.priority} />
                  <span className="text-xs font-medium text-slate-500 truncate">
                    {activeTask.projectId?.name}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 leading-snug break-words">
                  {activeTask.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveTask(null)}
                className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap break-words">
                {activeTask.description || 'No description provided.'}
              </p>

              {/* Controls: Status & Assignee */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Update Status
                  </label>
                  <select
                    value=""
                    onChange={(e) => handleStatusUpdate(e.target.value)}
                    disabled={
                      activeRole === 'EMPLOYEE' &&
                      activeTask.assignedTo?._id !== user?._id
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B1F3A]"
                  >
                    <option value="" disabled>
                      Current: {activeTask.status}
                    </option>
                    {(TASK_TRANSITIONS[activeTask.status] || []).map((s) => (
                      <option key={s} value={s}>
                        Move to {s.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Assignee
                  </label>
                  {canManage ? (
                    <select
                      value={activeTask.assignedTo?._id || ''}
                      onChange={(e) => handleAssignTask(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B1F3A]"
                    >
                      <option value="">Unassigned</option>
                      {drawerMembers.map((m) => (
                        <option key={m.user?._id} value={m.user?._id}>
                          {m.user?.name} ({m.role})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-sm font-semibold text-slate-800 py-1">
                      {activeTask.assignedTo?.name || 'Unassigned'}
                    </p>
                  )}
                </div>
              </div>

              {/* Attachments */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" />
                    Attachments ({attachments.length})
                  </h4>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F6FB] text-[#0B1F3A] text-xs font-semibold hover:bg-[#E6EDF6] transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Files'}
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleUploadFiles}
                      disabled={uploading}
                    />
                  </label>
                </div>

                {attachments.length === 0 ? (
                  <p className="text-xs text-slate-400">No files attached yet.</p>
                ) : (
                  <div className="space-y-2">
                    {attachments.map((att) => (
                      <div
                        key={att._id}
                        className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                      >
                        <a
                          href={att.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[#0B1F3A] hover:underline flex items-center gap-1.5 truncate"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{att.fileName}</span>
                        </a>
                        <button
                          onClick={() => handleDeleteAttachment(att._id)}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Comments */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Comments ({comments.length})
                </h4>

                <div className="space-y-3 mb-4">
                  {comments.map((c) => (
                    <div
                      key={c._id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-sm"
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-slate-900">{c.authorId?.name}</span>
                        <div className="flex items-center gap-2 text-slate-400">
                          <span>{new Date(c.createdAt).toLocaleString()}</span>
                          {(c.authorId?._id === user?._id || canManage) && (
                            <button
                              onClick={() => handleDeleteComment(c._id)}
                              className="hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-700 text-xs leading-relaxed break-words">{c.content}</p>
                    </div>
                  ))}
                </div>

                {activeTask.status === 'DONE' ? (
                  <p className="text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                    Comments are closed because this task is marked DONE.
                  </p>
                ) : (
                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0B1F3A]"
                    />
                    <Button type="submit" size="md">
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            {canManage && (
              <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
                <Button
                  variant="outlineDanger"
                  size="sm"
                  onClick={() => handleDeleteTask(activeTask._id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Task
                </Button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
